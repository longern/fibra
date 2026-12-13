import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createSolver} from './elastic.js'
const bytes=readFileSync('public/form.bin')
const file=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
const [vertexCount,indexCount,bodyCount,bodyIndices]=new Uint32Array(file,0,4)
const vertices=new Float32Array(file,16,vertexCount*13)
const indices=new Uint32Array(file,16+vertexCount*52)
assert.equal(indexCount,indices.length)
// Each edge below the neck must have two incident triangles.
const edges=new Map()
for(let t=0;t<bodyIndices;t+=3){
 for(let e=0;e<3;e++){
  const a=indices[t+e],b=indices[t+(e+1)%3]
  if(Math.min(vertices[a*13+1],vertices[b*13+1])>6.8)continue
  const key=Math.min(a,b)*vertexCount+Math.max(a,b)
  edges.set(key,(edges.get(key)||0)+1)
 }
}
for(const n of edges.values())assert.equal(n,2,'open or non-manifold edge')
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
 console.log({type,t,hoodMm:hood.toFixed(2),chestMm:chest.toFixed(2),navelMm:navel.toFixed(2)})
 assert(chest>5 && chest<16,'front panel must span the sternum')
 assert(navel>1,'front panel must span the navel')
}
