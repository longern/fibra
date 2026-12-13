import {widths,seatWidths,cuttingWidth} from './pattern.js'
// The cut panels share a contact chart and a spring law. The seat is
// viewed from behind, so reverse both horizontal and depth axes.
export function fittedPanels(vertices,indices,limit){
 const front=membrane(vertices,indices,limit,widths,55,130,false)
 const seat=membrane(vertices,indices,limit,seatWidths,41,65,true)
 return {
  solve(tension,type){front.solve(tension,type);seat.solve(tension,type)},
  apply(pos,out,count){front.apply(pos,out,count);seat.apply(pos,out,count)}
 }
}
function membrane(vertices,indices,limit,pattern,cols,lines,rear){
 const min=pattern[0][0],max=pattern.at(-1)[0]
 const spacing=(max-min)/(lines-1)
 const sign=rear?-1:1
 const depthAt=i=>rear?.68-vertices[13*i+2]:vertices[13*i+2]
 const toWorld=z=>rear?.68-z:z
 const scale=50, width=193, rows=365, size=width*rows
 const obstacle=new Float32Array(size), sheet=new Float32Array(size)
 const gx=i=>sign*vertices[i*13]*scale+(width-1)/2
 // Turn the projection under the pelvis. The lower chart uses y+z,
 // so it stays single valued where an ordinary front view goes vertical.
 // This is only a coordinate change. All forces use 3D world distances.
 const ramp=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
 const turn=y=>ramp((2.45-y)/1.10)
 const rowAt=(y,z)=>y+turn(y)*(z-1.35)
 const rowSlope=(y,z)=>{
  const t=(2.45-y)/1.10
  return t<=0||t>=1?1:1-6*t*(1-t)*(z-1.35)/1.10
 }
 function worldY(h,z){
  if(h>=2.45)return h
  let y=h+turn(h)*(1.35-z)
  for(let k=0;k<4;k++)y-=(rowAt(y,z)-h)/Math.max(.3,rowSlope(y,z))
  return y
 }
 const gridY=h=>(h+.55)*scale
 const gy=i=>gridY(rowAt(vertices[i*13+1],depthAt(i)))
 for(let t=0;t<limit;t+=3){
  const i=indices[t],j=indices[t+1],k=indices[t+2]
  const ax=gx(i),ay=gy(i),bx=gx(j),by=gy(j),cx=gx(k),cy=gy(k)
  const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
  if(det<=1e-8)continue
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(width-1,Math.max(ax,bx,cx))
  const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(rows-1,Math.max(ay,by,cy))
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const b=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/det
   const c=((bx-ax)*(y-ay)-(by-ay)*(x-ax))/det
   if(b< -1e-6||c< -1e-6||b+c>1.000001)continue
   const z=(1-b-c)*depthAt(i)+b*depthAt(j)+c*depthAt(k)
   const idx=y*width+x
   obstacle[idx]=Math.max(obstacle[idx],z)
  }
 }
 // One flat pattern. Each row spans both halves without a centre seam.

 const halfWidth=cuttingWidth(pattern)
 const N=cols*lines
 const xy=new Float32Array(2*N), P=new Float32Array(3*N)
 const V=new Float32Array(P.length),F=new Float32Array(P.length)
 const aspect=new Float32Array(lines),dt=new Float32Array(lines)
 const links=[],cloth=new Float32Array(size)
 function link(i,j,k){
  links.push(i*3,j*3,xy[2*i]-xy[2*j],xy[2*i+1]-xy[2*j+1],k)
 }
 function sample(x,y){
  const u=x*scale+(width-1)/2,v=gridY(y)
  const idx=Math.floor(u)+Math.floor(v)*width
  const s=u%1,t=v%1
  return (1-t)*((1-s)*obstacle[idx]+s*obstacle[idx+1])+t*((1-s)*obstacle[idx+width]+s*obstacle[idx+width+1])
 }
 // In the narrowing crotch closely spaced columns must not make the
 // cloth softer across the grain. Weight each axial spring by its
 // tributary width / rest length and limit the explicit integration step.
 for(let r=0;r<lines;r++){
  const h=min+r*spacing
  const ratio=spacing*(h<1.24?.78:1)*(cols-1)/(2*halfWidth(h))
  aspect[r]=ratio
  dt[r]=.410/(ratio+1/ratio)
 }
 for(let r=0;r<lines;r++)for(let c=0;c<cols;c++){
  const h=min+r*spacing
  const i=r*cols+c,x=(2*c/(cols-1)-1)*halfWidth(h),z=sample(x,h)
  // Convert the diagonal chart to a longitudinal flat cutting length.
  xy[2*i]=x;xy[2*i+1]=h+(.22*Math.max(0,1.24-h))
  P[3*i]=x;P[3*i+1]=worldY(h,z);P[3*i+2]=z
  if(c)link(i,i-1,1)
  if(r)link(i,i-cols,2)
  if(r&&c){link(i,i-cols-1,3);link(i-1,i-cols,3)}
 }
 const initial=P.slice(),edges=new Float32Array(links),K=new Float32Array(links.length/5),rest=K.slice()
 let previous=''
 function solve(tension,type){
  const key=tension+':'+type
  if(key===previous)return
  previous=key
  const weft=[1.16,.95,1.03,.83][type],warp=[.94,1.06,.76,.92][type]
  const cutX=.958-.19*tension,cutY=.966-.07*tension
  for(let e=0,t=0;e<edges.length;e+=5,t++){
   rest[t]=Math.hypot(edges[e+2]*cutX,edges[e+3]*cutY)
   const ratio=aspect[Math.floor(edges[e]/(cols*3))]
   K[t]=edges[e+4]===3?.24:edges[e+4]===1?weft*ratio:warp/ratio
  }
  P.set(initial);V.fill(0)
  // Damped explicit integration. Fixed perimeter, free interior nodes.
  for(let step=0;step<480;step++){
   F.fill(0)
   for(let e=0,t=0;e<edges.length;e+=5,t++){
    const i=edges[e],j=edges[e+1]
    const x=P[j]-P[i],y=P[j+1]-P[i+1],z=P[j+2]-P[i+2]
    const strain=1-rest[t]/Math.sqrt(x*x+y*y+z*z+1e-12)
    const k=K[t]*strain*(strain<0?.03:1)
    F[i]+=k*x;F[i+1]+=k*y;F[i+2]+=k*z
    F[j]-=k*x;F[j+1]-=k*y;F[j+2]-=k*z
   }
   for(let r=1;r<lines-1;r++)for(let c=1;c<cols-1;c++){
    const p=3*(r*cols+c)
    for(let j=p;j<p+3;j++){
     V[j]=.935*V[j]+dt[r]*F[j]
     P[j]+=V[j]
    }
    // Project penetration along the local obstacle gradient. The material
    // is free to slip in x and y, including across the sternum.
    const x=P[p],y=P[p+1],z=P[p+2],h=rowAt(y,z),depth=sample(x,h)
    if(z<depth){
     // Gradient of z - obstacle(x, rowAt(y,z)) in world coordinates.
     const nx=(sample(x-.01,h)-sample(x+.01,h))*50
     const dh=(sample(x,h-.01)-sample(x,h+.01))*50
     const ny=dh*rowSlope(y,z),nz=1+dh*turn(y)
     const den=nx*nx+ny*ny+nz*nz+1e-8,delta=(depth-z)/den
     P[p]+=nx*delta;P[p+1]+=ny*delta;P[p+2]+=nz*delta
     const row=rowAt(P[p+1],P[p+2])
     const next=sample(P[p],row)
     if(P[p+2]<next){
      P[p+2]=next
      P[p+1]=worldY(row,next)
     }
     const vn=Math.min(0,(V[p]*nx+V[p+1]*ny+V[p+2]*nz)/den)
     V[p]-=vn*nx;V[p+1]-=vn*ny;V[p+2]-=vn*nz
    }
   }
  }
  // Transfer the independently simulated sheet to the dense render mesh.
  cloth.fill(0)
  function splat(i,j,k){
   const ax=P[i]*scale+96,ay=gridY(rowAt(P[i+1],P[i+2]))
   const bx=P[j]*scale+96,by=gridY(rowAt(P[j+1],P[j+2]))
   const cx=P[k]*scale+96,cy=gridY(rowAt(P[k+1],P[k+2]))
   const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
   if(det<=0)return
   for(let y=Math.ceil(Math.min(ay,by,cy));y<=Math.max(ay,by,cy);y++)
    for(let x=Math.ceil(Math.min(ax,bx,cx));x<=Math.max(ax,bx,cx);x++){
     const b=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/det
     const c=((bx-ax)*(y-ay)-(by-ay)*(x-ax))/det
     if(b>=-1e-5&&c>=-1e-5&&b+c<=1.00001)
      cloth[y*width+x]=(1-b-c)*P[i+2]+b*P[j+2]+c*P[k+2]
    }
  }
  for(let r=1;r<lines;r++)for(let c=1;c<cols;c++){
   const i=3*(r*cols+c),a=i-3*cols
   splat(a-3,a,i);splat(a-3,i,i-3)
  }
  for(let i=0;i<size;i++)sheet[i]=Math.max(obstacle[i],cloth[i])
 }
 function apply(pos,out,count){
  for(let i=0;i<count;i++){
   const p=13*i,a=3*i,x=gx(i),y=gy(i),z=depthAt(i)
   if(x<1||x>=width-2||y<1||y>=rows-2||z<=.04)continue
   const Y=vertices[p+1],h=rowAt(Y,z)
   if(h<min||h>max)continue
   // Only apply to the outward-facing branch of the contact envelope.
   const facing=sign*vertices[p+5]*rowSlope(Y,z)-vertices[p+4]*turn(Y)
   const side=halfWidth(h)-Math.abs(vertices[p])
   const mix=ramp(facing/.24)*ramp((z-.04-.64*(1-turn(Y)))/.27)
     *ramp(side/Math.min(.14,.53*halfWidth(h)))*ramp((h-min)/.23)*ramp((max-h)/.17)
   if(!mix)continue
   const idx=Math.floor(y)*width+Math.floor(x),u=x%1,v=y%1
   const depth=(1-v)*((1-u)*sheet[idx]+u*sheet[idx+1])+v*((1-u)*sheet[idx+width]+u*sheet[idx+width+1])
   const target=Math.max(z,depth)
   pos[a]+=mix*(vertices[p]-pos[a])
   pos[a+1]+=mix*(worldY(h,target)-pos[a+1])
   pos[a+2]+=mix*(toWorld(target)-pos[a+2])
   // Avoid retaining skin cavity shadows on fabric suspended above them.
   out[p+12]+=mix*ramp((target-z)/.026)*(1-out[p+12])
  }
 }
 return {solve,apply}
}
