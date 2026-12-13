import {cell,origin,scale,textureWidth,margin,pitch} from './pores.js'
import {samplesPerBox,layers,floorY,floorExtent} from './studio.js'
import {widths,curve,hipY,hipZ} from './pattern.js'
import {coating} from './coating.js'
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
${coating}
// Differentiate band-limited value noise in the sheet's own coordinates.
// The gradient changes the reflected direction, not the dye. Each corner
// is shared by adjacent cells so there is no repeating wave or seam.
vec4 rubberRelief(vec3 p){
 vec3 cellPos=floor(p);
 vec3 f=fract(p);
 vec3 u=f*f*(vec3(3.0)-2.0*f);
 vec3 du=6.0*f*(vec3(1.0)-f);
 vec4 x=cellPos.x+vec4(0.0,1.0,0.0,1.0);
 vec4 y=cellPos.y+vec4(0.0,0.0,1.0,1.0);
 vec4 k=fract(x*.1031+y*.11369+vec4(cellPos.z*.13787));
 vec4 j=fract(k+vec4(.13787));
 vec4 a=fract((k+vec4(17.0))*k*(k+vec4(33.33)));
 vec4 b=fract((j+vec4(17.0))*j*(j+vec4(33.33)));
 vec4 v=mix(a,b,u.z);
 vec4 q=mix(vec4(a.x,a.z,b.x,b.z),vec4(a.y,a.w,b.y,b.w),u.x);
 float dx=mix(v.y-v.x,v.w-v.z,u.y);
 float dy=mix(q.y-q.x,q.w-q.z,u.z);
 float lo=mix(q.x,q.y,u.y);
 float hi=mix(q.z,q.w,u.y);
 return vec4(du*vec3(dx,dy,hi-lo),mix(lo,hi,u.z)-.5);
}
// Radiance from every emitter is integrated at its actual position. The
// white stage is a shadow catcher, using the same incident irradiance.
vec4 illuminate(vec3 p,vec3 n,vec3 v,vec3 warp,vec3 albedo,vec3 f0,float ax,float ay,float ao,vec4 power,float noise,float quality,vec3 bodyPos,vec3 bodyNormal,float aperture,float gap,vec4 opening,float polish,float normalSpread){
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
 // The incoming ray must pass the near lip too. Integrate visibility
 // from the backing point through the same opening used by the eye.
 float backingLight=0.0;
 float yarnDepth=.006+min(.012,gap);
 vec3 specular=vec3(0.0);
 float directional=0.0;
 vec3 reflected=reflect(-v,n);
 vec4 visible=vec4(0.0);
 vec4 weights=vec4(0.0);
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
   if(polish>=0.0){
    // Reuse visibility near the reflected ray on each light panel.
    float distance2=.035+max(0.0,1.0-dot(l,reflected));
    float weight=nl/(distance2*distance2);
    visible[i/${samplesPerBox}]+=weight*visibility;
    weights[i/${samplesPerBox}]+=weight;
   }
   if(aperture>0.0){
    vec3 ray=lamps[i].origin.xyz-bodyPos;
    float d2=dot(ray,ray);
    vec3 dir=ray*inversesqrt(d2);
    float incident=emission*max(0.0,-dot(dir,lamps[i].axis.xyz))*max(0.0,dot(bodyNormal,dir))/d2;
    float cosIn=max(.08,dot(bodyNormal,dir));
    vec3 hit=opening.xyz+yarnDepth*(dir/cosIn-bodyNormal);
    float clear=1.0-smoothstep(.011,.026,length(hit));
    float through=mix(.26,.13+.34*clear,opening.w);
    backingLight+=incident*visibility*through;
   }
   float vh=sqrt(max(.0001,.5+.5*dot(l,v)));
   vec3 fresnel=f0+(vec3(1.0)-f0)*pow(max(0.0,1.0-vh),5.0);
   float response=irradiance*visibility*ggx(v,l,n,t,b,ax,ay,nv,nl);
   specular+=fresnel*response;
   if(polish>=0.0){directional+=response;}
  }
 }
 // Uniform diffuse room fill, tied to the power of the lights. Ambient
 // occlusion only affects indirect light, never a visible softbox.
 float room=roomFill(power);
 vec3 diffuse=albedo*(vec3(1.0)-f0)*.91*(direct/3.14159265+room*ao);
 vec3 radiance=diffuse+specular;
 if(polish>=0.0){
  // Oil/air IOR ~1.45. Pigment affects the body, not the white reflection.
  // Split the reflected energy between a smooth film and broader rubber.
  float smoothness=polish*polish;
  float spread=.021+.28*(1.0-polish)*(1.0-polish);
  spread=length(vec2(spread,.63*normalSpread));
  vec4 transmission=visible/max(weights,vec4(.0001));
  vec3 film=coatReflection(p,reflected,spread,transmission,power,ao);
  // The pigmented substrate returns a less focused image of the same
  // incident field. Its angular variance adds to the oil film variance.
  vec3 substrate=coatReflection(p,reflected,length(vec2(spread,.086)),transmission,power,ao);
  vec4 hit=nearbySurface(p,n,reflected,spread);
  if(hit.w>.001){
   vec3 bounce=secondBounce(hit.xyz,reflected,albedo,room);
   film=mix(film,bounce,.94*hit.w);
   substrate=mix(substrate,bounce,.94*hit.w);
  }
  float fresnel=f0.x+(1.0-f0.x)*pow(clamp(1.0-nv,0.0,1.0),5.0);
  // Under the clear film the pigment scatters some light directionally.
  // Divide the original diffuse budget between the two paths. Preserve
  // the RGB absorption of the sheet and leave the oil highlights neutral.
  float share=.18+.78*smoothness;
  float peak=max(albedo.x,max(albedo.y,albedo.z));
  // Little return survives in absorbing sheets. In high-albedo sheets
  // multiple scattering washes out directionality. Use scalar weights
  // so the underlying pigment retains its original channel ratios.
  float absorption=1.0-dot(albedo,vec3(1.0/3.0));
  float single=(1.0-exp(-8.0*peak))*absorption;
  float bodyWeight=(.23+.34*polish)*single;
  vec3 body=mix(diffuse,albedo*directional,bodyWeight);
  body=mix(body,albedo*substrate,.14*single*smoothness);
  body=mix(body,substrate,(.012+.049*single)*smoothness);
  radiance=body*(1.0-fresnel)+mix(specular,fresnel*film,share);
 }
 if(aperture>0.0){
  // Matte skin-toned mannequin under the knit. Light is attenuated
  // by the surrounding yarn and the distance from the backing.
  vec3 skin=toLinear(vec3(.845,.666,.548));
  float transmission=.72+.28*exp(-gap*25.0);
  vec3 backing=skin*(transmission*backingLight/3.14159265+.33*room*ao);
  radiance=mix(radiance,backing,aperture);
 }
 return vec4(displayColor(radiance),1.0);
}
float roundedCut(float d){
 if(d<-.105){return 0.0;}
 if(d>.105){return d;}
 return (d+.105)*(d+.105)/.42;
}
float stitch(float d,float t){
 return .32*bell(d/.012)+.25*bell((abs(d)-.032)/.008)*smoothstep(-.75,.0,sin(t*166.0));
}
// The dual of the surface lattice is a network of three-way junctions.
// Look up the three adjacent cells without choosing a projection plane.
mat3 cellsAt(vec3 p,vec3 bodyNormal){
 vec3 cellPos=floor((p+vec3(${origin.join(',')}))*${scale}.0);
 int address=int(cellPos.x+${cell[0]}.0*(cellPos.y+${cell[1]}.0*cellPos.z));
 vec4 range=poreSample(address);
 int first=int(range.x+${textureWidth}.0*range.y);
 vec3 a=vec3(${margin},0.0,0.0);
 vec3 b=-a;
 vec3 c=vec3(0.0,${margin},0.0);
 float da=dot(a,a);
 float db=da;
 float dc=da;
 for(int j=0;j<int(range.z);j++){
  vec4 data=poreSample(first+j);
  vec3 d=p-(data.xyz/3500.0-vec3(3.5,7.0,1.0));
  float r=dot(d,d);
  if(r<dc){
   // Octahedral normals separate opposite sides of the finger webs.
   float hi=floor(data.w/256.0);
   vec2 uv=vec2(data.w-256.0*hi,hi)/127.5-vec2(1.0);
   vec3 axis=vec3(uv,1.0-abs(uv.x)-abs(uv.y));
   axis=vec3(uv-sign(uv)*max(0.0,-axis.z),axis.z);
   if(dot(axis,bodyNormal)>.14){
    if(r<da){
     c=b;dc=db;b=a;db=da;a=d;da=r;
    }else if(r<db){
     c=b;dc=db;b=d;db=r;
    }else{
     c=d;dc=r;
    }
   }
  }
 }
 return mat3(a,b,c);
}
vec3 shade(vec3 p,vec3 patternPos,vec3 normal,float edge,vec3 eye,vec3 color,vec4 params,vec2 pixel,float gap,vec4 power,vec3 footprint,vec3 sleeveCut,vec3 seamTangent,vec3 bodyNormal,float pixelSize,float normalSpread){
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
 float aperture=0.0;
 vec3 yarnAxis=vec3(0.0);
 float yarnWeight=0.0;
 vec4 opening=vec4(0.0);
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
  float hoodAxis=mix(.395,.68,smoothstep(6.98,7.59,patternPos.y));
  float gore=mix(.77,1.0,smoothstep(6.85,7.59,patternPos.y));
  float hoodJoin=abs(abs(patternPos.x)-gore*abs(patternPos.z-hoodAxis))*.7071;
  vec3 across=vec3(0.0,1.0,0.0)-n*n.y;
  float resolved=1.0-smoothstep(.015,.06,footprint.y);
  float zip=rear*smoothstep(1.75,2.05,y)*(1.0-smoothstep(7.82,7.96,y));
  float fineSeam=1.0-smoothstep(.011,.049,length(footprint));
  vec3 gradient=cross(seamTangent,n);
  vec3 transverse=gradient/max(.000000001,length(gradient));
  float toeZ=z-mix(.56,-.33,step(0.0,p.x));
  float toeX=x-mix(2.33,1.34,step(0.0,p.x));
  if(materialId>3.5){
   // Overlapped, glued sheet joins follow the original panel boundaries.
   float width=.024;
   float frontBond=bell((abs(patternPos.x)-frontWidth)/width)*forward;
   float backBond=bell((x-rearWidth)/width)*back;
   seam=mix(bell(hoodJoin/width),frontBond+backBond,bodySide);
   seam+=bell(join/width)+sleeveCut.z*bell(sleeveCut.x/.016)+zip*bell(x/.063);
   seam+=bell((y+5.74)/width)+bell((toeZ-1.67+.32*toeX)/.016)*(1.0-smoothstep(-6.29,-6.05,y));
   float lip=join/width*bell(join/width);
   float cuff=sleeveCut.x/.016*sleeveCut.z*bell(sleeveCut.x/.016);
   n=normalize(normal+.12*resolved*lip*across+.10*fineSeam*cuff*transverse);
  }else{
   float torso=stitch(abs(patternPos.x)-frontWidth,row)*forward+stitch(x-rearWidth,y)*back;
   float hood=stitch(hoodJoin,patternPos.y)*.63*(1.0-smoothstep(9.43,9.58,y));
   seam=bodySide*torso+(1.0-bodySide)*hood;
   // Low-profile twin-needle finish, 3.6 mm between the two rows.
   float arc=atan(abs(patternPos.x),neckZ+.00001)*.70;
   float pick=smoothstep(-.45,.42,cos(arc*190.0));
   float topstitch=bell((band-.018)/.0065);
   seam+=.24*bell(join/.012)+(.09+.19*pick)*topstitch;
   // Shallow seam relief follows the surface tangent. The upper and
   // lower lips of the flat join catch opposite sides of a softbox.
   float relief=join/.014*bell(join/.014)-.4*sign(join)*(band-.018)/.0065*topstitch;
   n=normalize(n-.14*resolved*relief*across);
   seam+=zip*(stitch(x-.051,y)+.20*bell(x/.041)*(.7+.3*cos(y*157.0)));
   // The same material line drives the embedded thread in the solver.
   // Keep the flat seam narrow as it runs onto the thumb.
   float threadWidth=mix(.007,.011,smoothstep(1.26,1.85,patternPos.y));
   if(sleeveCut.y<0.0){threadWidth=.0047;}
   float threadDelta=sleeveCut.x/threadWidth;
   float needle=smoothstep(-.52,.42,cos(213.0*sleeveCut.y));
   float flank=(abs(threadDelta)-1.72)/.57;
   seam+=sleeveCut.z*(.31*bell(threadDelta)+(.072+.18*needle*fineSeam)*bell(flank));
   // Resolve a shallow valley between the stitch rows in the deformed
   // fabric tangent plane. Fade the relief below pixel resolution.
   float groove=threadDelta*bell(threadDelta)-.43*sign(threadDelta)*flank*bell(flank);
   n=normalize(n-.17*sleeveCut.z*fineSeam*groove*transverse);
   seam+=stitch(y+5.74,z+x);
   seam+=stitch(toeZ-1.67+.32*toeX,x+y)*(1.0-smoothstep(-6.29,-6.05,y));

   base*=1.0-.025*topstitch;
  }
  if(materialId>2.5 && materialId<3.5){
   float detail=1.0-smoothstep(.010,.026,pixelSize);
   float strands=1.0-smoothstep(.005,.014,pixelSize);
   float cosine=max(.08,dot(bodyNormal,v));
   vec3 slopeToEye=v/cosine-bodyNormal;
   float angleCover=max(0.0,1.0-.20*length(slopeToEye));
   float seamCover=1.0-smoothstep(.035,.26,seam);
   float average=.425*angleCover;
   aperture=average;
   if(detail>0.0){
    mat3 cells=cellsAt(patternPos,bodyNormal);
    vec3 a=cells[0];
    vec3 b=cells[1];
    vec3 c=cells[2];
    vec3 mid=.5*(a+b);
    vec3 acrossWeb=normalize(a-b);
    vec3 courseDir=cross(bodyNormal,acrossWeb);
    vec3 alongWeb=courseDir/max(.00001,length(courseDir));
    float spacing=clamp(length(a-b)/${pitch},.83,1.30);
    float across=dot(mid,acrossWeb)/spacing;
    float along=dot(mid,alongWeb);
    float junction=1.0-smoothstep(.002,.019,length(c)-length(a));
    // Two yarn bundles twist around the edge between adjacent cells.
    // Reversing the edge exchanges the two yarns and preserves height.
    float theta=along*168.0;
    float offset=.0055*cos(theta);
    float tangentSlope=-.924*sin(theta);
    float height=.0049*sin(theta);
    float stretch=inversesqrt(1.0+tangentSlope*tangentSlope);
    float yarnRadius=.00595+.0025*junction;
    float d1=(across-offset)*stretch/yarnRadius;
    float d2=(across+offset)*stretch/yarnRadius;
    float z1=height+yarnRadius*sqrt(max(0.0,1.0-d1*d1));
    float z2=-height+yarnRadius*sqrt(max(0.0,1.0-d2*d2));
    float filterWidth=max(.00032,.64*pixelSize);
    float mask1=1.0-smoothstep(-filterWidth,filterWidth,(abs(d1)-1.0)*yarnRadius);
    float mask2=1.0-smoothstep(-filterWidth,filterWidth,(abs(d2)-1.0)*yarnRadius);
    float top=smoothstep(-filterWidth,filterWidth,z1-z2);
    float amount=max(mask1,mask2);
    float firstWeight=mix(1.0-mask2,1.0,top)*mask1;
    float secondWeight=(1.0-mask1*top)*mask2;
    float side=(firstWeight-secondWeight)/max(.0001,firstWeight+secondWeight);
    float u=clamp(mix(d2,d1,.5+.5*side),-.96,.96);
    // Follow the rounded cross section of the uppermost yarn. Its
    // specular axis follows the tangent through the crossing.
    float tilt=side*tangentSlope;
    vec3 acrossYarn=normalize(acrossWeb-tilt*alongWeb);
    vec3 alongYarn=alongWeb+tilt*acrossWeb;
    float fine=1.0-smoothstep(.0013,.0045,pixelSize);
    float phase=7.4*u+1.8*theta;
    float ply=(sin(phase)+.41*sin(3.0*phase))*fine;
    float rib=.58*u+.18*ply;
    float rise=side*.82*cos(theta);
    vec3 yarnNormal=acrossYarn*rib-.27*rise*alongYarn;
    float relief=amount*strands*seamCover*(1.0-.48*junction);
    n=normalize(n+relief*yarnNormal);
    yarnAxis=alongYarn;
    yarnWeight=relief;
    float crossing=height*side/.0049;
    float twist=.17*crossing+.08*ply-.23*u*u+.07*junction-.075*fine*cos(phase);
    base*=1.0+relief*twist;
    // The skin is visible only between the yarns. At oblique angles
    // the lower strand hides part of the backing under the upper one.
    float slope=abs(dot(slopeToEye,acrossWeb));
    float wall=.0055*slope;
    float openPair=1.0-amount;
    float envelope=smoothstep(-filterWidth,filterWidth,abs(across)-.0115-.002*junction);
    float openSpace=mix(envelope,openPair,strands);
    float clear=smoothstep(-filterWidth,filterWidth,abs(across)-.0098-wall);
    float hole=min(openSpace,clear);
    base*=1.0-.38*detail*(openSpace-hole);
    aperture=mix(average,hole,detail);
    opening=vec4(a-(.006+min(.012,gap))*slopeToEye,detail);
   }
   aperture*=seamCover*smoothstep(.02,.23,cosine);
  }
 }
 // The projections of the panel grain define the microfacet axes.
 float sleeve=smoothstep(1.75,2.12,x)*smoothstep(.55,1.65,y);
 float instep=1.0-smoothstep(-6.4,-5.57,y);
 float shin=1.0-smoothstep(-1.0,.6,y);
 float incline=mix(-.095*shin,.105-.31*smoothstep(3.15,4.1,y),sleeve);
 vec3 warp=normalize(vec3(sign(p.x)*incline,1.0-.8*instep,-.35*sleeve-1.35*instep));
 if(yarnWeight>0.0){
  warp=mix(warp,yarnAxis*sign(dot(yarnAxis,warp)+.00001),yarnWeight);
 }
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
 }else if(materialId>2.5 && materialId<3.5){
  ax=.25+.21*rough;
  ay=.37+.13*rough;
  tint=.065*gloss;
 }
 float thread=0.0;
 if(materialId<2.5){
  // Narrow, concentric knit loops become subpixel in the full-body view.
  // Filter the two periods separately to keep the glints stable in motion.
  float wale=(x+.43*z-y*incline)*910.0;
  float course=(y+.18*z)*1160.0;
  float fine=1.0-smoothstep(.0011,.0036,footprint.x+.43*footprint.z+abs(incline)*footprint.y);
  float crossFine=1.0-smoothstep(.001,.0029,footprint.y+.18*footprint.z);
  float fibre=sin(wale+.83*sin(course)*crossFine)*fine;
  float stitches=cos(course+.55*cos(wale)*fine)*crossFine;
  float yarnVariation=sin(143.0*x+16.0*y+z*38.0)*sin(213.0*x-14.0*y+z*63.0);
  thread=.078*fibre+.045*stitches+.044*yarnVariation*(1.0-smoothstep(.004,.017,footprint.x+footprint.z));
 }
 vec3 dye=toLinear(base)*(1.0-.57*seam);
 // Effective yarn reflectance: the dielectric surface and a fraction of
 // coloured fibre scattering share the directional lobe.
 vec3 f0=vec3(.049)+dye*tint;
 float slope=1.0+.49*seam-thread;
 float polish=-1.0;
 if(materialId>3.5){
  // Slightly uneven film and fine surface texture, fixed to the
  // material even during orbit. Filter the two scales independently.
  float macroWeight=1.0-smoothstep(.029,.093,pixelSize);
  float microWeight=1.0-smoothstep(.005,.020,pixelSize);
  vec4 sheet=vec4(0.0);
  vec4 fineSkin=vec4(0.0);
  if(macroWeight>0.0){sheet=macroWeight*rubberRelief(patternPos*10.0);}
  if(microWeight>0.0){fineSkin=microWeight*rubberRelief(patternPos*47.0);}
  vec3 bump=.008*sheet.xyz+.016*fineSkin.xyz;
  n=normalize(n+bump-n*dot(bump,n));
  polish=clamp(gloss*(1.0+.065*sheet.w+.10*fineSkin.w),0.0,1.0);
  ax=.222+.22*rough;
  ay=ax;
  f0=vec3(.034);
  dye=pow(toLinear(base),vec3(1.32))*(1.0-.085*seam);
  slope=1.0+.18*seam;
  grain=noise*.0038;
 }
 if(params.w>.5){
  float value=clamp(gap/.10,0.0,1.0);
  vec3 heat=mix(vec3(.07,.16,.34),vec3(.04,.83,.84),min(1.0,value*2.0));
  heat=mix(heat,vec3(1.0,.74,.15),max(0.0,value*2.0-1.0));
  return heat*(.64+.36*max(0.0,dot(n,v)));
 }
 vec4 lit=illuminate(p,n,v,warp,dye,f0,ax*slope,ay*slope,edge,power,noise,params.z,patternPos,bodyNormal,aperture,gap,opening,polish,normalSpread);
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
out vec3 p,n,rest,cut,bodyN;
out float edge,gap;
void main(){p=b;rest=a;bodyN=na;n=nb;cut=thread;edge=e;gap=max(0.0,dot(b-a,na));gl_Position=m*vec4(p,1.);}
`
export const fragment=glHeader+`
in vec3 p,n,rest,cut,bodyN;
in float edge,gap;
out vec4 frag;
uniform highp sampler2DArrayShadow depths;
uniform sampler2D floorMap;
uniform highp usampler2D poreMap;
uniform highp samplerCube reflection;
uniform highp sampler3D proximity;
float rangeSample(vec3 uv){return textureLod(proximity,uv,0.0).r;}
vec3 studioSample(vec3 direction,float lod){
 return textureLod(reflection,direction,lod).rgb;
}
vec4 poreSample(int i){
 return vec4(texelFetch(poreMap,ivec2(i%${textureWidth},i/${textureWidth}),0));
}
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
 float pixelSize=eye.w*max(length(dFdx(rest)),length(dFdy(rest)));
 float normalSpread=eye.w*max(length(dFdx(n)),length(dFdy(n)));
 vec3 footprint=fwidth(p);
 vec3 seamTangent=dFdx(cut.x)*dFdy(p)-dFdy(cut.x)*dFdx(p);
 if(edge<0.0){
  if(eye.y<${floorY})discard;
  frag=floorShadow(p,power);return;
 }
 frag=vec4(shade(p,rest,n,edge,eye.xyz,color.xyz,params,gl_FragCoord.xy,gap,power,footprint,cut,seamTangent,normalize(bodyN),pixelSize,normalSpread),1.);}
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
@group(0) @binding(6) var poreMap:texture_2d<u32>;
@group(0) @binding(7) var reflection:texture_cube<f32>;
@group(0) @binding(8) var proximity:texture_3d<f32>;
fn rangeSample(uv:vec3f)->f32{return textureSampleLevel(proximity,linearSampler,uv,0.0).r;}
fn studioSample(direction:vec3f,lod:f32)->vec3f{
 return textureSampleLevel(reflection,linearSampler,direction,lod).rgb;
}
fn poreSample(i:i32)->vec4f{
 return vec4f(textureLoad(poreMap,vec2i(i%${textureWidth},i/${textureWidth}),0));
}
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
struct Output {@builtin(position) coord:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,@location(2) edge:f32,@location(3) gap:f32,@location(4) rest:vec3f,@location(5) cut:vec3f,@location(6) bodyN:vec3f}
@vertex fn vs(@location(0) a:vec3f,@location(1) na:vec3f,@location(2) b:vec3f,@location(3) nb:vec3f,@location(4) e:f32,@location(5) thread:vec3f)->Output{
 return Output(clip(ubo.m*vec4f(b,1.)),b,nb,e,max(0.0,dot(b-a,na)),a,thread,na);
}
`+surface.replace(/(float|vec3|vec4|mat3) (\w+)\(([^)]*)\)\{/g,(_,type,name,args)=>'fn '+name+'('+args.split(',').map(a=>a.split(' ').reverse().join(':')).join(',')+')->'+type+'{')
.replace(/(int|float|vec2|vec3|vec4|mat3) (\w+)=/g,'var $2:$1=').replaceAll('mat3','mat3x3f').replaceAll(':int=',':i32=').replaceAll('int(', 'i32(').replaceAll('atan(', 'atan2(').replaceAll('float','f32').replaceAll('inversesqrt','inverseSqrt').replace(/vec([234])/g,'vec$1f')+`
@fragment fn fs(i:Output)->@location(0) vec4f{
 let pixelSize=ubo.eye.w*max(length(dpdx(i.rest)),length(dpdy(i.rest)));
 let normalSpread=ubo.eye.w*max(length(dpdx(i.n)),length(dpdy(i.n)));
 let footprint=fwidth(i.p);
 let seamTangent=dpdy(i.cut.x)*dpdx(i.p)-dpdx(i.cut.x)*dpdy(i.p);
 if(i.edge<0.0){
  if(ubo.eye.y<${floorY}){discard;}
  return floorShadow(i.p,ubo.power);
 }
 return vec4f(shade(i.p,i.rest,i.n,i.edge,ubo.eye.xyz,ubo.color.xyz,ubo.params,i.coord.xy,i.gap,ubo.power,footprint,i.cut,seamTangent,normalize(i.bodyN),pixelSize,normalSpread),1.);
}`
