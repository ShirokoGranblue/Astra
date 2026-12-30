// Reuse the accepted wing, tail, long hair and hem control points unchanged.
// Resolve head, shoulders and the sword arm in 2048 x 1536 registration.
import {readFileSync} from 'node:fs'
import {idle as v1} from '../v001/timing.mjs'
import {smooth,add} from '../../../../../attack_3/v001/paint/S4/v010/../../S1/v007/ink.mjs'
const source=JSON.parse(readFileSync(new URL('../v001/measurements.json',import.meta.url))).frames
const count=96, tau=2*Math.PI, cycle=i=>((i%count)+count)%count
// Low pass the measured tracks across the wrap. A small common breathing
// component keeps wrist and chin in time at the two reversals.
const channels={}
function fit(id,k){
 const q=source.map((f,i)=>f.delta[id][k]-.52*source[count-1].delta[id][k]*i/count)
 const C=[]
 for(let h=1;h<=4;h++){
  const a=tau*h/count,f=[1,1,.72,.34][h-1]*2/count
  C.push([a,f*q.reduce((u,x,i)=>u+x*Math.cos(a*i),0),f*q.reduce((u,x,i)=>u+x*Math.sin(a*i),0)])
 }
 const at=t=>C.reduce((acc,[a,b,c])=>acc+b*Math.cos(a*t)+c*Math.sin(a*t),0)
 const hi=(at(31.8)+at(78.3))/2,lo=(at(55.2)+at(4.5))/2
 return t=>(at(t)-lo)/(hi-lo)
}
for(const id of ['chest','near','chin','rose','horn','belt','palm','gem','tip','free','bend']){
 channels[id]=[fit(id,0),fit(id,1)]
}
const measured=(n,d=0)=>channels.near[1](n-d)*.40+channels.chest[1](n-d)*.26+
 channels.chin[1](n-d)*.18+channels.rose[1](n-d)*.16
export function idle(frame){
 const p=v1(frame), n=cycle(frame), z=tau*n/count, oldHead=p.head
 const u=measured(n),lift=u-.025
 const fore=(d=0)=>.68*measured(n,d)+.32*channels.palm[1](n-d)
 const delayed=(delay)=>fore(delay)-fore(0)
 const arm=fore(.48), reach=.76*channels.free[0](n-.35)+.24*arm
 // Gentle extension at the neck, keeping the mandible on the collar.
 // All cranial attachments turn about the same point behind the chin.
 p.collar=[901+1.75*lift,509-5.86*lift]
 p.head=[924+1.49*lift+.19*Math.sin(z),478.42-6.44*lift]
 p.nod=-.0445*(.81*measured(n,.48)+.19*channels.horn[0](n-.43))+.00155*Math.sin(z)
 p.buckle=[920+1.11*lift,648-2.56*(.83*lift+.17*channels.belt[1](n+.45))]
 p.shoulder=[804-.47*lift,576-6.87*lift]
 p.far=[986+1.31*lift,536-8.75*lift]
 // A two-link arm follows the lifted clavicle, with the wrist last to settle.
 p.elbow=[758-7.06*fore(.18)-.52*Math.sin(2*z+.1),690-8.25*fore(.26)]
 p.fist=[687-8.41*(.68*channels.palm[0](n)+.32*arm),813-11.19*arm]
 const blade=.52*channels.tip[1](n-.56)+.29*channels.tip[0](n-.37)+.19*fore(1.47)
 p.swordAngle=135.11+1.49*blade+.064*Math.sin(2*z-1)
 p.ornament=1.68*p.ornament+4.6*delayed(4)
 p.free=[23.6*reach-.76*Math.sin(z),-12.35*(.57*reach+.43*channels.free[1](n-.55))]
 p.fingers=delayed(3.7)*.106-.057*reach
 p.flex=.076*(fore(3.1)-.16)+.014*Math.sin(2*z-1.73)
 p.wristRoll=.15*reach+.042*Math.sin(2*z-.42)
 // Delay the free ends more than the small fringe. All three near locks
 // pass in front of the neck and stay rooted between the ear and cheek.
 const short=fore(1.12), long=.74*fore(2.8)+.26*channels.bend[0](n-.7)
 p.fringe=3.34*(short-.45)+.34*Math.sin(z-.45)
 p.temple=17.3*(short-.36)+.8*Math.sin(z-.9)
 p.endLock=27.6*(long-.35)+1.11*Math.sin(z-1.25)
 p.fold=3.1*Math.sin(2*z-1.33)-2.4*(long-.36)
 p.farLock=8.5*(fore(2.08)-.40)+.6*Math.sin(z+.35)
 p.earAngle=-.187*(fore(2.23)-.45)+.02*Math.sin(2*z-.16)
 p.tuft=.61*p.tuft+1.46*(fore(1.17)-.32)
 const locks=p.hairAt,cs=Math.cos(p.nod),sn=Math.sin(p.nod)
 p.hairAt=point=>{
  const [x,y]=point,xy=locks(point),u=x-oldHead[0],v=y-oldHead[1]
  const root=smooth((x-680)/153)*smooth((686-y)/204)
  return add(xy,[(p.head[0]-oldHead[0]+(cs-1)*u-sn*v)*root,
                 (p.head[1]-oldHead[1]+sn*u+(cs-1)*v)*root])
 }
 p.follow={lift,arm,blade,reach,nod:p.nod,fringe:p.fringe,temple:p.temple,end:p.endLock,far:p.farLock,ear:p.earAngle,flex:p.flex}
 return p
}
