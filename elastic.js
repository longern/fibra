import {frontPanel} from './membrane.js'
// The remaining shell uses damped 3D springs and local tangent-plane contact.
export function createSolver(vertices,indices,bodyCount,limit){
 const count=vertices.length/13
 const panel=frontPanel(vertices,indices,limit)
 const floats=n=>new Float32Array(n)
 const pos=floats(3*count),normal=floats(3*count)
 const height=floats(count),velocity=floats(3*count),force=floats(3*count)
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
  // Hold only the neck join and the crown pole. Short finger and toe
  // sleeves have limited slip to keep neighbouring digits separate.
  const distal=Math.max(0,Math.min(1,(y+6.1)*3,(3.0-x)*3))
  mobility[i]=i<bodyCount? Math.max(0,Math.min(1,(6.85-y)*3))*(.32+.68*distal)
     : Math.max(0,Math.min(1,(y-6.98)*5,(9.585-y)*20))
 }
 // Four flat tapered hood gores, joined around a periodic ring.
 // Edge rest lengths come from the flat pieces, including across the nose.
 const ring=128,apex=count-1
 function hoodLength(i,j){
  const row=k=>Math.floor((k-bodyCount)/ring)
  const r=row(i),s=row(j)
  const theta=k=>Math.min(Math.PI/2,Math.max(0,k-53)*Math.PI/48)
  const radius=k=>(.59+.285*Math.min(1,k/24))*Math.cos(theta(k))
  const meridian=k=>Math.min(k,53)*.041+.79*theta(k)
  const da=2*Math.PI/ring
  if(i===apex||j===apex)return .21
  const col=k=>(k-bodyCount)%ring
  const du=((col(j)-col(i)+192)%128)-64
  const u=((col(i)+16+(du<0?-.5:0))%32)-16+(du<0?.5:0)
  const dx=da*((u+du)*radius(s)-u*radius(r))
  return Math.hypot(dx,meridian(s)-meridian(r))
 }
 function spring(i,j,k){
  if(!mobility[i]&&!mobility[j])return
  const x=pos[i*3]-pos[j*3],y=pos[i*3+1]-pos[j*3+1],z=pos[i*3+2]-pos[j*3+2]
  const len=Math.hypot(x,y,z)
  if(len<1e-6)return
  edges[2*total]=i;edges[2*total+1]=j
  length[total]=i>=bodyCount?hoodLength(i,j):len;weight[total++]=k
  degree[i]+=k;degree[j]+=k
 }
 for(let k=0;k<limit/2;k+=3){
  const a=indices[k],b=indices[k+1],c=indices[k+2],d=indices[k+limit/2+2]
  // Two faces share each perimeter spring. Diagonals resist shear.
  spring(a,b,.5);spring(b,c,.5);spring(c,d,.5);spring(d,a,.5)
  spring(a,c,.32);spring(b,d,.32)
 }
 const saddle={nodes:[],links:[],valence:floats(count)}
 function gusset(i,j){
  const x=vertices[i*13],y=vertices[i*13+1],z=vertices[i*13+2]
  if(Math.abs(x)>.42||y<.53||y>1.32||z<-.25||z>1.15)return
  if(!saddle.valence[i]++)saddle.nodes.push(i)
  saddle.links.push(3*i,3*j)
 }
 for(let k=0;k<limit/2;k+=3){
  const a=indices[k],b=indices[k+1],c=indices[k+2],d=indices[k+limit/2+2]
  gusset(a,b);gusset(b,c);gusset(c,d);gusset(d,a)
 }
 const initial=pos.slice()
 let setting
 function advance(tension,type,steps){
  const current=tension+':'+type
  if(setting!==current){
   pos.set(initial)
   velocity.fill(0)
   setting=current
  }
  panel.solve(tension,type)
  const shrink=.018+.235*tension
  const stiffness=[1.16,.84,.98,.68][type]

  for(let step=0;step<steps;step++){
   force.fill(0)
   for(let t=0;t<total;t++){
    const i=edges[t*2],j=edges[t*2+1],a=i*3,b=j*3
    const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2]
    const len=Math.sqrt(x*x+y*y+z*z+1e-14)
    const strain=1-length[t]*(1-shrink)/len
    // Knitted fabric offers little resistance to compression.
    const k=weight[t]*stiffness*strain*(strain>=0?1:.06)
    force[a]+=k*x;force[a+1]+=k*y;force[a+2]+=k*z
    force[b]-=k*x;force[b+1]-=k*y;force[b+2]-=k*z
   }
   for(let i=0;i<count;i++){
    if(!mobility[i])continue
    const a=i*3,p=i*13
    const nx=normal[a],ny=normal[a+1],nz=normal[a+2]
    // Integrate all three components. Tangential motion is resisted by
    // a soft registration spring, not locked to the initial normal.
    const s=.62/degree[i]
    for(let k=0;k<3;k++){
     velocity[a+k]=(.81*velocity[a+k]+s*force[a+k])*mobility[i]
     pos[a+k]+=velocity[a+k]
    }
    const dx=pos[a]-vertices[p],dy=pos[a+1]-vertices[p+1],dz=pos[a+2]-vertices[p+2]
    const d=dx*nx+dy*ny+dz*nz
    const slide=i>=bodyCount?.017:.055
    const correction=Math.max(0,-d)+slide*d
    pos[a]+=nx*correction-slide*dx
    pos[a+1]+=ny*correction-slide*dy
    pos[a+2]+=nz*correction-slide*dz
    if(d<0){
     const vn=Math.min(0,nx*velocity[a]+ny*velocity[a+1]+nz*velocity[a+2])
     velocity[a]-=vn*nx;velocity[a+1]-=vn*ny;velocity[a+2]-=vn*nz
    }
    }
  }
 }
 function result(){
  const surface=pos.slice()
  const out=vertices.slice(),n=floats(count*3)
  // A separate four-edge patch spans the saddle. The pinned perimeter
  // joins the inseams, seat and lower front. Minimize membrane energy
  // inside it with the contact half-spaces as inequality constraints.
  const q=surface.slice(),sum=floats(count*3)
  for(let step=0;step<110;step++){
   for(const i of saddle.nodes){
    const a=i*3
    sum[a]=sum[a+1]=sum[a+2]=0
   }
   for(let e=0;e<saddle.links.length;e+=2){
    const a=saddle.links[e],b=saddle.links[e+1]
    sum[a]+=q[b];sum[a+1]+=q[b+1];sum[a+2]+=q[b+2]
   }
   for(const i of saddle.nodes){
    const a=i*3,p=i*13
    for(let k=0;k<3;k++)q[a+k]+=.72*(sum[a+k]/saddle.valence[i]-q[a+k])
    let d=0
    for(let k=0;k<3;k++)d+=(q[a+k]-vertices[p+k])*normal[a+k]
    if(d<0)for(let k=0;k<3;k++)q[a+k]-=d*normal[a+k]
   }
  }
  for(const i of saddle.nodes){
   const a=i*3,p=i*13
   for(let k=0;k<3;k++)surface[a+k]=q[a+k]
   const lift=Math.max(0,vertices[p+1]-surface[a+1])
   out[p+12]+=Math.min(.64,5*lift)*(1-out[p+12])
  }
  panel.apply(surface,out,bodyCount)
  for(let t=0;t<limit;t+=3){
   const a=3*indices[t],b=3*indices[t+1],c=3*indices[t+2]
   const x=surface[b]-surface[a],y=surface[b+1]-surface[a+1],z=surface[b+2]-surface[a+2]
   const u=surface[c]-surface[a],v=surface[c+1]-surface[a+1],w=surface[c+2]-surface[a+2]
   const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
   for(let j=t;j<t+3;j++){
    const i=indices[j]*3
    n[i]+=nx;n[i+1]+=ny;n[i+2]+=nz
   }
  }
  for(let i=0;i<count;i++){
   const a=i*3,p=i*13
   // Gap diagnostics exclude tangential slip outside the front panel.
   const dx=surface[a]-vertices[p],dy=surface[a+1]-vertices[p+1],dz=surface[a+2]-vertices[p+2]
   const contact=dx*normal[a]+dy*normal[a+1]+dz*normal[a+2]
   const gap=dx===0&&dy===0?Math.max(0,dz):Math.max(0,contact)
   height[i]=gap
   if(i>=bodyCount)out[p+12]+=(1-out[p+12])*Math.min(1,gap/.05)
   const mag=Math.hypot(n[a],n[a+1],n[a+2])||1
   for(let k=0;k<3;k++){
    out[p+6+k]=surface[a+k]
    out[p+9+k]=vertices[p+3+k]*(1-mobility[i])+mobility[i]*n[a+k]/mag
   }
  }
  return out
 }
 return {advance,result,height,total}
}
