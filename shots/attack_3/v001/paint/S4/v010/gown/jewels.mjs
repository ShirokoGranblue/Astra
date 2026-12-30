import {gold,white,linear,arc} from './seams.mjs'
import {curve} from '../pose.mjs'
import {smooth} from '../../../S1/v007/ink.mjs'
function medal(ink,x,y,angle,span) {
 const {g,draw,gem}=ink
 g.save();g.translate(x,y);g.rotate(angle);g.scale(span,1)
 draw('M-9 15 L-1 5 L10 13 L14 47 L0 66 L-14 50Z',white,gold,3)
 draw('M-11 21 L-5 25 L-4 50 L-2 58 L-14 50Z','#e0d4e7')
 draw('M0 10 L-6 18 L0 23 L6 18Z M0 23 L0 65 M-10 14 L-14 25 M9 15 L14 25 M-6 13 L-6 5 L5 5 L6 14',null,gold,1.9)
 draw('M-8 18 L-11 48 L-1 60 M8 18 L11 46 L4 54 M-9 12 L0 19 L8 12 M-7 25 L-4 27 L0 25 L4 27 L7 25',null,'#fdf3d6',1.8)
 draw('M-12 13 L-14 19 L-13 18 M12 13 L14 19 L13 18 M-6 -4 L0 -15 L5 -4',null,gold,1.97)
 gem(0,0,9.2,11,.04)
 g.restore()
}
// K09's narrow returning face of the blue sash curls behind its broad
// front by the time that the near thigh rotates into view.
function returning(ink,n,cx,cy,slide) {
 const {g,draw,star,gem,grad}=ink
 const [dx,dy,w]=curve(n,[[0,-70,231,13],[7,-71,232,14],[14,-65,230,15],[21,-56,239,13],[26,-43,242,12],[31,-27,239,9],[36,-10,235,5],[42,0,231,0]])
 if(w<.1)return
 const x=dx+slide*.72
 const y=dy
 g.save();g.translate(cx,cy);g.rotate(-Math.atan2(x,y))
 const L=Math.hypot(x,y)
 const path='M-17 16 Q-13 '+(L*.49)+' '+(-w)+' '+(L-14)+' L0 '+L+' L'+w+' '+(L-14)+' C13 '+(L-68)+' 17 132 -6 16Z'
 draw(path,grad(-w,0,w,4,'#5a4e8c','#685e9a','#605591'),'#f6cba6',1.3)
 draw('M-14 19 Q-6 106 0 '+(L-16),null,'#f7cda9',.97)
 star(.2,L-34,w*1.2,w*.88,-.15)
 draw('M'+(-w*.76)+' '+(L-12)+' l-2 20 L0 '+(L+19)+' L'+(w*.82)+' '+(L+6)+' L'+(w*.77)+' '+(L-12)+' M'+(-w*.71)+' '+(L-8)+' L0 '+(L+9)+' L'+(w*.7)+' '+(L-8),null,'#f8d0a7',1.87)
 gem(-1,L+26,w,1.86*w,.1)
 g.restore()
}
// All four joins belong to the same rotating belt. Only the suspended
// crystals below those joins move relative to it.
function fastenings(ink,s,cx,cy,tilt){
 const {g,draw,grad,within}=ink
 const lean=Math.min(1,Math.max(0,tilt/.58))
 const side=(k,x,y)=>{
  const span=k<0?linear(.91,.954,s.t):linear(.4,.866,s.t)
  const a=x*k*span,b=y*(1-.23*lean)
  return [a*Math.cos(tilt)-b*Math.sin(tilt),a*Math.sin(tilt)+b*Math.cos(tilt)]
 }
 function leather(k){
  const p=(x,y)=>side(k,x,y)
  const path='M'+p(17,5)+' Q'+p(42,9)+' '+p(54,15)+' Q'+p(61,16)+' '+p(70,37)+
    ' Q'+p(66,42)+' '+p(65,49)+' Q'+p(51,41)+' '+p(35,40)+' L'+p(16,18)+'Z'
  const seat=draw(path,grad(...p(65,14),...p(42,40),'#645a70','#564e61','#5b5367','#554f60'),'#a0848b75',1)
  within(seat,()=>{
   const top='M'+p(21,9)+' Q'+p(34,24)+' '+p(39,22)+' L'+p(61,15)
   const lower='M'+p(32,33)+' Q'+p(53,35)+' '+p(72,21)
   draw('M'+p(53,8)+' Q'+p(55,25)+' '+p(67,45)+' L'+p(74,24)+'Z','#4e455754')
   draw('M'+p(36,18)+' Q'+p(47,28)+' '+p(60,26)+' Q'+p(50,31)+' '+p(34,28)+'Z','#87718726')
   draw(top,null,'#514a5b',4.4)
   draw(top,null,'#f5cba5',2.65)
   draw(lower,null,'#bf94836a',2.6)
   draw(lower,null,'#efc39f',1.55)
   // Rounded gilt keeper and its tongue, both clipped to the leather.
   const keeper='M'+p(53,19)+' Q'+p(51,19)+' '+p(52,22)+' L'+p(54,27)+' Q'+p(55,30)+' '+p(58,29)+' L'+p(63,27)
   draw(keeper,null,'#51495d',3.2)
   draw(keeper,null,'#f6caa5',1.98)
   draw('M'+p(53,20)+' L'+p(55,26)+' M'+p(52,25)+' L'+p(56,24),null,'#ffddbd',1.31)
   draw('M'+p(59,36)+' L'+p(61,34)+' L'+p(63,36)+' L'+p(61,38)+'Z','#f8cda5','#c69b827e',.65)
  })
  const rim='M'+p(55,15)+' Q'+p(62,20)+' '+p(70,37)+' Q'+p(66,41)+' '+p(65,49)+' Q'+p(53,43)+' '+p(35,38)
  draw(rim,null,'#c6977f66',3.5)
  draw(rim,null,'#f7cda7',2.94)
  draw('M'+p(60,44)+' L'+p(65,36)+' L'+p(62,42)+' L'+p(53,39)+'Z',gold)
  draw('M'+p(37,38)+' Q'+p(55,40)+' '+p(64,48),null,'#e7b691',2.8)
  draw('M'+p(69,37)+' Q'+p(65,42)+' '+p(65,48)+' Q'+p(55,43)+' '+p(44,41),null,'#ffdeb8',1.15)
  return p(65,48)
 }
 // The underside overlaps the lower edge of the corset even in profile.
 g.save();g.translate(cx,cy)
 const skirt=[s.body[0]-cx,s.body[1]-cy]
 draw('M'+side(-1,43,5)+' Q0 6 '+side(1,35,8)+' L'+[skirt[0]+21,skirt[1]+23]+
   ' Q'+[skirt[0]-4,skirt[1]+18]+' '+[skirt[0]-21,skirt[1]+23]+'Z','#5c5366')
 // The ivory facing continues beneath the leather. Its free corner stays
 // sewn to the near skirt panel even as the buckle turns away from it.
 const edge=(x,y,X,Y)=>{ const [u,v]=s.at('front',x,y,X,Y);return [u-cx,v-cy] }
 const left=edge(614,169,568,87),low=edge(582,260,552,186)
 const hip=side(-1,66,38),hook=side(-1,43,18)
 const facing=draw('M'+hook+' L'+hip+' Q'+[hip[0]-3,hip[1]+3]+' '+left+
   ' L'+[left[0]-8,left[1]+12]+' Q'+[left[0]+23,left[1]+10]+' '+low+
   ' Q'+[low[0]+10,low[1]-20]+' '+side(-1,20,26)+'Z',
   grad(...hip,...low,'#d7cbe1','#efe6ef','#f2e8f1'))
 within(facing,()=>{
  draw('M'+side(-1,76,48)+' Q'+side(-1,48,43)+' '+side(-1,29,42)+' L'+side(-1,24,20)+' L'+side(-1,68,25)+'Z','#c6b9d474')
  draw('M'+side(-1,42,38)+' Q'+[low[0]+2,low[1]-23]+' '+low,null,'#e7d9e8',1.5)
 })
 draw('M'+side(-1,41,7)+' Q0 5 '+side(1,34,7)+' L'+side(1,47,23)+' Q0 17 '+side(-1,49,25)+'Z','#565061')
 const joins=[leather(-1),leather(1)]
 g.restore()
 return {side,joins,lean}
}
function sapphire(ink,x,y,a,w,h,ornate){
 const {g,draw,grad}=ink
 g.save();g.translate(x,y);g.rotate(a);g.scale(w,h)
 const setting=ornate?'M0 -1 Q.19 -.43 1 0 Q.23 .39 0 1 Q-.19 .42 -1 0 Q-.22 -.38 0 -1Z':'M0 -1 L1 0 L0 1 L-1 0Z'
 draw(setting,grad(-.9,-.65,.86,.75,'#f6cda9','#fdd7b0','#efbe95','#fad2af'),'#d09e8147',.052)
 draw('M0 -.94 Q-.24 -.38 -.94 0 L-.66 .015 L0 -.7Z M0 .97 L.02 .68 L.71 0 L.94 0Z','#ffe2baab')
 draw('M0 -.73 L.7 0 L0 .74 L-.7 0Z','#366de2','#d4a37c55',.035)
 draw('M0 -.67 L.6 -.018 L-.2 .2 L-.61 -.04Z',grad(-.52,-.3,.5,.02,'#6ea9ff','#4488ff','#3278f5'))
 draw('M-.645 0 L-.065 .03 L.63 0 L0 .7Z','#346ce8')
 draw('M-.065 .028 L.62 0 L0 .68Z','#427dee')
 draw('M0 -.66 L.57 -.023 L.11 -.12Z','#3675e7')
 draw('M-.64 0 L-.09 -.1 L.49 -.018 L-.14 .044Z','#9ad1ff94')
 draw('M-.47 -.064 L-.28 -.19 L-.2 -.065 L-.33 .056Z M.2 .43 L.52 .09 L.31 .36Z','#dcfaff6d')
 g.restore()
}
// Hooks follow the outside of each thigh band, with the tassels suspended
// below. The blade, front panel, and free ends of the sash pass in front.
export function pendants(ink,s,legs){
 const {draw,grad}=ink
 const lead=arc(s.n,[0,7,13,21,32,39,49,57,65,71],[.34,.42,.35,.45,.38,.29,.15,.22,.17,.173])
 const lag=arc(s.n,[0,7,13,21,32,39,49,57,65,71],[-.095,-.12,-.14,-.04,.08,.03,-.159,-.082,-.12,-.126])
 for(const [j,{T,K}] of legs.entries()){
  const q=j?1:-1
  const theta=Math.atan2(K[0]-T[0],K[1]-T[1])
  const rx=Math.cos(theta),ry=-Math.sin(theta)
  const point=(t,x=0)=>[linear(T[0],K[0],t)+rx*q*x,linear(T[1],K[1],t)+ry*q*x]
  const A=point(.124,j?28:26),B=point(.32,28),D=point(j?.525:.574,j?32:21.25)
  const width=j?.75+.25*s.t:1
  const tie='M'+A+' Q'+B+' '+D
  draw(tie,null,'#6c546457',2.9)
  draw(tie,null,'#eabd97',1.46)
  const bridge=[A[0]+q*2,A[1]+10]
  draw('M'+point(.055,27)+' L'+point(.113,23)+' L'+bridge+' L'+point(.113,31)+'Z',
   grad(...point(.055,26),...bridge,'#efbd93','#fcdfbd','#f7c9a0'),'#d9977466',1)
  draw('M'+point(.056,26)+' L'+point(.117,25)+' L'+bridge,null,'#fff3db',1.16)
  medal(ink,...D,j?lag:lead,width)
 }
}
export function sash(ink,s) {
 const {n,t}=s,{draw,grad,gem,star,g,within}=ink
 const [bx,by]=s.body
 const [u,v]=curve(s.phase,[[0,23,17],[18,40,8],[39,21,-10],[49,16,-14],[71,10,-18]])
 const [cx,cy]=s.buckle??[bx+u,by+v]
 const tilt=s.tilt??curve(s.phase,[[0,.51],[18,.36],[39,.16],[49,.016],[71,0]])
 const {side,joins,lean}=fastenings(ink,s,cx,cy,tilt)
 const slide=arc(n,[0,5,10,16,21,27,33,39,44,49,53,59,64,71],[0,-7,-13,-26,-18,-12,-5,-9,-13,1,5,2,.5,0])
 returning(ink,n,cx,cy,slide)
 const fx=linear(-13,6,t)+slide,fy=linear(244,302,t)
 const drop=linear(-4,5,t)
 g.save();g.translate(cx,cy)
 const panel=draw('M'+side(-1,30,13)+' Q-3 14 '+side(1,34,13)+' Q'+[36-12*lean,56]+' 37 148 L24 175 L4 156 L-12 174 L-27 149 Q-27 56 -32 40 Z','#f3e8ef',gold,2.1)
 within(panel,()=>{
  draw('M-17 20 L-20 148 L-12 169 L-12 138 L-8 26 L16 14 L30 165 L37 147 L20 7Z','#ede3ed')
  draw('M-16 65 L-21 146 L-11 162 L-11 136 L-8 119Z M28 105 L31 154 L28 169 L21 114Z','#dacedf')
  draw('M-27 117 L-18 130 L-11 112 L1 132 L10 119 L27 127 L36 113 M-26 135 L-20 145 L-17 166 L-10 145 M37 130 L29 141 L29 153 L23 165',null,'#f7cdaa',1.7)
  draw('M-17 55 L-12 76 L-17 92 L-21 79Z M27 48 L31 78 L27 91 L21 72Z','#f6eef3')
 })
 draw('M-21 146 L-11 146 M-16 137 L-16 154 M-21 141 L-12 152 M-21 152 L-12 141 M25 142 L36 142 M30 131 L30 152 M25 137 L36 148 M25 148 L36 137',null,gold,1.6)
 g.save()
 g.rotate(-Math.atan2(fx,fy))
 const q=(y)=>y*fy
 const d='M-7 6 L7 6 Q16 '+q(.64)+' 18 '+(fy-9)+' L0 '+(fy+13)+' L-18 '+(fy-9)+' Q-11 '+q(.42)+' -7 6Z'
 const base=draw(d,grad(-8,5,12,fy,'#564a82','#665b9c','#6a609f'),gold,1.5)
 within(base,()=>{
  draw('M-11 84 L16 135 L17 '+(fy-9)+' L2 '+(fy-13)+'Z','#8373aa3e')
  draw('M-11 27 Q-6 149 -13 303 M10 27 Q6 149 14 303',null,'#e6bb9929',.82)
  draw('M0 6 L0 '+(fy-19)+' M-10 40 L0 46 L9 40 M-12 131 L0 145 L14 131 M0 106 L5 112 L10 117 L7 120 L8 126 L2 129 L0 135 L-4 129 L-9 126 L-8 119 L-12 116 L-6 112Z',null,gold,1.32)
  draw('M-6 117 C-15 116 -9 107 -4 110 Q0 110 -1 115 Q3 109 5 110 C12 111 9 119 6 119 M-8 129 Q-5 138 0 138 Q5 138 9 130',null,'#f6cba398',1.52)
  draw('M-12 128 Q-9 133 0 139 Q-7 132 -8 123 L-10 117Z M5 117 L8 116 L7 121 L4 125Z','#ae86a220')
  draw('M-13 130 L0 144 L14 130 M-9 117 L0 111 L9 117 M-5 113 L0 119 L5 113 M-8 125 L-5 123 L-5 117 M8 125 L5 123 L5 117',null,'#f6cda477',1.1)
  draw('M-3 4 L0 -2 L4 5 L0 10Z M-3 41 L0 37 L5 42 L0 46Z M-4 101 L0 95 L4 101 L0 105Z',gold)
 })
 draw('M-11 '+(fy-18)+' L1 '+(fy+.8)+' L13 '+(fy-18)+' M-9 '+(fy-5)+' L0 '+(fy+6)+' L10 '+(fy-6),null,'#f4c79a8d',1.14)
 star(0,fy-31,19,14,.06)
 g.translate(0,fy);g.rotate(.0015*slide);g.translate(0,-fy)
 draw('M-8 '+(fy+1)+' l-8 15 l10 9 l8 -14 l10 14 l6 -7 l-8 -16 M-10 '+(fy+4)+' l11 16 l10 -16',null,gold,3.1)
 draw('M-13 '+(fy+20)+' l13 -12 l13 12 l-13 36Z','#f5ca9d','#d8a88768',1.18)
 draw('M-14 '+(fy+12)+' l14 16 l14 -16 M-9 '+(fy+5)+' l-6 9 l-4 1 l2 4 l-3 5 M9 '+(fy+5)+' l6 9 l4 1 l-2 4 l3 5',null,'#f7cda6',2.33)
 gem(1,fy+28+drop,16,28,-.035)
 g.restore()
 for(const k of [-1,1]){
  const p=(x,y)=>side(k,x,y)
  const width=k<0?1:linear(.62,1,t)
  const x=linear(k<0?-29:15,k*28-1,t)
  const y=linear(k<0?35:52,45.5,t)
  const endX=x+k*6.3, endY=110
  const lip='M'+p(24,9)+' Q'+p(34,19)+' '+p(40,21)+' Q'+p(37,31)+' '+[x+9*k*width,y-6]+
    ' Q'+[x+4*k,y-3]+' '+[x,y]+' Q'+p(19,28)+' '+p(24,9)+'Z'
  const ear=draw(lip,grad(...p(38,14),...p(24,40),'#f4e9ef','#e4d6e6','#c7bdd6'),'#f6c8a1',2.2)
  within(ear,()=>{
   draw('M'+p(24,11)+' Q'+p(35,28)+' '+[x,y-2]+' L'+p(19,19)+'Z','#f3e7ee')
   draw('M'+p(37,21)+' Q'+p(32,20)+' '+p(36,39),null,'#ffdfb5',1.7)
  })
  const link='M'+p(25,15)+' Q'+[x+3*k,y-17]+' '+[x,y-7]
  draw(link,null,'#c2917160',3)
  draw(link,null,'#fcd8ad',1.9)
  const wire='M'+[x,y+6]+' Q'+[x+1.7*k,y+40]+' '+[endX,endY-9]
  draw(wire,null,'#c9997480',2.5)
  draw(wire,null,'#ffdbb0',1.57)
  draw('M'+[endX-k,endY-22]+' l2.9 4 l-2.9 4 l-2.9 -4Z','#ffe0bb','#c9957863',1.02)
  // Flared four-way gold keeper fitted over each strap.
  const Y=[x,y]
  const cuff='M'+p(45,38)+' Q'+p(37,35)+' '+p(29,18)+' Q'+p(32,34)+' '+[x-11*k*width,y]+' Q'+[x-4*k*width,y+4]+' '+[x+k*width,y+20]+' Q'+[x+6*k*width,y+4]+' '+p(48,42)+'Z'
  draw(cuff,grad(...p(48,35),...Y,'#f8d2b1','#f4c499','#ffddba'),'#d3a08084',.92)
  draw('M'+p(43,39)+' L'+p(34,38)+' L'+p(32,26)+'Z','#fff0dd')
  draw('M'+p(38,40)+' L'+[x+8*k*width,y+4]+' L'+[x+3*k*width,y+12]+'Z','#fff0dd')
  sapphire(ink,x,y,-k*.078,12.85*width,16.6,true)
  sapphire(ink,endX,endY,-k*.065,10.5*width,16.4,false)
 }
 const ox=linear(-79,-73,t),oy=linear(14,72,t)
 draw('M'+joins[0]+' Q'+[ox+6,oy-17]+' '+[ox,oy],null,'#c7957780',3.5)
 draw('M'+joins[0]+' Q'+[ox+6,oy-17]+' '+[ox,oy],null,'#f7cba8',2.12)
 sapphire(ink,ox,oy,.53,11.9,17,false)
 // Far hip jewel clears the brocade only as the pelvis finishes turning.
 const exposure=smooth((t-.51)/.46)
 if(exposure>0){
  const jx=linear(28,101,t)+.24*slide,jy=linear(130,184,t)
  const root=joins[1]
  const point=[jx-7*exposure,jy-17*exposure]
  draw('M'+root+' Q'+[jx-20,jy-82]+' '+point,null,'#f5c9a4',2.03*exposure)
  g.save();g.translate(...point);g.scale(exposure,exposure)
  draw('M0 0 L-6 -3 L-2 -8 L4 -6 L8 1 L4 9Z','#f9d9b7',gold,1.21)
  g.restore()
  sapphire(ink,jx,jy,-.22,12*exposure,20*exposure,false)
 }
 g.restore()
}
