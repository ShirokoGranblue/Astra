import {wings as folded} from '../../S1/v007/rear.mjs'
import {mix,add,scale,smooth} from '../../S1/v007/ink.mjs'
import {first,sample} from './plumes/motion.mjs'

// S2 t04. Left and right tips measured separately, in master px.
// Left membrane opens from the shoulder, the last spar lags below it.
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
 'M680 487 C572 469 444 510 393 592 Q373 628 371 656 C387 594 476 553 519 604 Q564 568 619 590 Q638 563 727 588 L794 507Z',
 'M382 622 Q439 535 520 598 C541 583 592 554 612 563 Q630 544 649 541 L689 501 Q564 473 513 533 C457 541 410 567 382 622Z',
 'M371 654 Q437 484 679 488 Q441 447 362 655Z',
 'M517 605 Q523 516 654 490 C555 496 519 540 517 605Z',
 'M619 590 C567 568 590 516 661 495 Q593 531 619 590Z',
 'M372 652 Q445 485 645 491',
 'M1033 503 C1117 527 1235 669 1243 845 Q1225 796 1190 775 Q1141 746 1135 778 Q1113 721 1023 756 L986 644 C1088 614 1074 550 1033 503Z',
 'M1035 502 Q1184 567 1223 767 C1199 698 1159 699 1134 765 C1114 630 1080 630 1030 689 C1099 617 1071 538 1035 502Z',
 'M1243 845 C1215 690 1130 579 1033 503 Q1226 630 1246 836Z',
 'M1134 778 Q1123 578 1033 503 C1098 581 1117 675 1134 778Z',
 'M1035 499 Q1107 595 1042 677 Q1108 609 1071 550Z',
 'M1241 833 C1214 685 1112 555 1033 503'
]
export function wings(ink,p){
 const {grad,pen,within}=ink
 const [lx,ly,rx,ry,spread]=sample(flight,p.n)
 const [openLow,down,drift]=sample([
  [0,0,0,0],[10,0,0,0],[18,.18,12,18],[24,.48,28,6],[31,.82,26,-5],
  [36,1,-38,-13],[41,1,-59,-9],[47,1,-25,-2],[53,1,5,-1],
  [57,1,10,2],[64,1,-6,4],[71,1,0,0]
 ],p.n)
 if(openLow>0){
  // The lower lobe is uncovered as the row of long curls rises.
  const low=pen((x,y)=>{
   const t=smooth((888-x)/375),k=smooth((y-537)/213)
   return [(1-openLow)*(149*t-12)+drift*t,down*k+(1-openLow)*(-140*k-34*t)]
  })
  const panel=low('M921 549 C853 604 748 578 602 643 C551 662 490 728 475 827 C506 746 593 722 611 783 Q632 713 672 733 C759 779 793 678 834 758 C853 722 906 699 939 749 L953 581Z',grad(642,578,732,798,'#9284b1','#b4a8cd','#ccc4df'),'#9586ac',1.04)
  within(panel,()=>{
   low('M480 809 C541 711 579 730 609 754 Q620 721 661 701 C766 731 789 671 836 740 Q872 681 954 706 L943 543 L506 621Z','#978bb948')
   low('M471 831 Q516 664 684 635 Q526 636 465 828Z','#d5c9e5')
   low('M612 784 Q639 675 759 629 Q614 669 612 784Z','#d4c8e5')
   low('M834 763 Q857 691 835 580 Q837 665 834 763Z','#c6bade')
   low('M478 815 Q523 676 647 645',null,'#efe5fa',1)
  })
 }
 // Inboard wing under the exposed far armpit and the mantle.
 if(p.n>0){
  const reach=smooth(p.n/12)
  const shadow=pen((x,y)=>add(p.belt,[(1-reach)*(976-x)*.8,0]))
  shadow('M944 549 Q986 553 1022 605 L1070 708 Q1004 685 969 721 L944 670Z',grad(958,569,1048,696,'#817396','#a398bb'))
 }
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
   return [u-x,v-y]
  })
  if(id===0)args[0]=grad(483+7*spread,540-44*spread,603-47*spread,763-127*spread,'#9588b6','#b6abcf','#c8bfde')
  if(id===6)args[0]=grad(1037,467,rx-13-first.wing_r[0]*(1-spread),ry-32-first.wing_r[1]*(1-spread),'#9a8dbb','#b6abcf','#cac1df')
  return q(d,...args)
 }},first)
}

const sway=[
 [0,...first.tail_mid,...first.tail_bend,...first.tail_tip],
 [4,0,1,0,1,-2,-4],[8,2,9,4,12,1,0],[12,2,19,11,24,8,9],
 [16,-2,23,11,24,20,21],[20,-9,19,4,16,35,36],[24,-16,9,-8,6,44,48],
 [28,-20,1,-17,0,46,51],[32,-19,-4,-19,-9,36,44],
 [36,-15,-14,-19,-13,21,31],[41,-8,-19,-13,-19,3,10],
 [46,2,-18,-6,-23,-12,-10],[51,9,-13,2,-23,-21,-21],
 [56,16,-8,13,-16,-18,-22],[61,20,-4,20,-7,-9,-17],
 [66,22,-1,24,-4,4,-11],[71,22,1,25,-4,12,-8]
]
// Cross-sections along four cubic segments. Project foreshortened scale
// diamonds around the tube, then add the small overlapping dorsal scales.
export function tail({draw,grad,within},p){
 const [mx,my,bx,by,tx,ty]=sample(sway,p.n)
 const m=[mx,my],b=[bx,by],t=[tx,ty]
 const open=smooth((p.n-6)/27)
 const root=mix(mix(first.belt,first.cape_star,.55),add(p.belt,[-47,-75]),open)
 const section=[
  [[1061,885,46,root],[1145,923,47,mix(root,m,.53)],[1249,977,37,m],[1253,1078,27,m]],
  [[1253,1078,27,m],[1257,1148,25,mix(m,b,.47)],[1203,1194,13,b],[1147,1204,9,b]],
  [[1147,1204,9,b],[1085,1214,8,mix(b,t,.58)],[1061,1233,4,t],[1059,1253,2.85,t]],
  [[1059,1253,2.85,t],[1058,1260,2.2,t],[1060,1269,1,t],[1069,1262,.1,t]]
 ]
 // Share tangents at the joins, even when the tip trails the bend.
 for(let j=1;j<section.length;j++){
  const a=section[j-1][2],b=section[j][0],c=section[j][1]
  const delta=(r,k)=>r[k]+(k<2?r[3][k]:0)
  const span=(l,r)=>Math.hypot(...[0,1].map(k=>delta(l,k)-delta(r,k)))
  const u=span(a,b),v=span(c,b)
  for(let k=0;k<3;k++){
   const rate=(delta(c,k)-delta(a,k))/(u+v)
   a[k]+=delta(b,k)-u*rate-delta(a,k)
   c[k]+=delta(b,k)+v*rate-delta(c,k)
  }
 }
 let path=[],dist=0
 for(const cp of section)for(let j=path.length?1:0;j<=72;j++){
  const v=j/72,u=1-v,coef=[u**3,3*u*u*v,3*u*v*v,v**3]
  let x=0,y=0,w=0
  cp.forEach(([a,b,c,o],i)=>{x+=coef[i]*(a+o[0]);y+=coef[i]*(b+o[1]);w+=coef[i]*c})
  if(path.length)dist+=Math.hypot(x-path.at(-1).x,y-path.at(-1).y)
  path.push({x,y,w,d:dist})
 }
 for(let i=0;i<path.length;i++){
  const a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)]
  const length=Math.hypot(b.x-a.x,b.y-a.y)
  path[i].nx=(b.y-a.y)/length;path[i].ny=(a.x-b.x)/length
 }
 function xy(q,r){return [q.x+r*q.nx*q.w,q.y+r*q.ny*q.w]}
 function pt(d,r){
  let i=path.findIndex(q=>q.d>=d)
  if(i<0)return xy(path.at(-1),r)
  if(i===0)return xy(path[0],r)
  const a=path[i-1],b=path[i]
  return mix(xy(a,r),xy(b,r),(d-a.d)/(b.d-a.d))
 }
 function stripe(a,b){
  return 'M'+path.map(q=>xy(q,a)).join(' L')+' L'+path.slice().reverse().map(q=>xy(q,b)).join(' L')+' Z'
 }
 // Keep the same dorsal and flank rows as the S1 end pose. Subtle
 // perspective changes should not create or remove a scale.
 const pitch=dist/595.58825518858
 for(let d=54*pitch;d<dist*.67;d+=23*pitch){
  let h=1.52-Math.max(0,d/dist-.39)*.76
  draw('M'+pt(d-19,.78)+' Q'+pt(d+1,h)+' '+pt(d+21,h-.22)+' Q'+pt(d+26,.97)+' '+pt(d+10,.75)+' Z','#d5c8e3','#ac9fbe',.90)
 }
 const body=draw(stripe(-1,1),grad(1100,897,1210,1230,'#ede4f2','#ece4f5','#e5def2'),'#afa0c4',1.1)
 within(body,()=>{
  draw(stripe(.52,1),'#d7cce6')
  draw(stripe(.84,1),'#c8bcdc')
  draw(stripe(-1,-.80),'#dcd1ea')
  for(let d=26*pitch;d<dist*.77;d+=pitch*Math.max(14,30-16*(d/dist))){
   for(const flip of [-1,1]){
    const width=Math.min(54,1.36*(path.find(q=>q.d>=d)?.w||2))
    let curve=''
    for(let i=0;i<=24;i++){
     const t=i/24
     curve+=(i?' L':'M')+pt(d+(t-.5)*width,Math.sin(Math.PI*(t-.5))*flip)
    }
    draw(curve,null,'#c9bbd9',1.1)
   }
  }
  draw(stripe(-.60,-.46),'#fffbff4f')
  draw(stripe(.955,1),'#ede2ef90')
 })
}
