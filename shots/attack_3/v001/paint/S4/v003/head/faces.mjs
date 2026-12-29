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
let sheet=createCanvas(480*4,600*Math.ceil(frames.length/4)),d=sheet.getContext('2d')
d.fillStyle='#343347';d.fillRect(0,0,sheet.width,sheet.height)
for(let [i,f] of frames.entries()){
 g.clearRect(0,0,1450,1000)
 let p=pose(f==='K09'?0:f==='K13'?71:+f)
 if(data[f])g.drawImage(data[f],0,0)
 else{
 backHair(ink,p,data);mantle(ink,p);torso(ink,p);head(ink,p,data);sword(ink,p,data)
 }
 const x=i%4*480,y=Math.floor(i/4)*600
 d.drawImage(C,p.head[0]*2-300,p.head[1]*2-450,480,600,x,y,480,600)
 d.fillStyle='white';d.fillText(f,x+20,y+20)
}
writeFileSync(new URL('./faces.png',import.meta.url),sheet.toBuffer('image/png'))
