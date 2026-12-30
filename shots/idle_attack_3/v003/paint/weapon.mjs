// Separate return tracks for the shoulder, sleeve, rotating hand and free pendant.
// Coordinates and socket names follow the S4 2048 master and the S1 low grip.
import {readFileSync} from 'node:fs'
import {createCanvas,makeInk,mix,smooth,add} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {curve} from '../../../attack_3/v001/paint/S4/v010/pose.mjs'
import {raised} from '../../v002/paint/raised.mjs'
import {rigFor} from '../../v002/paint/rig.mjs'
const url=name=>new URL(name,import.meta.url)
const read=name=>readFileSync(url(name),'utf8').replaceAll('\r\n','\n')
const rad=x=>x*Math.PI/180
const lerp=(a,b,t)=>a+(b-a)*t
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const fix=arr=>arr.map(x=>+x.toFixed(4))
const load=src=>import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
const parts='../../../attack_3/v001/paint/S4/v010/'
// Reuse S4's folding sleeve construction. Its rim and hem now finish on the S1
// cuff tangent, with the original shoulder plate drawn separately below.
const plugs=[
 ['pauldron(ink,q,true)',''],
 ['pauldron(ink,q)',''],
 ['const l=side(-1),r=side(1)','const l=q.edge(side(-1),-1),r=q.edge(side(1),1)'],
 ['+r[6]+\' C\'+r.slice(3,6).reverse()', '+r[9]+\' C\'+r.slice(3,9).reverse()'],
 ['g.translate(...w);g.rotate(Math.atan2(b[1],b[0])-Math.PI/2)','g.translate(...w);g.rotate(mix(Math.atan2(b[1],b[0]),q.cuffAngle,q.frill)-Math.PI/2)'],
 ['const u=rel(e,J,12)','const u=rel(e,J,12);g.save();g.translate(-q.frill*3,q.frill*30)'],
 ['g.save()\n  g.translate(...w)','g.restore();g.save()\n  g.translate(...w)'],
 ['g.translate(1.7*q.turn,-.5);g.scale(1-.166*q.turn,Math.min(1,h/111)*(1-.059*q.turn))','g.translate(1.7*q.turn,-.5+14*q.frill);g.scale(1-.166*q.turn+.14*q.frill,Math.min(1,h/111)*(1-.059*q.turn))'],
 ['const half=mix(10.9,14.3,q.turn),tip=548.75','const half=mix(mix(10.9,14.3,q.turn),11.4,q.metal),tip=mix(548.75,548,q.metal)'],
 ['const blade=draw(path,grad','const blade=draw(q.blade(half,tip),grad'],
 ["draw('M0 -2 Q179 -1 548 0 L286 29 L0 30Z'", "draw(q.bevel"],
 ["draw('M25 -15 Q76", "g.save();g.scale(1-.184*q.metal,1);draw('M25 -15 Q76"],
 ["draw('M0 9 Q338","g.restore();draw('M0 9 Q338"],
 ['const t=q.turn\n g.save()', 'const t=q.turn,light=q.metal\n g.save()'],
 ['const z=mix(7.86,-.8,t),r=mix(7,14,t)','const z=mix(7.86,-.8,t)*(1-light),r=mix(7,14,t)'],
 ['g.scale(1-sideView*.42,side*m)','g.scale(1-sideView*.42,side*m);g.transform(1,0,.073*light*side,1,0,0)'],
 ['const base=draw(\'M-20 -2 C-3 26 -8 61 -23 53 C-7 70 15 69 31 52 C11 59 11 19 42 0 L0 -8Z\',',
  'const outline=q.outline(side);const base=draw(outline,'],
 ['g.restore()\n }\n // The narrow view','if(light>.001)q.rim(outline);g.restore()\n }\n // The narrow view'],
 ['const x=a+q.projection*14.5*i','const x=a+q.projection*mix(14.5,10.6,q.grip)*i'],
 ['g.translate(0,q.py*.48)','g.translate(0,q.py*(.48+.56*q.grip))'],
 ['g.translate(0,extra)','g.translate(0,extra);g.translate(0,28.6);g.scale(1-.03*q.grip,1-.085*q.grip);g.translate(0,-28.6)'],
]
// Palm pressure rolls from the little finger to the first. Move the nail,
// fold and glove border with their own finger, never the whole hand image.
const fingers=read(parts+'grasp.mjs').replaceAll("from './","from '"+url(parts).href)
 .replace('const a=(u,v)=>[x+u*(.9+.148*t),y+h*v]',
  'const a=(u,v)=>[x+u*(.9+.148*t)+q.grip*(v*.11+1.45+u*.16),y+h*v-q.grip*([6.65,6.65,6.8,5.65][i]-.24*v-.04*u)]')
 .replace('thumb=(u,v)=>[21+(1-z)*6.25+u*(.54+z*.46),11.54+v*z*.94]',
  'thumb=(u,v)=>q.thumb(u,v,[21+(1-z)*6.25+u*(.54+z*.46),11.54+v*z*.94])')
 .replace('const p=(x,y)=>[x,top+span*y]','const p=(x,y)=>[x,top+span*y-q.grip*(7+2.4*y)]')
const digit=await load(fingers)
let template=read(parts+'sword.mjs').replaceAll("from './","from '"+url(parts).href)
for(const [a,b] of plugs){
 if(!template.includes(a))throw Error('Missing sleeve control '+a)
 template=template.replace(a,b)
}
const s4=await load(template+'\nexport {controls,sleeve,steel,haft,guard,palm,charm}')
const home=rigFor('out',1,0)
function joints(k,p,rig){
 const t=smooth((k-70)/14)
 const pin=key=>k>80?rig[key]:add(home.rig[key],sub(p.shoulder,home.p.shoulder))
 const target={shoulder_l:pin('shoulder_l'),shoulder_l_tip:pin('shoulder_l_tip'),chest:pin('chest')}
 const cap=mix(target.shoulder_l,target.shoulder_l_tip,.65)
 const elbow=mix(p.elbow,[768+.84*(p.elbow[0]-758),653+.83*(p.elbow[1]-690)],t)
 const shoulder=mix(p.shoulder,add([807.5,559],cap),t)
 const sway=curve(k,[[74,25.38],[75,29.67],[76,29.39],[77,26.72],[78,22.65],[79,16.15],[80,8.34],[81,.1],[82,-6.9],[83,-11.28],[84,-12.15],[85,-10.46],[86,-8.14],[87,-5.55]])
 return {target,shoulder,elbow,sway}
}
const along=(a,angle,d)=>add(a,[d*Math.cos(angle),d*Math.sin(angle)])
const color=(a,b,t)=>'#'+a.slice(1).match(/../g).map((p,i)=>Math.round(lerp(parseInt(p,16),parseInt(b.slice(i*2+1,i*2+3),16),t)).toString(16).padStart(2,'0')).join('')
// The S1 thumb rests over the index knuckle and closes against the crossguard.
// Keep the two folds and nail inside its contour during the turn.
const thumbKeys=new Map([
 [-12,8.5,14,5],[-5.3,6.2,18,3],[-5.6,-1,20,-1],[-7.6,-7.4,21,-6],
 [-8,-11.5,23,-12],[-4.8,-12.9,28,-11],[-.7,-14.4,32,-10],[2.2,-9.3,30,-6],
 [6.1,-1.9,29,4],[9.8,4.2,26,10],[4.4,7.5,19,13],[-4,12.9,15,13],[-10.6,10.9,14,7],
 [-6.3,-6,23,-5],[-7,-10.8,23,-9],[-3.4,-11.6,27,-10],[-.5,-11,29,-10],
 [.9,-6,28,-5],[-3.9,-3.9,25,-4],[-4,1.1,21,1],[0,.3,24,1],[2,-2.1,27,-1],
 [-3.9,2.7,21,3],[-1.8,1.9,23,2],[-3.2,-10.6,26,-9],[-1.6,-8.9,28,-8],
 [1.8,-4.1,28,-4],[4,1,27,1]
].map(([x,y,u,v])=>[[x,y].join(),[u,v]]))

// Two cubic contours on the cap hinge as the right arm is lowered. The last
// segment of the high lip lies behind the gold trim in the profile view.
function capInk(ink,q,target,t){
 const {draw,grad,within,star}=ink
 const [x,y]=q.shoulder
 const off=(u,v)=>[x+u,y+v]
 const to=(u,v)=>add([u,v],mix(mix(target.shoulder_l,target.shoulder_l_tip,smooth((v-545)/62)),target.chest,smooth((u-805)/52)))
 const [left,p1,p2,top,p3,p4,right,p5,p6,in1,in2,mark]=[
  [-54,16,755,607],[-37,-28,784,541],[-23,-66,795,528],[8,-66,802,519],
  [34,-66,812,509],[45,-36,843,510],[43,27,862,505],
  [43,27,854,529],[43,27,846,551],[19,30,827,593],[-27,15,781,592],[-1,-22,801,561]
 ].map(([a,b,u,v])=>mix(off(a,b),to(u,v),t))
 const corner=mix(off(43,27),to(850,574),t)
 const rim='M'+left+' C'+p1+' '+p2+' '+top+' C'+p3+' '+p4+' '+right+' C'+p5+' '+p6+' '+corner+' C'+in1+' '+in2+' '+left+'Z'
 const tone=grad(...top,...left,'#f2e8f1','#efe4ed')
 const plate=draw(rim,tone,color('#b69eb1','#aa9cb8',t),1)
 within(plate,()=>{
  const edge=mix(top,to(801,513),t)
  const joint=mix(corner,to(845,574),t)
  const shadow='M'+mix(top,to(813,513),t)+' Q'+mix(p3,to(830,537),t)+' '+joint+' Q'+mix(p4,to(854,561),t)+' '+right+'Z'
  draw(shadow,'#e0d4eb')
  const band='M'+left+' C'+in2+' '+in1+' '+joint+' C'+mix(p4,to(838,554),t)+' '+mix(p3,to(816,526),t)+' '+edge
  draw(band,null,'#f6c899',lerp(9,6.8,t))
  draw('M'+left+' C'+in2+' '+in1+' '+joint,null,'#ffdfbf',1.7)
 })
 star(...mark,lerp(21,17.5,t),lerp(19.7,15,t),.24)
}
function arm(ink,q,target,k){
 const t=q.frill
 q.cuffAngle=rad(q.angle-11)
 const end=mix(q.wrist,along(q.wrist,rad(q.angle+40),-4),t),e=q.elbow,s=q.shoulder
 const cut=along(end,q.cuffAngle,-67.7)
 const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
 const f=ang(e,cut),a=ang(s,e)
 q.edge=(pts,side)=>{
  const line=(o,th,d)=>along(o,th-Math.PI/2,side*d)
  const origin=line(s,a,20.8),joint=line(e,(f+a)/2,20),tip=line(end,q.cuffAngle,15.6)
  const pivot=line(cut,q.cuffAngle,16.2)
  const h=Math.min(29,.37*Math.hypot(...sub(e,cut)))
  const hold=[origin,along(origin,a,35),along(line(e,a,20),a,-23),joint,
   along(line(e,f,20),f,h),along(pivot,q.cuffAngle,-h),pivot,
   along(pivot,q.cuffAngle,16),along(tip,q.cuffAngle,-26),tip]
  const half=(a,b)=>mix(a,b,.5)
  const u=half(pts[3],pts[4]),v=half(pts[4],pts[5]),w=half(pts[5],pts[6])
  const m=half(u,v),n=half(v,w)
  const source=[...pts.slice(0,4),u,m,half(m,n),n,w,pts[6]]
  return source.map((v,i)=>mix(v,hold[i],t))
 }
 const base=ink.draw
 const draw=(d,fill,line,w=1)=>{
  if(fill==='#e3d9e8')fill=color(fill,'#d0c5da',t)
  if(fill==='#baaccbab')fill=color(fill,'#9587ac9b',t)
  if(line==='#ab9cb647')line=color(line,'#827499c4',t)
  if(fill==='#f7cda7')fill=color(fill,'#f3e0c9',t)
  if(line==='#f7cda7')line=color(line,'#efb774',t)
  if(typeof d==='string'&&d.startsWith('M1 -55')){
   const point=(x,y,u,v)=>mix([x,y],[u,v],t)
   for(const sign of [-1,1]){
    const a=(x,y,u,v)=>point(sign*x,y,sign*u,v)
    base('M'+a(0,-41,0,-27)+' Q'+a(6,-40,4,-32)+' '+a(10,-36,10,-33)+' Q'+a(8,-33,7,-41)+' '+a(6,-33,16,-45),null,'#dfaa6f',1.9*t+.01)
    base('M'+a(3,-51,0,-44)+' Q'+a(9,-54,5,-54)+' '+a(10,-58,15,-58)+' L'+a(5,-57,6,-58),null,'#e3ae72',1.7*t+.01)
   }
   base('M-19 -26 Q-3 -30 18 -25 M-15 -24 Q-3 -36 11 -27 M-12 -32 Q-14 -38 -8 -38 Q-4 -36 -8 -30',null,'#f4bd7c',2.6*t+.01)
   w*=1-.95*t
  }
  return base(d,fill,line,w)
 }
 const u=smooth((k-69)/12),lip=1-smooth((k-69)/7)
 if(lip>.01){
  const [x,y]=q.shoulder
  const a=[x-51+15*u,y+15+8*u],b=[x+41-8*u,y+26-12*u]
  base('M'+a+' Q'+[x-7,y+22+37*lip]+' '+b+' L'+[x,y-10]+'Z','#8b7c9d','#f3c49f',1.5)
 }
 s4.sleeve({...ink,draw},q)
 capInk(ink,q,target,u)
}
function solve(k,pose,p,rig){
 const {target,elbow,shoulder,sway}=joints(k,p,rig)
 const q=s4.controls(pose?{...pose,n:pose.swordN}:{...p,n:51+k-81,frame:53+k-81})
 if(k>80){q.angle=p.swordAngle;q.projection=1;q.depth=0;q.fist=p.fist}
 q.elbow=elbow;q.shoulder=shoulder
 const phi=rad(q.angle)
 const place=(u,v)=>along(along(q.fist,phi,u),phi+Math.PI/2,v)
 const grip=smooth((k-73)/9),frill=smooth((k-73)/10),metal=smooth((k-70)/10)
 q.gx=lerp(q.gx,51*q.projection,grip)
 q.px=lerp(q.px,-100*q.projection,grip)
 q.py=lerp(q.py,-5,grip)
 q.guard=place(q.gx,0);q.tip=place(q.gx+lerp(548.75,548,metal)*q.projection,0)
 q.stone=place(q.gx,lerp(7.86,-.8,q.turn)*(1-metal))
 q.pommel=place(q.px,q.py)
 q.wx=lerp(q.wx,-38,frill);q.wy=lerp(q.wy,20,frill)
 q.wrist=place(q.wx,q.wy)
 q.frill=frill;q.metal=metal;q.grip=grip
 q.thumb=(u,v,from)=>mix(from,thumbKeys.get([u,v].join())||from,grip)
 if(k>=77)q.sway=sway
 const relink=smooth((k-74)/9)
 q.chain=mix(add(q.pommel,[lerp(5.3,6.3,q.turn),lerp(9.5,12.9,q.turn)]),place(-104*q.projection,-17),relink)
 q.drop=lerp(q.drop,90*.354,relink)
 const down=rad(90+q.sway)
 q.star=along(q.chain,down,q.drop);q.charm=along(q.chain,down,q.drop+lerp(27.6,66*.354,relink))
 return {q,target}
}
function gild(ink,q){
 const {draw,grad,g}=ink,light=q.metal
 const shades={
  '#f9d4ab':'#ecb255','#f8c9a0':'#d49b43','#f8d2ae':'#f9c563','#f6cb9e':'#f6c565',
  '#f8ceaa':'#eead4f','#f0c29b':'#d69a57','#f4c89e':'#f4b960','#f6cba5':'#ecb455',
  '#f3c39d':'#e4aa53','#f9cea5':'#efb653','#f8d1ab':'#f8c454','#e9b993ac':'#b4753de8',
  '#f7cba4':'#ebb052','#f9d3ab':'#d19840','#f7c9a5':'#e9a747','#f9d0a9':'#f4c054',
  '#eaba97b5':'#d6933dfe','#f8cc9e':'#f7c45b','#eebf94':'#e8aa43',
  '#f0e6ee':'#d6cce0','#c3b9d5':'#aa9ac8','#c6bcd7':'#beafd6','#c8bcd9':'#b8a6cc',
  '#524780':'#3d365f','#635992':'#453966','#594f88':'#45396a','#e4b88dbe':'#cb90465c',
  '#ffd7a691':'#ffc8733c','#3978ef':'#166bf8','#437eee':'#1260ec','#74afff':'#48a7ff',
  '#3568e7':'#0f51d4','#3c7bf4':'#307ef5','#f1e8f1':'#e8ddec','#f5eaf0':'#f1e4ef',
  '#e8dfed':'#c5b7d2','#d3c6df':'#ad9ab9','#f4ebf0':'#b1a6c7'
 }
 const dye=a=>typeof a==='string'&&shades[a]?color(a,shades[a],light):a
 const style={...ink,draw:(d,a,b,w)=>draw(d,dye(a),dye(b),w),
  grad:(x,y,u,v,...c)=>grad(x,y,u,v,...c.map(dye))}
 // The distal half of S1's steel has a shallower taper. All distances here
 // lie on the fixed-length blade before the low-arc depth projection.
 q.blade=(half,tip)=>{
  const p=(x,y,u,v)=>mix([x,y],[u,v],light)
  return 'M0 -10 L19 -13 L'+p(28,-18,30,-21)+' Q41 '+(-half)+' 76 '+(-half)+
   ' C'+p(232,-half+.7,249,-11.3)+' '+p(425,-8.5,501,-10.6)+' '+tip+' 0'+
   ' C'+p(398,8,510,13.7)+' '+p(199,half-.7,220,11.8)+' 58 '+half+
   ' Q37 '+half+' '+p(31,19,30,21)+' L18 12 L0 10Z'
 }
 q.bevel='M0 -2 L160 '+lerp(-1,-.5,light)+' L223 '+lerp(-.8,2,light)+' L365 '+lerp(-.4,2.2,light)+
  ' L509 '+lerp(-.1,2,light)+' L548 0 L286 29 L0 30Z'
 // Register the cusp at both ends of the crescent. Their opposing tangent
 // changes are from the grip-space measurements, independent of blade pitch.
 q.outline=()=>{
  const p=(a,b,u,v)=>mix([a,b],[u,v],light)
  return 'M'+p(-20,-2,-20,-2)+' C'+p(-3,26,4,21)+' '+p(-8,61,1,58)+' '+p(-23,53,-24,50)+
    ' C'+p(-7,70,-7,70)+' '+p(15,69,15,69)+' '+p(31,52,27,56)+
    ' C'+p(11,59,9,52)+' '+p(11,19,6,22)+' '+p(42,0,42,0)+' L0 -8Z'
 }
 q.rim=outline=>{
  draw(outline,null,'#95682cb0',light*3.3)
  draw(outline,null,grad(-18,42,21,43,'#e5a743','#ffd77a','#d89442','#ffcf6f'),light*1.86)
  draw('M-21 51 C-6 68 13 66 27 56 M24 55 C5 49 1 20 39 1',null,'#f4c366',light*2.4)
  const inward=mix([12,45],[4,45],light)
  const p=mix([23,54],[24,55],light)
  draw('M'+p+' C'+inward+' '+mix([8,21],[1,21],light)+' 35 2 Q35 2 35 2 C8 21 12 45 '+p+'Z','#514384')
  draw('M24 55 C2 50 -4 21 32 2',null,'#efb253',1.15*light)
  draw('M-19 51 Q-5 61 10 61',null,'#fff3c988',light*1.1)
 }
 s4.steel(style,q);s4.haft(style,q);s4.guard(style,q)
 if(light<.001)return
 g.save();g.translate(q.gx,0)
 const s=(d,c,w)=>draw(d,null,c,w*light)
 s('M-20 -12 L-13 -10 L0 -18 L9 -8 L36 0 L11 7 L0 18 L-13 10 L-20 11','#a87037b3',1.7)
 s('M-17 -10 L-15 -8 L-11 -9 L0 -17 L8 -6 L34 0 L8 6 L0 16 L-10 9 L-14 8 L-18 9','#ffd975',1.42)
 s('M-12 0 L0 -9 L14 0 L0 9Z','#9d631f8e',1.48)
 s('M-12 0 L0 -9 L13 0 L0 9Z','#135acc',.75)
 for(const sign of [-1,1]){
  g.save();g.scale(q.projection,sign)
  s('M19 20 Q23 18 30 21 Q36 13 54 12','#88779d9c',3)
  s('M22 12 Q30 8 31 12 Q38 6 57 6.4 L112 5.2 L138 .6','#edb24c',1.35)
  s('M31 11 L32 7 L36 8 M35 8 L39 5','#f9bf63',1.1)
  g.restore()
 }
 g.restore()
 g.save();g.translate(q.px,q.py)
 for(const x of [-1,1]){
  g.save();g.scale(1,x)
  s('M-12 6 L-11 1 L-14 -3 M-11 6 L-5 8 L0 13 L8 7 L15 5','#8b78967d',1.9)
  s('M-8 7 L-4 6 L0 10 L4 6 L8 6','#ecb448',2.25)
  s('M10 8 Q9 0 10 -8 M16 8 Q15 0 16 -8','#ce9443',1.32)
  g.restore()
 }
 g.restore()
}
function pendant(ink,q){
 const tone={'#68a4fe':'#397ae8','#93c4ff':'#598ff9','#4d8ef5':'#1b47d8','#8fc3ff':'#285bee','#6ea9f4':'#3e77f9',
  '#b1dbff':'#67a9f4','#a5ccff':'#609eff','#5c99f8':'#356ae8','#3c7ee6':'#1640c5','#bde9ff6d':'#5da9ff74',
  '#79b1f9':'#266af3','#ddd4e7':'#675271','#c9c1d7':'#615274','#9b90ac70':'#584c69ef'}
 const dye=a=>tone[a]?color(a,tone[a],q.grip):a
 s4.charm({...ink,draw:(d,a,b,w)=>ink.draw(d,dye(a),dye(b),w),
  grad:(x,y,u,v,...c)=>ink.grad(x,y,u,v,...c.map(dye))},q)
}
function glove(ink,q){
 const {g,draw,grad}=ink
 // Rounded leather seam overlaps the angled cuff by 5 master units.
 // Its short return remains behind the leather wrap as the hand turns.
 const t=q.frill
 g.save()
 g.rotate(Math.atan2(q.wy,q.wx))
 g.translate(Math.hypot(q.wx,q.wy),0)
 draw('M-17 -12 Q-2 -17 3 -15 C9 -13 9 10 2 14 Q-4 16 -17 11Z','#544b61')
 g.restore()
 s4.palm(ink,q)
 if(t<.01)return
 g.save()
 g.rotate(Math.atan2(q.wy,q.wx))
 g.translate(Math.hypot(q.wx,q.wy),0)
 const h=12+3*t
 draw('M-20 -13 Q-4 -16 6 -13 C13 -11 12 12 6 '+h+' Q-6 17 -19 11Z',
  grad(0,-15,0,15,'#51485d','#5b5168','#574d63','#4f455a'))
 draw('M1 -14 Q10 -4 4 13 M-2 -14 Q5 -8 2 14',null,'#3528416e',1.4*t)
 draw('M5 -13 Q11 -5 7 8',null,'#87799777',1.3*t)
 g.restore()
}
function redraw(ink,k,q,target){
 const {g}=ink
 g.save()
 arm(ink,q,target,k)
 pendant(ink,q)
 g.translate(...q.fist);g.rotate(rad(q.angle))
 glove(ink,q);gild(ink,q);digit.grasp(ink,q)
 g.restore()
}
// Once the returning edge is nearly face-on, restore the exact S1 engraving
// facet by facet. The low grip uses the same joints and pendant angle as the
// new underdrawing. The two passes have disjoint ownership of every sample.
function finished(u,v){
 const d=Math.abs(v)
 if(u>47){
  // The channel, upper bevel and cutting edge come into view separately.
  if(u<143&&d<6)return 80
  if(v<-1)return u>302?81:82
  return u>302?82:83
 }
 if(u> -19||u> -35&&d>38){
  // Crescents, fastening and stone.
  if(d>Math.max(7,20-.45*Math.abs(u)))return v<0?79:80
  if(u>18)return 83
  return 81
 }
 if(u> -72){
  if(v>1)return 82
  if(u> -43-.3*v)return 81
  return 83
 }
 if(v<-.03*u+2)return 82
 if(u> -185)return 82
 return 84
}
const caches=new Map()
function register(ink,art,k,p,q,target){
 const {g}=ink
 const left=208,top=448,W=780,H=900,scale=g.getTransform().a
 const w=W*scale,h=H*scale
 const tile=()=>{
  const canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
  ctx.scale(scale,scale);ctx.translate(-left,-top)
  return {canvas,...makeInk(ctx)}
 }
 if(!caches.has(scale))caches.set(scale,[tile(),tile()])
 const [base,fine]=caches.get(scale)
 for(const layer of [base,fine])layer.g.clearRect(left,top,W,H)
 redraw(base,k,q,target)
 const a=rad(q.angle),c=Math.cos(a),s=Math.sin(a)
 const elbow=[758+(q.elbow[0]-768)/.84,690+(q.elbow[1]-653)/.83]
 const fist=along(q.guard,a,-51)
 const low=raised(fine,art,{...p,fist,elbow,ornament:q.sway},target)
 const buffer=base.g.getImageData(0,0,w,h)
 const out=new Uint32Array(buffer.data.buffer)
 const registered=new Uint32Array(fine.g.getImageData(0,0,w,h).data.buffer)
 for(let j=0;j<h;j++){
  const y=top+(j+.5)/scale-q.guard[1]
  for(let i=0;i<w;i++){
   const offset=j*w+i
   if(!(out[offset]||registered[offset]))continue
   const x=left+(i+.5)/scale-q.guard[0]
   if(k>=finished(x*c+y*s,y*c-x*s))out[offset]=registered[offset]
  }
 }
 base.g.putImageData(buffer,0,0)
 g.save();g.imageSmoothingEnabled=false
 g.drawImage(base.canvas,left,top,W,H);g.restore()
 if(k>=82)for(const name of ['chain','star','charm','drop'])q[name]=low[name]
}
export function weapon(ink,art,k,pose,p,rig){
 if(k>=84)return raised(ink,art,p,rig)
 const {q,target}=solve(k,pose,p,rig)
 if(k>=79)register(ink,art,k,p,q,target)
 else redraw(ink,k,q,target)
 const {wx,wy,px,py,gx,turn,frill,cuffAngle,edge,metal,grip,outline,rim,thumb,blade,bevel,...record}=q
 return Object.fromEntries(Object.entries(record).map(([key,v])=>[key,Array.isArray(v)?fix(v):+v.toFixed(6)]))
}
