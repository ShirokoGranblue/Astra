import {curve,pixel,mix,zero,add} from './motion.mjs'
// The outer arc opens first. The point is still curling left when the
// thick part stretches right, then catches up, hooks and rolls under.
// Each row is a hand-plotted Bezier spine. Pairs are in source pixels.
// Frame, proximal handle, outgoing and incoming tangents at three joints,
// last two taper controls and the terminal.
// Rest is the i001 tail after applying its four joint offsets.
const rest=[1047.565,647.0088,1122.7706,683.1783,1125.5831,754.1939,1129.6888,803.9917,1093.1783,836.9884,1053.8033,844.0197,1009.1469,849.9608,991.5023,862.5307,990.0961,876.5932,989.393,881.5151,990.7992,887.8432,997.1273,882.9213]
const controls=[
 [6,...rest],
 [10,1050,632,1147,643,1152,728,1154,781,1137,809,1093,827,1068,837,1043,851,1042,862,1041,868,1043,872,1047,872],
 [14,1046,596,1172,618,1186,708,1196,761,1173,799,1131,821,1116,828,1105,832,1100,839,1097,842,1097,847,1099,851],
 [18,1040,586,1157,591,1207,675,1232,715,1221,767,1190,795,1176,805,1165,809,1157,812,1153,814,1152,815,1151,816],
 [22,1043,589,1163,582,1224,664,1265,718,1258,766,1230,787,1223,792,1215,795,1209,796,1206,796,1203,796,1200,795],
 [24,1042,597,1161,582,1234,670,1277,719,1273,765,1245,786,1237,792,1230,795,1225,796,1220,797,1217,796,1215,795],
 [26,1048,597,1164,602,1242,670,1288,710,1287,766,1263,788,1258,794,1252,797,1246,799,1242,800,1240,800,1239,799],
 [28,1042,615,1164,612,1245,674,1285,705,1301,767,1280,799,1276,805,1270,808,1265,810,1263,810,1261,810,1260,809],
 [30,1040,625,1160,622,1241,688,1289,727,1305,783,1291,812,1289,816,1287,819,1284,820,1282,821,1280,821,1279,821],
 [32,1041,620,1150,630,1224,701,1252,729,1305,780,1307,813,1308,817,1308,820,1308,823,1308,826,1307,828,1306,830],
 [34,1038,631,1143,653,1204,733,1246,787,1270,795,1305,814,1310,817,1313,820,1315,824,1317,827,1318,829,1318,832],
 [36,1035,634,1135,657,1192,742,1223,786,1240,818,1278,829,1287,832,1296,834,1302,834,1305,834,1307,833,1309,831],
 [38,1034,632,1135,679,1175,747,1202,793,1210,837,1254,850,1266,854,1275,855,1282,853,1287,852,1291,847,1293,841],
 [40,1035,628,1141,685,1161,755,1176,805,1170,850,1214,872,1230,880,1243,881,1254,875,1261,873,1264,869,1266,863],
 [42,1044,635,1138,704,1146,760,1154,820,1136,867,1171,891,1184,901,1194,904,1204,900,1209,899,1212,894,1213,886],
 [44,1046,641,1130,696,1132,759,1135,811,1096,870,1131,905,1140,914,1148,918,1156,918,1165,917,1168,913,1170,907],
 [46,1045,644,1124,695,1128,751,1133,816,1074,845,1085,899,1088,914,1096,922,1105,925,1113,928,1120,924,1122,919],
 [48,1048,643,1120,688,1125,754,1131,815,1052,844,1041,884,1036,902,1038,916,1048,923,1053,928,1059,930,1064,926],
 [50,1047,645,1120,686,1124,755,1128,812,1080,837,1044,866,1026,881,1017,895,1019,906,1020,914,1026,920,1034,917],
 [52,1047,647,1121,683,1125,755,1128,808,1090,840,1046,851,1013,859,996,878,998,894,999,899,1005,904,1010,901],
 [54,1047,647,1123,683,1126,754,1129,803,1092,837,1052,845,1008,850,991,867,990,882,990,889,993,894,998,888],
 [56,...rest]
]
const rootRow=[[6,986.1563,622.3191],[10,965,608],[14,944,602],[18,936,598],[21,931,597],[24,934,598],[28,940,602],[32,950,605],[36,962,610],[40,977,618],[44,986.1563,622.3191]]
// Measured foreshortening and bend corrections. The turn flattens the
// cross-section of the exposed arc, most visibly in frames 24 through 36.
// n, shoulder x/y, bend x/y, trailing control x, near and outer radii.
const turn=[
 [6,0,0,0,0,0,1,1],[7,0,0,3,0,3,1,1],
 [10,-3,3,-3,1,6,.98,.94],[12,-5,4,-5,0,3,.98,.91],
 [14,-7,6,-6,0,4,1,.86],[18,-3,3,0,0,2,.96,.82],
 [21,-2,4,1,0,-4,.97,.78],[24,-2,6,3,1,-7,.96,.73],
 [26,-6,6,-4,0,-6,.95,.71],[28,-9,5,-12,0,-6,.96,.74],
 [30,-6,5,-13,0,-8,.98,.76],[32,-5,5,-10,-1,-9,.98,.77],
 [34,4,-5,3,-7,4,1,.76],[36,3,-3,-1,-4,-4,1,.83],
 [38,3,-4,-3,-2,-13,.98,.9],[40,1,1,-6,0,-7,.97,.91],
 [42,-2,1,-6,0,-8,.98,.9],[46,-2,0,-5,0,-3,.99,.96],
 [50,-1,-3,-4,0,-2,1,.98],[54,0,0,0,0,0,1,1]
]
export function drawTail({draw,grad,within},n,rig={}){
 const track=curve(controls,n)
 const [sx,sy,mx,my,bx,r0,r1]=curve(turn,n)
 for(const [i,x,y] of [[0,0,sy*.2],[2,sx,sy],[4,mx,my],[6,bx,my*.4],[8,bx*.6,0]]){
   track[i]+=x;track[i+1]+=y
 }
 const p=[pixel(curve(rootRow,n))]
 for(let i=0;i<track.length;i+=2) p.push(pixel(track.slice(i,i+2)))
 const [a,q]=[p[0],p[9]]
 const diam=[46,47*r0,37*(r0+r1)*.5,27*r1,25*r1,13*r1,9*r1,8*r1,4,2.85,2.2,1,.1]
 const section=[0,3,6,9].map(j=>[0,1,2,3].map(i=>[...p[i+j],diam[i+j],zero]))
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
 // Under the dress, the tail continues to the pelvis. Preserve the tangent
 // at the exposed part. Moving cloth can uncover the proximal scales.
 const root=add([931,786],rig.belt??zero)
 section.unshift([[...root,38,zero],[...add(root,[41,42]),45,zero],
    [...mix(a,p[1],-.42),45.58,zero],[...a,46,zero]])
 let path=[],dist=0
 for(const cp of section)for(let j=path.length?1:0;j<=72;j++){
  const v=j/72,u=1-v,coef=[u**3,3*u*u*v,3*u*v*v,v**3]
  let x=0,y=0,w=0
  cp.forEach(([a,b,c,o],i)=>{x+=coef[i]*(a+o[0]);y+=coef[i]*(b+o[1]);w+=coef[i]*c})
  if(path.length)dist+=Math.hypot(x-path.at(-1).x,y-path.at(-1).y)
  path.push({x,y,w,d:dist})
 }
 const hidden=path[72].d
 dist-=hidden
 for(let i=0;i<path.length;i++){
  path[i].d-=hidden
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
 // Use the same scale indices throughout extension and recovery.
 const stretch=dist/597.5
 for(let k=54;k<597.5*.67;k+=23){
  const d=k*stretch
  let h=1.52-Math.max(0,d/dist-.39)*.76
  draw('M'+pt(d-19,.78)+' Q'+pt(d+1,h)+' '+pt(d+21,h-.22)+' Q'+pt(d+26,.97)+' '+pt(d+10,.75)+' Z','#d5c8e3','#ac9fbe',.90)
 }
 const body=draw(stripe(-1,1),grad(...a,...q,'#ede4f2','#ece4f5','#e5def2'),'#afa0c4',1.1)
 within(body,()=>{
  draw(stripe(.52,1),'#d7cce6')
  draw(stripe(.84,1),'#c8bcdc')
  draw(stripe(-1,-.80),'#dcd1ea')
  for(let k=-94;k<597.5*.77;k+=Math.max(14,30-16*Math.max(0,k/597.5))){
   const d=k*stretch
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

 return {root,mid:p[3],tip:p[12]}
}
