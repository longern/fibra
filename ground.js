import {emitters,floorY,floorSize as size,floorExtent} from './studio.js'

// Orthogonal receiver in the XZ plane. Integrate the softbox shadows once
// per equilibrium shape on the worker. A finer quadrature here avoids
// distinct silhouettes of the same foot in the broad penumbra.
export function groundLight(cloth,proxy){
 const count=size*size
 const blocked=new Float32Array(count*4),total=new Float32Array(count*4)
 const mask=new Uint8Array(count)
 const toPixel=size/(2*floorExtent),mid=(size-1)*.5
 // Compact only the referenced vertices, preserving the solver's positions.
 const remap=new Map(),points=[]
 const faces=proxy.map(i=>{
  if(!remap.has(i)){
   remap.set(i,points.length/3)
   const j=13*i+6
   points.push(cloth[j],cloth[j+1],cloth[j+2])
  }
  return remap.get(i)
 })
 const x=new Float32Array(points.length/3),z=new Float32Array(x.length)
 for(const {point,normal,energy,index} of emitters(96)){
  const dy=point.y-floorY
  if(dy<=0)continue
  mask.fill(0)
  // Project along rays from this sample on the light to the receiver.
  for(let i=0;i<x.length;i++){
   const scale=dy/Math.max(.01,point.y-points[3*i+1])
   x[i]=(point.x+(points[3*i]-point.x)*scale)*toPixel+mid
   z[i]=(point.z+(points[3*i+2]-point.z)*scale)*toPixel+mid
  }
  // Rasterize the union, so overlapping occluders never count twice.
  for(let i=0;i<faces.length;i+=3){
   const a=faces[i],b=faces[i+1],c=faces[i+2]
   const lo=Math.max(0,Math.ceil(Math.min(z[a],z[b],z[c])))
   const hi=Math.min(size-1,Math.floor(Math.max(z[a],z[b],z[c])))
   if(lo>hi)continue
   const left=Math.max(0,Math.ceil(Math.min(x[a],x[b],x[c])))
   const right=Math.min(size-1,Math.floor(Math.max(x[a],x[b],x[c])))
   if(left>right)continue
   const u=x[b]-x[a],v=z[b]-z[a],r=x[c]-x[a],s=z[c]-z[a]
   const det=u*s-r*v
   if(!det)continue
   for(let j=lo;j<=hi;j++){
    const h=j-z[a]
    for(let k=left;k<=right;k++){
     const w=k-x[a],ab=w*s-h*r,ac=h*u-w*v
     if(det>0?ab>=0&&ac>=0&&ab+ac<=det:ab<=0&&ac<=0&&ab+ac>=det)mask[j*size+k]=1
    }
   }
  }
  // Exactly the same Le * dA * cos(source) * cos(receiver) / r² as
  // the surface shader. Store each light separately for instant relighting.
  for(let j=0;j<size;j++){
   const dz=point.z-(j-mid)/toPixel
   for(let k=0;k<size;k++){
    const dx=point.x-(k-mid)/toPixel
    const r2=dx*dx+dy*dy+dz*dz
    const flux=energy*dy*Math.max(0,-dx*normal.x-dy*normal.y-dz*normal.z)/(r2*r2)
    const pixel=j*size+k,channel=pixel*4+index
    total[channel]+=flux
    if(mask[pixel])blocked[channel]+=flux
   }
  }
 }
 // One RGBA8 texture with blocked and unoccluded irradiance on two rows
 // of tiles. Square-root encoding keeps very soft shadows visible.
 const result=new Uint8Array(8*count)
 for(let i=0;i<total.length;i++){
  result[i]=Math.min(255,Math.round(127.5*Math.sqrt(blocked[i])))
  result[i+total.length]=Math.min(255,Math.round(127.5*Math.sqrt(total[i])))
 }
 return result
}
