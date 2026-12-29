import {createCanvas,makeInk,ImageData} from '../../../S1/v007/ink.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {pose} from '../pose.mjs'
import {head} from '../head.mjs'
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
const scene=createCanvas(4096,3072),g=scene.getContext('2d')
g.scale(2,2)
const ink=makeInk(g)
const w=255,h=302,sheet=createCanvas(w*4*1.5,h*3*1.5),d=sheet.getContext('2d')
d.fillStyle='#59586a'
d.fillRect(0,0,sheet.width,sheet.height)
d.scale(1.5,1.5)
const samples=[0,10,15,21,25,28,32,36,41,52,55,71]
for(const n of samples){
 const p=pose(n)
 g.clearRect(0,0,2048,1536)
 head(ink,p,art)
 const j=samples.indexOf(n)
 d.drawImage(scene,Math.floor((756+p.head[0])*2),Math.floor((260+p.head[1])*2),w*2,h*2,w*(j%4),h*Math.floor(j/4),w,h)
}
writeFileSync(new URL('./'+process.argv[2]+'.png',import.meta.url),sheet.toBuffer('image/png'),{flag:'wx'})
