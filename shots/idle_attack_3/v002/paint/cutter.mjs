import {Path2D,createCanvas,ImageData} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
// S1's native cubic ink sampler with room for the moving collar and the
// returning shoulder. The destination window must cover both positions.
export function cutter(g) {
 function cel(img,clip,pivot,shift,turn=0){
  g.save()
  g.translate(pivot[0]+shift[0],pivot[1]+shift[1])
  g.rotate(turn)
  g.translate(-pivot[0],-pivot[1])
  if(clip)g.clip(typeof clip==='string'?new Path2D(clip):clip)
  // Sample every rigid feature once, at native resolution. Keep the
  // positions subpixel-accurate without filtering the pupils twice.
  const [left,top,right,bottom]=clip.getBounds?clip.getBounds():new Path2D(clip).getBounds()
  const pad=8+Math.ceil(Math.max(Math.abs(shift[0]),Math.abs(shift[1]))+Math.abs(turn)*260)
  const sx=Math.floor(left-pad),sy=Math.floor(top-pad)
  const w=Math.ceil(right+pad+1)-sx,h=Math.ceil(bottom+pad+1)-sy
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
 return cel
}
