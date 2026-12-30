// Neck and pauldron are drawn in the original (740,356) registration window.
import {layout,foundation,yoke,plate} from './cuirass.mjs'
import {curve} from './pose.mjs'
import {readFileSync} from 'node:fs'
import {freeHand,chain} from './drapery.mjs'
import {enamel} from './pauldron.mjs'
import {tail} from './tail.mjs'
const track=JSON.parse(readFileSync(new URL('../v003/motion.json',import.meta.url)))
const times=[0,18,39,49,71]
const clamp=x=>Math.min(1,Math.max(0,x))
const cream='#f2e9f0',pale='#f6edf4',gold='#f6ccac',thread='#e2ad88',edge='#aa96b470',line='#af9cbc80',pearl='#d5cbe3'
const point=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const add=(p,x,y)=>[p[0]+x,p[1]+y]
function grid(p){
 const {n}=p
 const at=(...a)=>curve(n,times.map((t,i)=>[t,...(typeof a[i]==='number'?[a[i]]:a[i])]))
 const collar=add(p.collar,-740,-356)
 const r=layout(p),stone=add(r.points.stone,-740,-356)
 const far=add(r.at(curve(p.turn,[[0,-19],[.1,29],[.25,64],[.47,76],[.75,78],[1,79]]),
   curve(p.turn,[[0,37],[.22,19],[.5,24],[.80,34],[1,37]])),-740,-356)
 return {at,collar,stone,far}
}
const sample=(n,k,i)=>{
 const t=Math.max(0,Math.min(71,n)),a=Math.floor(t),b=Math.min(71,a+1)
 return (1-t+a)*track[a][k][i]+(t-a)*track[b][k][i]
}
const speed=(n,k,i,dt=3)=>sample(n+dt,k,i)-sample(n-dt,k,i)
export function dragon(ink,p){
 const {n}=p
 // The reference video loses the tip behind the hem. The bend holds
 // back while the tail root travels with the pelvis, then catches up.
 const xy=(...q)=>curve(n,q)
 const tip=xy([0,-34,-4],[5,-35.3,0],[12,-36,-15],[20,-20,-43],[27,14,-60],[35,9,-10],[40,-4,8],[47,-23,3],[54,-17,-14],[62,3,-6],[71,0,0])
 const mid=xy([0,-10,20],[9,-15,10],[18,16,4],[25,29,-18],[31,31,-14],[39,27,-1],[49,20,-4],[56,6,0],[62,-2,2],[71,0,0])
 const bend=xy([0,-14,3],[8,-23,-3],[17,-8,-14],[25,13,-42],[32,23,-28],[39,17,4],[44,9,6],[53,-1,-6],[62,-3,-1],[71,0,0])
 const root=xy([0,-88,59],[14,-90,42],[23,-63,10],[36,-36,1],[48,-18,1],[55,-15,0],[71,-15,0])
 tail(ink,{belt:root,cape_star:root,tail_mid:mid,tail_bend:bend,tail_tip:tip})
 return {tip:add(tip,1069,1262),mid:add(mid,1253,1078)}
}
function trim({g,draw},a,b,c,d,w){
 const rail=(f,r=0)=>{
  const z=1-f
  const pt=[a[0]*z**3+3*b[0]*z*z*f+3*c[0]*z*f*f+d[0]*f**3,a[1]*z**3+3*b[1]*z*z*f+3*c[1]*z*f*f+d[1]*f**3]
  const angle=Math.atan2(z*z*(b[1]-a[1])+2*z*f*(c[1]-b[1])+f*f*(d[1]-c[1]),z*z*(b[0]-a[0])+2*z*f*(c[0]-b[0])+f*f*(d[0]-c[0]))
  return add(pt,-r*Math.sin(angle),r*Math.cos(angle))
 }
 const path='M'+a+' C'+b+' '+c+' '+d
 draw(path,null,gold,w+2)
 draw(path,null,cream,w)
 const N=6
 for(let i=0;i<N;i++){
  const pt=(x,r)=>rail((i+x)/N,r*w)
   draw('M'+pt(-.09,.1)+' C'+pt(.33,.18)+' '+pt(.28,-.23)+' '+pt(.63,-.17)+' Q'+pt(.88,-.15)+' '+pt(.8,.033)+' Q'+pt(.72,.2)+' '+pt(.54,.10),null,'#f5cba4',3.0)
   draw('M'+pt(.55,.12)+' Q'+pt(.62,.016)+' '+pt(.74,.11)+' Q'+pt(.79,.15)+' '+pt(.54,.1)+'Z','#f4c79e')
   draw('M'+pt(.47,-.16)+' C'+pt(.10,-.18)+' '+pt(.13,.22)+' '+pt(-.025,.105)+' Q'+pt(.25,.16)+' '+pt(.47,-.16)+'Z','#f5c59c')
   draw('M'+pt(.01,.21)+' Q'+pt(.13,.22)+' '+pt(.22,.07)+' Q'+pt(.18,.28)+' '+pt(.01,.21)+'Z','#eebd92')
 }
}
function shoulderPlate(ink,p,art){
 const {g,draw,within}=ink
 const {at,far:F}=grid(p)
 g.save()
 g.translate(...F);g.rotate(at(.5,.11,.035,-.04,0))
 enamel(ink,art)
 g.restore()
}
export function mantle(ink,p,art){
 const {n}=p,{g,draw,within,gem,grad,star}=ink
 const {at,far:F,stone}=grid(p)
 const drift=curve(n,[[0,0],[10,.1],[20,.75],[29,1],[39,.8],[50,.4],[58,.16],[71,0]])
 const hx=sample(n,'hand',0)-1003,hy=sample(n,'hand',1)-574
 const wave=clamp(1-(n-42)/27)*clamp((n-10)/12)
 const drag=speed(n,'cape',0,4)*.20
 const tuck=at(0,.23,.94,1,1)
 const turn=tuck*tuck
 const rollAt=(p,x,y,dx,dy)=>add(p,x+turn*dx,y+turn*dy)
 const wrist=add(at([220,431],[332,433],[394,481],[373,426],[346,414]),wave*(hx*.50+2),wave*(hy*.50+1))
 const rest=curve(p.frame,[[0,0],[43,0],[54,.16],[60,.74],[65,1],[71,1]])
 wrist[0]+=(346-wrist[0])*rest
 wrist[1]+=(414-wrist[1])*rest
 const elbow=point(add(F,17,13),wrist,.52)
 elbow[0]+=12*drift
 g.save();g.translate(740,356)
 // The far hand stays behind the skirt until the shoulder comes into view.
 const right=at([231,402],[354,495],[435,587],[418,592],[406,580])
 right[0]+=drag
 right[0]+=(352-right[0])*rest
 right[1]+=(522-right[1])*rest
 const knot=at([260,373],[345,325],[343,302],[267,246],[247,225])
 const mid=at([288,408],[355,403],[398,390],[352,342],[326,318])
 mid[0]+=drag
 mid[0]+=(334-mid[0])*rest
 mid[1]+=(326-mid[1])*rest
 const low=at([270,422],[318,467],[336,552],[324,517],[297,482])
 const base=at([245,416],[273,415],[236,373],[178,378],[165,331])
 // The second turn of the train falls behind the free hand. The
 // reversed lining remains visible beyond the embroidered edge.
 const fan=at(.03,.16,.70,.96,1), breeze=at(0,-8,14,9,0)
 const roll=add(right,13*fan+breeze+54*rest,90*fan+57*rest)
 const lower=add(roll,-38*fan,112*fan)
 const fold=add(roll,-65*fan,-102*fan)
 const cross=curve(p.turn,[[0,1],[.12,.28],[.24,0]])
 const hem=draw('M'+add(wrist,-29+37*cross,-52+23*cross)+' Q'+add(wrist,1,12)+' '+add(fold,12+10*fan,-43+16*cross)+
   ' Q'+add(roll,-4+18*fan,-43*fan)+' '+roll+' C'+add(roll,4,31*fan)+' '+add(lower,-7,-70*fan)+' '+add(lower,4,-28*fan)+
   ' Q'+add(lower,10,-6)+' '+add(lower,-23,13)+' Q'+add(low,-10,105*fan)+' '+add(low,-43,-4)+'Z',grad(...fold,...roll,'#584d88','#685c98','#5c518b'),'#8c80a457',1)
 within(hem,()=>{
   draw('M'+add(roll,-89,-81)+' Q'+add(roll,-55,-29)+' '+add(roll,11,-5)+' L'+add(lower,-3,11)+' Q'+add(lower,-24,-45)+' '+add(roll,-89,-81)+'Z','#c9bedc')
   draw('M'+add(roll,-52,-39)+' L'+add(roll,12,4)+' L'+add(roll,-14,57)+' Q'+add(roll,-24,28)+' '+add(roll,-52,-39)+'Z','#e0d4ed')
   draw('M'+add(roll,-14,-22)+' Q'+add(roll,-54,38)+' '+add(lower,10,5)+' L'+add(lower,-48,15)+' L'+add(fold,-20,16)+'Z','#655b94')
   draw('M'+add(wrist,-57,22)+' Q'+add(roll,-73,39)+' '+add(lower,-1,-8)+' L'+add(lower,-54,35)+' L'+add(low,-15,-54)+'Z','#5b4f8c')
   draw('M'+add(wrist,-39,-34)+' Q'+add(fold,27,-29)+' '+add(roll,-21,-62)+' L'+add(roll,-60,-102)+'Z','#7468a3')
   trim(ink,add(fold,-33,-47),add(fold,-15,38),add(roll,-35,-61),add(roll,10,-5),24)
   star(...add(roll,-44,-111),23*fan,17*fan,-.23)
 })
 // Lining of the folded cloak, behind the ivory skirt and the free hand.
 const lining=draw('M'+add(F,-18,7)+' Q'+add(mid,8,-22)+' '+add(mid,-27,19)+' C'+add(mid,-6,65)+' '+add(right,-38,-65)+' '+right+' C'+add(right,3,27)+' '+add(right,-27,57)+' '+add(right,-36,70)+' L'+add(base,22,11)+' L'+add(F,-29,35)+'Z',grad(...mid,...right,'#554b85','#6a609f'),line,1.05)
 within(lining,()=>{
   draw('M'+add(mid,-90,-15)+' C'+add(mid,-70,37)+' '+add(low,13,0)+' '+right+' L'+add(right,-60,50)+'Z','#5e538e')
   draw('M'+add(right,-36,-33)+' Q'+add(right,8,3)+' '+add(right,-4,41)+' Q'+add(right,-35,81)+' '+add(right,-38,76)+'Z','#cec1de')
   draw('M'+add(right,-33,-22)+' L'+add(right,3,4)+' Q'+add(right,-18,11)+' '+add(right,-37,64)+'Z','#e1d7eb')
 })
 const flap=draw('M'+add(F,-34,-12)+' Q'+add(F,51,1)+' '+add(F,41,62)+' C'+add(F,61,94)+' '+rollAt(mid,28,-31,-14,4)+' '+rollAt(mid,15,17,-5,5)+' C'+rollAt(mid,13,39,-19,19)+' '+rollAt(right,0,-28,-60,-104)+' '+add(right,0,0)+' C'+add(right,-55,-56)+' '+add(low,-15,10)+' '+base+' L'+add(stone,-4,2)+'Z ',grad(F[0],F[1]+27,right[0],right[1],'#514681','#5b5191','#675c9a'),edge,1)
 within(flap,()=>{
  draw('M'+F+' Q'+add(knot,38,32)+' '+add(mid,19,-22)+' L'+mid+' Q'+add(knot,7,9)+' '+add(knot,-31,43)+' L'+add(F,-42,49)+'Z','#594f8e')
  draw('M'+add(mid,-50,22)+' Q'+add(mid,-21,-12)+' '+add(mid,-34,32)+' Q'+add(low,-10,-11)+' '+right+' L'+add(right,-12,37)+'Z','#665c9b')
  draw('M'+add(knot,-24,11)+' Q'+add(mid,-63,19)+' '+add(right,10,19)+' Q'+add(mid,-47,63)+' '+add(mid,-84,8)+'Z','#5b5191')
  if(tuck>.03){
   trim(ink,rollAt(base,0,15,5,-20),rollAt(mid,-70,103,-45,5),rollAt(right,-42,-59,39,-3),rollAt(right,12,4,-13,12),23)
   const a=at([254,373],[317,383],[341,404],[304,377],[284,363])
   a[0]+=drag;a[0]+=(284-a[0])*rest;a[1]+=(363-a[1])*rest;star(...a,25*tuck,18.5*tuck,-.18)


  }
 })
 // White and gold sleeve and inner forearm, elbow behind the cloth.
 const angle=Math.atan2(wrist[0]-elbow[0],wrist[1]-elbow[1])
 g.save();g.translate(...wrist);g.rotate(-angle)
 const length=Math.max(63,Math.hypot(wrist[0]-elbow[0],wrist[1]-elbow[1]))
 const arm=draw('M-17 -7 Q-19 -43 -24 '+(-length+5)+' L-7 '+(-length-42)+' Q15 '+(-length-6)+' 18 -57 L13 -10 Q-7 -16 -17 -7Z',grad(-16,-46,11,-41,'#dfd6e7','#f1e8ef','#f1e7ef'),line,1)
 within(arm,()=>{
  draw('M-19 -30 Q-4 -35 17 -30 L18 -15 Q2 -19 -15 -15Z','#e8dfea')
  draw('M-20 -30 Q-6 -35 15 -31 M-16 -17 Q0 -23 16 -18 M-17 -42 Q-9 -45 -7 -60 Q-5 -39 3 -40 Q13 -41 10 -52 Q9 -57 6 -50 Q4 -45 11 -45 Q16 -46 15 -56 M-13 -91 Q1 -76 5 -61 Q-9 -59 -12 -74 Q0 -69 -6 -58',null,gold,2.5)
  draw('M-9 -68 L-3 -57 L0 -60 L-6 -72Z',gold)
  draw('M-19 -30 Q-2 -34 17 -30 M-16 -17 Q0 -22 16 -18',null,'#ffddba86',1)
  for(const x of [-11,0,10]){
   const y=-25+.018*x*x
   draw('M'+[x,y-3]+' l3 3 -3 3 -3 -3Z','#f7caa5','#d0a28366',.76)
   draw('M'+[x,y-2]+' l0 4 -2 -2Z','#ffefcf79')
  }
  draw('M-16 -80 Q-7 -90 14 -89 M-15 -78 Q-8 -84 8 -83',null,'#b49cc125',1.1)
 })
 g.restore()
 // Free hand pivots at the cuff. Fingers trail the back of the glove.
 g.save();g.translate(...wrist);g.rotate(-angle*.45+drift*.16+.157)
 draw('M-19 -11 Q-11 -16 10 -14 L15 -3 Q-2 -8 -16 4Z',pearl,line,1)
 freeHand(ink,p,drift)
 g.restore()
 // Cross-body upper cape covers the elbow. The flared lower sleeve remains outside it.
 const lip=draw('M'+add(F,-14,22)+' Q'+add(F,32,42)+' '+add(F,44,74)+' Q'+rollAt(mid,24,-29,-15,-3)+' '+rollAt(mid,17,18,-9,-1)+
   ' C'+rollAt(mid,14,17,5,22)+' '+rollAt(mid,12,15,1,34)+' '+rollAt(mid,8,13,0,36)+
   ' Q'+rollAt(mid,-2,9,6,16)+' '+rollAt(mid,-8,6,-4,5)+' C'+rollAt(mid,-43,-11,-11,8)+' '+rollAt(knot,6,79,-21,-17)+' '+add(knot,-18,17)+' L'+add(F,-28,16)+'Z',grad(F[0],F[1],mid[0],mid[1],'#51477f','#605691'),edge,.8)
 within(lip,()=>{
  draw('M'+add(F,-14,28)+' Q'+add(F,17,36)+' '+add(F,41,81)+' Q'+add(F,0,56)+' '+add(F,-10,50)+'Z','#514672')
  draw('M'+add(mid,-48,12)+' Q'+add(mid,16,11)+' '+add(mid,13,9)+' L'+add(mid,26,44)+' L'+add(mid,-4,59)+'Z','#bcb1d0')
  trim(ink,rollAt(knot,-13,-2,-8,-1),rollAt(knot,1,48,2,28),rollAt(mid,6,-15,-4,8),rollAt(mid,19,23,3,16),16+turn*4)

 })

 // Small gold loops following the upper lip.
 const drop=at(0,.17,.8,.97,1)
 const anchor=add(F,-16,20),tie=rollAt(F,39,47,-3,-3)
 for(let j=0;j<2;j++){
   const sag=drop*(j?80:55)
   chain(ink,anchor,add(anchor,25,sag),add(tie,10,sag*.72),tie,.012+.988*drop,j?29:22)
 }
 const bail=add(knot,11+3*drift,65+1.1*drift)
 bail[0]+=(261-bail[0])*rest;bail[1]+=(291-bail[1])*rest
 const top=add(F,-10,21)
 const width=.018+.982*curve(n,[[0,0],[9,.04],[16,.62],[28,.96],[42,1]])
 chain(ink,top,add(top,-2-9*drift,24),add(bail,-3-6*drift,-38),add(bail,0,-14*drop),width,21)
 g.save();g.translate(...bail);g.rotate(-.12)
 draw('M0 '+(-25*drop)+' l'+[3.7*drop,5*drop]+' L'+[0,-14*drop]+' l'+[-3.7*drop,-6*drop]+'Z',gold,thread,.93*drop+.035)
 gem(0,0,9.5*drop+.05,18*drop+.05)
 draw('M0 '+(-12*drop)+' L'+[.7*drop,0]+' L'+[1*drop,12*drop]+' L'+[7*drop,0]+'Z','#2e5ddb55')
 g.restore()
 // The star, horn, bevels and repoussé are one rigid plate.
 shoulderPlate(ink,p,art)
 g.restore()
 return {leftHand:add(wrist,740,356),pauldron:add(F,740,356),cloak:add(right,740,356)}
}

// Torso turn. The far half of the breastplate only becomes visible after the
// nearer half turns. The connecting piping is drawn over the two panels.
export function torso(ink,p,art){
 const {g,draw,grad,within}=ink
 const {n}=p,{at,collar:C,far:F}=grid(p)
 const r=layout(p),H=add(p.head,-740,-356)
 foundation(ink,r)
 g.save();g.translate(740,356)
 // Back locks just behind the earring roll between the collar and the far horn.
 const ledge=add(H,at(-25,-12,0,14,20),at(1,8,14,13,12))
 const root=add(H,-71,-58)
 const under=draw ('M'+add(C,-84,7)+' Q'+add(root,-6,14)+' '+root+' L'+add(H,-25,-31)+' C'+add(H,-10,10)+' '+add(ledge,-13,24)+' '+add(ledge,14,5)+' Q'+add(ledge,4,47)+' '+add(C,19,47)+'Z',grad(...root,...ledge,'#a295b673','#83769f45','#cdc0db'),line,.85)
 within(under,()=>{
   draw('M'+add(H,-43,-53)+' Q'+add(ledge,-51,8)+' '+add(ledge,13,9)+' Q'+add(ledge,-28,29)+' '+add(H,-43,-53)+'Z','#a598be8c')
   draw('M'+add(H,-62,-36)+' C'+add(C,9,-9)+' '+add(ledge,-26,37)+' '+add(ledge,8,9)+' Q'+add(ledge,-34,26)+' '+add(H,-62,-36)+'Z','#c9bdd8')
 })
 // Keep both jaw contacts on the head. The upper collar overlaps the
 // short neck, so there is no transparent slit as the shoulder passes.
 const neckL=add(H,-75+23*p.turn,-46),neckR=add(H,-20,-24)
 const front=add(H,at(-25,-23,-19,-18,-18),-7),base=add(C,5,-4),back=add(C,-45+24*p.turn,-10)
 const skin=draw('M'+neckL+' L'+neckR+' Q'+add(front,6,-4)+' '+front+' Q'+add(base,-2,-16)+' '+base+' L'+add(C,-3,11)+' L'+back+' Q'+add(H,-57+12*p.turn,-20)+' '+neckL+'Z','#f3c8bc','#ce9d9a63',.95)
 within(skin,()=>{
   draw('M'+add(H,-84,-60)+' L'+add(H,8,-26)+' Q'+add(H,-14,-2)+' '+add(H,-18,4)+' Q'+add(H,-46,5)+' '+add(C,-8,-6)+' L'+add(C,-48,-4)+'Z','#edbcb5')
   draw('M'+add(H,-48,-26)+' Q'+add(H,-29,-12)+' '+add(H,-15,-8)+' L'+add(H,-17,-3)+' Q'+add(H,-44,-10)+' '+add(H,-48,-26)+'Z','#dca69eb9')
 })
 // The back edge of the choker rides higher in profile.
 const rim=add(C,at(-36,-38,-30,-23,-21),at(-41,-39,-33,-28,-24))
 const cusp=add(C,at(15,15,13,11,11),at(-27,-28,-27,-26,-24))
 const bend=add(C,-4,-8)
 const edgePath='M'+add(C,-46+20*p.turn,-8)+' Q'+add(rim,-5,2)+' '+rim+' Q'+add(C,-9,-24)+' '+bend+' L'+C+' Q'+add(C,1,-24)+' '+cusp
 draw(edgePath+' L'+add(C,13,3)+' L'+add(C,-8,9)+' L'+add(C,-39+18*p.turn,7)+'Z','#514a5e',gold,1.8)
 draw('M'+add(rim,1,4)+' Q'+add(C,-16,-24)+' '+add(C,-9,-13)+' L'+add(C,-6,1)+' L'+add(C,-43+19*p.turn,4)+'Z','#5c5468')
 draw(edgePath,null,'#f7cda6',1.7)
 // Locks behind the ear cut across the neck shadow, then settle on the shoulder.
 const lock=add(H,-79,-44)
 const end=add(C,-53+speed(n,'horn',0)*.18,7)
 const wave=curve(n,[[0,0],[14,-7],[22,-5],[36,3],[49,-2],[69,0]])
 draw('M'+lock+' Q'+add(H,-85,4)+' '+add(end,-6,0)+' C'+add(end,-15,17)+' '+add(end,-41+wave,25)+' '+add(end,-65,23)+' C'+add(end,-28,12)+' '+add(lock,-27,37)+' '+add(lock,-14,-12)+'Z','#b8abca')
 draw('M'+add(lock,5,-6)+' C'+add(lock,14,28)+' '+add(end,-10,8)+' '+add(end,-52,22)+' Q'+add(end,-22,8)+' '+add(lock,-5,2)+'Z','#e6dded')
 g.restore()
 yoke(ink,p,r)
 plate(ink,p,r)
 g.save();g.translate(740,356)
 const stop=curve(p.turn,[[0,84],[.1,51],[.31,6],[.62,-19],[.85,-34],[1,-44]])
 g.clip(draw('M'+add(F,stop,-82)+' h152 v192 h-129 Q'+add(F,stop+26,42)+' '+add(F,stop+7,20)+' Q'+add(F,stop-3,14)+' '+add(F,stop,-23)+'Z'))
 shoulderPlate(ink,p,art)
 g.restore()
 return {collar:r.C,chest:r.points.stone,buckle:r.B,armor:r.points}
}
