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
 draw(path,grad(-w,0,w,4,'#4d4279','#675d96','#594d83'),'#edbf94',1.3)
 draw('M-14 19 Q-6 106 0 '+(L-16),null,'#f5c995',.97)
 star(.2,L-34,w*1.2,w*.88,-.15)
 draw('M'+(-w*.76)+' '+(L-12)+' l-2 20 L0 '+(L+19)+' L'+(w*.82)+' '+(L+6)+' L'+(w*.77)+' '+(L-12)+' M'+(-w*.71)+' '+(L-8)+' L0 '+(L+9)+' L'+(w*.7)+' '+(L-8),null,'#ffd3a0',1.87)
 gem(-1,L+26,w,1.86*w,.1)
 g.restore()
}
// All four joins belong to the same rotating belt. Only the suspended
// crystals below those joins move relative to it.
function fastenings(ink,s,cx,cy,tilt){
 const {g,draw,grad,within}=ink
 const lean=Math.min(1,Math.max(0,tilt/.58))
 const side=(k,x,y)=>{
  const span=k<0?linear(.91,1,s.t):linear(.4,.81,s.t)
  const a=x*k*span,b=y*(1-.23*lean)
  return [a*Math.cos(tilt)-b*Math.sin(tilt),a*Math.sin(tilt)+b*Math.cos(tilt)]
 }
 function leather(k){
  const p=(x,y)=>side(k,x,y)
  const path='M'+p(17,5)+' Q'+p(42,9)+' '+p(54,15)+' Q'+p(61,16)+' '+p(70,37)+
    ' Q'+p(66,42)+' '+p(65,49)+' Q'+p(52,42)+' '+p(35,38)+' L'+p(16,18)+'Z'
  const seat=draw(path,grad(...p(65,14),...p(42,40),'#65566d','#443a50','#514659','#463c51'),'#8e7180',1)
  within(seat,()=>{
   const top='M'+p(21,9)+' Q'+p(34,24)+' '+p(39,22)+' L'+p(61,15)
   const lower='M'+p(32,33)+' Q'+p(53,35)+' '+p(72,21)
   draw('M'+p(53,8)+' Q'+p(55,25)+' '+p(67,45)+' L'+p(74,24)+'Z','#32283e9a')
   draw('M'+p(36,18)+' Q'+p(47,28)+' '+p(60,26)+' Q'+p(50,31)+' '+p(34,28)+'Z','#87718759')
   draw(top,null,'#32283e',4.4)
   draw(top,null,'#ffcd94',2.65)
   draw(lower,null,'#a77963',2.6)
   draw(lower,null,'#efc28f',1.55)
   // Rounded gilt keeper and its tongue, both clipped to the leather.
   const keeper='M'+p(53,19)+' Q'+p(51,19)+' '+p(52,22)+' L'+p(54,27)+' Q'+p(55,30)+' '+p(58,29)+' L'+p(63,27)
   draw(keeper,null,'#25192e',3.2)
   draw(keeper,null,'#f5c590',1.98)
   draw('M'+p(53,20)+' L'+p(55,26)+' M'+p(52,25)+' L'+p(56,24),null,'#ffe4b7',1.31)
   draw('M'+p(59,36)+' L'+p(61,34)+' L'+p(63,36)+' L'+p(61,38)+'Z','#ffdb99','#b98f68',.65)
  })
  const rim='M'+p(55,15)+' Q'+p(62,20)+' '+p(70,37)+' Q'+p(66,41)+' '+p(65,49)+' Q'+p(53,43)+' '+p(35,38)
  draw(rim,null,'#b77d64',3.5)
  draw(rim,null,'#f4c692',2.5)
  draw('M'+p(69,37)+' Q'+p(65,42)+' '+p(65,48)+' Q'+p(55,43)+' '+p(44,41),null,'#ffe8b9',1.15)
  return p(65,48)
 }
 // The underside overlaps the lower edge of the corset even in profile.
 g.save();g.translate(cx,cy)
 const skirt=[s.body[0]-cx,s.body[1]-cy]
 draw('M'+side(-1,43,5)+' Q0 6 '+side(1,35,8)+' L'+[skirt[0]+21,skirt[1]+23]+
   ' Q'+[skirt[0]-4,skirt[1]+18]+' '+[skirt[0]-21,skirt[1]+23]+'Z','#50465c')
 // The ivory facing continues beneath the leather. Its free corner stays
 // sewn to the near skirt panel even as the buckle turns away from it.
 const edge=(x,y,X,Y)=>{ const [u,v]=s.at('front',x,y,X,Y);return [u-cx,v-cy] }
 const left=edge(614,169,568,87),low=edge(582,260,552,186)
 const hip=side(-1,66,38),hook=side(-1,43,18)
 const facing=draw('M'+hook+' L'+hip+' Q'+[hip[0]-3,hip[1]+3]+' '+left+
   ' L'+[left[0]-8,left[1]+12]+' Q'+[left[0]+23,left[1]+10]+' '+low+
   ' Q'+[low[0]+10,low[1]-20]+' '+side(-1,20,26)+'Z',
   grad(...hip,...low,'#d3c4e0','#efe6ef','#f2e8f1'))
 within(facing,()=>{
  draw('M'+side(-1,76,48)+' Q'+side(-1,48,43)+' '+side(-1,29,42)+' L'+side(-1,24,20)+' L'+side(-1,68,25)+'Z','#b9a7c890')
  draw('M'+side(-1,42,38)+' Q'+[low[0]+2,low[1]-23]+' '+low,null,'#e7d9e8',1.5)
 })
 draw('M'+side(-1,41,7)+' Q0 5 '+side(1,34,7)+' L'+side(1,47,23)+' Q0 17 '+side(-1,49,25)+'Z','#473d51')
 const joins=[leather(-1),leather(1)]
 g.restore()
 return {side,joins,lean}
}
function sapphire(ink,x,y,a,w,h,ornate){
 const {g,draw,grad}=ink
 g.save();g.translate(x,y);g.rotate(a);g.scale(w,h)
 const setting=ornate?'M0 -1 Q.19 -.43 1 0 Q.23 .39 0 1 Q-.19 .42 -1 0 Q-.22 -.38 0 -1Z':'M0 -1 L1 0 L0 1 L-1 0Z'
 draw(setting,grad(-.9,-.65,.86,.75,'#f8cf99','#fcdfae','#d69862','#ffe1a9'),'#b47c63',.052)
 draw('M0 -.94 Q-.24 -.38 -.94 0 L-.66 .015 L0 -.7Z M0 .97 L.02 .68 L.71 0 L.94 0Z','#ffebbd')
 draw('M0 -.73 L.7 0 L0 .74 L-.7 0Z','#214caf','#a87455',.035)
 draw('M0 -.67 L.6 -.018 L-.2 .2 L-.61 -.04Z',grad(-.52,-.3,.5,.02,'#84d2ff','#36a0ff','#2c69ef'))
 draw('M-.645 0 L-.065 .03 L.63 0 L0 .7Z','#245ae2')
 draw('M-.065 .028 L.62 0 L0 .68Z','#387ff6')
 draw('M0 -.66 L.57 -.023 L.11 -.12Z','#3270e6')
 draw('M-.64 0 L-.09 -.1 L.49 -.018 L-.14 .044Z','#8ed4ff')
 draw('M-.47 -.064 L-.28 -.19 L-.2 -.065 L-.33 .056Z M.2 .43 L.52 .09 L.31 .36Z','#ddf6ff')
 g.restore()
}
export function sash(ink,s) {
 const {n,t}=s,{draw,grad,gem,star,g,within}=ink
 const [bx,by]=s.body
 const [u,v]=curve(s.phase,[[0,23,17],[18,40,8],[39,21,-10],[49,16,-14],[71,10,-18]])
 const [cx,cy]=s.buckle??[bx+u,by+v]
 const tilt=s.tilt??curve(s.phase,[[0,.51],[18,.36],[39,.16],[49,.016],[71,0]])
 const {side,joins,lean}=fastenings(ink,s,cx,cy,tilt)
 const slide=arc(n,[0,5,10,16,21,27,33,39,44,49,53,59,64,71],[0,-7,-13,-26,-18,-12,-5,-9,-13,1,5,2,.5,0])
 // Pendant on each side swings separately from the cloth.
 for(const k of [-1,1]){
  const span=k<0?1:smooth((t-.06)/.46)
  const x0=cx+k*26*span,y0=cy+14
  const x1=cx+linear(-10+slide,(k<0?linear(-157,-98,t):linear(4,82,t))+slide*(k<0?.84:.33),span)
  const y1=cy+linear(k<0?201:182,k<0?290:293,t)
  g.save()
  draw('M'+[x0,y0]+' Q'+[linear(x0,x1,.58)+k*9,linear(y0,y1,.59)]+' '+[x1,y1],null,'#eab98a',1.66)
  medal(ink,x1,y1,linear(k<0?.39:-.18,k<0?.19:-.105,t)-slide*.004,Math.max(.1,span))
  g.restore()
 }
 returning(ink,n,cx,cy,slide)
 const fx=linear(-13,8,t)+slide,fy=linear(244,302,t)
 const drop=linear(-4,5,t)
 g.save();g.translate(cx,cy)
 const panel=draw('M'+side(-1,27,11)+' Q-3 15 '+side(1,30,11)+' Q'+[25-9*lean,44]+' 37 148 L24 175 L4 156 L-12 174 L-26 149 Z','#faf1ef',gold,2.1)
 within(panel,()=>{
  draw('M-17 20 L-20 148 L-12 169 L-12 138 L-8 26 L16 14 L30 165 L37 147 L20 7Z','#ede1e9')
  draw('M-16 65 L-21 146 L-11 162 L-11 136 L-8 119Z M28 105 L31 154 L28 169 L21 114Z','#d8c9de')
  draw('M-27 117 L-18 130 L-11 112 L1 132 L10 119 L27 127 L36 113 M-26 135 L-20 145 L-17 166 L-10 145 M37 130 L29 141 L29 153 L23 165',null,'#ffe3b5',1.7)
  draw('M-17 55 L-12 76 L-17 92 L-21 79Z M27 48 L31 78 L27 91 L21 72Z','#fcf6f6')
 })
 draw('M-21 146 L-11 146 M-16 137 L-16 154 M-21 141 L-12 152 M-21 152 L-12 141 M25 142 L36 142 M30 131 L30 152 M25 137 L36 148 M25 148 L36 137',null,gold,1.6)
 g.save()
 g.rotate(-Math.atan2(fx,fy))
 const q=(y)=>y*fy
 const d='M-7 6 L7 6 Q16 '+q(.64)+' 18 '+(fy-9)+' L0 '+(fy+13)+' L-18 '+(fy-9)+' Q-11 '+q(.42)+' -7 6Z'
 const base=draw(d,grad(-8,5,12,fy,'#493e73','#554a90','#504686'),gold,1.5)
 within(base,()=>{
  draw('M-11 84 L16 135 L17 '+(fy-9)+' L2 '+(fy-13)+'Z','#8373aa54')
  draw('M-11 27 Q-6 149 -13 303 M10 27 Q6 149 14 303',null,'#e6bb9955',.82)
  draw('M0 6 L0 '+(fy-19)+' M-10 40 L0 46 L9 40 M-12 131 L0 145 L14 131 M0 106 L5 112 L10 117 L7 120 L8 126 L2 129 L0 135 L-4 129 L-9 126 L-8 119 L-12 116 L-6 112Z',null,gold,1.65)
  draw('M-6 117 C-15 116 -9 107 -4 110 Q0 110 -1 115 Q3 109 5 110 C12 111 9 119 6 119 M-8 129 Q-5 138 0 138 Q5 138 9 130',null,'#f4bc88',1.52)
  draw('M-12 128 Q-9 133 0 139 Q-7 132 -8 123 L-10 117Z M5 117 L8 116 L7 121 L4 125Z','#ae86a24c')
  draw('M-13 130 L0 144 L14 130 M-9 117 L0 111 L9 117 M-5 113 L0 119 L5 113 M-8 125 L-5 123 L-5 117 M8 125 L5 123 L5 117',null,'#f5ca9c',1.1)
  draw('M-3 4 L0 -2 L4 5 L0 10Z M-3 41 L0 37 L5 42 L0 46Z M-4 101 L0 95 L4 101 L0 105Z',gold)
 })
 draw('M-11 '+(fy-18)+' L1 '+(fy+.8)+' L13 '+(fy-18)+' M-9 '+(fy-5)+' L0 '+(fy+6)+' L10 '+(fy-6),null,'#f7c79c',1.14)
 star(0,fy-31,18,14,.06)
 g.translate(0,fy);g.rotate(.0015*slide);g.translate(0,-fy)
 draw('M-8 '+(fy+1)+' l-8 15 l10 9 l8 -14 l10 14 l6 -7 l-8 -16 M-10 '+(fy+4)+' l11 16 l10 -16',null,gold,3.1)
 draw('M-13 '+(fy+20)+' l13 -12 l13 12 l-13 36Z','#efbf8b','#d29e71',1.18)
 draw('M-14 '+(fy+12)+' l14 16 l14 -16 M-9 '+(fy+5)+' l-6 9 l-4 1 l2 4 l-3 5 M9 '+(fy+5)+' l6 9 l4 1 l-2 4 l3 5',null,'#f9d4a8',2.33)
 gem(1,fy+28+drop,16,28,-.035)
 g.restore()
 for(const k of [-1,1]){
  const p=(x,y)=>side(k,x,y)
  const width=k<0?1:linear(.62,1,t)
  const x=linear(k<0?-29:15,k*28,t)
  const y=linear(k<0?35:52,44,t)
  const endX=x+k*7, endY=110
  const lip='M'+p(24,9)+' Q'+p(34,19)+' '+p(40,21)+' Q'+p(37,31)+' '+[x+9*k*width,y-6]+
    ' Q'+[x+4*k,y-3]+' '+[x,y]+' Q'+p(19,28)+' '+p(24,9)+'Z'
  const ear=draw(lip,grad(...p(38,14),...p(24,40),'#fff4e9','#e0d1e1','#c4b5cf'),'#e9b781',2.2)
  within(ear,()=>{
   draw('M'+p(24,11)+' Q'+p(35,28)+' '+[x,y-2]+' L'+p(19,19)+'Z','#f7ebe7')
   draw('M'+p(37,21)+' Q'+p(32,20)+' '+p(36,39),null,'#ffead2',1.7)
  })
  const link='M'+p(25,15)+' Q'+[x+3*k,y-17]+' '+[x,y-7]
  draw(link,null,'#bd8768',3)
  draw(link,null,'#ffe1ab',1.9)
  const wire='M'+[x,y+6]+' Q'+[x+1.7*k,y+40]+' '+[endX,endY-9]
  draw(wire,null,'#b8886c',2.5)
  draw(wire,null,'#ffddaa',1.57)
  draw('M'+[endX-k,endY-22]+' l2.9 4 l-2.9 4 l-2.9 -4Z','#ffe8b4','#c18d6a',1.02)
  sapphire(ink,x,y,-k*.078,12.2*width,17.3,true)
  sapphire(ink,endX,endY,-k*.065,10.5*width,16.4,false)
 }
 const ox=linear(-79,-77,t),oy=linear(14,73,t)
 draw('M'+joins[0]+' Q'+[ox+6,oy-17]+' '+[ox,oy],null,'#c28f70',3.5)
 draw('M'+joins[0]+' Q'+[ox+6,oy-17]+' '+[ox,oy],null,'#ffd9a5',2.12)
 sapphire(ink,ox,oy,.53,11.9,17,false)
 // Far hip jewel clears the brocade only as the pelvis finishes turning.
 const exposure=smooth((t-.51)/.46)
 if(exposure>0){
  const jx=linear(28,101,t)+.24*slide,jy=linear(130,184,t)
  const root=joins[1]
  const point=[jx-7*exposure,jy-17*exposure]
  draw('M'+root+' Q'+[jx-20,jy-82]+' '+point,null,'#f4c99a',2.03*exposure)
  g.save();g.translate(...point);g.scale(exposure,exposure)
  draw('M0 0 L-6 -3 L-2 -8 L4 -6 L8 1 L4 9Z','#fbedd8',gold,1.21)
  g.restore()
  sapphire(ink,jx,jy,-.22,12*exposure,20*exposure,false)
 }
 g.restore()
}
