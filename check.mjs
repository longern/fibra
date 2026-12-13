import {readFileSync} from 'node:fs'
import {createSolver} from './elastic.js'
const bytes=readFileSync('public/form.bin')
const file=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
const [a,i,b,j]=new Uint32Array(file,0,4)
const vertices=new Float32Array(file,16,a*13)
const solver=createSolver(vertices,new Uint32Array(file,16+a*52),b,j)
console.log(a,i,b,j,solver.total)
for(const t of [0,1,0]){
 console.time('simulation')
 solver.advance(t,0,120)
 console.timeEnd('simulation')
 const zones=[[],[],[]]
 solver.height.forEach((h,i)=>{
  const [x,y,z]=vertices.subarray(13*i,13*i+3)
  if(!Number.isFinite(h)||h<0)throw Error('invalid contact')
  if(z>1&&Math.abs(x)<.15&&y>4.55&&y<5.8)zones[0].push(h)
  if(z>.7&&Math.abs(x)<1.45&&y>.9&&y<2.2)zones[1].push(h)
  zones[2].push(h)
 })
 console.log(t,zones.map(ar=>[ar.reduce((a,b)=>a+b,0)/ar.length,ar.reduce((a,b)=>Math.max(a,b),0)]))
}
