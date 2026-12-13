// A compact list of nearby pore centres per 10 mm cell. All distances
// use the undeformed garment, so a pore travels with its material point.
export const cell=[64,176,40],origin=[3.2,7,1],scale=10,textureWidth=1024
export const pitch=.070,margin=.081
export function poreGrid(file){
 const points=new Uint16Array(file)
 const [nx,ny,nz]=cell
 const size=nx*ny*nz,counts=new Uint16Array(size)
 if(!points.length||points.length%4)throw Error('Invalid pore data')
 function visit(add){
  const lo=[],hi=[]
  for(let i=0;i<points.length;i+=4){
   for(let k=0;k<3;k++){
    const x=points[i+k]/3500-[3.5,7,1][k]+origin[k]
    lo[k]=Math.max(0,Math.floor((x-margin)*scale))
    hi[k]=Math.min(cell[k]-1,Math.floor((x+margin)*scale))
   }
   for(let z=lo[2];z<=hi[2];z++)for(let y=lo[1];y<=hi[1];y++)
    for(let x=lo[0];x<=hi[0];x++)add(x+nx*(y+ny*z),i)
  }
 }
 visit(id=>counts[id]++)
 const next=new Uint32Array(size)
 let used=size
 for(let j=0;j<size;j++){next[j]=used;used+=counts[j]}
 const height=Math.ceil(used/textureWidth)
 const pixels=new Uint16Array(textureWidth*height*4)
 for(let j=0;j<size;j++){
  pixels[4*j]=next[j]%textureWidth
  pixels[4*j+1]=Math.floor(next[j]/textureWidth)
  pixels[4*j+2]=counts[j]
 }
 visit((id,i)=>{
  const a=4*next[id]++
  for(let k=0;k<4;k++)pixels[a+k]=points[i+k]
 })
 return {pixels,width:textureWidth,height}
}
