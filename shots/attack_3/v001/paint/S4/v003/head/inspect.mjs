import {backHair,head} from '../head.mjs'
import {mantle,torso} from '../torso.mjs'
import {sword} from '../sword.mjs'
import {pose} from '../pose.mjs'
import {loadArt,makeInk,createCanvas} from '../lib.mjs'
import {writeFileSync} from 'node:fs'
let data=await loadArt()
let C=createCanvas(2900,2000),g=C.getContext('2d')
g.scale(2,2);let ink=makeInk(g)
const frames=process.argv.slice(2)
let sheet=createCanvas(1000,frames.length*610),d=sheet.getContext('2d')
d.fillStyle='#343347';d.fillRect(0,0,sheet.width,sheet.height)
for(let [i,f] of frames.entries()){
 g.clearRect(0,0,1450,1000)
 if(data[f])g.drawImage(data[f],0,0)
 else{
 let p=pose(+f)
 backHair(ink,p,data);mantle(ink,p);torso(ink,p);head(ink,p,data);sword(ink,p,data)
 }
 d.drawImage(C,600,500,2000,1220,0,i*610,1000,610)
 d.fillStyle='white';d.fillText(f,20,i*610+20)
}
writeFileSync(new URL('./inspect.png',import.meta.url),sheet.toBuffer('image/png'))
