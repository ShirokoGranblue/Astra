import {gold,white,linear,arc} from './seams.mjs'
import {curve} from '../pose.mjs'
import {smooth} from '../../../S1/v007/ink.mjs'
function medal(ink,x,y,angle,span) {
 const {g,draw,gem}=ink
 g.save();g.translate(x,y);g.rotate(angle);g.scale(span,1)
 draw('M-9 15 L-1 5 L10 13 L14 47 L0 66 L-14 50Z',white,gold,3)
 draw('M-11 21 L-5 25 L-4 50 L-2 58 L-14 50Z','#e0d4e7')
 draw('M0 10 L-6 18 L0 23 L6 18Z M0 23 L0 65 M-10 14 L-14 25 M9 15 L14 25 M-6 13 L-6 5 L5 5 L6 14',null,gold,1.9)
 gem(0,0,9.2,11,.04)
 g.restore()
}
export function sash(ink,s) {
 const {n,t}=s,{draw,grad,gem,star,g,within}=ink
 const [cx,cy]=curve(n,[[0,683,185],[7,686,182],[13,707,158],[18,720,144],[25,714,122],[31,700,107],[39,691,94],[44,672,85],[49,634,62],[55,622,51],[62,619,47],[71,620,48]])
 const [bx,by]=s.body
 draw('M'+[bx-39,by-21]+' L'+[bx+36,by-21]+' L'+[cx+15,cy+29]+' L'+[bx-30,by+24]+'Z','#494055')
 const slide=arc(n,[0,5,10,16,21,27,33,39,44,49,53,59,64,71],[0,-7,-13,-26,-18,-12,-5,-9,-16,2,6,4,2,0])
 // Pendant on each side swings separately from the cloth.
 for(const k of [-1,1]){
  const span=k<0?1:smooth((t-.06)/.46)
  const x0=cx+k*26*span,y0=cy+14
  const x1=cx+linear(-10+slide,(k<0?linear(-157,-99,t):linear(4,83,t))+slide*(k<0?.84:.33),span)
  const y1=cy+linear(k<0?193:210,k<0?290:293,t)
  g.save()
  draw('M'+[x0,y0]+' Q'+[linear(x0,x1,.58)+k*9,linear(y0,y1,.59)]+' '+[x1,y1],null,'#eab98a',1.66)
  medal(ink,x1,y1,linear(k<0?.39:-.18,k<0?.17:-.08,t)-slide*.004,Math.max(.1,span))
  g.restore()
 }
 const fx=linear(-12,7,t)+slide,fy=linear(243,303,t)
 const drop=linear(2,7,t)
 g.save();g.translate(cx,cy)
 draw('M-27 5 L25 5 L37 148 L24 175 L4 156 L-12 174 L-26 149 Z','#faf1ef',gold,2.1)
 draw('M-17 20 L-20 148 L-12 169 L-12 138 L-8 26 L16 14 L30 165 L37 147 L20 7Z','#ede1e9')
 draw('M-21 146 L-11 146 M-16 137 L-16 154 M-21 141 L-12 152 M-21 152 L-12 141 M25 142 L36 142 M30 131 L30 152 M25 137 L36 148 M25 148 L36 137',null,gold,1.6)
 g.save()
 g.rotate(-Math.atan2(fx,fy))
 const q=(y)=>y*fy
 const d='M-7 6 L7 6 Q16 '+q(.64)+' 18 '+(fy-9)+' L0 '+(fy+13)+' L-18 '+(fy-9)+' Q-11 '+q(.42)+' -7 6Z'
 const base=draw(d,grad(-8,5,12,fy,'#5d5189','#675993','#5f538f'),gold,1.5)
 within(base,()=>{
  draw('M-11 84 L16 135 L17 '+(fy-9)+' L2 '+(fy-13)+'Z','#8373aa54')
  draw('M0 6 L0 '+(fy-19)+' M-10 40 L0 46 L9 40 M-12 131 L0 145 L14 131 M0 106 L5 112 L10 117 L7 120 L8 126 L2 129 L0 135 L-4 129 L-9 126 L-8 119 L-12 116 L-6 112Z',null,gold,1.65)
  draw('M-3 4 L0 -2 L4 5 L0 10Z M-3 41 L0 37 L5 42 L0 46Z M-4 101 L0 95 L4 101 L0 105Z',gold)
 })
 star(0,fy-31,20,15,.06)
 g.translate(0,fy);g.rotate(.0015*slide);g.translate(0,-fy)
 draw('M-8 '+(fy+1)+' l-8 15 l10 9 l8 -14 l10 14 l6 -7 l-8 -16 M-10 '+(fy+4)+' l11 16 l10 -16',null,gold,3.1)
 gem(1,fy+28+drop,16,27,-.055)
 g.restore()
 for(const k of [-1,1]){
  const h=k<0?linear(-70,-55,t):linear(14,44,t)
  const x=k*28,trim=k<0?linear(-34,7,t):linear(4,8,t)
  draw('M'+[x,8]+' L'+[h,trim]+' l'+(k*17)+' 21 L'+[h,32]+'Z','#554a5d',gold,2.5)
  draw('M'+[x,16]+' L'+[h,trim+13]+' l'+k*10+' 12 M'+[h-1,trim+1]+' l'+k*-9+' 22',null,gold,2)
  if(k===1){g.save();g.translate(x-4+4*t,0);g.scale(.57+.43*t,1);g.translate(-x,0)}
  draw('M'+[x,10]+' l-12 19 l12 27 l12 -27Z','#fff4ed',gold,2.3)
  draw('M'+[x,43]+' l'+k*7+' 67',null,'#e9b889',1.5)
  gem(x,43,11.6,18,-k*.16)
  gem(x+k*7,110,11.1,17,-k*.16)
  if(k===1)g.restore()
 }
 gem(linear(-80,-77,t),linear(15,73,t),12.9,17,.53)
 g.restore()
}
