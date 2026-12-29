import {createCanvas} from '../../S1/v007/ink.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const [dest,vers,box,grid,...nums]=process.argv.slice(2)
const [x,y,w,h]=box.split(',').map(Number),[cols,width]=grid.split(',').map(Number)
const height=Math.round(h*width/w)
const levels=vers.split(',')
const can=createCanvas(width*cols+cols,Math.ceil(levels.length*nums.length/cols)*(height+1)),g=can.getContext('2d')
g.imageSmoothingQuality='high'
g.fillStyle='#171525';g.fillRect(0,0,can.width,can.height)
let idx=0
for(const s of nums)for(const v of levels){
 const id=s.padStart(4,'0')
 const file=v.startsWith('proof')? v+'/'+id+'.png':'../'+v+'/canvas/astra_S2_src_'+id+'_v001_2048x1536.png'
 const im=await loadImage(readFileSync(new URL(file,import.meta.url)))
 const dx=idx%cols*(width+1),dy=Math.floor(idx/cols)*(height+1)
 g.fillStyle='#38364b';g.fillRect(dx,dy,width,height)
 g.drawImage(im,x,y,w,h,dx,dy,width,height)
 g.font='bold 15px Consolas';g.fillStyle='#14182ad3';g.fillRect(dx,dy,47,23);g.fillStyle='#f5ddaf';g.fillText(id,dx+6,dy+17)
 idx++
}
writeFileSync(new URL('./proof/'+dest+'.png',import.meta.url),can.toBuffer('image/png'))
