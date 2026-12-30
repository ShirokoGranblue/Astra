// All positions are in registered 2048 x 1536 pixels. Angles increase clockwise.
import {idle} from '../../../idle/v001/paint/S1/v002/timing.mjs'
import {pose} from '../../../attack_3/v001/paint/S4/v010/pose.mjs'
import {smooth,mix,add,scale} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
export const phases=[1,32,56,79], rise=6, settle=7
const lerp=(a,b,t)=>a+(b-a)*t
const seq=(a,b,t)=>Array.isArray(a)?mix(a,b,t):lerp(a,b,t)
const rest=idle(0)
const attackEnd=pose(51.199606)
const unit=(v,w)=>Math.atan2(w[1]-v[1],w[0]-v[0])*180/Math.PI
const pushHand=[659.558,798.884], pushAngle=unit(pushHand,[178.525,1155.826])
const lastAngle=unit(attackEnd.fist,[371.207,1319.054])
const sine=t=>Math.sin(t*Math.PI)
const q=(t,r)=>t*(1+r*(1-t))
// The first open S1 frame is the incoming endpoint. The outgoing endpoint is
// the first breathing exposure. No static attack endpoint enters the cut.
export function bridge(phase,index,out){
 const t=index/(1+(out?settle:rise))
 const at=out?0:phase-1
 const p=idle(at)
 const bone=out?1-q(t,.84):smooth(t)
 const hair=out?1-q(t,.25):smooth(t*.97)
 const cloth=out?1-smooth(t):smooth(t*.94)
 const roll=out?1-q(t,.76):t*(.24+.76*t*t)
 const body=out?attackEnd:{
   shoulder:[797,576],elbow:[750,687.5],head:[924.6,479.25],
   collar:[901.8,509.3],far:[985.3,536],turn:1,n:71,frame:71,
   swordN:71,belt:[910,666],fist:pushHand}
 const homeHead=p.head, initialHair=p.hairAt, baseFabric=p.fabric
 for(const k of ['n','frame','turn','swordN','belt','shoulder','elbow','head','collar','far'])
   p[k]=seq(p[k],body[k],bone)
 p.buckle=mix(p.buckle,out?[937.9,654.7]:[920.75,648.4],bone)
 p.fist=mix(p.fist,body.fist,roll)
 if(!out){
   // Pull the elbow away from the seam before the wrist turns up.
   p.fist=add(p.fist,[-3.2*sine(t),3.1*sine(t)+3.9*sine(t)*t*t])
   p.elbow=add(p.elbow,[-4.6*sine(t),-1.1*sine(t)])
   p.shoulder=add(p.shoulder,[-1.9*sine(t),-1.8*sine(t)])
 }else{
   p.fist=add(p.fist,[-1.6*sine(t),1.1*sine(t)])
 }
 const blade=out?(1-t)**2.66:t*(.21+.79*t**5.9)
 p.swordAngle=lerp(p.swordAngle,out?lastAngle:pushAngle,blade)
 p.ornament=lerp(p.ornament,out?-10:7,cloth)+(out?-5.6:-1.25)*sine(t)
 p.nod=lerp(p.nod,out?-.002:.006,bone)
 // Keep lock roots attached to the skull. The four ends and the veil
 // travel on independent arcs, without resampling the painted portrait.
 const offsets=out?[[31.6,-.7],[15.9,-5],[6.5,-4.4],[11.6,8.8]]:
                   [[3.2,-3.8],[-4.2,2.6],[-5,2.6],[-9.6,6]]
 p.hairAt=pt=>{
   const [x,y]=pt,anchor=rest.hairAt(pt), root=smooth((x-645)/170)*smooth((736-y)/184)
   const [a,b,c,d]=offsets
   const bow=mix(mix(a,b,smooth((y-458)/128)),mix(c,d,smooth((y-655)/102)),smooth((y-574)/98))
   const target=add(anchor,bow),f=1-root
   const shift=add(p.head,scale(homeHead,-1))
   return mix(add(initialHair(pt),shift),
     add(mix(initialHair(pt),target,hair),scale([out?1.7:-3.3,out?1.5:2.1],sine(t))),f)
 }
 for(const k of ['temple','endLock','earAngle','fringe','fold','farLock','tuft','fingers','flex','wristRoll'])
   p[k]=lerp(p[k],out?0:rest[k],hair)
 p.follow={...p.follow,lift:p.follow.lift*(1-bone),reach:p.follow.reach*(1-bone)}
 const target=out?{free:[27.6,7.7],cloak:[-5,-6],cloakTip:[-6,-13],cloakFacing:[-9,-13],capeUpper:[-3,1]}:
   {free:[-4,3],cloak:[-4,-6],cloakTip:[-3,-3],cloakFacing:[22,-2],capeUpper:[-3,-22]}
 for(const k in target)p[k]=mix(p[k],target[k],k==='free'?bone:cloth)
 p.tabard=lerp(p.tabard,out?8:0,cloth)
 p.medals=mix(p.medals,out?[-.028,-.038]:[0,0],cloth)
 p.fabric=(kind,X,Y)=>{
   const uv=baseFabric(kind,X,Y),local=rest.fabric(kind,X,Y)
   const lower=smooth((Y-70)/466),near=1-smooth((X-302)/260)
   const drift=out?mix([17,2],[7,1.1],near):mix([1,1],[-1,-4.7],near)
   const hem=add(local,mix(out?[17.6,6.8]:[.8,.5],drift,lower))
   const wave=[(out?-2.15:2.4)*near,1.2*Math.cos(X*.015+Y*.01)]
   return add(mix(uv,hem,cloth),scale(wave,lower*sine(t)))
 }
 for(const side of ['near','far']){
   const rig=p.wings[side],prior=rest.wings[side],far=side==='far'
   const move=out?(far?[41.4,-1.2]:[2.5,-9]):(far?[-2.3,-11.7]:[-.1,-19.4])
   rig.tip=mix(rig.tip,add(prior.tip,move),cloth)
   rig.knuckle=mix(rig.knuckle,add(prior.knuckle,scale(move,.54)),hair)
   rig.root=mix(rig.root,add(prior.root,out?[24,3]:[0,0]),bone)
   rig.bow=lerp(rig.bow,0,hair)
 }
 p.tailCatch=out?1-smooth(t*.93):smooth(t)
 return p
}
