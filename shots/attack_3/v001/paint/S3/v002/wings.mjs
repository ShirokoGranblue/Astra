// Reverse the projection of the two S4 v004 membranes with S3's own timing.
import {curve} from './pose.mjs'
// The contour, bones and shadows use the same three articulation points.
// At the edge-on instant the projected membrane narrows naturally behind
// the hair. Each side always has exactly one closed outline.
function membrane(ink,rig,n,isFar){
 const {draw,within,grad}=ink
 const {root,knuckle,tip}=rig
 const t=isFar?curve(n,[[0,0],[10,.06],[18,.36],[24,.87],[32,1],[71,1]])
              :curve(n,[[0,0],[18,.27],[40,.56],[52,.92],[62,1],[71,1]])
 function xy(x,y){
  const point=[0,1].map(i=>knuckle[i]+(tip[i]-knuckle[i])*x+(root[i]-knuckle[i])*y)
  return point.map(v=>v.toFixed(3)).join(' ')
 }
 const pt=(a,b,c,d)=>xy(a+(c-a)*t,b+(d-b)*t)
 const v=(a,b,c,d,e,f,g,h)=>isFar?pt(e,f,g,h):pt(a,b,c,d)
 const K=xy(0,0), T=xy(1,0), R=xy(0,1)
 let c1=v(.177,-.327,.146,-.347, .216,-.304,.214,-.434)
 let c2=v(.636,-.375,.501,-.54, .678,-.38,.718,-.516)
 let a=v(.757,-.121,.792,-.108, .78,-.015,.732,-.161)
 let b=v(.557,-.026,.453,-.074, .538,.086,.44,.182)
 let f1=v(.72,.236,.697,.286, .696,.272,.532,.645)
 let c=v(.58,.152,.52,.142, .525,.238,.395,.556)
 let d=v(.465,.352,.425,.219, .348,.48,.243,.734)
 let f2=v(.51,.47,.439,.368, .411,.649,.138,1.059)
 let e=v(.354,.421,.23,.34, .316,.628,.15,1.015)
 let f=v(.258,.715,.162,.725, .141,.796,.085,.98)
 let h1=v(-.027,.61,.016,.752, .089,.49,.157,.557)
 let h2=v(-.075,.24,-.052,.25, .114,.271,.235,-.112)
 // The near membrane starts low, below the long curls. Preserve the two
 // scallops of the adjacent cel while the upper ridge rolls into sight.
 if(!isFar && n>15){
   const amt=curve(n,[[15,0],[30,.12],[44,.61],[56,.993],[58,1]])
   const interp=(s,x,y)=>{
    const [a,b]=s.split(' ').map(Number)
    const [u,v]=xy(x,y).split(' ').map(Number)
    return [a+(u-a)*amt,b+(v-b)*amt].join(' ')
   }
   c1=interp(c1,.258,-.252);c2=interp(c2,.816,-.389)
   a=interp(a,.88,-.132);b=interp(b,.607,-.159)
   f1=interp(f1,.709,.2)
   c=interp(c,.531,.121);d=interp(d,.343,.427)
   f2=interp(f2,.288,.723)
   e=interp(e,.186,.627);f=interp(f,.060,.817)
   h1=interp(h1,-.225,.87);h2=interp(h2,-.214,.391)
 }
 const edge='M'+K+' C'+c1+' '+c2+' '+T
 const body=edge+' C'+a+' '+b+' '+f1+' C'+c+' '+d+' '+f2+' C'+e+' '+f+' '+R+' C'+h1+' '+h2+' '+K+'Z'
 const shadow=grad(...knuckle,...tip,'#9486b3','#ac9fc7','#c9c0df')
 const shell=draw(body,isFar?grad(...knuckle,...tip,'#897aa8','#a497bf','#c0b6d9'):shadow,'#9386aa',1.15)
 within(shell,()=>{
  // One stepped cel shadow follows each bay of the membrane.
  draw('M'+T+' C'+xy(.73,-.128)+' '+xy(.58,-.114)+' '+xy(.56,.084)+
   ' Q'+xy(.286,-.008)+' '+xy(.293,.327)+' Q'+xy(.168,.29)+' '+xy(.113,.642)+
   ' L'+R+' L'+xy(.9,1.19)+'Z',grad(...knuckle,...tip,'#aca0c5','#b9afd1','#d0c7e3'))
  draw('M'+K+' Q'+xy(.323,-.343)+' '+xy(.715,-.155)+
   ' Q'+xy(.393,-.272)+' '+xy(.252,-.025)+' Q'+xy(.133,.154)+' '+xy(.063,.49)+'Z','#7f71a125')
  // The leading spar ends at the single outer point. The finger ribs
  // diverge inside the membrane only and terminate at scallop anchors.
  const in1=v(.23,-.28,.189,-.295,.247,-.242,.204,-.297)
  const in2=v(.666,-.343,.566,-.476,.69,-.325,.712,-.42)
  draw(edge+' C'+in2+' '+in1+' '+xy(.018,.042)+' L'+K+'Z','#d9cfe9')
  draw(edge,null,'#f5edfc',1.48)
  const rib=(end,f,g,backF,backG)=>{
   draw('M'+K+' C'+f+' '+g+' '+end+' C'+backG+' '+backF+' '+K+'Z','#d6cbe8','#b8abd0',.46)
   draw('M'+K+' C'+f+' '+g+' '+end,null,'#ebe1f6',.48)
  }
  rib(f1,xy(.183,-.1),v(.573,-.036,.497,-.085,.6,-.019,.42,.203),
      xy(.208,-.046),v(.606,.008,.545,-.008,.609,.038,.427,.303))
  rib(f2,xy(.114,.033),v(.316,.195,.251,.107,.267,.293,.197,.533),
      xy(.104,.086),v(.278,.219,.217,.167,.235,.308,.161,.581))
  const inner=isFar?' Q'+xy(.158,.332):' C'+xy(.012,.25)+' '+xy(.044,.614)
  draw('M'+R+' C'+h1+' '+h2+' '+K+inner+' '+R+'Z','#d3c8e5')
  draw('M'+R+' C'+h1+' '+h2+' '+K,null,'#ede5fa',1)
 })
}


export function wings(ink,p){
 const {n,shoulder}=p
 const [tx,ty,kx,ky]=curve(n,[[0,428,841,807,525],[3,425,839,804,525],[5,414,827,797,522],[7,393,798,773,517],[9,383,757,741,505],[11,383,734,723,492],[14,371,746,704,482],[18,355,776,692,499],[24,381,794,703,515],[32,397,769,714,503],[41,388,766,708,506],[56,386,772,706,507],[71,388,770,708,507]])
 const [ux,uy,fx,fy,rx,ry,phase]=curve(n,[[0,1243,845,1035,503,989,647,55],[3,1239,841,1036,507,991,648,54],[5,1220,818,1039,514,993,647,49],[7,1122,695,1046,538,998,636,30],[8,1068,610,1040,533,999,643,21],[9,931,566,968,550,982,648,16],[10,814,522,909,520,961,652,12],[11,719,496,871,495,945,644,8],[13,620,447,830,445,923,627,0],[16,578,454,807,452,915,623,0],[20,591,483,818,470,916,620,0],[27,637,476,844,468,923,618,0],[34,620,472,834,465,918,618,0],[50,627,480,837,469,921,620,0],[71,625,478,836,468,921,620,0]])
 const [ax,ay,f]=curve(n,[[0,76,152,58],[4,68,142,56],[7,45,90,44],[9,-21,23,26],[11,-59,-20,11],[14,-72,-37,0],[71,-72,-37,0]])
 const far={root:[rx,ry],knuckle:[fx,fy],tip:[ux,uy]},near={root:[shoulder[0]+ax,shoulder[1]+ay],knuckle:[kx,ky],tip:[tx,ty]}
 // A single continuous membrane per side, even while the far arm is hidden by the torso.
 membrane(ink,far,phase,true)
 membrane(ink,near,f,false)
 return {wingPair:{near,far},upperWingTip:far.tip,lowerWingTip:near.tip}
}
