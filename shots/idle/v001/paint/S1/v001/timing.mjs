// All displacements are in the registered 2048 canvas. The last sampled
// pose has t=95/96. Sample t=1 only as a test of the continuous boundary.
import {readFileSync} from 'node:fs'
import {pose} from '../../../../../attack_3/v001/paint/S4/v010/pose.mjs'
import {smooth,mix,add} from '../../../../../attack_3/v001/paint/S4/v010/../../S1/v007/ink.mjs'
const fits=JSON.parse(readFileSync(new URL('cadence.json',import.meta.url)))
const tau=2*Math.PI
const w=tau/96
function signal(id,d,n){
 const v=fits[id],t=n*w
 let r=0
 for(let k=1;k<=3;k++)r+=(v[2*k-1][d]*Math.sin(t*k)+v[2*k][d]*Math.cos(t*k))*(k===3?.57:1)
 return r
}
const times=(v,k)=>v.map(x=>x*k)
export function idle(frame){
 const n=((frame%96)+96)%96, s=n*w, p=pose(71)
 // The measured collar rises at src_0032. Eliminate the second short
 // heave, with a longer descent than rise and a continuously turning ribcage.
 const breath=d=>{const a=(n-34-d)*w; return .5+.5*Math.cos(a-.095*Math.cos(a)+.095)}
 const U=breath(0)-.165, V=breath(2)-.165
 const dx=.85*U-.5*Math.sin(s),dy=-5.78*U
 const lift=[dx,dy]
 const osc=(id,d,lag=0)=>signal(id,d,n-lag)
 const gust=(lag=0)=>Math.sin(s-w*lag-.25)
 const ripple=(lag=0)=>Math.sin(2*(s-w*lag)+.64)
 p.exposure=n
 p.collar=add(p.collar,lift)
 p.head=add(p.head,[dx-.30*gust(3),dy+.23*(V-U)])
 p.shoulder=add(p.shoulder,[dx-1.0*V,dy-.91*V])
 p.elbow=add(p.elbow,[-1.35*V+gust(8)*.54,-2.05*V])
 p.far=add(p.far,[dx+.6*V,dy-.41*V])
 p.ornament=.1-.38*osc('jewel',0,2)+1.36*gust(9)
 p.earAngle=.034*ripple(6)+.019*gust(9)
 p.tuft=.95*gust(7)-1.03*ripple(7)
 p.temple=1.54*gust(6)-1.18*ripple(1)
 p.nod=.0036*gust(17)
 p.free=[.095*osc('cape',0,3),dy*.36+.42*gust(13)]
 p.fastener=[.125*osc('cape',0,5),dy*.78]
 const c=(lag,ax,ay)=>[ax*osc('cape',0,lag)+1.9*gust(lag),ay*osc('cape',1,lag)+1.2*ripple(lag+4)]
 p.capeUpper=add(c(0,.156,.16),times(lift,.61))
 p.cloak=c(3,.56,.5)
 p.cloakTip=add(c(6,.67,.73),[-.9,0])
 p.cloakFacing=c(7,.69,.60)
 p.tabard=.87*osc('sash',0,1)
 p.medals=[-.043*gust(10)+.025*ripple(1),-.042*gust(12)+.02*ripple(5)]
 // Each tuft gets swept back by its own lag. Root, first curl, middle
 // break and the free return are laid out before drawing any shadow paths.
 const A=[.44*osc('loop',0,0)-4, .77*osc('loop',1,2)+dy*.55]
 const B=[.90*osc('wave',0,1)-5,.55*osc('wave',1,3)+dy*.45]
 const C=[.83*osc('bend',0,3)-6,.58*osc('bend',1,4)+dy*.3]
 const D=[1.07*osc('spiral',0,5)-7+3.5*gust(18),.94*osc('spiral',1,6)+3.15*ripple(11)]
 p.curls=[A,B,C,D]
 p.hairAt=([x,y])=>{
  const a=mix(A,B,smooth((y-470)/120)), b=mix(C,D,smooth((y-670)/102))
  const free=mix(a,b,smooth((y-585)/94))
  const root=smooth((x-655)/173)*(.38+.62*smooth((731-y)/208))
  const shift=mix(free,lift,root)
  const twist=Math.sin((y-478)*.029+.9)*smooth((806-x)/190)
  return [x+shift[0]+twist*2.8*gust(7),y+shift[1]+twist*1.84*ripple(10)]
 }
 // Lining, pleat and leading embroidery respond independently, with
 // sewn points converging at the waist. Legs never inherit cloth offsets.
 const panel=(id,k,l,a,b)=>[a*osc(id,0,k)+3.2*gust(k),b*osc(id,1,l)]
 p.panels={
   lip:panel('hem',-2,0,.63,.39),edge:panel('hem',1,2,.7,.42),
   liner:panel('lining',3,4,.65,.55),back:panel('lining',5,6,.38,.4),
   fold:panel('sash',6,5,1.26,1.5),far:panel('skirt',3,3,.55,.53)}
 p.fabric=(kind,X,Y)=>{
  if(kind==='leg')return [X,Y]
  const f=p.panels, local=smooth((Y-80)/450)
  const left=kind==='deep'?mix(f.liner,f.back,smooth((X-245)/178)):
      (kind==='pleat'?mix(f.back,f.fold,smooth((X-342)/170)):mix(f.lip,f.edge,smooth((Y-391)/160)))
  const middle=mix(f.fold,times(f.far,.32),smooth((X-559)/125))
  let off=kind==='far'?f.far:mix(left,middle,smooth((X-390)/170))
  // Sew the violet return to the lining at the lower corner. Permit
  // billow above the stitching while keeping the underside continuous.
  if(kind==='front'){
   const seam=smooth((Y-540)/91)*smooth((358-X)/90)
   off=mix(off,mix(f.liner,f.back,smooth((X-245)/178)),seam)
  }
  if(kind==='deep')off=mix(off,f.far,smooth((X-633)/121))
  const fall=kind==='far'? .69+.31*smooth((Y-325)/260):1
  const bow=smooth((Y-252)/265)*Math.sin(.014*X+.015*Y)
  return [X+local*(off[0]*fall+bow*2.9*gust(10)),Y+local*(off[1]*fall+bow*2.3*ripple(11))]
 }
 // Each wing has a clavicle, wrist and distal rib. The membranes bow
 // slightly after the bony tips. Keep left and right wings in phase.
 function wing(far){
   const a=far?1:0
   const u=.90*osc('wingl',1,a)+.10*osc('wingr',1,a)
   const sweep=(34-u)*.39+6.6*gust(6)
   const base=add(far?[972,588]:[810,563],lift)
   const hand=add(far?[1026,476]:[629,507],[(far?1:-1)*sweep*.13,dy-sweep*.2])
   const tip=add(far?[1178,782]:[446,801],[(far?.49:-.54)*sweep,dy-sweep])
   return {root:base,knuckle:hand,tip,bow:2.7*ripple(7+a)+1.8*gust(12)}
 }
 p.wings={near:wing(false),far:wing(true)}
 p.tailPhase=s
 return p
}
