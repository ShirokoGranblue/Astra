// S2 v005. The back of the skull and the front plane turn at different
// rates. Keep the linework in each original cel at its native scale.
import {add,smooth,createCanvas,ImageData,Path2D,makeInk} from '../../S1/v007/ink.mjs'
import {cel} from './cel.mjs'
import {curve} from '../v002/pose.mjs'
import {readFileSync} from 'node:fs'

const blinks=new Map()
function eyes(n,open){
 const cel=n===52||n===53?'0032':(n>=9&&n<=12||n>=50&&n<=55)?'0034':null
 if(!cel)return open
 if(!blinks.has(cel)){
  const raw=readFileSync(new URL('../../S1/v007/lock/'+cel+'.rgba',import.meta.url))
  if(raw.length!==2048*1536*4)throw Error('Incomplete S1 eye exposure '+cel)
  const art=createCanvas(2048,1536)
  art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw),2048,1536),0,0)
  blinks.set(cel,art)
 }
 return blinks.get(cel)
}

const crown='M789 269 L848 274 L860 307 L860 341 L884 344 Q906 342 931 349 L934 330 L976 302 L1001 407 L971 431 L980 478 L963 508 L953 502 L934 497 L926 478 L919 480 L906 475 L886 461 L862 463 L866 498 Q836 507 823 511 L810 492 L823 461 L827 422 L824 400 L806 378 L775 362 L779 296Z'
const seamLock='M830 407 L847 416 L858 435 L879 458 L884 485 L883 511 L852 553 L832 550 L826 530 L800 513 L837 493 Q848 474 842 436Z'
const seamBack='M839 429 L880 447 L901 476 L918 474 L958 460 L966 506 L937 510 L909 483 L883 500 L863 509 Q838 507 823 511 L828 490 L839 461Z'
const lock='M830 407 L847 416 L858 435 L882 445 Q897 486 870 514 Q844 530 862 542 Q838 535 855 513 L865 497 L868 474 L856 460 L842 436Z'

// Keep S1's bicubic eye detail at subpixel offsets. The destination crop
// moves by the integer portion of the head excursion, so the remaining
// offset stays inside the sampler even at the furthest exposure.
function face({g},image,pos,tilt,mask=crown){
 const x=Math.round(pos[0]),y=Math.round(pos[1])
 const local={
  save:()=>g.save(),restore:()=>g.restore(),
  translate:(a,b)=>g.translate(a,b),rotate:t=>g.rotate(t),
  clip:p=>g.clip(p),drawImage:(...args)=>g.drawImage(...args),
  set imageSmoothingEnabled(v){g.imageSmoothingEnabled=v},
  setTransform:(a,b,c,d,e,f)=>g.setTransform(a,b,c,d,e+2*x,f+2*y)
 }
 g.save()
 g.translate(x,y)
 // Extra sampler bounds are unpainted moves. Limit the cut to the same outline.
 const path=new Path2D(mask)
 path.moveTo(755,242)
 path.moveTo(1021,531)
 makeInk(local).cel(image,path,[884,442],[pos[0]-x,pos[1]-y],tilt)
 g.restore()
}
// The eye and nose plane advances into the far fringe as the torso turns.
// The far eye ends under the temple lock. Both eyes share one drawing.
const features='M877 409 Q877 386 891 382 Q915 379 935 386 Q944 396 947 414 Q952 424 949 433 Q944 439 941 445 L935 450 L928 465 L917 473 Q894 465 885 455 L878 454 L876 431Z'
export function head(ink,p,art){
 const [tilt,u,v,lead,lift,yaw]=curve(p.n,[
  [0,.00546,.66,7.13,0,0,0],[7,.002,-1,3,-.65,-1,0],
  [13,-.016,-3,1,-2,-1.7,-.4],[18,-.011,-5,0,-1,-1.4,0],
  [22,.014,-7,-1,1.2,-.7,.6],[26,.049,-8,-3,3.8,.3,1.6],
  [31,.072,-8.5,-4,5.7,1.7,2.4],[36,.066,-6,-2.8,6,2.3,2.9],
  [42,.051,-2,-.4,4.8,2.1,2.6],[47,.037,.4,1.5,3.1,1.7,2.1],
  [52,.046,2,2.8,1.8,3,1.5],[57,.022,.6,1.6,1.2,1.7,.9],
  [63,.004,-1,-.4,.4,.6,.3],[71,-.003,-1,0,0,0,0]
 ])
 const pos=add(p.head,[lead,lift])
 const ct=Math.cos(tilt),st=Math.sin(tilt)
 const move=(x,y)=>[(x-884)*(ct-1)+(442-y)*st,(y-442)*(ct-1)+(x-884)*st]
 const tuft=ink.pen((x,y)=>{
  const t=smooth((347-y)/36)
  return add(add(pos,move(x,y)),[u*t,v*t])
 })
 tuft('M890 352 Q869 348 873 325 C877 300 912 294 920 312 Q924 319 920 324 C922 306 892 298 884 321 Q877 337 896 351Z','#dbd1ea','#b0a2c6',.96)
 tuft('M885 315 Q872 338 891 349 Q878 335 885 315Z','#b3a6c9')
 tuft('M875 323 Q885 297 910 304',null,'#f5edfa',1)
 const image=eyes(p.n,art)
 face(ink,image,pos,tilt)
 if(Math.abs(yaw)>.01){
  const {g}=ink
  g.save()
  g.translate(pos[0]+884,pos[1]+442)
  g.rotate(tilt)
  g.translate(-884,-442)
  g.clip(new Path2D(features))
  g.setTransform(2,0,0,2,0,0)
  face(ink,image,add(pos,[ct*yaw,st*yaw]),tilt,'M870 360 L956 360 L956 485 L870 485Z')
  g.restore()
 }
 // The strand at the join overlaps the lining of the near pauldron.
 // The foot of its mask recedes up the strand as the shoulder turns.
 const clear=smooth((p.n-1)/9)
 if(clear<1){
  const cut=ink.pen((x,y)=>add(pos,move(x,y)))
  const boundary=564-clear*104
  const clip=cut('M797 409 L897 409 L897 '+(boundary-38)+' C881 '+(boundary-17)+' 847 '+(boundary-5)+' 840 '+(boundary+14)+' L797 '+(boundary+24)+' Z')
  ink.within(clip,()=>cel(ink,art,seamLock,[884,442],pos,tilt))
  const edge=ink.pen((u,v)=>add(pos,move(u,v)))
  const lo=522-54*clear
  const back=edge('M824 404 L965 418 L964 '+(lo-3)+' Q930 '+(lo-2)+' 904 '+(lo-22)+' Q877 '+(lo+3)+' 824 '+lo+'Z')
  ink.within(back,()=>cel(ink,art,seamBack,[884,442],pos,tilt))
 }
 cel(ink,art,lock,[884,442],pos,tilt)
 ink.g.save();ink.g.globalAlpha=smooth((p.n-1)/8)
 const strand=ink.pen((x,y)=>add(add(pos,move(x,y)),[-4*smooth((y-460)/75)*smooth((p.n-8)/23),0]))
 strand('M871 458 Q872 486 856 502 C825 526 835 541 844 548 C832 531 862 521 875 500 Q884 479 875 456Z','#dfd4e9')
 strand('M872 466 Q870 490 860 499 C852 506 845 513 843 518 Q863 502 868 511 Q880 489 878 465Z','#e8dfee')
 strand('M885 474 Q882 499 864 517 C850 529 852 536 860 541 C849 538 844 527 857 516 Q877 498 880 479Z','#ded3e9')
 strand('M881 482 Q876 503 859 519 C850 529 853 536 859 540 C842 528 860 516 866 507Z','#f2ebf4')
 ink.g.restore()
 // Forelock briefly covers the inner rim of the far rosette.
 const front=ink.pen((x,y)=>add(add(pos,move(x,y)),[Math.max(0,yaw)*smooth((421-y)/33),0]))
 const veil=ink.pen((x,y)=>add(add(pos,move(x,y)),[Math.max(0,yaw)*smooth((421-y)/33)*1.65,0]))
 const depth=smooth((yaw+.12)/2.5)
 if(depth>0){
  ink.g.save()
  ink.g.globalAlpha=depth*.86
  front('M945 378 Q954 392 951 410 L949 423 Q950 401 945 378Z','#b5a8cb')
  veil('M942 374 Q955 396 948 421 Q951 399 942 374Z','#e6deef')
  ink.g.restore()
 }
}
