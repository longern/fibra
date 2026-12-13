// The GPU and WebGL paths use the same +X,-X,+Y,-Y,+Z,-Z face order.
// Offline filtering lets a rough surface use a single trilinear lookup.
export const faceSize=128, mipLevels=7
export function* probeLevels(bytes){
 let offset=0
 for(let mip=0;mip<mipLevels;mip++){
  const side=faceSize>>mip, length=side*side*4*6
  yield {mip,side,texels:new Uint8Array(bytes,offset,length)}
  offset+=length
 }
 if(offset!==bytes.byteLength)throw Error('Unexpected studio probe size')
}
