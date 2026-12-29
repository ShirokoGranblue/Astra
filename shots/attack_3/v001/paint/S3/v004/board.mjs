import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {root,base,frames} from './lib.mjs'
const {createCanvas,loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const [dir,output,view,count,...ids]=process.argv.slice(2)
const pad=n=>String(n).padStart(4,'0')
const location=id=>dir==='canvas'?base+'/tracks/'+id+'.json':base+'/'+dir+'/'+id+'.json'
for(const n of Array.from({length:72},(_,i)=>i))frames['V'+n]={hi:root+'/paint/S3/v003/canvas/astra_S3_src_'+pad(n)+'_v003_2048x1536.png'}
const options={
 neck:[0,0,272,232,300,256],neck14:[0,0,266,244,399,366],neckgrid:[0,0,262,220,262,220],
 legs:[662,774,510,600,357,420],legdetail:[692,790,456,570,456,570],leggrid:[684,790,480,564,240,282],
 arm:[788,450,470,590,376,472],wing:[285,290,1030,610,494,292],full:[260,252,1536,1152,540,405],small:[260,252,1536,1152,300,225],all:[260,252,1536,1152,344,258],chest:[736,383,470,528,470,528],face:[752,286,500,392,500,392],
 hips:[310,668,990,704,540,384],grip:[0,0,322,256,394,313],sword:[920,326,840,774,480,442],feet:[652,1170,520,220,520,220],shape:[0,0,2048,1536,588,441]
}
const [x,y,w,h,W,H]=options[view]
const ncols=Number(count)
const sheet=createCanvas(ncols*W,H*Math.ceil(ids.length/ncols)),g=sheet.getContext('2d')
g.fillStyle='#101421';g.fillRect(0,0,sheet.width,sheet.height)
g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
for(const [i,num] of ids.entries()){
 const id=pad(num),a=(i%ncols)*W,b=Math.floor(i/ncols)*H
 let l=x,t=y,src=frames[num]?.hi
 if(!src)src=base+'/'+dir+'/'+(dir==='canvas'?'astra_S3_src_'+id+'_v004_':id+'_')+'2048x1536.png'
 if(view.startsWith('neck')){
  const pt=num==='K09'?[1109,624]:num==='A'?[924,478]:num==='K07'?[972,511]:
  JSON.parse(readFileSync(num.startsWith('V')?root+'/paint/S3/v003/tracks/'+pad(num.slice(1))+'.json':location(id))).head
  l=Math.round(pt[0]-w*.66);t=Math.round(pt[1]-h*.58)
 }
 if(view==='grip'){
  const {blade:p}=JSON.parse(readFileSync(location(id)));l=p.fist[0]-w/2;t=p.fist[1]-h*.42
 }
 const im=await loadImage(src)
 g.save();g.translate(a,b);g.fillStyle='#293149';g.fillRect(2,2,W-4,H-4);g.beginPath();g.rect(2,2,W-4,H-4);g.clip()
 g.drawImage(im,l,t,w,h,0,0,W,H)
 const label=(view.startsWith('leg')||view.startsWith('neck'))&&!['K09','K07','A'].includes(num)?(num.startsWith('V')?'v003 / '+pad(num.slice(1)):'v004 / '+id):frames[num]?num:id
 g.fillStyle='#171e30e8';g.fillRect(2,2,label.length>5?108:54,24);g.font='bold 15px Consolas';g.fillStyle='#ffe0a5';g.fillText(label,9,20);g.restore()
}
const target=dir==='canvas'?root+'/review/s03_body_v004':base+'/'+dir
writeFileSync(target+'/'+output+'.png',sheet.toBuffer('image/png'),{flag:'wx'})
