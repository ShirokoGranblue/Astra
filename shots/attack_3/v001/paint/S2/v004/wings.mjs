import {wings as folded} from '../../S1/v007/rear.mjs'
import {mix,add,scale,smooth} from '../../S1/v007/ink.mjs'
import {first,sample} from '../v002/plumes/motion.mjs'

// S2 t04. Left and right tips measured separately, in master px.
// One closed contour per side. All membrane shading and spars are clipped
// to these contours by the S1 drawing routine. No outboard lower lobe.
const flight=[
 [0,439+first.wing_l[0],814+first.wing_l[1],1178+first.wing_r[0],782+first.wing_r[1],0],
 [5,447,818,1176,791,.015],[10,463,811,1183,789,.085],
 [15,451,788,1203,780,.235],[20,426,745,1226,766,.40],
 [25,399,701,1246,760,.62],[30,386,655,1266,742,.83],
 [36,374,622,1284,740,.98],[40,373,625,1286,750,1],
 [46,374,650,1280,780,1],[51,380,670,1269,805,1],
 [56,386,684,1255,829,1],[62,383,674,1246,844,1],
 [67,375,661,1244,846,1],[71,371,656,1243,845,1]
]
// Rest poses for the two outer spars, keyed in the same contour order
// as the approved linework, with new rib and membrane construction.
const open=[
 'M675 477 C566 459 445 497 392 590 Q372 626 371 656 C382 604 445 548 463 584 Q499 531 565 563 Q678 509 826 582 L881 524Z',
 'M382 616 Q443 512 468 571 C500 526 530 516 572 548 Q612 505 678 522 L724 480 Q610 446 514 496 C450 523 410 548 382 616Z',
 'M371 654 Q425 478 677 480 Q436 428 366 655Z',
 'M463 584 Q514 491 655 477 C559 478 487 519 463 584Z',
 'M565 563 C565 543 599 494 657 478 Q585 508 565 563Z',
 'M372 652 Q425 475 654 479',
 'M1033 503 C1117 527 1235 669 1243 845 Q1225 796 1190 775 Q1141 746 1135 778 Q1107 708 1000 739 L986 615 C1088 614 1074 550 1033 503Z',
 'M1035 502 Q1184 567 1223 767 C1199 698 1159 699 1134 765 C1114 630 1080 630 1030 689 C1099 617 1071 538 1035 502Z',
 'M1243 845 C1215 690 1130 579 1033 503 Q1226 630 1246 836Z',
 'M1134 778 Q1123 578 1033 503 C1098 581 1117 675 1134 778Z',
 'M1035 499 Q1107 595 1042 677 Q1108 609 1071 550Z',
 'M1241 833 C1214 685 1112 555 1033 503'
]
export function wings(ink,p){
 const {grad,pen}=ink
 const [lx,ly,rx,ry,spread]=sample(flight,p.n)
 // Fan the leading secondary rib forward while the lower lock rises.
 const [offsetX,offsetY]=sample([[0,0,0],[6,-4,-3],[16,0,0],[30,-3,-3],
  [39,-21,-13],[45,-26,-16],[50,-24,-14],[55,-16,-9],[62,-8,-5],[71,-7,-4]],p.n)
 let order=0
 folded({...ink,pen:fn=>(d,...args)=>{
  const id=order++,left=id<6
  const vertices=open[id].match(/\d+ \d+/g).map(pair=>pair.split(' ').map(Number))
  let j=0
  const q=pen((x,y)=>{
   const start=add([x,y],fn(x,y)),finish=vertices[j++]
   const factor=left?Math.max(smooth((y-492)/317),smooth((685-x)/247)):smooth((y-472)/302)
   const delta=left?[lx-(439+first.wing_l[0])*(1-spread)-371*spread,ly-(814+first.wing_l[1])*(1-spread)-656*spread]:
    [rx-(1178+first.wing_r[0])*(1-spread)-1243*spread,ry-(782+first.wing_r[1])*(1-spread)-845*spread]
   const [u,v]=add(mix(start,finish,spread),scale(delta,factor))
   if(left){
    const flare=smooth((y-570)/123)*smooth((x-464)/63)*smooth((621-x)/53)
    return [u-x+offsetX*flare,v-y+offsetY*flare]
   }
   // Reach in to the torso as the cape and the far arm separate.
   // Both vertices belong to the same membrane under the pauldron.
   const tuck=smooth(p.n/9)*(1-spread)
   if(id===6&&x===1001)return [u-x-44*tuck,v-y+66*tuck]
   if(id===6&&x===986)return [u-x-43*tuck,v-y-25*tuck]
   return [u-x,v-y]
  })
  if(id===0)args[0]=grad(483+7*spread,540-64*spread,603-47*spread,763-139*spread,'#9588b6','#b6abcf','#c8bfde')
  if(id===6)args[0]=grad(1037,467,rx-13-first.wing_r[0]*(1-spread),ry-32-first.wing_r[1]*(1-spread),'#9a8dbb','#b6abcf','#cac1df')
  return q(d,...args)
 }},first)
}
