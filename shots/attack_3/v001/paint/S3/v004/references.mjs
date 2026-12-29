import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import {root,frames} from './lib.mjs'
const {createCanvas,loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const c=createCanvas(1170,820),g=c.getContext('2d')
const target=root+'/review/s03_body_v004/ref.png'
g.fillStyle='#131a2b';g.fillRect(0,0,c.width,c.height)
const cel='refs/cel/v001/'
const entries=[
 ['FRONT',cel+'02-front.png',509,224],['SIDE',cel+'03-side.png',690,224],['BACK',cel+'01-back.png',510,224],
 ['A  /  v004',frames.A.hi,888,449],['K07  /  v012',frames.K07.hi,934,481],['K09  /  v007',frames.K09.hi,1061,590]
]
for(const [i,[key,file,x,y]] of entries.entries()){
 const im=await loadImage(file),l=i%3*390,t=Math.floor(i/3)*410
 g.fillStyle='#30374d';g.fillRect(l+3,t+3,384,360)
 g.drawImage(im,x-128,y-120,256,240,l+3,t+3,384,360)
 g.font='bold 18px Consolas';g.fillStyle='#ffda9d';g.fillText(key,l+14,t+393)
}
writeFileSync(target,c.toBuffer('image/png'),{flag:'wx'})
