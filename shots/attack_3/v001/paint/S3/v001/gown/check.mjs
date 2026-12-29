import {gown} from '../gown.mjs'
import {loadArt,createCanvas,makeInk,base} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {writeFileSync} from 'node:fs'
const art=loadArt(['S2']),scene=createCanvas(2000,1600),g=scene.getContext('2d')
g.scale(2,2);g.translate(-300,-600)
const ink=makeInk(g)
const preview=createCanvas(2000,1600),ctx=preview.getContext('2d')
const [v='a',...seq]=process.argv.slice(2)
for(const [i,n] of (seq.length?seq.map(Number):[0,3,5,7,8,9,10,11,12,14,16,18,20,25,34,71]).entries()){
 g.clearRect(300,600,1000,800)
 g.fillStyle='#27334A';g.fillRect(300,600,1000,800)
 const pos=gown(ink,pose(n),art)
 ctx.drawImage(scene,i%4*500,Math.floor(i/4)*400,500,400)
 console.log(n,pos.hem.map(Math.round),pos.train.map(Math.round))
}
writeFileSync(base+'/gown/test'+v+'.png',preview.toBuffer('image/png'),{flag:'wx'})
