// Five layouts are drawn in the registration windows (740,356) of the masters.
// Shoulder sockets, collar, ribcage and waist move on separate trajectories.
import {curve} from './pose.mjs'
import {readFileSync} from 'node:fs'
import {tail} from './tail.mjs'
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
  draw('M'+pt(.46,.03)+' C'+pt(.62,-.21)+' '+pt(.81,.16)+' '+pt(.49,.19)+' C'+pt(.22,.24)+' '+pt(.15,-.2)+' '+pt(.36,-.16),null,'#f3c28a',1.35)
  draw('M'+pt(.11,.25)+' Q'+pt(.32,.01)+' '+pt(.48,.15)+' Q'+pt(.22,.18)+' '+pt(.11,.25)+'Z','#efbd87')
  draw('M'+pt(.87,-.11)+' L'+pt(.78,.17)+' L'+pt(.96,.22)+'Z','#f2c79e')
 }
}
function shoulderPlate(ink,p,art){
 const {g,draw,within}=ink
 const {at,far:F}=grid(p)
 g.save()
 g.translate(...F);g.rotate(at(.5,.11,.035,-.04,0))
 const edge='M-37 10 Q-33 4 -36 -14 L-35 -21 L-29 -16 Q-26 -29 -10 -38 L-6 -43 L-7 -37 Q22 -42 18 -71 C31 -62 39 -42 32 -12 Q45 -9 50 -3 Q32 2 48 22 Q52 25 55 32 L48 31 Q66 45 68 67 Q70 77 59 86 C51 65 32 59 11 51 L-9 27 Q-17 15 -37 10Z'
 const plate=draw(edge,'#594e68','#93829e',1)
 within(plate,()=>g.drawImage(art.K13,940,457,128,172,-44,-78,128,172))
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
 const hem=draw('M'+add(wrist,-29,-52)+' Q'+add(wrist,1,12)+' '+add(fold,12,-43)+
   ' Q'+add(roll,-4,-43*fan)+' '+roll+' C'+add(roll,4,31*fan)+' '+add(lower,-7,-70*fan)+' '+add(lower,4,-28*fan)+
   ' Q'+add(lower,10,-6)+' '+add(lower,-23,13)+' Q'+add(low,-10,105*fan)+' '+add(low,-43,-4)+'Z',grad(...fold,...roll,'#4a4077','#655b98','#544880'),'#84769b',1)
 within(hem,()=>{
   draw('M'+add(roll,-89,-81)+' Q'+add(roll,-55,-29)+' '+add(roll,11,-5)+' L'+add(lower,-3,11)+' Q'+add(lower,-24,-45)+' '+add(roll,-89,-81)+'Z','#c9bedc')
   draw('M'+add(roll,-52,-39)+' L'+add(roll,12,4)+' L'+add(roll,-14,57)+' Q'+add(roll,-24,28)+' '+add(roll,-52,-39)+'Z','#e0d4ed')
   draw('M'+add(roll,-14,-22)+' Q'+add(roll,-54,38)+' '+add(lower,10,5)+' L'+add(lower,-48,15)+' L'+add(fold,-20,16)+'Z','#655b94')
   draw('M'+add(wrist,-57,22)+' Q'+add(roll,-73,39)+' '+add(lower,-1,-8)+' L'+add(lower,-54,35)+' L'+add(low,-15,-54)+'Z','#483d75')
   draw('M'+add(wrist,-39,-34)+' Q'+add(fold,27,-29)+' '+add(roll,-21,-62)+' L'+add(roll,-60,-102)+'Z','#7868a4')
   trim(ink,add(fold,-33,-47),add(fold,-15,38),add(roll,-35,-61),add(roll,10,-5),24)
   star(...add(roll,-42,-112),24*fan,15*fan,-.29)
 })
 // Lining of the folded cloak, behind the ivory skirt and the free hand.
 const lining=draw('M'+add(F,-18,7)+' Q'+add(mid,8,-22)+' '+add(mid,-27,19)+' C'+add(mid,-6,65)+' '+add(right,-38,-65)+' '+right+' C'+add(right,3,27)+' '+add(right,-27,57)+' '+add(right,-36,70)+' L'+add(base,22,11)+' L'+add(F,-29,35)+'Z',grad(...mid,...right,'#433975','#675b9c'),line,1.05)
 within(lining,()=>{
   draw('M'+add(mid,-90,-15)+' C'+add(mid,-70,37)+' '+add(low,13,0)+' '+right+' L'+add(right,-60,50)+'Z','#574b87')
   draw('M'+add(right,-36,-33)+' Q'+add(right,8,3)+' '+add(right,-4,41)+' Q'+add(right,-35,81)+' '+add(right,-38,76)+'Z','#cec1de')
   draw('M'+add(right,-33,-22)+' L'+add(right,3,4)+' Q'+add(right,-18,11)+' '+add(right,-37,64)+'Z','#e1d7eb')
 })
 const flap=draw('M'+add(F,-34,-12)+' Q'+add(F,51,1)+' '+add(F,41,62)+' C'+add(F,61,94)+' '+add(mid,28,-31)+' '+add(mid,15,17)+' Q'+add(mid,11,47)+' '+add(right,0,0)+' C'+add(right,-55,-56)+' '+add(low,-15,10)+' '+base+' L'+add(stone,-4,2)+'Z ',grad(F[0],F[1]+27,right[0],right[1],'#423667','#645793','#62579a'),edge,1)
 within(flap,()=>{
  draw('M'+F+' Q'+add(knot,38,32)+' '+add(mid,19,-22)+' L'+mid+' Q'+add(knot,7,9)+' '+add(knot,-31,43)+' L'+add(F,-42,49)+'Z','#46396f')
  draw('M'+add(mid,-50,22)+' Q'+add(mid,-21,-12)+' '+add(mid,-34,32)+' Q'+add(low,-10,-11)+' '+right+' L'+add(right,-12,37)+'Z','#7364a7')
  draw('M'+add(knot,-24,11)+' Q'+add(mid,-63,19)+' '+add(right,10,19)+' Q'+add(mid,-47,63)+' '+add(mid,-84,8)+'Z','#514483')
  if(tuck>.03){
   trim(ink,add(knot,-12,-6),add(knot,1,53),add(mid,5,-19),add(mid,19,24),13+tuck*6)
   trim(ink,add(base,0,15),add(mid,-70,103),add(right,-42,-59),add(right,12,4),21)
   const a=at([254,373],[317,383],[341,404],[304,377],[284,363])
   a[0]+=drag;a[0]+=(286-a[0])*rest;a[1]+=(365-a[1])*rest;star(...a,23*tuck,16*tuck,-.22)
   star(...add(a,13,-48),4.3*tuck,3.8*tuck,-.25)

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
 // Rigid free hand, pivot at the cuff. Its silhouette includes each
 // extended fingertip and the open space between thumb and palm.
 g.save();g.translate(...wrist);g.rotate(-angle*.45+drift*.16+.157)
 draw('M-19 -11 Q-11 -16 10 -14 L15 -3 Q-2 -8 -16 4Z',pearl,line,1)
 const hand=draw('M-14 -2 Q-7 -8 10 -5 Q19 6 25 19 C33 36 31 61 22 77 Q15 83 16 74 Q8 82 4 78 L6 72 Q-6 78 1 66 Q11 55 10 45 L6 28 Q2 18 5 39 Q3 54 -2 49 Q-5 44 -7 30 L-12 15Z')
 within(hand,()=>g.drawImage(art.K13,1066,756,66,107,-20,-14,66,107))
 draw('M-19 0 Q-4 -10 13 -6 L10 -9 Q-6 -12 -18 -3Z','#e6ddeb')
 g.restore()
 // Cross-body upper cape covers the elbow. The flared lower sleeve remains outside it.
 const lip=draw('M'+add(F,-14,22)+' Q'+add(F,32,42)+' '+add(F,44,74)+' Q'+add(mid,24,-29)+' '+add(mid,17,18)+' Q'+add(mid,-49,-10)+' '+add(knot,-18,17)+' L'+add(F,-28,16)+'Z',grad(F[0],F[1],mid[0],mid[1],'#42386a','#695998'),edge,.8)
 within(lip,()=>{
  draw('M'+add(F,-14,28)+' Q'+add(F,17,36)+' '+add(F,41,81)+' Q'+add(F,0,56)+' '+add(F,-10,50)+'Z','#39305d')
  trim(ink,add(knot,-13,-2),add(knot,1,48),add(mid,6,-15),add(mid,19,23),16)

 })

 // Small gold loops following the upper lip.
 const drop=at(0,.17,.8,.97,1)
 const anchor=add(F,-16,20),tie=add(F,39,47)
 for(let j=0;j<2;j++){
   const sag=drop*(j?78:51)
   const chain='M'+anchor+' C'+add(anchor,25,sag)+' '+add(tie,10,sag*.72)+' '+tie
   draw(chain,null,'#b98978',2.9*drop+.04)
   draw(chain,null,'#f6cb8d',2.05*drop+.04)
   draw(chain,null,'#ffe7bb',.67*drop+.04)
 }
 const bail=add(knot,11+3*drift,65+1.1*drift)
 bail[0]+=(261-bail[0])*rest;bail[1]+=(291-bail[1])*rest
 draw('M'+add(F,5,44)+' Q'+add(bail,-2,-23)+' '+bail,null,'#f2bc87',1.8*drop+.05)
 gem(...bail,10*drop+.05,20*drop+.05,-.12)
 // The star, horn, bevels and repoussé are one rigid plate.
 shoulderPlate(ink,p,art)
 g.restore()
 return {leftHand:add(wrist,740,356),pauldron:add(F,740,356),cloak:add(right,740,356)}
}

// Torso turn. The far half of the breastplate only becomes visible after the
// nearer half turns. The connecting piping is drawn over the two panels.
export function torso(ink,p,art){
 const {g,draw,grad,gem,star,within}=ink
 const {n}=p,{at,collar:C,stone:S,sternum:V,clasp:B,bottom:D,far:F}=grid(p)
 const A=add(p.shoulder,-740,-356)
 const H=add(p.head,-740,-356)
 const L=at([185,394],[205,361],[188,342],[117,321],[120,313])
 const R=at([256,440],[285,403],[272,356],[225,325],[216,312])
 const UL=at([207,343],[241,300],[174,268],[119,247],[114,240])
 const UR=at([306,376],[352,324],[318,284],[232,253],[220,237])
 g.save();g.translate(740,356)
 const tilt=at(.51,.36,.16,.016,0)
 const q=draw('M'+L+' Q'+add(point(L,UL,.55),16,5)+' '+UL+' L'+add(V,-4,-20)+' L'+UR+' Q'+add(point(R,UR,.65),-14,-8)+' '+R+' Q'+add(B,1,12)+' '+L+'Z',grad(L[0],L[1],R[0],R[1],'#574c63','#443d52','#3d3647','#52485c'),'#5c4d63',1)
 within(q,()=>{
  draw('M'+UL+' L'+add(B,-12,2)+' Q'+add(B,33,-10)+' '+UR+' L'+add(S,0,-28)+'Z','#29233755')
  draw('M'+add(B,-2,-14)+' L'+add(D,-5,-12)+' L'+add(D,2,-7)+' L'+add(B,1,-14)+'Z','#897990')
  draw('M'+add(L,-10,-28)+' Q'+add(L,0,-22)+' '+add(B,-30,-19)+' L'+add(L,-21,-33)+' M'+add(R,8,0)+' L'+add(R,-16,-17)+' L'+add(R,7,-12)+'Z','#312b3d50')
  draw('M'+add(L,1,-33)+' Q'+add(B,-44,-10)+' '+add(B,-28,-9)+' M'+add(R,3,-17)+' L'+add(B,29,-7),null,'#362f42',1.15)
  // The belt is leather, with a shadow under the upper binding and
  // a pair of recessed seams either side of the metal clasp.
  g.save();g.translate(...B);g.rotate(tilt)
  draw('M-86 -26 Q-20 -13 75 -24 L74 19 Q8 11 -86 23Z','#3029397a')
  draw('M-78 -23 Q-18 -9 78 -22 L77 16 Q6 8 -78 16Z',grad(-31,-14,43,8,'#554b61','#433a4d','#514559'))
  draw('M-73 -19 Q-29 -8 -8 -12 M12 -13 Q51 -13 70 -18 M-71 13 Q-40 9 -20 10',null,'#73658186',1)
  draw('M-53 -41 Q-33 -27 -15 -31 L-34 -37 L-36 -46 M51 -39 Q43 -32 12 -31 L25 -35 L32 -46Z','#635972')
  draw('M-2 -18 L-1 -47 L0 -52 L1 -21Z','#827489')
  draw('M-8 10 Q10 18 14 6 L14 -6 L-2 -4Z','#2b2338')
  g.restore()
  for(let sign of [-1,1]){
   const xx=sign*(sign===1?at(9,14,20,22,22):25)
   const edge=add(B,xx,-1+xx*Math.tan(tilt))
   draw('M'+add(D,sign*31+1,-7+15*sign*tilt)+' Q'+add(edge,-sign*1+1,-16)+' '+edge+' L'+add(edge,-6,22),null,'#312639b3',3.2)
   draw('M'+add(D,sign*31,-7+15*sign*tilt)+' Q'+add(edge,-sign*1,-16)+' '+edge+' L'+add(edge,-7,22),null,'#f2bf93',1.2)
   draw('M'+add(edge,0,-4)+' L'+add(edge,4,0)+' L'+add(edge,0,4)+' L'+add(edge,-4,0)+'Z',gold)
  }
 })
 g.save();g.translate(...B);g.rotate(tilt)
 const bw=at(7,9,10,10.3,10.4)
 draw('M'+[-bw,-9]+' H'+bw+' V9 H'+(-bw)+'Z','#473d52','#ecbb81',3)
 draw('M'+[-bw,8.6]+' V-9 H'+bw+' M'+[bw,-1]+' H'+(bw-4)+' M'+[-bw-4,-1]+' H'+(-bw+4),null,'#ffe7be',2)
 draw('M-7 -6 L8 -6 L5 -4 L-5 -4 L-6 6 L-8 6Z','#362e41')
 draw('M-10 9 L-7 7 L8 7 L10 9Z M-10 -9 L-8 -7 L8 -7 L10 -9Z','#ffe4bc')
 draw('M-9 1 L-6 1 L-6 0 L-9 -1Z M7 -1 L10 -1 L10 1 L7 1Z','#efbe84','#ffdeb1',.6)
 draw('M0 10 L4 17 L0 22 L-4 17Z','#f6c599','#e3ac7f',.7)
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
 // Expose the inner rim of the pauldron once the shoulder comes forward.
 // The clipping edge recedes with the turning chest.
 g.save()
 const stop=curve(n,[[0,64],[8,54],[21,18],[34,-17],[47,-35],[71,-44]])
 g.clip(draw('M'+add(F,stop,-82)+' h152 v192 h-152Z'))
 shoulderPlate(ink,p,art)
 g.restore()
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
 const R0=at([339,327],[388,279],[323,243],[238,209],[224,196])
 const R1=at([337,380],[380,328],[317,295],[241,258],[223,244])
 const notch=add(D,at(4,8,14,21,21),10)
 const right=draw('M'+add(V,-6,-2)+' Q'+add(rc,-12,7)+' '+R0+' C'+add(R0,16,12)+' '+add(R1,13,-10)+' '+R1+' L'+notch+' Q'+add(D,-12,-14)+' '+add(V,-6,-2)+'Z',grad(...R0,...R1,'#e8ddeb','#c4bad9','#e9deed'),line,1)
 within(right,()=>{
  draw('M'+R0+' Q'+add(R0,-17,17)+' '+V+' Q'+add(V,13,-24)+' '+add(R0,12,-7)+'Z','#f9edf0')
  draw('M'+add(V,1,22)+' Q'+add(R1,3,-27)+' '+add(R0,17,14)+' L'+add(R1,4,5)+' L'+notch+' L'+add(D,-10,13)+'Z','#bdb1d4')
  draw('M'+add(D,10,4)+' Q'+add(R1,-1,1)+' '+R1,null,gold,3)
 })
 within(right,()=>{
  draw('M'+add(V,3,-1)+' Q'+add(R0,-9,1)+' '+R0+' Q'+add(R0,2,3)+' '+add(R0,6,10)+' Q'+add(R0,-8,2)+' '+V+'Z','#fff4f4b8')
  draw('M'+add(V,2,9)+' Q'+add(R1,-11,-14)+' '+add(R1,10,-23)+' L'+add(R1,7,-8)+' Q'+add(R1,2,7)+' '+add(D,-2,-11)+'Z','#b6a9c980')
  draw('M'+add(D,4,-12)+' Q'+add(R1,0,6)+' '+add(R1,10,-15),null,'#9483a36b',1.2)
 })
 const outer=at([199,344],[235,284],[189,241],[122,202],[110,193])
 const low=at([225,374],[257,326],[203,294],[133,269],[115,261])
 const horn=at([270,390],[293,348],[236,307],[162,279],[151,264])
 const leftPlate=draw('M'+outer+' Q'+add(lc,-2,-10)+' '+lc+' Q'+add(S,-4,2)+' '+V+' Q'+add(V,-1,26)+' '+D+' L'+horn+' Q'+add(low,-2,1)+' '+low+' Q'+add(outer,-23,22)+' '+outer+'Z',grad(...lc,...low,'#e6dcea','#d4c8e1','#dfd6e9'),line,1.2)
 within(leftPlate,()=>{
  draw('M'+add(outer,-7,-4)+' L'+add(lc,-3,-4)+' Q'+add(lc,17,-3)+' '+add(V,0,0)+' Q'+add(lc,13,6)+' '+add(outer,-17,12)+'Z','#f1e5ee')
  draw('M'+add(outer,-10,15)+' Q'+add(lc,25,20)+' '+add(V,-18,21)+' Q'+add(V,1,35)+' '+add(low,-29,-2)+'Z','#c4b8d8')
  draw('M'+add(lc,-16,15)+' Q'+add(lc,-20,25)+' '+add(lc,-16,30)+' Q'+add(lc,-22,26)+' '+add(lc,-16,15)+'Z','#eee1ed')
  draw('M'+add(low,-12,-7)+' Q'+add(low,12,4)+' '+add(horn,6,-4)+' L'+add(D,-2,-9)+' L'+add(D,-1,4)+' L'+add(horn,3,6)+' L'+add(low,-19,4)+'Z','#ede2ee')
 })
 within(leftPlate,()=>{
  draw('M'+add(outer,0,14)+' Q'+add(lc,10,24)+' '+add(V,-2,15)+' Q'+add(lc,17,27)+' '+add(outer,-2,23)+'Z','#b4a7c367')
  draw('M'+add(outer,-10,4)+' Q'+add(lc,-14,-2)+' '+add(lc,18,11)+' Q'+add(lc,-12,0)+' '+add(outer,-7,14)+'Z','#fff6f5b5')
  draw('M'+add(outer,-6,22)+' Q'+add(outer,1,58)+' '+add(V,-12,24)+' Q'+add(low,6,1)+' '+add(outer,-9,31)+'Z','#9989ab77')
  draw('M'+add(lc,3,9)+' q-6 8 -5 16 l4 -5Z M'+add(lc,11,14)+' l-4 7 4 -2Z','#fff7f583')
  draw('M'+add(lc,-12,34)+' Q'+add(lc,4,29)+' '+add(V,-13,19),null,'#f8edf584',1.05)
 })
 draw('M'+add(outer,-1,4)+' Q'+add(lc,-10,-5)+' '+lc+' Q'+add(S,1,4)+' '+V+' Q'+add(S,10,-4)+' '+R0,null,'#b59ab0',1.55)
 draw('M'+lc+' Q'+add(S,-6,1)+' '+V+' Q'+add(S,7,-1)+' '+add(R0,0,-2),null,gold,1.9)
 draw('M'+low+' L'+add(horn,-4,-4)+' L'+horn+' L'+add(D,-1,-6)+' L'+notch+' L'+add(notch,7,-16)+' M'+add(horn,-5,-4)+' L'+add(horn,-12,-18)+' M'+add(V,-15,9)+' Q'+add(V,-5,15)+' '+add(D,-1,-7)+' Q'+add(V,6,14)+' '+add(V,11,10),null,'#c6a58e',3.3)
 draw('M'+low+' L'+add(horn,-4,-4)+' L'+horn+' L'+add(D,-1,-6)+' L'+notch+' L'+add(notch,7,-16)+' M'+add(horn,-5,-4)+' L'+add(horn,-12,-18)+' M'+add(V,-15,9)+' Q'+add(V,-5,15)+' '+add(D,-1,-7)+' Q'+add(V,6,14)+' '+add(V,11,10),null,'#ffdaa8',2.24)
 draw('M'+add(D,-10,1)+' L'+add(D,0,14)+' L'+add(D,10,1)+' L'+add(D,0,-5)+'Z','#dcd1e4',gold,1)
 const pendant=point(C,S,.56)
 draw('M'+add(C,3,8)+' L'+add(pendant,5,1)+' L'+add(S,3,4),null,'#ba8c78',1.26)
 draw('M'+add(pendant,-1,-5)+' l4 4 -4 5 -4 -5Z','#fff1dc','#efc088',1.4)
 const binding='M'+add(lc,-1,-1)+' Q'+add(S,-7,-2)+' '+add(V,-1,1)+' Q'+add(V,6,-20)+' '+add(R0,-1,-2)
 draw(binding,null,'#a18ba04d',4.2)
 draw(binding,null,'#e7b884',2.4)
 draw(binding,null,'#ffe1b6',1.2)
 draw('M'+add(V,-6,-3)+' L'+add(V,1,6)+' L'+add(V,6,-3)+' L'+add(V,1,1)+'Z','#ffd79e','#c28f78',.6)
 gem(...C,at(6,10,10,10,10),11,-.18+tilt)
 draw('M'+add(C,1,9)+' L'+add(S,-4,-12),null,'#efbf8d',1.8)
 gem(...S,at(7,12.3,12,12,12),at(13,19,18,19,18),-.13-tilt*.64)
 if(n>=10){
  const rise=clamp((n-10)/14),x=R1[0]-4+7*p.turn,y=R1[1]-6+15*p.turn
  g.save();g.translate(x,y);g.rotate(-.06+speed(n,'cape',0)*.004)
  g.scale(rise,rise)
  draw('M-3 0 L-8 34 Q0 38 11 34 L5 -2Z','#ede8ef','#ccbfd6',1)
  draw('M-4 30 L1 7 L1 32 M5 4 L7 32',null,'#d3c8df',1.25)
  draw('M-5 32 L-1 11 L1 33 L5 7 L8 33 L10 33 L2 36 L-7 34Z','#fff4f58a')
  draw('M-2 -18 L0 -3 M1 2 L4 33 M-4 32 L-1 8',null,'#ffeed7',.94)
  draw('M-4 -3 L1 -9 L6 -3 L1 3Z','#ffdeb0','#d6a57d',1.1)
  draw('M-3 -2 L-3 6 L5 6 L5 -2Z',gold)
  g.restore()
 }
 g.restore()
 return {collar:add(C,740,356),chest:add(S,740,356),buckle:add(B,740,356)}
}
