import {setting} from './settings.mjs'
const steel='#64557d',glint='#fcf6ff',violet='#41355f',cold='#9c90bb'
export function enamel(ink){
 const {draw,within,grad}=ink
 const shell='M-37 10 Q-33 4 -36 -14 L-35 -21 L-29 -16 Q-26 -29 -10 -38 L-6 -43 L-7 -37 Q22 -42 18 -71 C31 -62 39 -42 32 -12 Q45 -9 50 -3 Q32 2 48 22 Q52 25 55 32 L48 31 Q66 45 68 67 Q70 77 59 86 C51 65 32 59 11 51 L-9 27 Q-17 15 -37 10Z'
 const steelRay=grad(-36,-19,41,8,'#b3a6ce','#eae3f5','#998bb5','#584d73','#8d7ca2')
 const edge=draw(shell,grad(-30,21,52,57,'#372c53','#2c2344','#504367'),steel,1.26)
 within(edge,()=>{
  // The return of the cloak sits under the lowest steel plate.
  draw('M-23 -4 L43 11 L80 65 Q63 76 51 92 L24 65 L30 34 L12 50 L-4 26Z',
   grad(2,25,62,53,'#332854','#544784','#413366','#5b4d68'))
  draw('M11 37 L61 55 L83 86 L34 94Z','#362e50ae')
  draw('M19 38 Q38 42 50 53 Q37 46 30 57 L14 51Z','#544687')
  const ribbon=draw('M-3 33 C17 26 49 36 63 55 L74 70 C51 51 33 50 0 43Z',grad(15,30,50,59,'#e0d6ef','#f9f2f7','#f0e5f4'),'#eab583',1.86)
  within(ribbon,()=>{
   draw('M8 35 C13 33 13 40 19 38 C24 33 13 33 20 40 Q23 43 29 42 C36 43 29 36 27 40 C24 44 43 48 42 44 Q40 40 38 42 C35 45 46 52 49 50 Q54 45 45 46 Q44 49 60 58',null,'#f5bc89',2.09)
   draw('M14 35 Q18 37 14 39 L11 36Z M21 37 L25 37 L24 39Z M33 41 L36 42 L34 44Z M55 51 L61 54 L58 55Z','#ffcd96')
   draw('M9 41 Q38 44 58 58 M28 34 Q51 40 61 55',null,'#ffdfb2',1.15)
  })
  draw('M-2 34 Q17 23 51 39 L47 33 C31 16 11 11 -7 23Z',grad(16,15,21,31,'#8b7b9e','#211d38','#564972'),violet,1.16)
  draw('M1 29 Q23 16 48 35 Q28 22 1 29Z','#9388ad')
  // High hooked fin and its polished lower ridge.
  const fin=draw('M-21 -43 Q17 -45 18 -77 C38 -62 46 -30 30 -5 L17 -1 Q3 9 -9 1 L-26 -19Z',grad(5,-56,29,-11,'#b9aed4','#c4bad7','#e7dff1','#9080a8'),steel,1.1)
  within(fin,()=>{
   draw('M15 -76 Q30 -51 16 -27 Q9 -12 -14 -10 L-4 12 L26 8 L48 -21 L32 -69Z',grad(14,-37,35,-34,'#6b5c82','#a599bf','#75648b'))
   draw('M18 -71 C32 -43 18 -13 -8 -6 Q17 -18 21 -37 Q28 -54 18 -71Z','#faf6ff')
   draw('M18 -67 C19 -33 -11 -34 -18 -31 Q2 -24 13 -36 Q26 -50 18 -67Z','#eadff1')
   draw('M9 -21 Q16 -22 22 -33 L15 -17Z M25 -37 L26 -51 L27 -40Z',glint)
   draw('M23 -64 Q35 -39 29 -21 Q32 -44 23 -64Z','#e4d8ef')
   draw('M32 -23 L23 -15 L11 -7 L33 -8Z','#67577d')
  })
  // Upper fluted plate, with two shaded recesses separated by a ridge.
  draw('M-39 -23 C-30 -20 -24 -29 -12 -37 L-6 -44 Q-13 -32 -2 -28 Q-8 -12 7 -10 Q18 -7 26 -10 L31 15 L-1 28 L-20 17 L-40 14Z',steelRay,steel,1.21)
  draw('M-37 -20 Q-24 -18 -7 -42 C-16 -21 -31 -32 -31 -6 L-36 1 L-31 -8Z','#f4f0fa')
  draw('M-6 -42 L-6 -20 L-15 -10 L-1 -7 L-13 -4 Q-19 -7 -15 -16Z','#7d6e99')
  draw('M-7 -36 L-8 -22 L-17 -10 L-21 -10 L-15 -22Z','#fbf8ff')
  draw('M-7 -24 C-22 -26 -34 -4 -11 -7 Q-19 -8 -10 -18Z M-5 -25 Q13 -26 5 -10Z','#342945',steel,.79)
  draw('M-10 -23 Q-22 -21 -22 -9 Q-25 -13 -20 -20 Q-14 -25 -10 -23Z M0 -24 Q9 -22 6 -13 L10 -15 Q12 -23 0 -24Z','#a896c3')
  draw('M-33 -10 C-33 4 -23 10 -10 4 L-1 14 L-4 28 C-9 8 -25 -2 -33 9Z','#433656')
  draw('M-34 -16 Q-34 -1 -30 -4 L-33 5 L-38 8Z','#4a395f')
  // Outward spur with a reflected line along the ridge.
  draw('M2 3 Q21 -16 34 -11 Q44 -8 52 -3 Q34 2 48 22 L37 23 Q31 1 10 24 L-3 20Z',grad(7,4,44,20,'#3d3154','#665784','#b0a2c2','#76638d'),steel,.9)
  draw('M9 3 Q27 -11 47 -4 Q22 -5 14 13Z','#aaa0c3')
  draw('M13 0 Q26 -8 45 -5 Q26 -5 13 0Z',glint)
  draw('M47 -3 Q30 1 44 19 Q35 15 34 9 Q30 -4 47 -3Z','#7e6c94')
  draw('M13 21 C14 5 32 2 34 21 Q22 11 13 21Z M-28 5 L-5 1 L7 28 L-2 29 Q-12 8 -28 5Z','#302340')
  // Raised lower silver edges overlap the white far sleeve.
  draw('M-38 9 C-24 -1 -8 9 -12 25 L-3 22 L8 28 C17 13 40 20 57 33 C37 27 23 22 12 32 L10 52 C-4 30 -12 23 -16 35 C-14 15 -23 10 -38 11Z',grad(-14,6,9,43,'#f1edf6','#8c7da6','#d9cde6','#fef7ff'),steel,1.1)
  draw('M-35 8 Q-17 6 -16 23 Q-21 10 -35 10Z M-17 14 Q-12 24 -8 12 L-5 21 L-14 29Z M13 25 Q29 18 50 29 Q32 22 13 29Z',glint)
  draw('M-17 25 Q-8 21 9 42 L9 52 L-23 39Z M10 32 Q23 20 42 28 Q24 24 11 35Z','#79688c')
  draw('M-35 7 Q-18 2 -14 14 M14 23 Q29 14 52 32',null,glint,.97)
  draw('M-1 -26 L7 17 L9 32 Q-6 3 -28 3Z','#2c1d4099')
  draw('M-30 8 L-33 13 L-36 8 L-33 5Z','#ffe2a5','#b08278',.96)
  setting(ink,1,-1.25,25.5,29.2,-.199)
 })
 draw(shell,null,steel,.96)
}
