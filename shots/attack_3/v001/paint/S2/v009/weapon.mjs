// The longitudinal coordinate u runs from the jewel to the pommel.
// All metal and the closed grip share one transform. Only the chain has a second pivot.
import {smooth} from '../../S1/v007/ink.mjs'
const rest=n=>1-smooth(n/14)
const gold='#edb478',rim='#a38188',ivory='#ffecd1'
function steel({g,draw,within,grad,star},p){
 const k=p.roll
 const line=grad(-548,0,-26,0,'#9487a8','#7c6b9b','#86719a')
 const body=draw('M-548 0 Q-529 -5 -471 -6.9 L-165 -10.15 L-38 -10.65 L-20 -9 L-12 -0.1 L-21 9 L-38 10.65 L-165 10.15 L-471 6.9 Q-529 5 -548 0Z',grad(-510,0,-30,0,'#d4cde6','#cec4e2','#b9add3'),line,1.08)
 within(body,()=>{
  const h=-1.4+3*k+1.2*p.depth
  draw('M-548 0 L-43 '+h+' L-14 -1 L-14 16 L-545 12Z',grad(-365,0,-44,0,'#e7e1f3','#ece6fa','#e3dcf6'))
  g.save()
  g.globalAlpha=Math.min(1,smooth((p.n-17)/27)+.23*p.depth)
  draw('M-545 0 L-155 -12 L-28 -10 L-16 0 L-165 0Z','#e6dcf092')
  draw('M-545 0 L-155 10 L-28 10 L-16 0 L-165 0Z','#a295cc62')
  g.restore()
  draw('M-548 0 Q-526 -6 -475 -7 L-90 -12 L-26 -11 L-50 -7.1 L-472 -5Z',grad(-545,0,-52,0,'#b5a8ce','#a096c0','#9b8cb7'))
  draw('M-544 .3 L-69 '+h+' L-303 -.1 Z','#ffffffad')
  draw('M-548 0 Q-511 6 -464 5.7 L-184 8.55 L-41 9.4 L-27 11 L-402 13Z','#fff9fe')
  draw('M-548 0 Q-529 3 -481 5.6',null,'#faf2fb',.86)
  draw('M-33 -8 L-52 -6 L-70 -7 L-83 -5 L-105 -4 L-145 0 L-102 4 L-74 6 L-63 8 L-44 6 L-31 7Z','#fff0de')
  draw('M-172 0 Q-124 -2 -115 -3 Q-100 -4 -91 -6 Q-77 -7 -61 -6 Q-50 -5 -44 -10 Q-36 -6 -25 -7 L-19 0 L-25 7 Q-36 6 -44 10 Q-51 5 -63 6 Q-82 7 -94 5 L-121 2Z',null,'#f0b878',1.15)
  draw('M-164 0 L-121 -1 L-110 -2 Q-116 0 -109 2 L-120 1Z M-105 0 Q-98 -2 -94 -2 Q-101 0 -93 2Z M-90 0 Q-70 -4 -62 -5 Q-72 -2 -70 -.5 L-60 0 L-70 .5 Q-72 2 -62 5 Q-71 4 -90 0Z','#f2bd83')
  for(const dir of [-1,1]){
   g.save();g.scale(1,dir)
   draw('M-60 -5 Q-52 -6 -44 -12 Q-41 -5 -26 -4 Q-42 -2 -47 -1 Q-46 -4 -49 -5Z','#f5c088')
   draw('M-94 -4 Q-104 -4 -102 0 Q-97 1 -100 -2 M-72 -4 C-62 -6 -65 2 -60 0 Q-55 -3 -59 -4 M-130 -1 L-121 1',null,'#eeb77c',1.13)
   g.restore()
  }
  star(-46,0,7.4,11)
  star(-86,0,4.6,5.6)
 })
}
const kRoll=p=>smooth((p.n-14)/23)
function hilt({g,grad,draw,within,gem,star},p){
 const early=rest(p.n)
 const end=152-11*p.reach+2.4*early
 const grip=draw('M7 -7.6 L'+(end-10)+' -8.7 L'+(end-10)+' 8.7 L7 7.6Z',grad(0,-9,0,9,'#3a3156','#514779','#494270','#362f54'),'#443858',.93)
 within(grip,()=>{
  for(let x=8;x<end+20;x+=14){
   draw('M'+x+' -9 l14 18 m-14 0 l14 -18',null,'#eabb8f',.8-.23*early)
   draw('M'+(x+7)+' -1 l1.3 1 -1.3 1 -1.3 -1Z','#ffe2b0')
  }
  draw('M10 -6 H164 M10 7 H164',null,'#9c8bb964',1.5)
 })
 g.save();g.translate(end,0);g.scale(1-.16*early,1-.16*early)
 draw('M-20 -9 L-14 -10 L-7 -11 L5 -12 L13 -1 L7 10 L-10 10 L-15 9 L-20 9Z','#f9d29f',rim,1.12)
 draw('M-15 -7 L-6 -13 L5 -12 L14 -2 L8 11 L-6 14 L-15 8Z','#eee1ed','#ad90a1',1.14)
 draw('M-14 6 L-5 9 L8 7 L14 -2 L8 11 L-6 13Z','#bfb0d1')
 draw('M-14 -6 L-4 -11 L5 -10 L10 -4 L-3 2Z','#fff3ea')
 draw('M-20 -9 Q-18 -1 -20 9 L-15 9 Q-13 0 -15 -10Z',grad(-17,-9,-17,8,'#edaf60','#ffdfa0','#e3a153'),'#ae8092',.72)
 draw('M-18 -9 Q-16 -2 -18 7',null,'#ffedc9',1.14)
 g.save();g.globalAlpha=early
 draw('M-15 2 L-19 -5 L-12 -7 L-8 -15 L-1 -11 L6 -15 L9 -9 L15 -6 L12 0 L15 6 L7 9 L3 15 L-4 11 L-9 14 L-13 7 L-17 6Z','#beb3cf','#6a5b7b',1.15)
 draw('M-15 0 L-11 -5 L-7 -11 L-1 -8 L4 -12 L8 -6 L12 -4 L9 1 L12 6 L5 6 L3 11 L-2 8 L-7 11 L-9 5Z','#d7cce2','#907da5',.9)
 draw('M-9 -1 L-10 -7 L-3 -5 L-1 -10 L3 -6 L9 -7 L7 -1 L12 2 L5 4 L6 9 L0 6 L-6 10 L-6 5 L-13 4Z','#f4ab52','#97636a',.9)
 g.restore()
 const r=9+1.8*p.reach+.5*early
 star(-.6,.3,r,r,.19)
 draw('M-4.5 1 L-1 -6 L.3 -.4 L5.6 2 L.3 2 L-2 6Z','#ffc66a80')
 g.restore()
 g.save();g.translate(end-17,0);g.globalAlpha=early
 draw('M-6 -9 Q-2 0 -6 9 L4 10 Q8 1 5 -9Z',grad(3,-9,3,9,'#d79763','#ffdf9f','#e9a654','#d18b58'),'#a76f65',.78)
 draw('M-3 -9 Q1 0 -3 9 M0 -9 Q4 2 0 9',null,'#fff1bc',1)
 g.restore()
 const depth=1-.10*smooth((p.n-44)/27)+.06*Math.sin(p.roll*Math.PI)
 const brass=grad(-24,-3,18,5,'#bc8b64','#f3b360','#fff1b8','#efae57','#b8835b')
 draw('M8 -8 L19 -9 L20 9 L8 8Z',brass,rim,.8)
 for(const dir of [1,-1]){
  g.save();g.scale(1,dir*depth*(1-.035*early))
  const edge=draw('M-25 7 C-6 8 1 23 -20 30 C-11 43 12 44 22 30 C6 35 8 12 20 9 L19 4 L5 4Z',brass,'#855e68',1.3)
  within(edge,()=>{
   draw('M-16 32 C4 25 -11 10 -22 9 C-4 14 5 20 10 18 Q2 29 19 32 Q0 44 -16 32Z',grad(-3,7,4,37,'#8773b7','#d7c6de','#fff3ec','#dad0e3'))
   g.save()
   g.globalAlpha=.16+.84*(dir>0?1-kRoll(p):kRoll(p))
   draw('M-16 31 C-2 29 1 16 -16 10 C4 14 13 30 -16 31Z','#51467b','#ffc06c',1.3)
   draw('M-14 32 C-5 31 9 23 0 15 Q8 20 6 24Z','#fff5df')
   g.restore()
   g.save();g.globalAlpha=.92*early
   draw('M-13 30 Q5 39 21 30 Q6 45 -14 36Z','#9184af')
   g.restore()
   g.save();g.globalAlpha=.93*early
   draw('M-20 8 Q-4 14 -4 21 Q-3 27 -17 31 Q-2 32 4 30 Q-1 24 1 15 Q-4 12 -20 8Z','#45366a','#c58844',1)
   draw('M-12 12 Q7 24 -11 30',null,'#a193ce',1.45)
   draw('M-14 33 Q-2 39 16 34 M6 29 Q0 20 7 12',null,'#796488',1.15)
   g.restore()
   draw('M-17 31 Q-1 45 20 31 M18 31 C6 31 7 15 19 9',null,'#ffc670',2)
   draw('M-15 31 Q2 42 17 32',null,'#fff4cf',1.17)
   g.save();g.globalAlpha=early*.76
   draw('M-11 33 Q2 39 16 32 Q4 28 8 16 Q5 21 6 29 Q-8 34 -11 33Z','#9d8eb2')
   g.restore()
  })
  draw('M-30 0 Q-10 4 -4 11 L10 15 L16 7 L17 0Z',brass,rim,.73)
  draw('M-23 1 Q-10 5 -8 9 L8 11 L12 7 L8 3Z','#fff1cb')
  draw('M9 10 Q15 9 15 4 Q16 7 18 8 Q13 8 12 13Z','#fff3be')
  g.restore()
 }
 g.save();g.rotate(.025-.08*p.roll);g.scale(1+.2*smooth((p.n-35)/30)-.13*early,depth-.17*early)
 draw('M-25 0 L0 -13 L18 0 L0 13Z',brass,'#ca855b',1.18)
 draw('M-17 0 L0 -8 L12 0 L0 8Z','#1553d6','#ffe7a1',.99)
 draw('M-15 0 L0 -7 L-1 0Z','#137ef2')
 draw('M-15 0 L-1 0 L0 7Z','#2555cf')
 draw('M-1 0 L0 -7 L11 0Z','#32aafa')
 draw('M-1 0 L11 0 L0 7Z','#3683e8')
 g.save();g.globalAlpha=.68*early
 draw('M-16 0 L0 -7 L11 0 L0 7Z','#2639b4')
 draw('M-13 -.6 L-2 .1 L1 -6.5 L1 1 L9 1',null,'#557ee7',.8)
 g.restore()
 g.save();g.globalAlpha=1-.8*early
 draw('M-8 .2 L-2 -.65 L0 -6 L.2 -.4 L7 .1 L0 .72 L-1.2 3.9 L-1.6 .8Z','#c4f5ff');g.restore()
 g.restore()
}
function pendant({g,draw,within,grad},p){
 g.save();g.translate(p.ax,p.ay);g.rotate(p.drop)
 const quiet=rest(p.n)
 g.translate(-1*quiet,-2*quiet)
 draw('M0 -6 L0 44',null,'#493f64',2)
 for(let i=-1;i<9;i++){
  const x=i%2===0?1.9:1
  g.beginPath();g.ellipse(0,4.46*i,x,3.45,(i%2?1:-1)*.24,0,2*Math.PI)
  g.strokeStyle='#615371';g.lineWidth=2.15;g.stroke()
  g.strokeStyle='#d4c7e5';g.lineWidth=.94-.44*quiet;g.stroke()
 }
 g.save();g.translate(0,32)
 g.scale(1-.07*quiet,1-.05*quiet)
 let star=''
 for(let j=0;j<16;j++){
  const t=j*Math.PI/8,r=j%2?4.3:j%4?8.3:10.8
  star+=(j?'L':'M')+r*Math.cos(t)+' '+r*Math.sin(t)
 }
 draw(star+'Z','#478df0','#36366e',1.2)
 draw('M0 -9 L1 -2 L7 0 L1 1 L0 9 L-2 2 L-7 0 L-2 -1Z','#8ed9ff')
 draw('M0 -4 L0 0 L4 3 L0 2 L-2 6 L-2 0Z','#3873d3')
 g.restore()
 g.translate(0,-.1*quiet)
 draw('M0 41 L7.7 56 L0 72 L-7.5 56Z','#193cba','#383279',1.1-.38*quiet)
 draw('M0 42 L7.2 56 L1.7 54Z','#6bcaff')
 draw('M0 43 L-6.5 56 L1 54Z','#3564eb')
 draw('M1 54 L-6.6 56 L0 70Z','#2d6bf4')
 draw('M1.1 54 L7 56 L0 70Z','#3b97fe')
 g.globalAlpha=1-.7*quiet
 draw('M0 43 L2 54 L0 65 L.4 54 L-5.4 55.6 L.1 53Z','#ccf7ff')
 g.restore()
}
export function sword(ink,p){
 const {g}=ink
 g.save();g.translate(p.gx,p.gy);g.rotate(p.a)
 // Orthographic projection of the long axis around the tracked palm.
 // The guard, grip, blade and pommel all have the same spatial direction.
 g.scale(p.plane,1)
 steel(ink,p)
 hilt(ink,p)
 g.restore()
}
export {pendant}
