import {gold,white,linear} from './seams.mjs'
import {smooth,mix} from '../../../S1/v007/ink.mjs'
// Each enamel drop hangs below its own ribbon. Draw the compressed side one
// first. From the side it passes underneath the visible indigo tab.
function tab(ink,s,top,jewel,rise) {
 const {draw,g,within,grad,star,gem}=ink
 const [x,y]=top,[u,v]=jewel
 const angle=-Math.atan2(u-x,v-y),carry=1-smooth(s.n/10)
 const h=Math.hypot(u-x,v-y)-30
 g.save()
 g.translate(x,y);g.rotate(angle)
 const base=draw('M-7 5 L7 5 Q14 '+(.51*h)+' 18 '+(h-9)+' L0 '+(h+13)+' L-18 '+(h-9)+' Q-11 '+(.42*h)+' -7 5Z',grad(-8,5,12,h,'#60548e','#675a95','#60538f'),gold,1.5)
 within(base,()=>{
  draw('M-11 84 L16 132 L17 '+(h-9)+' L2 '+(h-13)+'Z','#8373aa54')
  draw('M0 6 L0 '+(h-19)+' M-10 40 L0 46 L9 40 M-12 131 L0 145 L14 131 M0 106 L5 112 L10 117 L7 120 L8 126 L2 129 L0 135 L-4 129 L-9 126 L-8 119 L-12 116 L-6 112Z',null,gold,1.65)
  draw('M-3 4 L0 -2 L4 5 L0 10Z M-3 41 L0 37 L5 42 L0 46Z M-4 101 L0 95 L4 101 L0 105Z',gold)
 })
 star(0,h-31+rise,20,15-carry,.06-.03*carry)
 g.translate(0,h);g.rotate(rise/90)
 draw('M-8 1 l-8 15 l10 9 l8 -14 l10 14 l6 -7 l-8 -16 M-10 4 l11 16 l10 -16',null,gold,2.4)
 gem(0,30,15.2-.7*carry,26,-.055-carry*(.045+.35*angle))
 g.restore()
}
function pendant(ink,a,b,angle,width) {
 const {draw,g,gem}=ink
 const [x,y]=b
 draw('M'+a+' Q'+[(a[0]+x)*.5-3,(a[1]+y)*.5+4]+' '+b,null,'#efbb8c',1.56)
 g.save();g.translate(x,y);g.rotate(angle);g.scale(width,1)
 draw('M-9 15 L-1 5 L10 13 L14 47 L0 66 L-14 50Z',white,gold,3)
 draw('M-11 21 L-5 25 L-4 50 L-2 58 L-14 50Z','#e0d4e7')
 draw('M0 10 L-6 18 L0 23 L6 18Z M0 23 L0 65 M-10 14 L-14 25 M9 15 L14 25 M-6 13 L-6 5 L5 5 L6 14',null,gold,1.9)
 gem(0,0,9.2,11,.04)
 g.restore()
}
export function sash(ink,s) {
 const {atKey,turn:t,body,along,n}=s,{draw,gem,g}=ink
 const carry=1-smooth(n/10)
 const [x,y]=[body[0],body[1]+12*carry]
 const move=along([0,0],[4,.02],[6,.2],[8,.51],[11,.85],[14,1],[71,1])
 const slide=along([0,0],[4,-3],[7,-18],[9,-36],[11,-38],[14,-12],[18,17],[21,16],[28,1],[35,-4],[42,1],[55,2],[71,0])
 const tuck=along([0,0],[5,.04],[9,.13],[13,.42],[17,.66],[21,.84],[26,.95],[32,1],[71,1])
 const phase=along([0,0],[4,.1],[8,.75],[14,.2],[21,-.61],[31,.21],[44,-.17],[71,0])
 const sway=along([0,0],[5,-2],[8,-3],[11,3],[16,4],[20,1],[24,-2],[36,1],[44,-.4],[71,0])
 draw('M'+[x-38,y-16]+' L'+[x+36-19*t,y-21]+' L'+[x+15,y+29]+' L'+[x-30,y+24]+'Z','#494055')
 const medal=[linear(500,526,move)+slide+carry,linear(346,378,move)-Math.abs(slide)*.33-4*phase]
 const r=linear(745,676,tuck)+slide*.07
 pendant(ink,[x-33,y+26+10*carry],medal,.43-slide*.006+.071*carry,1)
 if(tuck<1)pendant(ink,[x+21+6*carry,y+19+20*carry],[r,linear(352,384,move)+sway+carry],-.12+phase*.11+.074*carry,1-.85*tuck)
 const j1=atKey('jewel',[586,404],[671,458],tuck,.95)
 const j2=atKey('foil',[670,403],[671,458],move,.83)
 j1[0]+=carry;j1[1]-=2*carry;j2[1]+=2*carry
 const first=mix(j1,j2,smooth((n-30)/13))
 const pull=atKey('hstar',[599,341],[672,397],tuck)
 const bounce=first[1]-pull[1]-62
 tab(ink,s,[x-4*(1-tuck)+5*carry,y-4*carry],first,linear(.3*bounce,sway,tuck))
 g.save();g.translate(x,y)
 g.transform(1,0,-.027*carry,1,0,4*carry)
 draw('M-27 5 L22 5 L33 148 L24 175 L4 156 L-12 174 L-26 149Z','#faf1ef',gold,2.1)
 draw('M-17 20 L-20 148 L-12 169 L-12 138 L-8 26 L16 14 L27 165 L33 147 L20 7Z','#ede1e9')
 draw('M-21 146 L-11 146 M-16 137 L-16 154 M-21 141 L-12 152 M-21 152 L-12 141 M22 142 L33 142 M27 131 L27 152 M22 137 L33 147 M22 147 L33 137',null,gold,1.6)
 g.restore()
 tab(ink,s,[x,y],j2,sway)
 g.save();g.translate(x,y)
 for(const k of [-1,1]){
  const h=k<0?linear(-55,-70,t):linear(44,14,t)
  const u=k*linear(32,28,t)-(k<0?1:5)*carry,trim=(k<0?linear(15,-34,t):linear(18,4,t))-9*carry
  draw('M'+[u,8]+' L'+[h,trim]+' l'+(k*17)+' 21 L'+[h,32]+'Z','#554a5d',gold,2.5)
  draw('M'+[u,16]+' L'+[h,trim+13]+' l'+k*10+' 12 M'+[h-1,trim+1]+' l'+k*-9+' 22',null,gold,2)
  if(k===1){g.save();g.translate(u-4*t,0);g.scale(1-.43*t,1);g.translate(-u,0)}
  const y1=43-carry*(k<0?13:10),y2=110-carry*(k<0?17:14)
  const u2=u+k*7+carry*(k<0?5:3)
  draw('M'+[u,y1-33-carry]+' l-12 '+(19-carry*3)+' l12 27 l12 -27Z','#fff4ed',gold,2.3)
  draw('M'+[u,y1]+' L'+[u2,y2],null,'#e9b889',1.5)
  gem(u,y1,11.6,18,-k*.16)
  gem(u2,y2,11.1+.6*carry,17+carry,-k*.16)
  if(k===1)g.restore()
 }
 gem(linear(-88,-80,t)-2*carry,linear(61,15,t)-11*carry,12.9-1.2*carry,17-carry,.53-.14*carry)
 g.restore()
 return {medal,first,j2}
}
