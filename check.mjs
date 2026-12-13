import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createSolver} from './elastic.js'
const bytes=readFileSync('public/form.bin')
const file=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
const [vertexCount,indexCount,bodyCount,bodyIndices]=new Uint32Array(file,0,4)
const vertices=new Float32Array(file,16,vertexCount*13)
const indices=new Uint32Array(file,16+vertexCount*52)
assert.equal(indexCount,indices.length)
// All non-degenerate edges, including the curved hood join, are sewn.
// Triangle cells are padded with one repeated corner in the quad buffer.
const edges=new Map()
for(let t=0;t<bodyIndices;t+=3){
 const [i,j,k]=indices.subarray(t,t+3)
 if(i===j||i===k||j===k)continue
 for(let e=0;e<3;e++){
  const a=indices[t+e],b=indices[t+(e+1)%3]
  const key=Math.min(a,b)*vertexCount+Math.max(a,b)
  edges.set(key,(edges.get(key)||0)+1)
 }
}
for(const n of edges.values())assert.equal(n,2,'open or non-manifold edge')
const rim=[]
for(const key of edges.keys()){
 const a=Math.floor(key/vertexCount),b=key%vertexCount
 if(a<bodyCount&&b>=bodyCount)rim.push(a)
}
assert(rim.length>128,'hood and torso must share a seam')
const seam=[...new Set(rim)]
const rises=seam.map(i=>vertices[i*13+1])
assert(Math.max(...rises)-Math.min(...rises)>.42,'the neckline must drop at the front')

function checkSurface(fitted){
 let flips=0
 for(let t=0;t<bodyIndices;t+=3){
  const a=indices[t]*13,b=indices[t+1]*13,c=indices[t+2]*13
  function normal(r){
   const x=fitted[b+r]-fitted[a+r],y=fitted[b+r+1]-fitted[a+r+1],z=fitted[b+r+2]-fitted[a+r+2]
   const u=fitted[c+r]-fitted[a+r],v=fitted[c+r+1]-fitted[a+r+1],w=fitted[c+r+2]-fitted[a+r+2]
   return [y*w-z*v,z*u-x*w,x*v-y*u]
  }
  const [x,y,z]=normal(0),[u,v,w]=normal(6)
  if(x*u+y*v+z*w<0)flips++
 }
 assert.equal(flips,0,'inverted display triangles')
 // Compare the centre of each panel with a point 4 cm to either side.
 function profile(y,side){
  const result=[-Infinity,-Infinity,-Infinity]
  for(let t=0;t<bodyIndices;t+=3){
   const a=indices[t]*13+6,b=indices[t+1]*13+6,c=indices[t+2]*13+6
   const dy=y-fitted[a+1]
   if(Math.abs(dy)>.35)continue
   const bx=fitted[b]-fitted[a],by=fitted[b+1]-fitted[a+1]
   const cx=fitted[c]-fitted[a],cy=fitted[c+1]-fitted[a+1]
   const det=bx*cy-by*cx
   if(side*det<=1e-9)continue
   for(let i=0;i<3;i++){
    const dx=(i-1)*.4-fitted[a]
    const u=(dx*cy-dy*cx)/det,v=(dy*bx-dx*by)/det
    if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)
     result[i]=Math.max(result[i],side*((1-u-v)*fitted[a+2]+u*fitted[b+2]+v*fitted[c+2]))
   }
  }
  assert(result.every(Number.isFinite),'missing panel coverage')
  return (result[1]-.5*(result[0]+result[2]))*100
 }
 const pelvic=profile(1.08,1),seat=profile(1.84,-1)
 const collarMm=Math.max(...seam.map(i=>{
  const p=13*i
  let d=0
  for(let j=0;j<3;j++)d+=(fitted[p+j+6]-vertices[p+j])*vertices[p+j+3]
  return 100*d
 }))
 assert(collarMm<2.5,'binding lifted away from the neck')
 assert(pelvic> -4 && pelvic<10,'pinched or overextended lower front')
 assert(seat> -10 && seat<3,'seat must span the centre')
 return {collarMm:collarMm.toFixed(2),pelvicMm:pelvic.toFixed(2),seatMm:seat.toFixed(2)}
}
const solver=createSolver(vertices,indices,bodyCount,bodyIndices)
let reference
for(const [type,t] of [[0,0],[0,1],[0,.72],[1,.6],[2,.47],[3,.54],[0,0]]){
 solver.advance(t,type,120)
 const fitted=solver.result()
 if(type===0&&t===0){
  if(reference)assert(Buffer.from(reference.buffer).equals(Buffer.from(fitted.buffer)))
  reference=fitted
 }
 assert(fitted.every(Number.isFinite))
 let chest=0,navel=0,hood=0
 for(let i=0;i<bodyCount;i++){
  const p=13*i,x=Math.abs(vertices[p]),y=vertices[p+1],z=vertices[p+2]
  if(z<1||x>.15)continue
  const gap=(fitted[p+8]-z)*100
  if(y>4.55&&y<5.8)chest=Math.max(chest,gap)
  if(y>1.8&&y<3.3)navel=Math.max(navel,gap)
 }
 for(let i=bodyCount;i<vertexCount;i++)hood=Math.max(hood,solver.height[i]*100)
 assert(hood>0 && hood<20,'hood must respond without unstable spikes')
 console.log({type,t,...checkSurface(fitted),hoodMm:hood.toFixed(2),chestMm:chest.toFixed(2),navelMm:navel.toFixed(2)})
 assert(chest>5 && chest<16,'front panel must span the sternum')
 assert(navel>1,'front panel must span the navel')
}
