import {boxes,samplesPerBox} from './studio.js'

// The polished film resolves the softboxes themselves. Generate their
// geometry from the rig that already drives the shadow and diffuse passes.
const number=x=>x.toFixed(5)
const lights=boxes.map(([center,w,h,radiance],i)=>
 ` irradiance+=power[${i}]*visibility[${i}]*${number(radiance)}*boxReflection(p,r,spread,
  vec3(${center.map(number)}),lamps[${i*samplesPerBox}].axis.xyz,${number(w/2)},${number(h/2)});`
).join('\n')

export const coating=`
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
float coatReflection(vec3 p,vec3 r,float spread,vec4 visibility,vec4 power,float ao){
 float irradiance=0.0;
${lights}
 // Approximate indirect light from the white sweep and ceiling using
 // the same room power as the diffuse pass, with darker vertical walls.
 float sweep=1.0-smoothstep(-.72,.015,r.y);
 float ceiling=smoothstep(.18,1.0,r.y);
 float fill=roomFill(power)*(.12+4.6*sweep+4.1*ceiling*ceiling);
 return irradiance+fill*ao;
}`
