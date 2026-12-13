// Positions and distances use the same decimetre units as the suit. Each
// rectangular emitter faces the subject. Radiance is relative to exposure.
import {PerspectiveCamera,Vector3} from 'three'
export const boxes=[
 // centre, width, height, emitted radiance
 [[-16,4,7.2], 5.5,21, 8.95],
 [[ 17,4,6.7], 5.2,21, 7.9],
 [[  2,12,23], 22,15, 1.42],
 [[ -4,12,-21],24,16, 2.15]
]
export const powers=[
 [1.14,.94,1.05,1.15], // studio
 [1.65,.12,.38,.68],   // left key
 [.32,.32,1.95,.55]    // frontal fill
]
export const shadowSize=[512,896]
export const samplesPerBox=6
export const layers=samplesPerBox*boxes.length
export const floorY=-6.75
export const floorSize=256
export const floorExtent=10
const target=new Vector3(0,1.4,.4)
export function* emitters(count){
 for(const [index,[xyz,width,height,radiance]] of boxes.entries()){
  const center=new Vector3(...xyz)
  const normal=target.clone().sub(center).normalize()
  const right=normal.clone().cross(new Vector3(0,1,0)).normalize()
  const up=right.clone().cross(normal)
  // Equal area strata along the long axis, decorrelated across the other.
  for(let k=0;k<count;k++){
   const a=(k+.5)/count-.5
   const offset=count===6?[2,5,1,4,0,3][k]:(k*37)%count
   const b=(offset+.5)/count-.5
   const point=center.clone()
    .addScaledVector(right,width*(index<2?b:a))
    .addScaledVector(up,height*(index<2?a:b))
   yield {point,normal,energy:radiance*width*height/count,index}
  }
 }
}
export function makeLights(){
 const data=new Float32Array(layers*24)
 const camera=new PerspectiveCamera()
 let offset=0
 for(const {point,normal,energy} of emitters(samplesPerBox)){
  camera.position.copy(point)
  camera.lookAt(target)
  camera.updateMatrixWorld()
  // Fit a perspective frustum to the bounds of all shadow casters.
  let l=0,r=0,t=0,d=0,min=Infinity,max=0
  for(const x of [-3.6,3.6])for(const y of [-6.9,9.8])for(const z of [-1.7,3.5]){
   const p=new Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse)
   min=Math.min(min,-p.z);max=Math.max(max,-p.z)
   l=Math.min(l,p.x/-p.z);r=Math.max(r,p.x/-p.z)
   t=Math.max(t,p.y/-p.z);d=Math.min(d,p.y/-p.z)
  }
  const near=min*.96
  const m=camera.projectionMatrix.makePerspective(l*near,r*near,t*near,d*near,near,max*1.04)
  m.multiply(camera.matrixWorldInverse).toArray(data,offset)
  // Store Le * dA. The integrator applies both cosines and 1 / r².
  data.set([...point.toArray(),energy,...normal.toArray(),0],offset+16)
  offset+=24
 }
 return data
}
