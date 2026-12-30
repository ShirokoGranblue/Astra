// The release keeps the 96 Hz attack samples. Do not use the discarded A081.
import {add,mix,smooth} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {release} from '../../../attack_3/v001/paint/S1_S4/v010/timeline.mjs'
import {library} from '../../../attack_3/v001/paint/S1_S4/v009/motion.mjs'
import {pose} from '../../../attack_3/v001/paint/S4/v010/pose.mjs'
import {frameOf} from '../../../attack_3/v001/paint/S4/v010/frame.mjs'
import {rigFor} from '../../v002/paint/rig.mjs'
import controls from '../../v002/paint/start.json' with {type:'json'}
const {controls:handle}=await library('../../S4/v010/sword.mjs',s=>s+'\nexport {controls}')
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const end=release(98)
export function sockets(k){
 const i=k-80,t=Math.max(0,i/8)
 const phase=k<=80?release(k+18):end+(154-end)*t,s4=pose(phase-83)
 const {p,rig,skull}=rigFor('out',1,Math.max(0,i))
 const frame=frameOf(s4)
 if(i<=0){
  const a=controls.a
  const grip=handle({...s4,n:s4.swordN})
  Object.assign(p,s4,{buckle:frame.B,swordAngle:grip.angle,ornament:grip.sway})
  const shift=delta(p.head,[924,478.42]),chest=delta(s4.collar,[901,509])
  skull.splice(0,2,...shift)
  const turn=frame.tilt
  const move=(key,d)=>rig[key]=add(a[key],d)
  for(const key of ['ear','chin','rose','ahoge'])move(key,shift)
  move('belt',delta(frame.B,[920,648]))
  move('chest',add(delta(frame.B,[920,648]),[101*turn,0]))
  move('neck',chest)
  move('shoulder_r',delta(s4.far,[985,535]))
  for(const key of ['shoulder_l','shoulder_l_tip'])move(key,delta(s4.shoulder,[804,576]))
  for(const key of ['waist_l','waist_r','skirt_l_upper'])move(key,delta(frame.B,[920,648]))
 }
 // Take the rotation from the upper spine. A change in the separation
 // of the clavicles must not rotate the enamel crown away from its socket.
 const rate=smooth((k-72)/12)
 const shift=delta(s4.head,[924,478.42])
 const cranial=mix(add(shift,[-.4,-.3]),mix(rig.chin,rig.ear,.5),rate)
 const angle=(-.004)*(1-rate)+rate*(rig.rose[1]-rig.ear[1])/135
 rig.ear=rig.chin=cranial
 rig.rose=add(cranial,[0,135*angle])
 rig.ahoge=mix(add(cranial,[6,-5]),rig.ahoge,smooth((k-72)/11))
 const ring=frame.at(79,37)
 const arm=mix(delta(ring,[987,535]),rig.shoulder_r,smooth((k-74)/11))
 const armorTurn=(-.056+frame.tilt*.25)*(1-rate)+rate*(rig.shoulder_r[1]-rig.chest[1])/72
 return {s4,p,rig,phase,skull,arm,armorTurn,frame}
}
