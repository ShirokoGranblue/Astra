// S4 right arm. All coordinates are in the 2048 master. In sword space +x
// runs through the index finger towards the point. Angles are clockwise.
import {grasp} from './grasp.mjs'
import {curve} from './pose.mjs'
const rad=a=>a*Math.PI/180, mix=(a,b,t)=>a+(b-a)*t
const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const rel=([x,y],[u,v],d=1)=>[x+u*d,y+v*d]
const direction=a=>[Math.cos(rad(a)),Math.sin(rad(a))]
const norm=([x,y])=>[x/Math.hypot(x,y),y/Math.hypot(x,y)]
const tangent=([x,y],[u,v])=>norm([u-x,v-y])
const right=([x,y])=>[y,-x]
const shade='#c9bed9', gold='#f7cda7'
const fmt=v=>v.map(q=>+q.toFixed(3))
function controls({n,fist,elbow,shoulder,frame}){
 // Rotational cadence follows the raw blade. Its steep initial pitch and
 // ground collision are retargeted to the selected S4 layout.
 const angle=curve(frame,[[0,-19.66],[5,-18.01],[10,-12.8],[15,-5.3],[20,3.2],[25,12.7],[30,23.85],[34,34.6],[37,45.6],[40,60.0],[42,72.5],[44,86.9],[46,101.4],[48,114.35],[50,124.4],[53,131.25],[57,134.27],[61,135.12],[65,135.23],[71,135.11]])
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
 // After the last backswing the suspended crystal settles in screen time.
 // The wrist phase speeds up near frame 66 and would jerk the chain.
 const sway=frame<60
  ?curve(n,[[0,9.1],[3,9.1],[9,4.6],[14,-6],[18,-14],[23,-21],[27,-14],[33,-3],[37,-11],[39,-16],[41,-4],[43,16],[45,30],[47,24],[49,12],[53,-16],[56,-30]])
  :mix(-30,.1,smooth((frame-60)/11))
 const tether=direction(90+sway)
 const chain=rel(pommel,[mix(5.3,6.3,t),mix(9.5,12.9,t)])
 const drop=29.4+11.35*smooth((n-37)/30)
 const star=rel(chain,tether,drop),charm=rel(chain,tether,drop+27.6)
 return {n,shoulder,elbow,fist,wrist,guard,stone,tip,pommel,chain,star,charm,angle,roll,depth,projection,sway,drop,gx,px,py,wx,wy,turn}
}
// Eight raised points. The long rays have a central ridge and an ochre return.
function sun(draw,c,r,h,th,pal=['#f7cfac','#e9b89296','#ffe3bb99','#cc997840']){
 const pts=Array.from({length:16},(_,i)=>{
  const [a,b]=direction(i*22.5+th),m=i%2?(r<13?.352:.264):i%4?.78:1
  return rel(c,[r*a,h*b],m)
 })
 draw('M'+pts.join(' L')+'Z',pal[0],pal[3],r>12?.55:.35)
 for(let i=0;i<16;i+=2){
  draw('M'+c+' L'+pts[i]+' L'+pts[i+1]+'Z',pal[1])
  draw('M'+c+' L'+pts[i]+' L'+lerp(c,pts[(i+15)%16],.53)+'Z',pal[2])
 }
}
function pauldron({draw,grad,within},p,rear=false){
 const [x,y]=p.shoulder
 // The folded rear lip and the star change their projected widths as
 // Astra unwinds from a profile to a three-quarter view.
 const [lx,ly,tx,ty,rx,ry,cx,cy,th,sk]=curve(p.n,[
  [0,-62,16,3,-64,37,33,2,-13,.01,1],[18,-66,29,0,-64,48,45,-1,-19,.04,1.01],
  [39,-55,15,8,-68,43,28,-1,-23,.20,1],[49,-42,25,9,-55,36,17,-3,-14,.33,.87],
  [56,-46,30,3,-58,40,3,-2,-11,.28,.94],[71,-49,31,1,-61,42,-6,-3,-14,.25,.99]])
 const L=[x+lx,y+ly],R=[x+rx,y+ry],T=[x+tx,y+ty],u=smooth((p.n-38)/20)
 const tl=rel(T,[-33,0],1-u*.76),bl=rel(L,[17,-44])
 const tr=rel(T,[27-9*u,0]),br=rel(R,[7-19*u,-37])
 const b1=rel(R,[-24,1+12*u]),b2=rel(L,[27,-15*u])
 const lower='C'+b1+' '+b2+' '+L
 if(rear){
  const base=rel(lerp(L,R,.52),[0,37-24*u])
  draw('M'+L+' Q'+base+' '+R+' Q'+rel(lerp(L,R,.5),[0,-20])+' '+L+'Z','#8b7c9d','#f3c49f',1.5)
  return
 }
 const lip='M'+L+' C'+bl+' '+tl+' '+T
 const cut='M'+T+' C'+tr+' '+br+' '+R+' '+lower
 const open=1-smooth(p.n/15)
 if(open>.01){
  draw(lip+' C'+rel(tl,[-8,-4],open)+' '+rel(bl,[-7,-4],open)+' '+rel(L,[-11,-4],open)+'Z','#6d6383','#f6caa1',1.8*open)
 }
 const lid=draw('M'+L+' C'+bl+' '+tl+' '+T+' C'+tr+' '+br+' '+R+' '+lower+'Z',
  grad(x-42,y-38,x+27,y+12,'#f2e8f0','#f1e7ee','#efe4ed'),'#b69eb155',1.05)
 within(lid,()=>{
  draw('M'+rel(T,[-11,6])+' Q'+rel(tl,[5,20])+' '+rel(L,[18,7])+' Q'+rel(tl,[17,25])+' '+rel(T,[-11,6])+'Z','#d8cde254')
  draw('M'+rel(R,[-19,-8])+' C'+rel(b1,[1,-13])+' '+rel(b2,[0,-12])+' '+rel(L,[-5,-9]),null,'#cdb4d044',.97)
  draw(lip+' Q'+rel(tl,[10,12])+' '+rel(L,[11,5])+'Z','#fbf6fc4f')
  draw(lip+' Q'+rel(tl,[17,2])+' '+rel(L,[25,4])+'Z','#d9cde312')
  draw('M'+T+' Q'+rel(T,[22,14])+' '+rel(R,[-15,4])+' L'+rel(R,[10,7])+' L'+rel(T,[64,-8])+'Z','#d6c9dd38')
  draw('M'+T+' C'+tr+' '+br+' '+R+' '+lower,null,'#f5c79d91',11)
  draw('M'+T+' C'+tr+' '+br+' '+R+' '+lower,null,'#f8cca5',9.2)
  draw('M'+L+' C'+bl+' '+tl+' '+T,null,'#ffdcc184',4.7-4*u)
  draw(cut,null,grad(...L,...R,'#eebd96','#f9d4ae','#f7cdab','#f8d0a9','#f0bf99'),5.6)
  draw('M'+rel(T,[-1,6])+' C'+rel(tr,[-4,5])+' '+rel(br,[-7,0])+' '+rel(R,[-7,-6])+' C'+rel(b1,[0,-5])+' '+rel(b2,[0,-7])+' '+rel(L,[0,-6]),null,'#fff6dc39',1.25)
  draw('M'+rel(T,[-4,10])+' C'+rel(tr,[-7,7])+' '+rel(br,[-14,-7])+' '+rel(R,[-13,-10])+' Q'+rel(br,[-19,-12])+' '+rel(T,[-4,10])+'Z','#cabdd520')
 })
 const c=[x+cx,y+cy]
 sun(draw,c,20*sk,22*sk,th*180/Math.PI,['#f6cda6','#eab68982','#ffe2b779','#e8b9884b'])
}
function sleeve(ink,q){
 const {draw,grad,within,g}=ink
 const {wrist:w,elbow:e,shoulder:s,n}=q
 const a=tangent(s,e),b=tangent(e,w),j=norm(rel(a,b)),A=right(a),B=right(b),J=right(j)
 const h=Math.hypot(w[0]-e[0],w[1]-e[1])
 const rise=smooth((n-29)/28)
 const w0=mix(22.8,18.2,rise),w1=20.35-.78*rise,w2=mix(18,18.15,q.turn)
 const spot=(o,u,v)=>rel(rel(o,B,u),b,v)
 const back=(u,v)=>spot(w,u,-v)
 // Reconstruct two bone contours and tangent cloth folds around their
 // common elbow. Both cuffs finish exactly where the glove begins.
 const side=k=>{
  let d=rel(s,A,k*(w0+3)+4*rise),l=rel(e,J,k*w1-1.2*rise),t=back(k*w2,-1+(k<0?-8.5:3.8)*rise)
  return [d,rel(d,a,49),rel(rel(l,j,-33),J,5*rise),l,rel(rel(l,j,32),B,-5*rise),back(k*(w2+4)-2.7*rise,h*.42),t]
 }
 const l=side(-1),r=side(1)
 pauldron(ink,q,true)
 const panel=draw('M'+l[0]+' C'+l.slice(1,4).join(' ')+' C'+l.slice(4).join(' ')+' Q'+back(0,1.4+6.3*rise)+' '+r[6]+' C'+r.slice(3,6).reverse().join(' ')+' C'+r.slice(0,3).reverse().join(' ')+'Z',
  grad(...s,...w,'#e6ddee','#f1e7ef','#f2e8ef'),'#ab9cb647',1.25)
 within(panel,()=>{
  draw('M'+rel(s,A,-34)+' Q'+rel(l[3],J,4.6)+' '+back(-12,59)+' Q'+back(-14,20)+' '+back(-17,1)+' L'+back(-51,-5)+'Z',shade)
  draw('M'+r[0]+' Q'+rel(r[3],J,-4)+' '+back(10,32)+' L'+back(20,-7)+' L'+back(84,-10)+'Z','#e3d9e8')
  draw('M'+rel(s,A,-55)+' L'+rel(s,A,55)+' L'+rel(rel(s,a,44),A,48)+' Q'+rel(s,a,20)+' '+rel(rel(s,a,48),A,-35)+'Z','#c7bad585')
  const fold=(d,v)=>rel(rel(e,J,d),j,v)
  draw('M'+rel(l[0],A,8)+' Q'+fold(-21,-33)+' '+fold(-18,-6)+' Q'+fold(-13,6)+' '+back(-17,41)+' Q'+fold(-17,3)+' '+fold(-15,1)+' Q'+fold(-19,-34)+' '+rel(l[0],A,16)+'Z','#fffafa41')
  draw('M'+fold(19,-35)+' Q'+fold(18,-13)+' '+fold(11,-9)+' L'+fold(19,-14)+' L'+fold(21,-19)+'Z M'+fold(-20,15)+' L'+fold(-12,8)+' L'+fold(-19,12)+'Z','#c0b2cc34')
  draw('M'+fold(17,-2)+' L'+fold(-10,-21)+' Q'+fold(7,-14)+' '+fold(17,-2)+'Z','#c8bcd235')
  draw('M'+fold(10,10)+' Q'+fold(-8,-5)+' '+fold(-17,-1)+' L'+fold(-9,-2)+'Z','#fff8fc3b')
  draw('M'+back(13,22)+' Q'+back(18,56)+' '+fold(16,29)+' Q'+back(14,59)+' '+back(12,39)+'Z','#fff9ff51')
  const u=rel(e,J,12)
  draw('M'+rel(rel(u,J,-29),j,-37)+' Q'+rel(rel(u,J,-16),j,-43)+' '+rel(rel(u,J,-6),j,-31)+' Q'+rel(rel(u,J,-19),j,-36)+' '+rel(rel(u,J,-29),j,-37)+'Z','#baaccbab')
  draw('M'+rel(rel(u,J,-23),j,-9)+' Q'+rel(u,j,-8)+' '+rel(u,j,8)+' Q'+rel(u,j,1)+' '+rel(rel(u,J,-23),j,-9)+'Z','#c4b5cf21')
  draw('M'+rel(rel(u,J,-1),j,-1)+' Q'+rel(u,j,1)+' '+rel(rel(u,J,8),j,13)+' L'+rel(rel(u,J,7),j,6)+'Z','#c4b9d235')
  g.save()
  g.translate(...w);g.rotate(Math.atan2(b[1],b[0])-Math.PI/2)
  // Gilt filigree rolls out of sight as the forearm supinates.
  g.translate(1.7*q.turn,-.5);g.scale(1-.166*q.turn,Math.min(1,h/111)*(1-.059*q.turn))
  draw('M-19 -11 Q-20 -41 -16 -56 Q-11 -69 0 -84 Q8 -75 14 -58 Q20 -44 18 -12',null,'#efbc9988',4.9)
  draw('M-18 -12 Q-20 -41 -16 -56 Q-12 -69 0 -84 Q8 -75 14 -58 Q20 -44 18 -12 C10 -21 -10 -21 -18 -12Z',null,gold,3.9)
  draw('M-17 -46 Q-19 -55 -6 -57 Q6 -59 4 -68 Q8 -62 4 -57 C18 -61 19 -47 13 -43 C14 -52 5 -57 1 -53 C-2 -49 -5 -34 -10 -36 C-5 -39 -6 -51 -5 -53 Q-13 -53 -17 -46Z',gold)
  draw('M-17 -24 C-10 -28 -8 -34 -10 -40 C-5 -38 -6 -29 -1 -29 Q7 -27 13 -36 C12 -30 8 -27 4 -25 L6 -17 L1 -17 C4 -26 -10 -26 -13 -16 L-18 -15Z',gold)
  draw('M1 -55 C-3 -46 3 -49 7 -44 C1 -48 -5 -41 -3 -35 C-2 -30 8 -31 10 -38 M-17 -52 Q-16 -43 -10 -42',null,gold,2.6)
  draw('M-14 -59 Q-6 -65 -1 -76 Q4 -69 7 -69 Q2 -68 -1 -71 Q-5 -62 -14 -59Z M-1 -47 L1 -42 L5 -40 L1 -39 L0 -34 L-1 -39 L-6 -40 L-2 -42Z M-14 -34 Q-19 -39 -13 -43 Q-16 -38 -14 -34Z','#f5c8a394')
  draw('M-17 -51 Q-16 -63 -1 -82 M1 -80 Q9 -71 13 -57 M-6 -57 Q4 -58 5 -63 M11 -35 Q6 -28 1 -30 M-11 -27 Q-6 -33 -9 -37',null,'#fff2cc66',1)
  draw('M-32 -15 Q-8 -25 24 -17 L24 11 L-32 11Z','#eee5ee','#ada1bd49',.7)
  draw('M-22 -16 Q-1 -24 22 -16',null,'#f7cca3b3',3.21)
  draw('M-21 -12 Q1 -20 22 -12',null,'#f6cba143',1.25)
  draw('M-21 -17 Q-1 -25 22 -17 M-20 -2 Q-1 -10 22 -2',null,'#fff1ce89',1.1)
  for(const x of [-13,13])draw('M'+x+' -15 l2.6 3 l-2.6 2.9 l-2.6 -2.9Z','#ffefc442','#e8b99260',.86)
  draw('M-4 -14 L0 -18 L4 -14 L0 -10Z','#fff0c76d','#f6caa686',1.55)
  draw('M-21 2 Q1 -6 22 2',null,'#f1eaf2ab',6)
  g.restore()
 })
 pauldron(ink,q)
}
function steel({g,draw,grad,within},q){
 g.save();g.translate(q.gx,0);g.scale(q.projection,1)
 const half=mix(10.9,14.3,q.turn),tip=548.75
 const path='M0 -10 L19 -13 L28 -18 Q41 '+(-half)+' 76 '+(-half)+' C232 '+(-half+.7)+' 425 -8.5 '+tip+' 0 C398 8 199 '+(half-.7)+' 58 '+half+' Q37 '+half+' 31 19 L18 12 L0 10Z'
 const blade=draw(path,grad(0,0,tip,0,'#c3b9d5','#c6bcd7','#c8bcd9'),'#a396b466',.85)
 within(blade,()=>{
  draw('M0 -2 Q179 -1 548 0 L286 29 L0 30Z','#f1e8f1')
  draw('M25 -15 Q133 '+(-half+1.1)+' 332 -8.8 Q145 -13 74 '+(-half+3.8)+' L26 -9Z','#9c8fb91e')
  draw('M67 -1 L255 -1 L225 -12 L326 -11 L296 -.6 L437 -.3 L377 -10 L548 0 L67 .9Z','#ded4f25c')
  draw('M25 -15 Q76 -8 137 -7 L171 0 L137 7 Q76 8 25 15 L34 0Z','#f5eaf0','#d2a18858',.78)
  draw('M24 -14 Q72 -7 137 -6 L168 0 L137 6 Q72 7 24 14 L37 0Z',null,'#f8ceaa',1.4)
  draw('M23 -10 C41 -16 47 -5 40 -5 Q38 -8 41 -7 M23 10 C41 16 47 5 40 5 Q38 8 41 7',null,'#f0c29b',1.45)
  sun(draw,[58,0],10.7,7.3,0)
  draw('M71 0 L80 -2 Q88 7 97 -.4 Q104 -7 112 0 L124 3 Q118 -1 115 -1 C110 -5 104 -6 98 -3 Q88 6 82 -2 L78 -3Z M90 -2 Q80 6 75 2 Q80 7 90 -2Z M95 3 Q103 5 110 0 Q118 -4 123 -3 Q118 -6 110 -2 L102 2Z','#f4c89e','#d2a6876e',.35)
  for(const x of [131,148])draw('M'+(x-7)+' 0 l6 -1 l1 -2.5 l1 2.5 l6 1 l-6 1 l-1 2.5 l-1 -2.5Z','#f6cba5','#dca17f61',.65)
  draw('M75 -1 L84 -.4 M128 0 L132 -.4 M145 0 L149 -.4',null,'#fffae676',.85)
  draw('M0 9 Q338 6 546 -.1 L402 15 L0 23Z','#c8bedd25')
  draw('M51 12 Q211 14 411 4',null,'#fdf6ff66',.96)
  draw('M165 .14 L539 0 L231 1.1Z M285 1.6 L332 1.36 L291 6.7 L239 9Z','#fffbff37')
  draw('M175 -1.21 L505 -.26 M214 -5.1 L296 -4.6',null,'#9884af36',.74)
  draw('M158 -.06 L166 -1 L172 0 L166 .96Z','#fff3cc78')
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
  const base=draw('M-20 -2 C-3 26 -8 61 -23 53 C-7 70 15 69 31 52 C11 59 11 19 42 0 L0 -8Z',
   grad(-30,39,24,26,'#f9d4ab','#f8c9a0','#f8d2ae'),'#b298af64',1.02)
  within(base,()=>{
   draw('M-17 4 C-1 31 -7 49 -18 55 C-7 66 10 68 27 54 C-4 54 1 24 23 7 L9 6Z','#f0e6ee','#f8ceaa',1.3)
   draw('M-29 54 Q-11 68 15 64 Q-10 74 -31 56Z','#fff7dd74')
   draw('M21 57 C-5 47 3 16 35 1 L42 0 Q6 31 21 57Z','#615891')
   draw('M-25 54 Q-9 70 22 59 Q4 68 -25 54Z','#fff3d686')
   draw('M30 53 C16 55 10 32 31 14 L39 0 Q0 29 30 62Z','#cdc1dcb0')
   draw('M17 57 C-1 51 -1 24 34 2 M-18 8 Q-2 24 -11 43',null,'#e9b993ac',1.75)
   draw('M-20 54 C-7 58 -5 35 -8 24 Q-1 58 12 62 Q-12 66 -20 54Z','#bfb0cf67')
   draw('M-24 56 Q-5 74 23 59 M-20 52 C-4 58 -4 19 -16 6',null,'#f3c39d',1.9)
   draw('M24 55 C-4 51 -1 19 30 4 L38 1 C10 22 4 44 24 55Z','#584c8b')
   draw('M25 56 C7 47 8 25 39 0 M21 55 C-4 46 3 17 30 4',null,'#f6cb9e',1.8)
   draw('M11 46 Q5 23 33 6 Q6 24 11 46Z','#9c90bf93')
   draw('M-23 58 Q-8 68 17 59 Q-2 63 -23 58Z','#fff9ef7a')
  })
  g.restore()
 }
 // The narrow view exposes the rear mounting plate between stone and heel.
 draw('M-18 -9 L5 -13 L25 -4 L25 8 L0 13 L-18 10Z','#f7cba4','#edbf99',1)
 draw('M-17 -10 L-22 -10 Q-24 0 -22 10 L-17 10 Q-18 0 -17 -10Z','#f9d3ab','#d8ae8780',.73)
 draw('M-21 -7 L-21 3 M-18 -5 L-18 -8',null,'#fff7cf78',1.05)
 draw('M-15 -8 L-6 -5 L-10 8 L-15 9Z M-14 -4 L-9 -11 L-4 -6 L-8 -2Z','#ffefce70')
 const z=mix(7.86,-.8,t),r=mix(7,14,t)
 // Gem bevels and inner diamonds are tied to the same guard axis.
 g.save();g.translate(0,z);g.transform(.91,-.138*(1-t),0,r/14,0,0)
 draw('M-28 0 Q-10 -7 0 -20 Q9 -11 32 0 Q10 8 0 20 Q-8 7 -28 0Z','#f9cea5','#d0a07d87',1)
 draw('M-30 0 L-11 -7 L-10 -14 L-4 -13 L0 -21 L5 -12 L11 -13 L12 -8 L35 0 L12 8 L11 14 L4 12 L0 21 L-4 12 L-11 14 L-11 7Z','#f8d1ab','#dbaf8873',.7)
 draw('M-30 0 L0 -1 L-13 -14 L-10 -6Z M0 0 L33 0 L12 6 L13 14Z M0 0 L-4 10 L0 21Z M0 0 L5 -10 L0 -21Z','#efbc9698')
 draw('M-23 0 Q-12 -1 -4 -11 L-10 0 L-4 11 Q-13 1 -23 0Z M4 13 Q10 4 26 0 Q11 -4 3 -13 L13 0Z',
   grad(-12,-10,8,8,'#f5e9ed','#e1d6eb','#eadeec'),'#ebbc98',1.25)
 draw('M1 -19 Q3 -10 16 -5 L2 -12 L-6 -8Z M-3 16 L2 12 L9 10 L4 10Z','#ffe3bd')
 draw('M-10 0 L-1 -5 L8 0 L0 5Z','#64baff67')
 draw('M-10 0 L-2 -4 L0 -1Z M1 7 L9 2 L6 5Z','#b9eeffc7')
 draw('M-26 0 L-9 2 L-13 13 L-10 6Z M0 -19 L0 -7 L-3 -11Z M11 -11 L7 -6 L20 -3Z','#fff4da66')
 draw('M-17 0 L0 -12 L17 0 L0 12Z','#d4a889ad')
 draw('M-15 0 L0 -10 L15 0 L0 10Z','#3978ef','#b8878660',.7)
 draw('M-13 -.3 L0 -9 L2 0 L0 9Z','#437eee')
 draw('M-13 0 L1 -1 L-.7 8Z','#74afff')
 draw('M0 -9 L14 -.2 L2 1Z','#3568e7')
 draw('M1 .5 L13 .4 L0 9Z','#3c7bf4')
 draw('M-12 -.3 L0 -8 L-3 -4Z','#87c7ff99')
 draw('M-13 .4 L0 1 L-1 8Z M1 0 L12 .6 L0 8Z','#285cdb7c')
 draw('M-8 -4 L-7 -1 L-3 -.5 L-7 .3 L-8 3 L-8.8 .6 L-12 .1 L-8.7 -.9Z','#ffffff27')
 draw('M-26 0 L-19 -3 L-19 3Z M0 12 L2 16 L0 18 L-2 16Z','#fff2d98b')
 g.restore();g.restore()
}
function haft({g,draw,grad,within,star},q){
 const a=q.px,b=q.gx
 g.save();g.translate(0,q.py*.48)
 g.transform(1,-q.py*.48/(b-a),0,1,0,q.py*.48*a/(b-a))
 const plate=draw('M'+a+' -9.8 L'+(b-16)+' -9 L'+(b-16)+' 9 L'+a+' 9.8Z',
  grad(0,-10,0,10,'#635992','#524780','#594f88','#4c4269a5'),'#9387ac6b',.95)
 within(plate,()=>{
  for(let i=-1;i<14;i++){
   const x=a+q.projection*14.5*i
   draw('M'+(x+q.projection*8.5)+' -2.7 l.9 2 l2 .7 l-2 .7 l-.9 2 l-.9 -2 l-2 -.7 l2 -.7Z','#ffd7a691')
   draw('M'+x+' -11 l'+(q.projection*17)+' 22 M'+x+' 11 l'+(q.projection*17)+' -22',null,'#e4b88dbe',.97)
  }
  draw('M'+a+' -9 L'+b+' -9 M'+a+' 9 L'+b+' 9',null,'#b196b250',2.4)
 })
 g.restore();g.save();g.translate(0,q.py)
 draw('M'+(a+8)+' -10 L'+(a+19)+' -10 Q'+(a+17)+' 0 '+(a+19)+' 10 L'+(a+8)+' 10Z',grad(a,-10,a,10,'#f7c9a5','#f9d0a9','#eaba97b5'),'#ac8a9464',.9)
 draw('M'+(a+16)+' -8 Q'+(a+14)+' 0 '+(a+16)+' 8',null,'#ffebcb6d',2)
 const cap=draw('M'+(a-16)+' -1 l12 -13 l16 4 l1 18 l-13 6 l-14 -8Z','#e8dfed','#ada3b95b',1.1)
 within(cap,()=>{
  draw('M'+(a-16)+' -1 l12 -13 l4 12 l-4 14Z','#f4ebf0')
  draw('M'+(a-15)+' 0 l15 -1 l-4 13Z M'+(a+2)+' -2 l8 3 l-6 10Z','#d3c6df')
 })
 sun(draw,[a,0],11.5,11,6,['#f8cc9e','#eebf94','#ffe6c6','#bc917cb7'])
 g.restore()
}
function charm({draw,g,grad},q){
 draw('M'+q.pommel+' L'+q.chain,null,'#aaa1b857',2.25)
 g.save();g.translate(...q.chain);g.rotate(rad(q.sway))
 const extra=q.drop-28.6
 for(let k=0;k<9;k++){
  const y=k*4.15-.5,r=k%2?1.95:1.12
  if(y>22.4+extra)break
  draw('M0 '+(y-3)+' c'+(r*1.6)+' 0 '+(r*1.6)+' 6 0 6 c'+(-r*1.6)+' 0 '+(-r*1.6)+' -6 0 -6Z',null,'#9b90ac70',2.12)
  draw('M0 '+(y-3)+' c'+(-r*1.6)+' 0 '+(-r*1.6)+' 6 0 6',null,'#ddd4e7',.86)
 }
 draw('M0 0 L0 '+(24+extra),null,'#c9c1d7',1.48)
 g.translate(0,extra)
 draw('M0 32 L0 41',null,'#afa7bb73',3.25)
 draw('M0 36 l2 2 l-2 3 l-2 -3Z','#fff6ff79','#958ba970',.8)
 sun(draw,[0,28.6],10.3,10.7,1,['#8fc3ff','#6ea9f4','#b1dbff','#6398d4a6'])
 draw('M0 39 L8.8 55 L0 75 L-8.6 55Z',grad(-8,59,6,59,'#68a4fe','#93c4ff','#4d8ef5'),'#5977bb86',.97)
 draw('M-8 55 L0 40 L0 55Z','#a5ccff')
 draw('M-8 55 L0 55 L0 74Z','#5c99f8')
 draw('M0 55 L8 55 L0 74Z','#3c7ee6')
 draw('M0 41 L4 54 L0 72 L-.8 56Z','#79b1f9')
 draw('M0 41 L-3.4 54 L0 72 L.4 56Z','#bde9ff6d')
 draw('M-8 55 L-1 51 L1 55Z','#dcfaffb3')
 g.restore()
}
const seam='#5348627d'
function palm({draw,grad,g},q){
 const {wx:x,wy:y}=q
 g.save();g.rotate(Math.atan2(y,x))
 const l=Math.hypot(x,y)

 // Heel of the glove behind the wrap. The hand stays attached as its
 // knuckles pass behind the handle. The cuff overlaps this lower layer.
 draw('M'+(l+1)+' -16 Q'+(l-5)+' -15 12 -20 C-5 -25 -21 -19 -22 0 C-22 17 -1 23 16 20 L'+(l+1)+' 16 Q'+(l+7)+' 0 '+(l+1)+' -16Z',
 grad(4,-20,13,18,'#595063','#61596c','#565062'),seam,.82)
 draw('M'+(l-5)+' -16 Q'+(l-1)+' 0 '+(l-4)+' 15 L'+l+' 16 Q'+(l+5)+' 0 '+l+' -15Z','#41374d41')
 g.restore()
}
export function sword(ink,p,art){
 const q=controls({...p,n:p.swordN}),{g}=ink
 g.save()
 sleeve(ink,q)
 const align=()=>{g.translate(...q.fist);g.rotate(rad(q.angle))}
 charm(ink,q)
 g.save();align();palm(ink,q);g.restore()
 g.save();align()
 steel(ink,q);haft(ink,q);guard(ink,q);grasp(ink,q)
 g.restore();g.restore()
 const {wx,wy,px,py,gx,turn,...record}=q
 return Object.fromEntries(Object.entries(record).map(([k,v])=>[k,Array.isArray(v)?fmt(v):+v.toFixed(6)]))
}
