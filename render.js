import {wgsl,vertex,fragment} from './shader.js'
import {PerspectiveCamera} from 'three'
const camera=new PerspectiveCamera(24,1,.1,80)
let canvas=document.querySelector('canvas')
const size=()=>[canvas.width,canvas.height]
function data(file,light){
 const [a,i,b,j]=new Uint32Array(file,0,4)
 const v=new Float32Array((a+4)*13),idx=new Uint32Array(i+6)
 v.set(new Float32Array(file,16,a*13))
 idx.set(new Uint32Array(file,16+a*52))
 const visibility=new Uint8Array((a+4)*4)
 visibility.set(new Uint8Array(light))
 // A ground receiver for heel, sole and soft penumbra shadows.
 for(let k=0;k<4;k++){
  const x=(k%2?1:-1)*13,z=(k>1?1:-1)*13
  v.set([x,-6.73,z,0,1,0,x,-6.73,z,0,1,0,-1],(a+k)*13)
 }
 idx.set([a,a+1,a+2,a+1,a+2,a+3],i)
 return [v,idx,idx.length,b,j,visibility]
}
async function gpu([vertices,indices,count,,,visibility],lost){
 const adapter=await navigator.gpu?.requestAdapter()
 if(!adapter)throw Error('WebGPU unavailable')
 const device=await adapter.requestDevice()
 device.lost.then(lost);device.onuncapturederror=e=>console.warn(e.error.message)
 const format=navigator.gpu.getPreferredCanvasFormat()
 const shader=device.createShaderModule({code:wgsl})
 const pipeline=await device.createRenderPipelineAsync({
  layout:'auto',vertex:{module:shader,entryPoint:'vs',buffers:[{arrayStride:52,attributes:[0,1,2,3,4].map(i=>({shaderLocation:i,offset:i*12,format:i===4?'float32':'float32x3'}))},{arrayStride:4,attributes:[{shaderLocation:5,offset:0,format:'unorm8x4'}]}]},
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
 const lights=buffer(visibility,GPUBufferUsage.VERTEX)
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
  pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.setVertexBuffer(0,vb);pass.setVertexBuffer(1,lights);pass.setIndexBuffer(ib,'uint32');pass.drawIndexed(count);pass.end()
  device.queue.submit([cmd.finish()])
  
 }
}
function webgl([vertices,indices,count,,,visibility]){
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
 const original=gl.getParameter(gl.ARRAY_BUFFER_BINDING)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,visibility,gl.STATIC_DRAW)
 gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,true,4,0)
 gl.bindBuffer(gl.ARRAY_BUFFER,original)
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
 const mesh=data(...await Promise.all(['form.bin','light.bin'].map(async path=>{
  const response=await fetch('./'+path+'?v=4')
  if(!response.ok)throw Error('Asset unavailable: '+path)
  return response.arrayBuffer()
 })))
 let draw,last,id=0,settings
 const loading=document.querySelector("#loading")
 if(loading)canvas.style.visibility="hidden"
 const worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
 const status=document.querySelector('#status')
 worker.postMessage({mesh:[mesh[0].subarray(0,-52),mesh[1].subarray(0,-6),mesh[3],mesh[4]]})
 worker.onmessage=({data})=>{
  if(data.id!==id)return
  mesh[0].set(data.buffer)
  draw(last,data.buffer)
  canvas.style.visibility="visible"
  if(loading)loading.hidden=true
  if(data.done)status.textContent='已完成'
 }
 worker.onerror=()=>{status.textContent='计算失败';if(loading)loading.textContent='布料计算失败，请刷新页面'}
 
 async function recover(){
  await new Promise(resolve=>setTimeout(resolve,700))
  const next=canvas.cloneNode();canvas.replaceWith(next);canvas=next;
  try{draw=webgl(mesh)}catch{document.querySelector('#loading').hidden=false;document.querySelector('#loading').textContent='图形设备已断开，请刷新页面';return}
  document.querySelector('#engine').textContent='WebGL 2';if(last)draw(last)
 }
 try{draw=await gpu(mesh,recover)}catch(e){console.warn(e);draw=webgl(mesh);document.querySelector('#engine').textContent='WebGL 2'}
 return ({angle,tilt,zoom,color,type,gloss,tension,height,cx,cz,gaps,baseZoom=zoom,panX=0,panY=0})=>{
  if(settings!==type+'_'+tension){
   settings=type+'_'+tension
   status.textContent='计算中…'
   worker.postMessage({tension,type,id:++id})
  }
  const d=Math.min(devicePixelRatio,2)
  const w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  camera.aspect=w/h
  const distance=(baseZoom<1.5&&h/d<550?53:47.9)*Math.max(1,.56/camera.aspect)/baseZoom
  camera.zoom=zoom/baseZoom
  camera.setViewOffset(w,h,-panX*d,-panY*d,w,h)
  camera.position.set(cx+distance*Math.sin(angle),height+tilt*distance,cz+distance*Math.cos(angle))
  camera.lookAt(cx,height,cz);camera.updateMatrixWorld();camera.updateProjectionMatrix()
  draw(last=new Float32Array([...camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements,...camera.position.toArray(),1,...color,1,type,gloss,1,gaps?1:0]))
 }
}
