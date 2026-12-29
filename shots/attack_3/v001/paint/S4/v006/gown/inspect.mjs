import {gown} from '../gown.mjs'
import {loadArt,createCanvas,makeInk,base} from '../lib.mjs'
import {mantle,dragon,torso} from '../torso.mjs'
import {pose} from '../pose.mjs'
import {writeFileSync} from 'node:fs'
const art=loadArt(),scene=createCanvas(2000,1600),g=scene.getContext('2d')
g.scale(2,2);g.translate(-300,-600)
const ink=makeInk(g)
const preview=createCanvas(1000,800),ctx=preview.getContext('2d')
for(const s of process.argv.slice(2)){
 const n=Number(s),p=pose(n)
 g.clearRect(300,600,1000,800)
 g.fillStyle='#27334A';g.fillRect(300,600,1000,800)
 dragon(ink,p,art); gown(ink,p,art,()=>mantle(ink,p,art)); torso(ink,p,art)
 ctx.drawImage(scene,0,0,1000,800)
 writeFileSync(base+'/gown/dressed'+n+'.png',preview.toBuffer('image/png'))
}
