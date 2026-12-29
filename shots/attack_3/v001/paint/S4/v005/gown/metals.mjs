export function metal(ink){
 const {draw,grad,g}=ink
 function star(x,y,r,w,rotation=0){
  g.save();g.translate(x,y);g.rotate(rotation)
  const ray=(i,f=i%2?.244:i%4?.72:1)=>[Math.cos(i*Math.PI/8)*w*f,Math.sin(i*Math.PI/8)*r*f]
  const path='M'+Array.from({length:16},(_,i)=>ray(i)).join(' L')+'Z'
  draw(path,grad(-w,-r,w,r,'#fff0d3','#f6cb96','#e7b476'),'#f8cb9b',.61)
  for(let i=0;i<16;i+=2){
   draw('M0 0 L'+ray(i-1)+' L'+ray(i)+'Z',i<10?'#fce1bce8':'#ffedc9')
   draw('M0 0 L'+ray(i)+' L'+ray(i+1)+'Z',i<8?'#e3a97680':'#f5bf8266')
  }
  draw('M'+ray(4,.29)+' L'+ray(0,.13)+' L'+ray(12,.29)+' L'+ray(8,.13)+'Z','#fff3d1')
  g.restore()
 }
 function gem(x,y,w,h,angle=0){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(w,h)
  draw('M0 -1.04 L1.02 0 L0 1.02 L-1.02 0Z','#edb77d','#cc946e',.043)
  draw('M0 -1.02 L.08 -.77 L-.76 .02 L-.97 0Z M.76 0 L.985 -.03 L0 1.01 L-.07 .77Z','#ffeac2')
  draw('M-.98 0 L-.73 -.07 L0 .73 L0 1.01 Z M0 -1 L.94 -.01 L.68 .06 L-.06 -.76Z','#ffcf9d')
  draw('M0 -.76 L.75 0 L0 .76 L-.75 0Z','#2d4cbf','#dca36a',.047)
  draw('M-.02 -.704 L-.67 -.01 L.00 -.06Z','#78bcff')
  draw('M-.03 -.69 L.15 -.18 L.55 -.11 L.07 -.01Z','#407de8')
  draw('M-.695 -.01 L.016 -.08 L-.006 .716Z','#2c69e4')
  draw('M.016 -.08 L.492 .168 L-.006 .716Z','#468bfa')
  draw('M.47 .168 L.713 .015 L-.006 .716Z','#3866e5')
  draw('M-.59 -.07 L-.25 -.19 L.19 -.08 L-.09 .005 L-.49 .017Z M.37 .22 L.48 .204 L.135 .492Z','#a8e3ff')
  draw('M-.46 -.1 L-.26 -.16 L-.17 -.045 L-.44 -.044Z M-.48 -.13 L-.4 -.32 L-.395 -.095 L-.44 -.01 L-.49 .08Z','#effaff')
  g.restore()
 }
 return {...ink,star,gem}
}
