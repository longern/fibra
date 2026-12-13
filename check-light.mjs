import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {boxes,emitters,makeLights,layers,floorSize,samplesPerBox} from './studio.js'
import {groundLight} from './ground.js'
import {probeLevels,mipLevels} from './probe.js'
import {dimensions,lower,pitch,zero,garmentDistance} from './proximity.js'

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

// The sweep is behind the model (-Z), the dark wall is in front
// (+Z), and the ceiling (+Y) must be dimmer than the white floor.
const levels=[...probeLevels(readFileSync('public/studio.bin').buffer)]
assert.equal(levels.length,mipLevels)
const peaks=levels.map(({side,texels},mip)=>{
 const average=Array(6).fill(0)
 let peak=0
 for(let i=1;i<texels.length;i+=4){
  const radiance=64*(texels[i]/255)**4
  peak=Math.max(peak,radiance)
  average[Math.floor(i/(4*side*side))]+=radiance/(side*side)
 }
 if(!mip){
  assert(average[2]<average[3]&&average[4]<average[5])
  assert(peak>10,'studio highlights were clipped to display range')
 }
 return peak
})
assert(peaks.at(-1)<peaks[0]*.15,'roughness failed to soften the reflected lights')

// Verify sign on both sides of the garment, allowing the coarsest
// cells to span narrow gaps between adjacent fingers and toes.
const distance=garmentDistance(cloth)
for(const sign of [-1,1]){
 let valid=0,total=0
 for(let i=0;i<count;i+=10){
  let index=0
  for(let axis=2;axis>=0;axis--){
   const pos=cloth[13*i+6+axis]+sign*.075*cloth[13*i+9+axis]
   const cell=Math.floor((pos-lower[axis])/pitch)
   assert(cell>=0&&cell<dimensions[axis])
   index=index*dimensions[axis]+cell
  }
  if(sign*(distance[index]-zero)>0)valid++
  total++
 }
 assert(valid/total>.93,'invalid local reflection field')
}
console.log({reflectionPeaks:peaks.map(p=>p.toFixed(2)),cells:distance.length})
