// Resolve the ink at twice master resolution. A four-tap weighted average
// samples either side of each subpixel pair, preserving narrow gold lines
// moving off the pixel centre. Retain the exact coverage sample along the
// transparent perimeter so small tips, the heel and ground line stay put.
export function resolveInk(src, dst, portrait, shoulder){
 const {width:w,height:h}=dst, context=dst.getContext('2d')
 const a=src.getContext('2d').getImageData(0,0,src.width,src.height).data
 const image=context.getImageData(0,0,w,h)
 const out=image.data
 const stride=src.width*4, idxs=[-4,0,4,8]
 // Native cel fragments already carry one high-resolution antialias pass.
 // Reconstruct the eyes, the rose and the enamel star with a tighter filter.
 const [hx,hy]=portrait,[sx,sy]=shoulder
 if(src.width!==2*w||src.height!==2*h)throw Error('expected the 2x ink surface')
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const b=(y*w+x)*4
  if(out[b+3]!==255||out[b+7]!==255||out[b-1]!==255||out[b+3-4*w]!==255||out[b+3+4*w]!==255)continue
  const j=y*2*stride+x*8
  let ok=true
  for(const u of idxs){
   const n=j+u+3
   if(a[n]+a[n-stride]+a[n+stride]+a[n+stride*2]!==1020){ok=false;break}
  }
  if(!ok)continue
  let fringe=.8
  if(Math.abs(x-hx+24)<116&&Math.abs(y-hy+71)<94){
   const d=((x-hx+24)/116)**2+((y-hy+71)/94)**2
   fringe-=.65*Math.max(0,Math.min(1,(1-d)*2.6))
  }
  if(Math.abs(x-sx-9)<66&&Math.abs(y-sy)<76){
   const d=((x-sx-9)/66)**2+((y-sy)/76)**2
   fringe-=.86*Math.max(0,Math.min(1,(1-d)*2))
  }
  const core=4-fringe
  for(let c=0;c<3;c++){
   const n=j+c
   const outer=(a[n-4-stride]+a[n+8-stride]+a[n-4+stride*2]+a[n+8+stride*2])
   const inner=(a[n-stride]+a[n+4-stride]+a[n-4]+a[n+8]+a[n-4+stride]+a[n+8+stride]+a[n+stride*2]+a[n+4+stride*2])
   const center=(a[n]+a[n+4]+a[n+stride]+a[n+4+stride])
   out[b+c]=(outer*fringe*fringe+inner*core*fringe+center*core*core)/64
  }
 }
 context.putImageData(image,0,0)
}
