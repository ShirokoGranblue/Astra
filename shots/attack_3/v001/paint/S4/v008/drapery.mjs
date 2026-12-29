// The cuff pivots with the ulna. The palm follows it while the four
// exposed fingers curl on independent arcs with a small inertial lag.
export function freeHand(ink,p,drift){
 const {draw,grad,within,g}=ink
 const skin='#be7d8a',dark='#382d4c'
 const relax=Math.sin(p.turn*Math.PI)*.059
 function digit(x,y,angle,path,fill,detail,shadow){
  g.save();g.translate(x,y);g.rotate(angle)
  const form=draw(path,fill,skin,.9)
  within(form,()=>{
   draw(shadow,'#df9e9765')
   draw(detail,null,'#fff3e9',1.07)
  })
  g.restore()
 }
 digit(11.4,36,relax*.78,'M-1 0 L6 1 L6 14 Q4 21 -1 25 L-10.2 30.5 Q-12 30 -11 27.8 Q-9.6 25 -3 18 L0 12Z','#eeafa9',
  'M-10 28.6 L-8.5 26.6','M-2 5 L4 23 L-6 29Z')
 digit(14.3,37,.012+relax,'M-3 0 L5 1 L5 15 Q4.5 22 1 25 L-11 33.2 Q-14 34.5 -13 31.8 Q-12.9 30 -10 26.4 L-3 18 L-1.7 11Z','#f6c5b9',
  'M-12.1 32 L-9 29','M4 16 Q4 28 -11 33 L-3 23Z')
 digit(17.1,38,relax*.67,'M-3 0 L6 0 L4 17 Q1.7 27 -3 30 L-12 40 Q-13.6 41.5 -15 39.3 Q-16 36 -13 31.2 Q-5 20 -5 16.3Z',
  grad(13,52,1,70,'#f5c6bb','#ffdbce','#f9cbbe'),'M-14.5 38.9 L-13 35.7 M-4 20 L-4 21.6','M-1 0 Q-1 21 -6 24 L-16 40 L-18 16Z')
 digit(22,33,-.072+relax*.51,'M-5 2 L5 3 L4 19 Q4 23 1 29 L-4.6 42.1 Q-5 46 -7.4 44 Q-9 43 -9 38 Q-8 34 -6.4 26 L-5.2 20Z',
  grad(25,44,11,72,'#ffd4c8','#ffe4d5','#fff1dc'),'M1.4 18.4 L-.4 22 M-6.6 42.2 L-6.1 39.5','M-5 2 L-3 18 L-8 43 L-12 25Z')
 digit(.1,17,-.035*drift,'M-7 -1 L5 1 Q6 19 5 27 Q4 35 1 34 Q-1 34 -2 29 L-4 16 L-8 8Z',
  grad(-2,20,3.2,49,'#f4b9a9','#ffdccd','#ffeadd'),'M2.7 26 L2.2 31 M1 12 L3 9','M-8 3 L5 3 L6 11 Q-2 8 -2 21Z')
 const glove=draw('M-14 -3 C-10 -8 5 -8 12 -4 Q15 5 21 15 Q29 26 27.5 39 Q22 37 16 42 L9 39 Q7 35 5 27 Q0 20 -7 26 Q-15 19 -13 7Z',
  grad(-11,28,23,14,'#473756','#594c68','#514361','#403751'),dark,1.12)
 within(glove,()=>{
  draw('M-12 -4 Q-13 11 -6 14 L-7 8 Q-2 23 6 25 Q-3 22 -7 30 L-16 19Z M14 13 Q22 24 20 36 Q16 31 14 13Z','#75628172')
  draw('M-13 1 Q-.2 -6.3 13 -.4 L11 7 Q-.4 1 -11 11Z M-13 17 Q-7 21 -5 24 L-9 26Z M6 28 L9 19 Q9.8 24 8 26 L13 30 Q11 25 10 22 Q16 29 16 42 Q12 33 6 28Z','#30274269')
  draw('M-7 23 C-7 18 2 19 6 29 M11 33 Q19 40 28 35 M3 8 Q12 10 14 17',null,'#857896',.75)
  draw('M-7 22 Q0 16 5 23 M8 29 L12 36 M17 39 L16 34 M23 33 L23.5 39',null,dark,.87)
  draw('M-7 14 Q2 10 9 13 Q-3 12 -7 14Z','#9585a366')
 })
 draw('M-19 -1 Q-7 -10 12 -5 L14 -8 Q-9 -15 -19 -5Z','#eae1ef','#a090b3',.86)
 draw('M-16 -5 Q-4 -12 12 -7',null,'#fffcff',1.13)
 draw('M-14 -10 Q-3 -14 11 -12',null,'#ffdda7',1.74)
}
// A fixed number of links keeps the chain from flickering on a turn.
export function chain(ink,a,b,c,d,gauge,count){
 const {draw}=ink
 const pt=t=>a.map((x,k)=>x*(1-t)**3+3*b[k]*t*(1-t)**2+3*c[k]*t*t*(1-t)+d[k]*t**3)
 const path='M'+a+' C'+b+' '+c+' '+d
 draw(path,null,'#a56f57',2.71*gauge)
 draw(path,null,'#ffd28b',1.83*gauge)
 for(let i=0;i<count;i++){
  const t=(i+.5)/count,q=pt(t),l=pt(t-.35/count),r=pt(t+.35/count)
  const u=r[0]-l[0],v=r[1]-l[1],m=Math.max(.001,Math.hypot(u,v))
  const h=gauge*((i%2)?.53:1.39)
  const at=k=>[q[0]+v*k*h/m,q[1]-u*k*h/m]
  draw('M'+l+' Q'+at(1.1)+' '+r+' Q'+at(-1.3)+' '+l+'Z','#b77763','#ffbe84',.58*gauge)
  draw('M'+l+' Q'+at(1.2)+' '+r,null,'#ffe9b9',.84*gauge)
 }
}
