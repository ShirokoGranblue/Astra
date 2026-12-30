// Each row shares a collar origin. All cells share one magnification.
import {base,root,frames,createCanvas} from './lib.mjs'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const review=root+'/review/s04_t01_v008/'
const num=n=>String(n).padStart(4,'0')
const old=v=>base+'/../v'+String(v).padStart(3,'0')
const master={K09:[1048,649],K10:[1069,580],K11:[1010,534],K12:[940,510],K13:[901,509]}
const inCell=async (g,x,y,k,v,n)=>{
 const art=Boolean(k)
 const src=art?frames[k].hi:old(v)+'/canvas/astra_S4_src_'+num(n)+'_v00'+(v-2)+'_2048x1536.png'
 const [cx,cy]=art?master[k]:JSON.parse(readFileSync(old(v)+'/tracks/'+num(n)+'.json')).collar
 const img=await loadImage(readFileSync(src))
 g.fillStyle='#293247';g.fillRect(x,y,504,420)
 g.drawImage(img,Math.round(cx)-138,Math.round(cy)-44,252,210,x,y,504,420)
 g.fillStyle='#111c2e';g.fillRect(x+10,y+10,76,32)
 g.fillStyle=art?'#ffdfaa':v===10?'#a4f1db':'#e2dffb'
 g.font='bold 22px Consolas';g.fillText(k||('v'+String(v).padStart(3,'0')),x+22,y+34)
 if(!art){g.fillStyle='#111c2e';g.fillRect(x+10,y+42,76,30);g.fillStyle='#e8eef9';g.font='19px Consolas';g.fillText(num(n),x+25,y+63)}
}
async function sheet(name,cols,rows,cell){
 const c=createCanvas(cols.length*510+6,rows.length*426+67)
 const g=c.getContext('2d')
 g.imageSmoothingQuality='high'
 g.fillStyle='#101a2b';g.fillRect(0,0,c.width,c.height)
 for(const [j,label] of cols.entries()){
  const x=7+j*510
  g.fillStyle=label.includes('v010')?'#a4f1db':label.includes('KEY')?'#ffdfaa':'#e2dffb'
  g.font='bold 24px Consolas';g.fillText(label,x+18,39)
  for(const [i,row] of rows.entries())await inCell(g,x,61+426*i,...cell(row,j))
 }
 writeFileSync(review+name+'.png',c.toBuffer('image/png'),{flag:'wx'})
}
await sheet('panel',['0039   /   1.625 s','0048   /   2.000 s','0060   /   2.500 s'],[8,10],(v,j)=>[null,v,[39,48,60][j]])
await sheet('masters',['KEY   /   K09 - K13','v008   /   PREVIOUS','v010   /   REVISED'],[['K09',0],['K10',19],['K11',38],['K12',51],['K13',71]],([k,n],j)=>[j?null:k,[0,8,10][j],n])
