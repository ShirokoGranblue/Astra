import {createCanvas,makeInk,ImageData} from '../../../S1/v007/ink.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {near} from '../arm.mjs'
import {pose} from '../pose.mjs'
import {mantle,upper} from '../actor.mjs'
import {wings,tail} from '../rear.mjs'
import {hair} from '../hair.mjs'
import {skirts,train,legs,sash} from '../gown.mjs'
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
const scene=createCanvas(4096,3072),g=scene.getContext('2d')
g.scale(2,2)
const ink=makeInk(g)
const w=450,h=460,sheet=createCanvas(w*4,h*3),d=sheet.getContext('2d')
d.fillStyle='#59586a'
d.fillRect(0,0,w*4,h*3)
const samples=[0,1,12,22,29,32,34,36,38,41,52,71]
for(const n of samples){
 const p=pose(n)
 g.clearRect(0,0,2048,1536)
 if(n>1||!process.argv[3]){
  wings(ink,p)
  tail(ink,p)
  hair(ink,p)
  train(ink,p)
  legs(ink,p,art)
  skirts(ink,p)
 }
 mantle(ink,p,art)
 upper(ink,p,art)
 sash(ink,p)
 near(ink,p)
 const j=samples.indexOf(n)
 d.drawImage(scene,750*2,410*2,w*2,h*2,w*(j%4),h*Math.floor(j/4),w,h)
}
writeFileSync(new URL('./'+process.argv[2]+'.png',import.meta.url),sheet.toBuffer('image/png'),{flag:'wx'})
