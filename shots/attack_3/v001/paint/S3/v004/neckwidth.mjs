// Two different measurements: projected design lengths and a local colour
// count on the final master cels. The latter includes occlusion by hair.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {root,frames,createCanvas} from './lib.mjs'
import {layout} from './neck.mjs'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const board=createCanvas(67,25),ctx=board.getContext('2d')
async function fraction(file,head){
 const cel=await loadImage(file)
 ctx.clearRect(0,0,67,25)
 ctx.drawImage(cel,Math.round(head[0])-89,Math.round(head[1])-7,67,25,0,0,67,25)
 const data=ctx.getImageData(0,0,67,25).data
 let n=0
 for(let i=0;i<data.length;i+=4){
  const r=data[i],g=data[i+1],b=data[i+2]
  if(data[i+3]>=192&&r>185&&r-g>=21&&r-b>=28&&g-b>=-6&&g-b<29)n++
 }
 return (100*n/(67*25)).toFixed(2)
}
const lines=['frame,version,chin_x,chin_y,clasp_x,clasp_y,chin_clasp_px,rim_chord_px,clasp_to_rim_normal_px,warm_area_percent']
const ref=await fraction(frames.K09.hi,[1109,624])
lines.push('K09,v007,1109,624,,,,,,'+ref)
for(let n=0;n<72;n++){
 const num=String(n).padStart(4,'0')
 let prior
 for(const v of ['v003','v004']){
  const d=root+'/paint/S3/'+v
  const p=JSON.parse(readFileSync(d+'/tracks/'+num+'.json'))
  const {head:H,collar:C}=p
  const len=distance(H,C),f=await fraction(d+'/canvas/astra_S3_src_'+num+'_'+v+'_2048x1536.png',H)
  let w='',h=''
  if(v==='v004'){
   const {nape:a,throat:b}=layout(p,H,C)
   w=distance(a,b)
   h=((b[0]-a[0])*(C[1]-a[1])-(b[1]-a[1])*(C[0]-a[0]))/w
   if(!(w>37&&w<44&&h>10&&h<28&&len<prior))throw Error('Unexpected collar projection: '+[num,w,h,len,prior])
  }
  prior=len
  lines.push([num,v,...H,...C,len,w,h,f].map(t=>typeof t==='number'?t.toFixed(2):t).join(','))
 }
}
const data=lines.join('\n')+'\n',file='docs/review/trial/s3/v005/neckwidth.csv'
if(!existsSync(file))writeFileSync(file,data,{flag:'wx'})
else if(readFileSync(file,'utf8')!==data)throw Error('Occupied '+file)
console.log(lines.filter(l=>/^(frame|K09|0000|0008|0009|0014|0048|0071)/.test(l)).join('\n'))
