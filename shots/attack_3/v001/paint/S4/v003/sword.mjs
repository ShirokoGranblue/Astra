// S4 right arm. All coordinates are in the 2048 master. In sword space +x
// runs through the index finger towards the point. Angles are clockwise.
import {curve} from './pose.mjs'
const rad=a=>a*Math.PI/180, mix=(a,b,t)=>a+(b-a)*t
const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const rel=([x,y],[u,v],d=1)=>[x+u*d,y+v*d]
const direction=a=>[Math.cos(rad(a)),Math.sin(rad(a))]
const norm=([x,y])=>[x/Math.hypot(x,y),y/Math.hypot(x,y)]
const tangent=([x,y],[u,v])=>norm([u-x,v-y])
const right=([x,y])=>[y,-x]
const shade='#d0c5da', gold='#facfa4'
const fmt=v=>v.map(q=>+q.toFixed(3))
function controls({n,fist,elbow,shoulder}){
 // Rotational cadence follows the raw blade. Its steep initial pitch and
 // ground collision are retargeted to the selected S4 layout.
 const angle=curve(n,[[0,-19.66],[5,-18.63],[9,-14.8],[13,-5.6],[18,8.25],[23,12.35],[28,15.7],[32,19.28],[35,25.75],[37,33.12],[39,43.30],[40,49.3],[41,56.35],[42,65.2],[43,75.4],[44,86.9],[45,98.32],[46,108.3],[47,116.54],[48,123.15],[49,128.58],[51,132.12],[54,134.47],[58,135.38],[62,134.87],[67,135.36],[71,135.11]])
 const t=smooth((n-38)/12),turn=smooth((n-38)/13),roll=mix(50,0,turn)
 const d=direction(angle),v=[-d[1],d[0]]
 const geo=(x,y)=>rel(rel(fist,d,x),v,y)
 const u=mix(66.35,52.72,t),L=548.75
 // Fixed-length steel tilts in depth when crossing the shins. A smooth
 // contact envelope keeps its tip above the boots without bending it.
 const low=1329-3*smooth((n-42)/7), h=fist[1]+(u+L)*d[1]-low
 const overshoot=h<-27?0:h>27?h:(h+27)**2/108
 const projection=1-overshoot/Math.max(1,(u+L)*d[1])
 const depth=Math.acos(projection)*180/Math.PI
 const gx=u*projection,px=-mix(62.1,98.4,t)*projection
 const py=mix(6.6,-3.25,t)
 const guard=geo(gx,0),tip=geo(gx+L*projection,0),pommel=geo(px,py)
 const stone=geo(gx,7.86*(1-turn)-.8*turn)
 // The hand flows from a knuckles-out grip to visible curled fingertips.
 // The cuff wraps around the butt on its own arc, behind the rigid grip.
 const [wx,wy]=curve(n,[[0,-9.7,-31.2],[8,-7.7,-32],[18,-5,-33.5],[26,-7.6,-34],[36,-16,-31],[39,-21,-28.4],[41,-27,-22.4],[43,-32,-10.5],[44,-33,-2],[45,-33,6],[47,-30.8,15.9],[49,-29,21.2],[56,-28.1,21.7],[65,-29,21.3],[71,-29,21.2]])
 const wrist=geo(wx,wy)
 // Positive sway trails on screen left. The short tether revolves about
 // a ring on the pommel. It is independent from the arm and hilt.
 const sway=curve(n,[[0,9.1],[3,9.1],[9,4.6],[14,-6],[18,-14],[23,-21],[27,-14],[33,-3],[37,-11],[39,-16],[41,-4],[43,16],[45,30],[47,24],[49,12],[53,-16],[56,-30],[60,-21],[64,-5],[67,2.5],[71,.1]])
 const tether=direction(90+sway)
 const chain=rel(pommel,[mix(5.3,6.3,t),mix(9.5,12.9,t)])
 const drop=29.4+11.35*smooth((n-37)/30)
 const star=rel(chain,tether,drop),charm=rel(chain,tether,drop+27.6)
 return {n,shoulder,elbow,fist,wrist,guard,stone,tip,pommel,chain,star,charm,angle,roll,depth,projection,sway,drop,gx,px,py,wx,wy,turn}
}
function pauldron({draw,grad,within,star},p,rear=false){
 const [x,y]=p.shoulder
 // The folded rear lip and the star change their projected widths as
 // Astra unwinds from a profile to a three-quarter view.
 const [lx,ly,tx,ty,rx,ry,cx,cy,th,sk]=curve(p.n,[
  [0,-62,16,3,-64,37,33,2,-13,.01,1],[18,-66,29,0,-64,48,45,-1,-19,.04,1.01],
  [39,-55,15,8,-68,43,28,-1,-23,.20,1],[49,-42,25,9,-55,36,17,-3,-14,.33,.87],
  [56,-46,30,5,-60,40,3,-2,-11,.28,.89],[71,-49,31,3,-64,42,-6,-3,-15,.25,.9]])
 const L=[x+lx,y+ly],R=[x+rx,y+ry],T=[x+tx,y+ty],u=smooth((p.n-38)/20)
 const tl=rel(T,[-33,0],1-u*.76),bl=rel(L,[17,-44])
 const tr=rel(T,[27,0]),br=rel(R,[7-21*u,-37])
 const b1=rel(R,[-24,1+12*u]),b2=rel(L,[27,-6*u])
 const lower='C'+b1+' '+b2+' '+L
 if(rear){
  const base=rel(lerp(L,R,.52),[0,37-24*u])
  draw('M'+L+' Q'+base+' '+R+' Q'+rel(lerp(L,R,.5),[0,-20])+' '+L+'Z','#736886','#e8b184',1.5)
  return
 }
 const lid=draw('M'+L+' C'+bl+' '+tl+' '+T+' C'+tr+' '+br+' '+R+' '+lower+'Z',
  grad(x-42,y-38,x+27,y+12,'#f6eef4','#efe5ef','#ebdfeb'),'#b69eb1',1.05)
 within(lid,()=>{
  draw('M'+T+' Q'+rel(T,[22,14])+' '+rel(R,[-15,4])+' L'+rel(R,[10,7])+' L'+rel(T,[64,-8])+'Z','#d6c9dd75')
  draw('M'+T+' C'+tr+' '+br+' '+R+' '+lower,null,'#e9b784',12)
  draw('M'+T+' C'+tr+' '+br+' '+R+' '+lower,null,'#ffdbab',10)
  draw('M'+L+' C'+bl+' '+tl+' '+T,null,'#ffdcc1',4.7-4*u)
  draw('M'+T+' C'+tr+' '+br+' '+R+' '+lower,null,'#f4c58c',5.3)
 })
 const c=[x+cx,y+cy]
 const ray=(i,r)=>rel(c,direction(i*22.5+th*180/Math.PI),r)
 const points=Array.from({length:16},(_,i)=>ray(i,(i%2?8.6:i%4?18:22)*sk))
 draw('M'+points.join(' L')+'Z','#ffdaaa','#fdf0dd',.82)
 for(let i=0;i<16;i+=2)draw('M'+c+' L'+points[i]+' L'+points[i+1]+'Z','#f7c086')
 star(...c,10*sk,9*sk,th)
}
function sleeve(ink,q){
 const {draw,grad,within,g}=ink
 const {wrist:w,elbow:e,shoulder:s,n}=q
 const a=tangent(s,e),b=tangent(e,w),j=norm(rel(a,b)),A=right(a),B=right(b),J=right(j)
 const h=Math.hypot(w[0]-e[0],w[1]-e[1])
 const w0=mix(22.8,20,smooth((n-39)/22)),w1=20.35,w2=mix(18,16.6,q.turn)
 const spot=(o,u,v)=>rel(rel(o,B,u),b,v)
 const back=(u,v)=>spot(w,u,-v)
 // Reconstruct two bone contours and tangent cloth folds around their
 // common elbow. Both cuffs finish exactly where the glove begins.
 const side=k=>{
  let d=rel(s,A,k*(w0+3)),l=rel(e,J,k*w1),t=back(k*w2,-1)
  return [d,rel(d,a,49),rel(l,j,-33),l,rel(l,j,32),back(k*(w2+4),h*.42),t]
 }
 const l=side(-1),r=side(1)
 pauldron(ink,q,true)
 const panel=draw('M'+l[0]+' C'+l.slice(1,4).join(' ')+' C'+l.slice(4).join(' ')+' Q'+back(0,1.4)+' '+r[6]+' C'+r.slice(3,6).reverse().join(' ')+' C'+r.slice(0,3).reverse().join(' ')+'Z',
  grad(...s,...w,'#e3d8e7','#efe5ee','#f2e7ec'),'#9789a7',1.25)
 within(panel,()=>{
  draw('M'+rel(s,A,-34)+' Q'+rel(l[3],J,4.6)+' '+back(-12,59)+' Q'+back(-14,20)+' '+back(-17,1)+' L'+back(-51,-5)+'Z',shade)
  draw('M'+r[0]+' Q'+rel(r[3],J,-4)+' '+back(10,32)+' L'+back(20,-7)+' L'+back(84,-10)+'Z','#dfd3e3')
  draw('M'+rel(s,A,-55)+' L'+rel(s,A,55)+' L'+rel(rel(s,a,44),A,48)+' Q'+rel(s,a,20)+' '+rel(rel(s,a,48),A,-35)+'Z','#c6b9d3b0')
  const u=rel(e,J,12)
  draw('M'+rel(rel(u,J,-23),j,-9)+' Q'+rel(u,j,-8)+' '+rel(u,j,8)+' Q'+rel(u,j,1)+' '+rel(rel(u,J,-23),j,-9)+'Z','#c7b9d2bd')
  draw('M'+rel(rel(u,J,-1),j,-1)+' Q'+rel(u,j,1)+' '+rel(rel(u,J,8),j,13)+' L'+rel(rel(u,J,7),j,6)+'Z','#c4b9d2a0')
  g.save()
  g.translate(...w);g.rotate(Math.atan2(b[1],b[0])-Math.PI/2)
  // Gilt filigree rolls out of sight as the forearm supinates.
  g.translate(2.8*q.turn,-.5);g.scale(1-.25*q.turn,Math.min(1,h/111))
  draw('M-18 -12 Q-20 -41 -16 -56 Q-12 -69 0 -84 Q8 -75 14 -58 Q20 -44 18 -12 C10 -21 -10 -21 -18 -12Z',null,gold,3.9)
  draw('M-17 -46 Q-19 -55 -6 -57 Q6 -59 4 -68 Q8 -62 4 -57 C18 -61 19 -47 13 -43 C14 -52 5 -57 1 -53 C-2 -49 -5 -34 -10 -36 C-5 -39 -6 -51 -5 -53 Q-13 -53 -17 -46Z',gold)
  draw('M-17 -24 C-10 -28 -8 -34 -10 -40 C-5 -38 -6 -29 -1 -29 Q7 -27 13 -36 C12 -30 8 -27 4 -25 L6 -17 L1 -17 C4 -26 -10 -26 -13 -16 L-18 -15Z',gold)
  draw('M1 -55 C-3 -46 3 -49 7 -44 C1 -48 -5 -41 -3 -35 C-2 -30 8 -31 10 -38 M-17 -52 Q-16 -43 -10 -42',null,gold,2.6)
  draw('M-26 -17 Q-8 -25 24 -17 L24 2 L-26 2Z','#cbbfda','#ada1bd',1.1)
  draw('M-22 -16 Q-1 -24 22 -16 M-21 -1 Q1 -9 22 -1',null,'#f8cf9b',4.4)
  draw('M-21 -10 Q1 -18 22 -10',null,'#f5c999',1.8)
  draw('M-4 -14 L0 -18 L4 -14 L0 -10Z','#fff0c7','#f1bf90',1.9)
  draw('M-21 2 Q1 -6 22 2',null,'#ffe8c6',4)
  g.restore()
 })
 pauldron(ink,q)
}
function steel({g,draw,grad,within},q){
 g.save();g.translate(q.gx,0);g.scale(q.projection,1)
 const half=mix(10.9,14.3,q.turn),tip=548.75
 const path='M0 -10 L19 -13 L28 -18 Q41 '+(-half)+' 76 '+(-half)+' C232 '+(-half+.7)+' 425 -8.5 '+tip+' 0 C398 8 199 '+(half-.7)+' 58 '+half+' Q37 '+half+' 31 19 L18 12 L0 10Z'
 const blade=draw(path,grad(0,0,tip,0,'#bcb2d2','#cbc0dd','#cfc3e3'),'#8c7da4',.85)
 within(blade,()=>{
  draw('M0 -2 Q179 -1 548 0 L286 29 L0 30Z','#efeaf5')
  draw('M25 -15 Q133 '+(-half+1.1)+' 332 -8.8 Q145 -13 74 '+(-half+3.8)+' L26 -9Z','#9c8fb942')
  draw('M19 0 L35 -13 Q46 -7 66 -7 L134 -6.1 L156 0 L134 6.1 L63 7 Q42 7 34 13Z','#f5e9eb','#ebc19d',1.4)
  draw('M31 0 L41 -6 L54 0 L41 6Z M51 0 L57 -3.5 L63 0 L57 3.5Z','#e8bb93')
  draw('M37 -9 Q46 4 68 2 Q77 1 78 -2 C86 -7 89 7 94 3 Q99 2 101 0 C105 -9 112 4 118 0 L122 -2 M32 8 Q48 2 52 -4 Q59 4 74 -2 M90 -4 Q101 2 110 1 M124 0 L134 -3 L144 0 L134 3Z',null,'#f1c79f',2)
  draw('M34 0 L41 -2 L45 0 L41 2Z M131 0 L135 -2 L139 0 L135 2Z','#fff4d7')
  draw('M0 9 Q338 6 546 -.1 L402 15 L0 23Z','#c8bedd77')
  draw('M51 12 Q211 14 411 4',null,'#fdf6ff',.76)
 })
 g.restore()
}
function guard({g,draw,grad,within},q){
 const t=q.turn
 g.save()
 g.translate(q.gx,0);g.scale(1-.24*(1-q.projection),1)
 // Two crescent quillons rotate behind the raised stone. The near
 // crescent masks part of the farther recess in the steep view.
 for(const side of [-1,1]){
  const m=side===-1?mix(.66,1,t):mix(.39,1,t)
  const sideView=(1-t)*(side===-1?.19:.47)
  g.save();g.translate(side===-1?-1.7*(1-t):1.8*(1-t),side*.15);g.scale(1-sideView*.42,side*m)
  const base=draw('M-20 -2 C-4 25 -5 67 -29 52 C-15 71 13 73 29 58 C10 59 10 19 40 0 L0 -8Z',
   grad(-30,39,24,26,'#ffdf9f','#f4c287','#ffdeb1'),'#ae85a2',1.02)
  within(base,()=>{
   draw('M-17 4 C-1 31 -7 47 -20 54 C-15 68 11 69 24 60 C-5 55 1 25 22 7 L9 6Z','#eee6f1','#fbd7aa',1.3)
   draw('M-29 54 Q-11 68 15 64 Q-10 74 -31 56Z','#fff7dd')
   draw('M21 57 C-5 47 3 16 35 1 L42 0 Q6 31 21 57Z','#574a83')
   draw('M-25 54 Q-9 70 22 59 Q4 68 -25 54Z','#fff3d6')
   draw('M30 53 C16 55 10 32 31 14 L39 0 Q0 29 30 62Z','#ccbdda')
   draw('M17 57 C-1 51 -1 24 34 2 M-18 8 Q-2 24 -11 43',null,'#e7b382',1.75)
   draw('M-23 58 Q-8 68 17 59 Q-2 63 -23 58Z','#fff9ef')
  })
  g.restore()
 }
 // The narrow view exposes the rear mounting plate between stone and heel.
 draw('M-18 -9 L5 -13 L25 -4 L25 8 L0 13 L-18 10Z','#f4c48f','#dfaf8c',1)
 draw('M-15 -8 L-6 -5 L-10 8 L-15 9Z M-14 -4 L-9 -11 L-4 -6 L-8 -2Z','#ffefce')
 const z=mix(7.86,-.8,t),r=mix(7,14,t)
 // Gem bevels and inner diamonds are tied to the same guard axis.
 g.save();g.translate(0,z);g.transform(.91,-.138*(1-t),0,r/14,0,0)
 draw('M-28 0 L-9 -13 L0 -21 L9 -13 L31 0 L9 12 L0 21 L-9 13Z','#f6c692','#cf9b7f',1)
 draw('M-24 0 L0 -18 L26 0 L0 17Z','#ffe2ac')
 draw('M-15 0 L0 -10 L15 0 L0 10Z','#366be5','#b88786',.7)
 draw('M-13 -.3 L0 -9 L2 0 L0 9Z','#4589f1')
 draw('M-13 0 L1 -1 L-.7 8Z','#52aeff')
 draw('M0 -9 L14 -.2 L2 1Z','#2a59d2')
 draw('M1 .5 L13 .4 L0 9Z','#3779ee')
 draw('M-12 -.3 L0 -8 L-3 -4Z','#91e8ff')
 draw('M-26 0 L-19 -3 L-19 3Z M0 12 L2 16 L0 18 L-2 16Z','#fff2d9')
 g.restore();g.restore()
}
function haft({g,draw,grad,within,star},q){
 const a=q.px,b=q.gx
 g.save();g.translate(0,q.py*.48)
 g.transform(1,-q.py*.48/(b-a),0,1,0,q.py*.48*a/(b-a))
 const plate=draw('M'+a+' -9.8 L'+(b-16)+' -9 L'+(b-16)+' 9 L'+a+' 9.8Z',
  grad(0,-10,0,10,'#65568e','#4b4179','#52477c','#39305c'),'#85749c',.95)
 within(plate,()=>{
  for(let i=-1;i<14;i++){
   const x=a+q.projection*14.5*i
   draw('M'+x+' -11 l'+(q.projection*17)+' 22 M'+x+' 11 l'+(q.projection*17)+' -22',null,'#ddb78e',.97)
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
 g.save();g.translate(...q.chain);g.rotate(rad(q.sway))
 const extra=q.drop-28.6
 for(let k=0;k<9;k++){
  const y=k*4.15-.5,r=k%2?1.95:1.12
  if(y>22.4+extra)break
  draw('M0 '+(y-3)+' c'+(r*1.6)+' 0 '+(r*1.6)+' 6 0 6 c'+(-r*1.6)+' 0 '+(-r*1.6)+' -6 0 -6Z',null,'#857b98',2.12)
  draw('M0 '+(y-3)+' c'+(-r*1.6)+' 0 '+(-r*1.6)+' 6 0 6',null,'#ebe3f5',1)
 }
 draw('M0 0 L0 '+(24+extra),null,'#c1b9d6',1.48)
 g.translate(0,extra)
 draw('M0 32 L0 41',null,'#9188b0',3.25)
 draw('M0 20 L3 26 L9 26 L4.1 30 L6 37 L0 33 L-6 37 L-4.1 30 L-9 26 L-3 26Z','#609ff0','#4065a4',.76)
 draw('M0 20 L0 29 L-9 26 L-3 26Z M4 30 L6 37 L0 29 L9 26Z','#9fd7ff')
 draw('M0 29 L0 33 L-6 37 L-4 30Z','#2970df')
 draw('M0 39 L8.8 55 L0 75 L-8.6 55Z',grad(-8,59,6,59,'#5ba2f6','#9bdfff','#3782ef'),'#4768ae',.97)
 draw('M-8 55 L0 40 L0 55Z','#9ddaff')
 draw('M-8 55 L0 55 L0 74Z','#468ff5')
 draw('M0 55 L8 55 L0 74Z','#2464db')
 draw('M-8 55 L-1 51 L1 55Z','#dcfaff')
 g.restore()
}
const dark='#52495f',seam='#40384f'
function palm({draw,grad,g},q){
 const {wx:x,wy:y}=q
 g.save();g.rotate(Math.atan2(y,x))
 const l=Math.hypot(x,y)

 // Heel of the glove behind the wrap. The hand stays attached as its
 // knuckles pass behind the handle. The cuff overlaps this lower layer.
 draw('M'+(l+1)+' -16 Q'+(l-5)+' -15 12 -20 C-5 -25 -21 -19 -22 0 C-22 17 -1 23 16 20 L'+(l+1)+' 16 Q'+(l+7)+' 0 '+(l+1)+' -16Z',
 grad(4,-20,13,18,'#51485d','#5e5569','#4b4256'),seam,.82)
 draw('M'+(l-5)+' -16 Q'+(l-1)+' 0 '+(l-4)+' 15 L'+l+' 16 Q'+(l+5)+' 0 '+l+' -15Z','#41374d69')
 g.restore()
}
function fingers({g,draw,grad},q){
 const {n}=q
 const close=smooth((n-39)/8)
 const skin='#ffdfd2',skinShadow='#eebab0',outline='#c59697'
 // At the roll the four knuckles turn away in sequence. Each exposed
 // fingertip has an individual root and a fixed order along the grip.
 if(close<1){
  const top=mix(-25,9,close),bottom=mix(19,10,close)
  const heel=mix(-25,-20,close),side=mix(32,28,close)
  g.save()
  g.translate(0,top)
  g.scale(1,(bottom-top)/44)
  draw('M'+heel+' 4 Q-16 -3 -8 -3 Q7 -2 24 10 Q'+(side+5)+' 18 '+side+' 32 Q31 44 21 44 L-10 44 Q-16 29 -23 25 Q-28 21 '+heel+' 4Z',
    grad(0,0,5,43,'#5b5265','#544b61','#50475e'),seam,.70)
  for(let i=0;i<4;i++){
   const x=-13+i*11.2
   const lo=44+(i===1?1:i===2?.4:i===3?-1.4:-.1)
   draw('M'+(x-.2)+' '+(lo-4)+' q-.5 12.7 11.4 5.8 l-.5 -4.8Z',skin,outline,.84)
   draw('M'+x+' '+(lo-.4)+' q4 -9 -5 -20 q16 -9 17 3 q2 11 -2 17 q-5 2 -10 0Z',dark)
   draw('M'+x+' '+(lo-.4)+' q5 -10 -6 -21 M'+x+' '+(lo-.4)+' q4 2 10.5 .1',null,'#41394f',.93)
  }
  g.restore()
 }
 // Fingertips peek round the far edge before turning towards the camera.
 if(n>43){
  // Render the knuckles only after they clear the near glove.
  for(let i=0;i<4;i++){
   const t=smooth((n-(43+(3-i)*.22))/5.9),x=-13+i*10.3
   if(!t)continue
   g.save();g.translate(x,-9.1+2.9*t);g.scale(.83+.17*t,t)
   draw('M-5 3 Q-6 -5 3 -11 Q8 -14 11 -10 Q14 -7 11 -4 Q8 -5 3 7 Q-3 13 -5 3Z',grad(-4,1,11,2,'#f5c6bb','#ffe4d9','#ffe2d3','#ffd5c4'),outline,.97)
   draw('M-4 0 Q-6 8 1 7 Q-3 6 -4 0Z',skinShadow)
   draw('M0 -4 Q1 -8 7 -10',null,'#fff3dd',1.5)
   g.restore()
  }
  const t=smooth((n-43)/4.5)
  g.save();g.translate(21,10);g.scale(.7+.3*t,t)
  draw('M-11 9 Q-4 7 -5 -2 L-7 -7 Q-7 -11 -4 -12 Q0 -13 3 -8 L7 1 Q9 4 6 7 Q4 9 -3 12 Q-10 13 -11 9Z',skin,outline,.86)
  draw('M-6 -6 Q-6 -11 -4 -11 Q-1 -9 0 -6 L-4 -3Z','#ffede4')
  draw('M-11 9 L-5 4 L-9 11Z',skinShadow)
  g.restore()
 }
}
export function sword(ink,p,art){
 const q=controls(p),{g}=ink
 g.save()
 sleeve(ink,q)
 const align=()=>{g.translate(...q.fist);g.rotate(rad(q.angle))}
 g.save();align();palm(ink,q);g.restore()
 charm(ink,q)
 g.save();align()
 steel(ink,q);haft(ink,q);guard(ink,q);fingers(ink,q)
 g.restore();g.restore()
 const {wx,wy,px,py,gx,turn,...record}=q
 return Object.fromEntries(Object.entries(record).map(([k,v])=>[k,Array.isArray(v)?fmt(v):+v.toFixed(6)]))
}

