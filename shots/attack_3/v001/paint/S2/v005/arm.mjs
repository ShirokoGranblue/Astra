import {smooth} from '../../S1/v007/ink.mjs'
import {sword,pendant} from '../v004/weapon.mjs'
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
 const path=draw(`M${f(-51,-53,-51)} ${f(46,51,46)} C${f(-25,-48,-25)} ${f(-5,-18,9)} ${f(-13,-33,-9)} ${f(-39,-38,-26)} ${f(3,-12,15)} ${f(-44,-44,-23)} C${f(19,16,28)} ${f(-49,-54,-21)} ${f(48,38,45)} ${f(-46,-27,-15)} ${f(69,58,63)} ${f(-51,8,-4)} Q${f(52,39,46)} ${f(-19,6,-9)} ${f(60,21,33)} ${f(16,18,-8)} C${f(35,-8,9)} ${f(31,27,-8)} ${f(-12,-35,-18)} ${f(30,50,30)} ${f(-51,-53,-51)} ${f(46,51,46)}Z`,grad(-47,-21,45,19,'#ebdeed','#f5eaf3','#eee2ee'),line,1)
 within(path,()=>{
  draw(`M${f(16,-19)} -49 Q${f(49,33)} -27 39 28 L82 15 L75 -68Z`,grad(-5,-36,56,20,'#f6ebf3','#e2d6ec','#d4cce2'))
  draw(`M${f(25,-16)} -49 C${f(38,4)} -49 50 -20 57 14 Q38 -30 ${f(37,-16)} -42Z`,'#fff4f6')
  g.save();g.globalAlpha=(1-early)*(1-edge)
  draw(`M${f(-3,-32)} -48 C${f(13,8)} ${f(-41,-57)} ${f(39,33)} ${f(-13,-39)} ${f(52,57)} ${f(21,12)}`,null,trim,6.4)
  draw(`M${f(-3,-32)} -48 C${f(13,8)} ${f(-41,-57)} ${f(39,33)} ${f(-13,-39)} ${f(52,57)} ${f(21,12)}`,null,'#ffe5c6',2)
  g.restore()
  g.save();g.globalAlpha=early
  draw('M-6 -46 Q17 -34 52 18',null,'#f9cea2',7)
  g.restore()
  const rim=`M${f(-53,-56,-52)} ${f(44,48,44)} C${f(-10,-34,-17)} ${f(28,47,28)} ${f(34,20,17)} ${f(27,6,-22)} ${f(62,63,62)} ${f(13,5,-5)}`
  draw(rim,null,'#f9c992',8.75)
  draw(rim,null,'#ffe1bf',2.25)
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
  g.save();g.globalAlpha=.12+.88*smooth((Math.abs(ysign)-.07)/.4)
  draw(`M-30 ${r0*.63} C${l*.32} ${r0*.78} ${l*.55} ${r1*.85} ${l} ${r1*.53} Q${l+14} ${r1*.34} ${l+18} -3 L${l+32} 32 H-30Z`,fore?'#d9cde2':'#d2c5df')
  g.restore()
  if(!fore){
   draw(`M-17 -30 L52 -25 Q39 -4 45 14 L26 10 L-13 10Z`,'#cbbdd686')
   draw('M24 -6 Q30 2 48 6 Q31 6 24 -6','#c4b5d1')
  }else{
   g.save();g.globalAlpha=smooth(Math.abs(ysign)*3.8)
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
 cloth(ink,fx+(s-10)*Math.cos(fore),fy+(s-10)*Math.sin(fore),ex,ey,wide+2.6,21.9,true)
 g.save();g.translate(fx,fy);g.rotate(fore)
 const b=draw(`M-2 -19 C11 -24 21 -21 27 -19 Q${s*.72} ${-wide+1} ${s+5} ${-wide} Q${s+10} 0 ${s+5} ${wide} C${s*.61} ${wide} 27 20 11 18 Q-6 16 -10 3Z`,grad(7,-18,16,17,'#595064','#4d4459','#453b53'),inkGlove,1.05)
 within(b,()=>{
  draw('M21 -22 C32 -14 34 -4 32 6 C40 -6 30 -17 21 -22 M24 18 Q39 10 38 -12 Q42 10 24 18Z','#392e493f')
  draw('M10 11 Q20 14 28 9 Q23 18 10 15Z','#37304963')
 })
 g.save();g.globalAlpha=.49*early
 within(b,()=>{
  draw('M15 -18 C28 -16 27 -12 32 -9 Q38 -4 44 -2 Q34 -3 28 -7 Q38 3 53 2 Q43 8 31 4 C47 12 55 10 63 8 Q53 18 29 11 Q9 8 10 1Z','#625869')
  draw('M26 -9 Q40 1 47 0 M38 4 Q45 6 51 4 M35 8 Q54 16 60 9',null,'#403546',1.1)
 })
 g.restore()
 g.translate(s,0)
 const thickness=wide+2.6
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
 draw('M-5 -18 Q11 -10 14 -17 Q16 -12 24 -13 Q19 -8 19 0 Q20 10 24 12 Q12 11 11 17 Q3 16 -5 19 Q4 13 9 10 L17 8 Q13 2 9 4 Q5 7 11 7 Q7 13 4 8 Q1 4 6 0 Q1 -4 4 -8 Q8 -12 11 -7 Q6 -7 9 -4 Q13 -1 16 -5 Q14 -13 7 -10Z','#fac794')
 star(5,0,6,5,.2)
 g.restore();g.globalAlpha=1-.82*early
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
 const r=p.roll,t=p.turn
 const s=Math.sin(t),c=Math.cos(t)
 const xx=27*c,yy=27*s
 
 draw(`M-24 -5 Q-18 -18 -4 -18 Q21 -17 23 -8 Q26 0 ${xx+18*s} ${yy-18*c} Q${xx+5*s} ${yy+6} ${xx-18*s} ${yy+18*c} C-15 21 -25 17 -24 -5Z`,grad(-14,-14,5,20,'#5a5065','#50465e','#494058'),'#3d334a',.94)
 const pink=grad(0,-21,6,6,'#ffdfd2','#ffd7cb','#f4beb2')
 draw('M-26 -2 Q-29 -16 -19 -17 Q-9 -16 -8 -7 L-21 0Z','#f5c5b4','#b58184',.8)
 for(let j=3;j>=0;j--){
  const x=-24+j*11.7,top=[-16,-19.6,-18,-16][j]-2*r
  const end=[10,8,6,4][j]*(1-r)+(1-smooth(p.n/14))*(1+j*.95)+r*[-11,-13,-12,-10][j]
  const edge=x+12.7-j*.35
  const lean=5.3*(1-r)+1.4-2*(1-smooth(p.n/14))
  const shape=`M${x} ${end-5} Q${x+.5} ${top+5} ${x+lean} ${top+1} Q${x+lean+6} ${top-3} ${edge+lean*.35} ${top+4} Q${edge-1} ${top+9} ${edge} ${end-5} Q${edge-2} ${end+1} ${x+5} ${end} Q${x} ${end-.2} ${x} ${end-5}Z`
  const finger=draw(shape,pink,'#9e666d',1)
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
 cloth(ink,p.sx,p.sy,p.ex,p.ey,24,22,false)
 pauldron(ink,p)
 forearm(ink,p)
 sword(ink,p)
 fist(ink,p)
 pendant(ink,p)
}
