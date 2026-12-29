import {createCanvas,makeInk,ImageData} from '../../../S1/v007/ink.mjs'
import {wings as s1} from '../../../S1/v007/rear.mjs'
import {wings} from '../wings.mjs'
import {hair} from '../../v002/hair.mjs'
import {mantle,upper} from '../../v002/actor.mjs'
import {skirts,train,sash} from '../../v002/gown.mjs'
import {pose} from '../../v004/pose.mjs'
import {near} from '../../v004/arm.mjs'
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
const csv=['frame,near_tip_x,near_tip_y,near_finger_x,near_finger_y,inner_finger_x,inner_finger_y,far_tip_x,far_tip_y,components,near_area,far_area']
let previous
const test=[0,8,15,19,23,25,27,31,35,40,45,51,57,63,71]
const width=1080,height=520,size=width*height
const m=createCanvas(width,height),mg=m.getContext('2d')
const q=new Uint32Array(size),mask=new Uint8Array(size)
for(let n=0;n<72;n++){
 const p=pose(n)
 g.clearRect(0,0,2048,1536)
 const marks=[]
 wings({...ink,pen:f=>ink.pen((x,y)=>{
  const [u,v]=f(x,y)
  if((x===439&&y===814)||(x===552&&y===727)||(x===612&&y===651)||(x===1178&&y===782))marks.push(x+u,y+v)
  return [u,v]
 })},p)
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
 assert.equal(groups.length,2)
 assert.equal(marks.length,8)
 assert(marks[1]>=810&&marks[1]<=845&&marks[7]>=782&&marks[7]<=846)
 if(previous)assert(marks[1]>=previous[1]&&marks[7]>=previous[7])
 previous=marks
 groups.sort((a,b)=>a[0]-b[0])
 csv.push([n,...marks.map(x=>x.toFixed(2)),groups.length,groups[0][2],groups[1][2]].join(','))
 const j=test.indexOf(n)
 if(j<0)continue
 if(!process.argv[3]){
  hair(ink,p);train(ink,p);skirts(ink,p);mantle(ink,p,art);upper(ink,p,art);sash(ink,p,art);near(ink,p)
 }
 ctx.drawImage(scene,560,650,w*4,h*4,w*(j%3),h*Math.floor(j/3),w,h)
 ctx.font='16px Arial'
 ctx.fillStyle='white';ctx.fillText(String(n),w*(j%3)+10,h*Math.floor(j/3)+22)
}
writeFileSync(new URL(process.argv[2]+'.png',import.meta.url),sheet.toBuffer('image/png'),{flag:'wx'})
writeFileSync(new URL(process.argv[2]+'.csv',import.meta.url),csv.join('\n')+'\n',{flag:'wx'})
console.log('72/72 frames have two membranes with both tips low')
