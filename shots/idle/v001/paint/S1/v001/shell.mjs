// Idle adaptation of the fitted plate and piping of S4 v010.
// Contours in the idle drawing are measured from the collar jewel. Both
// plates share the middle ridge. Only the projected widths differ on turn.
import {smooth} from '../../../../../attack_3/v001/paint/S4/v010/../../S1/v007/ink.mjs'
import {frameOf} from '../../../../../attack_3/v001/paint/S4/v010/frame.mjs'
const pt=(a,x,y)=>[a[0]+x,a[1]+y]
const edge='#a49bb567',gold='#f5cba5',gold2='#ffdfbe',deep='#c5937c59'
const ca=Math.atan2(19,139)
export function layout(p){
 // Allow the corset to open up under the rigid plate. The belt stays on
 // the pelvis while the entire collar and both plates breathe together.
 const q=frameOf(p),{a,C,t}=q
 const L=(648-C[1])/Math.cos(a)
 q.L=L
 q.B=[920,648]
 const side=(1-t)**2.15
 const centre=[19*Math.cos(ca)-61*Math.sin(ca)+37.5*side+3*Math.sin(Math.PI*t),
               61*Math.cos(ca)+19*Math.sin(ca)-6.5*side]
 const b=ca-.26*side,cb=Math.cos(b),sb=Math.sin(b)
 const shell=(x,y)=>{
  // As the shoulder turns away the outer perimeter is the tangent
  // of the rounded far plate. The seam itself stays on the ridge.
  const belly=14.1*(.84*side+.16*Math.sin(Math.PI*side/2))*smooth((x-19)/40)*smooth((y-36)/17)*smooth((98-y)/29)
  const flange=side*side*Math.max(0,Math.min(14,(y-88)*.68))*(.4+.6*smooth((x+37)/38))
  const half=(x-19)*(x<19?1-.105*side:1-.735*side)+belly,rise=y-61-flange-.58*belly
  return pt(centre,half*cb-rise*sb,half*sb+rise*cb)
 }
 const site=(x,y)=>q.at(...shell(x,y))
 const around=(x,y)=>[x*Math.cos(ca)-y*Math.sin(ca)+(920-q.at(0,L)[0])/Math.cos(a),L+x*Math.sin(ca)+y*Math.cos(ca)]
 const points={
  outer:site(-49,36), R0:site(55,36), V:site(19,61),D:site(19,88),
  low:site(-42,107),horn:site(-8,109),notch:site(42,108),R1:site(54,106),
  leftEdge:site(-55,68),rightEdge:site(69,68),
  L:q.at(...around(-45-18*side,14)),R:q.at(...around(36-14*side,14)),
  stone:site(13,36),C,B:q.B,axis:a,depth:L
 }
 return {...q,side,shell,site,around,points}
}
function start(ink,r){
 const {g}=ink
 g.save();g.translate(...r.C);g.rotate(r.a)
}
export function foundation(ink,r){
 start(ink,r)
 const {g,draw,within,grad}=ink
 const {around:w,shell:P,side,L}=r
 const left=-45-18*side,right=36-14*side
 const ll=w(left,14),rr=w(right,14)
 const ltop=pt(P(-55,77),-46*side,-13*side),rtop=pt(P(60,77),-8*side,-9*side)
 const cut=draw('M'+ltop+' Q'+w(left+11-9*side,-16)+' '+ll+' Q'+w(-3,21)+' '+rr+' Q'+w(right-5+9*side,-22)+' '+rtop+' L'+P(18,54)+'Z',
   grad(...ll,...rr,'#645b73','#585162','#575062','#5b5366'),'#574e6066',1.18)
 within(cut,()=>{
  draw('M'+ltop+' L'+P(-45,112)+' Q'+P(-3,118)+' '+P(18,105)+' Q'+P(33,114)+' '+P(65,112)+' L'+rtop+'Z','#4139503d')
  draw('M'+ltop+' Q'+w(left+16,-21)+' '+w(-9,-21)+' L'+w(left+2,-16)+'Z','#71677c41')
  draw('M'+P(18,94)+' C'+P(11,101)+' '+w(-24,-22)+' '+w(0,5)+' Q'+w(15,-11)+' '+P(27,91)+'Z','#4c465e3a')
  draw('M'+P(19,95)+' Q'+w(-1,-20)+' '+w(0,8),null,'#97829a40',1.26)
  draw('M'+P(17,99)+' Q'+w(-5,-20)+' '+w(-2,6),null,'#c7b3c521',.88)
  for(const s of [-1,1]){
   const dx=s<0?-24-6*side:22-12*side
   const a=P(s<0?-18:48,97),p=w(dx,0)
   const line='M'+a+' Q'+w(dx-2*s,-27)+' '+w(dx-s,-20)+' L'+p+' L'+w(dx+s,15)
   draw(line,null,'#46395154',3.25)
   draw(line,null,'#f2c5a1',1.48)
   draw('M'+w(dx-s,-20)+' L'+w(dx,-2),null,'#ffe3b6',.61)
  }
  // Slightly bowed belt faces and a recessed groove along each binding.
  g.save();g.translate(0,L);g.rotate(ca)
  draw('M-85 -28 Q-29 -13 63 -23 L58 19 Q-12 10 -84 24Z','#40384f50')
  draw('M-84 -23 Q-19 -12 67 -19 L58 19 Q6 12 -84 23Z',grad(-50,-23,30,21,'#61596c','#5a5265','#564d62','#5e5466'))
  draw('M-75 -20 Q-26 -13 63 -17 M-78 12 Q-20 7 67 12',null,'#82728a30',.9)
  draw('M-56 -16 L-44 -11 L-6 -10 Q-40 -11 -56 -16 M17 9 L47 3 L51 13Z','#4b435127')
  for(const dx of [-24-6*side,22-12*side]){
   draw('M'+[dx-Math.sign(dx),-20]+' L'+[dx,0]+' L'+[dx+Math.sign(dx),15],null,'#eabc91',1.37)
   draw('M'+[dx,-4.6]+' l3.1 4.6 -3.1 4.6 -3.1 -4.6Z','#f6ca9f','#c0937d6c',.72)
   draw('M'+[dx,-4]+' l.4 5 -3 -1Z','#fff0c6')
  }
  g.restore()
 })
 g.translate(0,L);g.rotate(ca)
 const wB=10.6-side*3.2
 for(const x of [-16.5-2*side,16.2-5*side]){
  draw('M'+[x,-1.6]+' l1.33 1.6 -1.33 1.6 -1.33 -1.6Z','#f4cea8','#c79f7e64',.52)
 }
 const rim='M'+[1-wB,-9]+' H'+(wB-1)+' q1 0 1 1 V8 q0 1 -1 1 H'+(1-wB)+' q-1 0 -1 -1 V-8 q0 -1 1 -1Z'
 draw(rim,'#5b5366','#4b405539',5.7)
 draw(rim,null,'#bb937990',3.8)
 draw(rim,null,grad(-10,-10,9,10,'#ffe3c0','#efc49d','#f7ceac','#f8d4b0'),2.65)
 draw('M'+[-wB,-2]+' v-6 q0 -1 2 -1 h6 M'+[wB,0]+' V8 h-5',null,'#fff0d167',.92)
 draw('M'+[-wB,0]+' h4 M'+[wB-2,0]+' h3',null,'#ffd499',1.66)
 draw('M-2 -6 Q-9 5 -5 6 L1 6 L6 -6Z','#645a7027')
 draw('M0 10 Q1 15 4 17 L0 22 L-4 17 Q-1 14 0 10Z',gold,deep,.8)
 draw('M0 13 L0 20 L-3 17Z',gold2)
 g.restore()
}
// The white cloth is continuous behind the lames. Its shoulder seam follows
// the arm socket, but its neckline and side edges attach to the rib cage.
export function yoke(ink,p,r){
 start(ink,r)
 const {g,draw,grad,within}=ink
 const {shell:P,project}=r
 const a=project(p.shoulder),left=pt(a,-2,-47)
 const edgeL=pt(P(-50,84),-40*r.side,6*r.side),edgeR=pt(P(62,73),-5*r.side,-5*r.side)
 const seam=pt(P(-47,91),-51*r.side,-7*r.side),bottom=pt(P(-34,103),-22*r.side,1)
 const armhole=pt(a, -2-31*r.side,19)
 const hem='M'+seam+' Q'+pt(bottom,-6,3)+' '+P(-17,98)
 const facing=draw(hem+' L'+P(-24,48)+' L'+armhole+'Z',grad(...seam,...bottom,'#afa1c2','#d7cbe1','#b5a8c7'),edge,1)
 within(facing,()=>{
  draw('M'+seam+' Q'+pt(bottom,-4,0)+' '+P(-13,89)+' L'+bottom+'Z','#ede2ec')
  draw('M'+armhole+' L'+pt(seam,1,-5)+' Q'+pt(bottom,-1,3)+' '+P(-24,52)+'Z','#8a7c9c69')
 })
 draw(hem,null,'#cfa1898f',3.7)
 draw(hem,null,'#f6d1ab',2.41)
 const pad=draw('M'+edgeL+' Q'+pt(a,6-42*r.side,27)+' '+left+' Q-47 -16 -23 -4 L8 -3 Q'+P(43-37*r.side,-6)+' '+P(60-46*r.side,18)+' L'+edgeR+' L'+P(16,95)+' Q'+P(-16,101)+' '+edgeL+'Z',grad(...left,...edgeR,'#f1e6ee','#e5dcec','#c6bcd7'),edge,1.13)
 within(pad,()=>{
  draw('M'+left+' L'+edgeL+' L'+P(-17,80)+' Q'+pt(a,38,-6)+' -29 -5Z','#bab0cc')
  draw('M'+left+' Q-45 -13 -40 5 Q-64 17 '+P(-49,55)+'Z','#f6eefa83')
  draw('M-35 -9 Q-20 2 '+P(-44,54)+' L'+P(-58,50)+'Z','#84759445')
  draw('M'+edgeL+' Q'+P(-16,101)+' '+P(16,95),null,'#f7d4b3',4.7)
  draw('M18 -4 L'+P(57,35)+' L'+P(67,72)+' L'+P(65,8)+'Z','#a596b689')
 })
 g.restore()
}
// A separate strand behind the raised rim. Gravity is in screen space.
function drop(ink,r){
 const {g,draw,grad}=ink
 const {side,t,shell:P}=r
 g.save();g.translate(...pt(P(65.5,81-46*(1-t)**1.45),-40*side,0));g.rotate(-r.a+.17*Math.sin(2*Math.PI*t))
 const w=9.18-3.65*side
 draw('M0 0 Q-2 10 0 19',null,'#c0927982',2.7)
 draw('M0 0 Q-2 10 0 19',null,gold2,1.5)
 draw('M-1 2 L3 9 L-1 15 L-5 9Z',gold,deep,.8)
 draw('M-1 4 L-1 12 L-4 9Z','#fff0ce8a')
 draw('M-4 22 Q-4 27 '+[-w,51]+' Q0 54 '+[w,51]+' L4 22Z',grad(-w,31,w,33,'#cdc3db','#f5ecf1','#f1e9f1','#ddd2e6'),edge,.84)
 draw('M-1 22 L-4 50 M1 26 L2 47 M3 26 L5 50',null,'#c7bbd4',.81)
 draw('M-2 18 L2 18 Q2 21 5 23 Q1 26 -5 23 Q-2 21 -2 18Z',gold,deep,.72)
 draw('M-2 19 L-3 23 L1 23Z','#fff0d167')
 g.restore()
}
export function plate(ink,p,r){
 start(ink,r)
 const {g,draw,grad,within}=ink
 const {shell:P,side}=r
 // Each control point belongs to one side of the curved breastplate.
 const project=path=>path.replace(/(-?[.0-9]+) (-?[.0-9]+)/g,(_,x,y)=>P(+x,+y).map(v=>v.toFixed(3)).join(' '))
 const q=(path,...args)=>draw(project(path),...args)
 const metal=(path,w=2.2)=>{
  q(path,null,'#86667442',w+1.44)
  q(path,null,grad(...P(-41,77),...P(58,104),'#e3ad80','#f4c7a1','#f2c29c','#f9d2b1'),w)
 }
 const left=P(-49,34),right=P(48,33)
 const joint=pt(r.project(p.shoulder),9,7)
 const seamSeat=P(-48,37)
 const strapL='M'+joint+' Q'+P(-52,43)+' '+seamSeat+' Q'+P(-30,19)+' 0 0'
 const strapR='M0 0 Q'+P(25,19)+' '+right+' L'+P(56-11*side,46-5*side)
 const lining=draw('M'+seamSeat+' Q'+P(-30,19)+' 0 0'+strapR.slice(4)+' L'+P(21,67)+' L'+P(-52,63)+'Z',
     grad(...left,...right,'#ebb6aa','#fce1d5','#fce1d7','#f6c7b9'),'#cc99967f',.89)
 within(lining,()=>{
  draw('M-5 -4 Q'+P(-15,13)+' '+P(-35,31)+' L'+P(-4,27)+' Q'+P(-31,20)+' '+P(-49,40)+' L'+P(-76,32)+'Z','#e79f9239')
  draw('M0 0 L'+P(61,33)+' L'+P(42,33)+'Z','#c8827b55')
  q('M-41 35 Q-18 33 -4 38 L7 47 L25 44 Q32 35 49 34 L54 48 L24 64 L-30 51Z','#dc93942a')
  q('M-28 32 Q-18 30 -9 33 Q-16 29 -28 32 M29 29 Q33 26 39 28 L32 28Z','#fff2e777')
 })
 for(const seam of [strapL,strapR]){
  draw(seam,null,'#d6ac903e',7.7)
  draw(seam,null,grad(0,0,...P(5,44),'#f8d2b0','#f8caa2','#fad0ab'),6.2)
  draw(seam,null,'#53475cec',4.35)
 }
 for(const [k,h] of [[.28,1.6],[.62,2.3],[.82,1.25]]){
  for(const [b,c] of [[P(-30,19),seamSeat],[P(25,19),right]]){
   const x=b[0]*2*k*(1-k)+c[0]*k*k,y=b[1]*2*k*(1-k)+c[1]*k*k
   draw('M'+[x,y-h]+' l'+[h*.7,h]+' '+[-h*.7,h]+' '+[-h*.7,-h]+'Z','#f7cba45c')
  }
 }
 // Pendant chain and the collar setting are fixed at the same socket.
 q('M-51 35 Q-36 24 -20 20 Q-16 21 -7 12 L-19 24 L-47 43Z M14 6 Q35 17 48 28 L54 35 Q36 29 14 6Z',
    grad(...P(-23,22),...P(34,28),'#f9eef17c','#fbe9dd6e','#e4d9e8e8'))
 q('M-33 35 Q-17 23 -10 16 M20 11 Q33 25 46 27',null,'#fff5e084',2.75)
 q('M-3 5 L-25 29 L-9 34 L6 17 L11 18 Q5 23 5 31 Q-12 32 -25 30Z','#f3e5ecac')
 q('M-21 30 L-10 21 L4 16 L10 18 L-10 33Z','#fbe0d5')
 draw('M0 2 L'+P(8,21)+' L'+P(13,29),null,'#dfae8999',2.2)
 draw('M0 2 L'+P(8,21)+' L'+P(13,29),null,'#ffdaac',1.3)
 ink.gem(0,0,10.25-side*1.5,11.65,ca+.084-.224*side)
 drop(ink,r)
 // Rigid lower flanges over the dark corset. The overlap is under the cups.
 const lower=q('M-55 65 Q-59 88 -44 107 L-16 103 L-8 109 Q8 100 19 108 Q29 98 42 108 L46 104 L54 106 Q68 91 64 65Z',
   grad(...P(-47,97),...P(57,105),'#b8afcb','#e2d9ea','#ccc2dc','#e7dbeb','#c5bad5'),'#b6a6c16b',1.3)
 within(lower,()=>{
  q('M-59 67 L69 59 L60 99 Q36 101 19 91 Q-8 102 -48 101Z','#9283a126')
  q('M-58 90 Q-53 101 -32 97 L-13 97 L-9 107 L-55 111Z M30 97 L54 101 L46 105Z','#f2e8f452')
  q('M-14 108 Q9 99 19 88 Q30 98 48 107 L42 111 Q29 99 19 109 Q9 98 -6 111Z','#998cae')
  q('M7 98 L19 90 L31 98 Q24 101 19 108 Q15 102 7 98Z','#dcd0e5','#ad9ebe5b',.8)
  q('M19 94 L22 98 L19 102 L16 98Z','#f0e7f4a0')
 })
 metal('M-44 106 Q-31 106 -14 102 M44 102 L55 105',2.42)
 // Scalloped rim, satin inlays and the two cel-shadow shapes. No raster
 // slices or opacity keys are used to turn the torso.
 q('M-51 37 Q-68 52 -64 70 Q-66 91 -47 103 Q-55 81 -41 49Z','#a89cbacb')
 q('M-49 38 Q-71 64 -51 98 Q-58 77 -45 53Z','#f6cdab')
 q('M-47 34 Q-55 41 -60 52 Q-66 66 -59 81 Q-64 62 -42 42Z','#5f536e')
 q('M-49 38 L-53 37 L-59 56 L-54 78 L-48 82 L-36 65Z','#c1b5d3')
 q('M-51 38 Q-57 49 -61 57 L-54 73 Q-59 56 -48 44Z','#f4eaf1')
 const shell=q('M-50 37 C-38 25 3 31 19 49 Q35 19 51 30 C60 35 73 52 69 70 C66 88 57 94 43 92 Q30 92 19 85 C0 99 -25 94 -40 87 C-56 80 -60 58 -50 37Z',
   grad(...P(-35,31),...P(-26,94),'#f1e6ef','#e6ddec','#d1c5dc'),'#9986a78e',1.32)
 within(shell,()=>{
  q('M-59 58 C-41 56 0 63 19 79 Q48 58 72 60 L70 100 L-58 100Z',
    grad(...P(-47,80),...P(66,80),'#c8bfd9','#c6bcd7','#c9bed8','#c4b9d5'))
  q('M-53 43 C-55 80 -31 100 14 85 Q8 91 -18 96 L-45 90 L-60 67Z M27 87 Q61 96 69 62 L67 103 L35 96Z','#9280aa0b')
  q('M-53 37 Q-22 22 19 55 Q43 31 67 35 L72 59 Q64 45 51 43 Q30 45 19 65 Q3 37 -53 42Z','#c4b9d4')
  q('M-54 39 Q0 38 19 61 Q36 32 63 42 Q58 29 43 28 L-30 20Z',
    grad(...P(-39,39),...P(50,46),'#f1e5ee','#e6dbea','#cbc2dd','#eee4ef'))
  q('M-49 44 C-31 32 3 48 19 63 Q40 39 63 42 C39 44 28 61 19 72 Q0 48 -27 50 Q-44 50 -53 56Z','#f6f0f71b')
  q('M-49 44 Q-41 38 -33 41 Q-43 42 -46 60 Q-48 54 -49 44 M-39 49 Q-36 44 -33 44 L-39 58Z M40 48 Q55 41 58 46 L61 55 Q53 47 40 48Z','#fff9fc45')
  q('M-36 49 C-20 44 4 54 19 71 C29 56 47 48 55 49',null,'#baafd026',.95)
  q('M-38 50 C-20 45 4 55 19 72 C29 57 47 49 55 50',null,'#fff6ff20',.86)
  q('M19 61 Q16 73 19 88',null,'#a99bc539',1.02)
  q('M20 63 Q19 77 20 86',null,'#fffcff31',.84)
  q('M-39 42 Q-53 57 -42 82 M54 43 Q66 66 56 89',null,'#a996be22',1.03)
  q('M-52 69 Q-41 80 -18 83 Q1 86 16 81 Q0 91 -18 85 Q-42 82 -52 69Z M27 85 Q47 91 62 81 Q49 88 27 85Z','#dcd2ec16')
  q('M-38 41 Q-50 55 -42 68 M57 47 Q62 59 59 73',null,'#fff6ff46',.91)
  q('M-30 40 L-27 43 L-24 40 L-28 47Z M47 37 L52 37 L52 42Z','#fff8ff33')
  q('M-39 39 Q-19 29 8 47 L20 62 Q-13 40 -39 39 M22 59 Q39 29 55 35 Q40 38 22 59Z','#fff3fc44')
 })
 // Narrow recesses return under the two lit surfaces.
 q('M-55 66 C-52 95 -10 108 17 85 Q-11 102 -38 88 Q-51 81 -55 66Z M21 85 Q52 108 67 76 Q54 112 21 85Z','#9d8aaa33')
 q('M-52 77 Q-46 92 -21 95 M30 91 Q55 100 65 81',null,'#9e8daa56',.85)
 q('M-49 37 C-40 42 9 37 19 62 Q26 40 55 38',null,'#8c779762',2.43)
 q('M-50 37 C-35 40 6 35 19 61 Q26 38 54 36',null,grad(...P(-50,37),...P(52,37),'#f4cb9c','#efbd91','#f6d1a699'),1.75)
 q('M-48 39 Q-23 37 6 50 Q-12 43 -48 41Z','#96819d77')
 q('M-47 36 Q-25 35 -6 41 M26 49 Q37 39 50 37',null,'#fff1d146',.98)
 q('M-19 92 L-13 92 L-7 105 L19 85 L40 102 L44 92 L49 92 L43 109 Q30 102 19 91 Q3 104 -8 111Z','#a7889561')
 metal('M-19 92 Q-13 102 -8 109 Q5 99 19 88 Q30 96 42 108 L47 92',3.12)
 metal('M5 74 Q15 79 19 88 Q21 78 33 73',1.97)
 q('M-19 92 L-8 108 Q6 98 19 87 L41 107 M9 76 Q14 79 19 87 Q24 77 32 74',null,'#ffeac557',.95)
 q('M12 57 L19 62 L24 55 L19 65Z','#efbd90','#c0937e73',.7)
 q('M14 58 L19 62 L22 59 L19 64Z','#fcd8b6')
 // Four-point star setting. Blue is split into facets like the larger
 // gems on the train, with a narrow white reflected edge on the left.
 q('M-2 38 Q7 31 12 20 Q24 33 28 36 Q22 45 19 58Z','#86759c3d')
 q('M8 16 L12 21 L9 26 L5 21Z','#f9cd9e','#d99c7274',.89)
 q('M8 18 L10 21 L8 23 L7 21Z','#ffdfbd')
 q('M-2 36 Q6 33 12 20 Q18 29 27 35 Q22 40 18 55 Q10 42 -2 36Z',
    grad(...P(3,24),...P(23,44),'#fbd5a6','#ebbe9a','#f6d1ac','#f6caab'),'#b888715a',1.07)
 q('M0 36 Q7 32 12 21 L12 25 L5 36 L17 51 Q9 41 0 36 M13 23 Q20 31 26 35 L22 35Z','#fbd8ab')
 q('M4 36 Q10 31 12 25 Q17 31 23 35 Q19 42 18 49 Q12 41 4 36Z','#366de4','#86799842',.69)
 q('M4 36 L12 25 L14 35 L18 49Z','#3371eb')
 q('M14 35 L23 35 L18 49Z','#3563e6')
 q('M5 36 L12 26 L14 35Z','#68a6fe')
 q('M5 36 L13 34 L20 35 L13 36Z M12 26 L14 35 L12 33Z','#a2dbffac')
 q('M6 36 L15 36 L17 48Z','#3068dcba')
 q('M7 34 L9 30 L8 34 L11 35 L7 36 L6 38 L6 36 L4 35Z','#f6fbff67')
 g.restore()
}
