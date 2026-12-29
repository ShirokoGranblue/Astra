import {backHair,head} from '../head.mjs'
import {pose} from '../pose.mjs'
import {loadArt,makeInk,createCanvas} from '../lib.mjs'
import {writeFileSync} from 'node:fs'
let data=await loadArt()
let C=createCanvas(2900,2000),g=C.getContext('2d')
g.scale(2,2);let ink=makeInk(g)
const frames=process.argv.slice(2).map(Number)
let sheet=createCanvas(1100,Math.ceil(frames.length/2)*310),d=sheet.getContext('2d')
d.fillStyle='#343347';d.fillRect(0,0,sheet.width,sheet.height)
for(let [i,n] of frames.entries()){
 g.clearRect(0,0,1450,1000)
 let p=pose(n)
 backHair(ink,p,data);head(ink,p,data)
 d.drawImage(C,600,500,2200,1240,i%2*550,(i>>1)*310,550,310)
 d.fillStyle='white';d.fillText(n,i%2*550+20,(i>>1)*310+20)
}
writeFileSync(new URL('./proof.png',import.meta.url),sheet.toBuffer('image/png'))
