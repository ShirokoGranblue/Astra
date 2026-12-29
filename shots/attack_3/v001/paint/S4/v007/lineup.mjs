import {base,createCanvas} from './lib.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const [name,src,...nums]=process.argv.slice(2)
const C=createCanvas(1560,Math.ceil(nums.length/3)*360),g=C.getContext('2d')
for(const [j,i] of nums.entries()){
 const n=+i,id=String(n).padStart(4,'0'),x=j%3*520,y=Math.floor(j/3)*360
 const prior=src==='old'||n===-1
 const f=prior?base+'/../v006/canvas/astra_S4_src_'+(n===-1?'0000':id)+'_v004_1024x768.png':src==='canvas'?base+'/canvas/astra_S4_src_'+id+'_v005_1024x768.png':base+'/'+src+'/'+id+'_1024x768.png'
 const img=await loadImage(readFileSync(f))
 g.fillStyle='#293247';g.fillRect(x+1,y+1,518,358)
 g.drawImage(img,34,90,910,630,x,y,520,360)
 g.fillStyle='white';g.font='15px Consolas';g.fillText((prior?'v006 ':'v007 ')+(n===-1?'0000':id),x+8,y+20)
}
writeFileSync(base+'/'+name+'.png',C.toBuffer('image/png'),{flag:'wx'})
