import {groundLight} from './ground.js'
import {createSolver} from './elastic.js'
let solver,timer,proxy
onmessage=({data})=>{
 if(data.mesh){proxy=data.proxy;solver=createSolver(...data.mesh);return}
 clearTimeout(timer)
 const {tension,type,id}=data
 let left=120
 function step(){
  solver.advance(tension,type,10)
  left-=10
  if(left){timer=setTimeout(step,0);return}
  const buffer=solver.result()
  const ground=groundLight(buffer,proxy)
  postMessage({buffer,id,ground},[buffer.buffer,ground.buffer])
 }
 step()
}
