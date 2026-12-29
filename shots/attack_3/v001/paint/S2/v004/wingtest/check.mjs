import {createCanvas,makeInk,ImageData} from '../../../S1/v007/ink.mjs'
import {wings as s1} from '../../../S1/v007/rear.mjs'
import {wings} from '../wings.mjs'
import {hair} from '../../v002/hair.mjs'
import {mantle,upper} from '../../v002/actor.mjs'
import {skirts,train,sash} from '../../v002/gown.mjs'
import {pose} from '../../v002/pose.mjs'
import {first} from '../../v002/plumes/motion.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
const scene=createCanvas(4096,3072),g=scene.getContext('2d')
g.scale(2,2)
const ink=makeInk(g)
function draw(fn,p){
 g.clearRect(0,0,2048,1536)
 fn(ink,p)
 return Buffer.from(g.getImageData(0,0,4096,3072).data.buffer)
}
assert(draw(s1,first).equals(draw(wings,pose(0))))
console.log('S1 frame 71 overlap exact')
const w=540,h=279,sheet=createCanvas(3*w,5*h),ctx=sheet.getContext('2d')
ctx.fillStyle='#625e72';ctx.fillRect(0,0,sheet.width,sheet.height)
const test=[0,8,12,18,23,26,29,32,36,41,46,52,56,62,71]
const width=1080,height=520,size=width*height
const m=createCanvas(width,height),mg=m.getContext('2d')
const q=new Uint32Array(size),mask=new Uint8Array(size)
for(let n=0;n<72;n++){
 const p=pose(n)
 g.clearRect(0,0,2048,1536)
 wings(ink,p)
 mg.clearRect(0,0,width,height)
 mg.drawImage(scene,560,750,2*width,2*height,0,0,width,height)
 const pixels=mg.getImageData(0,0,width,height).data
 for(let j=0;j<size;j++)mask[j]=pixels[j*4+3]>30?1:0
 const groups=[]
 for(let j=0;j<size;j++)if(mask[j]){
  let head=0,l=1;q[0]=j;mask[j]=0
  while(head<l){
   const pos=q[head++]
   for(let r=-1;r<=1;r++){
    const index=pos+r*width
    for(let k=index-1;k<=index+1;k++)if(mask[k]){q[l++]=k;mask[k]=0}
   }
  }
  groups.push([j%width+280,Math.floor(j/width)+375,l])
 }
 if(groups.length!==2)console.log(n,groups)
 const j=test.indexOf(n)
 if(j<0)continue
 if(!process.argv[3]){
  hair(ink,p);train(ink,p);skirts(ink,p);mantle(ink,p,art);upper(ink,p,art);sash(ink,p,art)
 }
 ctx.drawImage(scene,560,650,w*4,h*4,w*(j%3),h*Math.floor(j/3),w,h)
 ctx.font='16px Arial'
 ctx.fillStyle='white';ctx.fillText(String(n),w*(j%3)+10,h*Math.floor(j/3)+22)
}
writeFileSync(new URL(process.argv[2]+'.png',import.meta.url),sheet.toBuffer('image/png'),{flag:'wx'})
