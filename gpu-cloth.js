import {steps as iterations} from './iterations.js'
import {springs,panels,shell} from './cloth-kernels.js'

// Store the two orientations of each spring in the order of the CPU
// accumulation. Use integer views for indices in the mixed WGSL records.
function topology(net){
 const {initial,normal,mobility,collar,bodyCount,degree,threads,edges,total}=net
 const n=initial.length/3,rows=new Uint32Array(n+1),seamRows=rows.slice()
 for(let p=0;p<2*total;p++)rows[edges[p]+1]++
 for(const links of threads)for(let p=0;p<links.length;p+=7)
  for(let k=0;k<3;k++)seamRows[links[p+k]/3+1]++
 for(let i=0;i<n;i++){rows[i+1]+=rows[i];seamRows[i+1]+=seamRows[i]}
 const nodes=new Float32Array(n*12),offsets=new Uint32Array(nodes.buffer)
 const start=new Float32Array(4*n)
 for(let i=0;i<n;i++){
  const a=12*i
  for(let k=0;k<3;k++){
   start[4*i+k]=nodes[a+k]=initial[3*i+k]
   nodes[a+4+k]=normal[3*i+k]
  }
  start[4*i+3]=degree[i] ? .62/degree[i] : 0
  nodes[a+3]=mobility[i]
  nodes[a+7]=(i>=bodyCount?.017:.055)+.08*collar[i]
  offsets[a+8]=rows[i];offsets[a+9]=rows[i+1]
  offsets[a+10]=seamRows[i];offsets[a+11]=seamRows[i+1]
 }
 const links=new Float32Array(rows[n]*4),indices=new Uint32Array(links.buffer)
 for(let e=0;e<total;e++)for(let k=0;k<2;k++){
  const a=4*rows[edges[2*e+k]]++
  indices[a]=edges[2*e+1-k]
  links[a+1]=net.length[e];links[a+2]=net.takeup[e];links[a+3]=net.weight[e]
 }
 const seams=new Float32Array(Math.max(1,seamRows[n])*8),ids=new Uint32Array(seams.buffer)
 for(const data of threads)for(let p=0;p<data.length;p+=7){
  const s=data[p+3],t=data[p+4]
  for(let k=0;k<3;k++){
   const a=8*seamRows[data[p+k]/3]++
   for(let j=0;j<3;j++)ids[a+j]=data[p+j]/3
   seams[a+3]=k===0?s-t:k===1?-s:t
   seams[a+4]=s;seams[a+5]=t;seams[a+6]=data[p+5];seams[a+7]=data[p+6]
  }
 }
 return {nodes,links,seams,start}
}

function packSheet({P,dt,cols,edges,K,rest}){
 const n=P.length/3,start=new Float32Array(4*n)
 const data=new Float32Array(n*8*3),ids=new Uint32Array(data.buffer),next=new Uint8Array(n)
 for(let i=0;i<n;i++){
  for(let k=0;k<3;k++)start[4*i+k]=P[3*i+k]
  if(i>=cols && i<n-cols && i%cols && i%cols!==cols-1)start[4*i+3]=dt[Math.floor(i/cols)]
 }
 for(let t=0;t<K.length;t++)for(let k=0;k<2;k++){
  const i=edges[5*t+k]/3,a=3*(i*8+next[i]++)
  ids[a]=edges[5*t+1-k]/3
  data[a+1]=rest[t];data[a+2]=K[t]
 }
 return {start,data}
}

function packShell(surface,{row,col,K,C,area,anchor,step,warm}){
 const n=area.length,rows=new Float32Array((n+1)*8),offset=new Uint32Array(rows.buffer)
 const data=new Float32Array(col.length*3),index=new Uint32Array(data.buffer)
 const start=new Float32Array(4*n)
 for(let i=0;i<n;i++){
  const a=8*i
  for(let k=0;k<3;k++)start[4*i+k]=rows[a+k]=surface[3*i+k]
  rows[a+3]=anchor[i];rows[a+4]=warm[i];rows[a+5]=step[i];rows[a+6]=area[i]
  offset[a+7]=row[i]
 }
 offset[n*8+7]=row[n]
 for(let e=0;e<col.length;e++){
  index[3*e]=col[e];data[3*e+1]=K[e];data[3*e+2]=C[e]
 }
 return {start,rows,data}
}

export async function createCompute(network,mode){
 if(mode==='cpu'||!navigator.gpu)return null
 const adapter=await navigator.gpu.requestAdapter()
 if(!adapter)return null
 const info=adapter.info
 const software=info?.isFallbackAdapter||adapter.isFallbackAdapter||/swiftshader|llvmpipe/i.test(info?.architecture)
 if(software && mode!=='gpu')return null
 const device=await adapter.requestDevice()
 try{return computeDevice(device,network,software?'software':'gpu')}
 catch(error){device.destroy();throw error}
}

function computeDevice(device,network,backend){
 const {queue}=device
 let failure
 device.lost.then(e=>{failure=Error(e.message||'Compute device lost')})
 device.onuncapturederror=e=>{failure=e.error}
 // Scope both allocation and encoding. A validation error otherwise can
 // leave a valid-looking mapped buffer of zeros on some implementations.
 async function checked(run){
  if(failure)throw failure
  for(const kind of ['out-of-memory','internal','validation'])device.pushErrorScope(kind)
  let result,errors
  try{result=await run()}
  finally{errors=await Promise.all([device.popErrorScope(),device.popErrorScope(),device.popErrorScope()])}
  const error=failure||errors.find(Boolean)
  if(error)throw error
  return result
 }
 const {STORAGE,COPY_DST,COPY_SRC,MAP_READ,UNIFORM}=GPUBufferUsage
 const rw=STORAGE|COPY_DST|COPY_SRC
 const alloc=(size,usage=rw)=>device.createBuffer({size,usage})
 function upload(data,usage=STORAGE|COPY_DST){
  const b=alloc(data.byteLength,usage)
  queue.writeBuffer(b,0,data)
  return b
 }
 async function pipeline(module,entryPoint,bindings){
  const p=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint}})
  const groups=[0,1].map(i=>{
   const entries=[]
   bindings(i).forEach((buffer,binding)=>{
    if(buffer)entries.push({binding,resource:{buffer}})
   })
   return device.createBindGroup({layout:p.getBindGroupLayout(0),entries})
  })
  return (pass,i,n)=>{
   pass.setPipeline(p)
   pass.setBindGroup(0,groups[i%2])
   pass.dispatchWorkgroups(Math.ceil(n/64))
  }
 }
 // Bounded submissions allow cancellation and give the render queue
 // opportunities to run. Only phase boundaries require a mapped copy.
 async function run(steps,batch,active,encode){
  for(let first=0;first<steps;first+=batch){
   if(!active())return false
   const cmd=device.createCommandEncoder(),pass=cmd.beginComputePass()
   for(let i=first;i<Math.min(first+batch,steps);i++)encode(pass,i)
   pass.end()
   queue.submit([cmd.finish()])
   await queue.onSubmittedWorkDone()
   if(failure)throw failure
  }
  return active()
 }
 const n=network.initial.length/3,bytes=16*n
 let body,sheet,read,velocity,material,relaxation,initial
 let integrate,panel,membrane,bend,curvature
 async function initialize(chart,operatorSize){
  const {nodes,links,seams,start}=topology(network)
  const contacts=upload(nodes),springsBuffer=upload(links),threads=upload(seams)
  material=alloc(16,COPY_DST|UNIFORM)
  velocity=alloc(bytes)
  body=[alloc(bytes),alloc(bytes)]
  initial=upload(start,COPY_SRC|COPY_DST)
  const sheetBytes=chart.P.length/3*16
  const chartPoints=[alloc(sheetBytes),alloc(sheetBytes)]
  const sheetLinks=alloc(chart.P.length/3*8*12),obstacle=upload(chart.obstacle)
  sheet={points:chartPoints,links:sheetLinks}
  read=alloc(bytes+sheetBytes,MAP_READ|COPY_DST)
  const weights=alloc(operatorSize*12),rows=alloc((n+1)*32),curl=alloc(bytes)
  relaxation={rows,weights}
  const module=code=>device.createShaderModule({code})
  const shellModule=module(shell)
  const shellBindings=i=>[body[i],body[1-i],velocity,contacts,rows,weights,curl]
  ;[integrate,panel,membrane,curvature,bend]=await Promise.all([
   pipeline(module(springs),'integrate',i=>[body[i],body[1-i],velocity,contacts,springsBuffer,threads,material]),
   pipeline(module(panels(chart)),'panel',i=>[chartPoints[i],chartPoints[1-i],velocity,sheetLinks,obstacle]),
   pipeline(shellModule,'membrane',shellBindings),
   pipeline(shellModule,'curvature',i=>[body[i],null,null,null,rows,weights,curl]),
   pipeline(shellModule,'bend',shellBindings)
  ])
 }
 async function download(parts,active){
  const cmd=device.createCommandEncoder()
  let offset=0
  for(const [buffer] of parts){
   cmd.copyBufferToBuffer(buffer,0,read,offset,buffer.size)
   offset+=buffer.size
  }
  queue.submit([cmd.finish()])
  await read.mapAsync(GPUMapMode.READ,0,offset)
  try{
   if(!active())return false
   const values=new Float32Array(read.getMappedRange(0,offset))
   let a=0
   for(const [,out] of parts){
    for(let i=0;i<out.length;i+=3,a+=4){
     const x=values[a],y=values[a+1],z=values[a+2]
     if(!(Math.max(Math.abs(x-out[i]),Math.abs(y-out[i+1]),Math.abs(z-out[i+2]))<1))
      throw Error('Unstable cloth compute result')
     out[i]=x;out[i+1]=y;out[i+2]=z
    }
   }
   return true
  }finally{read.unmap()}
 }
 async function fit(pos,chart,shrink,fabric,active){
  return checked(async()=>{
   if(!integrate)await initialize(chart,network.operatorSize)
   if(!active())return false
   const packed=packSheet(chart)
   queue.writeBuffer(material,0,new Float32Array([shrink,fabric.stretch,0,0]))
   queue.writeBuffer(sheet.points[0],0,packed.start)
   queue.writeBuffer(sheet.links,0,packed.data)
   const cmd=device.createCommandEncoder()
   cmd.copyBufferToBuffer(initial,0,body[0],0,bytes)
   cmd.clearBuffer(velocity)
   queue.submit([cmd.finish()])
   if(!await run(iterations.body,24,active,(pass,i)=>integrate(pass,i,n)))return false
   const reset=device.createCommandEncoder()
   reset.clearBuffer(velocity)
   queue.submit([reset.finish()])
   if(!await run(iterations.panel,96,active,(pass,i)=>panel(pass,i,chart.P.length/3)))return false
   return download([[body[iterations.body%2],pos],[sheet.points[iterations.panel%2],chart.P]],active)
  })
 }
 async function relax(surface,operator,active){
  return checked(async()=>{
   const {rows,data,start}=packShell(surface,operator)
   queue.writeBuffer(body[0],0,start)
   queue.writeBuffer(velocity,0,start)
   queue.writeBuffer(relaxation.rows,0,rows)
   queue.writeBuffer(relaxation.weights,0,data)
   if(!await run(iterations.membrane,38,active,(pass,i)=>membrane(pass,i,n)))return false
   if(!await run(iterations.bend,14,active,(pass,i)=>{curvature(pass,i+iterations.membrane,n);bend(pass,i+iterations.membrane,n)}))return false
   return download([[velocity,surface]],active)
  })
 }
 return {fit,relax,backend,dispose:()=>device.destroy()}
}
