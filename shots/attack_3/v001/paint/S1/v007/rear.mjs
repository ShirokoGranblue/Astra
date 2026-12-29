import {mix,add,scale,smooth} from './ink.mjs'
// The bony spars articulate around their own roots. The membrane rests
// inboard of the tips, so its scallops finish before the outer points.
export function wings({grad,within,pen},p){
 const ink='#9586ac', rib='#dad0ec'
 const l=pen((x,y)=>mix(p.hair_loop,p.wing_l,smooth((706-x)/255)*.50+smooth((y-518)/251)*.50))
 let wing=l('M687 502 C584 533 488 626 454 739 Q438 785 439 814 C456 730 532 648 552 727 Q562 665 612 651 Q632 615 698 621 L746 525Z',grad(483,540,603,763,'#9588b6','#b6abcf','#c8bfde'),ink,1.15)
 within(wing,()=>{
  l('M448 750 Q562 624 550 721 C580 649 579 633 608 629 Q603 592 634 580 L694 519 Q593 551 569 595 C548 555 472 663 448 750Z','#9185b260')
  l('M438 809 Q481 591 685 504 Q482 560 421 808Z',rib)
  l('M551 726 Q550 598 634 517 C576 567 539 658 551 726Z',rib)
  l('M607 652 C577 588 616 535 637 523 Q601 563 607 652Z','#cfc4e6')
  l('M438 810 Q476 601 655 517',null,'#f6effc',1)
 })
 const r=pen((x,y)=>mix(p.shoulder_r,p.wing_r,smooth((x-1022)/134)*.53+smooth((y-480)/267)*.47))
 wing=r('M1026 476 C1082 493 1163 638 1178 782 Q1161 732 1130 693 Q1091 645 1072 711 Q1050 654 1001 640 L986 601 C1037 579 1073 536 1026 476Z',grad(1037,467,1165,750,'#9a8dbb','#b6abcf','#cac1df'),ink,1.08)
 within(wing,()=>{
  r('M1027 473 Q1117 520 1162 691 C1118 595 1096 616 1074 698 C1072 591 1041 579 1019 602 C1077 574 1049 486 1027 473Z','#9283b157')
  r('M1179 783 C1158 648 1067 522 1026 476 Q1153 584 1184 777Z',rib)
  r('M1074 703 Q1092 566 1026 476 C1063 537 1075 591 1074 703Z',rib)
  r('M1028 474 Q1072 561 1016 604 Q1063 576 1057 524Z','#d7cbe8')
  r('M1177 768 C1156 643 1074 523 1026 476',null,'#f5ecff',1)
 })
}
// Cross-sections along four cubic segments. Project foreshortened scale
// diamonds around the tube, then add the small overlapping dorsal scales.
export function tail({draw,grad,within},p){
 const root=mix(p.belt,p.cape_star,.55),m=p.tail_mid,b=p.tail_bend,t=p.tail_tip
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
 for(let d=54;d<dist*.67;d+=23){
  let h=1.52-Math.max(0,d/dist-.39)*.76
  draw('M'+pt(d-19,.78)+' Q'+pt(d+1,h)+' '+pt(d+21,h-.22)+' Q'+pt(d+26,.97)+' '+pt(d+10,.75)+' Z','#d5c8e3','#ac9fbe',.90)
 }
 const body=draw(stripe(-1,1),grad(1100,897,1210,1230,'#ede4f2','#ece4f5','#e5def2'),'#afa0c4',1.1)
 within(body,()=>{
  draw(stripe(.52,1),'#d7cce6')
  draw(stripe(.84,1),'#c8bcdc')
  draw(stripe(-1,-.80),'#dcd1ea')
  for(let d=26;d<dist*.77;d+=Math.max(14,30-16*(d/dist))){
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
