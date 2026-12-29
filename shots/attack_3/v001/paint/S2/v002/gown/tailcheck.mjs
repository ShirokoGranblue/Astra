// Underpainting check, invocation from Astra: node .../gown/proof.mjs [version]
import {createCanvas,ImageData,makeInk} from '../../../S1/v007/ink.mjs'
import {train,legs,skirts,sash} from '../gown.mjs'
import {pose} from '../pose.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
import {tail} from '../rear.mjs'
const maskY=2*Number(process.argv[3]||660)
const board=createCanvas(2600,2770),cg=board.getContext('2d')
cg.scale(2,2)
const ink=makeInk(cg)
const alpha=(x,y,w,h)=>cg.getImageData(x*2,y*2,w*2,h*2).data
const foot=[]
legs(ink,pose(0),art)
const pixels=alpha(940,1200,154,160)
for(let y=0;y<320;y++)for(let x=307;x>=0;x--){
 if(pixels[4*(y*308+x)+3]>127){foot.push([940+x/2,1200+y/2]);break}
}
const rows=['n,tail_tip_x,tail_tip_y,boot_clearance_px,tail_in_FOOT_mask,tail_clearance_to_FOOT_mask_px']
const checks=[]
for(let n=0;n<72;n++){
 const p=pose(n)
 cg.clearRect(0,0,1300,1385)
 tail(ink,p)
 const data=alpha(950,1170,250,180)
 let xTip=0,yTip=0,gap=Infinity,footMaskGap=Infinity,overlap=0
 for(let y=0;y<360;y++){
  let first=false
  for(let x=0;x<500;x++)if(data[4*(y*500+x)+3]){
   const xx=950+x/2,yy=1170+y/2
   if(yy>=maskY&&xx<1082)overlap++
   if(!first){
    first=true
    for(const [u,v] of foot)gap=Math.min(gap,(xx-u)**2+(yy-v)**2)
    footMaskGap=Math.min(footMaskGap,Math.hypot(Math.max(0,xx-1082),Math.max(0,maskY-yy)))
   }
   if(yy>yTip){xTip=xx;yTip=yy}
  }
 }
 rows.push([n,xTip,yTip,Math.sqrt(gap).toFixed(2),overlap,footMaskGap.toFixed(2)].join(','))
 checks.push({n,xTip,yTip,gap:Math.sqrt(gap),footMaskGap,overlap})
}
writeFileSync(new URL('tail-foot-'+(process.argv[2]||'2')+'.csv',import.meta.url),rows.join('\n')+'\n',{flag:'wx'})
for(const k of ['gap','footMaskGap','yTip','xTip'])console.log(k,checks.toSorted((a,b)=>a[k]-b[k]).slice(0,1),checks.toSorted((a,b)=>b[k]-a[k]).slice(0,1))
console.log('mask starts at',maskY,'overlap',checks.filter(t=>t.overlap))
