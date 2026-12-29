// Shift the local sampling window with a rigid ornament. This uses the same
// bicubic sampler as S1. No scaling or resampling of a finished frame.
import {makeInk} from '../../S1/v007/ink.mjs'
export function cel({g},art,path,pivot,shift,angle=0){
 const [x,y]=shift.map(Math.round)
 const local={
  save:()=>g.save(),restore:()=>g.restore(),
  translate:(a,b)=>g.translate(a,b),rotate:t=>g.rotate(t),
  clip:p=>g.clip(p),drawImage:(...args)=>g.drawImage(...args),
  set imageSmoothingEnabled(v){g.imageSmoothingEnabled=v},
  setTransform:(a,b,c,d,e,f)=>g.setTransform(a,b,c,d,e+2*x,f+2*y)
 }
 g.save()
 g.translate(x,y)
 makeInk(local).cel(art,path,pivot,[shift[0]-x,shift[1]-y],angle)
 g.restore()
}
