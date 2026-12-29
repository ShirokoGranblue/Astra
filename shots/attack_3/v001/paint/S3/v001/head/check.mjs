import {createCanvas,loadArt,makeInk,base} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {head,backHair} from '../head.mjs'
import {mantle,torso} from '../torso.mjs'
import {writeFileSync} from 'node:fs'
const art=loadArt()
const area=createCanvas(432*3,500*4)
const g=area.getContext('2d')
g.fillStyle='#242f48'
g.fillRect(0,0,area.width,area.height)
for(const [i,n] of [0,1,4,5,6,7,8,9,10,13,18,70].entries()){
 const p=pose(n),ink=makeInk(g)
 g.save()
 const x=i%3*432,y=(i/3|0)*500
 g.beginPath();g.rect(x,y,432,500);g.clip()
 g.translate(x+280,y+425);g.scale(1.83,1.83)
 g.translate(-p.head[0],-p.head[1])
 if(!i)g.drawImage(art.S2,0,0)
 else {backHair(ink,p,art);mantle(ink,p,art);torso(ink,p);head(ink,p,art)}
 g.restore()
}
writeFileSync(base+'/head/detail'+process.argv[2]+'.png',area.toBuffer('image/png'))
