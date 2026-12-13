// High-friction contact: each cloth node can move outward along its own
// contact normal. Lengths and elastic forces are evaluated in 3D.
export function createSolver(vertices,indices,count,limit){
 const floats=n=>new Float32Array(n)
 const pos=floats(3*count),normal=floats(3*count)
 const height=floats(count),velocity=floats(count),force=floats(count)
 const mobility=floats(count),degree=floats(count)
 const edges=new Int32Array(limit*2),length=floats(limit),weight=floats(limit)
 let total=0
 for(let i=0;i<count;i++){
  const p=i*13
  for(let k=0;k<3;k++){
   pos[3*i+k]=vertices[p+k]
   normal[3*i+k]=vertices[p+9+k]
  }
  const x=Math.abs(vertices[p]),y=vertices[p+1]
  // Hold the neck join and the narrow individual toe and finger sleeves.
  mobility[i]=Math.max(0,Math.min(1,(6.85-y)*3,(y+6.1)*3,(3.0-x)*3))
 }
 function spring(i,j,k){
  if(!mobility[i]&&!mobility[j])return
  const x=pos[i*3]-pos[j*3],y=pos[i*3+1]-pos[j*3+1],z=pos[i*3+2]-pos[j*3+2]
  const len=Math.hypot(x,y,z)
  if(len<1e-6)return
  edges[2*total]=i;edges[2*total+1]=j
  length[total]=len;weight[total++]=k
  degree[i]+=k;degree[j]+=k
 }
 for(let k=0;k<limit/2;k+=3){
  const a=indices[k],b=indices[k+1],c=indices[k+2],d=indices[k+limit/2+2]
  // Two faces share each perimeter spring. Diagonals resist shear.
  spring(a,b,.5);spring(b,c,.5);spring(c,d,.5);spring(d,a,.5)
  spring(a,c,.32);spring(b,d,.32)
 }
 function advance(tension,type,steps){
  const shrink=.018+.235*tension
  const stiffness=[1.16,.84,.98,.68][type]
  const bending=[.043,.074,.036,.054][type]
  for(let step=0;step<steps;step++){
   force.fill(0)
   for(let t=0;t<total;t++){
    const i=edges[t*2],j=edges[t*2+1],a=i*3,b=j*3
    const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2]
    const len=Math.sqrt(x*x+y*y+z*z+1e-14)
    const strain=1-length[t]*(1-shrink)/len
    // Knitted fabric offers little resistance to compression.
    const k=weight[t]*stiffness*strain*(strain>=0?1:.06)
    const bend=weight[t]*bending*(height[j]-height[i])
    force[i]+=k*(x*normal[a]+y*normal[a+1]+z*normal[a+2])+bend
    force[j]-=k*(x*normal[b]+y*normal[b+1]+z*normal[b+2])+bend
   }
   for(let i=0;i<count;i++){
    if(!mobility[i])continue
    // Damped integration and a unilateral collision constraint.
    const dv=force[i]/Math.max(.01,degree[i])-.004*height[i]
    const speed=(.86*velocity[i]+.72*dv)*mobility[i]
    height[i]=Math.max(0,height[i]+speed)
    velocity[i]=height[i]>0?speed:0
    for(let k=0;k<3;k++)pos[i*3+k]=vertices[i*13+k]+height[i]*normal[i*3+k]
   }
  }
 }
 function result(){
  const out=vertices.slice(),n=floats(count*3)
  for(let t=0;t<limit;t+=3){
   const a=3*indices[t],b=3*indices[t+1],c=3*indices[t+2]
   const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2]
   const u=pos[c]-pos[a],v=pos[c+1]-pos[a+1],w=pos[c+2]-pos[a+2]
   const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
   for(let j=t;j<t+3;j++){
    const i=indices[j]*3
    n[i]+=nx;n[i+1]+=ny;n[i+2]+=nz
   }
  }
  for(let i=0;i<count;i++){
   const a=i*3,p=i*13
   const mag=Math.hypot(n[a],n[a+1],n[a+2])||1
   for(let k=0;k<3;k++){
    out[p+6+k]=pos[a+k]
    out[p+9+k]=vertices[p+3+k]*(1-mobility[i])+mobility[i]*n[a+k]/mag
   }
  }
  return out
 }
 return {advance,result,height,total}
}
