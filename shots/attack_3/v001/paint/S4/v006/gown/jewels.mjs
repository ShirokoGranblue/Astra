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
export function sash(ink,s) {
 const {n,t}=s,{draw,grad,gem,star,g,within}=ink
 const [bx,by]=s.body
 const [u,v]=curve(s.phase,[[0,23,17],[18,40,8],[39,21,-10],[49,16,-14],[71,10,-18]])
 const cx=bx+u,cy=by+v
 draw('M'+[bx-39,by-21]+' L'+[bx+36,by-21]+' L'+[cx+15,cy+29]+' L'+[bx-30,by+24]+'Z','#494055')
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
 const panel=draw('M-27 5 L25 5 L37 148 L24 175 L4 156 L-12 174 L-26 149 Z','#faf1ef',gold,2.1)
 draw('M-17 20 L-20 148 L-12 169 L-12 138 L-8 26 L16 14 L30 165 L37 147 L20 7Z','#ede1e9')
 within(panel,()=>{
  draw('M-16 65 L-21 146 L-11 162 L-11 136 L-8 119Z M28 105 L31 154 L28 169 L21 114Z','#d8c9de')
  draw('M-27 117 L-18 130 L-11 112 L1 132 L10 119 L27 127 L36 113 M-26 135 L-20 145 L-17 166 L-10 145 M37 130 L29 141 L29 153 L23 165',null,'#ffe3b5',1.7)
  draw('M-17 55 L-12 76 L-17 92 L-21 79Z M27 48 L31 78 L27 91 L21 72Z','#fcf6f6')
 })
 draw('M-21 146 L-11 146 M-16 137 L-16 154 M-21 141 L-12 152 M-21 152 L-12 141 M25 142 L36 142 M30 131 L30 152 M25 137 L36 148 M25 148 L36 137',null,gold,1.6)
 g.save()
 g.rotate(-Math.atan2(fx,fy))
 const q=(y)=>y*fy
 const d='M-7 6 L7 6 Q16 '+q(.64)+' 18 '+(fy-9)+' L0 '+(fy+13)+' L-18 '+(fy-9)+' Q-11 '+q(.42)+' -7 6Z'
 const base=draw(d,grad(-8,5,12,fy,'#5d5189','#675993','#5f538f'),gold,1.5)
 within(base,()=>{
  draw('M-11 84 L16 135 L17 '+(fy-9)+' L2 '+(fy-13)+'Z','#8373aa54')
  draw('M-11 27 Q-6 149 -13 303 M10 27 Q6 149 14 303',null,'#e6bb9955',.82)
  draw('M0 6 L0 '+(fy-19)+' M-10 40 L0 46 L9 40 M-12 131 L0 145 L14 131 M0 106 L5 112 L10 117 L7 120 L8 126 L2 129 L0 135 L-4 129 L-9 126 L-8 119 L-12 116 L-6 112Z',null,gold,1.65)
  draw('M-13 130 L0 144 L14 130 M-9 117 L0 111 L9 117 M-5 113 L0 119 L5 113 M-8 125 L-5 123 L-5 117 M8 125 L5 123 L5 117',null,'#f5ca9c',1.1)
  draw('M-3 4 L0 -2 L4 5 L0 10Z M-3 41 L0 37 L5 42 L0 46Z M-4 101 L0 95 L4 101 L0 105Z',gold)
 })
 star(0,fy-31,18,14,.06)
 g.translate(0,fy);g.rotate(.0015*slide);g.translate(0,-fy)
 draw('M-8 '+(fy+1)+' l-8 15 l10 9 l8 -14 l10 14 l6 -7 l-8 -16 M-10 '+(fy+4)+' l11 16 l10 -16',null,gold,3.1)
 draw('M-13 '+(fy+20)+' l13 -12 l13 12 l-13 36Z','#efbf8b','#d29e71',1.18)
 draw('M-14 '+(fy+12)+' l14 16 l14 -16 M-9 '+(fy+5)+' l-6 9 l-4 1 l2 4 l-3 5 M9 '+(fy+5)+' l6 9 l4 1 l-2 4 l3 5',null,'#f9d4a8',2.33)
 gem(1,fy+28+drop,16,28,-.035)
 g.restore()
 for(const k of [-1,1]){
  const h=k<0?linear(-70,-52,t):linear(14,39,t)
  const x=k*28,trim=k<0?linear(-34,15,t):linear(4,14,t)
  draw('M'+[x,8]+' L'+[h,trim]+' l'+(k*17)+' 19 L'+[h,32]+'Z','#554a5d',gold,2.5)
  draw('M'+[x,16]+' L'+[h,trim+13]+' l'+k*10+' 12 M'+[h-1,trim+1]+' l'+k*-9+' 22',null,gold,2)
  draw('M'+[x,10]+' L'+[h,trim+7]+' l'+(k*8)+' 15 L'+[x,21]+'Z','#493d53')
  draw('M'+[x,11]+' L'+[h,trim+10]+' l'+(k*8)+' 13 L'+[x,23]+'Z',null,'#d9ad87',1.9)
  draw('M'+[h+2*k,trim+10]+' l'+k*5+' 5 l'+k*2+' -3',null,'#dfb589',1.7)
  if(k===1){g.save();g.translate(x-4+4*t,0);g.scale(.57+.43*t,1);g.translate(-x,0)}
  draw('M'+[x,10]+' l-12 19 l12 27 l12 -27Z','#fff4ed',gold,2.3)
  draw('M'+[x,20]+' l-9 8 l9 14 l9 -14Z','#e0d5e7','#ffe3b6',1.2)
  draw('M'+[x,41]+' l-6 14 l6 14 l6 -14 Z M'+[x+k*7,83]+' l-7 15 l7 14 l7 -14 Z',null,gold,1.7)
  draw('M'+[x,43]+' l'+k*7+' 67',null,'#e9b889',1.5)
  gem(x,43,11.6,18,-k*.16)
  gem(x+k*7,110,11.1,17,-k*.16)
  if(k===1)g.restore()
 }
 const ox=linear(-79,-77,t),oy=linear(14,73,t)
 draw('M'+[ox,oy]+' l-12 18 L-38 13 L-50 21 L-52 17 L-30 4 M'+[ox,oy]+' l14 -25 L-42 12',null,'#f3c391',2)
 gem(ox,oy,11.9,17,.53)
 // Far hip jewel clears the brocade only as the pelvis finishes turning.
 const exposure=smooth((t-.51)/.46)
 if(exposure>0){
  const jx=linear(28,101,t)+.24*slide,jy=linear(130,184,t)
  const root=[linear(18,47,t),38]
  const point=[jx-7*exposure,jy-17*exposure]
  draw('M'+root+' Q'+[jx-20,jy-82]+' '+point,null,'#f4c99a',2.03*exposure)
  g.save();g.translate(...point);g.scale(exposure,exposure)
  draw('M0 0 L-6 -3 L-2 -8 L4 -6 L8 1 L4 9Z','#fbedd8',gold,1.21)
  g.restore()
  gem(jx,jy,12*exposure,20*exposure,-.22)
 }
 g.restore()
}
