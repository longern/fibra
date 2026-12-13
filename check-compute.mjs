// Browser integration checks using the bundled worker and the real mesh.
// All routes, including the binary comparison result, stay in Playwright.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {build} from 'vite'

export async function openCompute({failRead=false}={}){
 const bundle=await build({configFile:false,logLevel:'error',build:{write:false,rollupOptions:{input:'worker.js'}}})
 // Inject only into the in-memory test bundle. Fail after the GPU
 // panel transfer, when the CPU must discard partial state and restart.
 const fault=`{
  let count=0
  const map=GPUBuffer.prototype.mapAsync
  GPUBuffer.prototype.mapAsync=function(...args){
   if(++count===2)throw Error('simulated read failure')
   return map.apply(this,args)
  }
 }\n`
 const code=(failRead?fault:'')+bundle.output.find(f=>f.isEntry).code
 const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:process.env.HARDWARE ? [] : ['--enable-unsafe-webgpu','--enable-features=Vulkan',
   '--use-vulkan=swiftshader','--enable-unsafe-swiftshader','--use-angle=swiftshader']
 })
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  let output,triggered=false
  page.on('console',msg=>{
   if(msg.text().includes('simulated read failure'))triggered=true
   console.log(msg.text())
  })
  await page.route('**/*',route=>{
   const f=new URL(route.request().url()).pathname.slice(1)
   if(!f)return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
   if(f==='worker.js')return route.fulfill({contentType:'application/javascript',body:code})
   if(f==='form.bin'||f==='caster.bin')return route.fulfill({path:'public/'+f})
   if(f==='output'){
    const b=route.request().postDataBuffer()
    output=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
   }
   return route.fulfill({status:204})
  })
  await page.goto('https://fibra.test/')
  await page.evaluate(async()=>{
   const [file,proxy]=await Promise.all(['form','caster'].map(f=>fetch('/'+f+'.bin').then(r=>r.arrayBuffer())))
   const [n,l,b,j]=new Uint32Array(file,0,4)
   const v=new Float32Array(file,16,n*13),idx=new Uint32Array(file,16+52*n,l)
   const worker=new Worker('/worker.js',{type:'module'})
   worker.postMessage({mode:'gpu',mesh:[v,idx,b,j],proxy:new Uint32Array(proxy)})
   let sequence=0
   window.solve=async({type,tension,interrupt})=>{
    if(interrupt){
     worker.postMessage({id:++sequence,type,tension:.127})
     await new Promise(resolve=>setTimeout(resolve,150))
    }
    const id=++sequence
    const start=performance.now()
    const result=await new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>reject(Error('compute timeout')),180000)
     worker.onerror=e=>reject(Error(e.message))
     worker.onmessage=({data})=>{
      clearTimeout(timeout)
      if(data.id!==id)return reject(Error('stale solve'))
      resolve(data)
     }
     worker.postMessage({type,tension,id})
    })
    const ms=Math.round(performance.now()-start)
    if(!result.ground.some(x=>x))throw Error('missing ground shadow')
    await fetch('/output',{method:'POST',body:result.buffer})
    return {ms,backend:result.backend}
   }
  })
  async function run(type,tension,interrupt=false){
   output=undefined
   const meta=await page.evaluate(job=>window.solve(job),{type,tension,interrupt})
   if(failRead){
    assert(triggered,'did not reach the second GPU readback')
    assert.equal(meta.backend,'cpu')
   }else{
    assert(['gpu','software'].includes(meta.backend),'unexpected CPU fallback')
    if(process.env.HARDWARE)assert.equal(meta.backend,'gpu')
   }
   assert(output)
   return {buffer:output,...meta}
  }
  return {run,close:()=>browser.close()}
 }catch(error){
  await browser.close()
  throw error
 }
}

export function compare(cpu,{buffer,ms,backend}){
 assert.equal(buffer.length,cpu.length)
 let peak=0,squared=0
 for(let p=6;p<cpu.length;p+=13){
  const d=100*Math.hypot(cpu[p]-buffer[p],cpu[p+1]-buffer[p+1],cpu[p+2]-buffer[p+2])
  peak=Math.max(peak,d)
  squared+=d*d
 }
 const rms=Math.sqrt(13*squared/cpu.length)
 console.log({backend,ms,maxMm:peak,rmsMm:rms})
 assert(peak<.25 && rms<.01,'GPU solve diverged from CPU reference')
}
