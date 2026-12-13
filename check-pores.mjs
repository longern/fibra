// Exercise the same material coordinates and packed cell lookup as the
// fragment shaders, including faces of adjacent fingers and toes.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cell,origin,scale,textureWidth,poreGrid,pitch,margin} from './pores.js'

const bytes=readFileSync('public/pores.bin')
const file=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
const points=new Uint16Array(file)
const {pixels,width,height}=poreGrid(file)
assert.equal(width,textureWidth)
assert(height<=2048)
const [nx,ny,nz]=cell
const centre=i=>[0,1,2].map(k=>points[i+k]/3500-[3.5,7,1][k])
function normal(i){
 const code=points[i+3]
 const x=(code%256)/127.5-1,y=(code>>8)/127.5-1,z=1-Math.abs(x)-Math.abs(y)
 const fold=Math.max(0,-z)
 const a=x-Math.sign(x)*fold,b=y-Math.sign(y)*fold
 return [a,b,z].map(x=>x/Math.hypot(a,b,z))
}
function lookup(p){
 const [x,y,z]=p.map((v,k)=>Math.floor((v+origin[k])*scale))
 assert(x>=0&&x<nx&&y>=0&&y<ny&&z>=0&&z<nz)
 const a=4*(x+nx*(y+ny*z))
 const first=4*(pixels[a]+textureWidth*pixels[a+1])
 const end=first+4*pixels[a+2]
 assert(first>=4*nx*ny*nz&&end<=pixels.length)
 return [first,end]
}
const regions={hands:[],thighs:[],body:[]}
const surface=[]
for(let i=0;i<points.length;i+=4){
 const p=centre(i),n=normal(i)
 // A pixel on the far side of a cell boundary must see the same pore.
 for(const side of [-1,1])for(let k=0;k<3;k++){
  const q=p.slice()
  q[k]+=side*(margin-.0001)
  const [first,end]=lookup(q)
  let found=false
  for(let j=first;j<end;j+=4)
   if(pixels[j]===points[i]&&pixels[j+1]===points[i+1]&&pixels[j+2]===points[i+2])found=true
  assert(found,'pore clipped by lookup grid')
 }
 surface.push({p,n})
}
// A balanced spatial hash avoids comparing all pairs.
const bins=new Map()
for(const {p,n} of surface){
 const [x,y,z]=p.map(x=>Math.floor(x/pitch))
 const key=x+256*y+131072*z
 if(!bins.has(key))bins.set(key,[])
 bins.get(key).push({p,n})
}
for(const {p,n} of surface){
 const [x,y,z]=p.map(v=>Math.floor(v/pitch))
 let min=Infinity
 for(let a=x-1;a<=x+1;a++)for(let b=y-1;b<=y+1;b++)for(let c=z-1;c<=z+1;c++){
  const list=bins.get(a+256*b+131072*c)
  if(!list)continue
  for(const {p:q,n:m} of list){
   if(p===q||m[0]*n[0]+m[1]*n[1]+m[2]*n[2]<.5)continue
   min=Math.min(min,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]))
  }
 }
 assert(min>.8*pitch,'overlapping loops on the same surface')
 const zone=p[1]<1.6&&p[1]>-.35?(Math.abs(p[0])>1.68?'hands':'thighs'):'body'
 regions[zone].push(min)
}
for(const [zone,values] of Object.entries(regions)){
 values.sort((a,b)=>a-b)
 const median=values[Math.floor(values.length/2)]
 assert(values.length>100)
 assert(Math.abs(median-pitch)<.07*pitch,'pitch changed on '+zone)
 assert(values[Math.floor(values.length*.05)]>.8*pitch,'crowding on '+zone)
 console.log({zone,count:values.length,medianMm:(median*100).toFixed(2)})
}
