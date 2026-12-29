import {createCanvas} from '../../S1/v007/ink.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const out=new URL('../../../review/s02_body_v008/',import.meta.url)
mkdirSync(out,{recursive:true})
const w=656,gap=4,pic=createCanvas(w*2+gap,1094),g=pic.getContext('2d')
g.fillStyle='#181926';g.fillRect(0,0,pic.width,pic.height)
g.imageSmoothingQuality='high'
for(const j of [0,1]){
 const im=await loadImage(readFileSync(new URL('./canvas/astra_S2_src_000'+j+'_v001_2048x1536.png',import.meta.url)))
 const x=j*(w+gap)
 g.font='bold 22px Consolas';g.fillStyle=j?'#ffdfac':'#cec4ee';g.fillText('0 0 0 '+j,x+17,34)
 g.textAlign='right';g.font='16px Consolas';g.fillText(j?'S2    /    v009':'S1    /    0071',x+w-16,33);g.textAlign='left'
 for (const [top,y,h,l] of [[54,354,466,494],[524,698,570,464]]){
  g.fillStyle='#454156';g.fillRect(x,top,w,h)
  g.drawImage(im,l,y,w,h,x,top,w,h)
 }
}
writeFileSync(new URL('first.png',out),pic.toBuffer('image/png'),{flag:'wx'})
