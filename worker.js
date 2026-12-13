import {groundLight} from './ground.js'
import {createSolver} from './elastic.js'
let solver,timer,proxy
// Keep the last pair for A/B comparisons. Structured cloning lets
// subsequent solves reuse the working arrays without touching a result.
const recent=new Map()
onmessage=({data})=>{
 clearTimeout(timer)
 if(data.mesh){recent.clear();proxy=data.proxy;solver=createSolver(...data.mesh);return}
 const {tension,type,id}=data
 const key=type+'_'+tension
 function show(result){
  recent.delete(key)
  recent.set(key,result)
  if(recent.size>2)recent.delete(recent.keys().next().value)
  postMessage({id,...result})
 }
 if(recent.has(key))return show(recent.get(key))
 let left=120,job
 function step(){
  if(left){
   solver.advance(tension,type,6,left===120)
   left-=6
   if(!left)job=solver.finish()
  }else{
   const {done,value}=job.next()
   if(done)return show({buffer:value,ground:groundLight(value,proxy)})
  }
  timer=setTimeout(step,0)
 }
 step()
}
