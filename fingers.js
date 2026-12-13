// Finger blocks for the relaxed pose, in decimetres. Each pair contains
// the tip origin and unit axis towards the palm on the two hands.
// Dimensions: usable length, cap radius, base radius, centreline offsets
// towards the back and the index side at the tip and middle phalanx.
const blocks=[
 [[1.7768,-.1461,1.7994,.6254,.7597,-.1782],[-1.8919,-.1618,1.9865,-.628,.758,-.1762],
  .683,.073,.102,.006,-.009,-.009,-.004],
 [[1.8352,-.3136,1.3736,.5097,.860,.0252],[-1.9256,-.3205,1.5611,-.529,.8483,.0213],
  .763,.079,.106,.001,-.022,-.005,-.004],
 [[1.9471,-.2252,1.015,.4864,.8495,.2045],[-2.0322,-.2287,1.2021,-.5024,.8416,.1982],
  .672,.076,.097,-.004,-.024,.004,-.003],
 [[2.0371,.1096,.7668,.5894,.7412,.3214],[-2.1218,.1064,.9532,-.5964,.7394,.3123],
  .482,.059,.080,-.016,-.019,.003,-.004]
]
const ramp=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const half=Math.PI/2

// Propagate each fingertip label up its own mesh. A spatial nearest-tip
// query can jump a gap where neighbouring fingers almost touch.
function groups(v,idx,limit,arm){
 const links=new Map(),digit=new Uint8Array(arm.length),queue=[]
 const tips=blocks.flatMap(b=>b.slice(0,2))
 const best=tips.map(()=>Infinity),seeds=tips.map(()=>-1)
 for(let i=0;i<arm.length;i++){
  const p=13*i
  if(!arm[i]||v[p+1]>.62)continue
  links.set(i,[])
  for(let k=0;k<tips.length;k++){
   const a=tips[k],d=(v[p]-a[0])**2+(v[p+1]-a[1])**2+(v[p+2]-a[2])**2
   if(d<best[k]){best[k]=d;seeds[k]=i}
  }
 }
 for(let t=0;t<limit;t+=3){
  const i=idx[t],j=idx[t+1],k=idx[t+2]
  if(!links.has(i)||!links.has(j)||!links.has(k))continue
  links.get(i).push(j,k);links.get(j).push(k,i);links.get(k).push(i,j)
 }
 // Flood to just below the finger webs first, then extend the four
 // projections together for a short overlap with the palm.
 seeds.forEach((i,k)=>{if(i>=0){digit[i]=k+1;queue.push(i)}})
 for(const ceiling of [.395,.62]){
  for(let h=0;h<queue.length;h++){
   const i=queue[h]
   for(const j of links.get(i)){
    if(!digit[j] && v[13*j+1]<ceiling){digit[j]=digit[i];queue.push(j)}
   }
  }
 }
 return {digit,queue}
}

export function cutFingers(v,idx,limit,arm){
 const {digit,queue}=groups(v,idx,limit,arm)
 const seam=new Float32Array(3*arm.length)
 // theta, cutting radius, meridian, fourchette half-angle, participation
 const uv=new Float32Array(5*arm.length)
 for(const i of queue){
  const k=digit[i]-1,block=blocks[k>>1]
  const [ox,oy,oz,ax,ay,az]=block[k%2]
  const [,,L,tip,base,d0,d1,w0,w1]=block
  const x=v[13*i]-ox,y=v[13*i+1]-oy,z=v[13*i+2]-oz
  const h=ax*x+ay*y+az*z,u=Math.max(0,h/L)
  const norm=Math.hypot(ax,ay)
  const back=(ay*x-ax*y)*Math.sign(ax)/norm
  const side=norm*z-az*(ax*x+ay*y)/norm
  const bend=ramp((u-.055)/.29),root=ramp((u-.42)/.47)
  const b=back-(d0+(d1-d0)*bend)*(1-root)
  const w=side-(w0+(w1-w0)*bend)
  const radius=Math.hypot(b,w)
  const mix=ramp((L-h)/.092)*ramp((1.55*base-radius)/(.34*base))
  if(!mix){digit[i]=0;continue}

  // Unroll the rounded end by meridian, not by world height. The
  // fourchettes narrow on the cap and at the web. The palm and back
  // panels meet beyond the points of the side strips.
  const angle=Math.atan2(w,b),phi=Math.atan2(Math.max(0,tip-h),radius)
  const s=Math.max(0,h-tip)+tip*(half-phi)
  const r=(tip+(base-tip)*ramp(Math.max(0,h-tip)/(L-tip)))*Math.cos(phi)
  const width=.49*ramp((s/tip-.47)/.92)*(1-.27*ramp((u-.70)/.30))
  const q=5*i
  uv[q]=angle;uv[q+1]=r;uv[q+2]=s;uv[q+3]=width;uv[q+4]=mix
  seam[3*i]=Math.abs(b)*Math.cos(width)-Math.abs(w)*Math.sin(width)+.008*ramp((.74-s/tip)/.35)
  seam[3*i+1]=-s
  seam[3*i+2]=mix*ramp((s/tip-.40)/.42)
 }
 return {digit,uv,seam}
}

// Return a spring in the flat paper pattern. Crossing an edge of a
// strip splits its path into the two planar distances on either side.
// Both pieces use the same 3D nodes along their sewn boundary.
export function fingerEdge(glove,i,j,len){
 const {uv:a,digit}=glove
 if(!digit[i] || digit[i]!==digit[j])return null
 const p=5*i,q=5*j
 const mix=Math.min(a[p+4],a[q+4])
 const u=a[p],v=a[q]-2*Math.PI*Math.round((a[q]-u)/(2*Math.PI))
 const side=Math.sign(u+v)||1
 const b0=half-a[p+3],b1=half-a[q+3]
 const A=Math.abs(u)-half,B=Math.abs(v)-half
 const center=A+B<0?0:side*Math.PI
 const l0=Math.abs(u-center)-b0,l1=Math.abs(v-center)-b1
 const ds=a[q+2]-a[p+2]
 const r=a[p+1],w=a[q+1]
 let flat,across
 if(l0*l1<0){
  const t=l0/(l0-l1),radius=r+t*(w-r)
  const edge=side*half+Math.sign(center-side*half)*(a[p+3]*(1-t)+a[q+3]*t)
  const c0=l0<0?center:side*half,c1=l1<0?center:side*half
  const dx0=(u-c0)*r-(edge-c0)*radius,dx1=(v-c1)*w-(edge-c1)*radius
  const h0=Math.hypot(dx0,t*ds),h1=Math.hypot(dx1,(1-t)*ds)
  flat=h0+h1
  across=(dx0*dx0/Math.max(h0,1e-10)+dx1*dx1/Math.max(h1,1e-10))/Math.max(flat,1e-10)
 }else{
  const c=l0>0?side*half:center
  const dx=(v-c)*w-(u-c)*r
  flat=Math.hypot(dx,ds)
  across=dx*dx/Math.max(1e-12,flat*flat)
 }
 // The apex is a singular point of the chart. Bound extreme distortion
 // on very thin cells there, then blend the open base into the palm.
 const rest=len+mix*(Math.min(1.09*len,Math.max(.66*len,flat))-len)
 return [rest,1-mix*(.27+.23*across)]
}

// Equilibrate a prestressed thin membrane on the fitted pieces. The
// spring net supplies the material registration and sewn boundaries.
// Integrating by triangle area keeps a dense row of vertices from
// acting like extra yarns. No finger-specific relief or normal map.
export function settleFingers(glove,idx,limit,initial,normal,surface,shrink,type){
 const {uv,digit}=glove
 const remap=new Int32Array(digit.length),ids=[]
 for(let i=0;i<digit.length;i++)if(digit[i]){
  remap[i]=ids.length;ids.push(i)
 }
 const n=ids.length
 const mass=new Float64Array(n),diag=new Float64Array(n)
 const points=new Float64Array(3*n),prev=points.slice(),work=points.slice(),force=points.slice()
 const tris=[]
 const axial=[1.66,1.83,1.42,1.72][type]
 for(let a=0;a<n;a++){
  const i=3*ids[a]
  for(let c=0;c<3;c++)points[3*a+c]=surface[i+c]
 }
 // Assemble the linearized membrane stiffness. The gradients of the
 // meridian coordinate define the local warp, including on the cap.
 for(let t=0;t<limit;t+=3){
  const i=idx[t],j=idx[t+1],k=idx[t+2]
  if(!digit[i] || digit[j]!==digit[i] || digit[k]!==digit[i])continue
  const a=remap[i],b=remap[j],c=remap[k],p=a*3,q=b*3,r=c*3
  const x=points[q]-points[p],y=points[q+1]-points[p+1],z=points[q+2]-points[p+2]
  const u=points[r]-points[p],v=points[r+1]-points[p+1],w=points[r+2]-points[p+2]
  const ab=x*x+y*y+z*z,ac=u*u+v*v+w*w,d=x*u+y*v+z*w
  const area=Math.sqrt(Math.max(0,ab*ac-d*d))*.5
  if(area<1e-10)continue
  const ds=uv[j*5+2]-uv[i*5+2],dt=uv[k*5+2]-uv[i*5+2]
  const B=ds*ac-dt*d,C=dt*ab-ds*d,A=-B-C
  const bias=(axial-1)/Math.max(1e-20,ds*B+dt*C)
  const ij=(ac-d-bias*A*B)/(4*area)
  const jk=(d-bias*B*C)/(4*area)
  const ki=(ab-d-bias*C*A)/(4*area)
  tris.push(p,q,r,ij,jk,ki)
  mass[a]+=area/3;mass[b]+=area/3;mass[c]+=area/3
  diag[a]+=ij+ki;diag[b]+=ij+jk;diag[c]+=jk+ki
 }
 const K=new Float64Array(tris),step=new Float64Array(n)
 // Squared relaxation length in model units. A separate shear penalty
 // at the seams keeps the thread aligned with the material coordinates.
 const span=.0006+.060*shrink*[1.16,.84,.98,.68][type]
 for(let a=0;a<n;a++){
  const i=ids[a],mix=uv[5*i+4]
  const boundary=1-mix
  const seam=glove.seam[3*i]
  mass[a]=mass[a]/span+diag[a]*(boundary*boundary+.03*Math.exp(-((seam/.012)**2)))
  step[a]=.56*mix/Math.max(1e-8,diag[a]+mass[a])
 }
 // Accelerated projected relaxation. Apply the contact inequality after
 // each update and leave both in-plane components free to slide.
 prev.set(points)
 for(let pass=0;pass<85;pass++){
  const momentum=pass/(pass+4)
  for(let h=0;h<points.length;h++)work[h]=points[h]+momentum*(points[h]-prev[h])
  force.fill(0)
  for(let e=0;e<K.length;e+=6){
   const a=K[e],b=K[e+1],c=K[e+2]
   for(let l=0;l<3;l++){
    const x=work[a+l],y=work[b+l],z=work[c+l]
    const ab=K[e+3]*(y-x),bc=K[e+4]*(z-y),ca=K[e+5]*(x-z)
    force[a+l]+=ab-ca;force[b+l]+=bc-ab;force[c+l]+=ca-bc
   }
  }
  prev.set(points)
  for(let a=0;a<n;a++){
   const i=3*ids[a],q=3*a
   let depth=0
   for(let l=0;l<3;l++){
    points[q+l]=work[q+l]+step[a]*(force[q+l]+mass[a]*(surface[i+l]-work[q+l]))
    depth+=(points[q+l]-initial[i+l])*normal[i+l]
   }
   if(depth<0)for(let l=0;l<3;l++)points[q+l]-=depth*normal[i+l]
  }
 }
 for(let a=0;a<n;a++){
  const i=3*ids[a]
  for(let l=0;l<3;l++)surface[i+l]=points[3*a+l]
 }
}
