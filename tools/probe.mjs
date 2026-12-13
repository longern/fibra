// Studio Small 09, Sergej Majboroda, Poly Haven (CC0)
// https://polyhaven.com/a/studio_small_09
// curl -fLO https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr
// node tools/probe.mjs studio_small_09_1k.hdr
import {readFileSync,writeFileSync} from 'node:fs'
import {FloatType} from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {faceSize,mipLevels} from '../probe.js'

const source=readFileSync(process.argv[2])
const {data,width,height}=new HDRLoader().setDataType(FloatType).parse(
 source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength))
const {PI,sin,cos,atan2,asin,sqrt,max,min,floor}=Math

function direction(face,u,v){
 return [[1,-v,-u],[-1,-v,u],[u,1,v],[u,-1,-v],[u,-v,1],[-u,-v,-1]][face]
}
// Orient the probe with the dark wall behind the camera and the sweep
// behind the subject. Interpolate and integrate in linear radiance.
function add(rgb,x,y,z,weight){
 const u=(.75+atan2(x,z)/(2*PI))*width-.5
 const v=min(height-1,max(0,(.5-asin(min(1,max(-1,y)))/PI)*height-.5))
 const ix=floor(u),iy=floor(v),fx=u-ix,fy=v-iy
 const a=4*(iy*width+ix%width),b=4*(iy*width+(ix+1)%width)
 const row=iy<height-1?width*4:0
 for(let k=0;k<3;k++){
  const top=data[a+k]*(1-fx)+data[b+k]*fx
  const bottom=data[a+k+row]*(1-fx)+data[b+k+row]*fx
  rgb[k]+=weight*(top*(1-fy)+bottom*fy)
 }
}

function lobe(mip){
 // Importance sample GGX about R = N = V, including cosine weighting.
 // Use a common set of directions per mip so face boundaries stay smooth.
 const count=min(4096,64*2**mip),alpha=2**mip/(2*faceSize)
 const samples=[]
 let total=0
 for(let i=0;i<count;i++){
  const t=(i+.5)/count,q=alpha*alpha*t/(1-t)
  const nz=(1-q)/(1+q)
  if(nz<=0)break
  const r=sqrt(1-nz*nz),phi=i*PI*(3-sqrt(5))
  samples.push([r*cos(phi),r*sin(phi),nz])
  total+=nz
 }
 return {samples,total}
}
const chain=[]
for(let mip=0;mip<mipLevels;mip++){
 const side=faceSize>>mip,{samples,total}=lobe(mip)
 const output=Buffer.alloc(6*side*side*4)
 let offset=0
 for(let f=0;f<6;f++)for(let j=0;j<side;j++)for(let i=0;i<side;i++){
  const d=direction(f,(2*i+1)/side-1,(2*j+1)/side-1)
  const mag=Math.hypot(...d)
  const [x,y,z]=d.map(v=>v/mag)
  const h=Math.hypot(x,z),tx=z/h,tz=-x/h
  const rgb=[0,0,0]
  for(const [u,v,w] of samples){
   add(rgb,w*x+u*tx+v*y*tz,w*y+v*h,w*z+u*tz-v*y*tx,w)
  }
  // Fourth-root encoding keeps dark stands and unclipped highlights
  // on devices without filterable floating-point texture support.
  for(const value of rgb)output[offset++]=Math.round(255*min(1,(value/(64*total))**.25))
  output[offset++]=255
 }
 chain.push(output)
}
writeFileSync('public/studio.bin',Buffer.concat(chain))
