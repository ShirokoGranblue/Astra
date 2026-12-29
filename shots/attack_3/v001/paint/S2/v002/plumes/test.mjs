import {createCanvas,makeInk} from '../../../S1/v007/ink.mjs'
import {wings,tail} from '../rear.mjs'
import {hair} from '../hair.mjs'
import {pose} from '../pose.mjs'
import {writeFileSync} from 'node:fs'
const W=1040,H=660
const c=createCanvas(W*2,H*2),g=c.getContext('2d')
const out=createCanvas(2*W,4*H),ctx=out.getContext('2d')
const test=[0,15,20,24,28,31,34,37,40,45,50,55,60,66,70,71]
g.scale(2,2);g.translate(-302,-250)
const ink=makeInk(g)
const save=(suffix)=>writeFileSync(new URL((process.argv[2]||'test')+suffix+'.png',import.meta.url),out.toBuffer('image/png'),{flag:'wx'})
for(let n=0;n<=71;n++){
 const p=pose(n)
 g.fillStyle='#635d73'
 g.fillRect(302,250,W,H)
 wings(ink,p);hair(ink,p)
 const i=test.indexOf(n)
 if(i!=-1){
   ctx.drawImage(c,W*(i%2),H*(Math.floor(i/2)%4),W,H)
   if(i%8==7)save(Math.floor(i/8)+1)
 }
 if(n===71)save(3)
}
for(let i=0;i<16;i++){
 const n=test[i]
 g.save();g.translate(-620,-493)
 g.fillStyle='#625f72';g.fillRect(922,743,510,632)
 tail(ink,pose(n))
 ctx.drawImage(c,0,0,1020,1264,520*(i%4),650*Math.floor(i/4),510,632)
 g.restore()
}
save(4)
