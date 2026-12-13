// Short-range tracing on the solved garment. One centimetre per cell,
// with a margin around the extremities. All world positions are in dm.
export const dimensions=[88,184,64], lower=[-4.4,-7.6,-2.4], pitch=.1
export const units=160, zero=16

export function garmentDistance(vertices){
 const [w,h,d]=dimensions, plane=w*h, count=plane*d
 const nearest=new Float32Array(count).fill(Infinity)
 const field=new Uint8Array(count).fill(255)
 for(let i=0;i<vertices.length;i+=13){
  const x=(vertices[i+6]-lower[0])/pitch-.5
  const y=(vertices[i+7]-lower[1])/pitch-.5
  const z=(vertices[i+8]-lower[2])/pitch-.5
  const a=Math.round(x),b=Math.round(y),c=Math.round(z)
  // In the narrow band use distance to the closest local tangent plane.
  // This preserves subcell contact positions without voxel stair steps.
  for(let k=c-1;k<=c+1;k++)for(let j=b-1;j<=b+1;j++){
   const dy=j-y,dz=k-z,base=k*plane+j*w
   const r2=dy*dy+dz*dz
   for(let l=a-1;l<=a+1;l++){
    const dx=l-x,sq=r2+dx*dx,index=base+l
    if(sq>2.25||sq>=nearest[index])continue
    nearest[index]=sq
    const projection=dx*vertices[i+9]+dy*vertices[i+10]+dz*vertices[i+11]
    field[index]=Math.max(0,zero+Math.round(projection*pitch*units))
   }
  }
 }
 // Extend only into empty cells. A conservative L1 distance is enough
 // to skip open space between limbs. Don't erode the signed contact band.
 const step=Math.floor(units*pitch/Math.sqrt(3))
 for(let i=plane+w+1;i<count;i++){
  if(nearest[i]===Infinity)
   field[i]=Math.min(255,step+Math.min(field[i-1],field[i-w],field[i-plane]))
 }
 for(let i=count-plane-w-2;i>=0;i--){
  if(nearest[i]===Infinity)
   field[i]=Math.min(field[i],step+Math.min(field[i+1],field[i+w],field[i+plane]))
 }
 return field
}
