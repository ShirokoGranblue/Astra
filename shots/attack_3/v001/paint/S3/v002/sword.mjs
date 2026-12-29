// S3 follow-through. All marks are authored in 2048 x 1536 master units.
// Reuse the neighboring S2 / S4 construction and inks, with a continuous
// knuckles-out grip. No source frame is transformed or composited here.
import {smooth, clamp} from '../../S1/v007/ink.mjs'
const rad=a=>a*Math.PI/180, mix=(a,b,t)=>a+(b-a)*t
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const rel=([x,y],[u,v],d=1)=>[x+u*d,y+v*d]
const direction=a=>[Math.cos(rad(a)),Math.sin(rad(a))]
const norm=([x,y])=>[x/Math.hypot(x,y),y/Math.hypot(x,y)]
const tangent=([x,y],[u,v])=>norm([u-x,v-y])
const right=([x,y])=>[y,-x]
const shade='#d0c5da', gold='#facfa4'
const fmt=v=>v.map(q=>+q.toFixed(3))

function controls(p){
 const {n,shoulder,elbow,angle,guard,drop}=p,t=clamp(p.turn)
 // The tracked angle runs from the raised blue stone to the tip. As the
 // near edge rolls over, the stone projects below the blade centreline.
 const roll=32+18*t, z=7.86*t, length=548+.6*t
 const axis=angle-Math.asin(z/length)*180/Math.PI
 const d=direction(-axis),v=[-d[1],d[0]],gx=mix(77,66.35,t)
 const px=-mix(64,62.1,t),py=6.6*t
 const heel=rel(guard,v,-z),tip=rel(guard,direction(-angle),length)
 const fist=rel(heel,d,-gx),pommel=rel(rel(fist,d,px),v,py)
 const wrist=lerp(rel(fist,tangent(fist,elbow),47),rel(rel(fist,d,-9.7),v,-31.2),t)
 const chain=rel(pommel,[mix(1.01916,5.3,t),mix(12,9.5,t)])
 const tether=direction(90-drop)
 const star=rel(chain,tether,32-2.6*t),crystal=rel(chain,tether,57)
 return {n,t,roll,z,length,angle,axis,shoulder,elbow,wrist,fist,guard,heel,tip,pommel,chain,star,crystal,drop,gx,px,py}
}
// The plate pivots with the arm, exposing the dark underside and a second
// narrow ridge as the shoulder turns in profile.
function pauldron({draw,grad,within,star,g},q,rear=false){
 const {shoulder:[x,y],t}=q
 const f=(a,b)=>mix(a,b,t),arch=4*t*(1-t)
 // The entering plate shares the tilt and depth of S2 0071.
 const yaw=.49*(1-smooth(t*1.48))
 g.save();g.translate(x,y);g.rotate(-.125*yaw)
 g.scale(1+.055*yaw,1+.11*yaw);g.translate(-x,-y)
 const L=[x+f(-53,-62)-6*arch,y+f(51,16)+7*arch]
 const R=[x+f(58,37)+8*arch,y+f(8,33)-9*arch]
 const T=[x+f(-12,3),y+f(-44,-64)-5*arch]
 const tl=rel(T,[f(-21,-33),f(6,0)]),bl=rel(L,[f(5,17),f(-69,-44)])
 const tr=rel(T,[f(28,27),f(-10,0)]),br=rel(R,[f(-20,7),f(-35,-37)])
 const b1=rel(R,[f(-31,-24),f(-1,1)-8*arch]),b2=rel(L,[f(21,27),f(-4,0)+6*arch])
 const lower='C'+b1+' '+b2+' '+L
 if(rear){
  const base=rel(lerp(L,R,.52),[0,37])
  g.save();g.globalAlpha=smooth((t-.24)/.56)
  draw('M'+L+' Q'+base+' '+R+' Q'+rel(lerp(L,R,.5),[0,-20])+' '+L+'Z','#736886','#e8b184',1.5)
  g.restore();g.restore()
  return
 }
 const lid=draw('M'+L+' C'+bl+' '+tl+' '+T+' C'+tr+' '+br+' '+R+' '+lower+'Z',
  grad(x-42,y-38,x+27,y+12,'#f6eef4','#efe5ef','#ebdfeb'),'#b69eb1',1.05)
 within(lid,()=>{
  draw('M'+T+' Q'+rel(T,[f(25,22),f(-1,14)])+' '+rel(R,[-15,4])+' L'+rel(R,[10,7])+' L'+rel(T,[64,-8])+'Z','#d6c9dd75')
  const rim='M'+T+' C'+tr+' '+br+' '+R+' '+lower
  draw(rim,null,'#e9b784',f(9,12))
  draw(rim,null,'#ffdbab',f(8,10))
  draw('M'+L+' C'+bl+' '+tl+' '+T,null,'#ffdcc1',4.7*t+.1)
  draw(rim,null,'#f4c58c',f(4,5.3))
  draw(rim,null,'#ffeed7',1.2)
 })
 if(arch>.001){
  const a=rel(L,[-15*arch,-4]),b=rel(T,[-7*arch,1])
  draw('M'+a+' C'+rel(bl,[-8*arch,9])+' '+rel(tl,[-9*arch,0])+' '+b+' L'+T+' C'+tl+' '+bl+' '+L+'Z','#8a7898','#ffd1a2',1.8)
 }
 const c=[x+f(.6,2),y+f(-3,-13)],th=f(.12,.01),sk=f(.9,1)
 const ray=(i,r)=>rel(c,direction(i*22.5+th*180/Math.PI),r)
 const points=Array.from({length:16},(_,i)=>ray(i,(i%2?5.5+3.1*t:i%4?15+3*t:22)*sk))
 g.save();g.globalAlpha=t
 draw('M'+points.join(' L')+'Z','#ffdaaa','#fdf0dd',.82)
 for(let i=0;i<16;i+=2)draw('M'+c+' L'+points[i]+' L'+points[i+1]+'Z','#f7c086')
 g.restore()
 star(...c,f(20.5,10),f(18,9),th)
 g.restore()
}
function sleeve(ink,q){
 const {draw,grad,within,g}=ink
 const {wrist:w,elbow:e,shoulder:s,t}=q
 const a=tangent(s,e),b=tangent(e,w),j=norm(rel(a,b)),A=right(a),B=right(b),J=right(j)
 const h=Math.hypot(w[0]-e[0],w[1]-e[1])
 // Flex is controlled by the visible joint angle, not frame number. The
 // inner edge pinches while the outer edge describes a rounded elbow.
 const bend=Math.atan2(a[1]*b[0]-a[0]*b[1],a[0]*b[0]+a[1]*b[1])
 const flex=smooth((bend-rad(5))/rad(43))
 const w0=mix(24,25.8,t),w1=mix(22,20.35,t),w2=mix(20.3,18,t)
 const upper=(u,v)=>rel(rel(e,A,u),a,v)
 const lower=(u,v)=>rel(rel(e,B,u),b,v)
 const hinge=(u,v)=>rel(rel(e,J,u),j,v)
 const cuff=(u,v)=>rel(rel(w,B,u),b,-v)
 const root=(u,v)=>rel(rel(s,A,u),a,v)
 const part=(cmd,...p)=>cmd+p.join(' ')
 // Keep the broadest portions at the deltoid and below the elbow.
 const outside=[
  root(-w0,0),root(-w0-.7,48),upper(-w1,-50),upper(-w1,-21),
  upper(-w1, -9),hinge(-w1-.85*flex,-8),hinge(-w1-.85*flex,0),
  hinge(-w1-.85*flex,8),lower(-w1-1.1,15),lower(-w1-1,27),
  lower(-w1-.9,43),cuff(-w2-.7,19),cuff(-w2,-1)]
 const inside=[
  root(w0,0),root(w0-.6,45),upper(w1-2,-54),upper(w1-1,-24),
  upper(w1-.8,-13),hinge(w1+.65*flex,-6),hinge(w1-.35*flex,0),
  hinge(w1-.2*flex,5),lower(w1-.3,14),lower(w1+.9,25),
  lower(w1+1.5,37),cuff(w2+1,18),cuff(w2,-1)]
 function rail(points){
  return Array.from({length:4},(_,k)=>part(' C',...points.slice(3*k+1,3*k+4))).join('')
 }
 pauldron(ink,q,true)
 const panel=draw('M'+outside[0]+rail(outside)+' Q'+cuff(0,1.4)+' '+inside.at(-1)+rail(inside.reverse())+'Z',
  grad(...s,...w,'#e3d8e7','#efe5ee','#f2e7ec'),'#9c8da9',1.12)
 within(panel,()=>{
  g.save();g.globalAlpha=1-t
  draw(part('M',root(-55,-12),root(55,-12),hinge(58,0),cuff(54,-12),cuff(-54,-12),hinge(-58,0))+'Z',
   grad(...upper(23,-20),...upper(-21,-20),'#f5ecf4','#f1e8f0','#ede1ee'))
  g.restore()
  // Separate shadows on both bones meet under the elbow. Return along
  // the outside of the arm so no diagonal edge crosses the forearm.
  const under='M'+root(-16-6*t,-8)+part(' C',root(-15-7*t,46),upper(-16-4*t,-46),upper(-13-3*t,-19))+
   part(' C',upper(-12-3*t,-4),hinge(-12-t,5),lower(-13,17))+
   part(' C',lower(-14,29),cuff(-15,32),cuff(-15,-8))+
   part(' L',cuff(-42,-9),lower(-46,30),hinge(-51,0),upper(-47,-36),root(-50,-10))+'Z'
  draw(under,grad(...s,...w,'#cec2dc','#d2c6dd','#dacde3'))
  g.save();g.globalAlpha=.16+.84*t
  draw('M'+root(23,-4)+part(' C',root(22,41),upper(18,-58),hinge(17,0))+
   part(' Q',lower(20,30),cuff(16,-6))+part(' L',cuff(40,-12),hinge(48,0),root(40,-12))+'Z','#e3d6e7')
  g.restore()
  draw('M'+root(-50,1)+part(' L',root(50,0),root(45,39))+
   part(' Q',root(0,29),root(-28,48))+'Z','#c3b4cfa8')
  draw('M'+root(-15,22)+part(' Q',root(-12,40),root(3,46))+
   part(' Q',root(-16,42),root(-15,22))+'Z','#c2b4d189')
  // A soft rolled edge faces us in K07. Its shadow foreshortens into
  // the crease as the forearm moves in front of the upper sleeve.
  g.save()
  g.translate(...e);g.rotate(Math.atan2(b[1],b[0]))
  g.globalAlpha=(1-t)*(.96-.9*flex)
  draw('M-22 13 C-23 -8 -11 -22 3 -22 Q-17 -21 -14 -4 Q-12 11 13 15 L-6 22 L-28 22Z','#d6c9e0')
  draw('M-20 10 C-23 -6 -14 -21 1 -22',null,'#ab9cb999',.95)
  draw('M-3 -2 C11 -18 22 -20 37 -20 Q11 -17 -3 -2Z M16 -9 Q18 -14 30 -16 Q22 -13 16 -9Z','#c8b9d3')
  g.restore()
  g.save();g.translate(...e);g.rotate(Math.atan2(j[1],j[0]))
  // Positive local Y points at the stretched side. Two short converging
  // folds retain the inside crease without a dark ring around the arm.
  g.globalAlpha=flex*(1-.62*t)
  draw('M-30 -17 C-15 -17 -11 -16 -6 -14 Q-12 -12 -18 -11 Q-8 -12 -5 -4 C-8 -14 0 -17 1 -21 Q-8 -16 -30 -17Z','#c6b7d4')
  draw('M-14 -10 Q-5 -10 -5 -3 Q-9 -7 -14 -10Z','#fff7fc')
  draw('M-1 -18 Q3 -10 16 -8 Q6 -10 3 -18Z','#fff6f8')
  draw('M-8 11 Q3 14 9 12 Q5 15 -8 11Z','#f2e8f2')
  draw('M-16 -11 Q-6 -13 -.5 -19',null,'#ad9bb988',.82)
  g.globalAlpha=Math.max(flex,t)
  draw('M-9 11 Q-8 -10 8 -12 Q1 -12 -9 11Z','#c7b9d2')
  draw('M-1 -12 Q1 -12 13 -20 L6 -19Z','#c4b9d2ca')
  g.restore()
  g.save()
  g.translate(...w);g.rotate(Math.atan2(b[1],b[0])-Math.PI/2)
  // Keep the gold edge fixed on the cuff, even as the wrist shortens.
  g.translate(0,-.5)
  g.scale(1-.02*(1-t),Math.min(1,h/92))
  // The cuff ornament is one gold leaf. Its outline and the two inlaid
  // scrolls turn around the forearm with different visible widths.
  const reveal=smooth((t-.015)/.84)
  const v=(x,y,u,h)=>[mix(x,u,reveal),mix(y,h,reveal)]
  const leaf=part('M',v(-15,-15,-18,-12))+part(' C',v(-5,-28,-20,-24),v(-18,-42,-19,-42),v(-13,-52,-16,-56))+
   part(' Q',v(-10,-69,-12,-69),v(0,-79,0,-84))+part(' Q',v(11,-64,8,-75),v(13,-53,14,-58))+
   part(' C',v(19,-42,20,-44),v(5,-24,19,-29),v(15,-15,18,-12))
  draw(leaf,null,gold,4.1)
  const scroll=part('M',v(-11,-22,-17,-46))+
   part(' C',v(-4,-32,-17,-56),v(-9,-51,-9,-57),v(2,-50,0,-56))+
   part(' C',v(8,-49,11,-59),v(6,-40,15,-50),v(2,-43,13,-44))
  draw(scroll,null,gold,3.9)
  draw(part('M',v(-9,-30,-9,-36))+part(' Q',v(-3,-33,-5,-40),v(-5,-48,-5,-55))+
   part(' Q',v(-5,-45,-1,-43),v(-9,-30,-9,-36))+'Z',gold)
  g.save()
  g.translate(0,-68);g.scale(1,1-.48*reveal);g.translate(0,68)
  draw('M0 -74 L-4 -58 L0 -61 L4 -58Z','#fbd3a5')
  g.restore()
  draw(part('M',v(-15,-20,-17,-24))+
   part(' C',v(-11,-30,-10,-28),v(-4,-34,-8,-34),v(2,-34,-10,-40))+
   part(' C',v(9,-35,-5,-38),v(14,-47,-6,-29),v(9,-60,-1,-29))+
   part(' Q',v(13,-48,7,-27),v(8,-38,13,-36)),null,gold,2.8)
  draw(part('M',v(-3,-32,1,-55))+
   part(' C',v(2,-31,-3,-46),v(6,-27,3,-49),v(6,-25,7,-44))+
   part(' C',v(2,-24,1,-48),v(0,-22,-5,-41),v(-2,-17,-3,-35))+
   part(' C',v(-1,-22,-2,-30),v(7,-25,8,-31),v(12,-25,10,-38)),null,gold,2.4)
  g.save();g.translate(0,-23)
  g.scale(1-.74*reveal,1-.79*reveal)
  ink.star(0,0,5,4,.12)
  g.restore()
  // The two diamonds belong to one ribbon. The far one disappears
  // around the side of the arm as the near one reaches the centre.
  draw('M-25 -20 Q-2 -28 25 -20 L25 2 L-25 2Z','#ccbcd848')
  draw('M-26 -17 Q-8 -25 24 -17 L24 2 L-26 2Z',grad(-22,0,22,0,'#b6a7c9','#cfc2dc','#baadcf'),'#ada1bd',1.1)
  g.save();g.globalAlpha=1-t
  draw('M-26 -17 Q-8 -25 24 -17 L24 2 L-26 2Z','#a698c5')
  g.restore()
  draw('M-22 -16 Q-1 -24 22 -16 M-21 -1 Q1 -9 22 -1',null,'#f8cf9b',4.4)
  draw('M-22 -16 Q-1 -24 22 -16',null,'#ffe4c5',1.14)
  g.save();g.globalAlpha=t
  draw('M-21 -10 Q1 -18 22 -10',null,'#f5c999',1.8)
  g.restore()
  for(const sign of [-1,1]){
   const x=sign<0?-9-17*t:9-9*t
   g.save();g.translate(x,-14+.008*x*x)
   g.rotate(.016*x);g.scale(1-.22*(x/20)**2,1)
   draw('M-4 0 L0 -4 L4 0 L0 4Z','#ffde9d','#dfa575',.9+.58*t)
   draw('M-3.1 0 L0 -3 L2.8 0 L0 .4Z','#fff1cb')
   g.restore()
  }
  draw('M-21 2 Q1 -6 22 2',null,'#ffe8c6',4)
  draw('M-22 -1 Q-8 -5 -1 -4 Q-12 -6 -22 -4Z','#ffd399')
  g.restore()
 })
 pauldron(ink,q)
}
// The outline uses the broad face from S2 at entry. Near the low pose the
// lower bevel and the blade flares emerge alongside the rotating guard.
function steel({g,draw,grad,within,star},q){
 const {t}=q
 g.save();g.translate(q.gx,0)
 const f=(a,b)=>mix(a,b,t),tip=Math.sqrt(q.length**2-q.z**2)
 const top=f(10.65,10.9),wing=f(10.1,18),a=f(11.2,10.2),b=f(6.9,8.5)
 const path='M0 -9 L19 -'+f(9,13)+' L28 -'+wing+' Q41 -'+top+' 76 -'+top+
  ' C232 -'+a+' '+f(471,425)+' -'+b+' '+tip+' 0 C'+f(471,398)+' '+b+' 199 '+a+' 58 '+top+
  ' Q37 '+top+' 31 '+(wing+t)+' L18 '+f(9,12)+' L0 9Z'
 const blade=draw(path,grad(0,0,tip,0,'#bbb0d2','#cbc0dd','#d1c9e5'),'#8c7da4',.94)
 within(blade,()=>{
  // The two-toned ridge follows the same material without a brightness pop.
  draw('M0 -1.6 Q179 -1 548 0 L286 29 L0 30Z','#e9e2f5')
  g.save();g.globalAlpha=1-t
  draw('M0 1.6 L548 0 L400 20 L0 25Z','#c8bcdf')
  draw('M548 0 Q511 6 464 5.7 L184 8.55 L41 9.4 L27 11 L402 13Z','#ada0c9')
  draw('M548 0 Q511 -6 464 -5.7 L184 -8.55 L41 -9.4 L27 -11 L402 -13Z','#fff9fe')
  g.restore()
  draw('M25 -15 Q133 -9.8 332 -8.8 Q145 -13 74 -7.1 L26 -9Z','#9c8fb942')
  draw('M19 0 L35 -13 Q46 -7 66 -7 L134 -6.1 L156 0 L134 6.1 L63 7 Q42 7 34 13Z','#f5e9eb','#ebc19d',1.4)
  draw('M31 0 L41 -6 L54 0 L41 6Z M51 0 L57 -3.5 L63 0 L57 3.5Z','#e8bb93')
  draw('M37 -9 Q46 4 68 2 Q77 1 78 -2 C86 -7 89 7 94 3 Q99 2 101 0 C105 -9 112 4 118 0 L122 -2 M32 8 Q48 2 52 -4 Q59 4 74 -2 M90 -4 Q101 2 110 1 M124 0 L134 -3 L144 0 L134 3Z',null,'#f1c79f',2)
  draw('M34 0 L41 -2 L45 0 L41 2Z M131 0 L135 -2 L139 0 L135 2Z','#fff4d7')
  g.save();g.globalAlpha=1-t
  star(46,0,7.4,11);star(86,0,4.6,5.6)
  g.restore()
  draw('M0 9 Q338 6 546 -.1 L402 15 L0 23Z','#c8bedd77')
  draw('M51 12 Q211 14 411 4',null,'#fdf6ff',.76)
 })
 g.restore()
}
function guard({g,draw,grad,within},q){
 const t=q.t
 g.save()
 g.translate(q.gx,0)
 // Two crescent quillons rotate behind the raised stone. The near
 // crescent masks part of the farther recess in the steep view.
 for(const side of [-1,1]){

  const m=side===-1?mix(.525,.66,t):mix(.525,.39,t)
  const sideView=mix(.56,side===-1?.19:.47,t)
  g.save();g.translate(side===-1?-1.7*t:1.8*t,side*.15);g.scale(1-sideView*.42,side*m)
  // Width and undercut of each gilded horn have independent projected arcs.
  const v=(u,w,x,y)=>[mix(u/.765,x,t),mix(w/.525,y,t)]
  const outer='M'+v(-20,8,-20,-2)+' C'+v(-8,11,-4,25)+' '+v(-6,31,-5,67)+' '+v(-22,27,-29,52)+
   ' C'+v(-12,40,-15,71)+' '+v(11,39,13,73)+' '+v(20,27,29,58)+
   ' C'+v(-1,21,10,59)+' '+v(6,7,10,19)+' '+v(25,6,40,0)+' L0 -8Z'
  const brass=grad(-30,39,24,26,'#ffdea0','#f4bd82','#ffdeb1')
  const base=draw(outer,brass,'#a77b86',1.28)
  within(base,()=>{
   const back='M'+v(-19,8,-17,4)+' C'+v(-7,13,-1,31)+' '+v(-6,27,-7,47)+' '+v(-17,29,-20,54)+
    ' C'+v(-8,36,-15,68)+' '+v(8,37,11,69)+' '+v(16,29,24,60)+
    ' C'+v(4,23,-5,55)+' '+v(4,14,1,25)+' '+v(22,7,22,7)+' L9 6Z'
   draw(back,grad(-17,10,3,64,'#b4a1cb','#dfd3e8','#fff4ec'),'#ffd8a7',1.5)
   const edge='M'+v(16,28,17,57)+' C'+v(1,25,-1,51)+' '+v(2,13,-1,24)+' '+v(19,7,34,2)
   const inside='M'+v(-17,8,-18,8)+' Q'+v(-5,15,-2,24)+' '+v(-11,24,-11,43)
   g.save();g.globalAlpha=t+(1-t)*(side===1?1:.16)
   draw(edge+' C'+v(3,14,7,26)+' '+v(12,24,8,42)+' '+v(16,28,21,57)+'Z','#574a83')
   draw('M'+v(17,28,19,56)+' C'+v(-1,25,-3,51)+' '+v(1,15,-3,24)+' '+v(17,9,34,2)+
    ' C'+v(-4,13,-6,16)+' '+v(-1,27,-5,56)+' '+v(17,28,19,56)+'Z','#766ba1')
   draw('M30 53 C16 55 10 32 31 14 L39 0 Q0 29 30 62Z','#ccbdda')
   g.restore()
   draw(edge+' '+inside,null,'#e7b382',1.85)
   draw('M'+v(-19,28,-25,54)+' Q'+v(-3,38,-9,70)+' '+v(17,28,22,59),null,'#ffedc7',2.25)
   g.save();g.globalAlpha=1-t
   draw(outer,null,'#b88367',2.9)
   draw('M-24 53 Q-1 72 17 55 M-23 52 C-11 57 -8 25 -22 17',null,'#ffc670',2.35)
   draw('M-20 53 Q-2 68 17 55',null,'#fff4cf',1.54)
   g.restore()
  })
  g.restore()
 }
 // The narrow view exposes the rear mounting plate between stone and heel.
 draw('M-18 -9 L5 -13 L25 -4 L25 8 L0 13 L-18 10Z','#f4c48f','#dfaf8c',1)
 draw('M-15 -8 L-6 -5 L-10 8 L-15 9Z M-14 -4 L-9 -11 L-4 -6 L-8 -2Z','#ffefce')
 const z=q.z,r=mix(9.8,7,t)
 // Gem bevels and inner diamonds are tied to the same guard axis.
 g.save();g.translate(0,z);g.transform(mix(1.13,.91,t),mix(-.055,-.138,t),0,r/14,0,0)
 draw('M-28 0 L-9 -13 L0 -21 L9 -13 L31 0 L9 12 L0 21 L-9 13Z','#f6c692','#cf9b7f',1)
 g.save();g.globalAlpha=1-t
 draw('M-28 0 L-9 -13 L0 -21 L9 -13 L31 0 L9 12 L0 21 L-9 13Z',grad(-25,8,24,-7,'#c99366','#ffc05b','#fff1b8','#efae57','#b8835b'),'#ca855b',1.21)
 g.restore()
 g.save();g.globalAlpha=.3+.7*t
 draw('M-24 0 L0 -18 L26 0 L0 17Z','#ffe2ac')
 g.restore()
 draw('M-15 0 L0 -10 L15 0 L0 10Z','#366be5','#b88786',.7)
 draw('M-13 -.3 L0 -9 L2 0 L0 9Z','#4589f1')
 draw('M-13 0 L1 -1 L-.7 8Z','#52aeff')
 draw('M0 -9 L14 -.2 L2 1Z','#2a59d2')
 draw('M1 .5 L13 .4 L0 9Z','#3779ee')
 draw('M-12 -.3 L0 -8 L-3 -4Z','#91e8ff')
 draw('M-26 0 L-19 -3 L-19 3Z M0 12 L2 16 L0 18 L-2 16Z','#fff2d9')
 g.save();g.globalAlpha=1-t
 draw('M-8 .2 L-2 -.65 L0 -6 L.2 -.4 L7 .1 L0 .72 L-1.2 3.9 L-1.6 .8Z','#c4f5ff')
 g.restore();g.restore();g.restore()
}
function haft({g,draw,grad,within,star},q){
 const a=q.px,b=q.gx
 g.save();g.translate(0,q.py*.48)
 g.transform(1,-q.py*.48/(b-a),0,1,0,q.py*.48*a/(b-a))
 const plate=draw('M'+a+' -9.8 L'+(b-16)+' -9 L'+(b-16)+' 9 L'+a+' 9.8Z',
  grad(0,-10,0,10,'#65568e','#4b4179','#52477c','#39305c'),'#85749c',.95)
 within(plate,()=>{
  for(let i=-1;i<14;i++){
   const x=a+14.5*i
   draw('M'+x+' -11 l17 22 M'+x+' 11 l17 -22',null,'#ddb78e',.97)
  }
  draw('M'+a+' -9 L'+b+' -9 M'+a+' 9 L'+b+' 9',null,'#b196b28f',2.4)
 })
 g.restore();g.save();g.translate(0,q.py)
 draw('M'+(a+8)+' -10 L'+(a+19)+' -10 Q'+(a+17)+' 0 '+(a+19)+' 10 L'+(a+8)+' 10Z',grad(a,-10,a,10,'#f5bf88','#ffe0ab','#e1af82'),'#ac8a94',.9)
 draw('M'+(a+16)+' -8 Q'+(a+14)+' 0 '+(a+16)+' 8',null,'#ffebcb',2)
 const cap=draw('M'+(a-16)+' -1 l12 -13 l16 4 l1 18 l-13 6 l-14 -8Z','#e8dff0','#a099b5',1.1)
 within(cap,()=>{
  draw('M'+(a-16)+' -1 l12 -13 l4 12 l-4 14Z','#f6eef5')
  draw('M'+(a-15)+' 0 l15 -1 l-4 13Z M'+(a+2)+' -2 l8 3 l-6 10Z','#cfc3dc')
 })
 const rays=Array.from({length:16},(_,i)=>rel([a,0],direction(22.5*i+6),i%2?4.5:i%4?8.9:10.5))
 draw('M'+rays.join(' L')+'Z','#ffda9f','#dab089',.63)
 star(a,0,9.7,10,.12)
 g.restore()
}
function charm({draw,g,grad},q){
 draw('M'+q.pommel+' L'+q.chain,null,'#aaa1b8',2.25)
 g.save();g.translate(...q.chain);g.rotate(rad(-q.drop))
 const extra=3.4-2.6*q.t
 for(let k=0;k<9;k++){
  const y=k*4.15-.5,r=k%2?1.95:1.12
  if(y>22.4+extra)break
  draw('M0 '+(y-3)+' c'+(r*1.6)+' 0 '+(r*1.6)+' 6 0 6 c'+(-r*1.6)+' 0 '+(-r*1.6)+' -6 0 -6Z',null,'#857b98',2.12)
  draw('M0 '+(y-3)+' c'+(-r*1.6)+' 0 '+(-r*1.6)+' 6 0 6',null,'#ebe3f5',1)
 }
 draw('M0 0 L0 '+(24+extra),null,'#c1b9d6',1.48)
 g.translate(0,extra)
 draw('M0 32 L0 41',null,'#9188b0',3.25)
 draw('M0 34 L0 41',null,'#dbd2ed',1.1)
 g.save();g.globalAlpha=1-q.t
 draw('M0 18 L2 25 L7 21 L4 27 L11 29 L4 31 L7 37 L2 33 L0 40 L-2 33 L-7 37 L-4 31 L-11 29 L-4 27 L-7 21 L-2 25Z','#478df0','#36366e',.94)
 g.restore()
 draw('M0 20 L3 26 L9 26 L4.1 30 L6 37 L0 33 L-6 37 L-4.1 30 L-9 26 L-3 26Z','#609ff0','#4065a4',.76)
 draw('M0 20 L0 29 L-9 26 L-3 26Z M4 30 L6 37 L0 29 L9 26Z','#9fd7ff')
 draw('M0 29 L0 33 L-6 37 L-4 30Z','#2970df')
 g.translate(0,2-extra)
 draw('M0 39 L8.8 55 L0 75 L-8.6 55Z',grad(-8,59,6,59,'#5ba2f6','#9bdfff','#3782ef'),'#4768ae',.97)
 draw('M-8 55 L0 40 L0 55Z','#9ddaff')
 draw('M-8 55 L0 55 L0 74Z','#468ff5')
 draw('M0 55 L8 55 L0 74Z','#2464db')
 draw('M-8 55 L-1 51 L1 55Z','#dcfaff')
 g.restore()
}
// Back of the hand facing the camera throughout. The index remains nearest
// the guard. The thumb is behind the grip and hidden by the curled fingers.
function glove({g,draw,grad,within},q){
 const {wrist,fist,t}=q
 const seam='#40384f',l=Math.hypot(wrist[0]-fist[0],wrist[1]-fist[1]),r=mix(18.6,16,t)
 g.save();g.translate(...fist);g.rotate(Math.atan2(wrist[1]-fist[1],wrist[0]-fist[0]))
 const palm=draw('M'+(l+1)+' -'+r+' Q'+(l-5)+' -15 12 -20 C-5 -25 -21 -19 -22 0 C-22 17 -1 23 16 20 L'+(l+1)+' '+r+' Q'+(l+7)+' 0 '+(l+1)+' -'+r+'Z',
 grad(4,-20,13,18,'#51485d','#5e5569','#4b4256'),seam,.82)
 within(palm,()=>{
  draw('M'+(l-5)+' -19 Q'+(l-1)+' 0 '+(l-4)+' 19 L'+(l+1)+' 19 Q'+(l+7)+' 0 '+(l+1)+' -19Z','#41374d69')
  draw('M18 -25 C29 -14 30 -9 30 3 C34 -8 30 -19 18 -25Z','#3b314c53')
 })
 g.restore()
}
function fingers({g,draw,grad,within},q){
 const {t}=q
 const f=(a,b)=>mix(a,b,t),heel=f(-23,-25),side=f(24,32)
 const seam='#40384f',skin=grad(0,15,0,25,'#edb7ae','#ffdfd2','#ffe7d9')
 const knuckles=grad(0,-25,4,22,'#5b5267','#51475e','#4b4259')
 g.save()
 const base=draw('M'+heel+' -17 Q-16 -25 -7 -25 Q7 -24 '+(side-7)+' -15 Q'+(side+3)+' -9 '+side+' 7 Q'+(side-1)+' 19 '+(side-11)+' 19 L'+f(-19,-10)+' 19 Q-16 4 -23 0 Q-28 -4 '+heel+' -17Z',
  knuckles,seam,.8)
 within(base,()=>{
  draw('M-19 -21 Q-2 -28 14 -12 Q-8 -25 -19 -21 M-8 -10 Q-2 -16 7 -12 Q0 -14 -8 -10Z','#70647a5e')
 })
 // Four individually cut glove openings, each following its knuckle arc.
 const span=Array.from({length:4},(_,i)=>({
  x:f(-23.5,-13)+i*f(11.6,11.2),
  lo:f([16,18,19.6,16][i],[18.9,20,19.4,17.6][i])
 }))
 for(let i=3;i>=0;i--){
  const {x,lo}=span[i]
  const exposed=f([5.9,6,6.5,5.7][i],[3.6,4.2,4,3.5][i])
  const finger=draw('M'+x+' '+(lo-3)+' Q'+(x+.15)+' '+(lo+exposed+.4)+' '+(x+5.2)+' '+(lo+exposed)+' Q'+(x+11)+' '+(lo+exposed)+' '+(x+11.35)+' '+(lo-1.5)+'Z',skin,'#ae7c85',.84)
  within(finger,()=>{
   draw('M'+x+' '+lo+' l1 6 q6 -3 9 -2 l1 -5Z','#c5777938')
  })
  draw('M'+x+' '+(lo-.4)+' q4 -9 -5 -20 q16 -9 17 3 q2 11 -2 17 q-5 2 -10 0Z',knuckles)
  draw('M'+x+' '+(lo-.4)+' q4 2 10.5 .1',null,'#41394f',.93)
 }
 for(let i=0;i<4;i++){
  const {x,lo}=span[i]
  const curl=i===0?3.5:1.3
  draw('M'+x+' '+(lo-.5)+' q'+curl+' -12 -6 -20 q'+(curl+7)+' 8 6 20Z','#3d344ec7')
  draw('M'+(x+.4)+' '+(lo-1)+' Q'+(x+1.7)+' '+(lo-6)+' '+(x-.85)+' '+(lo-12),null,'#74678269',.86)
 }
 g.restore()
}
export function sword(ink,p,art){
 const q=controls(p),{g}=ink
 g.save()
 sleeve(ink,q)
 glove(ink,q)
 charm(ink,q)
 g.translate(...q.fist);g.rotate(rad(-q.axis))
 steel(ink,q);haft(ink,q);guard(ink,q);fingers(ink,q)
 g.restore()
 const {guard:stone,tip,fist,pommel,crystal,angle,roll,axis,chain,star,wrist}=q
 const record={guard:stone,tip,fist,pommel,crystal,angle,roll,axis,chain,star,wrist}
 return Object.fromEntries(Object.entries(record).map(([k,v])=>[k,Array.isArray(v)?fmt(v):+v.toFixed(6)]))
}
