// Five layouts are drawn in the registration windows (740,356) of the masters.
// Shoulder sockets, collar, ribcage and waist move on separate trajectories.
import {curve} from './pose.mjs'
import {readFileSync} from 'node:fs'
import {tail} from '../../S1/v007/rear.mjs'
const track=JSON.parse(readFileSync(new URL('../v003/motion.json',import.meta.url)))
const times=[0,18,39,49,71]
const clamp=x=>Math.min(1,Math.max(0,x))
const cream='#f0e7f1',pale='#f6edf4',gold='#f5c79b',thread='#d5a377',edge='#9989a7',line='#aa99b9',pearl='#d5cbe3'
const point=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const add=(p,x,y)=>[p[0]+x,p[1]+y]
function grid(p){
 const {n,frame}=p
 const at=(...a)=>curve(n,times.map((t,i)=>[t,...(typeof a[i]==='number'?[a[i]]:a[i])]))
 const collar=add(p.collar,-740,-356)
 const anchor=(...points)=>curve(frame,points)
 const rel=(...points)=>add(collar,...anchor(...points))
 const stone=rel([0,14,34],[15,17,48],[21,16,50],[33,13,46],[45,10,40],[58,12,37],[71,13,36])
 const sternum=rel([0,26,64],[16,19,73],[22,17,76],[32,13,72],[44,11,65],[56,16,62],[71,20,61])
 const bottom=rel([0,-12,100],[18,-25,119],[26,-18,119],[35,-4,113],[47,9,105],[60,19,97],[71,21,96])
 const clasp=add(p.belt,-740+at(23,40,21,16,10),-356+at(17,8,-10,-14,-18))
 const far=add(p.far,-740+at(9,38,1,0,-2),-356+at(18,20,12,0,-1))
 return {at,collar,stone,clasp,sternum,bottom,far}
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
 const tip=xy([0,-34,-4],[5,-42,0],[12,-55,-15],[20,-20,-43],[27,14,-60],[35,9,-10],[40,-4,8],[47,-23,3],[54,-17,-14],[62,3,-6],[71,0,0])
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
 const N=5
 for(let i=0;i<N;i++){
  const pt=(x,r)=>rail((i+x)/N,r*w)
  draw('M'+pt(.08,.17)+' C'+pt(.15,-.36)+' '+pt(.91,-.34)+' '+pt(.78,.02)+' C'+pt(.67,.31)+' '+pt(.28,.08)+' '+pt(.56,0)+' Q'+pt(.34,.2)+' '+pt(.06,.2),null,'#f7cca3',1.8)
  draw('M'+pt(.87,-.11)+' L'+pt(.78,.17)+' L'+pt(.96,.22)+'Z','#f2c79e')
 }
}
function gauntlet({g,draw,grad,within},wrist,angle){
 // Left glove, fingers separate slightly on the outward counterbalance.
 g.save();g.translate(...wrist);g.rotate(angle)
 draw('M-14 11 Q-10 19 -7 30 L-6 47 Q-4 57 1 50 L5 35 L11 28 L12 40 L-2 56 Q-10 65 -6 68 Q-4 69 2 65 Q-5 74 -1 76 Q2 77 10 70 Q12 79 16 73 Q24 61 26 42 L24 20 L8 9Z','#f9d9c7','#986f80',1)
 draw('M17 33 Q22 41 15 57 L1 72 L16 61 L22 41Z M-9 35 L-7 46 Q-4 54 -2 50 L1 40 L-3 45 L-7 33Z M12 49 L-6 66 L4 61Z','#e4aa9f')
 draw('M-5 32 L-3 46 M22 43 Q22 54 15 66 M9 49 L0 57',null,'#fff0d8',2.8)
 draw('M0 65 Q13 51 14 46 M10 70 Q18 58 19 54',null,'#bc8f90',1.15)
 const glove=draw('M-18 -5 Q-8 -13 12 -11 L18 2 Q26 14 24 35 L11 38 L3 32 Q-2 24 -8 27 L-10 31 L-14 25Z',grad(-14,2,20,33,'#494052','#60566c'),'#4a425a',1.2)
 within(glove,()=>{
  draw('M-19 -4 L4 -8 L12 -3 Q-7 9 -8 32 L-17 30Z M19 2 Q19 18 9 27 Q20 24 21 32 L30 30Z','#494154')
  draw('M-9 23 Q-3 19 3 26 M3 31 L9 20 M11 37 Q14 26 20 24',null,'#71647a',1.15)
 })
 draw('M-21 -10 Q-10 -18 11 -16 L14 -8 Q-4 -8 -17 0Z',pearl,line,1)
 g.restore()
}
export function mantle(ink,p){
 const {n}=p,{g,draw,within,gem,grad,star}=ink
 const {at,far:F,stone}=grid(p)
 const drift=curve(n,[[0,0],[10,.1],[20,.75],[29,1],[39,.8],[50,.4],[58,.16],[71,0]])
 const hx=sample(n,'hand',0)-1003,hy=sample(n,'hand',1)-574
 const wave=clamp(1-(n-42)/27)*clamp((n-10)/12)
 const drag=speed(n,'cape',0,4)*.20
 const tuck=at(0,.23,.94,1,1)
 const wrist=add(at([220,431],[332,433],[394,481],[373,426],[346,414]),wave*(hx*.50+2),wave*(hy*.50+1))
 const elbow=point(add(F,17,13),wrist,.52)
 elbow[0]+=12*drift
 g.save();g.translate(740,356)
 // The far hand stays behind the skirt until the shoulder comes into view.
 const right=at([231,402],[354,495],[435,587],[418,592],[406,580])
 right[0]+=drag
 const knot=at([260,373],[345,325],[343,302],[267,246],[247,225])
 const mid=at([288,408],[355,403],[398,390],[352,342],[326,318])
 mid[0]+=drag
 const low=at([270,422],[318,467],[336,552],[324,517],[297,482])
 const base=at([245,416],[273,415],[236,373],[178,378],[165,331])
 // Lining of the folded cloak, behind the ivory skirt and the free hand.
 const lining=draw('M'+add(F,-18,7)+' Q'+add(mid,8,-22)+' '+add(mid,-27,19)+' C'+add(mid,-6,65)+' '+add(right,-38,-65)+' '+right+' Q'+add(right,-51,41)+' '+add(base,22,11)+' L'+add(F,-29,35)+'Z',grad(...mid,...right,'#433975','#675b9c'),line,1.05)
 within(lining,()=>{
   draw('M'+add(mid,-90,-15)+' C'+add(mid,-70,37)+' '+add(low,13,0)+' '+right+' L'+add(right,-60,50)+'Z','#574b87')
   trim(ink,add(base,-21,-18),add(low,-76,-24),add(low,0,13),right,22)
 })
 const flap=draw('M'+add(F,-34,-12)+' Q'+add(F,51,1)+' '+add(F,41,62)+' C'+add(F,61,94)+' '+add(mid,28,-31)+' '+add(mid,15,17)+' Q'+add(mid,11,47)+' '+add(right,0,0)+' C'+add(right,-55,-41)+' '+add(low,-15,10)+' '+base+' L'+add(stone,-4,2)+'Z ',grad(F[0],F[1]+27,right[0],right[1],'#423667','#645793','#62579a'),edge,1)
 within(flap,()=>{
  draw('M'+F+' Q'+add(knot,38,32)+' '+add(mid,19,-22)+' L'+mid+' Q'+add(knot,7,9)+' '+add(knot,-31,43)+' L'+add(F,-42,49)+'Z','#46396f')
  draw('M'+add(mid,-50,22)+' Q'+add(mid,-21,-12)+' '+add(mid,-34,32)+' Q'+add(low,-10,-11)+' '+right+' L'+add(right,-12,37)+'Z','#7364a7')
  draw('M'+add(knot,-24,11)+' Q'+add(mid,-63,19)+' '+add(right,10,19)+' Q'+add(mid,-47,63)+' '+add(mid,-84,8)+'Z','#514483')
  if(tuck>.03){
   trim(ink,add(knot,-12,-6),add(knot,1,53),add(mid,5,-19),add(mid,19,24),13+tuck*6)
   trim(ink,add(base,0,15),add(mid,-63,125),add(low,-26,-9),add(right,13,6),21)
   const a=at([254,373],[317,383],[341,404],[304,377],[284,363])
   a[0]+=drag;star(...a,23*tuck,16*tuck,-.22)
   star(...add(right,-34,-30),20*tuck,16*tuck,-.24)
   gem(...add(knot,13,65),10*tuck,18*tuck,-.21)
  }
 })
 // White and gold sleeve and inner forearm, elbow behind the cloth.
 const angle=Math.atan2(wrist[0]-elbow[0],wrist[1]-elbow[1])
 g.save();g.translate(...wrist);g.rotate(-angle)
 const length=Math.max(63,Math.hypot(wrist[0]-elbow[0],wrist[1]-elbow[1]))
 const arm=draw('M-17 -7 Q-19 -43 -24 '+(-length+5)+' L-7 '+(-length-42)+' Q15 '+(-length-6)+' 18 -57 L13 -10 Q-7 -16 -17 -7Z',grad(-16,-46,11,-41,'#d4c7e3','#f1e6f1','#f0e8f0'),line,1)
 within(arm,()=>{
  draw('M-19 -30 Q-4 -35 17 -30 L18 -15 Q2 -19 -15 -15Z','#e8dfea')
  draw('M-20 -30 Q-6 -35 15 -31 M-16 -17 Q0 -23 16 -18 M-17 -42 Q-9 -45 -7 -60 Q-5 -39 3 -40 Q13 -41 10 -52 Q9 -57 6 -50 Q4 -45 11 -45 Q16 -46 15 -56 M-13 -91 Q1 -76 5 -61 Q-9 -59 -12 -74 Q0 -69 -6 -58',null,gold,2.5)
  draw('M-9 -68 L-3 -57 L0 -60 L-6 -72Z',gold)
 })
 g.restore()
 gauntlet(ink,wrist,-angle*.45+drift*.16)
 // Cross-body upper cape covers the elbow. The flared lower sleeve remains outside it.
 const lip=draw('M'+add(F,-14,22)+' Q'+add(F,32,42)+' '+add(F,44,74)+' Q'+add(mid,24,-29)+' '+add(mid,17,18)+' Q'+add(mid,-49,-10)+' '+add(knot,-18,17)+' L'+add(F,-28,16)+'Z',grad(F[0],F[1],mid[0],mid[1],'#42386a','#695998'),edge,.8)
 within(lip,()=>{
  draw('M'+add(F,-14,28)+' Q'+add(F,17,36)+' '+add(F,41,81)+' Q'+add(F,0,56)+' '+add(F,-10,50)+'Z','#39305d')
  trim(ink,add(knot,-13,-2),add(knot,1,48),add(mid,6,-15),add(mid,19,23),16)
  gem(...add(knot,12,65),9.8,17.5,-.23)
 })
 for(let h of [0,13])draw('M'+add(F,-19,30+h*.6)+' C'+add(F,12,83+h)+' '+add(F,40,70+h)+' '+add(F,34,41),null,gold,2)
 // The spiked left pauldron rotates into sight from behind the neck.
 g.save();g.translate(...F);g.rotate(at(.5,.11,.035,-.04,0))
 const reveal=at(.36,.65,.99,1,1)
 g.scale(reveal,1)
 draw('M-34 8 Q-38 -16 -4 -20 Q17 -35 20 -70 Q44 -41 25 -9 L48 -3 Q35 3 47 27 Q60 42 70 64 Q55 75 53 88 Q27 57 -1 45 Q-15 25 -36 31Z',grad(8,-68,30,40,'#ded3e9','#514758','#443a50','#645366'),'#847490',1.25)
 draw('M20 -69 C30 -42 17 -23 1 -16 L24 -2 Q43 -34 20 -69Z','#b8adc8')
 draw('M19 -69 Q27 -33 5 -19 Q25 -28 19 -69Z','#e8deeb')
 draw('M-26 -7 Q-13 -19 -9 -40 L3 -22 Q7 -18 5 -9 Q31 -18 48 -3 Q30 -5 36 19 Q10 12 6 30 Q-4 13 -16 10 L-40 7Z','#554b60','#a196ad',2.7)
 draw('M-34 17 Q-11 8 -2 37 Q12 10 41 23 L50 34 Q16 19 10 49 Q-7 28 -34 17Z','#b4a8c2')
 draw('M4 26 Q28 14 57 38 Q33 23 20 29Z','#786985')
 draw('M8 33 Q56 27 67 69 Q48 48 12 44Z',cream,gold,2.6)
 draw('M14 36 Q38 38 57 53 M18 41 L24 41 M30 44 L37 46 M44 48 L51 52',null,'#eec397',2.4)
 draw('M-15 -22 Q-2 -2 21 -1 Q8 5 5 23 Q-5 3 -25 2 Q-8 -1 -15 -22Z','#f3bb7f','#ffddac',2.4)
 draw('M-13 -16 Q-2 0 13 0 Q4 5 4 17 Q-4 1 -18 2 Q-9 0 -13 -16Z','#3c68d6')
 draw('M-12 -12 L0 -1 L13 0 L2 3Z','#72b5f4')
 draw('M-17 -28 L-6 -6 L-20 0 M6 23 Q3 15 11 5',null,'#fff0cd',1.6)
 g.restore();g.restore()
 return {leftHand:add(wrist,740,356),pauldron:add(F,740,356),cloak:add(right,740,356)}
}

// Torso turn. The far half of the breastplate only becomes visible after the
// nearer half turns. The connecting piping is drawn over the two panels.
export function torso(ink,p){
 const {g,draw,grad,gem,star,within}=ink
 const {n}=p,{at,collar:C,stone:S,sternum:V,clasp:B,bottom:D,far:F}=grid(p)
 const A=add(p.shoulder,-740,-356)
 const H=add(p.head,-740,-356)
 const L=at([185,394],[205,361],[188,342],[119,319],[121,311])
 const R=at([256,440],[285,403],[272,356],[221,327],[217,312])
 const UL=at([207,343],[241,300],[174,268],[119,247],[114,240])
 const UR=at([306,376],[352,324],[318,284],[232,253],[220,237])
 g.save();g.translate(740,356)
 const tilt=at(.51,.36,.16,.016,0)
 const q=draw('M'+L+' Q'+add(point(L,UL,.55),16,5)+' '+UL+' L'+add(V,-4,-20)+' L'+UR+' Q'+add(point(R,UR,.65),-14,-8)+' '+R+' Q'+add(B,-28,25)+' '+L+'Z',grad(L[0],L[1],R[0],R[1],'#574c63','#443d52','#3d3647','#52485c'),'#5c4d63',1)
 within(q,()=>{
  draw('M'+UL+' L'+add(B,-13,1)+' Q'+add(B,33,-10)+' '+UR+' L'+add(S,0,-28)+'Z','#29233755')
  draw('M'+add(B,-2,-14)+' L'+add(D,-5,-12)+' L'+add(D,2,-7)+' L'+add(B,1,-14)+'Z','#897990')
  draw('M'+add(L,-10,-28)+' Q'+add(L,0,-22)+' '+add(B,-30,-19)+' L'+add(L,-21,-33)+' M'+add(R,8,0)+' L'+add(R,-16,-17)+' L'+add(R,7,-12)+'Z','#312b3d50')
  draw('M'+add(L,1,-33)+' Q'+add(B,-44,-10)+' '+add(B,-28,-9)+' M'+add(R,3,-17)+' L'+add(B,29,-7),null,'#362f42',1.15)
  for(let sign of [-1,1]){
   const xx=sign*(sign===1?at(9,14,20,22,22):25)
   const edge=add(B,xx,-1+xx*Math.tan(tilt))
   draw('M'+add(D,sign*31,-7+15*sign*tilt)+' Q'+add(edge,-sign*1,-16)+' '+edge+' L'+add(edge,-7,22),null,'#f2bf93',1.2)
   draw('M'+add(edge,0,-4)+' L'+add(edge,4,0)+' L'+add(edge,0,4)+' L'+add(edge,-4,0)+'Z',gold)
  }
 })
 g.save();g.translate(...B);g.rotate(tilt)
 const bw=at(7,9,10,10.3,10.4)
 draw('M'+[-bw,-9]+' H'+bw+' V9 H'+(-bw)+'Z','#473d52','#ecbb81',3)
 draw('M'+[-bw,8]+' V-9 H'+bw+' M'+[bw,-1]+' H'+(bw-4)+' M'+[-bw-4,-1]+' H'+(-bw+4),null,'#ffe7be',2)
 draw('M-1 9 L4 14 L0 19 L-4 14Z','#dea873')
 g.restore()
 // Back locks just behind the earring roll between the collar and the far horn.
 const ledge=add(H,at(-25,-12,0,14,20),at(1,8,14,13,12))
 const root=add(H,-71,-58)
 const under=draw ('M'+add(C,-84,7)+' Q'+add(root,-6,14)+' '+root+' L'+add(H,-25,-31)+' C'+add(H,-10,10)+' '+add(ledge,-13,24)+' '+add(ledge,14,5)+' Q'+add(ledge,4,47)+' '+add(C,19,47)+'Z',grad(...root,...ledge,'#a295b6','#83769f','#c3b6d6'),line,.85)
 within(under,()=>{
   draw('M'+add(H,-43,-53)+' Q'+add(ledge,-51,8)+' '+add(ledge,13,9)+' Q'+add(ledge,-28,29)+' '+add(H,-43,-53)+'Z','#9585af')
   draw('M'+add(H,-62,-36)+' C'+add(C,9,-9)+' '+add(ledge,-26,37)+' '+add(ledge,8,9)+' Q'+add(ledge,-34,26)+' '+add(H,-62,-36)+'Z','#c2b6d3')
 })
 const cL=add(C,-22,-2),cR=add(C,11,-4)
 // Keep both jaw contacts on the head. The upper collar overlaps the
 // short neck, so there is no transparent slit as the shoulder passes.
 const neckL=add(H,-75,-46),neckR=add(H,-20,-24)
 const front=add(H,at(-25,-23,-19,-18,-18),-7),base=add(C,5,-4),back=add(C,-45,-10)
 const skin=draw('M'+neckL+' L'+neckR+' Q'+add(front,6,-4)+' '+front+' Q'+add(base,-2,-16)+' '+base+' L'+add(C,-3,11)+' L'+back+' Q'+add(H,-57,-20)+' '+neckL+'Z','#ffe0ce','#c48d90',.95)
 within(skin,()=>{
   draw('M'+add(H,-84,-60)+' L'+add(H,8,-26)+' Q'+add(H,-14,-2)+' '+add(H,-18,0)+' Q'+add(H,-53,-12)+' '+add(C,-16,-9)+' L'+add(C,-48,-4)+'Z','#e5ada5')
   draw('M'+add(H,-48,-26)+' Q'+add(H,-29,-12)+' '+add(H,-15,-8)+' L'+add(H,-17,-3)+' Q'+add(H,-44,-10)+' '+add(H,-48,-26)+'Z','#da9f98')
 })
 // The back edge of the choker rides higher in profile.
 const rim=add(C,at(-36,-38,-34,-31,-28),at(-41,-39,-33,-29,-28))
 const cusp=add(C,at(15,15,13,11,11),at(-27,-28,-27,-26,-26))
 const bend=add(C,-4,-11)
 const edgePath='M'+add(C,-50,-8)+' Q'+add(rim,-5,2)+' '+rim+' Q'+add(C,-10,-27)+' '+bend+' L'+C+' Q'+add(C,1,-27)+' '+cusp
 draw(edgePath+' L'+add(C,13,3)+' L'+add(C,-8,9)+' L'+add(C,-39,7)+'Z','#40364f',gold,1.8)
 draw('M'+add(rim,1,4)+' Q'+add(C,-16,-24)+' '+add(C,-9,-13)+' L'+add(C,-6,1)+' L'+add(C,-44,4)+'Z','#554761')
 draw(edgePath,null,'#ffe1b7',1.3)
 // Locks behind the ear cut across the neck shadow, then settle on the shoulder.
 const lock=add(H,-79,-44)
 const end=add(C,-53+speed(n,'horn',0)*.18,7)
 const wave=curve(n,[[0,0],[14,-7],[22,-5],[36,3],[49,-2],[69,0]])
 draw('M'+lock+' Q'+add(H,-85,4)+' '+add(end,-6,0)+' C'+add(end,-15,17)+' '+add(end,-41+wave,25)+' '+add(end,-65,23)+' C'+add(end,-28,12)+' '+add(lock,-27,37)+' '+add(lock,-14,-12)+'Z','#b5a8ca')
 draw('M'+add(lock,5,-6)+' C'+add(lock,14,28)+' '+add(end,-10,8)+' '+add(end,-52,22)+' Q'+add(end,-22,8)+' '+add(lock,-5,2)+'Z','#dfd5eb')
 const socket=add(A,8,-49)
 const lineR=add(F,at(53,-7,-7,-7,-7),25)
 const garment=draw('M'+add(UL,1,16)+' Q'+add(A,-16,-41)+' '+socket+' Q'+add(C,-34,-10)+' '+cL+' L'+cR+' Q'+add(F,at(56,-13,-13,-13,-13),-25)+' '+lineR+' L'+UR+' L'+D+'Z',grad(...socket,...lineR,'#e6d9ec','#eadfed','#d4c7de'),line,1.1)
 within(garment,()=>{
  draw('M'+socket+' L'+add(UL,-24,21)+' L'+add(UL,50,24)+' Q'+add(A,36,4)+' '+add(C,-7,2)+'Z','#bbaaca')
  draw('M'+add(A,4,-61)+' Q'+add(C,-38,11)+' '+add(C,-50,41)+' L'+add(A,-23,-9)+'Z','#fbf2f6')
 })
 const lc=add(S,at(-38,-53,-57,-56,-55),-5)
 const rc=add(S,at(9,22,26,32,26),-13)
 draw('M'+add(C,-7,3)+' L'+add(lc,4,12)+' L'+V+' L'+rc+' L'+add(C,8,0)+'Z','#ffe5d4','#dfb1a8',1)
 draw('M'+add(C,-5,6)+' L'+add(lc,0,4)+' Q'+add(S,-16,-11)+' '+add(S,2,-8)+' L'+add(C,-28,14)+'Z','#f1c0ac')
 draw('M'+add(lc,-16,26)+' Q'+add(lc,6,-1)+' '+C+' L'+add(rc,6,9),null,gold,7)
 draw('M'+add(lc,-16,26)+' Q'+add(lc,5,-1)+' '+C+' L'+add(rc,5,9),null,'#40374d',3.6)
 for(const t of [.27,.67]){
  for(const e of [lc,rc]){
   const a=point(C,e,t)
   draw('M'+add(a,-2,-1)+' l2 -3 2 4 -1 2Z','#ffdfa6')
  }
 }
 // Far plate, narrow in profile. The design gains projection as the torso opens.
 const R0=at([339,327],[388,279],[323,243],[240,202],[223,192])
 const R1=at([337,380],[380,328],[317,295],[240,255],[224,242])
 const notch=add(D,at(4,8,14,21,21),10)
 const right=draw('M'+add(V,-6,-2)+' Q'+add(rc,-12,7)+' '+R0+' C'+add(R0,16,12)+' '+add(R1,13,-10)+' '+R1+' L'+notch+' Q'+add(D,-12,-14)+' '+add(V,-6,-2)+'Z',grad(...R0,...R1,'#e8ddeb','#c4bad9','#e9deed'),line,1)
 within(right,()=>{
  draw('M'+R0+' Q'+add(R0,-17,17)+' '+V+' Q'+add(V,13,-24)+' '+add(R0,12,-7)+'Z','#f9edf0')
  draw('M'+add(V,1,22)+' Q'+add(R1,3,-27)+' '+add(R0,17,14)+' L'+add(R1,4,5)+' L'+notch+' L'+add(D,-10,13)+'Z','#bdb1d4')
  draw('M'+add(D,10,4)+' Q'+add(R1,-1,1)+' '+R1,null,gold,3)
 })
 const outer=at([199,344],[235,284],[189,241],[119,200],[107,194])
 const low=at([225,374],[257,326],[203,294],[135,269],[119,261])
 const horn=at([270,390],[293,348],[236,307],[164,276],[152,263])
 const leftPlate=draw('M'+outer+' Q'+add(lc,-2,-10)+' '+lc+' Q'+add(S,-4,2)+' '+V+' Q'+add(V,-1,26)+' '+D+' L'+horn+' Q'+add(low,-17,1)+' '+low+' Q'+add(outer,-23,14)+' '+outer+'Z',grad(...lc,...low,'#e6dcea','#d4c8e1','#dfd6e9'),line,1.2)
 within(leftPlate,()=>{
  draw('M'+add(outer,-7,-4)+' L'+add(lc,-3,-4)+' Q'+add(lc,17,-3)+' '+add(V,0,0)+' Q'+add(lc,13,6)+' '+add(outer,-17,12)+'Z','#f1e5ee')
  draw('M'+add(outer,-10,15)+' Q'+add(lc,25,20)+' '+add(V,-18,21)+' Q'+add(V,1,35)+' '+add(low,-29,-2)+'Z','#c4b8d8')
  draw('M'+add(lc,-16,15)+' Q'+add(lc,-20,25)+' '+add(lc,-16,30)+' Q'+add(lc,-22,26)+' '+add(lc,-16,15)+'Z','#eee1ed')
  draw('M'+add(low,-12,-7)+' Q'+add(low,12,4)+' '+add(horn,6,-4)+' L'+add(D,-2,-9)+' L'+add(D,-1,4)+' L'+add(horn,3,6)+' L'+add(low,-19,4)+'Z','#ede2ee')
 })
 draw('M'+add(outer,-1,4)+' Q'+add(lc,-10,-5)+' '+lc+' Q'+add(S,1,4)+' '+V+' Q'+add(S,10,-4)+' '+R0,null,'#b59ab0',1.55)
 draw('M'+lc+' Q'+add(S,-6,1)+' '+V+' Q'+add(S,7,-1)+' '+add(R0,0,-2),null,gold,1.9)
 draw('M'+low+' L'+add(horn,-4,-4)+' L'+horn+' L'+add(D,-1,-6)+' L'+notch+' L'+add(notch,7,-16)+' M'+add(horn,-5,-4)+' L'+add(horn,-12,-18)+' M'+add(V,-15,9)+' Q'+add(V,-5,15)+' '+add(D,-1,-7)+' Q'+add(V,6,14)+' '+add(V,11,10),null,'#b28f82',2.4)
 draw('M'+low+' L'+add(horn,-4,-4)+' L'+horn+' L'+add(D,-1,-6)+' L'+notch+' L'+add(notch,7,-16)+' M'+add(horn,-5,-4)+' L'+add(horn,-12,-18)+' M'+add(V,-15,9)+' Q'+add(V,-5,15)+' '+add(D,-1,-7)+' Q'+add(V,6,14)+' '+add(V,11,10),null,'#ffdaa8',1.65)
 draw('M'+add(D,-10,1)+' L'+add(D,0,14)+' L'+add(D,10,1)+' L'+add(D,0,-5)+'Z','#dcd1e4',gold,1)
 gem(...C,at(6,10,10,10,10),11,-.18+tilt)
 draw('M'+add(C,1,9)+' L'+add(S,-4,-12),null,'#efbf8d',1.8)
 gem(...S,at(7,12.3,12,12,12),at(13,19,18,19,18),-.13-tilt*.64)
 if(n>=10){
  const rise=clamp((n-10)/14),x=R1[0]-4,y=R1[1]-6
  g.save();g.translate(x,y);g.rotate(-.1+speed(n,'cape',0)*.006)
  g.scale(rise,rise)
  draw('M-3 0 L-8 34 Q0 38 11 34 L5 -2Z','#ede8ef','#ccbfd6',1)
  draw('M-4 30 L1 7 L1 32 M5 4 L7 32',null,'#d3c8df',1.25)
  draw('M-3 -2 L-3 6 L5 6 L5 -2Z',gold)
  g.restore()
 }
 g.restore()
 return {collar:add(C,740,356),chest:add(S,740,356),buckle:add(B,740,356)}
}
