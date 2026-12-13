import {widths} from './pattern.js'
const seamWidths=widths.slice(1).map(([y,w],i)=>{
 const [prev,from]=widths[i]
 return '  panelWidth+='+ (w-from).toFixed(5)+'*clamp((y-'+prev.toFixed(4)+')/'+(y-prev).toFixed(4)+',0.0,1.0);'
}).join('\n')
// Shared studio lighting and fabric functions, compiled for WGSL or GLSL.
const surface = `
float bell(float x){return exp(-x*x);}
float ground(vec3 p){
 float x=abs(p.x);
 float z=p.z;
 float foot=x-1.72-.12*z;
 float contact=.52*bell(foot/.39)*bell((z-.96)/1.19);
 float heel=.27*bell(foot/.48)*bell((z-.12)/.47);
 float soft=.23*bell((foot-.09)/.93)*bell((z-.68)/1.64);
 float spill=.12*bell((p.x-.86)/3.33)*bell((z+.19)/2.22);
 return min(.84,contact+heel+soft+spill);
}
float spec(vec3 n,vec3 v,vec3 l,float power){
 return pow(max(0.0,dot(n,normalize(l+v))),power);
}
// Directional filament reflection. The knit stretches vertically on the torso.
float filament(vec3 n,vec3 v,vec3 l,vec3 warp,float rough){
 vec3 halfDir=normalize(v+l);
 vec3 crossDir=normalize(cross(warp,n));
 vec3 along=cross(n,crossDir);
 float a=dot(halfDir,along)/rough;
 float b=dot(halfDir,crossDir)/(.48*rough);
 float energy=max(0.0,dot(n,l));
 return exp(-a*a-b*b)*sqrt(energy);
}
float stitch(float d,float t){
 return .32*bell(d/.012)+.25*bell((abs(d)-.032)/.008)*smoothstep(-.75,.0,sin(t*166.0));
}
vec3 shade(vec3 p,vec3 normal,float edge,vec3 eye,vec3 color,vec4 params,vec2 pixel,float gap,vec2 lights){
 vec3 v=normalize(eye-p);
 vec3 n=normalize(normal);
 float x=abs(p.x);
 float y=p.y;
 float z=p.z;
 float noise=fract(52.982*fract(dot(pixel,vec2(.06711056,.00583715))))-.5;
 float grain=noise*.048;
 float materialId=params.x;
 float gloss=params.y;
 float seam=0.0;
 float logo=0.0;
 float ao=1.0;
 vec3 base=color;
 float cloth=1.0;
 float front=smoothstep(.2,.9,z);
 float pits=bell((x-1.95)/.38)*bell((y-4.67)/.73)*bell((z-.28)/.58);
 ao=max(.62,edge)*(1.0-.32*pits);
 float band=abs(y-6.89);
 {
  float panelWidth=${widths[0][1]};
${seamWidths}
  float rag=(x-.69-.77*(6.38-y)+.105*(6.1-y)*(6.1-y))*.8;
  float arm=(1.0-smoothstep(6.15,6.56,y))*smoothstep(4.64,5.28,y)*smoothstep(.23,.66,abs(z-.24));
  float panel=x-1.26-.116*(y-2.54)*(y-2.54);
  float side=smoothstep(1.3,2.1,y)*(1.0-smoothstep(3.88,4.55,y))*smoothstep(.32,.84,abs(z-.28));
  seam=stitch(rag,y)*arm+stitch(band-.148,x+y+z)+stitch(panel,y)*side;
  float chestPanel=smoothstep(.67,.94,z)*smoothstep(1.08,1.16,y)*(1.0-smoothstep(6.31,6.49,y));
  seam=mix(seam,stitch(x-panelWidth,y)+stitch(band-.148,x+y+z),chestPanel);
  // The four meridional joins are shared by the hood gores.
  float hoodSeam=abs(x-abs(z-.68))*.7071;
  seam+=stitch(hoodSeam,y)*smoothstep(7.02,7.22,y)*(1.0-smoothstep(9.43,9.58,y))*.58;
  float rib=1.0-smoothstep(.133,.15,band);
  float rear=1.0-smoothstep(-.16,.22,z);
  float zip=rear*smoothstep(1.75,2.05,y)*(1.0-smoothstep(6.85,7.0,y));
  seam+=zip*(stitch(x-.057,y)+.21*bell(x/.045)*(.7+.3*cos(y*157.0)));
  seam+=stitch(y-1.35+.18*(x-2.9),z+x)*smoothstep(2.3,2.65,x);
  seam+=stitch(y+5.74,z+x);
  seam+=stitch(z-1.72+.65*(x-1.56),x+y)*(1.0-smoothstep(-6.29,-6.05,y));
  seam+=stitch(x-1.12+.14*y,y)*smoothstep(-4.0,-2.9,y)*(1.0-smoothstep(.82,1.72,y))*smoothstep(.16,.68,z);
  float weave=sin((x+.42*z)*288.0)*sin(y*304.0);
  grain+=.008*weave+.032*rib*sin((x+z)*189.0);
  base*=1.0-.115*rib-.13*side*smoothstep(.0,.03,panel)-.085*arm*smoothstep(.0,.03,rag);
  if(materialId>2.5){
   float hole=sin((x+.45*z)*104.0)*sin(y*132.0);
   base*=1.0-.34*smoothstep(.53,.96,hole);
  }
  float u=p.x-.91-.52*(y-5.42);
  float bars=min(abs(u),min(abs(u-.091),abs(u+.091)));
  logo=(1.0-smoothstep(.026,.038,bars))*(1.0-smoothstep(.072,.086,abs(y-5.42)))*front;
 }
 vec3 l=normalize(vec3(-.59,.84,.54));
 vec3 r=normalize(vec3(.91,.37,.18));
 float nv=clamp(dot(n,v),0.0,1.0);
 float rim=pow(1.0-nv,3.0);
 float key=lights.x*max(0.0,dot(n,l));
 float fill=lights.y*max(0.0,dot(n,r));
 float diffuse=.385+.67*key+.39*fill+.11*n.y;
 float power=13.0+gloss*82.0;
 float shine=lights.x*spec(n,v,l,power)+lights.y*.58*spec(n,v,r,power*1.33);
 float soft=lights.x*spec(n,v,l,9.0)+lights.y*.4*spec(n,v,r,14.0);
 float highlight=(.07+.18*gloss)*soft+(.024+.52*gloss*gloss)*shine;
 vec3 refl=reflect(-v,n);
 float box=bell((refl.x+.59)/.19)*bell((refl.y-.45)/.62)*smoothstep(.04,.57,refl.z);
 highlight+=.26*gloss*gloss*box;
 float strip=spec(n,v,normalize(vec3(-.86,.2,-.5)),26.0)+spec(n,v,normalize(vec3(.81,.28,-.59)),40.0);
 highlight+=strip*(.23+.45*gloss)+rim*(.18+.14*gloss);
 if(materialId>1.5 && materialId<2.5 && cloth>.5){
  highlight+=.2*bell((n.y-.34)/.19)*max(0.0,n.z);
 }
 vec3 tint=mix(vec3(.93,.96,1.0),base,.32*cloth);
 if(materialId<.5){
  vec3 warp=normalize(vec3(.085*p.x,1.0,-.09-1.7*(1.0-smoothstep(-6.3,-5.97,y))));
  float width=.42-.217*gloss;
  float keyThread=filament(n,v,l,warp,width);
  float sideThread=filament(n,v,r,warp,width*1.28);
  float longLight=filament(n,v,normalize(vec3(-.83,.22,.37)),warp,width*1.46);
  float sheen=lights.x*(.9*keyThread+.38*longLight)+lights.y*.61*sideThread;
  float sparkle=fract(52.982*fract(dot(floor(p*272.0),vec3(.06711056,.00583715,.03791))));
  float fleck=(sparkle-.50)*.28;
  float strength=gloss*(.42+.44*gloss);
  diffuse=.33+.75*key+.32*fill+.08*n.y+.13*soft;
  float glint=(sheen+.30*lights.x*box+.16*soft+.27*strip)*strength;
  highlight=(.045+.1*gloss)*soft+.17*rim+glint*(1.0+fleck);
  float dye=max(.12,max(base.x,max(base.y,base.z)));
  tint=mix(vec3(.96,.98,1.0),base/dye,.33);
  base*=1.0+fleck*.13;
  grain*=.4;
 }
 vec3 rgb=base*diffuse+tint*highlight;
 rgb*=1.0-.86*seam;
 rgb+=vec3(.075*seam);
 // A soft highlight shoulder maintains hue in bright reflections.
 vec3 hot=max(rgb-vec3(.66),vec3(0.0));
 rgb=min(rgb,vec3(.66))+.34*hot/(hot+vec3(.34));
 rgb=mix(rgb,vec3(.94),logo);
 if(params.w>.5){
  float value=clamp(gap/.10,0.0,1.0);
  vec3 heat=mix(vec3(.07,.16,.34),vec3(.04,.83,.84),min(1.0,value*2.0));
  heat=mix(heat,vec3(1.0,.74,.15),max(0.0,value*2.0-1.0));
  return heat*(.62+.36*key+.16*fill);
 }
 return rgb*ao+vec3(grain);
}`
const glHeader=`#version 300 es
precision highp float;
uniform mat4 m;
uniform vec4 eye,color,params;
`
export const vertex=glHeader+`
layout(location=0) in vec3 a;
layout(location=1) in vec3 na;
layout(location=2) in vec3 b;
layout(location=3) in vec3 nb;
layout(location=4) in float e;
layout(location=5) in vec4 visibility;
out vec2 light;
out vec3 p,n;
out float edge,gap;
void main(){light=visibility.xy;p=mix(a,b,params.z); n=mix(na,nb,params.z); edge=e;gap=max(0.0,dot(b-a,na));gl_Position=m*vec4(p,1.);}
`
export const fragment=glHeader+`
in vec3 p,n;
in vec2 light;
in float edge,gap;
out vec4 frag;
`+surface+`
void main(){
 if(edge<0.0){
  if(eye.y< -6.73)discard;
  float alpha=ground(p);frag=vec4(vec3(.075,.084,.116)*alpha,alpha);return;
 }
 frag=vec4(shade(p,n,edge,eye.xyz,color.xyz,params,gl_FragCoord.xy,gap,light),1.);}
`
export const wgsl=`
struct Uniforms {m:mat4x4f,eye:vec4f,color:vec4f,params:vec4f}
@group(0) @binding(0) var<uniform> ubo:Uniforms;
struct Output {@builtin(position) coord:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,@location(2) edge:f32,@location(3) gap:f32,@location(4) light:vec2f}
@vertex fn vs(@location(0) a:vec3f,@location(1) na:vec3f,@location(2) b:vec3f,@location(3) nb:vec3f,@location(4) e:f32,@location(5) visibility:vec4f)->Output{
 let p=mix(a,b,ubo.params.z);
 var coord=ubo.m*vec4f(p,1.);
 coord.z=(coord.z+coord.w)*.5;
 return Output(coord,p,mix(na,nb,ubo.params.z),e,max(0.0,dot(b-a,na)),visibility.xy);
}
`+surface.replace(/(float|vec3) (\w+)\(([^)]*)\)\{/g,(_,materialId,name,args)=>'fn '+name+'('+args.split(',').map(a=>a.split(' ').reverse().join(':')).join(',')+')->'+materialId+'{')
.replace(/(float|vec3) (\w+)=/g,'var $2:$1=').replaceAll('float','f32').replace(/vec([234])/g,'vec$1f')+`
@fragment fn fs(i:Output)->@location(0) vec4f{
 if(i.edge<0.0){
  if(ubo.eye.y< -6.73){discard;}
  let alpha=ground(i.p);
  return vec4f(vec3f(.075,.084,.116)*alpha,alpha);
 }
 return vec4f(shade(i.p,i.n,i.edge,ubo.eye.xyz,ubo.color.xyz,ubo.params,i.coord.xy,i.gap,i.light),1.);
}`
