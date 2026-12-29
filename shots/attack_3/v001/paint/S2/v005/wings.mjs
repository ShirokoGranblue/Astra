import {wings as folded} from '../../S1/v007/rear.mjs'
import {mix,add,scale,smooth} from '../../S1/v007/ink.mjs'
import {first,sample} from '../v002/plumes/motion.mjs'

// The back turns under the curls, with both wing tips remaining low.
// Columns: frame, near x/y, far x/y, horizontal opening.
const flight=[
 [0,439+first.wing_l[0],814+first.wing_l[1],1178+first.wing_r[0],782+first.wing_r[1],0],
 [5,443,814,1177,787,.018],[10,450,816,1183,791,.08],
 [15,452,818,1199,797,.21],[20,446,822,1218,802,.40],
 [25,435,826,1236,806,.62],[30,423,829,1251,809,.83],
 [36,413,832,1260,813,.97],[41,412,835,1262,816,1],
 [47,418,837,1259,822,1],[54,428,838,1252,830,1],
 [61,434,839,1246,839,1],[66,432,840,1244,843,1],[71,428,841,1243,845,1]
]
// Rest poses for the two outer spars, keyed in the same contour order
// as the approved linework, with new rib and membrane construction.
const open=[
 'M807 525 C674 558 518 634 452 762 Q430 803 428 841 C454 775 540 705 568 788 Q657 683 800 756 Q833 681 948 718 L961 544Z',
 'M441 797 Q549 665 568 777 C608 688 715 679 789 730 Q832 645 996 650 L978 527 Q753 542 616 644 C552 611 469 717 441 797Z',
 'M428 839 Q548 594 808 529 Q546 562 422 841Z',
 'M568 788 Q590 623 800 528 C635 586 558 710 568 788Z',
 'M800 756 C788 709 775 600 811 530 Q786 622 800 756Z',
 'M429 838 Q543 598 800 530',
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
 // The inside edge tracks the shoulder earlier than the wing tips.
 const root=smooth((p.n-3)/20)
 const [fan]=sample([[0,0],[8,.2],[14,.4],[23,1],[27,1],[34,.63],[41,0],[71,0]],p.n)
 let order=0
 folded({...ink,pen:fn=>(d,...args)=>{
  const id=order++,left=id<6
  const vertices=open[id].match(/\d+ \d+/g).map(pair=>pair.split(' ').map(Number))
  let j=0
  const q=pen((x,y)=>{
   const start=add([x,y],fn(x,y)),finish=vertices[j++]
   const factor=left?Math.max(smooth((y-492)/317),smooth((685-x)/247)):smooth((y-472)/302)
   const delta=left?[lx-(439+first.wing_l[0])*(1-spread)-428*spread,ly-(814+first.wing_l[1])*(1-spread)-841*spread]:
    [rx-(1178+first.wing_r[0])*(1-spread)-1243*spread,ry-(782+first.wing_r[1])*(1-spread)-845*spread]
   const follow=left?smooth((x-553)/71):0
   const phase=spread+(root-spread)*follow
   const [u,v]=add(mix(start,finish,phase),scale(delta,factor*(1-follow)))
   // Roll the first short finger outward under the passing ringlet.
   if(left){
    const k=fan*smooth((y-593)/122)*smooth((x-469)/65)*smooth((619-x)/62)
    return [u-x-22*k,v-y+18*k]
   }
   // Reach in to the torso as the cape and the far arm separate.
   // Both vertices belong to the same membrane under the pauldron.
   const tuck=smooth(p.n/9)*(1-spread)
   if(id===6&&x===1001)return [u-x-44*tuck,v-y+66*tuck]
   if(id===6&&x===986)return [u-x-43*tuck,v-y-25*tuck]
   return [u-x,v-y]
  })
  if(id===0)args[0]=grad(483+162*spread,540+21*spread,603+64*spread,763+47*spread,'#9588b6','#b6abcf','#c8bfde')
  if(id===6)args[0]=grad(1037,467,rx-13-first.wing_r[0]*(1-spread),ry-32-first.wing_r[1]*(1-spread),'#9a8dbb','#b6abcf','#cac1df')
  return q(d,...args)
 }},first)
}
