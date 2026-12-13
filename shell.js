import {steps as iterations} from './iterations.js'
import {hipY,hipZ} from './pattern.js'
import {floorY} from './studio.js'

// Relative to the transverse tension. Bend is the length sqrt(D/T)
// in mm at reference tension. These are illustrative fabric presets.
export const textiles=[
 {stretch:1.16,warp:1.66,bend:.31},
 {stretch:.84,warp:1.83,bend:.43},
 {stretch:.98,warp:1.42,bend:.36},
 {stretch:.68,warp:1.72,bend:.25}
]

// One directed slot per neighbour. The sewn mesh is oriented and
// closed, including the transition from the collar to the hood.
function stencil(idx,limit,count){
 const row=new Int32Array(count+1)
 for(let t=0;t<limit;t+=3){
  const i=idx[t],j=idx[t+1],k=idx[t+2]
  if(i===j || j===k || i===k)continue
  row[i+1]++;row[j+1]++;row[k+1]++
 }
 for(let i=0;i<count;i++)row[i+1]+=row[i]
 const next=row.slice(),col=new Int32Array(row[count]),slot=new Int32Array(limit)
 for(let t=0;t<limit;t+=3){
  const i=idx[t],j=idx[t+1],k=idx[t+2]
  if(i===j || j===k || i===k){slot[t]=-1;continue}
  col[slot[t]=next[i]++]=j
  col[slot[t+1]=next[j]++]=k
  col[slot[t+2]=next[k]++]=i
 }
 const opposite=new Int32Array(col.length).fill(-1)
 for(let i=0;i<count;i++){
  for(let e=row[i];e<row[i+1];e++){
   const j=col[e]
   if(opposite[e]>=0)continue
   let f=row[j]
   while(f<row[j+1] && col[f]!==i)f++
   if(f===row[j+1])throw Error('Open cloth edge')
   opposite[f]=e;opposite[e]=f
  }
 }
 return {row,col,slot,opposite}
}

const ramp=x=>x<=0?0:x>=1?1:x*x*(3-2*x)

// Edge increments of the material coordinate. No chart cut interrupts
// the stiffness matrix. Where a pattern ends, continue the grain along
// the limb, around the pelvic turn or down the instep.
function grain(initial,idx,limit,bodyCount,sleeves){
 const {glove,arm,cut}=sleeves
 const ds=new Float32Array(limit/3),dt=new Float32Array(limit/3)
 for(let t=0;t<limit;t+=3){
  const i=idx[t],j=idx[t+1],k=idx[t+2],m=t/3
  if(glove.digit[i] && glove.digit[i]===glove.digit[j] && glove.digit[i]===glove.digit[k]){
   ds[m]=glove.uv[5*j+2]-glove.uv[5*i+2]
   dt[m]=glove.uv[5*k+2]-glove.uv[5*i+2]
  }else if(cut[5*i+4] && cut[5*j+4] && cut[5*k+4]){
   ds[m]=cut[5*j+2]-cut[5*i+2]
   dt[m]=cut[5*k+2]-cut[5*i+2]
  }else if(i>=bodyCount && j>=bodyCount && k>=bodyCount){
   const r=Math.floor((i-bodyCount)/128)
   ds[m]=Math.floor((j-bodyCount)/128)-r
   dt[m]=Math.floor((k-bodyCount)/128)-r
  }else{
   const p=3*i,q=3*j,r=3*k
   const x=(initial[p]+initial[q]+initial[r])/3
   const y=(initial[p+1]+initial[q+1]+initial[r+1])/3
   const z=(initial[p+2]+initial[q+2]+initial[r+2])/3
   let ax=0,ay=1,az=0
   if(arm[i]||arm[j]||arm[k]){
    ax=Math.sign(x)*.48*ramp(1.65-y)
    az=-.35
   }else if(y< -5.2){
    const turn=1.49*ramp((-5.20-y)/1.18)
    ay=Math.cos(turn);az=-Math.sin(turn)
    ax=az*(x>0?.29:-.12)
   }else if(y<hipY && y>.1){
    const fold=ramp((.86-Math.abs(x))/.48)*ramp((y-.1)/.5)
    const turn=fold*Math.atan2(hipY-y,Math.abs(z-hipZ))
    ay=Math.cos(turn);az=Math.sign(z-hipZ)*Math.sin(turn)
   }
   ds[m]=ax*(initial[q]-initial[p])+ay*(initial[q+1]-initial[p+1])+az*(initial[q+2]-initial[p+2])
   dt[m]=ax*(initial[r]-initial[p])+ay*(initial[r+1]-initial[p+1])+az*(initial[r+2]-initial[p+2])
  }
 }
 return {ds,dt}
}

// Linearize on the fitted, prestressed garment. K integrates membrane
// tension and C is the isotropic cotangent operator. The bending energy
// is D/2 sum_i |(C x)_i|^2 / area_i, with the flat fabric as reference.
export function createShell(idx,limit,initial,normal,bodyCount,sleeves,collar){
 const n=initial.length/3
 const {row,col,slot,opposite}=stencil(idx,limit,n)
 const {ds,dt}=grain(initial,idx,limit,bodyCount,sleeves)
 const K=new Float64Array(col.length),C=new Float64Array(col.length)
 const area=new Float64Array(n),anchor=area.slice(),step=area.slice(),warm=area.slice(),bound=area.slice()
 let x,prev,work,curl
 const strength=new Float32Array(n)
 for(let i=0;i<n;i++){
  const a=3*i
  const seam=sleeves.glove.digit[i]?sleeves.glove.seam:sleeves.seam
  strength[i]=.03*seam[a+2]*Math.exp(-((seam[a]/.012)**2))+.18*collar[i]
 }
 function assemble(p,shrink,material){
  area.fill(0)
  const ratio=material.warp-1
  for(let t=0;t<limit;t+=3){
   if(slot[t]<0)continue
   const i=idx[t],j=idx[t+1],k=idx[t+2],a=3*i,b=3*j,c=3*k
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
   const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2]
   const ab=x*x+y*y+z*z,ac=u*u+v*v+w*w,d=x*u+y*v+z*w
   const A=.5*Math.sqrt(Math.max(1e-20,ab*ac-d*d))
   const s=ds[t/3],h=dt[t/3],B=s*ac-h*d,E=h*ab-s*d,F=-B-E
   const bias=ratio/Math.max(1e-20,s*B+h*E)
   const ij=slot[t],jk=slot[t+1],ki=slot[t+2]
   C[ij]=(ac-d)/(4*A);C[jk]=d/(4*A);C[ki]=(ab-d)/(4*A)
   K[ij]=C[ij]-bias*F*B/(4*A)
   K[jk]=C[jk]-bias*B*E/(4*A)
   K[ki]=C[ki]-bias*E*F/(4*A)
   area[i]+=A/3;area[j]+=A/3;area[k]+=A/3
  }
  for(let e=0;e<col.length;e++){
   const f=opposite[e]
   if(f<e)continue
   K[e]=K[f]=K[e]+K[f]
   C[e]=C[f]=C[e]+C[f]
  }
  const span=.0006+.060*shrink*material.stretch
  const bend=(material.bend/100)**2*.012/span
  // Absolute row sums bound the stiffness of both operators, including
  // the very small cells in the webs and at tapered pattern ends.
  for(let i=0;i<n;i++){
   let sum=0,k=0,c=0,d=0
   for(let e=row[i];e<row[i+1];e++){
    sum+=K[e];k+=Math.abs(K[e]);c+=Math.abs(C[e]);d+=C[e]
   }
   anchor[i]=area[i]/span+sum*strength[i]
   area[i]=bend/Math.max(1e-12,area[i])
   bound[i]=(c+d)*area[i]
   warm[i]=.98/(anchor[i]+k+sum)
   step[i]=anchor[i]+k+sum+d*bound[i]
  }
  for(let i=0;i<n;i++){
   let den=step[i]
   for(let e=row[i];e<row[i+1];e++)den+=Math.abs(C[e])*bound[col[e]]
   step[i]=.94/Math.max(1e-10,den)
  }
  return {row,col,K,C,area,anchor,step,warm}
 }
 function sweep(surface,start,end,bending){
  for(let age=start;age<end;age++){
   const momentum=age/(age+4)
   for(let a=0;a<x.length;a++)work[a]=x[a]+momentum*(x[a]-prev[a])
   if(bending)for(let i=0;i<n;i++){
    const a=3*i,px=work[a],py=work[a+1],pz=work[a+2]
    let u=0,v=0,w=0
    for(let e=row[i];e<row[i+1];e++){
     const b=col[e]*3,c=C[e]
     u+=c*(px-work[b]);v+=c*(py-work[b+1]);w+=c*(pz-work[b+2])
    }
    curl[a]=area[i]*u;curl[a+1]=area[i]*v;curl[a+2]=area[i]*w
   }
   prev.set(x)
   for(let i=0;i<n;i++){
    const a=3*i,px=work[a],py=work[a+1],pz=work[a+2]
    const bx=curl[a],by=curl[a+1],bz=curl[a+2]
    let u=0,v=0,w=0
    if(!bending)for(let e=row[i];e<row[i+1];e++){
     const b=col[e]*3,k=K[e]
     u+=k*(work[b]-px);v+=k*(work[b+1]-py);w+=k*(work[b+2]-pz)
    }
    else for(let e=row[i];e<row[i+1];e++){
     const b=col[e]*3,k=K[e],c=C[e]
     u+=k*(work[b]-px)+c*(curl[b]-bx)
     v+=k*(work[b+1]-py)+c*(curl[b+1]-by)
     w+=k*(work[b+2]-pz)+c*(curl[b+2]-bz)
    }
    const h=bending?step[i]:warm[i],g=anchor[i]
    const X=px+h*(u+g*(surface[a]-px))
    const Y=py+h*(v+g*(surface[a+1]-py))
    const Z=pz+h*(w+g*(surface[a+2]-pz))
    // Non-adhesive contact permits lift and both directions of slip.
    const d=Math.min(0,(X-initial[a])*normal[a]+(Y-initial[a+1])*normal[a+1]+(Z-initial[a+2])*normal[a+2])
    x[a]=X-d*normal[a]
    x[a+1]=Math.max(floorY,Y-d*normal[a+1])
    x[a+2]=Z-d*normal[a+2]
   }
  }
 }
 // Warm-start the fourth-order system with the membrane equilibrium.
 // Very small cells otherwise require tiny steps even for long waves.
 // Yield between batches so the worker can retire superseded requests.
 function* settle(surface,shrink,material){
  assemble(surface,shrink,material)
  if(!x){x=new Float64Array(3*n);prev=x.slice();work=x.slice();curl=x.slice()}
  x.set(surface);prev.set(surface)
  for(const bending of [false,true]){
   const steps=bending?iterations.bend:iterations.membrane
   for(let start=0;start<steps;start+=8){
    sweep(surface,start,Math.min(steps,start+8),bending)
    yield
   }
  }
  surface.set(x)
 }
 return {settle,assemble,operatorSize:col.length}
}
