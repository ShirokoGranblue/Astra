// Measure distances between isolated contours before compositing. The
// arc check measures the two ink paths before recovery of the final contours.
import {head} from './head.mjs'
import {pose} from './pose.mjs'
import {createCanvas,makeInk,loadArt} from './lib.mjs'
import {writeFileSync} from 'node:fs'
const art=loadArt(),list=[]
for(const k of [1,2]){
 const w=94*k,h=50*k
 const c=createCanvas(w,h),g=c.getContext('2d'),ink=makeInk(g)
 for(let n=0;n<71;n++){
  const p=pose(n),layers=[]
  g.setTransform(k/2,0,0,k/2,70*k-p.head[0]*k/2,110*k-p.head[1]*k/2)
  function draw(d,f,s,t){
   if(f==='#d1c7e2'||typeof d==='string'&&f==='#dcd3eb'&&s==='#a99dbf'&&t===.8&&layers.length===1){
    g.clearRect(-150,-220,300,230)
    const path=ink.draw(d,f,s,t)
    const pixels=g.getImageData(0,0,w,h).data,mask=[]
    for(let j=0;j<w*h;j++)if(pixels[4*j+3]>=128)mask.push([j%w,j/w|0])
    layers.push(mask)
    return path
   }
   return ink.draw(d,f,s,t)
  }
  head({...ink,draw},p,art)
  const [a,b]=layers
  let best=Infinity
  for(const [x,y] of a) for(const [u,v] of b){
   const d=(u-x)**2+(v-y)**2
   if(d<best)best=d
  }
  if(!Number.isFinite(best))throw Error('Check the contour names')
  list.push([k*1024,n,Math.sqrt(best).toFixed(3)])
 }
 console.log(list.filter(v=>v[0]===k*1024).sort((a,b)=>a[2]-b[2]).slice(0,6))
}
writeFileSync(new URL('../../../../../../docs/review/trial/s4/v005/horn.csv',import.meta.url),['width,source,horn_to_ahoge_px',...list.map(row=>row.join(','))].join('\n')+'\n',{flag:'wx'})

