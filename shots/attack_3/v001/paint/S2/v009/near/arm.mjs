import {smooth} from '../../../S1/v007/ink.mjs'
import {sword,pendant} from '../weapon.mjs'
import {near as current} from '../../v005/arm.mjs'
// Roll the front seam around the wrist and narrow the sleeve as the arm comes forward.
const lead=n=>1-smooth(n/14)
const tone=(a,b,t)=>'rgb('+a.map((c,i)=>Math.round(c*t+b[i]*(1-t))).join(',')+')'
const line='#a79ab7',inkGlove='#393047',trim='#f9c894'
function pauldron({g,draw,grad,within,star},p){
 const early=1-smooth(p.n/14)
 const open=smooth((p.n-13)/19)
 const t=smooth((p.n-23)/23)
 g.save();g.translate(p.sx,p.sy)
 // The guard is seen edge-on as the upper arm points towards us.
 g.rotate(-.18*p.lift-.125*p.yaw)
 const edge=smooth((p.n-17)/6)*(1-smooth((p.n-23)/9))
 g.translate(-4*edge,3*edge)
 g.scale(1-.08*edge+.055*p.yaw,1+.11*p.yaw)
 const f=(a,b,d=a)=>(a+(b-a)*open)*(1-edge)+edge*d
 const path=draw(`M${f(-51,-53,-51)} ${f(46,51,46)} C${f(-25,-48,-25)+.7*early} ${f(-5,-18,9)} ${f(-13,-33,-9)} ${f(-39,-38,-26)} ${f(3,-12,15)} ${f(-44,-44,-23)} C${f(19,16,28)} ${f(-49,-54,-21)} ${f(48,38,45)} ${f(-46,-27,-15)} ${f(69,58,63)+5*early} ${f(-51,8,-4)} Q${f(52,39,46)} ${f(-19,6,-9)} ${f(60,21,33)+5.5*early} ${f(16,18,-8)} C${f(35,-8,9)+9*early} ${f(31,27,-8)-4*early} ${f(-12,-35,-18)} ${f(30,50,30)} ${f(-51,-53,-51)} ${f(46,51,46)}Z`,grad(-47,-21,45,19,'#ebdeed','#f5eaf3','#eee2ee'),line,1)
 within(path,()=>{
  g.save();g.globalAlpha=1-early;draw(`M${f(16,-19)} -49 Q${f(49,33)} -27 39 28 L82 15 L75 -68Z`,grad(-5,-36,56,20,'#f6ebf3','#e2d6ec','#d4cce2'))
  draw(`M${f(25,-16)} -49 C${f(38,4)} -49 50 -20 57 14 Q38 -30 ${f(37,-16)} -42Z`,'#fff4f6')
  g.restore();g.save();g.globalAlpha=early
  draw('M10 -47 Q27 -25 55 19 Q68 0 78 -52Z','#e0d4eb')
  draw('M75 -51 Q47 -33 53 -6 Q61 -29 75 -39Z','#f6ebf2')
  g.restore()
  g.save();g.globalAlpha=(1-early)*(1-edge)
  draw(`M${f(-3,-32)} -48 C${f(13,8)} ${f(-41,-57)} ${f(39,33)} ${f(-13,-39)} ${f(52,57)} ${f(21,12)}`,null,trim,6.4)
  draw(`M${f(-3,-32)} -48 C${f(13,8)} ${f(-41,-57)} ${f(39,33)} ${f(-13,-39)} ${f(52,57)} ${f(21,12)}`,null,'#ffe5c6',2)
  g.restore()
  g.save();g.globalAlpha=early
  draw('M-3 -47 Q19 -35 59 18',null,'#f9cea2',6.8)
  g.restore()
  const rim=`M${f(-53,-56,-52)} ${f(44,48,44)} C${f(-10,-34,-17)} ${f(28,47,28)} ${f(34,20,17)} ${f(27,6,-22)} ${f(62,63,62)} ${f(13,5,-5)}`
  draw(rim,null,'#f9c992',8.75-3.4*early)
  draw(rim,null,'#ffe1bf',2.25-.65*early)
 })
 star(-1+open*1.6+5*edge,2-5*open-10*edge,(17.5+open*3)*(1-.73*edge),(15+open*3)*(1-.58*edge),.24-.12*t-.22*edge)
 g.restore()
}
function cloth({g,draw,grad,within},x,y,u,v,r0,r1,fore,fold){
 const l=Math.hypot(x-u,y-v)
 if(l<2)return
 g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x))
 const ysign=(u-x)/l
 const side=ysign<0?-1:1
 g.scale(1,side)
 const f=l*.46
 const path=draw(`M0 ${-r0} Q${f} ${-r0-1.8} ${l} ${-r1} C${l+r1*1.23} ${-r1} ${l+r1*1.23} ${r1} ${l} ${r1} Q${f} ${r1+1.2} 0 ${r0} C${-r0*1.2} ${r0} ${-r0*1.2} ${-r0} 0 ${-r0} Z`,grad(0,-r0,0,r0,'#f5ecf4','#f1e8f0','#ede1ee'),fore?'#a79ab78f':line,1.1)
 within(path,()=>{
  g.save();g.globalAlpha=(.12+.88*smooth((Math.abs(ysign)-.07)/.4))*(1-(fore?.81:.62)*fold)
  draw(`M-30 ${r0*.63} C${l*.32} ${r0*.78} ${l*.55} ${r1*.85} ${l} ${r1*.53} Q${l+14} ${r1*.34} ${l+18} -3 L${l+32} 32 H-30Z`,fore?'#d9cde2':'#d2c5df')
  g.restore()
  if(!fore){
   draw(`M-17 -30 L52 -25 Q39 -4 45 14 L26 10 L-13 10Z`,'#cbbdd686')
   draw('M24 -6 Q30 2 48 6 Q31 6 24 -6','#c4b5d1')
  }else{
   g.save();g.globalAlpha=smooth(Math.abs(ysign)*3.8)*(1-.63*fold)
   draw(`M${l-38} -20 Q${l-7} -12 ${l+2} 0 Q${l-16} -20 ${l-38} -20`,'#d0bfdc')
   draw(`M${l-32} -20 Q${l-20} -14 ${l-17} -9`,null,'#b6a3c076',1.1)
   g.restore()
  }
 })
 g.restore()
}
function forearm(ink,p){
 const {g,draw,grad,within,star}=ink
 const {ex,ey,fore,fx,fy,roll}=p
 // Projected length of the glove shortens with the wrist turn. Cuff and forearm
 // are drawn in the same limb basis; the gold border cannot slide onto the hilt.
 const early=1-smooth(p.n/14)
 const s=74+5*early-34*smooth((p.n-9)/16)+2*smooth((p.n-50)/12)
 const wide=14.3+3.4*roll
 const side=8.4*early
 cloth(ink,fx+(s-10)*Math.cos(fore)-side*Math.sin(fore),fy+(s-10)*Math.sin(fore)+side*Math.cos(fore),ex+1.1*early,ey-1.5*early,wide+2.6-1.4*early,21.9-.35*early,true,early)
 if(early>0){
  g.save();g.translate(fx,fy);g.rotate(fore);g.globalAlpha=early
  draw('M125 -13 Q151 -20 168 -11 Q146 -16 131 -10 Q154 -14 163 -6 Q150 -11 127 -8Z','#baadc8')
  g.restore()
 }
 g.save();g.translate(fx,fy);g.rotate(fore)
 const b=draw(`M-2 -19 C11 -24 21 ${-21+13*early} 27 ${-19+9*early} Q${s*.72} ${-wide+1+side} ${s+5} ${-wide+side} Q${s+10} ${side} ${s+5} ${wide+side} C${s*.61} ${wide+side} 27 ${20+3*early} 11 ${18+5*early} Q-6 ${16+6*early} -10 3Z`,grad(7,-18,16,17,tone([68,59,78],[89,80,100],early),tone([75,65,85],[77,68,89],early),tone([76,68,87],[69,59,83],early)),inkGlove,1.05)
 within(b,()=>{
  draw('M21 -22 C32 -14 34 -4 32 6 C40 -6 30 -17 21 -22 M24 18 Q39 10 38 -12 Q42 10 24 18Z','#392e493f')
  draw('M10 11 Q20 14 28 9 Q23 18 10 15Z','#37304963')
 })
 g.save();g.globalAlpha=.39*early
 within(b,()=>{
  draw('M15 -18 C28 -16 27 -12 32 -9 Q38 -4 44 -2 Q34 -3 28 -7 Q38 3 53 2 Q43 8 31 4 C47 12 55 10 63 8 Q53 18 29 11 Q9 8 10 1Z','#625869')
  draw('M26 -9 Q40 1 47 0 M38 4 Q45 6 51 4 M35 8 Q54 16 60 9',null,'#403546',1.1)
 })
 g.restore()
 g.save();g.globalAlpha=early
 within(b,()=>{
 draw('M39 -7 Q51 9 31 22 Q49 16 44 -2 Q50 14 40 21 Q56 13 48 -4 Q53 12 37 18Z','#3a33464f')
 draw('M30 19 Q47 14 38 -6 M46 -5 Q56 8 45 17',null,'#392f4280',1.1)
 })
 g.restore()
 g.translate(s-1.6*early,side)
 const thickness=wide+2.6-1.75*early
 g.scale(1,thickness/19)
 const band=draw('M0 -18 Q7 0 0 18 L17 19 Q23 2 17 -19Z',grad(1,-15,11,19,'#dfd2e9','#f6eef4','#cdbede'),'#a898b4',1)
 within(band,()=>{
  draw('M11 -20 Q18 0 11 20 L22 20 L23 -20Z',trim)
  draw('M12 -19 Q19 0 12 19',null,'#ffe4c6',2)
  g.save();g.globalAlpha=smooth((p.n-6)/17)
  draw('M1 -21 Q10 0 1 22 L11 20 Q17 0 10 -21Z','#a698c5')
  draw('M.5 -21 Q9.5 0 .5 21',null,'#fcd5a2',3)
  for(let i of [-1,1])draw('M4 '+i*9+' l4 -3 4 3 -4 3Z','#ffde9d','#dfa575',.8)
  g.restore()
 })
 // Matching arabesque on the sleeve, progressively exposed as the wrist rolls.
 g.save();g.translate(15,0)
 g.save();g.globalAlpha=early
 g.translate(-3.8*early,0);g.scale(1-.13*early,1+.07*early)
 for(const dir of [-1,1]){
  g.save();g.scale(1,dir)
  draw('M-5 18 Q2 12 2 0 Q6 3 10 8 Q8 4 11 2 Q20 -4 24 6 Q27 16 22 19 Q15 19 10 14 Q6 12 3 18 L-5 18 M12 5 Q10 9 15 9 Q21 11 21 16 Q25 6 20 3 Q14 1 12 5Z','#f7c696')
  draw('M16 3 Q18 8 22 8 Q18 10 17 14 Q17 11 13 9 Q16 8 16 3Z M7 4 L11 6 L10 10 L7 9Z','#fde9d2')
  draw('M7 17 Q19 -2 25 3 M5 2 Q18 16 25 17',null,'#f7c791',1.55)
  g.restore()
 }
 draw('M-1 -15 Q0 1 -1 15 M2 -15 Q3 1 2 15',null,'#e6b182',1.2)
 star(5,0,5,4,.2)
 g.restore();g.globalAlpha=1-early
 g.scale(.49+.49*smooth((p.n-8)/17),1)
 draw('M0 -16 C12 -4 27 -20 38 -14 Q56 -10 66 0 Q51 12 39 14 C27 20 10 4 0 16 Q8 6 14 8 C27 10 33 17 41 10 Q47 6 60 0 Q46 -11 39 -11 C27 -14 11 2 0 -16Z','#f7c992')
 draw('M0 0 C12 -14 36 -6 35 2 C34 7 26 8 28 3 Q29 -2 31 3 Q34 -6 16 -4 L11 0 Q18 8 30 8 Q14 10 0 0Z','#f8cd9f')
 draw('M5 -16 Q18 -12 20 -2 C20 14 33 13 47 8 Q25 17 18 3 Q13 -7 5 -16Z',trim)
 draw('M61 0 L44 -4 L47 0 L44 4Z','#fbd3a5')
 star(8,0,5,4,.12)
 g.restore()
 g.restore()
}
// Four finger tips follow a curved knuckle line. Exposed finger lengths recede
// behind the glove, preserving the same index/pinky order along the handle.
function fist({g,draw,grad,within},p){
 g.save();g.translate(p.gx,p.gy);g.rotate(p.a);g.translate(p.grip,0);g.scale(.66+.34*p.plane,1)
 const r=p.roll,t=p.turn,w=lead(p.n)
 const s=Math.sin(t),c=Math.cos(t)
 const xx=27*c,yy=27*s
 
 draw(`M-24 -5 Q-18 -18 -4 -18 Q21 -17 23 -8 Q26 0 ${xx+18*s} ${yy-18*c} Q${xx+5*s+11*w} ${yy+6+4*w} ${xx-18*s+12*w} ${yy+18*c+5*w} C-15 21 -25 17 -24 -5Z`,grad(-14,-14,5,20,'#5a5065',tone([79,69,88],[80,70,94],w),tone([76,66,85],[73,64,88],w)),tone([76,65,85],[61,51,74],w),.94)
 const pink=grad(0,-21,6,6,'#ffdfd2','#ffd7cb','#f4beb2')
 g.save();g.translate(3.8*w,4.1*w)
 draw('M-26 -2 Q-29 -16 -19 -17 Q-9 -16 -8 -7 L-21 0Z','#f5c5b4','#b58184',.8)
 g.restore()
 for(let j=3;j>=0;j--){
  const x=-24+j*11.7+w*(j*.32-.74),top=[-16,-19.6,-18,-16][j]-2*r-w*[1,.07,.5,-.1][j]
  const end=[10,8,6,4][j]*(1-r)+(1-smooth(p.n/14))*(-.1-j*.26)+r*[-11,-13,-12,-10][j]
  const edge=x+12.7-j*.35+.4*w
  const lean=w*3.05+5.3*(1-r)+1.4-2*(1-smooth(p.n/14))
  const shape=`M${x} ${end-5} Q${x+.5} ${top+5} ${x+lean} ${top+1} Q${x+lean+6} ${top-3} ${edge+lean*.35} ${top+4} Q${edge-1} ${top+9} ${edge} ${end-5} Q${edge-2} ${end+1} ${x+5} ${end} Q${x} ${end-.2} ${x} ${end-5}Z`
  const finger=draw(shape,pink,'#9e666d',1-.36*w)
  within(finger,()=>{
   g.globalAlpha=.27+.73*smooth(p.n/14)
   draw(`M${x-1} ${end} Q${x} ${top} ${edge+3} ${top} L${edge} ${top-6} L${x-5} ${top-7}Z`,'#fff1dd91')
   draw(`M${x} ${end-2} Q${edge} ${end-1} ${edge} ${top+3} L${edge+2} ${end+2} H${x}Z`,'#c77e7f40')
  })
  if(r>.05){
   g.save();g.globalAlpha=smooth((r-.05)/.21)
   const z=end-1.4
   draw(`M${x-.6} ${z+4} Q${x+.6} ${z-2.6} ${x+6} ${z-2} Q${edge} ${z-2.7} ${edge+.6} ${z+2} L${edge} 8 Q${x+4} 13 ${x} 7Z`,grad(x,0,edge,0,'#493e55','#51465d','#4e445b'))
   draw(`M${edge+.1} ${z+1} Q${x+9} ${z+5} ${edge-.3} 6`,null,'#372e46a8',.99)
   draw(`M${x+.3} ${z+2} Q${x+4} ${z-4} ${edge} ${z}`,null,'#46384b',.9)
   g.restore()
  }
 }
 g.restore()
}
export function near(ink,p){
 if(p.n===0||p.n>=14)return current(ink,p)
 const w=lead(p.n)
 cloth(ink,p.sx+18*w,p.sy+17*w,p.ex+.5*w,p.ey-1*w,24-2.6*w,22-.6*w,false,w)
 pauldron(ink,p)
 forearm(ink,p)
 sword(ink,p)
 fist(ink,p)
 pendant(ink,p)
}
