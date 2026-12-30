// Resting head and hair paths derived from S4 v010. Draw the negative space with the moving curl.
import {portrait} from '../../../../../attack_3/v001/paint/S4/v010/portrait.mjs'
import {curve} from '../../../../../attack_3/v001/paint/S4/v010/pose.mjs'
import {mix,smooth} from '../../../../../attack_3/v001/paint/S4/v010/../../S1/v007/ink.mjs'

// Each path pairs the two endpoint drawings in master coordinates. Tangents
// and control points carry separate offsets for the crown, bends and tips.
function line(ink,between){
 return (a,b,...colors)=>{
   const cp=b.match(/-?[\d.]+/g).map(Number)
   let i=0
   const cmd=a.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>{
     const xy=between([+x,+y],[cp[i++],cp[i++]])
     return xy[0].toFixed(2)+' '+xy[1].toFixed(2)
   })
   if(i!==cp.length||cmd.includes('NaN'))throw Error(a+' / '+b)
   return ink.draw(cmd,...colors)
 }
}
const edge='#a79cba32',ice='#e6ddee',h='#e1d9ec',lit='#ede6f3',s='#b6abcd',s2='#c4b8d6'
import {curl} from './curl.mjs'
export {backHair} from '../v002/portrait.mjs'
export function head(ink,p,art){
 const {g,draw,within,grad}=ink,{n}=p
 const t=curve(n,[[0,0],[7,.044],[13,.163],[18,.32],[25,.57],[32,.73],[41,.822],[49,.95],[59,1],[71,1]])
 const {nod:theta,earAngle,temple:flow,tuft}=p
 const q=line(ink,(a,b)=>mix(a,b,t))
 g.save();g.translate(...p.head);g.rotate(theta)
 // Leave a pocket of sky between the revolving horn and forelock.
 g.save()
 g.translate(curve(p.frame,[[0,0],[19,1.7],[36,9],[46,15.4],[54,19.5],[62,20.6],[71,20.5]]),0)
 let hornBack=q('M10 -116 C-1 -141 17 -164 42 -165 C29 -160 27 -145 34 -130 Q45 -108 33 -95 Q21 -87 -1 -96Z',
  'M-9 -122 C-21 -143 3 -151 -5 -169 C19 -158 2 -145 16 -133 Q33 -115 31 -92 Q17 -85 -19 -93Z',grad(-6,-168,36,-99,'#ddd3e7','#d3cae2','#baafcc'),edge,1)
 within(hornBack,()=>{
  q('M5 -125 Q30 -144 40 -121 M3 -140 Q22 -153 38 -133 M9 -153 Q17 -159 30 -151',
   'M-16 -125 Q12 -144 24 -121 M-15 -143 Q0 -155 19 -133 M-10 -156 Q0 -162 15 -152',null,'#b4a9c880',.98)
  q('M36 -157 Q39 -111 -1 -112 L-4 -98 L25 -87 Q53 -124 36 -157Z',
   'M7 -146 Q12 -122 -17 -111 L-23 -92 L11 -78 Q31 -115 7 -146Z','#a89cc333')
  q('M-4 -113 Q12 -135 44 -108 M8 -102 Q27 -121 46 -97',
    'M-8 -113 Q10 -130 24 -112 M4 -101 Q19 -116 31 -99',null,'#a698b988',.9)
  q('M12 -155 Q19 -162 30 -155 M6 -142 Q24 -155 30 -143 M8 -129 Q27 -145 31 -130',
   'M-9 -158 Q-1 -165 9 -156 M-10 -146 Q-1 -157 12 -142 M-12 -128 Q3 -143 15 -130',null,'#ece2ee87',1.09)
 })
 g.restore()
 const {at,metrics}=curl(p)
 p.curl=metrics
 const tuftPath=line(ink,(_,b)=>at(b))
 g.save();g.translate(0,-131);g.rotate(.022*tuft);g.translate(0,131)
 tuftPath('M-35 -127 C-66 -135 -57 -178 -26 -182 C-15 -184 -4 -175 -8 -161 Q-10 -179 -25 -177 C-44 -175 -50 -141 -28 -126Z','M-40 -128 C-78 -139 -51 -195 -11 -181 C6 -175 13 -162 3 -149 Q9 -180 -19 -176 C-59 -172 -48 -134 -28 -128Z',h,edge,.8)
 tuftPath('M-41 -174 C-51 -157 -43 -141 -34 -134 Q-60 -141 -41 -174Z','M-42 -173 C-50 -157 -43 -141 -34 -131 Q-57 -139 -42 -173Z',s2)
 tuftPath('M-50 -158 C-47 -175 -33 -184 -20 -181','M-48 -162 C-40 -178 -16 -189 -1 -174',null,lit,1)
 g.restore()
 // All the features, including the foreshortened eye and the rose,
 // share a chin pivot. The earrings swing about the two piercings.
 g.save()
 // Continuous underpainting of the temple and crown beneath the moving horn.
 q('M-97 -68 Q-75 -127 -37 -129 Q-1 -134 26 -86 L5 -38 Q-3 -21 -83 -46Z',
   'M-94 -66 Q-84 -115 -45 -127 Q-1 -139 31 -86 L7 -38 Q-23 -28 -81 -46Z',h)
 q('M-89 -87 Q-64 -78 -38 -121 C-52 -81 -67 -65 -93 -68Z',
   'M-92 -74 Q-64 -71 -49 -111 C-60 -77 -70 -70 -94 -65Z',s2)
 q('M-81 -67 C-83 -4 -104 5 -131 21 Q-84 13 -66 -27 Q-71 -57 -81 -67Z',
   'M-85 -63 C-97 6 -111 13 -152 35 Q-91 41 -68 -15 Q-58 -50 -85 -63Z',s2)
 q('M-85 -63 C-97 -10 -125 12 -164 16 Q-107 18 -84 -24 Q-77 -49 -85 -63Z',
   'M-83 -61 C-102 8 -151 30 -174 23 Q-96 26 -86 -16 Q-75 -37 -83 -61Z',h)
 // The far lock arcs behind the jaw and earring. Its root stays under
 // the rose, its tapered end follows the smaller, delayed outgoing arc.
 const far=ink.pen((x,y)=>{
   const u=smooth((y+72)/119)
   return [p.farLock*u,-.13*p.farLock*u]
 })
 far('M29 -72 C20 -51 20 -43 27 -15 Q32 15 38 29 Q37 3 31 -19 C27 -37 32 -37 29 -72Z',s2)
 far('M28 -74 Q20 -50 21 -29 C24 -15 24 4 34 18 Q39 25 35 38 C49 23 33 6 33 -13 Q33 -51 28 -74Z',ice,edge,.77)
 far('M26 -53 Q26 -20 31 -3 Q29 -30 35 -45 L32 -68Z',s)
 far('M31 -14 Q43 19 36 31 Q40 20 32 3Z',lit)
 portrait(ink,p,art)
 // Fill the sliver exposed between the eyes, then paint the free point
 // of the fringe on its own arc. Do not cover the iris or the eyelashes.
 g.save();g.translate(-110,-140)
 draw('M111 79 Q116 89 108 98 L117 100 Q121 96 124 89 L126 79Z',grad(107,80,121,100,'#f7d9d0','#fde3d7','#f9ddd3'))
 const bang=ink.pen((x,y)=>[p.fringe*smooth((y-42)/54),-.14*p.fringe*smooth((y-54)/47)])
 bang('M105 47 C106 61 115 74 114 84 Q114 93 109 98 C120 99 129 76 132 57 Q128 44 123 41Z',grad(104,56,132,65,'#e8dfef','#ebe4f2','#e6dff0'))
 bang('M112 66 Q120 86 110 97 Q116 85 112 66Z','#d6cbe2')
 bang('M109 98 C120 98 126 79 129 68 Q124 94 109 98Z','#cfc3dc')
 bang('M116 52 Q121 69 118 79 Q118 67 116 52Z','#f6eff44a')
 const wisp=ink.pen((x,y)=>[p.fringe*smooth((y-65)/55)*1.36,-.18*p.fringe*smooth((y-78)/37)])
 wisp('M73 82 Q75 98 89 108 Q79 105 73 97Z','#e1d8ea')
 wisp('M75 88 Q81 103 89 108 Q81 104 75 88Z','#c9bed94d')
 const side=ink.pen((x,y)=>[p.farLock*.51*smooth((y-62)/53),-.12*p.farLock*smooth((y-65)/54)])
 side('M141 71 Q144 96 127 114 Q147 106 151 76Z',ice)
 side('M143 79 Q141 103 127 114 Q141 109 147 96Z','#d4c7e06e')
 g.restore()
 const tassel=(x,y,r)=>{
   g.save();g.translate(x,y);g.rotate(r)
   draw('M0 -6 L0 15',null,'#ebb176',1.65)
   draw('M-1 -2 Q-5 -6 0 -8 Q5 -5 1 -2Z','#fbd6a4','#d6915f',.7)
   ink.gem(0,4,5.58,7.56,-.038)
   draw('M-.5 -6 L.8 -5',null,'#fff1bb',1.08)
   draw('M-2.4 11 L2.6 11 Q6 24 7.1 40 Q0 42 -7.5 40 Q-6 23 -2.4 11Z',grad(-6,14,6,14,'#d2c7d8','#f8f3ef','#e5deed'),edge,.66)
   draw('M-1 14 L-2 36 M2 20 L2 37',null,'#f4edf8',1)
   draw('M-2 11 L2 11 L3 14 L-3 14Z','#fed7a6','#ddab83',.45)
   draw('M1 15 L2 35 M-2 22 L-3 36',null,'#cec4da',.55)
   g.restore()
 }
 tassel(-63.6,-29.1,earAngle-theta)
 const flutter=line(ink,(a,b)=>{
  const xy=mix(a,b,t)
  const u=smooth((b[1]+63)/86),w=smooth((b[1]+6)/79)
  const t0=flow*.77*u*(1-w)+p.endLock*w
  xy[0]+=t0
  xy[1]+=w*p.fold-.095*flow*u
  return xy
 })
 flutter('M-48 -78 C-66 -34 -24 15 -68 8 C-27 26 -35 -40 -39 -49 Q-48 -68 -48 -78Z',
  'M-48 -72 C-66 -23 -36 3 -76 43 C-45 31 -29 15 -43 -42 Q-52 -62 -48 -72Z',ice,edge,.82)
 flutter('M-55 -27 C-47 6 -62 8 -70 11 C-63 10 -57 11 -53 8 C-47 4 -45 -11 -55 -27Z',
  'M-48 -34 C-31 27 -114 34 -79 78 C-91 52 -52 41 -44 23 C-40 12 -37 -16 -48 -34Z',s2)
 flutter('M-55 -28 C-51 7 -63 7 -69 10 C-59 13 -53 4 -54 1 C-49 -3 -52 -15 -55 -28Z',
  'M-48 -31 C-36 24 -105 39 -80 75 C-92 45 -58 42 -46 21 C-37 4 -39 -17 -48 -31Z',ice)
 flutter('M-48 -51 Q-44 -29 -48 -22 Q-52 -34 -48 -51Z','M-51 -55 Q-40 -32 -44 -19 Q-51 -38 -51 -55Z',s2)
 flutter('M-45 -45 C-39 -29 -24 16 -69 8 Q-30 14 -45 -45Z','M-44 -48 C-26 16 -52 39 -76 52 Q-31 12 -44 -48Z',h)
 flutter('M-48 -55 C-52 -37 -40 -14 -51 1','M-47 -49 C-49 -28 -28 -4 -65 34',null,'#ede7f4a8',.62)
 // The smaller inside lock rests on the neckline and lifts from the plate.
 flutter('M-50 -19 C-47 -8 -52 3 -55 4 Q-55 7 -52 7 C-56 7 -58 5 -57 3 C-53 -3 -51 -14 -50 -19Z',
    'M-40 -20 C-21 42 -86 48 -51 70 Q-65 66 -65 58 C-68 45 -53 36 -44 24 C-38 12 -42 -6 -40 -20Z',s2)
 flutter('M-46 -20 C-43 -6 -53 -1 -54 5 Q-54 6 -51 7 Q-56 7 -56 3 C-53 -3 -47 -7 -46 -20Z',
    'M-44 -20 C-26 21 -66 39 -63 58 Q-63 66 -52 69 Q-69 66 -68 55 C-67 38 -33 31 -44 -20Z',ice)
 // A separate narrow reflection on the rolled inner edge travels
 // with the curl rather than remaining on the collar.
 const fine=ink.pen((x,y)=>{
  const u=smooth((y+63)/86),w=smooth((y+6)/79)
  return [flow*.77*u*(1-w)+p.endLock*w,w*p.fold-.095*flow*u]
 })
 fine('M-52 -28 C-50 -9 -41 14 -64 37 Q-92 59 -80 75 Q-89 60 -62 40 C-38 19 -49 -8 -52 -28Z','#fcf5fa50')
 g.restore()
 let near=q('M-67 -87 C-103 -102 -117 -127 -99 -155 C-81 -184 -98 -205 -123 -208 C-94 -222 -54 -196 -62 -158 C-72 -124 -48 -125 -32 -118 Q-43 -91 -67 -87Z',
   'M-71 -74 C-111 -89 -130 -126 -106 -155 C-92 -176 -109 -186 -129 -190 C-98 -200 -61 -179 -76 -147 C-85 -125 -61 -117 -49 -109 Q-60 -79 -71 -74Z',grad(-115,-179,-65,-84,'#d6cce3','#d4cae1','#cfc4de'),edge,.99)
 within(near,()=>{
  q('M-123 -207 C-92 -207 -79 -175 -96 -147 C-113 -113 -64 -91 -50 -93 L-86 -67 L-148 -152Z',
    'M-129 -190 C-104 -191 -78 -180 -103 -149 C-121 -110 -64 -84 -47 -90 L-86 -67 L-148 -152Z','#b6aac9')
  q('M-111 -209 Q-86 -210 -72 -185 Q-72 -199 -80 -205 Q-93 -214 -111 -209Z M-88 -155 Q-102 -126 -77 -110 Q-97 -133 -88 -155Z',
   'M-125 -190 Q-90 -194 -78 -172 Q-78 -184 -91 -189 Q-106 -196 -125 -190Z M-96 -154 Q-116 -129 -88 -102 Q-108 -134 -96 -154Z','#e7dff046')
  q('M-99 -118 Q-74 -97 -49 -102 L-50 -81 L-64 -74 Q-85 -90 -99 -118Z',
   'M-103 -116 Q-91 -93 -52 -99 L-55 -79 L-69 -68 Q-96 -84 -103 -116Z','#9586ae50')
  q('M-89 -185 Q-73 -202 -57 -185 M-91 -171 Q-78 -182 -62 -167 M-98 -153 Q-81 -172 -60 -154 M-105 -135 Q-91 -149 -62 -138 M-103 -115 Q-92 -135 -64 -124 M-88 -100 Q-86 -122 -56 -119 M-72 -90 Q-67 -116 -45 -113',
    'M-95 -176 Q-75 -184 -70 -166 M-101 -163 Q-92 -174 -72 -159 M-108 -151 Q-94 -166 -72 -143 M-111 -132 Q-100 -151 -74 -134 M-108 -112 Q-101 -129 -75 -121 M-95 -94 Q-94 -116 -68 -117 M-73 -81 Q-79 -109 -58 -112',null,'#b8abca90',.95)
  q('M-116 -209 Q-89 -213 -72 -192 M-95 -173 Q-84 -183 -64 -170 M-100 -136 Q-78 -149 -64 -137 M-79 -105 Q-73 -119 -59 -119',
    'M-124 -190 Q-101 -196 -80 -175 M-101 -163 Q-88 -175 -74 -158 M-109 -132 Q-93 -147 -78 -133 M-85 -103 Q-81 -116 -66 -116',null,'#ece5f370',1.04)
  q('M-100 -198 Q-85 -206 -75 -200 M-55 -114 Q-65 -104 -60 -94',
   'M-110 -185 Q-98 -191 -89 -187 M-56 -106 Q-64 -94 -61 -84',null,'#b7abc599',.79)
 })
 g.restore()
}
