import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {steps} from './iterations.js'
import {createSolver} from './elastic.js'
import {textiles} from './textiles.js'
import {cutSleeves} from './sleeve.js'
import {checkCrossings} from './check-crossings.mjs'
import {floorY} from './studio.js'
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

// Slice the outer hip at mid-depth, away from the fingers. Each side
// should widen gradually from the waist down to the upper thigh.
function checkHips(mesh,offset){
 for(const sign of [-1,1]){
  const samples=new Float64Array(12)
  for(let t=0;t<bodyIndices;t+=3){
   const a=indices[t]*13+offset,b=indices[t+1]*13+offset,c=indices[t+2]*13+offset
   if(sign*mesh[a]<1||sign*mesh[a]>2||mesh[a+1]<.4||mesh[a+1]>2.2)continue
   const bz=mesh[b+2]-mesh[a+2],by=mesh[b+1]-mesh[a+1]
   const cz=mesh[c+2]-mesh[a+2],cy=mesh[c+1]-mesh[a+1]
   const det=bz*cy-by*cz
   if(Math.abs(det)<1e-10)continue
   const dz=.50-mesh[a+2]
   for(let i=0;i<samples.length;i++){
    const dy=1.85-.1*i-mesh[a+1]
    const u=(dz*cy-dy*cz)/det,v=(dy*bz-dz*by)/det
    if(u>=0&&v>=0&&u+v<=1){
     const x=sign*((1-u-v)*mesh[a]+u*mesh[b]+v*mesh[c])
     if(x<2)samples[i]=Math.max(samples[i],x)
    }
   }
  }
  assert(samples.every(x=>x>1.3),'missing outer hip section')
  for(let i=1;i<samples.length;i++){
   const change=100*(samples[i]-samples[i-1])
   assert(change>-.5&&change<4,'abrupt change at hip / thigh junction')
  }
 }
}
// Measure the silhouette on horizontal edge intersections. These bounds
// describe this pose and scale, not universal anthropometric limits.
function checkLimbs(mesh,offset){
 const levels=[5.86,5.30,4.65,-1.70,-2.05,-2.40]
 const sections=[levels.map(()=>-Infinity),levels.map(()=>-Infinity)]
 for(let i=0;i<bodyIndices;i+=3){
  for(let k=0;k<3;k++){
   const a=indices[i+k]*13+offset,b=indices[i+(k+1)%3]*13+offset
   const y=mesh[a+1],end=mesh[b+1]
   if(end<=y||y>5.86||end< -2.4||(y> -1.7&&end<4.65))continue
   for(let n=0;n<levels.length;n++){
    const level=levels[n]
    if(level<y||level>=end)continue
    const t=(level-y)/(end-y)
    const x=mesh[a]+t*(mesh[b]-mesh[a])
    const profile=sections[x>0?1:0]
    const bound=level>0?Math.abs(x):mesh[a+2]+t*(mesh[b+2]-mesh[a+2])
    profile[n]=Math.max(profile[n],bound)
   }
  }
 }
 for(const [cap,insertion,arm,above,knee,below] of sections){
  const relief=100*(knee-(above+below)/2)
  assert(relief>5&&relief<12,'knee profile flattened or spiked')
  assert(cap-insertion>.012&&cap-insertion<.10,'deltoid taper lost or exaggerated')
  assert(arm-insertion>.02&&arm-insertion<.12,'abrupt upper arm transition')
 }
}
checkLimbs(vertices,0)
checkHips(vertices,0)
checkCrossings(vertices,indices,bodyIndices,0)
function checkSurface(fitted,height){
 for(let p=0;p<fitted.length;p+=13){
  let gap=0
  for(let k=0;k<3;k++)gap+=(fitted[p+6+k]-vertices[p+k])*vertices[p+9+k]
  assert(gap>=-.00001,'cloth penetrated a local contact plane')
  assert(fitted[p+7]>=floorY-.00001,'cloth penetrated the floor')
  assert(Math.abs(Math.hypot(fitted[p+9],fitted[p+10],fitted[p+11])-1)<.00001,'invalid cloth normal')
  if(height)assert(Math.abs(height[p/13]-Math.max(0,gap))<.000001,'incorrect contact height')
 }
 checkLimbs(fitted,6)
 checkHips(fitted,6)
 checkCrossings(fitted,indices,bodyIndices,6)
 for(const side of [-1,1]){
  let heel=Infinity,ball=Infinity
  for(let i=0;i<bodyCount;i++){
   const p=13*i+6
   if(side*fitted[p]<0||fitted[p+1]>-6.25)continue
   const z=fitted[p+2]-(side<0?.56:-.33)
   if(z<.4)heel=Math.min(heel,fitted[p+1])
   if(z>1)ball=Math.min(ball,fitted[p+1])
  }
  for(const y of [heel,ball])assert(Math.abs(y-floorY)<.001,'sole lost contact with floor')
 }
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
  return {rel:(result[1]-.5*(result[0]+result[2]))*100,centre:result[1]*100}
 }
 const pelvic=profile(1.08,1).rel,seat=profile(1.84,-1).rel
 const lower=profile(1.085,-1).rel,turn=profile(1.01,-1).rel
 assert(lower> -9.5&&lower<0&&turn> -11.5&&turn<0,'pinched or flattened rear rise')
 const lumbar=[3.04,3.08,3.12].map(y=>profile(y,-1).centre)
 assert(Math.abs(lumbar[0]-2*lumbar[1]+lumbar[2])<.35,'ridge at lumbar transition')
 const collarMm=Math.max(...seam.map(i=>{
  const p=13*i
  let d=0
  for(let j=0;j<3;j++)d+=(fitted[p+j+6]-vertices[p+j])*vertices[p+j+3]
  return 100*d
 }))
 assert(collarMm<2.5,'binding lifted away from the neck')
 assert(pelvic> -4 && pelvic<10,'pinched or overextended lower front')
 assert(seat> -10 && seat<3,'seat must span the centre')
 return {collarMm:collarMm.toFixed(2),pelvicMm:pelvic.toFixed(2),seatMm:seat.toFixed(2),
  lowerMm:lower.toFixed(2),turnMm:turn.toFixed(2)}
}
const pattern=cutSleeves(vertices,indices,bodyIndices)
const solver=createSolver(vertices,indices,bodyCount,bodyIndices,pattern)
// Sample the distal back of each finger using material coordinates.
// The little fingers on this mesh have much shallower nail beds.
function checkGloves(fitted){
 const {digit,uv}=pattern.glove
 const peak=new Float32Array(8)
 for(let i=0;i<bodyCount;i++){
  if(!digit[i])continue
  const p=13*i
  let gap=0
  for(let k=0;k<3;k++)gap+=100*(fitted[p+6+k]-vertices[p+k])*vertices[p+9+k]
  assert(gap>-.001 && gap<2,'finger contact violated or fabric floating')
  if(Math.abs(uv[i*5])<.88 && uv[i*5+2]>.075 && uv[i*5+2]<.26)
   peak[digit[i]-1]=Math.max(gap,peak[digit[i]-1])
 }
 peak.forEach((h,k)=>assert(h>(k<6 ? .5 : .05),'fabric collapsed into a nail fold'))
 return Array.from(peak,h=>Number(h.toFixed(3)))
}
// With the same sewn shape, prestrain and contact planes, remove just
// flexural rigidity. Every region of the connected shell must respond.
function checkBending(fitted){
 const free=solver.result({...textiles[0],bend:0})
 const peak={}
 for(let i=0;i<vertexCount;i++){
  const p=i*13,y=vertices[p+1]
  const region=i>=bodyCount?'hood':pattern.arm[i]?(y<1.45?'gloves':'sleeves'):
   y>4?'chest':y>2?'waist':y>.3?'hips':y> -5.8?'legs':'feet'
  const d=100*Math.hypot(fitted[p+6]-free[p+6],fitted[p+7]-free[p+7],fitted[p+8]-free[p+8])
  peak[region]=Math.max(peak[region]??0,d)
 }
 console.log({bendResponseMm:peak})
 assert.equal(Object.keys(peak).length,8)
 for(const [region,d] of Object.entries(peak))assert(d>.00001&&d<2,'lost or unstable bending in '+region)
}
let reference
const presets=textiles.map(({tension},type)=>[type,tension/100])
const settings=process.argv.includes('--limits')
 ?textiles.flatMap((_,type)=>[[type,0],[type,1]])
 :[[0,0],[0,1],...presets,[0,0]]
function referenceFit(type,t){
 solver.advance(t,type,steps.body)
 const fitted=solver.result()
 if(type===0&&t===0){
  if(reference)assert(Buffer.from(reference.buffer).equals(Buffer.from(fitted.buffer)))
  reference=fitted
 }
 return fitted
}
function verify(fitted,type,t,height){
 assert(fitted.every(Number.isFinite))
 let chest=0,navel=0,hood=0
 for(let i=0;i<bodyCount;i++){
  const p=13*i,x=Math.abs(vertices[p]),y=vertices[p+1],z=vertices[p+2]
  if(z<1||x>.15)continue
  const gap=(fitted[p+8]-z)*100
  if(y>4.55&&y<5.8)chest=Math.max(chest,gap)
  if(y>1.8&&y<3.3)navel=Math.max(navel,gap)
 }
 for(let i=bodyCount;i<vertexCount;i++){
  const p=i*13
  let d=0
  for(let k=0;k<3;k++)d+=(fitted[p+6+k]-vertices[p+k])*vertices[p+9+k]
  hood=Math.max(hood,d*100)
 }
 assert(hood>0 && hood<20,'hood must respond without unstable spikes')
 console.log({type,t,...checkSurface(fitted,height),hoodMm:hood.toFixed(2),chestMm:chest.toFixed(2),navelMm:navel.toFixed(2),fingerGapMm:checkGloves(fitted)})
 assert(chest>5 && chest<16,'front panel must span the sternum')
 assert(navel>1,'front panel must span the navel')
}

if(process.argv.includes('--gpu-fallback')){
 const {openCompute,compare}=await import('./check-compute.mjs')
 const browser=await openCompute({failRead:true})
 try{
  const result=await browser.run(0,.72)
  compare(referenceFit(0,.72),result)
  verify(result.buffer,0,.72)
 }finally{await browser.close()}
}else if(process.argv.includes('--gpu')){
 const {openCompute,compare}=await import('./check-compute.mjs')
 const browser=await openCompute()
 try{
  const cases=process.argv.includes('--limits')?settings:presets
  for(const [type,t] of cases){
   const result=await browser.run(type,t)
   compare(referenceFit(type,t),result)
   verify(result.buffer,type,t)
   if(type===0&&t===.72){
    const cached=await browser.run(type,t,true)
    assert.deepEqual(cached.buffer,result.buffer,'cancellation changed the cached shape')
   }
  }
 }finally{await browser.close()}
}else{
 for(const [type,t] of settings){
  const fitted=referenceFit(type,t)
  verify(fitted,type,t,solver.height)
  if(type===0&&t===.72)checkBending(fitted)
 }
}
