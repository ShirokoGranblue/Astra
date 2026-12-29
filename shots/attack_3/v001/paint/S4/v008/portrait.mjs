// Chin = (110,140). The eyelid, iris, and temple are independent drawings
// inside the same head turn. Both lashes trace the same closed arc.
import {curve} from './pose.mjs'
import {mix} from '../../S1/v007/ink.mjs'
const hairLine='#9989bd',light='#fcf9ff',mid='#cdc0e0',dark='#ac9acb'
function eye(ink,far,closure,t){
 const {draw,within,g,grad}=ink
 const z=1-closure
 const pts=far?[
  [[122,93.7],[125.4,89],[131,89.4],[134,91.2]],
  [[122.2,98.8],[126,100.9],[129,100],[132.2,97.7]]
 ]:[
  [[81,85.2],[88.7,82.9],[100.7,83.7],[108.9,90.7]],
  [[81,93.1],[87.6,97.1],[98,98.4],[107.4,96.2]]
 ]
 const [a,b,c,d]=pts[0].map((p,i)=>mix(p,pts[1][i],closure))
 const [l,m]=far?[[123.8,102.7],[128.7,104]]:[[85.9,96.2],[99.2,104.7]]
 const e=mix(pts[1][1],l,z),f=mix(pts[1][2],m,z)
 const arc='M'+a+' C'+b+' '+c+' '+d
 const [u,v]=far?[126.9+.3*t,95.17]:[97.1-.6*t,90.65]
 const r=far?4.15:6.18
 if(z>.001){
  const aperture=draw(arc+' C'+f+' '+e+' '+a+'Z','#fff8fd')
  within(aperture,()=>{
   g.save();g.translate(u,v)
   if(far)g.rotate(.32)
   const iris=draw('M'+[-r,0]+' C'+[-r,-12]+' '+[r,-12]+' '+[r,0]+' C'+[r,11]+' '+[-r,11]+' '+[-r,0]+'Z',
    grad(-1,-6,1,8,'#3d2c67','#7561a7','#a28bd0','#cab1eb'),'#70508f',.83)
   within(iris,()=>{
    draw('M-8 -9 H8 V2 Q0 -1 -8 1Z','#6354a1a3')
    draw('M-5.8 1.4 Q-3.4 7.3 1 7.2 Q5 6 6 2.8 L5 8.5 L-4 9Z','#fbdfff9c')
    draw('M-3 6 L-2 2 L-1.8 5 M2.5 3 L4.5 1 L3.8 4Z','#ece1feac')
    draw('M-1.7 .2 C-1.7 -4 2.1 -4 2.1 -.1 C2.1 3 -1.7 3.9 -1.7 .2Z','#433772')
    draw('M-1.33 .15 Q-.5 3 1.45 .34 Q1 2.3 0 2.09 Q-1.5 2 -1.33 .15Z','#7764ac')
    draw('M-4 -2.3 C-4 -3.9 -1.45 -3.9 -1.45 -2.3 C-1.45 -.75 -4 -.75 -4 -2.3Z M2.47 2.9 Q3.1 1.47 3.75 2.88 Q3.1 3.74 2.47 2.9Z','#fffaff')
   })
   g.restore()
   const h=far?2.1:3.5
   draw(arc+' L'+[d[0]+1,d[1]+1]+' C'+[c[0],c[1]+h]+' '+[b[0],b[1]+h]+' '+[a[0]-1,a[1]+h]+'Z','#4d386533')
   if(!far)draw('M82 84 L88 96 L78 101Z','#ae80a052')
  })
  const a2=mix(a,[a[0],a[1]+.65],z)
  draw('M'+a2+' C'+e+' '+f+' '+d,null,'#c987997e',.67*z)
 }
 const weight=(far?1.83:2.3)+z*(far?.98:1.53)
 const rev=' C'+[c[0]+.4,c[1]-weight]+' '+[b[0]-.1,b[1]-weight]+' '+[a[0],a[1]-(far?.07:1.34)]
 draw(arc+rev+'Z',far?'#493454':'#37294e','#46345c',.47)
 g.save()
 if(!far){
  g.translate(...a);g.rotate(-.08+.38*closure)
  draw('M7 -2 Q1 -1 -5.6 -4 L1 2.1 L4.9 5.2 L3.2 1.1 L9 -.25Z','#38274f')
  draw('M7 -.15 L3.8 -4.5 L11 -1.3Z M2 1 L-1.7 1 L6 3Z','#4b345c')
  draw('M6 -1.4 Q12 -3.3 18 -1.4 Q13 -2.1 6 -1.4Z','#745481')
  g.save();g.translate(20,-.83);g.scale(.08+.92*z,.04+.96*z)
  draw('M-4 0 Q1 -.74 4 -2.2 L2 .12 L5.1 -.3 L2.3 1.24Z','#473356')
  g.restore()
 }else{
  g.translate(...d)
  draw('M-8 -1 Q-2 -2 3 -3 L0 -.2 L2 .64 L-2 1Z M-4 -1 L-1 -4 L-2 -1Z','#392b52')
 }
 g.restore()
}
function rose({g,draw,grad},t){
 g.save();g.translate(151.55+.48*t,56.6);g.rotate(-.18-.03*t)
 const line='#5a498a',deep='#6a579d',shade='#b5a4d4',cool='#d1c9ea'
 const petal=(d,fill,w=1.07)=>draw(d,fill,line,w)
 petal('M-5 -16 Q-.2 -23 7 -18 Q12 -18 15 -9 Q22 -4 16 6 Q17 15 7 17 Q-2 24 -9 16 Q-19 15 -18 5 Q-23 -2 -16 -9 Q-15 -19 -5 -16Z',deep,1.3)
 petal('M-13 -7 Q-18 -14 -10 -16 Q-7 -17 -4 -14 Q4 -24 10 -15 Q6 -17 1 -12 Q-6 -5 -9 -3Z',light)
 petal('M2 -11 Q12 -19 16 -7 Q22 3 13 8 Q15 -.8 10 -6Z',cool)
 draw('M4 -12 Q15 -18 16 -5 Q11 -13 4 -12Z M16 -4 Q20 3 15 5Z',light)
 petal('M5 1 Q10 3 14 4 Q19 14 8 17 Q4 21 -2 16 Q5 12 5 1Z',light)
 draw('M14 6 Q13 15 2 16 Q4 10 9 6Z',shade)
 petal('M-15 4 Q-19 13 -9 15 Q-4 21 7 16 Q1 16 0 12 Q-6 10 -15 4Z',light)
 draw('M-13 7 Q-6 15 0 14 L2 17 Q-12 14 -13 7Z',cool)
 petal('M-13 8 Q-23 -1 -15 -9 Q-14 -5 -10 -5 L-6 2 Q-5 7 -13 8Z',light)
 draw('M-16 -8 Q-18 3 -10 3 L-7 2 L-10 -3Z',shade)
 petal('M-11 4 C-19 -7 -9 -16 -3 -11 Q-8 -8 -6 0 Q-4 4 0 6 Q-8 7 -11 4Z',grad(-8,-8,-6,5,light,'#e8e1f8',shade))
 petal('M-7 -2 Q-8 -13 1 -12 Q9 -12 12 -6 Q7 -7 6 -4 L-2 -.3Z',light)
 draw('M-6 -1 Q-3 -11 8 -8 L6 -5Z',shade)
 petal('M-13 6 Q-7 4 0 5 L9 6 C3 16 -10 13 -13 6Z',cool)
 draw('M-12 6 L-6 6 Q0 10 5 7 Q1 15 -12 6Z',light)
 petal('M4 -5 C15 -10 16 8 2 11 Q7 6 4 2 Q2 -2 4 -5Z',light)
 draw('M6 -5 Q14 1 6 8 Q8 4 4 -1Z',shade)
 petal('M-3 4 Q-10 -6 1 -7 Q6 -8 7 -3 Q0 -6 -2 .6 L2 5Z','#eee7fb')
 petal('M-1 -.5 Q5 -8 8 0 Q9 5 5 6 Q6 .7 1 1Z','#f7f1ff',.92)
 petal('M-5 0 Q0 1 2 5 Q0 10 -6 4 Q-8 3 -9 0 L-5 2Z',light,.83)
 petal('M-1 -.4 Q7 -.7 5 5 Q3 8 -.7 6 Q2 5 -.5 1Z',cool,.81)
 draw('M-2 -1.4 Q1 -.6 2 3 L-.5 2Z',deep)
 g.restore()
}
export function portrait(ink,p,t){
 const {g,draw,grad,within}=ink
 const v=curve(p.frame,[[0,0],[2,.07],[3,.2],[5,.69],[7,1],[11,1],[13,.90],[16,.78],[19,.54],[22,.19],[25,0]])
 g.save();g.translate(-110,-140)
 const root=draw('M12 74 Q36 54 41 29 C65 -3 118 -2 143 31 Q157 49 151 85 Q152 112 134 119 L118 113 L61 107 Q47 97 12 74Z',grad(69,0,88,117,'#eee8f7','#e1d9f0','#baabd1'),hairLine,.86)
 within(root,()=>{
  draw('M18 37 Q53 44 78 12 Q47 55 79 85 L16 96Z M121 59 Q145 62 154 68 Q155 101 130 112Z',dark)
  draw('M52 19 Q80 2 102 8 Q70 10 54 34Z M115 8 Q139 20 145 39 Q134 28 125 28Z',light)
  draw('M16 72 Q51 56 61 25 Q49 58 16 72Z M79 7 Q90 3 108 11 Q110 16 100 12Z',mid)
 })
 // Far temple behind the cheek.
 draw('M127 38 C155 54 163 106 127 114 Q151 103 136 69 L117 54Z',mid,hairLine,.79)
 draw('M146 69 Q159 100 135 109 Q147 99 146 69Z','#ebe7f6')
 const offset=2*(1-t)
 const tip=[127.3+offset,110.65-.26*t]
 const skin=draw('M48 65 C58 43 98 23 121 40 Q140 55 133 88 Q131 94 125 103 Q124 105 '+tip+' Q125 113 121.6 115 L120 120.6 Q119 124 117.6 126 Q114 133 110 139 Q109.1 141 106.2 140 Q79 129 64 115 Q54 108 49 102Z',
  grad(81,47,92,134,'#f9d3ce','#ffded4','#ffe5da','#ffebe0'),'#c17d89',.9)
 within(skin,()=>{
  draw('M40 48 L136 33 L142 99 L134 89 L131 72 Q124 91 112 99 Q119 94 115 87 Q108 78 104 56 Q98 72 81 82 Q77 98 90 110 Q78 105 75 102 Q79 112 89 120 L76 115 L53 97Z','#edb3acac')
  draw('M72 84 Q97 73 110 84 Q100 78 77 85Z M121 87 Q131 81 137 85 Q129 83 121 87Z','#dc9796')
  draw('M79 95 L81 100 M83 96 L84 99 M86 97 L86.6 98.9',null,'#efaca87d',.75)
  draw('M126 103 L119.5 101.1 L125 107.8 L120.5 113.9 L131 109Z','#fabfb699')
  draw('M123 104.1 L124.7 108.1',null,'#fff9ed',1.35)
  draw('M122.1 111.2 Q120 112.3 118.6 114.1 Q120 111.6 122.1 111.2Z','#d99592')
  draw('M105.2 123 Q111.5 120.55 116.9 123.1 Q111.2 122.4 105.2 123Z','#c47883')
  draw('M109.2 125.4 L112.5 125.6',null,'#fff6ef',1.03)
  draw('M80 75 Q93.5 68.8 109.6 77.3 Q98.1 74.3 93 74 Q84.9 73.8 80 75Z M119.5 79 Q128 73 134.9 76 Q129.1 75.6 119.5 79Z','#aa98bf')
  draw('M88 81 Q99 79.2 108.1 85.3 M124.6 89 Q129.5 86.3 133.4 87.7',null,'#d29695',.73)
  eye(ink,false,v,t)
  eye(ink,true,v,t)
 })
 // Pointed ear, rim and the inner notch at the base.
 draw('M58 90 C46 79 26 78.9 10.3 75 Q6.9 74.2 9.9 77.3 Q24 90.9 40 101 Q46 105 55 105.4 L61 97Z','#ffe3d4','#c58190',.95)
 draw('M13 77.6 C23 79 47 82 51 90 Q45.2 92.7 50.9 98.4 Q40 99.1 33 92Z',grad(17,80,44,98,'#d68889','#fdbba8','#ed9e97'))
 draw('M14 77.8 Q37 82 42.1 86.4 L35 86 Q32.1 89 39 95 Q26 87 14 77.8Z M42 86 Q35 89 43 95 Q32 88 42 86Z','#fdd3be')
 draw('M13 76.1 C37 81 48 81 54 90 M31.7 91.8 Q42.6 102 51 101',null,'#fff2db',1.39)
 // Long locks turn in front of the face, tapering to separate points.
 draw('M80 22 Q117 -1 137 37 Q146 50 146 73 Q144 106 128 112.5 Q141 100 132.1 60 Q127 96 109 98.1 Q117 91 114 86 Q106.5 76 104.7 48 Q99 69 80.2 81 Q80.4 98 87.8 107 Q77 102.3 72.1 94 Q73.8 107 84 116.8 Q43 104.2 54.7 59 Q44 76 12 74.4 Q39 65 51 45 Q61 28 80 22Z',
  grad(100,14,94,117,'#ebe4f5','#e9e2f3','#e3daef','#dbd0e8'),hairLine,.87)
 draw('M45 65 Q52 58 60 44 L54.7 59 Q44 77 14 74Z M70 68 Q67 95 74 105 Q75 99 71.8 88Z M128 46 Q142 63 137 88 L132 60 L128.1 77Z',mid)
 draw('M79 80 C80 52 93 22 105.2 16.1 Q110.7 17.3 111 24 Q99 23 91 37 Q81.9 53 79 80Z M112 24 Q117 16 120 20 Q127 27 132 42 Q122 23 112 24Z',dark)
 draw('M55 46 Q76 7 108 11 Q72 15 55 46Z M82 72 Q86 34 105 26 Q90 43 82 72Z M115 20 Q127 24 135 40 Q129 24 115 20Z','#f9f6ff')
 draw('M73 58 C71 81 74 96 86.3 105 Q80.1 96 80.1 83 Q79.9 100 73 58Z M113 60 Q121 80 110 97 Q118 94 122 84Z M140 70 Q145 98 130 110 Q141 101 140 70Z','#cbc0df')
 draw('M79.8 80.5 Q79 48 98.6 25 M104.9 47 Q105 36 109.6 28 M113.9 29 C125.6 41 122.5 60 122 65 M72 94 Q67 80 68.5 65 M97 62 Q92 71 81 79.8 M116 82 L114 66 M134 39 Q143 51 144.2 69.1',null,'#ad9ac8',.64)
 draw('M61.1 52 L66 45 L65.3 49 L70 44 L69 48 L72 45.8 L70 51.6 L68 50.1 L65.1 53 L65.1 50Z M89 45 L92.2 41 L92 44.2 L96 42.1 L94 47 L93 45 L89 47Z M108 40 L109 43.1 L111 41.7 L113 47 L111 45.45 L110.2 46.9Z M114 43 L116.1 46 L115 38Z M135.6 81 Q137.1 91 133 96Z','#fffdffad')
 draw('M71.5 51.5 Q75.4 37 82.6 31 M113.6 51 Q116 60 115.2 66 M99 52 Q98 55 96 58',null,'#fdfaff9f',1.06)
 draw('M133 49 Q142 31 158 44 Q173 66 149 83 Q136 82 133 49Z','#927bb569')
 rose(ink,t)
 g.restore()
}
