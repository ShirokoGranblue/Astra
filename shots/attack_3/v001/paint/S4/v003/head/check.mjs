// Run from the project root. Inspect the isolated head and the wings at
// both standard sizes, including small detached components on the torso.
import {backHair,head} from '../head.mjs'
import {mantle,torso} from '../torso.mjs'
import {pose} from '../pose.mjs'
import {loadArt,makeInk,createCanvas} from '../lib.mjs'
import {writeFileSync} from 'node:fs'
const art=loadArt(), scene=createCanvas(2688,1984),g=scene.getContext('2d')
g.scale(2,2)
const ink=makeInk(g)
const rows=['source,width,threshold,components,secondary_px,secondary_x,secondary_y']
const surfaces=[1,2].map(k=>createCanvas(1024*k,600*k))
for(let n=0;n<72;n++){
 const p=pose(n)
 g.clearRect(0,0,1344,992)
 backHair(ink,p,art)
 mantle(ink,p)
 torso(ink,p)
 head(ink,p,art)
 for(const c of surfaces){
  const k=c.width/1024
  const d=c.getContext('2d')
  d.clearRect(0,0,c.width,c.height)
  d.drawImage(scene,0,0,672*k,496*k)
  const w=544*k,h=309*k,x=139*k,y=123*k
  const a=d.getImageData(x,y,w,h).data
  for(const t of [8,128]){
   const done=new Uint8Array(w*h), queue=new Uint32Array(w*h)
   const blobs=[]
   for(let i=0;i<w*h;i++){
    if(done[i]||a[4*i+3]<t)continue
    let size=1
    queue[0]=i
    done[i]=1
    for(let j=0;j<size;j++){
     const u=queue[j]
     for(let yy=u-w;yy<=u+w;yy+=w)for(let v=yy-1;v<=yy+1;v++){
      if(!done[v]&&a[4*v+3]>=t){queue[size++]=v;done[v]=1}
     }
    }
    blobs.push([size,i%w+x,Math.floor(i/w)+y])
   }
   blobs.sort((a,b)=>b[0]-a[0])
   rows.push([n,c.width,t,blobs.length,...(blobs[1]||[0,'',''])].join(','))
   if(blobs[1])console.log(rows.at(-1))
  }
 }
}
writeFileSync(new URL('./checks.csv',import.meta.url),rows.join('\n')+'\n')
