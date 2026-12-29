// Underpainting check, invocation from Astra: node .../gown/proof.mjs [version]
import {createCanvas,ImageData,makeInk} from '../../../S1/v007/ink.mjs'
import {train,legs,skirts,sash} from '../gown.mjs'
import {pose} from '../pose.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)

import {upper,mantle} from '../actor.mjs'
const sheet=createCanvas(1800,1740),ctx=sheet.getContext('2d')
ctx.fillStyle='#fff';ctx.fillRect(0,0,1800,1740)
const board=createCanvas(2600,2770),cg=board.getContext('2d')
cg.scale(2,2)
const ink=makeInk(cg)
for(const [i,n] of [0,1,10,14,18,24,28,32,40,48,54,71].entries()){
 const p=pose(n)
 cg.clearRect(300,300,1000,1070)
 for(const f of [train,legs,skirts,mantle,upper,sash])f(ink,p,art)
 ctx.drawImage(board,1400,1160,1200,870,600*(i%3),435*Math.floor(i/3),600,435)
}
writeFileSync(new URL('join.png',import.meta.url),sheet.toBuffer('image/png'),{flag:'wx'})

