import {wgsl,vertex,fragment} from './shader.js'
import {PerspectiveCamera} from 'three'
const camera=new PerspectiveCamera(24,1,.1,80)
let canvas=document.querySelector('canvas')
const size=()=>[canvas.width,canvas.height]
function data(file){
 const [a,i,b,j]=new Uint32Array(file,0,4)
 return [new Float32Array(file,16,a*13),new Uint32Array(file,16+a*52),i,b,j]
}
async function gpu([vertices,indices,count],lost){
 const adapter=await navigator.gpu?.requestAdapter()
 if(!adapter)throw Error('WebGPU unavailable')
 const device=await adapter.requestDevice()
 device.lost.then(lost);device.onuncapturederror=e=>console.warn(e.error.message)
 const format=navigator.gpu.getPreferredCanvasFormat()
 const shader=device.createShaderModule({code:wgsl})
 const pipeline=await device.createRenderPipelineAsync({
  layout:'auto',vertex:{module:shader,entryPoint:'vs',buffers:[{arrayStride:52,attributes:[0,1,2,3,4].map(i=>({shaderLocation:i,offset:i*12,format:i===4?'float32':'float32x3'}))}]},
  fragment:{module:shader,entryPoint:'fs',targets:[{format}]},
  multisample:{count:1},depthStencil:{format:'depth24plus',depthWriteEnabled:true,depthCompare:'less'}
 })
 const ctx=canvas.getContext('webgpu')
 ctx.configure({device,format,alphaMode:'premultiplied'})
 function buffer(values,usage){
  const b=device.createBuffer({size:values.byteLength,usage:usage|GPUBufferUsage.COPY_DST})
  device.queue.writeBuffer(b,0,values)
  return b
 }
 const vb=buffer(vertices,GPUBufferUsage.VERTEX),ib=buffer(indices,GPUBufferUsage.INDEX),ub=buffer(new Float32Array(28),GPUBufferUsage.UNIFORM)
 const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:ub}}]})
 const texture=format=>device.createTexture({format,size:size(),sampleCount:1,usage:GPUTextureUsage.RENDER_ATTACHMENT})
 let depth
 return (values,update)=>{
  if(update)device.queue.writeBuffer(vb,0,update)
  if(depth?.width!==canvas.width||depth?.height!==canvas.height){
   depth?.destroy();depth=texture('depth24plus')
  }
  device.queue.writeBuffer(ub,0,values)
  const cmd=device.createCommandEncoder()
  const pass=cmd.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]}],depthStencilAttachment:{view:depth.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'discard'}})
  pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.setVertexBuffer(0,vb);pass.setIndexBuffer(ib,'uint32');pass.drawIndexed(count);pass.end()
  device.queue.submit([cmd.finish()])
  
 }
}
function webgl([vertices,indices,count]){
 const gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true})
 const program=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 for(const [type,arr] of [[gl.ARRAY_BUFFER,vertices],[gl.ELEMENT_ARRAY_BUFFER,indices]]){
  gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,arr,gl.STATIC_DRAW)
 }
 for(let i=0;i<5;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===4?1:3,gl.FLOAT,false,52,i*12)}
 const [m,...loc]=['m','eye','color','params'].map(k=>gl.getUniformLocation(program,k))
 return (values,update)=>{
  if(update)gl.bufferSubData(gl.ARRAY_BUFFER,0,update)
  gl.viewport(0,0,...size());gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniformMatrix4fv(m,false,values.slice(0,16))
  loc.forEach((l,i)=>gl.uniform4fv(l,values.slice(16+i*4,20+i*4)))
  gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0)
 }
}
export async function setup(){
 const mesh=data(await (await fetch('./form.bin')).arrayBuffer())
 let draw,last,id=0,settings
 const worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
 const status=document.querySelector('#status')
 worker.postMessage({mesh:[mesh[0],mesh[1],mesh[3],mesh[4]]})
 worker.onmessage=({data})=>{
  if(data.id!==id)return
  mesh[0]=data.buffer
  draw(last,data.buffer)
  if(data.done)status.textContent='已完成'
 }
 worker.onerror=()=>status.textContent='计算失败'
 
 async function recover(){
  await new Promise(resolve=>setTimeout(resolve,700))
  const next=canvas.cloneNode();canvas.replaceWith(next);canvas=next;
  try{draw=webgl(mesh)}catch{document.querySelector('#loading').hidden=false;document.querySelector('#loading').textContent='图形设备已断开，请刷新页面';return}
  document.querySelector('#engine').textContent='WebGL 2';if(last)draw(last)
 }
 try{draw=await gpu(mesh,recover)}catch(e){console.warn(e);draw=webgl(mesh);document.querySelector('#engine').textContent='WebGL 2'}
 return ({angle,tilt,zoom,color,type,gloss,tension,height,cx,cz,gaps})=>{
  if(settings!==type+'_'+tension){
   settings=type+'_'+tension
   status.textContent='计算中…'
   worker.postMessage({tension,type,id:++id})
  }
  const d=Math.min(devicePixelRatio,2)
  const w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  camera.aspect=w/h
  const distance=(zoom<1.5&&h/d<550?53:47.9)*Math.max(1,.56/camera.aspect)/zoom
  camera.position.set(cx+distance*Math.sin(angle),height+tilt*distance,cz+distance*Math.cos(angle))
  camera.lookAt(cx,height,cz);camera.updateMatrixWorld();camera.updateProjectionMatrix()
  draw(last=new Float32Array([...camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements,...camera.position.toArray(),1,...color,1,type,gloss,1,gaps?1:0]))
 }
}
