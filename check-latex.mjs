// Independent reference: integrate over outgoing directions, not the
// half-vector slopes used to generate latex-fit.js. All values linear.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {wgsl} from './shader.js'
import {f0,alpha} from './latex-fit.js'
import {textiles} from './textiles.js'
const {sin,cos,sqrt,PI}=Math

// Composite Gauss-Legendre quadrature. Focus nodes around the mirror
// direction to resolve even the narrowest peak near grazing incidence.
function quadrature(order){
 const rule=[]
 for(let i=0;i<order;i++){
  let x=cos(PI*(i+.75)/(order+.5)),d
  for(let j=0;j<10;j++){
   let p=1,q=0
   for(let k=1;k<=order;k++) [p,q]=[((2*k-1)*x*p-(k-1)*q)/k,p]
   d=order*(x*p-q)/(x*x-1)
   x-=p/d
  }
  rule.push([(x+1)/2,1/((1-x*x)*d*d)])
 }
 return rule
}
function intervals(limit,scale){
 const ends=[0]
 for(let d=scale;d<limit;d*=4)ends.push(d)
 ends.push(limit)
 return ends
}
function hemisphere(degrees,a,rule){
 const theta=degrees*PI/180,si=sin(theta),mu=cos(theta)
 const smith=x=>sqrt(a*a+(1-a*a)*x*x)
 const gi=smith(mu)
 let energy=0
 // Mirror plane at azimuth 0. The two sides have equal integrals.
 for(const sign of [-1,1]){
  const steps=intervals(sign<0?theta:PI/2-theta,a)
  for(let j=1;j<steps.length;j++)for(const [u,wu] of rule){
   const dt=steps[j]-steps[j-1]
   const t=theta+sign*(steps[j-1]+u*dt)
   const so=sin(t),mo=cos(t)
   const z2=(mu+mo)**2,xy0=(si-so)**2
   const vis=.5/(mo*gi+mu*smith(mo))
   const arc=intervals(PI,sqrt((xy0+a*a*z2)/Math.max(si*so,1e-30)))
   let sum=0
   for(let k=1;k<arc.length;k++)for(const [v,wv] of rule){
    const df=arc[k]-arc[k-1],phi=arc[k-1]+df*v
    const xy2=xy0+4*si*so*sin(phi/2)**2
    const D=a*a/PI*((xy2+z2)/(xy2+a*a*z2))**2
    const F=f0+(1-f0)*(1-.5*sqrt(xy2+z2))**5
    sum+=D*F*vis*df*wv
   }
   energy+=2*sum*mo*so*dt*wu
  }
 }
 return energy
}

const angles=[...Array.from({length:90},(_,i)=>i),89.5,89.9,89.99,89.999]
const rule=quadrature(24)
const reference=angles.map(theta=>alpha.map(a=>hemisphere(theta,a,rule)))

// Double the order on a subset including the sharpest grazing cases.
const fine=quadrature(48)
let convergence=0
for(const [i,theta] of angles.entries())if(i%15===0||theta>=89){
 for(const [j,a] of alpha.entries()){
  convergence=Math.max(convergence,Math.abs(reference[i][j]-hemisphere(theta,a,fine)))
 }
}
assert(convergence<2e-6,'hemisphere reference did not converge')

// Use the production WGSL functions, in linear space before displayColor.
// Diffuse has no azimuth dependence. Integrate it over outgoing mu with
// dOmega = 2*pi*dmu, and also measure both lobes in a uniform white room.
const shader=wgsl+`
@group(0) @binding(9) var<storage,read> trials:array<vec4f>;
@group(0) @binding(10) var<storage,read_write> energy:array<vec4f>;
@compute @workgroup_size(64) fn measure(@builtin(global_invocation_id) id:vec3u){
 let i=id.x;
 if(i>=arrayLength(&trials)/2u){return;}
 let test=trials[2u*i];
 let base=trials[2u*i+1u];
 let pigment=latexPigment(base.rgb,base.w);
 let weights=latexWeights(length(vec2f(latexWidth(test.y)*test.z,.315*test.w)));
 let entry=latexEntry(weights,test.x);
 var integral=vec3f(0.0);
 for(var k=0u;k<512u;k++){
  let mu=(f32(k)+.5)/512.0;
  integral+=mu*latexDiffuse(weights,latexEnergy(mu),pigment,entry,0.0);
 }
 let e=latexEnergy(test.x);
 let spec=latexSpecular(weights,e,vec3f(1),vec3f(1));
 let body=latexDiffuse(weights,e,pigment,0.0,1.0);
 energy[3u*i]=vec4f(weights,entry);
 energy[3u*i+1u]=vec4f(integral*(6.283185307/512.0),spec.x);
 energy[3u*i+2u]=vec4f(body+spec,spec.y+spec.z);
}`

async function runGPU(values){
 const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:process.env.HARDWARE?[]:['--enable-unsafe-webgpu','--enable-features=Vulkan',
   '--use-vulkan=swiftshader','--enable-unsafe-swiftshader','--use-angle=swiftshader']
 })
 try{
  const page=await browser.newPage()
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}))
  await page.goto('https://fibra.test/')
  return await page.evaluate(async({shader,values})=>{
   const adapter=await navigator.gpu?.requestAdapter()
   if(!adapter)throw Error('WebGPU adapter unavailable')
   const device=await adapter.requestDevice()
   const module=device.createShaderModule({code:shader})
   const pipe=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'measure'}})
   const data=Float32Array.from(values),size=data.byteLength/2*3
   const input=device.createBuffer({size:data.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
   const output=device.createBuffer({size,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC})
   const copy=device.createBuffer({size,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})
   device.queue.writeBuffer(input,0,data)
   const group=device.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:[
    {binding:9,resource:{buffer:input}},{binding:10,resource:{buffer:output}}]})
   const cmd=device.createCommandEncoder()
   const pass=cmd.beginComputePass()
   pass.setPipeline(pipe);pass.setBindGroup(0,group)
   pass.dispatchWorkgroups(Math.ceil(data.length/(8*64)));pass.end()
   cmd.copyBufferToBuffer(output,0,copy,0,size)
   device.queue.submit([cmd.finish()])
   await copy.mapAsync(GPUMapMode.READ)
   const result=Array.from(new Float32Array(copy.getMappedRange()))
   copy.unmap();device.destroy()
   return result
  },{shader,values})
 }finally{await browser.close()}
}

const palette=[...readFileSync('main.js','utf8').matchAll(/\['([^']+)','#([0-9a-f]{6})'\]/g)]
 .map(([,name,hex])=>[name,hex])
assert.equal(palette.length,7)
palette.push(['白炉','ffffff'],['黑底','000000'])
const preset=textiles[4].gloss/100
const glosses=[0,.25,.5,.75,(alpha[2]-alpha[1])/(alpha[2]-alpha[0]),.9,preset,1]
const trials=[]
for(const [index,degrees] of angles.entries())for(const gloss of glosses)
 for(const [name,hex] of palette)for(const [seam,spread] of [[0,0],[1,.08]]){
  const rgb=hex.match(/../g).map(c=>parseInt(c,16)/255)
  const value=[cos(degrees*PI/180),gloss,1+.18*seam,spread,...rgb,seam]
  trials.push({index,degrees,gloss,seam,spread,name,hex,rgb,value})
 }
const result=await runGPU(trials.flatMap(t=>t.value))
const limits={specular:0,closure:0,whiteRoom:0,whiteFurnace:0,excess:0}
const rows=['color,sRGB,gloss,incidence_deg,seam,normal_spread,channel,specular_reference,specular_GPU,diffuse_integral_GPU,absorbed,total_reflected,closure_error,uniform_room_GPU']
for(const [i,{index,degrees,gloss,seam,spread,name,hex,rgb}] of trials.entries()){
 const values=result.slice(12*i,12*i+12)
 assert(values.every(Number.isFinite))
 const [x,y,z,entry]=values
 assert(Math.min(x,y,z,entry)>=0 && Math.abs(x+y+z-1)<1e-6)
 const width=Math.hypot((alpha[0]*gloss+alpha[2]*(1-gloss))*(1+.18*seam),.315*spread)
 const expected=Math.min(alpha[2],Math.max(alpha[0],width))
 assert(Math.abs(x*alpha[0]+y*alpha[1]+z*alpha[2]-expected)<1e-6 && x*z===0)
 const [a,b,c]=reference[index]
 const spec=x*a+y*b+z*c
 const gpu=values[7]
 assert(Math.abs(values[11]-2*gpu)<1e-6 && Math.abs(gpu+entry-1)<1e-6)
 limits.specular=Math.max(limits.specular,Math.abs(gpu-spec))
 for(const [j,s] of rgb.entries()){
  const rho=(s<=.04045?s/12.92:((s+.055)/1.055)**2.4)**1.32*(1-.085*seam)
  const absorbed=(1-spec)*(1-rho)
  const diffuse=values[4+j],reflected=spec+diffuse
  const closure=reflected+absorbed-1
  const room=values[8+j]
  assert(Math.min(spec,gpu,diffuse,absorbed,room)>=0)
  if(hex==='ffffff'&&!seam){
   limits.whiteFurnace=Math.max(limits.whiteFurnace,Math.abs(room-1),Math.abs(gpu+diffuse-1))
  }
  limits.closure=Math.max(limits.closure,Math.abs(closure))
  limits.whiteRoom=Math.max(limits.whiteRoom,Math.abs(room+absorbed-1))
  limits.excess=Math.max(limits.excess,reflected-1,gpu+diffuse-1,room-1)
  if(process.argv[2])rows.push([name,'#'+hex,gloss,degrees,seam,spread,'RGB'[j],
   spec,gpu,diffuse,absorbed,reflected,closure,room].join(','))
 }
}
console.log({angles:angles.length,glosses:glosses.length,colors:palette.length,checks:trials.length*3,convergence,limits})
for(const [key,error] of Object.entries(limits))assert(error<1e-5,key+' error '+error)
if(process.argv[2])writeFileSync(process.argv[2],'\ufeff'+rows.join('\n')+'\n')
