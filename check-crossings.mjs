import assert from 'node:assert/strict'

// Check for transverse self-intersections. A closed surface with consistent
// winding can still have two unrelated patches crossing each other.
export function checkCrossings(vertices,indices,limit,offset){
 const point=i=>indices[i]*13+offset
 const bins=new Map(),seen=new Int32Array(limit/3)
 const boxes=new Float32Array(limit*2)
 function intersects(a,b,c,d,e){
  // Möller–Trumbore with an open segment (a,b) and triangle (c,d,e).
  const x=vertices[b]-vertices[a],y=vertices[b+1]-vertices[a+1],z=vertices[b+2]-vertices[a+2]
  const ux=vertices[d]-vertices[c],uy=vertices[d+1]-vertices[c+1],uz=vertices[d+2]-vertices[c+2]
  const vx=vertices[e]-vertices[c],vy=vertices[e+1]-vertices[c+1],vz=vertices[e+2]-vertices[c+2]
  const px=y*vz-z*vy,py=z*vx-x*vz,pz=x*vy-y*vx
  const det=ux*px+uy*py+uz*pz
  if(Math.abs(det)<1e-16)return false
  const sx=vertices[a]-vertices[c],sy=vertices[a+1]-vertices[c+1],sz=vertices[a+2]-vertices[c+2]
  const u=(sx*px+sy*py+sz*pz)/det
  if(u<0||u>1)return false
  const qx=sy*uz-sz*uy,qy=sz*ux-sx*uz,qz=sx*uy-sy*ux
  const v=(x*qx+y*qy+z*qz)/det
  if(v<0||u+v>1)return false
  const t=(vx*qx+vy*qy+vz*qz)/det
  return t>0&&t<1
 }
 function pierces(a,b,c,d,e,f){
  return intersects(a,b,d,e,f)||intersects(b,c,d,e,f)||intersects(c,a,d,e,f)
 }
 for(let i=0;i<limit;i+=3){
  const a=point(i),b=point(i+1),c=point(i+2)
  if(a===b||b===c||c===a)continue
  const k=2*i
  for(let j=0;j<3;j++){
   boxes[k+j]=Math.min(vertices[a+j],vertices[b+j],vertices[c+j])
   boxes[k+j+3]=Math.max(vertices[a+j],vertices[b+j],vertices[c+j])
  }
  // 6.25 mm spatial hash. Large cells can visit a pair more than once.
  for(let x=Math.floor(16*boxes[k]);x<=16*boxes[k+3];x++)
   for(let y=Math.floor(16*boxes[k+1]);y<=16*boxes[k+4];y++)
    for(let z=Math.floor(16*boxes[k+2]);z<=16*boxes[k+5];z++){
     const key=(x*512+y)*512+z
     if(!bins.has(key))bins.set(key,[])
     const cell=bins.get(key)
     for(const j of cell){
      if(seen[j/3]===i)continue
      seen[j/3]=i
      const l=2*j
      if(boxes[k]>boxes[l+3]||boxes[l]>boxes[k+3]||
         boxes[k+1]>boxes[l+4]||boxes[l+1]>boxes[k+4]||
         boxes[k+2]>boxes[l+5]||boxes[l+2]>boxes[k+5])continue
      const d=point(j),e=point(j+1),f=point(j+2)
      if(a===d||a===e||a===f||b===d||b===e||b===f||c===d||c===e||c===f)continue
      if(pierces(a,b,c,d,e,f)||pierces(d,e,f,a,b,c))
       assert.fail(`intersecting triangles ${i/3} and ${j/3} near ${vertices.slice(a,a+3)}`)
     }
     cell.push(i)
    }
 }
}
