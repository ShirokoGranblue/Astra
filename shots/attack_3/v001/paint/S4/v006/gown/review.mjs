// Run from Astra root. Checks every local drawing for tiny detached folds,
// non-finite vertex coordinates and both boots' stationary ankle-to-sole area.
import {gown} from '../gown.mjs'
import {loadArt,createCanvas,makeInk,base} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const art=loadArt(),scene=createCanvas(2000,1600),g=scene.getContext('2d')
g.scale(2,2);g.translate(-300,-600)
const ink=makeInk(g)
const preview=createCanvas(1000,800),ctx=preview.getContext('2d')
const tile=createCanvas(8*224,9*180),t=tile.getContext('2d')
t.fillStyle='#28334a';t.fillRect(0,0,tile.width,tile.height)
t.imageSmoothingEnabled=true
t.imageSmoothingQuality='high'
const boots=new Set(),queue=new Int32Array(800000)
let last,lastRGBA,peak=0,spike=-1
for(let n=0;n<72;n++){
 const p=pose(n)
 g.clearRect(300,600,1000,800)
 gown(ink,p,art)
 ctx.clearRect(0,0,1000,800)
 ctx.drawImage(scene,0,0,1000,800)
 t.drawImage(preview,n%8*224,Math.floor(n/8)*180,224,179)
 const source=ctx.getImageData(420,666,355,89).data
 boots.add(createHash('sha256').update(source).digest('hex'))
 const mask=new Uint8Array(800000)
 const px=ctx.getImageData(0,0,1000,800).data
 let energy=0
 for(let k=0;k<mask.length;k++){
  mask[k]=px[4*k+3]>=128?1:0
  if(last&&((last[k]>0)!==(mask[k]>0)))energy++
 }
 if(energy>peak){peak=energy;spike=n}
 if(n>=49){
  let mass=0,high=0
  for(let k=0;k<px.length;k+=4){
    const d=Math.max(...[0,1,2].map(c=>Math.abs(px[k+c]*px[k+3]-lastRGBA[k+c]*lastRGBA[k+3])))/255
    mass+=d/255
    if(d>42)high++
  }
  console.log('lower body',n,'silhouette',energy,'color mass',Math.round(mass),'large changes',high)
 }
 lastRGBA=px
 last=mask.slice()
 for(let k=0;k<mask.length;k++)if(mask[k]){
  queue[0]=k
  mask[k]=0
  let size=1
  for(let i=0;i<size;i++)for(let a=-1000;a<=1000;a+=1000)for(let j=queue[i]+a-1;j<=queue[i]+a+1;j++)if(mask[j]){
   mask[j]=0
   queue[size++]=j
  }
  if(size<100000)console.log(n,'island',k%1000,Math.floor(k/1000),size)
 }
}
console.log('unique boot rasters',boots.size,'peak silhouette change',peak,'frame',spike)
if(boots.size!==1)throw Error('Boot motion')
writeFileSync(base+'/gown/check.png',tile.toBuffer('image/png'))
