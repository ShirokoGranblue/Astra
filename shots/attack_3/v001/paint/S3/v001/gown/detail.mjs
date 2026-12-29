import {gown} from '../gown.mjs'
import {loadArt,createCanvas,makeInk,base} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {writeFileSync} from 'node:fs'
const art=loadArt(['S2']),scene=createCanvas(2000,1600),g=scene.getContext('2d')
g.scale(2,2);g.translate(-300,-600)
const ink=makeInk(g)
const preview=createCanvas(1000,800),ctx=preview.getContext('2d')
const [v='a',...seq]=process.argv.slice(2)
for(const n of seq.map(Number)){
 g.clearRect(300,600,1000,800)
 g.fillStyle='#27334A';g.fillRect(300,600,1000,800)
 const pos=gown(ink,pose(n),art)
 ctx.drawImage(scene,0,0,1000,800)
 writeFileSync(base+'/gown/'+v+n+'.png',preview.toBuffer('image/png'),{flag:'wx'})
}
