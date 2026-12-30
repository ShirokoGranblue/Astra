import {library} from '../../../../attack_3/v001/paint/S1_S4/v009/motion.mjs'
import {mix,smooth} from '../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {legs as boots} from '../../../../attack_3/v001/paint/S1/v007/gown.mjs'
import {trace,stamp,sew,seam} from './seams.mjs'

// Give each boot its own shin, knee and thigh widths. Both soles and ankle
// mounts stay on the stationary master. Coordinates in master units.
const outlines=[
 [[865,766],[855,792],[848,820],[840,847],[833,871],[825,897],[818,923],
  [810,951],[801,992],[797,1011],[792,1024],[786,1030],[781,1040],
  [774,1056],[769,1070],[766,1083],[763,1098],[761,1114],[758,1129],
  [755,1148],[755,1166],[754,1183],[754,1197],[748,1210],[748,1223],
  [780,1229],[781,1217],[784,1204],[787,1190],[792,1173],[798,1156],[804,1141],
  [810,1125],[816,1112],[820,1097],[826,1082],[831,1069],[834,1054],
  [837,1044],[839,1036],[843,1023],[852,1004],[865,968],[877,939],
  [884,916],[892,892],[899,867],[906,840],[912,814],[916,787]],
 [[941,780],[942,807],[943,833],[944,860],[945,884],[946,909],[947,933],
  [948,962],[949,1000],[949,1019],[949,1032],[947,1038],[947,1048],
  [946,1062],[945,1077],[946,1092],[946,1107],[949,1122],[952,1137],
  [955,1154],[960,1170],[962,1187],[965,1200],[965,1213],[965,1226],
  [997,1222],[998,1210],[999,1197],[998,1184],[998,1168],[997,1151],[998,1135],
  [999,1120],[999,1105],[999,1091],[999,1077],[999,1062],[998,1048],
  [998,1038],[998,1030],[998,1017],[999,998],[1001,959],[1002,930],
  [1003,905],[1004,881],[1004,856],[1003,830],[998,803],[989,776]]
]
const {legs,band}=await library('../../S4/v010/gown/legs.mjs',m=>m
 .replace("const contour='M'","const line='M'")
 .replace('return {contour,T','const contour=s.fit(near,line);return {contour,T')
 .replace(/draw\('M'\+v\(\.146,7\).*?\n/,"ink.light(b)\n")
 .replace('  band(ink,b)','  ink.strap(b)')
 +'\nexport {band}')
export function greaves(ink,k,s,art,native){
 const {g}=ink,t=smooth((k-70)/14)
 const home=trace(ink,i=>boots({...i,cel:()=>{}}))
 const contours=[]
 const fit=(near,d)=>{
  const points=outlines[near?0:1]
  let j=0
  const line=d.replace(/(-?[.0-9]+),(-?[.0-9]+)/g,(_,x,y)=>{
   const [X,Y]=points[j++]
   return mix([+x,+y],[X-300,Y-600],t).join(' ')
  })
  if(j!==points.length)throw Error('Boot contour knots changed')
  contours.push(line)
  return line
 }
 function light({near,lower:v}){
  const targets=near?[[810,1058],[784,1114],[775,1156],[765,1214],[789,1121],[803,1090]]:
    [[983,1058],[987,1114],[987,1156],[991,1214],[992,1121],[989,1090]]
  const [a,b,c,d,e,f]=[[.146,7],[.33,14],[.61,9],[.964,2],[.49,15],[.27,14]].map(([q,x],i)=>{
   const [u,y]=targets[i]
   return mix(v(q,x),[u-300,y-600],smooth((k-70)/11))
  })
  ink.draw('M'+a+' C'+b+' '+c+' '+d+' Q'+e+' '+f+'Z','#81759aab')
 }
 function strap(b){
  const a=trace(ink,i=>band(i,b))
  const j=b.near?0:1
  g.save();g.translate(-300,-600)
  sew(ink,a[0],home[4+j],t,[[0,4,0,4]])
  sew(ink,a[1],home[10+j],t,[[0,4,0,4]])
  stamp(ink,a[2],1-t)
  sew(ink,a[5],home[6+j],t,[[0,4,0,4]])
  for(const i of [3,4,6,7,10,12,13])stamp(ink,a[i],1-t)
  const z=5*j
  sew(ink,a[9],home[8],t,seam([[0,z],[2,z+1],[4,z+2],[6,z+3],[8,z+4]]))
  sew(ink,a[11],home[9],t,[[0,1,2*j,2*j+1]],false)
  stamp(ink,home[12],t);stamp(ink,home[13],t)
  g.restore()
 }
 const at=(kind,x,y,X,Y)=>{
  const base=s.at(kind,x,y,X,Y)
  const target=x===596?[568,258]:x===715?[672,258]:x===552?[519,417]:[673,418]
  return mix(base,target,t)
 }
 const roll=smooth((k-70)/15),r=1-roll
 // Keep the crown of the far thigh inside its slanted brocade edge.
 const hip=ink.draw('M640 633 H'+(949+72*r)+' L'+(1004+40*r)+' 843 L'+(1012+42*r)+' 1150 L1120 1320 V1370 H640Z')
 let joints
 ink.within(hip,()=>{
  g.save();g.translate(300,600)
  joints=legs({...ink,strap,light},{...s,fit,at},art)
  g.restore()
 })
 // Reuse the stationary boot inlays once each panel reaches its
 // measured arc. Keep the sole and the ankle settings fixed on K13.
 if(k>=80){
  const shaft=smooth((k-79)/7),top=1210-206*shaft
  const edge=ink.draw('M736 1213 L746 '+top+' Q857 '+(top-15)+' 1012 '+top+' L1005 1210 Q961 1204 938 1211Z')
  ink.within(edge,()=>{
   g.save();g.translate(300,600)
   g.clip(ink.draw(contours.join(' ')));g.translate(-300,-600)
   boots({...ink,draw:()=>{}},native)
   g.restore()
  })
 }
 return joints
}
