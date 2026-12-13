// Signed distance on the unfolded hip chart, half width in decimetres.
// The short central run follows the two inseams through the gusset.
export const hipY=1.85,hipZ=.38
export const widths=[
 [-4.16,1.15],[-3.1,1.20],[-2.36,1.22],[-1.56,1.12],[-1.11,.94],
 [-.85,.81],[-.66,.62],[-.49,.395],[-.36,.225],[-.20,.118],[-.04,.087],
 [.12,.087],[.28,.151],[.46,.26],[.65,.435],[.94,.77],[1.31,1.29],
 [2.37,1.22],[3.16,1.27],[4.12,1.38],[4.90,1.54],[5.42,1.24],[6.21,.68]
]
// A rounded change of slope at each notch gives the cutting line and
// both rows of topstitching the same continuous tangent.
export function curve(pattern){
 let previous=0
 return pattern.map(([h,w],i)=>{
  const next=pattern[i+1]
  const slope=next?(next[1]-w)/(next[0]-h):-.20
  const change=slope-previous
  previous=slope
  return [h,change]
 })
}
export function cuttingWidth(pattern){
 const knots=curve(pattern)
 return h=>{
  let result=pattern[0][1]
  for(const [y,change] of knots){
   const d=h-y
   result+=change*(d<-.105?0:d>.105?d:(d+.105)**2/.42)
  }
  return result
 }
}
