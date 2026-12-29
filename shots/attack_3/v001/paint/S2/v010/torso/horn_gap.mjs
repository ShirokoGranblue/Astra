// Run with Node from Astra. Pass canvas for the definitive pass or proofA for the preview.
import {createCanvas,makeInk,ImageData} from '../../../S1/v007/ink.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pose} from '../../v005/pose.mjs'
import {upper} from '../actor.mjs'
import {near} from '../../v009/near/arm.mjs'
import {sword,pendant} from '../../v009/weapon.mjs'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const mode=process.argv[2]
if(!['canvas','proofA'].includes(mode))throw Error('Choose canvas or proofA')
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
const stage=createCanvas(4096,3072),g=stage.getContext('2d')
g.scale(2,2)
const ink=makeInk(g)
const w=210,h=68,tile=createCanvas(w,h),ctx=tile.getContext('2d')
const master=createCanvas(2048,1536),q=master.getContext('2d')
const idx=(x,y)=>x+w*y
function components(raw){
 const solid=Uint8Array.from({length:w*h},(_,i)=>raw[i*4+3]>0)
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
const rows=['frame,crop_x,crop_y,upper_parts_A_gt_0,near_min_clear_run,far_min_clear_run,near_edge_center_dist,far_edge_center_dist,tuft_x,tuft_y,far_x,far_y,final_parts_A_gt_0,tuft_under_foreground,near_gap_under_foreground,far_gap_under_foreground,far_gap_under_sword,far_gap_under_pendant,far_gap_filled_final,far_gap_unexplained,near_gap_unexplained,max_residual_alpha,export_final_components']
for(let n=0;n<72;n++){
 const p=pose(n),x=775+Math.round(p.head[0]),y=271+Math.round(p.head[1])
 function render(fn){
  g.clearRect(0,0,2048,1536)
  fn(ink,p,art)
  q.clearRect(0,0,2048,1536)
  q.drawImage(stage,0,0,2048,1536)
  return q.getImageData(x,y,w,h).data
 }
 const head=render(upper)
 const parts=components(head)
 if(parts.length!==3)throw Error('frame '+n+': '+parts.map(ids=>ids.length))
 const [l,t,r]=parts,L=gap(l,t),R=gap(t,r)
 const front=render(near),blade=render(sword),jewel=render(pendant)
 const id=String(n).padStart(4,'0')
 const final=await loadImage(readFileSync(new URL('../'+mode+'/astra_S2_src_'+id+'_v001_2048x1536.png',import.meta.url)))
 ctx.clearRect(0,0,w,h)
 ctx.drawImage(final,x,y,w,h,0,0,w,h)
 const full=ctx.getImageData(0,0,w,h).data
 const filled=(area,a,b)=>area.filter(i=>a[4*i+3]&&(!b||!b[4*i+3])).length
 const residual=Math.max(0,...[...L.area,...R.area].map(i=>front[4*i+3]?0:full[4*i+3]))
 const low=await loadImage(readFileSync(new URL('../'+mode+'/astra_S2_src_'+id+'_v001_1024x768.png',import.meta.url)))
 ctx.clearRect(0,0,w,h)
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(low,Math.floor(x/2),Math.floor(y/2),w/2,h/2,0,0,w,h)
 const lowparts=components(ctx.getImageData(0,0,w,h).data)
 const row=[id,x,y,parts.length,L.min,R.min,L.dist,R.dist,...R.U.map((v,k)=>v+(k%2?y:x)),components(full).length,filled(t,front),filled(L.area,front),filled(R.area,front),filled(R.area,blade),filled(R.area,jewel),filled(R.area,full),filled(R.area,full,front),filled(L.area,full,front),residual,lowparts.length]
 rows.push(row.join(','))
 if(row[13]||row[14]||row[15]||row[19]||row[20])console.log(rows.at(-1))
}
writeFileSync(new URL('./horn_gap_'+mode+'.csv',import.meta.url),rows.join('\n')+'\n',{flag:'wx'})
