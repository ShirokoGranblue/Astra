import {pose} from '../pose.mjs'
import {sword} from '../sword.mjs'
import {createCanvas,makeInk,base} from '../lib.mjs'
import {writeFileSync} from 'node:fs'
const high=createCanvas(4096,3072),ctx=high.getContext('2d'),ink=makeInk(ctx)
ctx.scale(2,2)
const med=createCanvas(2048,1536),low=createCanvas(1024,768)
const measure=(src,canvas,s)=>{
 const g=canvas.getContext('2d')
 g.clearRect(0,0,canvas.width,canvas.height)
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low'
 g.drawImage(src,0,0,canvas.width,canvas.height)
 const w=canvas.width,h=canvas.height,buf=g.getImageData(0,0,w,h).data
 const A=new Uint8Array(w*h)
 for(let i=0;i<w*h;i++)A[i]=buf[4*i+3]
 // Inspect continuity at both thresholds without cleaning up the alpha.
 return [8,128].map(t=>{
  const seen=new Uint8Array(w*h),offset=[-1,1,-w-1,-w,-w+1,w-1,w,w+1]
  const cells=new Uint32Array(w*h),regions=[]
  for(let i=0;i<w*h;i++){
   if(A[i]<t||seen[i])continue
   let k=1;cells[0]=i;seen[i]=1
   for(let j=0;j<k;j++){
    let q=cells[j]
    for(let u=0;u<8;u++){
     let d=q+offset[u]
     if(!seen[d]&&A[d]>=t){seen[d]=1;cells[k++]=d}
    }
   }
   regions.push([k,i%w,Math.floor(i/w)])
  }
  return regions.sort((a,b)=>b[0]-a[0])
 })
}
const out=[['frame','angle','roll','depth','tip_x','tip_y','guard_to_tip','corrected_length','part_count_alpha8_master','part_count_alpha128_master','part_count_alpha8_1024','part_count_alpha128_1024']]
for(let n=0;n<72;n++){
 ctx.clearRect(0,0,2048,1536)
 const p=pose(n),q=sword(ink,p)
 const parts=[...measure(high,med,2),...measure(med,low,1)]
 const ln=Math.hypot(q.tip[0]-q.guard[0],q.tip[1]-q.guard[1])
 const extra=parts.map(x=>x.slice(1).filter(y=>y[0]>=4))
 if(extra.flat().length)console.log(n,JSON.stringify(extra))
 out.push([n,q.angle,q.roll,q.depth,...q.tip,ln.toFixed(3),(ln/q.projection).toFixed(3),...parts.map(x=>x.length)])
}
writeFileSync(base+'/sword/check-'+process.argv[2]+'.csv',out.map(r=>r.join(',')).join('\n')+'\n',{flag:'wx'})

