import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cutSleeves,sewnEdge} from './sleeve.js'
import {createSolver} from './elastic.js'

const {buffer,byteOffset}=readFileSync('public/form.bin')
const [count,indexCount,bodyCount,limit]=new Uint32Array(buffer,byteOffset,4)
const vertices=new Float32Array(buffer,byteOffset+16,count*13)
const indices=new Uint32Array(buffer,byteOffset+16+count*52,indexCount)
const pattern=cutSleeves(vertices,indices,limit)
const p=new Float32Array(count*3)
for(let i=0;i<count;i++)p.set(vertices.subarray(i*13,i*13+3),3*i)
const {links,pull}=sewnEdge(pattern.seam,indices,limit,p,new Float32Array(count))

// Each endpoint of an embedded segment is on a mesh edge. Walk the
// resulting graph to detect broken stitches, branches or extra cuffs.
const graph=new Map()
function connect(a,b){
 if(!graph.has(a))graph.set(a,[])
 graph.get(a).push(b)
}
function trace(thread){
 for(let e=0;e<thread.length;e+=7){
  const [a,b,c]=thread.subarray(e,e+3)
  const key=j=>Math.min(a,j)*p.length+Math.max(a,j)
  connect(key(b),key(c));connect(key(c),key(b))
 }
 const ends=[]
 for(const [key,neighbors] of graph){
  assert(neighbors.length<=2,'branched thread')
  if(neighbors.length===1)ends.push(key)
 }
 return ends
}
const ends=trace(links)
assert.equal(ends.length,4,'two endpoints per sleeve')
function point(key){
 const i=Math.floor(key/p.length),j=key%p.length
 const t=pattern.seam[i]/(pattern.seam[i]-pattern.seam[j])
 return [0,1,2].map(k=>p[i+k]+t*(p[j+k]-p[i+k]))
}
for(const side of [-1,1]){
 let key=ends.find(k=>point(k)[0]*side>0 && point(k)[1]>5.25)
 assert.notEqual(key,undefined,'missing underarm seam')
 let wrist=0,tip
 while(key!==undefined){
  const [x,y,z]=tip=point(key)
  assert(x*side>1.6 && x*side<2.62,'seam left the sleeve')
  if(y>2.3 && y<4.8)assert(x*side<2.30,'seam left medial side')
  const next=graph.get(key).find(k=>graph.has(k))
  if(next!==undefined && (y<1.6)!==(point(next)[1]<1.6))wrist++
  graph.delete(key)
  key=next
 }
 assert.equal(wrist,1,'seam must cross the wrist once')
 assert(tip[1]<.65 && tip[2]>1.98,'seam must reach the thumb')
}
assert.equal(graph.size,0,'unconnected seam loop')
// Each fourchette has one continuous U-shaped seam, from the root,
// around the tapered end and back to the web on the same finger.
const {glove}=pattern
const strips=sewnEdge(glove.seam,indices,limit,p,new Float32Array(count),glove)
const stripEnds=trace(strips.links),sides=new Uint8Array(9)
assert.equal(stripEnds.length,32,'two ends for each of sixteen side strips')
for(const start of stripEnds){
 if(!graph.has(start))continue
 let key=start,min=Infinity,side=0,first,last,tag
 while(key!==undefined){
  const i=Math.floor(key/p.length)/3,j=key%p.length/3
  tag??=glove.digit[i]
  assert(tag && tag===glove.digit[i] && tag===glove.digit[j],'seam jumped across a finger gap')
  const s=glove.uv[5*i+2]
  first??=s;last=s;min=Math.min(min,s)
  const sign=Math.sign(glove.uv[5*i])
  if(s>.12){
   assert(!side || side===sign,'side strip crosses palm or back')
   side=sign
  }
  const next=graph.get(key).find(k=>graph.has(k))
  graph.delete(key)
  key=next
 }
 assert(min<.08 && Math.min(first,last)>.44,'incomplete finger seam')
 sides[tag]|=side<0?1:2
}
assert.equal(graph.size,0,'stray seam around a finger')
assert(sides.slice(1).every(mask=>mask===3),'missing finger side strip')
const force=new Float32Array(p.length)
pull(p,force,.18,1)
strips.pull(p,force,.18,1)
for(let k=0;k<3;k++){
 let sum=0
 for(let i=k;i<force.length;i+=3)sum+=force[i]
 assert(Math.abs(sum)<1e-6,'thread generates net external force')
}

// Keep the flat cutting dimensions and fabric identical, removing only
// the line elasticity. Both sides of the wrist must respond.
function fit(sleeves){
 const solver=createSolver(vertices,indices,bodyCount,limit,sleeves)
 for(let step=0;step<12;step++)solver.advance(.72,0,10)
 return solver.result()
}
const noThread=glove.seam.slice()
for(let i=2;i<noThread.length;i+=3)noThread[i]=0
const sewn=fit(pattern),free=fit({...pattern,seam:new Float32Array(pattern.seam.length)})
const plain=fit({...pattern,glove:{...glove,seam:noThread}})
const response=new Float32Array(8)
for(let i=0;i<count;i++){
 const a=13*i+6,k=glove.digit[i]-1
 if(k<0)continue
 const d=100*Math.hypot(sewn[a]-plain[a],sewn[a+1]-plain[a+1],sewn[a+2]-plain[a+2])
 response[k]=Math.max(response[k],d)
}
console.log({fingerThreadMaxMm:Array.from(response,d=>Number(d.toFixed(3)))})
assert(response.every(d=>d>.001 && d<1),'finger stitching no longer transmits tension')
for(const side of [-1,1]){
 const maximum=[0,0,0]
 for(let i=0;i<count;i++){
  const a=13*i+6,y=vertices[a-5]
  if(side*vertices[a-6]<0 || pattern.seam[3*i+2]<.2 || Math.abs(pattern.seam[3*i])>.10)continue
  const d=100*Math.hypot(sewn[a]-free[a],sewn[a+1]-free[a+1],sewn[a+2]-free[a+2])
  const region=y<1.3?0:y<1.8?1:2
  maximum[region]=Math.max(maximum[region],d)
 }
 assert(maximum.every(d=>d>.01 && d<1),'lost coupling or unstable thread')
 console.log({side,thumbWristArmMaxMm:maximum.map(d=>d.toFixed(3))})
}
