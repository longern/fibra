import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {boxes,emitters,makeLights,layers,floorSize,samplesPerBox} from './studio.js'
import {groundLight} from './ground.js'

const mesh=readFileSync('public/form.bin'),proxy=readFileSync('public/caster.bin')
const count=mesh.readUint32LE()
const cloth=new Float32Array(mesh.buffer,mesh.byteOffset+16,count*13)
const indices=new Uint32Array(proxy.buffer,proxy.byteOffset,proxy.length/4)
assert.equal(indices.length%3,0)
assert(indices.every(i=>i<count))
const data=makeLights()
assert(data.every(Number.isFinite))
assert.equal(data.length,layers*24)
for(const samples of [samplesPerBox,96]){
 const totals=boxes.map(()=>0)
 for(const {point,normal,index,energy} of emitters(samples)){
  assert(Math.abs(normal.length()-1)<1e-6)
  assert(point.y>-6.75)
  totals[index]+=energy
 }
 boxes.forEach(([,w,h,le],i)=>assert(Math.abs(totals[i]-w*h*le)<1e-6))
}
const ground=groundLight(cloth,indices)
const pixels=floorSize*floorSize
assert.equal(ground.length,pixels*8)
let occluded=0,weightedX=[0,0],sum=[0,0]
for(let k=0;k<pixels*4;k++){
 assert(ground[k]<=ground[k+pixels*4])
 if(ground[k]>0)occluded++
 const lamp=k%4
 if(lamp<2){
  const weight=ground[k]**2
  weightedX[lamp]+=((k>>2)%floorSize)*weight
  sum[lamp]+=weight
 }
}
assert(occluded>pixels*.02)
assert(weightedX[0]/sum[0]>weightedX[1]/sum[1],'left light casts a shadow towards the right')
// When no geometry blocks the same lights, no foot-shaped shadow may remain.
const empty=groundLight(cloth,new Uint32Array())
assert(empty.subarray(0,4*pixels).every(v=>!v))
assert.deepEqual(empty.subarray(4*pixels),ground.subarray(4*pixels))
console.log({layers,shadowTriangles:indices.length/3,occluded})
