import {alpha,numerator,denominator,mean} from './latex-fit.js'

// RGB is reserved for the pigment. Here each vector component encodes
// one *neutral* GGX lobe (oil, satin, rough), in order of increasing alpha.
const literal=x=>Number.isInteger(x)?x+'.0':String(x)
const vec=row=>'vec3('+row.map(literal).join(',')+')'
const polynomial=rows=>rows.map(vec).reduceRight((p,c)=>'('+p+'*mu+'+c+')')
const [oil,satin,rough]=alpha

export const latex=`
// Directional-hemispherical reflectance of the oil/air dielectric.
// The same E applies to incoming and outgoing rays by reciprocity.
vec3 latexEnergy(float mu){
 return ${polynomial(numerator)}/${polynomial(denominator)};
}
vec3 latexMean(){
 return ${vec(mean)};
}
float latexWidth(float polish){
 return mix(${rough},${oil},polish);
}
vec3 latexPigment(vec3 base,float seam){
 return pow(toLinear(base),vec3(1.32))*(1.0-.085*seam);
}
vec3 latexWeights(float width){
 float fine=1.0-clamp((width-${oil})/${satin-oil},0.0,1.0);
 float coarse=clamp((width-${satin})/${rough-satin},0.0,1.0);
 return vec3(fine,1.0-fine-coarse,coarse);
}
float latexEntry(vec3 weights,float mu){
 return 1.0-dot(weights,latexEnergy(clamp(mu,0.0,1.0)));
}
// Reciprocal diffuse BRDF: rho * T(i) * T(o) / (pi * mean(T)).
// incoming already includes T(i). For uniform room radiance its cosine
// integral is exactly pi * mean(T), so those factors cancel.
vec3 latexDiffuse(vec3 weights,vec3 outgoing,vec3 pigment,float incoming,float room){
 float average=1.0-dot(weights,latexMean());
 float escape=1.0-dot(weights,outgoing);
 return pigment*escape*(incoming/(3.14159265*average)+room);
}
// Each prefiltered radiance is a normalized average, not another
// source of reflected energy. Only two adjacent lobes can be active.
vec3 latexSpecular(vec3 weights,vec3 outgoing,vec3 middle,vec3 outer){
 vec3 share=weights*outgoing;
 return share.y*middle+(share.x+share.z)*outer;
}
`
