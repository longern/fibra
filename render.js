import {wgsl,vertex,fragment,caster} from './shader.js'
import {makeLights,shadowSize,layers,floorY,powers,floorSize} from './studio.js'
import {PerspectiveCamera} from 'three'
const camera=new PerspectiveCamera(24,1,.1,80)
let canvas=document.querySelector('canvas')
const size=()=>[canvas.width,canvas.height]
function data(file,proxy){
 const [a,i,b,j]=new Uint32Array(file,0,4)
 const v=new Float32Array((a+4)*13),idx=new Uint32Array(i+6)
 v.set(new Float32Array(file,16,a*13))
 idx.set(new Uint32Array(file,16+a*52))
 for(let k=0;k<4;k++){
  const x=(k%2?1:-1)*13,z=(k>1?1:-1)*13
  v.set([x,floorY,z,0,1,0,x,floorY,z,0,1,0,-1],(a+k)*13)
 }
 idx.set([a,a+1,a+2,a+1,a+2,a+3],i)
 return [v,idx,idx.length,b,j,new Uint32Array(proxy)]
}
async function gpu([vertices,indices,count,,,proxy],lost){
 const adapter=await navigator.gpu?.requestAdapter()
 if(!adapter)throw Error('WebGPU unavailable')
 const device=await adapter.requestDevice()
 device.lost.then(lost);device.onuncapturederror=e=>console.warn(e.error.message)
 const format=navigator.gpu.getPreferredCanvasFormat()
 const shader=device.createShaderModule({code:wgsl})
 const buffers=[{arrayStride:52,attributes:[0,1,2,3,4].map(i=>({shaderLocation:i,offset:i*12,format:i===4?'float32':'float32x3'}))}]
 // WebGPU supports one or four coverage samples. Resolve only the visible
 // pass when stationary, keeping interaction and shadow maps single-sampled.
 const scene=count=>device.createRenderPipelineAsync({
  layout:'auto',vertex:{module:shader,entryPoint:'vs',buffers},
  fragment:{module:shader,entryPoint:'fs',targets:[{format}]},
  multisample:{count},
  depthStencil:{format:'depth24plus',depthWriteEnabled:true,depthCompare:'less'}
 })
 const [preview,still,shadowPipeline]=await Promise.all([
  scene(1),scene(4),
  device.createRenderPipelineAsync({
   layout:'auto',vertex:{module:shader,entryPoint:'caster',buffers},
   depthStencil:{format:'depth16unorm',depthWriteEnabled:true,depthCompare:'less'}
  })
 ])
 const ctx=canvas.getContext('webgpu')
 ctx.configure({device,format,alphaMode:'premultiplied'})
 function buffer(values,usage){
  const b=device.createBuffer({size:values.byteLength,usage:usage|GPUBufferUsage.COPY_DST})
  device.queue.writeBuffer(b,0,values)
  return b
 }
 const cast=buffer(proxy,GPUBufferUsage.INDEX)
 const lamps=buffer(makeLights(),GPUBufferUsage.UNIFORM)
 const shadows=device.createTexture({format:'depth16unorm',size:[...shadowSize,layers],usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING})
 const maps=Array.from({length:layers},(_,i)=>shadows.createView({dimension:'2d',baseArrayLayer:i,arrayLayerCount:1}))
 const sampler=device.createSampler({compare:'less-equal',minFilter:'linear',magFilter:'linear'})
 const vb=buffer(vertices,GPUBufferUsage.VERTEX),ib=buffer(indices,GPUBufferUsage.INDEX),ub=buffer(new Float32Array(32),GPUBufferUsage.UNIFORM)
 const lightEntry={binding:1,resource:{buffer:lamps}}
 const floorMap=device.createTexture({format:'rgba8unorm',size:[floorSize,floorSize*2],usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
 const linear=device.createSampler({minFilter:'linear',magFilter:'linear'})
 const shadowGroup=device.createBindGroup({layout:shadowPipeline.getBindGroupLayout(0),entries:[lightEntry]})
 const bind=pipeline=>device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[
  {binding:0,resource:{buffer:ub}},lightEntry,{binding:2,resource:shadows.createView()},{binding:3,resource:sampler},
  {binding:4,resource:floorMap.createView()},{binding:5,resource:linear}
 ]})
 const fastGroup=bind(preview),stillGroup=bind(still)
 let depth,color,dirty=true
 return (values,update,ground,moving)=>{
  if(update){
   device.queue.writeBuffer(vb,0,update)
   device.queue.writeTexture({texture:floorMap},ground,{bytesPerRow:4*floorSize},[floorSize,floorSize*2])
   dirty=true
  }
  const sampleCount=moving?1:4
  if(depth?.width!==canvas.width||depth?.height!==canvas.height||depth?.sampleCount!==sampleCount){
   depth?.destroy();color?.destroy()
   const target={size:size(),sampleCount,usage:GPUTextureUsage.RENDER_ATTACHMENT}
   depth=device.createTexture({...target,format:'depth24plus'})
   color=moving?null:device.createTexture({...target,format})
  }
  device.queue.writeBuffer(ub,0,values)
  const cmd=device.createCommandEncoder()
  // Only cloth deformation invalidates the world-space shadow cache.
  if(dirty){
   maps.forEach((view,i)=>{
    const pass=cmd.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view,depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}})
    pass.setPipeline(shadowPipeline);pass.setBindGroup(0,shadowGroup)
    pass.setVertexBuffer(0,vb);pass.setIndexBuffer(cast,'uint32')
    pass.drawIndexed(proxy.length,1,0,0,i);pass.end()
   })
   dirty=false
  }
  const screen=ctx.getCurrentTexture().createView()
  const attachment=color?{view:color.createView(),resolveTarget:screen,storeOp:'discard'}:{view:screen,storeOp:'store'}
  const pass=cmd.beginRenderPass({
   colorAttachments:[{...attachment,loadOp:'clear',clearValue:[0,0,0,0]}],
   depthStencilAttachment:{view:depth.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'discard'}
  })
  pass.setPipeline(moving?preview:still)
  pass.setBindGroup(0,moving?fastGroup:stillGroup)
  pass.setVertexBuffer(0,vb);pass.setIndexBuffer(ib,'uint32');pass.drawIndexed(count);pass.end()
  device.queue.submit([cmd.finish()])
 }
}
function webgl([vertices,indices,count,,,proxy]){
 const gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true})
 function compile(vs,fs){
  const program=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.uniformBlockBinding(program,gl.getUniformBlockIndex(program,'Studio'),0)
  return program
 }
 const program=compile(vertex,fragment)
 const shadowProgram=compile(caster,'#version 300 es\nvoid main(){}')
 const layer=gl.getUniformLocation(shadowProgram,'layer')
 gl.enable(gl.DEPTH_TEST)
 for(const [type,arr] of [[gl.ARRAY_BUFFER,vertices],[gl.ELEMENT_ARRAY_BUFFER,indices],[gl.UNIFORM_BUFFER,makeLights()]]){
  gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,arr,gl.STATIC_DRAW)
 }
 gl.bindBufferBase(gl.UNIFORM_BUFFER,0,gl.getParameter(gl.UNIFORM_BUFFER_BINDING))
 for(let i=0;i<5;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===4?1:3,gl.FLOAT,false,52,i*12)}
 const model=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING)
 const cast=gl.createBuffer()
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,cast);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,proxy,gl.STATIC_DRAW)
 const target=gl.TEXTURE_2D_ARRAY,shadows=gl.createTexture(),fbo=gl.createFramebuffer()
 gl.bindTexture(target,shadows)
 gl.texStorage3D(target,1,gl.DEPTH_COMPONENT16,...shadowSize,layers)
 gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(target,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
 const floorMap=gl.createTexture()
 gl.activeTexture(gl.TEXTURE1)
 gl.bindTexture(gl.TEXTURE_2D,floorMap)
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,floorSize,2*floorSize)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.useProgram(program)
 gl.uniform1i(gl.getUniformLocation(program,'floorMap'),1)
 const [m,...loc]=['m','eye','color','params','power'].map(k=>gl.getUniformLocation(program,k))
 let dirty=true
 return (values,update,ground)=>{
  if(update){
   gl.bufferSubData(gl.ARRAY_BUFFER,0,update)
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,floorSize,2*floorSize,gl.RGBA,gl.UNSIGNED_BYTE,ground)
   dirty=true
  }
  if(dirty){
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
   gl.viewport(0,0,...shadowSize)
   gl.useProgram(shadowProgram);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,cast)
   for(let i=0;i<layers;i++){
    gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,shadows,0,i)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.uniform1i(layer,i)
    gl.drawElements(gl.TRIANGLES,proxy.length,gl.UNSIGNED_INT,0)
   }
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,model)
   dirty=false
  }
  gl.useProgram(program)
  gl.viewport(0,0,...size());gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniformMatrix4fv(m,false,values.slice(0,16))
  loc.forEach((l,i)=>gl.uniform4fv(l,values.slice(16+i*4,20+i*4)))
  gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0)
 }
}
export async function setup(){
 const mesh=data(...await Promise.all(['form','caster'].map(async name=>{
  const response=await fetch('./'+name+'.bin?v=9')
  if(!response.ok)throw Error('Mesh unavailable: '+name)
  return response.arrayBuffer()
 })))
 let draw,last,id=0,settings,ground,inMotion=false
 const loading=document.querySelector("#loading")
 if(loading)canvas.style.visibility="hidden"
 const worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
 const status=document.querySelector('#status')
 worker.postMessage({proxy:mesh[5],mesh:[mesh[0].subarray(0,-52),mesh[1].subarray(0,-6),mesh[3],mesh[4]]})
 worker.onmessage=({data})=>{
  if(data.id!==id)return
  mesh[0].set(data.buffer)
  ground=data.ground
  draw(last,data.buffer,ground,inMotion)
  canvas.style.visibility="visible"
  if(loading)loading.hidden=true
  status.textContent='已完成'
 }
 worker.onerror=()=>{status.textContent='计算失败';if(loading)loading.textContent='布料计算失败，请刷新页面'}
 
 async function recover(){
  await new Promise(resolve=>setTimeout(resolve,700))
  const next=canvas.cloneNode();canvas.replaceWith(next);canvas=next;
  try{draw=webgl(mesh)}catch{document.querySelector('#loading').hidden=false;document.querySelector('#loading').textContent='图形设备已断开，请刷新页面';return}
  document.querySelector('#engine').textContent='WebGL 2';if(ground)draw(last,mesh[0],ground)
 }
 try{draw=await gpu(mesh,recover)}catch(e){console.warn(e);draw=webgl(mesh);document.querySelector('#engine').textContent='WebGL 2'}
 return ({angle,tilt,zoom,color,type,gloss,tension,height,cx,cz,gaps,baseZoom=zoom,panX=0,panY=0,studio=0,moving=false,compact=false})=>{
  if(settings!==type+'_'+tension){
   settings=type+'_'+tension
   status.textContent='计算中…'
   worker.postMessage({tension,type,id:++id})
  }
  // Resolve narrow fabric highlights at higher than CSS resolution on
  // standard-density screens. Cap the extra work on large displays.
  const budget=Math.sqrt(1800000/(canvas.clientWidth*canvas.clientHeight))
  const d=moving?Math.min(1.15,budget*.55):Math.min(2,budget,Math.max(devicePixelRatio,1.5))
  const w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  camera.aspect=w/h
  const mobileFigure=compact&&baseZoom<1.5
  if(mobileFigure)height=1.42
  const distance=mobileFigure?44*Math.max(1,.43/camera.aspect):
   (baseZoom<1.5&&h/d<550?53:47.9)*Math.max(1,.56/camera.aspect)/baseZoom
  camera.zoom=zoom/baseZoom
  camera.setViewOffset(w,h,-panX*d,-panY*d,w,h)
  camera.position.set(cx+distance*Math.sin(angle),height+tilt*distance,cz+distance*Math.cos(angle))
  camera.lookAt(cx,height,cz);camera.updateMatrixWorld();camera.updateProjectionMatrix()
  last=new Float32Array([...camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements,...camera.position.toArray(),1,...color,1,type,gloss,moving?0:1,gaps?1:0,...powers[studio]])
  inMotion=moving
  if(ground)draw(last,null,null,moving)
 }
}
