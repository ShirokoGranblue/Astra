// Three new S3 layouts. Reuse the S4 breastplate panels and guard-side shading
// in their original design coordinates. Durations come from the submitted take.
import {curve} from './pose.mjs'
import {smooth,mix} from '../../S1/v007/ink.mjs'
import {mantle as cape} from '../../S1/v007/actor.mjs'
const cream='#f0e7f1',gold='#f5c79b',line='#aa99b9'
const point=mix,add=(p,x,y)=>[p[0]+x,p[1]+y]
function grid(p){
 const t=p.turn
 const at=(a,b,c,d,e)=>e+(a-e)*t
 const move=(a,b,c)=>{
  const q=a.map((v,i)=>(1-t)*v+t*c[i]+4*t*(1-t)*(b[i]-(c[i]+v)*.5))
  const u=p.belt[1]-(683+102*t+4*t*(1-t)*20)
  return add(q,p.belt[0]-(980+3*t),u*.72)
 }
 const collar=move([236,181],[280,252],[308,293])
 const stone=move([251,219],[292,285],[322,327])
 const clasp=add(p.belt,-740,-356)
 const sternum=move([251,240],[294,309],[334,357])
 const bottom=move([246,289],[270,357],[296,393])
 const far=move([290,223],[324,285],[275,318])
 return {at,move,collar,stone,clasp,sternum,bottom,far}
}
export function mantle(ink,p,art){
 const {n}=p,{g,draw,grad}=ink
 const {far:F}=grid(p)
 // As the body turns the far forearm stays behind the body. The mantle's
 // hem follows the belt later, moving behind the bent leg after frame 10.
 const [u,v]=curve(n,[[0,8,0],[4,0,6],[7,-17,20],[9,-45,32],[12,-98,43],[16,-159,28],[21,-225,4],[27,-220,12],[34,-182,16],[44,-184,18],[71,-189,20]])
 const clasp=add(F,740-987,356-535)
 const near={shoulder_r:clasp,cape_trim:mix(clasp,[u,v],.49),cape_star:[u*.9,v],cape_tip:[u,v],elbow:[0,0],hand:[0,0]}
 const edgeX=p.belt[0]+240-208*smooth((n-8)/10)
 g.save()
 const clip=draw('M700 490 L'+(edgeX+38)+' 490 Q'+(edgeX-18)+' 726 '+(edgeX+4)+' 1100 L700 1100Z')
 g.clip(clip)
 cape({...ink,cel:()=>{}},near,art.K07)
 g.restore()
 return {farShoulder:add(F,740,356),capeTip:[1158+u,1017+v]}
}
function pauldron({g,draw,grad},p,F){
 g.save()
 if(p.turn<.64)for(const h of [0,12]){
  const offset=-22*smooth((p.turn-.27)/.32)
  draw('M'+add(F,-12,22+h)+' C'+add(F,12+offset,77+h)+' '+add(F,42+offset,77+h)+' '+add(F,37+offset,36),null,gold,2)
 }
 // The spiked left pauldron rotates into sight from behind the neck.
 g.save();g.translate(...F);g.rotate((.50*p.turn-.033*(1-p.turn)))
 const reveal=(.94-.58*p.turn)
 g.scale(reveal,.94+.06*p.turn)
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
}
export function torso(ink,p){
 const {g,draw,grad,gem,star,within}=ink
 const {n,turn}=p,{at,move,collar:C,stone:S,sternum:V,clasp:B,bottom:D,far:F}=grid(p)
 const A=add(p.shoulder,-740,-356)
 const H=add(p.head,-740,-356)
 const L=move([183,327],[182,374],[185,394])
 const R=move([290,326],[278,421],[256,440])
 const UL=move([170,266],[192,305],[207,343])
 const UR=move([285,259],[317,339],[306,376])
 g.save();g.translate(740,356)
 const tilt=.51*turn
 if(p.turn>.10)pauldron(ink,p,F)
 const leftEdge=add(L,-5-12*turn,13+6*turn),rightEdge=add(R,-1-6*turn,11+4*turn)
 draw('M'+L+' L'+R+' L'+rightEdge+' Q'+add(B,-15,9)+' '+leftEdge+'Z','#50405a',gold,1.1)
 draw('M'+add(L,1,0)+' L'+add(leftEdge,1,-1)+' L'+add(leftEdge,15,-.5)+' L'+add(L,22,-4)+'Z','#3f354c')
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
 const ledge=move([260,152],[295,236],[317,298])
 const root=add(H,-71,-58)
 const under=draw ('M'+add(C,-84,7)+' Q'+add(root,-6,14)+' '+root+' L'+add(H,-25,-31)+' C'+add(H,-10,10)+' '+add(ledge,-13,24)+' '+add(ledge,14,5)+' Q'+add(ledge,4,47)+' '+add(C,19,47)+'Z',grad(...root,...ledge,'#a295b6','#83769f','#c3b6d6'),line,.85)
 within(under,()=>{
   draw('M'+add(H,-43,-53)+' Q'+add(ledge,-51,8)+' '+add(ledge,13,9)+' Q'+add(ledge,-28,29)+' '+add(H,-43,-53)+'Z','#9585af')
   draw('M'+add(H,-62,-36)+' C'+add(C,9,-9)+' '+add(ledge,-26,37)+' '+add(ledge,8,9)+' Q'+add(ledge,-34,26)+' '+add(H,-62,-36)+'Z','#c2b6d3')
 })
 const cL=add(C,-22,-2),cR=add(C,11,-4)
 const neckL=add(H,at(-90,-88,-84,-73,-70),-41),neckR=add(H,at(-34,-35,-27,-20,-20),-18)
 // The thin back of the high collar and the small triangle of skin below the jaw.
 draw('M'+add(C,-55,10)+' Q'+add(neckL,4,0)+' '+neckL+' L'+neckR+' Q'+add(neckR,-3,46)+' '+add(C,15,13)+'Z','#f9d8c8','#bf8e8d',1)
 draw('M'+neckL+' L'+neckR+' Q'+add(neckR,-12,22)+' '+add(C,-9,0)+' L'+add(C,-38,-16)+'Z','#e0a8a3')
 draw('M'+add(C,-53,-9) +' L'+add(C,-42,-26)+' Q'+add(C,-20,-28)+' '+add(C,-7,-15)+' L'+C+' Q'+add(C,2,-27)+' '+add(C,12,-22)+' L'+add(C,14,5)+' L'+add(C,-35,25)+'Z','#3e3349',gold,1.8)
 draw('M'+add(C,-47,-18)+' Q'+add(C,-21,-25)+' '+add(C,-14,-13)+' L'+add(C,-6,1)+' L'+add(C,-44,14)+'Z','#53455e')
 draw('M'+add(C,-47,-19)+' Q'+add(C,-21,-27)+' '+add(C,-13,-14)+' L'+add(C,-8,1)+' M'+add(C,1,2)+' Q'+add(C,5,-22)+' '+add(C,11,-21),null,'#ffd6a6',1.6)
 // Locks behind the ear cut across the neck shadow, then settle on the shoulder.
 const lock=add(H,-79,-44)
 const end=add(C,-53+p.turn*2,7)
 const wave=curve(n,[[0,0],[8,4],[12,8],[16,2],[20,-6],[29,2],[38,-1],[51,.4],[71,0]])
 draw('M'+lock+' Q'+add(H,-85,4)+' '+add(end,-6,0)+' C'+add(end,-15,17)+' '+add(end,-41+wave,25)+' '+add(end,-65,23)+' C'+add(end,-28,12)+' '+add(lock,-27,37)+' '+add(lock,-14,-12)+'Z','#b5a8ca')
 draw('M'+add(lock,5,-6)+' C'+add(lock,14,28)+' '+add(end,-10,8)+' '+add(end,-52,22)+' Q'+add(end,-22,8)+' '+add(lock,-5,2)+'Z','#dfd5eb')
 const socket=add(A,8,-49)
 const lineR=add(F,(-9+62*p.turn),25)
 const garment=draw('M'+add(UL,1,16)+' Q'+add(A,-16,-41)+' '+socket+' Q'+add(C,-34,-10)+' '+cL+' L'+cR+' Q'+add(F,(-10+66*p.turn),-25)+' '+lineR+' L'+UR+' L'+D+'Z',grad(...socket,...lineR,'#e6d9ec','#eadfed','#d4c7de'),line,1.1)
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
 const R0=move([291,223],[339,280],[339,327])
 const R1=move([282,265],[328,332],[337,380])
 const notch=add(D,at(4,8,14,21,21),10)
 const right=draw('M'+add(V,-6,-2)+' Q'+add(rc,-12,7)+' '+R0+' C'+add(R0,16,12)+' '+add(R1,13,-10)+' '+R1+' L'+notch+' Q'+add(D,-12,-14)+' '+add(V,-6,-2)+'Z',grad(...R0,...R1,'#e8ddeb','#c4bad9','#e9deed'),line,1)
 within(right,()=>{
  draw('M'+R0+' Q'+add(R0,-17,17)+' '+V+' Q'+add(V,13,-24)+' '+add(R0,12,-7)+'Z','#f9edf0')
  draw('M'+add(V,1,22)+' Q'+add(R1,3,-27)+' '+add(R0,17,14)+' L'+add(R1,4,5)+' L'+notch+' L'+add(D,-10,13)+'Z','#bdb1d4')
  draw('M'+add(D,10,4)+' Q'+add(R1,-1,1)+' '+R1,null,gold,3)
 })
 const outer=move([154,217],[182,269],[199,344])
 const low=move([175,264],[198,326],[225,374])
 const horn=move([198,279],[225,348],[270,390])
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
 if(p.turn<.82){
  const rise=smooth((.82-p.turn)*2.5)*smooth((p.turn-.085)*4),x=R1[0]-4,y=R1[1]-6
  g.save();g.translate(x,y);g.rotate(-.1+.15*p.turn)
  g.scale(rise,rise)
  draw('M-3 0 L-8 34 Q0 38 11 34 L5 -2Z','#ede8ef','#ccbfd6',1)
  draw('M-4 30 L1 7 L1 32 M5 4 L7 32',null,'#d3c8df',1.25)
  draw('M-3 -2 L-3 6 L5 6 L5 -2Z',gold)
  g.restore()
 }
 if(p.turn<.44){
  g.save()
  const reveal=1-smooth((p.turn-.25)/.22),x=F[0]+64-reveal*107
  const window=draw('M'+[x-10,F[1]-89]+' L'+[x+150,F[1]-93]+' l0 208 L'+[x-9,F[1]+113]+' Q'+[x+14,F[1]+35]+' '+[x-10,F[1]-89]+'Z')
  g.clip(window);pauldron(ink,p,F);g.restore()
 }
 g.restore()
 return {collar:add(C,740,356),chest:add(S,740,356),buckle:add(B,740,356)}
}
