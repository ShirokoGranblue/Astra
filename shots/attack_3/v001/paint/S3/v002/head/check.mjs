import {createCanvas,loadArt,makeInk,base,ImageData,frames} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {head,backHair} from '../head.mjs'
import {mantle,torso} from '../torso.mjs'
import {sword} from '../sword.mjs'
import {writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
const art=loadArt(['A','K07','K08','K09','S4'])
const read=(path)=>{const bytes=spawnSync('ffmpeg',['-v','error','-i',path,'-pix_fmt','rgba','-f','rawvideo','-'],{maxBuffer:20<<20}).stdout;const c=createCanvas(2048,1536);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(bytes),2048,1536),0,0);return c}
art.S2=read(base+'/../../S2/v005/proof/0071.png')
const old=createCanvas(910,560),d=old.getContext('2d');d.fillStyle='#202d43';d.fillRect(0,0,910,560);d.drawImage(art.S2,356,280,910,560,0,0,910,560);writeFileSync(base+'/head/open.png',old.toBuffer('image/png'))
const c=createCanvas(4096,3072),g=c.getContext('2d');g.scale(2,2)
const area=createCanvas(3*486,6*300)
const out=area.getContext('2d')
out.fillStyle='#222e45'
out.fillRect(0,0,area.width,area.height)
for(const [i,n] of [-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,36,71,72].entries()){
 const x=i%3*486,y=(i/3|0)*300
 if(n===-1||n===72)out.drawImage(n===-1?art.S2:art.S4,325,275,972,600,x,y,486,300)
 else {
  g.clearRect(0,0,2048,1536)
  const p=pose(n),ink=makeInk(g)
  backHair(ink,p,art);mantle(ink,p,art);torso(ink,p);head(ink,p,art);sword(ink,p,art)
  out.drawImage(c,650,550,1944,1200,x,y,486,300)
  if([0,7,9,11].includes(n)){
   const detail=createCanvas(910,560),d=detail.getContext('2d');d.fillStyle='#202d43';d.fillRect(0,0,910,560);d.drawImage(c,712,560,1820,1120,0,0,910,560);writeFileSync(base+'/head/scan'+process.argv[2]+'_'+n+'.png',detail.toBuffer('image/png'))
  }
 }
 out.fillStyle='#fff'; out.font='17px Arial';out.fillText(String(n),x+5,y+20)
}
writeFileSync(base+'/head/pose'+process.argv[2]+'.png',area.toBuffer('image/png'))
