import {steps as iterations} from './iterations.js'
import {groundLight} from './ground.js'
import {createSolver} from './elastic.js'
import {createCompute} from './gpu-cloth.js'
import {garmentDistance} from './proximity.js'

let solver,proxy,mode,compute,pending,current,running=false
// Keep the last pair for A/B comparisons. Jobs share mutable GPU buffers,
// so wait for the previous batch to retire before starting a new solve.
const recent=new Map()
const pause=()=>new Promise(resolve=>setTimeout(resolve,0))

async function solve({type,tension},active){
 if(compute!==null){
  try{
   if(!compute)compute=await createCompute(solver.network,mode)
   if(!active())return
   if(compute){
    const buffer=await solver.accelerate(compute,tension,type,active)
    if(buffer)return {buffer,backend:compute.backend}
    return
   }
  }catch(error){
   console.warn('WebGPU cloth failed, restarting on CPU',error.message)
   compute?.dispose()
   compute=null
  }
 }
 for(let step=0;step<iterations.body;step+=6){
  if(!active())return
  solver.advance(tension,type,Math.min(6,iterations.body-step),step===0)
  await pause()
 }
 const job=solver.finish()
 while(active()){
  const result=job.next()
  if(result.done)return {buffer:result.value,backend:'cpu'}
  await pause()
 }
}
function show(key,result){
 recent.delete(key)
 recent.set(key,result)
 if(recent.size>2)recent.delete(recent.keys().next().value)
 postMessage({id:current.id,...result})
}
async function pump(){
 running=true
 try{
  while(pending){
   const job=pending
   pending=null
   const active=()=>job===current
   const result=await solve(job,active)
   if(result&&active()){
    result.ground=groundLight(result.buffer,proxy)
    if(job.type===4)result.distance=garmentDistance(result.buffer)
    show(job.key,result)
   }
  }
 }finally{running=false}
}
onmessage=({data})=>{
 if(data.mesh){
  proxy=data.proxy
  mode=data.mode
  solver=createSolver(...data.mesh)
  return
 }
 data.key=data.type+'_'+data.tension
 current=data
 if(recent.has(data.key)){
  pending=null
  show(data.key,recent.get(data.key))
  return
 }
 pending=data
 if(!running)pump().catch(error=>{setTimeout(()=>{throw error})})
}
