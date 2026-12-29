import {createCanvas,makeInk,loadArt} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {backHair,head} from '../head.mjs'
import {torso,mantle} from '../torso.mjs'
import {sword} from '../sword.mjs'
import {wings} from '../wings.mjs'
import {writeFileSync} from 'node:fs'
const [tag,...frames]=process.argv.slice(2)
if(!/^qa\d+$/.test(tag))throw Error(tag)
const ids=frames.map(Number),W=565,H=601
const out=createCanvas(W*2,H*Math.ceil(ids.length/2)),d=out.getContext('2d')
d.fillStyle='#26283b';d.fillRect(0,0,out.width,out.height)
const art=loadArt(), c=createCanvas(2*W,2*H),g=c.getContext('2d');g.scale(2,2)
const ink=makeInk(g)
for(const [i,j] of ids.entries()){
 g.clearRect(0,0,W,H)
 g.save()
 g.translate(j===-1||j>=0&&j<=26?-640:-500,-252)
 if(j<0)g.drawImage(art[j===-1?'K09':'K13'],0,0)
 else {
 const p=pose(j)
 wings(ink,p);backHair(ink,p,art);mantle(ink,p,art);torso(ink,p,art);head(ink,p,art);sword(ink,p,art)
 }
 g.restore()
 const x=i%2*W,y=Math.floor(i/2)*H
 d.drawImage(c,x,y,W,H)
 d.fillStyle='white';d.font='14px Consolas';d.fillText(''+j,x+12,y+22)
}
writeFileSync(new URL(tag+'.png',import.meta.url),out.toBuffer('image/png'),{flag:'wx'})
