import {createCanvas,makeInk,ImageData} from '../../../S1/v007/ink.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {pose} from '../pose.mjs'
import {head} from '../head.mjs'
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
const stage=createCanvas(4096,3072),g=stage.getContext('2d')
g.scale(2,2)
const ink=makeInk(g)
const w=240,h=67
const master=createCanvas(2048,1536),q=master.getContext('2d')
const idx=(x,y)=>x+w*y
function components(raw){
 const solid=Uint8Array.from({length:raw.length/4},(_,i)=>raw[i*4+3]>0)
 const out=[]
 for(let i=0;i<solid.length;i++)if(solid[i]){
  solid[i]=0
  const ids=[i]
  for(let j=0;j<ids.length;j++){
   const u=ids[j],x=u%w
   for(let k=u-w;k<=u+w;k+=w)for(let r=-1;r<=1;r++){
    if(x+r>=0&&x+r<w&&solid[k+r]){solid[k+r]=0;ids.push(k+r)}
   }
  }
  if(ids.length>4)out.push(ids)
 }
 return out.sort((a,b)=>Math.min(...a.map(i=>i%w))-Math.min(...b.map(i=>i%w)))
}
function gap(a,b){
 const left=Array(h).fill(-1),right=Array(h).fill(w),area=[]
 for(const i of a)left[Math.floor(i/w)]=Math.max(left[Math.floor(i/w)],i%w)
 for(const i of b)right[Math.floor(i/w)]=Math.min(right[Math.floor(i/w)],i%w)
 let dist=Infinity,U=[],min=Infinity
 for(let y=0;y<h;y++){
  if(left[y]===-1)continue
  for(let j=0;j<h;j++)if(right[j]<w){
   const d=Math.hypot(right[j]-left[y],j-y)
   if(d<dist){dist=d;U=[left[y],y,right[j],j]}
  }
  if(right[y]===w)continue
  min=Math.min(min,right[y]-left[y]-1)
  for(let x=left[y]+1;x<right[y];x++)area.push(idx(x,y))
 }
 return {min,area,dist:dist.toFixed(2),U}
}
const rows=['frame,crop_x,crop_y,crown_components_alpha_gt_0,near_min_clear_run,far_min_clear_run,near_edge_distance,far_edge_distance,tuft_x,tuft_y,far_x,far_y,head_components_alpha_gt_0']
for(let n=0;n<72;n++){
 const p=pose(n),x=762+Math.round(p.head[0]),y=271+Math.round(p.head[1])
 g.clearRect(0,0,2048,1536)
 head(ink,p,art)
 q.clearRect(0,0,2048,1536)
 q.drawImage(stage,0,0,2048,1536)
 const pixels=q.getImageData(x,y,w,h).data
 const parts=components(pixels)
 if(parts.length!==3)throw Error('frame '+n+': '+parts.map(ids=>ids.length))
 const [l,t,r]=parts,L=gap(l,t),R=gap(t,r)
 const id=String(n).padStart(4,'0')
 const all=components(q.getImageData(x,y-20,w,310).data)
 const row=[id,x,y,parts.length,L.min,R.min,L.dist,R.dist,...R.U.map((v,k)=>v+(k%2?y:x)),all.length]
 if(all.length!==1)console.log(n,all.map(i=>i.length))
 rows.push(row.join(','))
}
writeFileSync(new URL('./'+process.argv[2]+'.csv',import.meta.url),rows.join('\n')+'\n',{flag:'wx'})
