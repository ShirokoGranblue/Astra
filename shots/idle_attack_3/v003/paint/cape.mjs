import {add,mix,smooth} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {curve} from '../../../attack_3/v001/paint/S4/v010/pose.mjs'
import {mantle as old} from '../../../attack_3/v001/paint/S4/v010/torso.mjs'
import {mantle as settle} from '../../v002/paint/mantle.mjs'

const sub=([x,y],[u,v])=>[x-u,y-v]
const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]

// The hand pivots with the cuff. Bring the elbow out from beneath the
// facing before transferring the remaining wrist motion to the fingers.
function reach(k,rig,p){
 const w=smooth((k-70)/11)
 const centre=curve(k,[[69,1147,822],[70,1144.68,818.89],[73,1136.43,807.11],
   [76,1126.67,791.67],[79,1114.35,781.23],[81,1105.11,776.75],[82,1100.33,775.04]])
 const turn=.158*(1-w)+w*Math.atan2(rig.elbow[0]-rig.hand[0],118)
 const free=mix([0,0],sub(centre,[1082.94,770.99]),w)
 const hand=sub(sub(centre,add([1094,817],rot([-8,-48],turn))),free)
 const elbow=[hand[0]+118*Math.tan(turn),rig.elbow[1]]
 return [{...rig,hand,elbow},{...p,free,out:true,fingers:.064*(1-w),flex:-.045*(1-w)}]
}

// The wrist turns between the braided front and the plain back of the
// cuff. Narrow the decorated area from the elbow side during the turn.
function cuff(ink,k,wrist){
 const {g,draw,within,grad}=ink
 const w=1-smooth((k-70)/10)
 if(!w)return
 g.save()
 g.translate(...wrist);g.rotate(-.49+.31*w)
 const gold='#f6ccac',edge='#af9cbc80'
 const band=draw('M-17 -6 Q-19 -21 -18 '+(-12-48*w)+
   ' Q0 '+(-19-56*w)+' 13 '+(-11-45*w)+' L14 -7 Q-4 -14 -17 -6Z',
   grad(-16,-38,11,-40,'#dfd6e7','#f1e8ef','#f1e7ef'),edge,.9*w)
 within(band,()=>{
  draw('M-20 -30 Q-4 -35 17 -30 L18 -15 Q2 -19 -15 -15Z','#e8dfea')
  draw('M-20 -30 Q-6 -35 15 -31 M-16 -17 Q0 -23 16 -18 M-17 -42 Q-9 -45 -7 -60 Q-5 -39 3 -40 Q13 -41 10 -52 Q9 -57 6 -50 Q4 -45 11 -45 Q16 -46 15 -56',null,gold,2.5*w)
  for(const x of [-11,0,10]){
   const y=-25+.018*x*x
   draw('M'+[x,y-3]+' l3 3 -3 3 -3 -3Z','#f7caa5','#d0a28366',.76)
  }
 })
 draw('M-17 -4 Q-4 -11 13 -6 L14 -9 Q-7 -15 -17 -8Z','#efe6ef',edge,.8*w)
 draw('M-15 -10 Q-3 -14 11 -12',null,gold,1.74*w)
 g.restore()
}

// Three separately moving edges: the top facing over the arm, the front
// turn with the blue clasp, then the trailing panel turning inside out.
function embroidery(ink,k,r,wrist,track){
 const {draw,grad}=ink
 const lift=smooth((k-70)/14),cross=smooth((k-70)/16),trail=smooth((k-71)/15)
 const lead=sub(add([985,535],r.shoulder_r),[1056,562])
 const drift=sub(wrist,[1144.68,818.89])
 const loose=curve(k,[[69,1,-1],[70,0,0],[76,-7,4],[80,-16,7],[86,-30,2]])
 const h=(x,y)=>add([x,y],mix(lead,drift,smooth((y-590)/195)))
 const b=(x,y)=>add([x,y],mix(drift,loose,smooth((y-780)/143)))
 const l=(x,y)=>add([x,y],loose)
 let flow
 const to=(x,y)=>add([x,y],flow(x,y))
 const point=(a,x,y,t)=>mix(a,to(x,y),t)
 const path=(d,pts,t,...paint)=>{
  let j=0
  const out=d.replace(/(\d+) (\d+)/g,(_,x,y)=>point(pts[j++],+x,+y,t).join(' '))
  return draw(out,...paint)
 }
 // The back fold and the toes of the facing move independently. The far
 // edge tucks under the embroidered panel, revealing the scaled tail.
 const fold=(x,y,u,v)=>mix(l(x,y),add([u,v],r.cape_tip),trail)
 const tip=track.capeTip=fold(1194,1013,1158,1017)
 const heel=fold(1142,1112,1107,954)
 const turn=fold(1169,1078,1139,988)
 const bg=draw('M'+mix(b(1078,820),[1065,824],trail)+' Q'+fold(1168,892,1114,940)+' '+tip+' C'+fold(1198,1037,1153,1002)+
   ' '+fold(1158,1046,1140,994)+' '+turn+' Q'+fold(1175,1093,1115,961)+' '+heel+
   ' Q'+fold(1065,985,1081,935)+' '+mix(b(1032,901),[1063,873],trail)+'Z',
   grad(...b(1081,879),...tip,'#584d88','#685c98','#5c518b'),'#8c80a457',1)
 ink.within(bg,()=>{
  draw('M'+fold(1180,991,1130,977)+' Q'+fold(1140,1051,1115,972)+' '+fold(1174,1109,1129,970)+
    ' Q'+fold(1174,1090,1122,978)+' '+turn+' L'+tip+'Z','#d6c9e6')
 })
 let stars=0,gems=0,main
 function pen(fn){
  flow=fn
  const q=ink.pen(fn)
  return (d,...paint)=>{
   if(d.startsWith('M951 561')){
    const P=(x,y,u,v,t=lift)=>point(h(x,y),u,v,t)
    const B=(x,y,u,v)=>point(b(x,y),u,v,cross)
    main=draw('M'+P(1029,559,951,561)+' L'+P(1063,565,990,553)+
     ' Q'+P(1105,589,1018,563)+' '+P(1104,633,1045,601)+
     ' Q'+P(1139,702,1063,643)+' '+P(1141,761,1081,685)+
     ' Q'+P(1134,778,1101,712)+' '+P(1130,816,1074,753)+
     ' C'+B(1131,854,1093,814)+' '+B(1181,969,1152,941)+' '+tip+
     ' Q'+fold(1160,991,1121,978)+' '+B(1135,988,1075,965)+
     ' L'+B(1074,928,1033,940)+' C'+B(1028,852,1016,823)+' '+B(961,770,975,731)+' '+P(1029,559,951,561)+'Z',...paint)
    return main
   }
   if(d.startsWith('M970 569')){
    cuff(ink,k,wrist)
    return path(d,[h(1045,648),h(1067,712),h(1119,731),
     h(1145,740),h(1159,775),h(1134,762),h(1102,744),h(1055,718),h(1045,648)],lift,...paint)
   }
   if(d.startsWith('M979 603'))return path(d,[h(1055,654),h(1073,713),h(1113,740),
     h(1143,752),h(1152,773),h(1092,729),h(1099,739),h(1104,734),h(1106,729),
     h(1097,732),h(1122,749),h(1128,749),h(1125,742)],lift,...paint)
   if(d.startsWith('M979 678')){
    // On the upright turn the front corner curls over the rear panel.
    // As it opens, its wedge of lining travels into the lower white edge.
    const C=(x,y,u,v)=>point(b(x,y),u,v,cross)
    draw('M'+C(1110,855,1040,792)+' Q'+C(1156,892,1073,810)+' '+C(1170,945,1088,878)+
      ' Q'+C(1172,968,1062,857)+' '+C(1134,1015,1036,840)+' L'+C(1098,914,1020,819)+'Z','#5c528f')
    draw('M'+C(1133,901,1040,798)+' L'+C(1171,944,1087,876)+
      ' Q'+C(1173,959,1068,868)+' '+C(1134,1015,1036,840)+'Z','#c7bbd9')
    draw('M'+C(1137,913,1063,851)+' Q'+C(1177,943,1078,867)+' '+C(1167,962,1086,876)+
      ' L'+C(1134,1015,1063,851)+'Z','#dcd1e6')
    track.cloak=C(1170,947,1088,878)
    return path(d,[b(981,721),b(1029,837),b(1170,869),b(1171,949),
     b(1137,892),b(1010,862),b(961,731)],cross,...paint)
   }
   if(d.startsWith('M984 689'))return path(d,[b(978,729),b(1024,837),b(1163,878),
     b(1168,946),b(1120,878),b(1042,855)],cross,...paint)
   if(d.startsWith('M1035 801'))return path(d,[b(1076,843),b(1060,850),b(1099,868),
     b(1102,860),b(1087,856),b(1122,888),b(1126,871),b(1114,874),b(1116,882),
     b(1125,891),b(1135,896)],cross,...paint)
   // Keep the lower scroll lines tied to the turned side of the fabric.
   const edge=d.startsWith('M1069')||d.startsWith('M1068')||d.startsWith('M1087')
   if(edge)return ink.pen((x,y)=>sub(point(l(1199+(x-1161)*.62,1019+(y-1016)*.44),x,y,trail),[x,y]))(d,...paint)
   if(d.startsWith('M1020 793')||d.startsWith('M1032 806')){
    return ink.pen((x,y)=>sub(point(l(1133+(x-1020)*.31,907+(y-793)*.37),x,y,cross),[x,y]))(d,...paint)
   }
   return q(d,...paint)
  }
 }
 const star=(x,y,radius,width,twist)=>{
  if(++stars===1)return ink.star(...mix(b(1074,757),[x,y],lift),radius,width,twist)
  const extend=smooth((k-71)/12)
  const visible=1-.64*Math.sin(extend*Math.PI)
  const pin=mix(l(1150,903),[x,y],extend)
  ink.within(main,()=>ink.star(...pin,radius*visible,width*visible,twist))
 }
 const gem=(x,y,...details)=>{
  const pos=++gems===1?mix(b(977,779),[x,y],cross):mix(h(1091,718),[x,y],lift)
  track[gems===1?'lowerGem':'upperGem']=pos
  if(gems===2&&lift<1){
   const e=add(pos,[0,-14])
   const a=mix(h(1053,591),e,lift)
   draw('M'+a+' Q'+add(a,[-6,38*(1-lift)])+' '+e,null,'#f7ca9e',1.6)
  }
  ink.gem(...pos,...details)
 }
 return {...ink,pen,star,gem}
}
export function cape(ink,art,k,s4,p,rig,native,fabric){
 if(k<=70)return old(fabric||ink,s4,art)
 const at=(...q)=>curve(k,q)
 const base=k>80?rig:{...rig,
  cape_trim:at([69,75,60],[74,48,39],[78,17,19],[81,3,10.51],[83,2,8]),
  cape_star:at([69,45,18],[74,32,11],[78,17,2],[81,7.85,-3.83],[83,6,-3]),
  cape_tip:at([69,35,19],[74,29,16],[78,10,0],[81,-.69,-19.11],[83,-.4,-14])}
 const [r,arm]=k>80?[rig,p]:reach(k,base,p)
 const turn=Math.atan2(r.elbow[0]-r.hand[0],118)
 const wrist=add(add(add([1094,817],r.hand),rot([-8,-48],turn)),arm.free)
 const anchors={pauldron:add([985,535],r.shoulder_r),capeTip:add([1158,1017],r.cape_tip)}
 const flow=y=>mix(mix(r.shoulder_r,r.cape_trim,smooth((y-562)/296)),
  mix(r.cape_star,r.cape_tip,smooth((y-900)/112)),smooth((y-806)/86))
 anchors.cloak=add([1088,878],flow(878))
 anchors.lowerGem=add([1027,817],flow(817))
 anchors.upperGem=add([1002,649],flow(649))
 const result=settle(k>=86?ink:embroidery(ink,k,r,wrist,anchors),r,native,arm)
 return {...result,...anchors}
}
