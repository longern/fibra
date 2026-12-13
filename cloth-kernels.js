import {steps as iterations} from './iterations.js'
import {hipY,hipZ} from './pattern.js'
import {floorY} from './studio.js'

// Each invocation owns one vertex. Read the neighbours at the beginning
// of the step and write to the other position buffer. No float atomics.
const buffers=`
@group(0) @binding(0) var<storage,read> src:array<vec4f>;
@group(0) @binding(1) var<storage,read_write> dst:array<vec4f>;
@group(0) @binding(2) var<storage,read_write> state:array<vec4f>;
`
const contact=`
struct Node {
 origin:vec3f, mobility:f32, normal:vec3f, slide:f32,
 begin:u32, end:u32, seamBegin:u32, seamEnd:u32
}
@group(0) @binding(3) var<storage,read> nodes:array<Node>;
`
export const springs=buffers+contact+`
struct Spring { j:u32, rest:f32, takeup:f32, weight:f32 }
struct Stitch { ids:vec3u, coefficient:f32, s:f32, t:f32, rest:f32, k:f32 }
@group(0) @binding(4) var<storage,read> links:array<Spring>;
@group(0) @binding(5) var<storage,read> seams:array<Stitch>;
@group(0) @binding(6) var<uniform> fabric:vec4f;
@compute @workgroup_size(64)
fn integrate(@builtin(global_invocation_id) gid:vec3u){
 let i=gid.x;
 if(i>=arrayLength(&src)){return;}
 let node=nodes[i];
 let p=src[i];
 let shrink=fabric.x;
 let stiffness=fabric.y;
 var force=vec3f(0.0);
 // Barycentric thread traction, including the two finger side strips.
 for(var e=node.seamBegin;e<node.seamEnd;e++){
  let stitch=seams[e];
  let a=src[stitch.ids.x].xyz;
  let d=stitch.s*(src[stitch.ids.y].xyz-a)-stitch.t*(src[stitch.ids.z].xyz-a);
  let strain=1.0-(0.987-0.29*shrink)*stitch.rest*inverseSqrt(dot(d,d)+1e-14);
  force+=stitch.coefficient*stitch.k*stiffness*max(0.0,strain)*d;
 }
 for(var e=node.begin;e<node.end;e++){
  let link=links[e];
  let d=src[link.j].xyz-p.xyz;
  let strain=1.0-link.rest*(1.0-shrink*link.takeup)*inverseSqrt(dot(d,d)+1e-14);
  force+=link.weight*stiffness*strain*select(0.06,1.0,strain>=0.0)*d;
 }
 var v=(0.81*state[i].xyz+p.w*force)*node.mobility;
 let q=p.xyz+v;
 let delta=q-node.origin;
 let gap=dot(delta,node.normal);
 let correction=max(0.0,-gap)+node.slide*gap;
 if(gap<0.0){v-=min(0.0,dot(v,node.normal))*node.normal;}
 state[i]=vec4f(v,0.0);
 dst[i]=vec4f(q+(correction*node.normal-node.slide*delta),p.w);
}`

// Height chart for the continuously turning front, gusset and back panel.
// Boundary nodes have zero integration weight. Interior nodes have 8 links.
export function panels({min,width,scale,centre}){
 return buffers+`
struct Link { j:u32, rest:f32, k:f32 }
@group(0) @binding(3) var<storage,read> links:array<Link>;
@group(0) @binding(4) var<storage,read> obstacle:array<f32>;
const hip=vec2f(${hipY},${hipZ});
const end=1.5707963267948966;
fn chart(p:vec2f)->vec2f{
 let d=p-hip;
 if(d.x<0.0){return vec2f(atan2(d.y,-d.x),length(d));}
 return vec2f(sign(d.y)*(end+d.x),abs(d.y));
}
fn sampleBody(x:f32,h:f32)->f32{
 let uv=vec2f(x,h-(${min})+0.5)*${scale}.0+vec2f(${centre}.0,0.0);
 let a=u32(uv.x)+u32(uv.y)*${width}u;
 let b=a+${width}u;
 let t=fract(uv);
 return mix(mix(obstacle[a],obstacle[a+1u],t.x),mix(obstacle[b],obstacle[b+1u],t.x),t.y);
}
@compute @workgroup_size(64)
fn panel(@builtin(global_invocation_id) gid:vec3u){
 let i=gid.x;
 if(i>=arrayLength(&src)){return;}
 let p=src[i];
 if(p.w==0.0){dst[i]=p;return;}
 var f=vec3f(0.0);
 for(var e=8u*i;e<8u*i+8u;e++){
  let link=links[e];
  let d=src[link.j].xyz-p.xyz;
  let strain=1.0-link.rest*inverseSqrt(dot(d,d)+1e-12);
  f+=link.k*strain*select(1.0,0.03,strain<0.0)*d;
 }
 var v=0.935*state[i].xyz+p.w*f;
 var q=p.xyz+v;
 let cr=chart(q.yz);
 let x=q.x;
 let h=cr.x;
 let radius=cr.y;
 let r=sampleBody(x,h);
 if(radius<r){
  let nx=(sampleBody(x-0.01,h)-sampleBody(x+0.01,h))*50.0;
  let dh=(sampleBody(x,h-0.01)-sampleBody(x,h+0.01))*50.0;
  let radial=vec2f(min(0.0,q.y-hip.x),q.z-hip.y)/radius;
  let speed=select(1.0,1.0/radius,q.y<hip.x);
  let n=vec3f(nx,radial+dh*vec2f(radial.y,-radial.x)*speed);
  let den=dot(n,n)+1e-8;
  q+=n*((r-radius)/den);
  let row=chart(q.yz);
  let depth=sampleBody(q.x,row.x);
  if(row.y<depth){
   let y=select(abs(row.x)-end,-depth*cos(row.x),abs(row.x)<end);
   let z=select(sign(row.x),sin(row.x),abs(row.x)<end);
   q=vec3f(q.x,hip+vec2f(y,depth*z));
  }
  v-=min(0.0,dot(v,n)/den)*n;
 }
 state[i]=vec4f(v,0.0);
 dst[i]=vec4f(q,p.w);
}`
}

// Keep the extrapolated positions in src and the last projected iterate
// in state. Curvature has its own dispatch to synchronize the whole mesh.
export const shell=buffers+contact+`
struct Row {
 anchor:vec3f, g:f32, warm:f32, step:f32, rigidity:f32, begin:u32
}
struct Entry { j:u32, k:f32, c:f32 }
@group(0) @binding(4) var<storage,read> rows:array<Row>;
@group(0) @binding(5) var<storage,read> entries:array<Entry>;
@group(0) @binding(6) var<storage,read_write> curl:array<vec4f>;
@compute @workgroup_size(64)
fn curvature(@builtin(global_invocation_id) gid:vec3u){
 let i=gid.x;
 if(i>=arrayLength(&src)){return;}
 let p=src[i].xyz;
 var lap=vec3f(0.0);
 for(var e=rows[i].begin;e<rows[i+1u].begin;e++){
  let link=entries[e];
  lap+=link.c*(p-src[link.j].xyz);
 }
 curl[i]=vec4f(lap*rows[i].rigidity,0.0);
}
fn project(i:u32,bending:bool){
 let p=src[i].xyz;
 let row=rows[i];
 var f=vec3f(0.0);
 for(var e=row.begin;e<rows[i+1u].begin;e++){
  let link=entries[e];
  f+=link.k*(src[link.j].xyz-p);
  if(bending){f+=link.c*(curl[link.j].xyz-curl[i].xyz);}
 }
 let h=select(row.warm,row.step,bending);
 let q=p+h*(f+row.g*(row.anchor-p));
 let n=nodes[i].normal;
 let clamped=q-min(0.0,dot(q-nodes[i].origin,n))*n;
 let x=vec3f(clamped.x,max(${floorY},clamped.y),clamped.z);
 let prev=state[i];
 // Reset momentum at the transition to the fourth-order operator.
 let age=select(prev.w+1.0,0.0,prev.w==${iterations.membrane-1}.0);
 state[i]=vec4f(x,age);
 dst[i]=vec4f(x+(age/(age+4.0))*(x-prev.xyz),0.0);
}
@compute @workgroup_size(64)
fn membrane(@builtin(global_invocation_id) gid:vec3u){
 if(gid.x<arrayLength(&src)){project(gid.x,false);}
}
@compute @workgroup_size(64)
fn bend(@builtin(global_invocation_id) gid:vec3u){
 if(gid.x<arrayLength(&src)){project(gid.x,true);}
}`
