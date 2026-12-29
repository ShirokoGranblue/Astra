// Cel drawing primitives. All construction points are in 2048 x 1536 master units.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
const local=createRequire(resolve('output/s1-body-v001/renderer.cjs'))
export const {createCanvas,ImageData,Path2D}=local('@napi-rs/canvas')
export const clamp=t=>Math.max(0,Math.min(1,t))
export const smooth=t=>clamp(t)**2*(3-2*clamp(t))
export const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
export const add=([x,y],[a,b])=>[x+a,y+b]
export const scale=(v,t)=>v.map(a=>a*t)
export const zero=[0,0]
export function makeInk(g){
 g.lineJoin='round'; g.lineCap='round'
 const grad=(x0,y0,x1,y1,...colors)=>{
  let p=g.createLinearGradient(x0,y0,x1,y1)
  colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c))
  return p
 }
 function draw(d,fill,line,w=1){
  const p=typeof d==='string'?new Path2D(d):d
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke(p)}
  return p
 }
 function within(p,fn){g.save();g.clip(p);fn();g.restore()}
 // The input is a list of cubic control vertices, never sampled image pixels.
 function pen(fn){
  return (d,...args)=>draw(d.replace(/(-?[.0-9]+)[ ,]+(-?[.0-9]+)/g,(_,x,y)=>{
   const [u,v]=fn(Number(x),Number(y))
   return (Number(x)+u).toFixed(3)+' '+(Number(y)+v).toFixed(3)
  }),...args)
 }
 function star(x,y,r,w,twist=0,blue=false){
  g.save();g.translate(x,y);g.rotate(twist)
  const ray=(i,t=1)=>{
   const f=(i%2?.255:i%4?.70:1)*t
   return [Math.cos(i*Math.PI/8)*w*f,Math.sin(i*Math.PI/8)*r*f]
  }
  for(let i=0;i<16;i+=2){
   const a=ray(i-1),b=ray(i),c=ray(i+1)
   draw('M0 0 L'+a+' L'+b+' L'+c+'Z','#f6c28f','#fbd9b4',.85)
   draw('M0 0 L'+a+' L'+b+'Z',i<6||i>10?'#ffe7c4':'#fff0d3')
   draw('M0 0 L'+b+' L'+c+'Z','#f3b980b8')
  }
  draw('M0 '+(-r*.36)+' L'+(w*.13)+' 0 L0 '+(r*.36)+' L'+(-w*.13)+' 0Z',blue?'#5486eb':'#ffe7c9')
  g.restore()
 }
 function gem(x,y,w,h,angle=0){
  g.save();g.translate(x,y);g.rotate(angle)
  draw('M0 '+(-h)+' L'+w+' 0 L0 '+h+' L'+(-w)+' 0 Z','#f6c998','#f9dfc2',.85)
  const u=w*.70,v=h*.70
  g.scale(u,v)
  draw('M0 -1 L1 0 L0 1 L-1 0Z','#2f53cb')
  draw('M0 -1 L-.94 0 L.06 -.04Z','#76c1ff')
  draw('M0 -1 L.06 -.04 L1 0Z','#385fe4')
  draw('M-.96 0 L.06 -.04 L0 1Z','#3169ef')
  draw('M.06 -.04 L.75 .26 L0 1Z','#4a90f6')
  draw('M-.8 -.07 L-.34 -.17 L.14 -.08 L-.07 .01 L-.57 .02Z','#bcf4ff')
  draw('M0 -1 L-.81 .13 L0 1 L-.99 .01Z','#3156cf70')
  g.restore()
 }
 function cel(img,clip,pivot,shift,turn=0){
  g.save()
  g.translate(pivot[0]+shift[0],pivot[1]+shift[1])
  g.rotate(turn)
  g.translate(-pivot[0],-pivot[1])
  if(clip)g.clip(typeof clip==='string'?new Path2D(clip):clip)
  // Sample every rigid feature once, at native resolution. Keep the
  // positions subpixel-accurate without filtering the pupils twice.
  const [left,top,right,bottom]=clip.getBounds?clip.getBounds():new Path2D(clip).getBounds()
  const sx=Math.floor(left-8),sy=Math.floor(top-8)
  const w=Math.ceil(right+9)-sx,h=Math.ceil(bottom+9)-sy
  const data=img.getContext('2d').getImageData(sx-12,sy-12,w+24,h+24).data
  const dest=new Uint8ClampedArray(w*h*4)
  const cos=Math.cos(turn),sin=Math.sin(turn),ox=pivot[0],oy=pivot[1]
  const cubic=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
  const stride=(w+24)*4
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const dx=sx+x+.5-ox-shift[0],dy=sy+y+.5-oy-shift[1]
   const u=ox+dx*cos+dy*sin-sx+11.5,v=oy+dy*cos-dx*sin-sy+11.5
   const aa=Math.floor(u),bb=Math.floor(v),tx=u-aa,ty=v-bb
   const i=bb*stride+aa*4
   if(aa<1||aa>=w+22||bb<1||bb>=h+22)continue
   if(data[i+3]+data[i+7]+data[i+stride+3]+data[i+stride+7]===0)continue
   const pos=(y*w+x)*4
   for(let k=3;k>=0;k--){
    const row=(r)=>{
     const j=i+stride*r+k
     if(k===3)return cubic(data[j-4],data[j],data[j+4],data[j+8],tx)
     return cubic(data[j-4]*data[j-1-k],data[j]*data[j+3-k],data[j+4]*data[j+7-k],data[j+8]*data[j+11-k],tx)
    }
    const ch=cubic(row(-1),row(0),row(1),row(2),ty)
    dest[pos+k]=k===3?ch:ch/Math.max(1,dest[pos+3])
   }
  }
  const surface=createCanvas(w,h)
  surface.getContext('2d').putImageData(new ImageData(dest,w,h),0,0)
  g.setTransform(2,0,0,2,0,0)
  g.imageSmoothingEnabled=false
  g.drawImage(surface,sx,sy)
  g.restore()
 }
 return {g,draw,grad,within,pen,star,gem,cel}
}
