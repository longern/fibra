import {samplesPerBox,layers,floorY,floorExtent} from './studio.js'
import {widths,curve,hipY,hipZ} from './pattern.js'
const seamWidths=curve(widths).map(([y,change])=>
 '  panelWidth+='+change.toFixed(7)+'*roundedCut(row - '+y.toFixed(4)+');'
).join('\n')
// Shared studio lighting and fabric functions, compiled for WGSL or GLSL.
const surface = `
float bell(float x){return exp(-x*x);}
// Linear-light shading. The diffuse knit and the reflected softboxes
// respond separately, so a change of dye doesn't repaint the lights.
vec3 toLinear(vec3 c){
 return mix(c/12.92,pow((c+vec3(.055))/1.055,vec3(2.4)),step(vec3(.04045),c));
}
vec3 displayColor(vec3 value){
 vec3 c=max(vec3(0.0),value);
 vec3 excess=max(c-vec3(.68),vec3(0.0));
 c=min(c,vec3(.68))+.32*excess/(excess+vec3(.32));
 return mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-vec3(.055),step(vec3(.0031308),c));
}
// Trowbridge-Reitz distribution and height-correlated Smith masking.
// Evaluate D * G / (4 NoV NoL) directly to keep grazing angles stable.
float ggx(vec3 v,vec3 l,vec3 n,vec3 t,vec3 b,float ax,float ay,float nv,float nl){
 vec3 h=normalize(v+l);
 vec3 proj=vec3(dot(h,t)/ax,dot(h,b)/ay,max(0.0,dot(h,n)));
 float d=dot(proj,proj);
 float distribution=1.0/(3.14159265*ax*ay*d*d);
 vec3 sv=vec3(dot(t,v)*ax,dot(b,v)*ay,nv);
 vec3 sl=vec3(dot(t,l)*ax,dot(b,l)*ay,nl);
 return distribution*.5/max(.0001,nl*length(sv)+nv*length(sl));
}
float roomFill(vec4 power){return dot(power,vec4(.035,.032,.044,.039));}
// Radiance from every emitter is integrated at its actual position. The
// white stage is a shadow catcher, using the same incident irradiance.
vec4 illuminate(vec3 p,vec3 n,vec3 v,vec3 warp,vec3 albedo,vec3 f0,float ax,float ay,float ao,vec4 power,float noise,float quality){
 vec3 along=warp-n*dot(n,warp);
 if(dot(along,along)<.00001){along=cross(n,vec3(.0,.0,1.0));}
 vec3 b=normalize(along);
 vec3 t=cross(b,n);
 float nv=max(.001,dot(n,v));
 // Rotate a small footprint in the tangent plane, so depth filtering
 // follows the cloth surface even on the sides of the fingers.
 float phi=6.2831853*noise;
 vec3 u=.071*(cos(phi)*t+sin(phi)*b);
 vec3 w=cross(n,u);
 float direct=0.0;
 vec3 specular=vec3(0.0);
 for(int i=0;i<${layers};i++){
  vec3 toLight=lamps[i].origin.xyz-p;
  float dist2=dot(toLight,toLight);
  vec3 l=toLight*inversesqrt(dist2);
  float nl=dot(n,l);
  float emission=power[i/${samplesPerBox}]*lamps[i].origin.w;
  if(nl>0.0 && emission>0.0){
   float irradiance=emission*max(0.0,-dot(l,lamps[i].axis.xyz))*nl/dist2;
   // During camera movement use one bilinear comparison per sample.
   float visibility=0.0;
   if(quality<.5){
    visibility=shadow(p,n,nl,i);
   }else{
    visibility=.25*(shadow(p+u,n,nl,i)+shadow(p-u,n,nl,i)
                  +shadow(p+.68*w,n,nl,i)+shadow(p-.68*w,n,nl,i));
   }
   direct+=irradiance*visibility;
   float vh=sqrt(max(.0001,.5+.5*dot(l,v)));
   vec3 fresnel=f0+(vec3(1.0)-f0)*pow(max(0.0,1.0-vh),5.0);
   specular+=fresnel*(irradiance*visibility*ggx(v,l,n,t,b,ax,ay,nv,nl));
  }
 }
 // Uniform diffuse room fill, tied to the power of the lights. Ambient
 // occlusion only affects indirect light, never a visible softbox.
 float room=roomFill(power);
 vec3 diffuse=albedo*(vec3(1.0)-f0)*.91*(direct/3.14159265+room*ao);
 return vec4(displayColor(diffuse+specular),1.0);
}
float roundedCut(float d){
 if(d<-.105){return 0.0;}
 if(d>.105){return d;}
 return (d+.105)*(d+.105)/.42;
}
float stitch(float d,float t){
 return .32*bell(d/.012)+.25*bell((abs(d)-.032)/.008)*smoothstep(-.75,.0,sin(t*166.0));
}
vec3 shade(vec3 p,vec3 patternPos,vec3 normal,float edge,vec3 eye,vec3 color,vec4 params,vec2 pixel,float gap,vec4 power,vec3 footprint,vec3 sleeveCut,vec3 seamTangent){
 vec3 v=normalize(eye-p);
 vec3 n=normalize(normal);
 float x=abs(p.x);
 float y=p.y;
 float z=p.z;
 float noise=fract(52.982*fract(dot(pixel,vec2(.06711056,.00583715))))-.5;
 float grain=noise*.012;
 float materialId=params.x;
 float gloss=params.y;
 float seam=0.0;
 vec3 base=color;
 // Trace the actual collar in material coordinates. Finishing and
 // stitching follow the cut as the cloth slides, even under tension.
 float neckZ=patternPos.z-.395;
 float neckR=max(.01,length(vec2(patternPos.x,neckZ)));
 float neckCos=neckZ/neckR;
 float join=patternPos.y-(6.956-.255*neckCos-.225*neckCos*neckCos);
 float band=abs(join);
 float bodySide=1.0-smoothstep(-.015,.01,join);
 {
  float rise=patternPos.y-${hipY};
  float row=atan(patternPos.z-${hipZ},max(.00001,-rise))+max(0.0,rise);
  float panelWidth=${widths[0][1]};
${seamWidths}
  // Raglan joins land on the neckline. The hood gores are offset
  // along the rim to keep several seam allowances from stacking up.
  float rear=1.0-smoothstep(.19,.45,z);
  float frontWidth=panelWidth;
  float forward=smoothstep(.49,.88,z)*smoothstep(.28,.61,row);
  float rearWidth=1.51-.44*(y-5.17)-.028*(y-5.17)*(y-5.17);
  float back=smoothstep(4.52,5.12,y)*rear;
  float torso=stitch(abs(patternPos.x)-frontWidth,row)*forward+stitch(x-rearWidth,y)*back;
  float hoodAxis=mix(.395,.68,smoothstep(6.98,7.59,patternPos.y));
  float gore=mix(.77,1.0,smoothstep(6.85,7.59,patternPos.y));
  float hoodJoin=abs(abs(patternPos.x)-gore*abs(patternPos.z-hoodAxis))*.7071;
  float hood=stitch(hoodJoin,patternPos.y)*.63*(1.0-smoothstep(9.43,9.58,y));
  seam=bodySide*torso+(1.0-bodySide)*hood;
  // Low-profile twin-needle finish, 3.6 mm between the two rows.
  float arc=atan(abs(patternPos.x),neckZ+.00001)*.70;
  float pick=smoothstep(-.45,.42,cos(arc*190.0));
  float topstitch=bell((band-.018)/.0065);
  seam+=.24*bell(join/.012)+(.09+.19*pick)*topstitch;
  // Shallow seam relief follows the surface tangent. The upper and
  // lower lips of the flat join catch opposite sides of a softbox.
  vec3 across=vec3(0.0,1.0,0.0)-n*n.y;
  float relief=join/.014*bell(join/.014)-.4*sign(join)*(band-.018)/.0065*topstitch;
  float resolved=1.0-smoothstep(.015,.06,footprint.y);
  n=normalize(n-.14*resolved*relief*across);
  float zip=rear*smoothstep(1.75,2.05,y)*(1.0-smoothstep(7.82,7.96,y));
  seam+=zip*(stitch(x-.051,y)+.20*bell(x/.041)*(.7+.3*cos(y*157.0)));
  // The same material line drives the embedded thread in the solver.
  // Keep the flat seam narrow as it runs onto the thumb.
  float threadWidth=mix(.007,.011,smoothstep(1.26,1.85,patternPos.y));
  if(sleeveCut.y<0.0){threadWidth=.0047;}
  float threadDelta=sleeveCut.x/threadWidth;
  float needle=smoothstep(-.52,.42,cos(213.0*sleeveCut.y));
  float fineSeam=1.0-smoothstep(.011,.049,length(footprint));
  float flank=(abs(threadDelta)-1.72)/.57;
  seam+=sleeveCut.z*(.31*bell(threadDelta)+(.072+.18*needle*fineSeam)*bell(flank));
  // Resolve a shallow valley between the stitch rows in the deformed
  // fabric tangent plane. Fade the relief below pixel resolution.
  vec3 gradient=cross(seamTangent,n);
  vec3 transverse=gradient/max(.000000001,length(gradient));
  float groove=threadDelta*bell(threadDelta)-.43*sign(threadDelta)*flank*bell(flank);
  n=normalize(n-.17*sleeveCut.z*fineSeam*groove*transverse);
  seam+=stitch(y+5.74,z+x);
  float toeZ=z-mix(.56,-.33,step(0.0,p.x));
  float toeX=x-mix(2.33,1.34,step(0.0,p.x));
  seam+=stitch(toeZ-1.67+.32*toeX,x+y)*(1.0-smoothstep(-6.29,-6.05,y));

  base*=1.0-.025*topstitch;
  if(materialId>2.5){
   float hole=sin((x+.45*z)*104.0)*sin(y*132.0);
   float meshDetail=1.0-smoothstep(.009,.026,max(footprint.x+.45*footprint.z,footprint.y));
   base*=1.0-mix(.057,.34*smoothstep(.53,.96,hole),meshDetail);
  }
 }
 // The projections of the panel grain define the microfacet axes.
 float sleeve=smoothstep(1.75,2.12,x)*smoothstep(.55,1.65,y);
 float instep=1.0-smoothstep(-6.4,-5.57,y);
 float shin=1.0-smoothstep(-1.0,.6,y);
 float incline=mix(-.095*shin,.105-.31*smoothstep(3.15,4.1,y),sleeve);
 vec3 warp=normalize(vec3(sign(p.x)*incline,1.0-.8*instep,-.35*sleeve-1.35*instep));
 float rough=1.0-gloss;
 float ax=.125+.27*rough*rough;
 float ay=.40+.15*rough;
 float tint=.40*gloss;
 if(materialId>.5 && materialId<1.5){
  ax=.36+.28*rough;
  ay=.42+.29*rough;
  tint=.03*gloss;
 }else if(materialId>1.5 && materialId<2.5){
  ax=.32+.21*rough;
  ay=.09+.18*rough*rough;
  tint=.23*gloss;
 }else if(materialId>2.5){
  ax=.25+.21*rough;
  ay=.37+.13*rough;
  tint=.065*gloss;
 }
 // Narrow, concentric knit loops become subpixel in the full-body view.
 // Filter the two periods separately to keep the glints stable in motion.
 float wale=(x+.43*z-y*incline)*910.0;
 float course=(y+.18*z)*1160.0;
 float fine=1.0-smoothstep(.0011,.0036,footprint.x+.43*footprint.z+abs(incline)*footprint.y);
 float crossFine=1.0-smoothstep(.001,.0029,footprint.y+.18*footprint.z);
 float fibre=sin(wale+.83*sin(course)*crossFine)*fine;
 float stitches=cos(course+.55*cos(wale)*fine)*crossFine;
 float yarnVariation=sin(143.0*x+16.0*y+z*38.0)*sin(213.0*x-14.0*y+z*63.0);
 float thread=.078*fibre+.045*stitches+.044*yarnVariation*(1.0-smoothstep(.004,.017,footprint.x+footprint.z));
 vec3 dye=toLinear(base)*(1.0-.57*seam);
 // Effective yarn reflectance: the dielectric surface and a fraction of
 // coloured fibre scattering share the directional lobe.
 vec3 f0=vec3(.049)+dye*tint;
 float slope=1.0+.49*seam-thread;
 if(params.w>.5){
  float value=clamp(gap/.10,0.0,1.0);
  vec3 heat=mix(vec3(.07,.16,.34),vec3(.04,.83,.84),min(1.0,value*2.0));
  heat=mix(heat,vec3(1.0,.74,.15),max(0.0,value*2.0-1.0));
  return heat*(.64+.36*max(0.0,dot(n,v)));
 }
 vec4 lit=illuminate(p,n,v,warp,dye,f0,ax*slope,ay*slope,edge,power,noise,params.z);
 return lit.rgb+vec3(grain);
}
vec4 floorShadow(vec3 p,vec4 power){
 vec4 blocked=groundSample(p,.25);
 vec4 total=groundSample(p,.75);
 float fraction=dot(blocked*blocked,power)/(dot(total*total,power)+3.14159265*roomFill(power));
 float fade=1.0-smoothstep(6.0,${floorExtent}.0,length(p.xz));
 float alpha=(1.0-sqrt(1.0-clamp(fraction,0.0,1.0)))*fade;
 return vec4(vec3(0.0),alpha);
}`
const glHeader=`#version 300 es
precision highp float;
precision highp int;
struct Lamp {mat4 vp;vec4 origin;vec4 axis;};
layout(std140) uniform Studio {Lamp lamps[${layers}];};
uniform mat4 m;
uniform vec4 eye,color,params,power;
`
export const caster=glHeader+`
layout(location=2) in vec3 b;
uniform int layer;
void main(){gl_Position=lamps[layer].vp*vec4(b,1.0);}
`
export const vertex=glHeader+`
layout(location=0) in vec3 a;
layout(location=1) in vec3 na;
layout(location=2) in vec3 b;
layout(location=3) in vec3 nb;
layout(location=4) in float e;
layout(location=5) in vec3 thread;
out vec3 p,n,rest,cut;
out float edge,gap;
void main(){p=b;rest=a;n=nb;cut=thread;edge=e;gap=max(0.0,dot(b-a,na));gl_Position=m*vec4(p,1.);}
`
export const fragment=glHeader+`
in vec3 p,n,rest,cut;
in float edge,gap;
out vec4 frag;
uniform highp sampler2DArrayShadow depths;
uniform sampler2D floorMap;
vec4 groundSample(vec3 p,float row){
 return 2.0*textureLod(floorMap,p.xz/vec2(${floorExtent*2}.0,${floorExtent*4}.0)+vec2(.5,row),0.0);
}
float shadow(vec3 p,vec3 n,float nl,int i){
 vec4 h=lamps[i].vp*vec4(p+n*(.011+.026*(1.0-nl)),1.);
 vec3 q=h.xyz/h.w*.5+.5;
 if(any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.)))||h.w<=0.)return 1.;
 return texture(depths,vec4(q.xy,float(i),min(1.,q.z-.00027)));
}
`+surface+`
void main(){
 vec3 footprint=fwidth(p);
 vec3 seamTangent=dFdx(cut.x)*dFdy(p)-dFdy(cut.x)*dFdx(p);
 if(edge<0.0){
  if(eye.y<${floorY})discard;
  frag=floorShadow(p,power);return;
 }
 frag=vec4(shade(p,rest,n,edge,eye.xyz,color.xyz,params,gl_FragCoord.xy,gap,power,footprint,cut,seamTangent),1.);}
`
export const wgsl=`
struct Uniforms {m:mat4x4f,eye:vec4f,color:vec4f,params:vec4f,power:vec4f}
struct Lamp {vp:mat4x4f,origin:vec4f,axis:vec4f}
@group(0) @binding(0) var<uniform> ubo:Uniforms;
@group(0) @binding(1) var<uniform> lamps:array<Lamp,${layers}>;
@group(0) @binding(2) var depths:texture_depth_2d_array;
@group(0) @binding(3) var compareDepth:sampler_comparison;
@group(0) @binding(4) var floorMap:texture_2d<f32>;
@group(0) @binding(5) var linearSampler:sampler;
fn groundSample(p:vec3f,row:f32)->vec4f{
 return 2.0*textureSampleLevel(floorMap,linearSampler,p.xz/vec2f(${floorExtent*2}.0,${floorExtent*4}.0)+vec2f(.5,row),0.);
}
fn shadow(p:vec3f,n:vec3f,nl:f32,i:i32)->f32{
 let h=lamps[i].vp*vec4f(p+n*(.011+.026*(1.0-nl)),1.);
 let q=h.xyz/h.w*vec3f(.5,-.5,.5)+vec3f(.5);
 if(any(q.xy<vec2f(0.))||any(q.xy>vec2f(1.))||h.w<=0.){return 1.;}
 return textureSampleCompareLevel(depths,compareDepth,q.xy,i,min(1.,q.z-.00027));
}
fn clip(p:vec4f)->vec4f{return vec4f(p.xy,(p.z+p.w)*.5,p.w);}
@vertex fn caster(@location(2) b:vec3f,@builtin(instance_index) i:u32)->@builtin(position) vec4f{
 return clip(lamps[i].vp*vec4f(b,1.));
}
struct Output {@builtin(position) coord:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,@location(2) edge:f32,@location(3) gap:f32,@location(4) rest:vec3f,@location(5) cut:vec3f}
@vertex fn vs(@location(0) a:vec3f,@location(1) na:vec3f,@location(2) b:vec3f,@location(3) nb:vec3f,@location(4) e:f32,@location(5) thread:vec3f)->Output{
 return Output(clip(ubo.m*vec4f(b,1.)),b,nb,e,max(0.0,dot(b-a,na)),a,thread);
}
`+surface.replace(/(float|vec3|vec4) (\w+)\(([^)]*)\)\{/g,(_,type,name,args)=>'fn '+name+'('+args.split(',').map(a=>a.split(' ').reverse().join(':')).join(',')+')->'+type+'{')
.replace(/(int|float|vec3|vec4) (\w+)=/g,'var $2:$1=').replaceAll(':int=',':i32=').replaceAll('atan(', 'atan2(').replaceAll('float','f32').replaceAll('inversesqrt','inverseSqrt').replace(/vec([234])/g,'vec$1f')+`
@fragment fn fs(i:Output)->@location(0) vec4f{
 let footprint=fwidth(i.p);
 let seamTangent=dpdy(i.cut.x)*dpdx(i.p)-dpdx(i.cut.x)*dpdy(i.p);
 if(i.edge<0.0){
  if(ubo.eye.y<${floorY}){discard;}
  return floorShadow(i.p,ubo.power);
 }
 return vec4f(shade(i.p,i.rest,i.n,i.edge,ubo.eye.xyz,ubo.color.xyz,ubo.params,i.coord.xy,i.gap,ubo.power,footprint,i.cut,seamTangent),1.);
}`
