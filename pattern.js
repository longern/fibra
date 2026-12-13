export const widths=[[-.20,.14],[.10,.20],[.34,.35],[.62,.54],[.9,.69],[1.10,.88],[1.57,1.29],[2.65,1.22],[3.44,1.27],
  [4.4,1.38],[5.18,1.54],[5.7,1.24],[6.49,.68]]
export const seatWidths=[[.02,.16],[.45,.28],[.95,.61],[1.50,.97],[2.35,1.08],[3.18,1.05]]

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
