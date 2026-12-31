import {add,mul,mix,sub,smooth,angle,offset,point,deg,json,clamp} from './art.mjs'
import {rigFor} from '../../../../../idle_attack_3/v002/paint/rig.mjs'
const home=json('../../../keys/candidates/v002/records/K00.json')
const samples=json('measure/points.json')
const tracked=json('../../../review/rig_v001/source01/motion.json').frames
const factor=64/45
export function curve(n,anchors){
  let i=anchors.findIndex(row=>row[0]>=n)
  if(i<0) return anchors.at(-1).slice(1)
  if(i===0)return anchors[0].slice(1)
  const a=anchors[i-1],b=anchors[i],l=anchors[Math.max(0,i-2)],r=anchors[Math.min(anchors.length-1,i+1)]
  const span=b[0]-a[0], t=(n-a[0])/span
  function slope(k,x,y,z){
    if((z[k]-y[k])*(y[k]-x[k])<=0)return 0
    return span*(z[k]-x[k])/(z[0]-x[0])
  }
  return a.slice(1).map((v,k)=>{
    const d=smooth(t)
    return v+(b[k+1]-v)*d+t*(1-t)*((1-t)*slope(k+1,l,a,b)-t*slope(k+1,a,b,r))
  })
}
export function sample(n){
 const {rig}=rigFor('idle',1,1)
 const rest=samples[0],m=samples[n]
 const active=n<=6?0:1-smooth((n-43)/10)
 const rel=k=>mul(sub(m[k],rest[k]),factor*active)
 const belt=add(home.body.buckle,rel('buckle'))
 // The original 16:9 frame permits the tip to leave the safe field of the
 // 4:3 master. Rearticulate the reaching elbow; keep blade angle and length.
 const [reach]=curve(n,[[8,0],[10,2],[12,9],[14,19],[16,29],[18,34],[19,35],[21,33],[23,28],[26,17],[29,7],[32,1],[35,0]])
 const guard=add(add(home.blade.guard,rel('guard')),[reach,0])
 const alpha=(home.blade.angle+(m.angle-rest.angle)*active)*deg
 const Along=(x,y=0)=>offset(guard,alpha-Math.PI,x,y)
 const fist=Along(51),tip=Along(-548),pommel=Along(155),chain=Along(155,17),wrist=Along(89,-20)
 const [nod,bob]=curve(n,[[6,0,0],[7,.097,1],[8,.006,2],[10,-.094,3],[14,-.174,3],[18,-.21,3],[23,-.194,2],[32,-.091,-1],[36,-.066,-1],[41,-.021,-1],[46,.003,0],[51,0,0]])
 const rise=rel('head')
 // Locate the skull from the eye pivot, then carry the chin and ear together.
 // The eyelid drops faster than the rose when the eyes close. Correct the
 // skull centre with the displacement of the temple and draw the lids locally.
 const [lid]=curve(n,[[6,0],[7,9.7],[8,8.5],[10,6.2],[14,5.2],[20,4.7],[30,4],[35,3],[40,0]])
 const eye=add([925,429-lid],rise)
 const headBase=offset(eye,nod,-41,13)
 const head=offset(headBase,nod,18,-12.6)
 const tilt=curve(n,[[6,0],[7,.022],[9,.028],[13,-.003],[18,-.024],[23,-.017],[30,-.012],[36,.005],[44,0]])[0]
 const torso=(x,y)=>offset(belt,tilt,x-920,y-647)
 const stone=torso(916,545),collar=torso(901,509)
 const strength=clamp((home.blade.guard[0]-guard[0]+reach)/144)
 const b=sub(belt,home.body.buckle),near=add(b,[-3*strength,-8*strength]),far=add(b,[3*strength,-12*strength])
 const shoulder=add(home.blade.shoulder,near)
 const sL=add([987.46,536.64],far)
 const elbow=add(add(home.blade.elbow,mul(sub(tracked[n].points.elbow,tracked[0].points.elbow),factor*active)),[reach*.48,-.07*reach])
 const cuff=Along(156,-29.6)
 const palmTurn=curve(n,[[6,0],[7,-.23],[9,-.46],[13,-.67],[18,-.84],[24,-.79],[31,-.54],[39,-.16],[44,-.03],[48,0]])[0]
 const knuckles=add(home.far.knuckles,rel('hand'))
 const hand=offset(knuckles,palmTurn,-17.45415,-38.25379)
 const eL=point(sL,hand,.52,-7*strength)
 const [sway]=curve(n,[[6,-3.1],[8,-18],[11,-11],[14,5],[18,15],[21,15],[26,5],[31,-7],[35,-10],[39,-6],[44,3],[49,-4.6],[54,-3.1]])
 const charm=offset(chain,sway*deg,0,55.224)
 const [kR,kL]=['kneeR','kneeL'].map(k=>Math.asin(rel(k)[0]/184))
 const ankleR=[763,1226],ankleL=[981,1225]
 const kneeR=offset(ankleR,kR,46,-178),kneeL=offset(ankleL,kL,-5,-176)
 const lift=sub(headBase,[884,442])
 for(const k of ['ear','chin'])rig[k]=add(rig[k],lift)
 Object.assign(rig,{belt:sub(belt,[920,647]),neck:sub(collar,[901,509]),chest:sub(stone,[916,545]),
 shoulder_l:sub(shoulder,[806,559]),shoulder_l_tip:sub(shoulder,[806,559]),shoulder_r:sub(sL,[987,535])})
 for(const name of ['waist_l','waist_r','skirt_l_upper'])rig[name]=add(rig[name],b)
 const [wind]=curve(n,[[6,0],[8,.13],[11,.4],[16,.86],[21,1],[25,.95],[31,.7],[37,.42],[43,.13],[48,.01],[55,0]])
 const blink=n<7?1:n<34?0:[.09,.18,.33,.55,.78,.94][n-34]??1
 return {n,rig,belt,headBase,head,eye,nod,bob,collar,stone,tilt,torso,shoulder,sL,elbow,cuff,guard,wrist,tip,pommel,fist,chain,sway,charm,alpha,
   hand,eL,palmTurn,knuckles,ankleR,ankleL,kneeR,kneeL,kR,kL,strength,wind,blink}
}
