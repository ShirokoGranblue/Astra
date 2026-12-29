import {createCanvas,makeInk,ImageData} from '../../../S1/v007/ink.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {pose} from '../pose.mjs'
import {mantle,upper} from '../actor.mjs'
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
const scene=createCanvas(4096,3072),g=scene.getContext('2d')
g.scale(2,2)
const ink=makeInk(g)
const w=540,h=810,x0=720,y0=250
const small=createCanvas(w,h),d=small.getContext('2d')
const queue=new Int32Array(w*h)
const rows=['frame,main_area,components_over_4,largest_island,min_neck_alpha,min_waist_alpha,head_X,head_Y']
for(let n=0;n<72;n++){
 const p=pose(n)
 g.clearRect(x0,y0,w,h)
 mantle(ink,p,art)
 upper(ink,p,art)
 d.clearRect(0,0,w,h)
 d.drawImage(scene,x0*2,y0*2,w*2,h*2,0,0,w,h)
 const raw=d.getImageData(0,0,w,h).data
 const area=new Uint8Array(w*h)
 for(let j=0;j<area.length;j++)area[j]=raw[j*4+3]>24
 const list=[]
 for(let i=0;i<area.length;i++)if(area[i]){
  let end=1
  queue[0]=i
  area[i]=0
  for(let k=0;k<end;k++){
   const u=queue[k]
   for(let v=u-w;v<=u+w;v+=w)for(let a=v-1;a<=v+1;a++){
    if(area[a]){queue[end++]=a;area[a]=0}
   }
  }
  if(end>4)list.push(end)
 }
 list.sort((u,v)=>v-u)
 const sample=(x,y,u,h)=>{
  let min=255
  x=Math.round(x)-x0
  y=Math.round(y)-y0
  for(let r=y;r<y+h;r++)for(let c=x;c<x+u;c++)min=Math.min(min,raw[(r*w+c)*4+3])
  return min
 }
 const neck=sample(884+p.head[0],460+p.head[1],23,56)
 const waist=sample(885+p.belt[0],594+p.belt[1],61,84)
 rows.push([n,list[0],list.length,list[1]||0,neck,waist,...p.head].join(','))
 if(neck<245||waist<245||list.length>1)console.log(rows.at(-1))
}
writeFileSync(new URL('./'+process.argv[2]+'.csv',import.meta.url),rows.join('\n')+'\n',{flag:'wx'})
