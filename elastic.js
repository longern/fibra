import {fittedPanels} from './membrane.js'
import {cutSleeves,sleeveEdge,sewnEdge} from './sleeve.js'
import {createShell} from './shell.js'
import {textiles} from './textiles.js'
import {fingerEdge} from './fingers.js'
// Fit the panels and seams, then equilibrate the continuous shell.
export function createSolver(vertices,indices,bodyCount,limit,sleeves=cutSleeves(vertices,indices,limit)){
 const count=vertices.length/13
 const panel=fittedPanels(vertices,indices,limit)
 const floats=n=>new Float32Array(n)
 const pos=floats(3*count),normal=floats(3*count)
 const height=floats(count),velocity=floats(3*count),force=floats(3*count)
 const mobility=floats(count),degree=floats(count),collar=floats(count),neck=floats(count)
 // Each perimeter edge is incident on two cells. Keep a single spring
 // with the combined stiffness, plus the shear diagonals of the quads.
 const capacity=Math.ceil(2*limit/3)
 const edges=new Int32Array(capacity*2),length=floats(capacity),weight=floats(capacity),takeup=floats(capacity)
 let total=0
 for(let i=0;i<count;i++){
  const p=i*13
  for(let k=0;k<3;k++){
   pos[3*i+k]=vertices[p+k]
   normal[3*i+k]=vertices[p+9+k]
  }
  const x=Math.abs(vertices[p]),y=vertices[p+1]
  // The curved neckline is part of the cloth, free to slide with
  // the panels on either side. Only the crown pole stays fixed.
  const distal=Math.max(0,Math.min(1,(y+6.1)*3,(3.0-x)*3))
  mobility[i]=i<bodyCount?.32+.68*distal:Math.max(0,Math.min(1,(9.585-y)*20))
  if(y>6.1&&y<7.85){
   const z=vertices[p+2]-.395,r=Math.hypot(x,z),c=z/r
   const offset=y-(6.956-.255*c-.225*c*c)
   collar[i]=Math.exp(-((offset/.064)**2))
   neck[i]=Math.max(0,Math.min(1,(offset+.32)/.28,(7.85-y)/.52,(1.44-r)/.31))
  }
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
  const hem=Math.min(collar[i],collar[j])
  // Use the actual varying run around the side neck, then blend into
  // the flat gores above the jaw. Slight negative ease in the binding.
  const transition=Math.min(1,Math.max(0,(Math.min(pos[i*3+1],pos[j*3+1])-7.20)/.46))
  const pattern=i>=bodyCount&&j>=bodyCount?len+(hoodLength(i,j)-len)*transition:len
  // Keep enough length from the neckline to the chin. Negative ease
  // goes around the neck so the hood does not pull the binding up.
  const zone=(neck[i]+neck[j])*.5
  takeup[total]=1
  length[total]=pattern
  if(sleeves.arm[i]&&sleeves.arm[j]){
   const edge=fingerEdge(sleeves.glove,i,j,len)??sleeveEdge(sleeves.cut,i,j,len)
   if(edge){
    length[total]=edge[0]
    takeup[total]=edge[1]
   }
  }
  if(zone>0){
   const xx=pos[i*3]+pos[j*3],zz=pos[i*3+2]+pos[j*3+2]-.79
   const hoop=(x*zz-z*xx)**2/Math.max(1e-10,(xx*xx+zz*zz)*len*len)
   takeup[total]=1-zone*(.98-.98*hoop*hoop)
   length[total]*=1-.035*hem*hoop
   k*=1+1.1*hem*hoop
  }
  weight[total++]=k
  degree[i]+=k;degree[j]+=k
 }
 function perimeter(i,j){if(i<j)spring(i,j,1)}
 for(let k=0;k<limit/2;k+=3){
  const a=indices[k],b=indices[k+1],c=indices[k+2],d=indices[k+limit/2+2]
  // The curved seam and crown use three-sided cells.
  if(c===d){perimeter(a,b);perimeter(b,c);perimeter(c,a);continue}
  // The closed mesh visits each perimeter edge in both directions.
  perimeter(a,b);perimeter(b,c);perimeter(c,d);perimeter(d,a)
  spring(a,c,.32);spring(b,d,.32)
 }
 const initial=pos.slice()
 const shell=createShell(indices,limit,initial,normal,bodyCount,sleeves,collar)
 const thread=sewnEdge(sleeves.seam,indices,limit,initial,degree)
 const fourchettes=sewnEdge(sleeves.glove.seam,indices,limit,initial,degree,sleeves.glove)
 let setting,shrink=0,fabric=0,prestrain=0
 function advance(tension,type,steps,restart=false){
  const current=tension+':'+type
  if(restart||setting!==current){
   pos.set(initial)
   velocity.fill(0)
   setting=current
  }
  prestrain=tension
  fabric=type
  shrink=.018+.235*tension
  const stiffness=textiles[type].stretch

  for(let step=0;step<steps;step++){
   force.fill(0)
   thread.pull(pos,force,shrink,stiffness)
   fourchettes.pull(pos,force,shrink,stiffness)
   for(let t=0;t<total;t++){
    const i=edges[t*2],j=edges[t*2+1],a=i*3,b=j*3
    const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2]
    const len=Math.sqrt(x*x+y*y+z*z+1e-14)
    const strain=1-length[t]*(1-shrink*takeup[t])/len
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
    const slide=(i>=bodyCount?.017:.055)+.08*collar[i]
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
 // Couple the edges of the narrow gusset to the upper inseams. On
 // the near-vertical thigh walls the contact chart has little resolution.
 // Relax the shared shell springs there in 3D with unilateral contact.
 const inset=[],ties=[],inseamStep=new Float64Array(count)
 for(let i=0;i<bodyCount;i++){
  const a=i*3
  const distance=Math.min(.39-Math.abs(initial[a]),initial[a+1]-.26,
   1.31-initial[a+1],initial[a+2]+.24,1-initial[a+2])
  if(distance<=0)continue
  inset.push(i)
  inseamStep[i]=.76*Math.min(1,distance/.15)/degree[i]
 }
 for(let e=0;e<total;e++)
  if(inseamStep[edges[e*2]]||inseamStep[edges[e*2+1]])ties.push(e)
 function joinInseams(surface){
  const target=floats(3*inset.length)
  for(let k=0;k<inset.length;k++){
   const a=3*inset[k]
   for(let j=0;j<3;j++)target[3*k+j]=surface[a+j]
  }
  for(let step=0;step<80;step++){
   for(const i of inset)force.fill(0,3*i,3*i+3)
   for(const e of ties){
    const a=3*edges[2*e],b=3*edges[2*e+1]
    const x=surface[b]-surface[a],y=surface[b+1]-surface[a+1],z=surface[b+2]-surface[a+2]
    const len=Math.sqrt(x*x+y*y+z*z+1e-14)
    const k=weight[e]*Math.max(0,1-length[e]*(1-shrink)/len)
    force[a]+=k*x;force[a+1]+=k*y;force[a+2]+=k*z
    force[b]-=k*x;force[b+1]-=k*y;force[b+2]-=k*z
   }
   for(let k=0;k<inset.length;k++){
    const i=inset[k],a=3*i
    for(let j=0;j<3;j++)surface[a+j]+=inseamStep[i]*force[a+j]+.011*(target[3*k+j]-surface[a+j])
    const d=(surface[a]-initial[a])*normal[a]+(surface[a+1]-initial[a+1])*normal[a+1]+(surface[a+2]-initial[a+2])*normal[a+2]
    if(d<0)for(let j=a;j<a+3;j++)surface[j]-=d*normal[j]
   }
  }
 }
 // Project a minimum signed area on the rest tangent plane. At the
 // saddle and finger tips thin triangles can otherwise turn inside out
 // when the fitted panel is transferred onto the display mesh.
 function preserveOrientation(surface){
  function move(i,x,y,z){
   const p=3*i
   surface[p]+=x;surface[p+1]+=y;surface[p+2]+=z
   const d=(surface[p]-initial[p])*normal[p]+(surface[p+1]-initial[p+1])*normal[p+1]+(surface[p+2]-initial[p+2])*normal[p+2]
   if(d<0){
    surface[p]-=d*normal[p];surface[p+1]-=d*normal[p+1];surface[p+2]-=d*normal[p+2]
   }
  }
  for(let pass=0;pass<20;pass++){
   let changed=false
   for(let k=0;k<limit;k+=3){
    const i=indices[k],j=indices[k+1],l=indices[k+2]
    const a=3*i,b=3*j,c=3*l
    let x=initial[b]-initial[a],y=initial[b+1]-initial[a+1],z=initial[b+2]-initial[a+2]
    let u=initial[c]-initial[a],v=initial[c+1]-initial[a+1],w=initial[c+2]-initial[a+2]
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
    const rest=nx*nx+ny*ny+nz*nz
    if(rest<1e-20)continue
    x=surface[b]-surface[a];y=surface[b+1]-surface[a+1];z=surface[b+2]-surface[a+2]
    u=surface[c]-surface[a];v=surface[c+1]-surface[a+1];w=surface[c+2]-surface[a+2]
    const area=nx*(y*w-z*v)+ny*(z*u-x*w)+nz*(x*v-y*u)
    if(area>=.16*rest)continue
    // Gradients for B and C. The third gradient is their negative sum.
    const bx=v*nz-w*ny,by=w*nx-u*nz,bz=u*ny-v*nx
    const cx=ny*z-nz*y,cy=nz*x-nx*z,cz=nx*y-ny*x
    const ax=-bx-cx,ay=-by-cy,az=-bz-cz
    const lambda=(.22*rest-area)/(ax*ax+ay*ay+az*az+bx*bx+by*by+bz*bz+cx*cx+cy*cy+cz*cz+1e-30)
    move(i,lambda*ax,lambda*ay,lambda*az)
    move(j,lambda*bx,lambda*by,lambda*bz)
    move(l,lambda*cx,lambda*cy,lambda*cz)
    changed=true
   }
   if(!changed)break
  }
 }
 function fit(){
  const surface=pos.slice()
  const out=vertices.slice(),n=floats(count*3)
  // The same cut now runs from the chest around the pelvic turn.
  panel.apply(surface,out,bodyCount)
  joinInseams(surface)
  return {surface,out,n}
 }
 function finalize({surface,out,n}){
  preserveOrientation(surface)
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
   // Use the contact plane for diagnostics and the deformed surface
   // for lighting, even at the toes and the pole of the hood.
   const dx=surface[a]-vertices[p],dy=surface[a+1]-vertices[p+1],dz=surface[a+2]-vertices[p+2]
   const contact=dx*normal[a]+dy*normal[a+1]+dz*normal[a+2]
   const gap=Math.max(0,contact)
   height[i]=gap
   const ao=vertices[p+12]
   out[p+12]=Math.max(out[p+12],ao+(1-ao)*Math.min(1,gap/.05))
   const mag=Math.hypot(n[a],n[a+1],n[a+2])||1
   for(let k=0;k<3;k++){
    out[p+3+k]=normal[a+k]
    out[p+6+k]=surface[a+k]
    out[p+9+k]=n[a+k]/mag
   }
  }
  return out
 }
 function* finish(material=textiles[fabric]){
  yield* panel.solve(prestrain,fabric)
  const fitted=fit()
  yield* shell.settle(fitted.surface,shrink,material)
  return finalize(fitted)
 }
 // The GPU and CPU share the cutting pattern, rest lengths, stiffness
 // assembly, local inseam transfer and final orientation safeguard.
 const network={edges,total,length,weight,takeup,initial,normal,degree,mobility,collar,
  bodyCount,operatorSize:shell.operatorSize,threads:[thread.links,fourchettes.links]}
 async function accelerate(gpu,tension,type,active){
  advance(tension,type,0,true)
  const material=textiles[type]
  const sheet=panel.prepare(tension,type)
  if(!await gpu.fit(pos,sheet,shrink,material,active))return
  panel.transfer()
  const fitted=fit()
  const operator=shell.assemble(fitted.surface,shrink,material)
  if(!await gpu.relax(fitted.surface,operator,active))return
  return finalize(fitted)
 }
 function result(material){
  const job=finish(material)
  let r
  do r=job.next();while(!r.done)
  return r.value
 }
 return {advance,finish,result,height,total,network,accelerate}
}
