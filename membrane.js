import {widths} from './pattern.js'
// Frictionless front panel. Rasterize the contact obstacle on a regular
// grid independent of the body's edge lengths (one cell = 2 mm).
export function frontPanel(vertices, indices, limit) {
 const scale=50, width=193, rows=313, size=width*rows
 const obstacle=new Float32Array(size), sheet=new Float32Array(size)
 const gx=i=>vertices[i*13]*scale+(width-1)/2
 const gy=i=>(vertices[i*13+1]-.33)*scale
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
   const z=(1-b-c)*vertices[13*i+2]+b*vertices[13*j+2]+c*vertices[13*k+2]
   const idx=y*width+x
   obstacle[idx]=Math.max(obstacle[idx],z)
  }
 }
 const ramp=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
 // One flat pattern. Each row spans both halves without a centre seam.
 // The side edges run into the raglan seams and the lower edge into a gusset.
 function halfWidth(y){
  for(let i=1;i<widths.length;i++){
   const [v,w]=widths[i], [a,b]=widths[i-1]
   if(y<=v)return b+(w-b)*(y-a)/(v-a)
  }
  return .68
 }
 const cols=55,lines=105,N=cols*lines
 const xy=new Float32Array(2*N), P=new Float32Array(3*N)
 const V=new Float32Array(P.length),F=new Float32Array(P.length)
 const links=[],cloth=new Float32Array(size)
 function link(i,j,k){
  links.push(i*3,j*3,xy[2*i]-xy[2*j],xy[2*i+1]-xy[2*j+1],k)
 }
 function sample(x,y){
  const u=x*scale+(width-1)/2,v=(y-.33)*scale
  const idx=Math.floor(u)+Math.floor(v)*width
  const s=u%1,t=v%1
  return (1-t)*((1-s)*obstacle[idx]+s*obstacle[idx+1])+t*((1-s)*obstacle[idx+width]+s*obstacle[idx+width+1])
 }
 for(let r=0;r<lines;r++)for(let c=0;c<cols;c++){
  const i=r*cols+c,y=1.10+5.39*r/(lines-1),x=(2*c/(cols-1)-1)*halfWidth(y)
  xy[2*i]=x;xy[2*i+1]=y
  P[3*i]=x;P[3*i+1]=y;P[3*i+2]=sample(x,y)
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
   K[t]=edges[e+4]===3?.24:edges[e+4]===1?weft:warp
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
     V[j]=.935*V[j]+.205*F[j]
     P[j]+=V[j]
    }
    // Project penetration along the local obstacle gradient. The material
    // is free to slip in x and y, including across the sternum.
    const x=P[p],y=P[p+1],z=sample(x,y)
    if(P[p+2]<z){
     const nx=(sample(x-.01,y)-sample(x+.01,y))*50
     const ny=(sample(x,y-.01)-sample(x,y+.01))*50
     const den=1+nx*nx+ny*ny,delta=(z-P[p+2])/den
     P[p]+=nx*delta;P[p+1]+=ny*delta
     P[p+2]=Math.max(P[p+2]+delta,sample(P[p],P[p+1]))
     const vn=Math.min(0,(V[p]*nx+V[p+1]*ny+V[p+2])/den)
     V[p]-=vn*nx;V[p+1]-=vn*ny;V[p+2]-=vn
    }
   }
  }
  // Transfer the independently simulated sheet to the dense render mesh.
  cloth.fill(0)
  function splat(i,j,k){
   const ax=P[i]*scale+96,ay=(P[i+1]-.33)*scale
   const bx=P[j]*scale+96,by=(P[j+1]-.33)*scale
   const cx=P[k]*scale+96,cy=(P[k+1]-.33)*scale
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
   const p=13*i,a=3*i,x=gx(i),y=gy(i),z=vertices[p+2]
   if(x<1||x>=width-2||y<1||y>=rows-2||z<=.68)continue
   const Y=vertices[p+1]
   if(Y<1.1||Y>6.49)continue
   const mix=ramp((z-.68)/.27)*ramp((halfWidth(Y)-Math.abs(vertices[p]))/.13)*ramp((Y-1.1)/.16)*ramp((6.49-Y)/.17)
   const idx=Math.floor(y)*width+Math.floor(x),u=x%1,v=y%1
   const depth=(1-v)*((1-u)*sheet[idx]+u*sheet[idx+1])+v*((1-u)*sheet[idx+width]+u*sheet[idx+width+1])
   const target=Math.max(z,depth)
   pos[a]+=mix*(vertices[p]-pos[a])
   pos[a+1]+=mix*(vertices[p+1]-pos[a+1])
   pos[a+2]+=mix*(target-pos[a+2])
   // Avoid retaining skin cavity shadows on fabric suspended above them.
   out[p+12]+=mix*ramp((target-z)/.026)*(1-out[p+12])
  }
 }
 return {solve,apply}
}
