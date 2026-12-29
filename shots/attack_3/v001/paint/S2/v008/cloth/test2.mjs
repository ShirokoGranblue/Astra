import {createCanvas,makeInk,ImageData} from '../../../S1/v007/ink.mjs'
import {wings} from '../../v005/wings.mjs'
import {tail} from '../../v002/rear.mjs'
import {hair} from '../../v002/hair.mjs'
import {train,legs,skirts,sash} from '../../v002/gown.mjs'
import {upper,underlock} from '../../v007/actor.mjs'
import {mantle} from './mantle2.mjs'
import {pose} from '../../v005/pose.mjs'
import {near} from '../../v005/arm.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
const sheet=createCanvas(1408,1136),out=sheet.getContext('2d')
const stage=createCanvas(4096,3072),g=stage.getContext('2d')
g.scale(2,2)
g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low'
const ink=makeInk(g)
out.fillStyle='#414058';out.fillRect(0,0,sheet.width,sheet.height)
for(let n=0;n<16;n++){
 const p=pose(n)
 const pic=await loadImage(readFileSync(new URL('../../v007/canvas/astra_S2_src_'+String(n).padStart(4,'0')+'_v001_2048x1536.png',import.meta.url)))
 const xpos=n%4*352,ypos=Math.floor(n/4)*284
 if(n){
 g.clearRect(0,0,2048,1536)
 wings(ink,p);tail(ink,p);underlock(ink,p);hair(ink,p)
 train(ink,p,art);legs(ink,p,art);skirts(ink,p,art)
 mantle(ink,p,art);upper(ink,p,art);sash(ink,p,art);near(ink,p)
 }
 const q=n?2:1
 const r=createCanvas(218,176),c=r.getContext('2d')
 c.drawImage(n?stage:pic,1010*q,684*q,218*q,176*q,0,0,218,176)
 out.drawImage(r,xpos,ypos,352,284)
 const old=createCanvas(218,176),o=old.getContext('2d')
 o.drawImage(pic,1010,684,218,176,0,0,218,176)
 const bytes=x=>x.getImageData(0,0,218,176).data
 const vals=[bytes(o),bytes(c)]
 if(n===0)globalThis.prior=vals
 const err=vals.map((data,i)=>data.reduce((a,v,k)=>a+Math.abs(v-prior[i][k]),0))
 console.log(n,...err)
 globalThis.prior=vals
}
writeFileSync(new URL('./'+process.argv[2]+'.png',import.meta.url),sheet.toBuffer('image/png'))
