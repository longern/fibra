import {steps as iterations} from './iterations.js'
import {textiles} from './textiles.js'
import {widths,cuttingWidth,hipY,hipZ} from './pattern.js'

// A single mesh from the back through the gusset and up to the chest.
// The shared rows under the pelvis are free, including the centre line.
// h measures arc length around a unit-radius half cylinder between two
// vertical planes. Only contact lookup and transfer use these coordinates.
export function fittedPanels(vertices,indices,limit){
 const pattern=widths,cols=49,lines=211
 const min=pattern[0][0],max=pattern.at(-1)[0]
 const spacing=(max-min)/(lines-1)
 const end=Math.PI/2
 const rowAt=(y,z)=>y<hipY?Math.atan2(z-hipZ,hipY-y):Math.sign(z-hipZ)*(end+y-hipY)
 const depth=(y,z)=>y<hipY?Math.hypot(y-hipY,z-hipZ):Math.abs(z-hipZ)
 const worldY=(h,r)=>hipY+(Math.abs(h)<end?-r*Math.cos(h):Math.abs(h)-end)
 const worldZ=(h,r)=>hipZ+r*(Math.abs(h)<end?Math.sin(h):Math.sign(h))
 const scale=50, width=193, rows=Math.ceil((max-min+1)*scale), size=width*rows
 const gridY=h=>(h-min+.5)*scale
 const ramp=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
 const obstacle=new Float32Array(size), sheet=new Float32Array(size)
 const centre=(width-1)/2
 const gx=i=>vertices[13*i]*scale+centre
 const gy=new Float64Array(vertices.length/13),radii=new Float64Array(gy.length)
 for(let i=0;i<gy.length;i++){
  const y=vertices[13*i+1],z=vertices[13*i+2]
  gy[i]=gridY(rowAt(y,z))
  radii[i]=depth(y,z)
 }
 for(let t=0;t<limit;t+=3){
  const i=indices[t],j=indices[t+1],k=indices[t+2]
  const ax=gx(i),ay=gy[i],bx=gx(j),by=gy[j],cx=gx(k),cy=gy[k]
  const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
  // Exclude back faces and triangles crossing the chart cut at the sides.
  if(det<=1e-8||Math.max(ay,by,cy)-Math.min(ay,by,cy)>scale)continue
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(width-1,Math.max(ax,bx,cx))
  const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(rows-1,Math.max(ay,by,cy))
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const b=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/det
   const c=((bx-ax)*(y-ay)-(by-ay)*(x-ax))/det
   if(b< -1e-6||c< -1e-6||b+c>1.000001)continue
   const z=(1-b-c)*radii[i]+b*radii[j]+c*radii[k]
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
  const u=x*scale+centre,v=gridY(y)
  const idx=Math.floor(u)+Math.floor(v)*width
  const s=u%1,t=v%1
  return (1-t)*((1-s)*obstacle[idx]+s*obstacle[idx+1])+t*((1-s)*obstacle[idx+width]+s*obstacle[idx+width+1])
 }
 // In the narrowing crotch closely spaced columns must not make the
 // cloth softer across the grain. Weight each axial spring by its
 // tributary width / rest length and limit the explicit integration step.
 for(let r=0;r<lines;r++){
  const h=min+r*spacing
  const ratio=spacing*(cols-1)/(2*halfWidth(h))
  aspect[r]=ratio
  dt[r]=.410/(ratio+1/ratio)
 }
 for(let r=0;r<lines;r++)for(let c=0;c<cols;c++){
  const h=min+r*spacing
  const i=r*cols+c,x=(2*c/(cols-1)-1)*halfWidth(h),z=sample(x,h)
  // Add 55 mm along the back rise before negative ease. Keep this
  // allowance in the shared flat pattern for all materials.
  xy[2*i]=x;xy[2*i+1]=h+.39*(Math.max(-1.54,Math.min(-.12,h))+.12)
  P[3*i]=x;P[3*i+1]=worldY(h,z);P[3*i+2]=worldZ(h,z)
  if(c)link(i,i-1,1)
  if(r)link(i,i-cols,2)
  if(r&&c){link(i,i-cols-1,3);link(i-1,i-cols,3)}
 }
 const initial=P.slice(),edges=new Float32Array(links),K=new Float32Array(links.length/5),rest=K.slice()
 let previous=''
 function prepare(tension,type){
  const [weft,warp]=textiles[type].panel
  const cutX=.958-.19*tension,cutY=.966-.07*tension
  for(let e=0,t=0;e<edges.length;e+=5,t++){
   rest[t]=Math.hypot(edges[e+2]*cutX,edges[e+3]*cutY)
   const ratio=aspect[Math.floor(edges[e]/(cols*3))]
   K[t]=edges[e+4]===3?.24:edges[e+4]===1?weft*ratio:warp/ratio
  }
  P.set(initial);V.fill(0)
  return {P,K,rest,edges,cols,dt,obstacle,scale,centre,width,min}
 }
 function* solve(tension,type){
  const key=tension+':'+type
  if(key===previous)return
  prepare(tension,type)
  for(let i=0;i<iterations.panel;i+=40){
   integrate(Math.min(40,iterations.panel-i))
   yield
  }
  transfer(key)
 }
 function integrate(steps){
  // Damped explicit integration. Fixed perimeter, free interior nodes.
  for(let step=0;step<steps;step++){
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
    const x=P[p],y=P[p+1],z=P[p+2],h=rowAt(y,z),radius=depth(y,z)
    const contact=sample(x,h)
    if(radius<contact){
     // Gradient of radius - contact(x,h), expressed in world coordinates.
     const nx=(sample(x-.01,h)-sample(x+.01,h))*50
     const dh=(sample(x,h-.01)-sample(x,h+.01))*50
     const ry=y<hipY?(y-hipY)/radius:0,rz=(z-hipZ)/radius
     const speed=y<hipY?1/radius:1
     const ny=ry+dh*rz*speed,nz=rz-dh*ry*speed
     const den=nx*nx+ny*ny+nz*nz+1e-8,delta=(contact-radius)/den
     P[p]+=nx*delta;P[p+1]+=ny*delta;P[p+2]+=nz*delta
     const row=rowAt(P[p+1],P[p+2])
     const next=sample(P[p],row)
     if(depth(P[p+1],P[p+2])<next){
      P[p+1]=worldY(row,next)
      P[p+2]=worldZ(row,next)
     }
     const vn=Math.min(0,(V[p]*nx+V[p+1]*ny+V[p+2]*nz)/den)
     V[p]-=vn*nx;V[p+1]-=vn*ny;V[p+2]-=vn*nz
    }
   }
  }
 }
 // Transfer only completed panels. Abandoned batches leave the last
 // finished sheet intact, including its cache key.
 function transfer(key){
  previous=key
  cloth.fill(0)
  const radius=new Float32Array(N)
  for(let i=0;i<N;i++)radius[i]=depth(P[i*3+1],P[i*3+2])
  function splat(i,j,k){
   const ax=P[i]*scale+centre,ay=gridY(rowAt(P[i+1],P[i+2]))
   const bx=P[j]*scale+centre,by=gridY(rowAt(P[j+1],P[j+2]))
   const cx=P[k]*scale+centre,cy=gridY(rowAt(P[k+1],P[k+2]))
   const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
   if(det<=0)return
   for(let y=Math.ceil(Math.min(ay,by,cy));y<=Math.max(ay,by,cy);y++)
    for(let x=Math.ceil(Math.min(ax,bx,cx));x<=Math.max(ax,bx,cx);x++){
     const b=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/det
     const c=((bx-ax)*(y-ay)-(by-ay)*(x-ax))/det
     if(b>=-1e-5&&c>=-1e-5&&b+c<=1.00001)
      cloth[y*width+x]=(1-b-c)*radius[i/3]+b*radius[j/3]+c*radius[k/3]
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
   const p=13*i,a=3*i,x=gx(i),y=gy[i],r=radii[i]
   if(x<1||x>=width-2||y<1||y>=rows-2||r<=.04)continue
   const Y=vertices[p+1],Z=vertices[p+2],h=rowAt(Y,Z)
   if(h<min||h>max)continue
   // Only displace the outward-facing side of the contact envelope.
   const facing=(vertices[p+5]*(Z-hipZ)+vertices[p+4]*Math.min(Y-hipY,0))/r
   const span=halfWidth(h),side=span-Math.abs(vertices[p])
   const mix=ramp(facing/.145)*ramp((r-.22)/.30)
     *ramp(side/Math.min(.21,.23*span))*ramp((h-min)/.63)*ramp((max-h)/.17)
   if(!mix)continue
   const idx=Math.floor(y)*width+Math.floor(x),u=x%1,v=y%1
   const d=(1-v)*((1-u)*sheet[idx]+u*sheet[idx+1])+v*((1-u)*sheet[idx+width]+u*sheet[idx+width+1])
   const target=Math.max(r,d)
   pos[a]+=mix*(vertices[p]-pos[a])
   pos[a+1]+=mix*(worldY(h,target)-pos[a+1])
   pos[a+2]+=mix*(worldZ(h,target)-pos[a+2])
   // Avoid retaining skin cavity shadows on fabric suspended above them.
   out[p+12]+=mix*ramp((target-r)/.026)*(1-out[p+12])
  }
 }
 return {solve,apply,prepare,transfer}
}
