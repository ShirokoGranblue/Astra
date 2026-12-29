import {sword} from '../sword.mjs'
import {mantle,torso} from '../torso.mjs'
import {createCanvas, loadArt,makeInk,base} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {head,backHair} from '../head.mjs'
import {writeFileSync} from 'node:fs'
const row=+process.argv[2]
const art=loadArt()
const scene=createCanvas(4096,3072)
const g=scene.getContext('2d')
g.scale(2,2)
const ink=makeInk(g)
const frames=[-1,0,3,4,5,6,7,8,9,10,11,12,15,19,23,29,39,47,55,63,71,72,73,1]
const out=createCanvas(1488,1104),c=out.getContext('2d')
c.fillStyle='#243149';c.fillRect(0,0,out.width,out.height)
c.font='16px Arial';c.fillStyle='#b3f1db'
for(const [i,n] of frames.entries()){
 const x=i%3*496,y=(i/3|0)%4*276
 if(n===-1||n>71) c.drawImage(n===-1?art.S2:n===72?art.S4:art.K09,310,282,992,552,x,y,496,276)
 else {
  g.clearRect(0,0,2048,1536)
  const p=pose(n)
  backHair(ink,p,art);mantle(ink,p,art);torso(ink,p);head(ink,p,art);sword(ink,p,art)
  if([1,7,10,14,29].includes(n)) {const h=createCanvas(992,552),hc=h.getContext('2d');hc.fillStyle='#293047';hc.fillRect(0,0,992,552);hc.drawImage(scene,620,564,1984,1104,0,0,992,552);writeFileSync(base+'/head/test'+row+'_'+n+'.png',h.toBuffer('image/png'))} c.drawImage(scene,620,564,1984,1104,x,y,496,276)
 }
 c.fillText(String(n),x+5,y+20)
 if(i%12===11) {
   writeFileSync(base+'/head/prf'+row+'_'+(i/12|0)+'.png',out.toBuffer('image/png'))
   c.save();c.fillStyle='#243149';c.fillRect(0,0,out.width,out.height);c.restore()
 }
}

