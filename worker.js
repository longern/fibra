import {createSolver} from './elastic.js'
let solver,timer
onmessage=({data})=>{
 if(data.mesh){solver=createSolver(...data.mesh);return}
 clearTimeout(timer)
 const {tension,type,id}=data
 let left=120
 function step(){
  solver.advance(tension,type,10)
  left-=10
  if(left===100||left===60||left===0){
   const buffer=solver.result()
   postMessage({buffer,id,done:left===0},[buffer.buffer])
  }
  if(left)timer=setTimeout(step,0)
 }
 step()
}
