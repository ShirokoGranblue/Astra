import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
const {createCanvas,loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const dir=fileURLToPath(new URL('.',import.meta.url)),out=join(dir,'../../../review/s02_body_v002')
const img=createCanvas(2160,2025),g=img.getContext('2d')
g.imageSmoothingQuality='high'
let j=0
for(const n of [0,1,6,10,14,18,22,25,28,29,30,32,33,35,38,41,43,46,49,52,55,59,64,71]){
 const y=Math.floor(j/4)*405,x=j%4*540
 const id=String(n).padStart(4,'0')
 const pic=await loadImage(readFileSync(join(dir,'canvas/astra_S2_src_'+id+'_v001_1024x768.png')))
 const bg=['#000','#fff','#888','#31283c','#dabfa5'][(j+Math.floor(j/4)*2)%5]
 g.fillStyle=bg;g.fillRect(x,y,540,405)
 g.drawImage(pic,x,y,540,405)
 g.fillStyle='#514963';g.fillRect(x+4,y+4,47,19)
 g.fillStyle='#fff';g.font='13px Consolas';g.fillText(id,x+13,y+18);j++
}
writeFileSync(join(out,'scale.png'),img.toBuffer('image/png'),{flag:'wx'})
