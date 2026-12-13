import {wgsl,vertex,fragment,caster} from './shader.js'
import {makeLights,shadowSize,layers,floorY,powers,floorSize} from './studio.js'
import {PerspectiveCamera} from 'three'
import {cutSleeves,stitchCoordinates} from './sleeve.js'
import {poreGrid} from './pores.js'
import {faceSize,mipLevels,probeLevels} from './probe.js'
import {dimensions} from './proximity.js'
const camera=new PerspectiveCamera(24,1,.1,80)
let canvas=document.querySelector('canvas')
const size=()=>[canvas.width,canvas.height]
function data(file,proxy,pores,studio){
 const [a,i,b,j]=new Uint32Array(file,0,4)
 const v=new Float32Array((a+4)*13),idx=new Uint32Array(i+6)
 v.set(new Float32Array(file,16,a*13))
 idx.set(new Uint32Array(file,16+a*52))
 for(let k=0;k<4;k++){
  const x=(k%2?1:-1)*13,z=(k>1?1:-1)*13
  v.set([x,floorY,z,0,1,0,x,floorY,z,0,1,0,-1],(a+k)*13)
 }
 idx.set([a,a+1,a+2,a+1,a+2,a+3],i)
 const sleeves=cutSleeves(v.subarray(0,a*13),idx,j)
 return [v,idx,idx.length,b,j,new Uint32Array(proxy),sleeves,poreGrid(pores),studio]
}
async function gpu([vertices,indices,count,,,proxy,stitches,pores,studio],lost){
 const adapter=await navigator.gpu?.requestAdapter()
 if(!adapter)throw Error('WebGPU unavailable')
 const device=await adapter.requestDevice()
 device.lost.then(lost);device.onuncapturederror=e=>console.warn(e.error.message)
 const format=navigator.gpu.getPreferredCanvasFormat()
 const shader=device.createShaderModule({code:wgsl})
 const buffers=[{arrayStride:52,attributes:[0,1,2,3,4].map(i=>({shaderLocation:i,offset:i*12,format:i===4?'float32':'float32x3'}))}]
 const thread={arrayStride:12,attributes:[{shaderLocation:5,offset:0,format:'float32x3'}]}
 // Keep silhouette coverage during motion. The existing resolution and
 // shadow filtering budgets still limit the cost of interactive frames.
 const sampleCount=4
 const [scene,shadowPipeline]=await Promise.all([
  device.createRenderPipelineAsync({
   layout:'auto',vertex:{module:shader,entryPoint:'vs',buffers:[...buffers,thread]},
   fragment:{module:shader,entryPoint:'fs',targets:[{format}]},
   multisample:{count:sampleCount},
   depthStencil:{format:'depth24plus',depthWriteEnabled:true,depthCompare:'less'}
  }),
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
 const seam=buffer(stitches,GPUBufferUsage.VERTEX)
 const lamps=buffer(makeLights(),GPUBufferUsage.UNIFORM)
 const shadows=device.createTexture({format:'depth16unorm',size:[...shadowSize,layers],usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING})
 const maps=Array.from({length:layers},(_,i)=>shadows.createView({dimension:'2d',baseArrayLayer:i,arrayLayerCount:1}))
 const sampler=device.createSampler({compare:'less-equal',minFilter:'linear',magFilter:'linear'})
 const vb=buffer(vertices,GPUBufferUsage.VERTEX),ib=buffer(indices,GPUBufferUsage.INDEX),ub=buffer(new Float32Array(32),GPUBufferUsage.UNIFORM)
 const lightEntry={binding:1,resource:{buffer:lamps}}
 const floorMap=device.createTexture({format:'rgba8unorm',size:[floorSize,floorSize*2],usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
 const poreMap=device.createTexture({format:'rgba16uint',size:[pores.width,pores.height],
  usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
 device.queue.writeTexture({texture:poreMap},pores.pixels,{bytesPerRow:8*pores.width},[pores.width,pores.height])
 const reflection=device.createTexture({format:'rgba8unorm',size:[faceSize,faceSize,6],
  mipLevelCount:mipLevels,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
 for(const {mip,side,texels} of probeLevels(studio)){
  device.queue.writeTexture({texture:reflection,mipLevel:mip},texels,
   {bytesPerRow:4*side,rowsPerImage:side},[side,side,6])
 }
 const linear=device.createSampler({minFilter:'linear',magFilter:'linear',mipmapFilter:'linear'})
 const proximity=device.createTexture({format:'r8unorm',dimension:'3d',size:dimensions,
  usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
 const uploadDistance=distance=>device.queue.writeTexture({texture:proximity},distance,
  {bytesPerRow:dimensions[0],rowsPerImage:dimensions[1]},dimensions)
 uploadDistance(emptyDistance())
 const shadowGroup=device.createBindGroup({layout:shadowPipeline.getBindGroupLayout(0),entries:[lightEntry]})
 const sceneGroup=device.createBindGroup({layout:scene.getBindGroupLayout(0),entries:[
  {binding:0,resource:{buffer:ub}},lightEntry,{binding:2,resource:shadows.createView()},{binding:3,resource:sampler},
  {binding:4,resource:floorMap.createView()},{binding:5,resource:linear},{binding:6,resource:poreMap.createView()},
  {binding:7,resource:reflection.createView({dimension:'cube'})},{binding:8,resource:proximity.createView()}
 ]})
 let depth,color,dirty=true
 return (values,update,ground,distance)=>{
  if(distance)uploadDistance(distance)
  if(update){
   device.queue.writeBuffer(vb,0,update)
   device.queue.writeTexture({texture:floorMap},ground,{bytesPerRow:4*floorSize},[floorSize,floorSize*2])
   dirty=true
  }
  if(depth?.width!==canvas.width||depth?.height!==canvas.height){
   depth?.destroy();color?.destroy()
   const target={size:size(),sampleCount,usage:GPUTextureUsage.RENDER_ATTACHMENT}
   depth=device.createTexture({...target,format:'depth24plus'})
   color=device.createTexture({...target,format})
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
  const pass=cmd.beginRenderPass({
   colorAttachments:[{view:color.createView(),resolveTarget:screen,storeOp:'discard',loadOp:'clear',clearValue:[0,0,0,0]}],
   depthStencilAttachment:{view:depth.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'discard'}
  })
  pass.setPipeline(scene)
  pass.setVertexBuffer(1,seam)
  pass.setBindGroup(0,sceneGroup)
  pass.setVertexBuffer(0,vb);pass.setIndexBuffer(ib,'uint32');pass.drawIndexed(count);pass.end()
  device.queue.submit([cmd.finish()])
 }
}
// The user can switch to latex before its first simulation completes.
function emptyDistance(){return new Uint8Array(dimensions.reduce((a,b)=>a*b)).fill(255)}
function webgl([vertices,indices,count,,,proxy,stitches,pores,studio]){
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
 const cloth=gl.getParameter(gl.ARRAY_BUFFER_BINDING)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,stitches,gl.STATIC_DRAW)
 gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,3,gl.FLOAT,false,12,0)
 gl.bindBuffer(gl.ARRAY_BUFFER,cloth)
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
 gl.activeTexture(gl.TEXTURE2)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16UI,pores.width,pores.height,0,gl.RGBA_INTEGER,gl.UNSIGNED_SHORT,pores.pixels)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
 gl.uniform1i(gl.getUniformLocation(program,'poreMap'),2)
 gl.activeTexture(gl.TEXTURE3)
 const cube=gl.TEXTURE_CUBE_MAP
 gl.bindTexture(cube,gl.createTexture())
 gl.texStorage2D(cube,mipLevels,gl.RGBA8,faceSize,faceSize)
 for(const {mip,side,texels} of probeLevels(studio)){
  for(let f=0;f<6;f++){
   gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+f,mip,0,0,side,side,
    gl.RGBA,gl.UNSIGNED_BYTE,texels,4*side*side*f)
  }
 }
 gl.texParameteri(cube,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.texParameteri(cube,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.uniform1i(gl.getUniformLocation(program,'reflection'),3)
 gl.activeTexture(gl.TEXTURE4)
 const volume=gl.TEXTURE_3D
 gl.bindTexture(volume,gl.createTexture())
 gl.texImage3D(volume,0,gl.R8,...dimensions,0,gl.RED,gl.UNSIGNED_BYTE,emptyDistance())
 gl.texParameteri(volume,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(volume,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])
  gl.texParameteri(volume,axis,gl.CLAMP_TO_EDGE)
 gl.uniform1i(gl.getUniformLocation(program,'proximity'),4)
 gl.activeTexture(gl.TEXTURE1)
 const [m,...loc]=['m','eye','color','params','power'].map(k=>gl.getUniformLocation(program,k))
 let dirty=true
 return (values,update,ground,distance)=>{
  if(distance){
   gl.activeTexture(gl.TEXTURE4)
   gl.texSubImage3D(volume,0,0,0,0,...dimensions,gl.RED,gl.UNSIGNED_BYTE,distance)
   gl.activeTexture(gl.TEXTURE1)
  }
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
 const mesh=data(...await Promise.all(['form','caster','pores','studio'].map(async name=>{
  const response=await fetch('./'+name+'.bin?v=9')
  if(!response.ok)throw Error('Mesh unavailable: '+name)
  return response.arrayBuffer()
 })))
 let draw,last,id=0,settings,ground,distance
 const loading=document.querySelector("#loading")
 if(loading)canvas.style.visibility="hidden"
 const worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
 const status=document.querySelector('#status')
 // Only the solver needs the full cutting charts after the stitch pass.
 const sleeves=mesh[6],{arm,cut,seam,glove}=sleeves
 mesh[6]=stitchCoordinates(sleeves)
 const mode=new URLSearchParams(location.search).get('solver')
 worker.postMessage({mode,proxy:mesh[5],mesh:[mesh[0].subarray(0,-52),mesh[1].subarray(0,-6),mesh[3],mesh[4],sleeves]},
  [arm,cut,seam,glove.digit,glove.uv,glove.seam].map(a=>a.buffer))
 worker.onmessage=({data})=>{
  if(data.id!==id)return
  mesh[0].set(data.buffer)
  ground=data.ground
  distance=data.distance
  draw(last,data.buffer,ground,distance)
  canvas.style.visibility="visible"
  if(loading)loading.hidden=true
  status.dataset.backend={gpu:'GPU',cpu:'CPU',software:'软件模拟'}[data.backend]
  status.title={gpu:'WebGPU 计算着色器',cpu:'CPU 工作线程',software:'WebGPU 软件适配器'}[data.backend]
  status.textContent='已完成'
 }
 worker.onerror=()=>{status.textContent='计算失败';if(loading)loading.textContent='布料计算失败，请刷新页面'}
 
 async function recover(){
  await new Promise(resolve=>setTimeout(resolve,700))
  const next=canvas.cloneNode();canvas.replaceWith(next);canvas=next;
  try{draw=webgl(mesh)}catch{document.querySelector('#loading').hidden=false;document.querySelector('#loading').textContent='图形设备已断开，请刷新页面';return}
  document.querySelector('#engine').textContent='WebGL 2';if(ground)draw(last,mesh[0],ground,distance)
 }
 try{draw=await gpu(mesh,recover)}catch(e){console.warn(e);draw=webgl(mesh);document.querySelector('#engine').textContent='WebGL 2'}
 return ({angle,tilt,zoom,color,type,gloss,tension,height,cx,cz,gaps,baseZoom=zoom,panX=0,panY=0,studio=0,moving=false,compact=false})=>{
  if(settings!==type+'_'+tension){
   settings=type+'_'+tension
   delete status.dataset.backend
   status.removeAttribute('title')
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
  // Account for the final canvas downsample on standard-density screens.
  const outputFootprint=Math.max(1,d/devicePixelRatio)
  last=new Float32Array([...camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements,...camera.position.toArray(),outputFootprint,...color,1,type,gloss,moving?0:1,gaps?1:0,...powers[studio]])
  if(ground)draw(last)
 }
}
