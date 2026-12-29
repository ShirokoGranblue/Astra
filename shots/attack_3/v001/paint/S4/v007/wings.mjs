import {curve} from './pose.mjs'

// The two continuous wrist and distal-spine tracks follow the turn of the
// upper back. K09's redundant short upper fork is deliberately absent.
function rig(p){
 const {n,shoulder,far}=p
 const [nearX,nearY,tx,ty]=curve(n,[
  [0,708,507,388,770],[5,711,490,395,742],[10,720,469,407,705],
  [15,722,452,412,674],[18,716,449,405,665],[23,693,448,390,683],
  [29,673,457,376,712],[37,652,473,379,742],[44,636,481,392,761],
  [49,625,491,409,775],[55,621,499,433,791],[63,624,504,447,804],
  [71,629,507,446,801]
 ])
 const [farX,farY,ux,uy]=curve(n,[
  [0,836,468,625,478],[5,856,459,664,460],[10,903,449,750,442],
  [14,954,450,851,447],[18,1015,482,978,494],[21,1064,522,1074,562],
  [24,1136,570,1184,618],[28,1190,520,1243,658],[33,1170,488,1262,701],
  [39,1128,478,1275,743],[44,1090,473,1252,764],
  [49,1052,469,1217,779],[55,1031,471,1189,789],
  [62,1024,475,1176,785],[71,1026,476,1178,782]
 ])
 const [ar,br,af,bf]=curve(n,[
  [0,-72,-37,-86,-36],[12,-61,-28,-80,-19],
  [21,-42,-22,-53,-12],[36,-20,-18,-29,-4],
  [49,1,-10,-18,31],[71,6,-13,-14,52]
 ])
 return {
  near:{root:[shoulder[0]+ar,shoulder[1]+br],knuckle:[nearX,nearY],tip:[tx,ty]},
  far:{root:[far[0]+af,far[1]+bf],knuckle:[farX,farY],tip:[ux,uy]}
 }
}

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
 const c1=v(.177,-.327,.146,-.347, .216,-.304,.214,-.434)
 const c2=v(.636,-.375,.501,-.54, .678,-.38,.718,-.516)
 const a=v(.757,-.121,.792,-.108, .78,-.015,.732,-.161)
 const b=v(.557,-.026,.453,-.074, .538,.086,.44,.182)
 const f1=v(.72,.236,.697,.286, .696,.272,.532,.645)
 const c=v(.58,.152,.52,.142, .525,.238,.395,.556)
 const d=v(.465,.352,.425,.219, .348,.48,.243,.734)
 const f2=v(.51,.47,.439,.368, .411,.649,.138,1.059)
 const e=v(.354,.421,.23,.34, .316,.628,.15,1.015)
 const f=v(.258,.715,.162,.725, .141,.796,.085,.98)
 // The leading spar turns in behind the top lock. Expose the gap
 // between the inner curls by following the inner edge all the way to K.
 const open=curve(n,[[0,0],[28,.02],[37,.18],[46,.59],[54,.88],[64,1],[71,1]])
 const h1=isFar?pt(.089,.49,.157,.557):xy(-.027+.300*open,.61-.530*open)
 const h2=isFar?pt(.114,.271,.235,-.112):xy(-.075+.190*open,.24-.325*open)
 const edge='M'+K+' C'+c1+' '+c2+' '+T
 const body=edge+' C'+a+' '+b+' '+f1+' C'+c+' '+d+' '+f2+' C'+e+' '+f+' '+R+' C'+h1+' '+h2+' '+K+'Z'
 const shadow=grad(...knuckle,...tip,'#9486b3','#b2a6cb','#c9c0df')
 const shell=draw(body,shadow,'#9386aa',1.15)
 within(shell,()=>{
  // One stepped cel shadow follows each bay of the membrane.
  draw('M'+T+' C'+xy(.73,-.128)+' '+xy(.57,-.18)+' '+xy(.56,.063)+
   ' Q'+xy(.286,-.008)+' '+xy(.293,.327)+' Q'+xy(.168,.29)+' '+xy(.113,.642)+
   ' L'+R+' L'+xy(.9,1.19)+'Z',grad(...knuckle,...tip,'#b3a7cc','#beb2d5','#d0c7e3'))
  draw('M'+K+' Q'+xy(.323,-.343)+' '+xy(.715,-.155)+
   ' Q'+xy(.393,-.272)+' '+xy(.252,-.025)+' Q'+xy(.133,.154)+' '+xy(.063,.49)+'Z','#7f71a125')
  // The leading spar ends at the single outer point. The finger ribs
  // diverge inside the membrane only and terminate at scallop anchors.
  const in1=v(.23,-.28,.189,-.295,.247,-.242,.204,-.297)
  const in2=v(.666,-.343,.566,-.476,.69,-.325,.712,-.42)
  draw(edge+' C'+in2+' '+in1+' '+xy(.018,.042)+' L'+K+'Z','#d9cfe9')
  draw('M'+xy(.018,.042)+' C'+in1+' '+in2+' '+T,null,'#9081ac8c',1.8)
  draw('M'+xy(.032,.025)+' C'+in1+' '+in2+' '+xy(.94,-.016),null,'#eee3f6ab',.9)
  draw(edge,null,'#f5edfc',1.48)
  const rib=(end,f,g,backF,backG)=>{
   draw('M'+K+' C'+f+' '+g+' '+end+' C'+backG+' '+backF+' '+K+'Z','#d6cbe8','#b8abd0',.46)
   draw('M'+K+' C'+backF+' '+backG+' '+end,null,'#9083aa69',1.15)
   draw('M'+K+' C'+f+' '+g+' '+end,null,'#efe6fa',1.04)
  }
  rib(f1,xy(.183,-.1),v(.573,-.036,.497,-.085,.6,-.019,.42,.203),
      xy(.208,-.046),v(.606,.008,.545,-.008,.609,.038,.427,.303))
  rib(f2,xy(.114,.033),v(.316,.195,.251,.107,.267,.293,.197,.533),
      xy(.104,.086),v(.278,.219,.217,.167,.235,.308,.161,.581))
  draw('M'+K+' Q'+xy(.07,-.031)+' '+xy(.15,-.017)+' L'+xy(.069,.02)+' L'+xy(.096,.105)+' Q'+xy(.036,.051)+' '+xy(.012,.34)+'Z','#ded3edb5')
  const inner=isFar?' Q'+xy(.158,.332):' C'+xy(-.038+.141*open,.282-.430*open)+' '+xy(-.002+.286*open,.625-.596*open)
  draw('M'+R+' C'+h1+' '+h2+' '+K+inner+' '+R+'Z','#d3c8e5')
  draw('M'+R+' C'+h1+' '+h2+' '+K,null,'#ede5fa',1)
 })
}

export function wings(ink,p){
 const pair=rig(p)
 membrane(ink,pair.far,p.n,true)
 membrane(ink,pair.near,p.n,false)
 return pair
}
