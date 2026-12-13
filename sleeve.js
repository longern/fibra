import {cutFingers} from './fingers.js'

// Sleeve block for this pose. Stations run from the thumb to the armhole.
// Height, lateral and forward centre, effective cutting radius, angle of
// the underarm cut measured from the medial side towards the thumb.
// The last two columns compensate for the other elbow's flexion.
const stations=[
 [.52,1.94,1.98,.095,1.56,.046,.20],
 [.72,1.99,1.93,.115,1.52,.036,.21],
 [.96,2.10,1.82,.136,1.43,.042,.23],
 [1.16,2.19,1.70,.161,1.38,.055,.23],
 [1.30,2.31,1.51,.195,1.31,.055,.24],
 [1.45,2.45,1.31,.222,1.18,.061,.209],
 [1.62,2.47,1.24,.214,1.01,.059,.177],
 [1.85,2.47,1.16,.232,.80,.052,.15],
 [2.25,2.45,1.00,.278,.51,.039,.117],
 [2.75,2.42,.83,.345,.24,.026,.071],
 [3.20,2.43,.745,.418,.062,.013,.035],
 [3.55,2.45,.68,.437,-.023,.004,.012],
 [3.90,2.41,.54,.429,-.080,0,0],
 [4.26,2.34,.422,.464,-.128,0,0],
 [4.65,2.29,.39,.534,-.188,0,0],
 [5.03,2.23,.34,.556,-.245,0,0],
 [5.36,2.19,.32,.537,-.28,0,0]
]
const ramp=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const tau=2*Math.PI

function rail(left){
 const rows=stations.map(([y,x,z,r,t,dx,dz])=>[y,x+(left?dx:0),z+(left?dz:0),r,t,0,0])
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i]
  b[5]=a[5]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  // Bias the cut towards the thumb without winding the grain around the arm.
  b[6]=a[6]+.5*(a[3]+b[3])*(b[4]-a[4])
 }
 return y=>{
  let i=0
  while(i+2<rows.length && y>rows[i+1][0])i++
  const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)]
  const w=b[0]-a[0],u=(y-a[0])/w
  return a.map((v,j)=>v+u*u*(3-2*u)*(b[j]-v)
   +w*u*(1-u)*((1-u)*(b[j]-p[j])/(b[0]-p[0])-u*(q[j]-v)/(q[0]-a[0])))
 }
}

// Identify the sleeves by connectivity below the armholes. The inside
// of the hand comes close enough to the hip to rule out a box mask.
function armMask(v,idx,limit){
 const n=v.length/13,root=new Int32Array(n)
 for(let i=0;i<n;i++)root[i]=i
 function find(i){
  while(i!==root[i]){root[i]=root[root[i]];i=root[i]}
  return i
 }
 for(let t=0;t<limit;t+=3){
  for(let j=0;j<3;j++){
   const a=idx[t+j],b=idx[t+(j+1)%3]
   if(v[13*a+1]<5.35 && v[13*b+1]<5.35)root[find(a)]=find(b)
  }
 }
 const arms=new Set()
 for(let i=0;i<n;i++)if(v[13*i+1]>3 && v[13*i+1]<4 && Math.abs(v[13*i])>2.4)arms.add(find(i))
 const mask=new Uint8Array(n)
 for(let i=0;i<n;i++)mask[i]=arms.has(find(i))
 return mask
}

export function cutSleeves(v,idx,limit){
 const arm=armMask(v,idx,limit),right=rail(false),left=rail(true)
 // Signed transverse distance, running stitch coordinate, visible side.
 const seam=new Float32Array(3*(arm.length+4))
 const cut=new Float32Array(5*arm.length)
 for(let i=0;i<arm.length;i++){
  if(!arm[i])continue
  const p=13*i,y=v[p+1]
  if(y<.50)continue
  const section=v[p]<0?left:right
  const [,cx,cz,r,angle,s,bias]=section(y)
  const x=Math.abs(v[p])-cx,z=v[p+2]-cz
  const ca=Math.cos(angle),sa=Math.sin(angle),d=x*sa+z*ca
  const along=-x*ca+z*sa
  seam[3*i]=d
  seam[3*i+1]=s
  seam[3*i+2]=ramp((along-.015)/(.46*r))*ramp((5.35-y)/.095)*ramp((y-.55)/.066)
  const a=section(y-.005),b=section(y+.005)
  const q=5*i
  cut[q]=Math.atan2(d,along)
  cut[q+1]=r
  cut[q+2]=s+(x*(b[1]-a[1])+z*(b[2]-a[2]))/(b[5]-a[5])
  cut[q+3]=bias
  // Taper the radial extension into the thumb. The other side of the
  // palm flares away from this chart at the web, with no cuff boundary.
  const thumb=ramp((along/r+.32)/.88)*ramp((1.34-Math.abs(d)/r)/.72)
  const full=ramp((y-1.31)/.33)
  cut[q+4]=ramp((5.32-y)/.42)*ramp((y-.54)/.115)*(full+(1-full)*thumb)
 }
 return {seam,cut,arm,glove:cutFingers(v,idx,limit,arm)}
}

export function stitchCoordinates({seam,glove}){
 const result=seam.slice()
 for(let i=0;i<glove.digit.length;i++){
  if(!glove.digit[i])continue
  const p=3*i
  result[p]=glove.seam[p]
  result[p+1]=glove.seam[p+1]
  result[p+2]=glove.seam[p+2]
 }
 return result
}

// The two tapered edges share their 3D degrees of freedom after sewing.
// Unwrap locally at the cut so springs crossing it never span the full
// pattern width. Warp follows the sleeve, weft takes most of the ease.
export function sleeveEdge(cut,i,j,len){
 const a=i*5,b=j*5
 const mix=Math.min(cut[a+4],cut[b+4])
 if(!mix)return null
 const u=cut[a],w=cut[b]
 const du=w-u-tau*Math.round((w-u)/tau)
 // Split an edge crossing the thread between the two cutting lines
 // in proportion to the length on each side.
 const side=u*w<0?(u+w)/(Math.abs(u)+Math.abs(w)):Math.sign(u+w)
 const mid=Math.abs(w-u)>Math.PI?(u+w)*.5:(u+w)*.5-side*Math.PI
 const dx=du*.5*(cut[a+1]+cut[b+1])+mid*(cut[b+1]-cut[a+1])+cut[b+3]-cut[a+3]
 const dy=cut[b+2]-cut[a+2],flat=Math.hypot(dx,dy)
 // Blend in the curved cap and flared palm. Limit distortion from
 // elliptical cross sections and the bend at the elbow.
 const rest=len+mix*(Math.min(len*1.12,Math.max(len*.83,flat))-len)
 const axial=dy*dy/Math.max(1e-12,flat*flat)
 return [rest,1-mix*.62*axial]
}

// A narrow elastic thread embedded in the triangles. Intersect the
// actual material line with each cell and distribute its tensile force
// back to all three vertices with the same barycentric weights.
export function sewnEdge(seam,idx,limit,initial,degree,glove=null){
 const lines=[]
 for(let k=0;k<limit;k+=3){
  let i=idx[k],j=idx[k+1],l=idx[k+2]
  if(glove && (!glove.digit[i] || glove.digit[i]!==glove.digit[j] || glove.digit[i]!==glove.digit[l]))continue
  if(!seam[3*i+2] && !seam[3*j+2] && !seam[3*l+2])continue
  const a=seam[3*i]>=0,b=seam[3*j]>=0,c=seam[3*l]>=0
  if(a===b&&b===c)continue
  if(a===b)[i,l]=[l,i]
  else if(a===c)[i,j]=[j,i]
  const u=3*i,v=3*j,w=3*l
  const s=seam[u]/(seam[u]-seam[v]),t=seam[u]/(seam[u]-seam[w])
  const fade=seam[u+2]+.5*(s*(seam[v+2]-seam[u+2])+t*(seam[w+2]-seam[u+2]))
  if(fade<.05)continue
  const d=h=>s*(initial[v+h]-initial[u+h])-t*(initial[w+h]-initial[u+h])
  const length=Math.hypot(d(0),d(1),d(2))
  if(length<1e-6)continue
  const stiffness=fade*Math.min(6,(glove ? .006 : .047)/length)
  degree[i]+=stiffness*(t-s)**2;degree[j]+=stiffness*s*s;degree[l]+=stiffness*t*t
  lines.push(u,v,w,s,t,length,stiffness)
 }
 const links=new Float32Array(lines)
 function pull(pos,force,shrink,stiffness){
  // Less longitudinal contraction than across the sleeve, with a small
  // amount of sewing take-up. A slack stitch does not push the cloth.
  const scale=.987-.29*shrink
  for(let e=0;e<links.length;e+=7){
   const i=links[e],j=links[e+1],k=links[e+2],s=links[e+3],t=links[e+4]
   const x=s*(pos[j]-pos[i])-t*(pos[k]-pos[i])
   const y=s*(pos[j+1]-pos[i+1])-t*(pos[k+1]-pos[i+1])
   const z=s*(pos[j+2]-pos[i+2])-t*(pos[k+2]-pos[i+2])
   const f=links[e+6]*stiffness*Math.max(0,1-scale*links[e+5]/Math.sqrt(x*x+y*y+z*z+1e-14))
   for(let h=0;h<3;h++){
    const traction=f*(h===0?x:h===1?y:z)
    force[i+h]+=(s-t)*traction
    force[j+h]-=s*traction
    force[k+h]+=t*traction
   }
  }
 }
 return {links,pull}
}
