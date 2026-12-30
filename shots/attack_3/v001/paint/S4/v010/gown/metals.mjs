export function metal(ink){
 const {draw,grad,g}=ink
 function star(x,y,r,w,rotation=0){
  g.save();g.translate(x,y);g.rotate(rotation)
  const ray=(i,f=i%2?.245:i%4?.762:1)=>[Math.cos(i*Math.PI/8)*w*f,Math.sin(i*Math.PI/8)*r*f]
  const path='M'+Array.from({length:16},(_,i)=>ray(i)).join(' L')+'Z'
  draw(path,grad(-w,-r,w,r,'#ffddba','#f7cfb0','#edbd95'),'#f4cca480',.61)
  for(let i=0;i<16;i+=2){
   draw('M0 0 L'+ray(i-1)+' L'+ray(i)+'Z',i<10?'#f8d1ab87':'#fad4b196')
   draw('M0 0 L'+ray(i)+' L'+ray(i+1)+'Z',i<8?'#e6b48948':'#f3bf8a53')
  }
  draw('M'+ray(4,.29)+' L'+ray(0,.13)+' L'+ray(12,.29)+' L'+ray(8,.13)+'Z','#ffe8c283')
  g.restore()
 }
 function gem(x,y,w,h,angle=0){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(w,h)
  draw('M0 -1.04 L1.02 0 L0 1.02 L-1.02 0Z','#f6c89b','#d2a3834c',.043)
  draw('M0 -1.02 L.08 -.77 L-.76 .02 L-.97 0Z M.76 0 L.985 -.03 L0 1.01 L-.07 .77Z','#ffdbad98')
  draw('M-.98 0 L-.73 -.07 L0 .73 L0 1.01 Z M0 -1 L.94 -.01 L.68 .06 L-.06 -.76Z','#f6cdac')
  draw('M0 -.76 L.75 0 L0 .76 L-.75 0Z','#346be6','#e2b28a72',.047)
  draw('M-.02 -.704 L-.67 -.01 L.00 -.06Z','#72acfe')
  draw('M-.03 -.69 L.15 -.18 L.55 -.11 L.07 -.01Z','#4983f3')
  draw('M-.695 -.01 L.016 -.08 L-.006 .716Z','#3467e1')
  draw('M.016 -.08 L.492 .168 L-.006 .716Z','#4083f6')
  draw('M.47 .168 L.713 .015 L-.006 .716Z','#316cea')
  draw('M-.59 -.07 L-.25 -.19 L.19 -.08 L-.09 .005 L-.49 .017Z M.37 .22 L.48 .204 L.135 .492Z','#9ad3ff91')
  draw('M-.46 -.1 L-.26 -.16 L-.17 -.045 L-.44 -.044Z M-.48 -.13 L-.4 -.32 L-.395 -.095 L-.44 -.01 L-.49 .08Z','#d3f2ff5b')
  g.restore()
 }
 return {...ink,star,gem}
}
