import {boxes,samplesPerBox,floorY} from './studio.js'
import {faceSize} from './probe.js'
import {lower,dimensions,pitch,units,zero} from './proximity.js'

// The polished film resolves the softboxes themselves. Generate their
// geometry from the rig that already drives the shadow and diffuse passes.
const number=x=>x.toFixed(5)
const lights=boxes.map(([center,w,h,radiance],i)=>
 ` irradiance+=power[${i}]*visibility[${i}]*${number(radiance)}*boxReflection(p,r,spread,
  vec3(${center.map(number)}),lamps[${i*samplesPerBox}].axis.xyz,${number(w/2)},${number(h/2)});`
).join('\n')

export const coating=`
// Short, bounded cone trace for limbs between the film and the studio.
// Widen the cone with distance, then fade out at the end of the local
// trace to avoid a hard transition from nearby reflections to the probe.
vec4 nearbySurface(vec3 p,vec3 n,vec3 r,float spread){
 vec3 start=p+.085*n-vec3(${lower.map(number)});
 vec3 extent=vec3(${dimensions.map(x=>number(x*pitch))});
 float t=.12;
 vec4 hit=vec4(0.0);
 for(int i=0;i<16;i++){
  vec3 pos=start+r*t;
  vec3 bounds=abs(2.0*pos/extent-vec3(1.0));
  if(max(bounds.x,max(bounds.y,bounds.z))>=1.0){break;}
  float d=(255.0*rangeSample(pos/extent)-${number(zero)})/${number(units)};
  float cone=.053+min(.21,t*(spread+.035));
  float coverage=(1.0-smoothstep(-.68*cone,cone,d))*smoothstep(.12,.36,t);
  coverage*=1.0-smoothstep(3.0,5.0,t);
  if(coverage>hit.w){hit=vec4(pos/extent,coverage);}
  t+=max(.074,.92*d);
  if(hit.w>.995 || t>5.0){break;}
 }
 return hit;
}
// Integrate the marginal GGX slope distribution over each interval.
// A separable approximation keeps a thin reflection continuous in motion.
float interval(float x,float radius,float spread){
 float a=x-radius;
 float b=x+radius;
 float s=spread*spread;
 return .5*(b*inversesqrt(b*b+s)-a*inversesqrt(a*a+s));
}
float boxReflection(vec3 p,vec3 r,float spread,vec3 center,vec3 axis,float hw,float hh){
 float incidence=-dot(r,axis);
 if(incidence<=.015){return 0.0;}
 float travel=dot(p-center,axis)/incidence;
 vec3 q=p+travel*r-center;
 vec3 horizontal=normalize(cross(axis,vec3(0.0,1.0,0.0)));
 vec3 vertical=cross(horizontal,axis);
 float x=dot(q,horizontal);
 float y=dot(q,vertical);
 float d=travel*spread;
 float sx=d*length(vec2(1.0,dot(horizontal,r)/incidence));
 float sy=d*length(vec2(1.0,dot(vertical,r)/incidence));
 // Concentrate the lamp behind the diffuser, with the firmer edge
 // across the short axis. Each profile integrates to the panel area.
 float wide=interval(x,hw,sx+.24*hw)*interval(y,hh,sy+.18*hh);
 if(hw>hh){
  float grad=interval(x,.62*hw,sx+.15*hw)*interval(y,.41*hh,sy+.16*hh);
  float core=interval(x,.42*hw,sx+.08*hw)*interval(y,.105*hh,sy);
  return .19*wide+.34*grad/(.62*.41)+.47*core/(.42*.105);
 }
 float strip=interval(x,.31*hw,sx)*interval(y,.90*hh,sy+.056*hh);
 return .31*wide+.69*strip/(.31*.90);
}
// Project the reflected ray onto a finite studio before sampling the
// photographic probe. A ray from a glove meets a different patch of
// the sweep than a parallel ray from the hood. Coordinates are in dm.
vec3 studioRay(vec3 p,vec3 r){
 vec3 center=vec3(0.0,11.0,.4);
 vec3 extent=vec3(27.0,${11-floorY},31.0);
 vec3 distanceToWall=(extent-sign(r)*(p-center))/max(abs(r),vec3(.00001));
 float t=min(distanceToWall.x,min(distanceToWall.y,distanceToWall.z));
 return normalize(p+t*r-vec3(0.0,6.5,.4));
}
vec3 probeRadiance(vec3 dir,float lod){
 vec3 encoded=studioSample(dir,lod);
 vec3 squared=encoded*encoded;
 return 64.0*squared*squared;
}
// Estimate the reflection on the second patch of rubber. The distance
// field is coarser than the render mesh, so use a broader specular lobe.
vec3 secondBounce(vec3 uv,vec3 r,vec3 dye,float room,vec3 weights){
 vec3 stepSize=vec3(1.0)/vec3(${dimensions.map(number)});
 vec3 dx=vec3(stepSize.x,0.0,0.0);
 vec3 dy=vec3(0.0,stepSize.y,0.0);
 vec3 dz=vec3(0.0,0.0,stepSize.z);
 vec3 grad=vec3(rangeSample(uv+dx)-rangeSample(uv-dx),
                rangeSample(uv+dy)-rangeSample(uv-dy),
                rangeSample(uv+dz)-rangeSample(uv-dz));
 vec3 normal=grad/max(.0001,length(grad));
 vec3 ray=reflect(r,normal);
 // A 1 cm field cannot resolve a second sharp image of a softbox.
 // Filter its footprint independently and bound unresolved hot spots.
 vec3 light=probeRadiance(ray,5.5);
 float fill=2.9*room;
 vec3 incident=vec3(fill)+5.7*room*light/(vec3(.75)+light);
 // At 1 cm resolution the cone cannot resolve grazing normals.
 // Use the cosine-weighted mean of the same BRDF for this hit.
 vec3 outgoing=latexMean();
 return latexDiffuse(weights,outgoing,dye,0.0,fill)
       +latexSpecular(weights,outgoing,incident,incident);
}
vec3 coatReflection(vec3 p,vec3 r,float spread,vec4 visibility,vec4 power,float ao){
 float irradiance=0.0;
${lights}
 vec3 dir=studioRay(p,r);
 float lod=log2(max(1.0,${faceSize}.0*spread));
 vec3 hdr=probeRadiance(dir,lod);
 // Match the two photographed octaboxes to their sides of the rig.
 // The lower radiance of walls and flags follows indirect room power.
 vec3 ambient=min(hdr,vec3(1.55));
 float key=mix(power.x*visibility.x,power.y*visibility.y,smoothstep(-.4,.4,dir.x));
 vec3 reflected=ambient*(roomFill(power)*5.7*ao)+(hdr-ambient)*(.83*key);
 return reflected+vec3(.38*irradiance);
}`
