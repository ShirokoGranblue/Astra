import {createCanvas,loadArt,makeInk,base} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {gown} from '../gown.mjs'
import {torso,mantle} from '../torso.mjs'
import {dynamics} from './seams.mjs'
import {foundation,layout} from '../cuirass.mjs'
import {frameOf} from '../frame.mjs'
import {writeFileSync} from 'node:fs'
const art=loadArt()
const actor=createCanvas(920,840),g=actor.getContext('2d')
const ink=makeInk(g)
const tile=createCanvas(1350,5*355),o=tile.getContext('2d')
o.fillStyle='#293246';o.fillRect(0,0,1350,5*355)
const keys=[0,18,39,49,71]
const refs=[[983,785],[1020,744],[991,694],[934,662],[920,648]]
const nums=process.argv.includes('audit')?Array.from({length:72},(_,i)=>i):keys
let previous
for(const n of nums){
 const p=pose(n),s=dynamics(p)
 const {B,tilt,t}=frameOf(p)
 const [cx,cy]=[B[0]-300,B[1]-600]
 const X=300+cx-110,Y=600+cy-42
 g.save()
 g.clearRect(0,0,920,840)
 g.scale(3,3);g.translate(-X,-Y)
 gown(ink,p,art,()=>mantle(ink,p,art))
 if(process.argv.includes('stand')){
  g.save();g.translate(...B);g.rotate(tilt)
  const lx=-65+t*8,rx=17+22*t
  ink.draw('M'+[lx,-80]+' L'+[rx,-80]+' L'+[rx,15]+' Q0 19 '+[lx,15]+'Z','#514758')
  ink.draw('M-10 -9 L10 -9 L10 9 L-10 9Z M0 9 L0 19',null,'#f6c694',2.5)
  g.restore()
 }else foundation(ink,layout(p))
 g.restore()
 const a=keys.indexOf(n)
 if(a>=0){
  const [x,y]=refs[a]
  o.drawImage(art['K'+String(a+9).padStart(2,'0')],x-110,y-42,220,116,0,a*355,660,348)
  o.drawImage(actor,0,0,660,348,673,a*355,660,348)
 }
 if(nums.length>10){
  const rgba=g.getImageData(0,0,631,339).data
  if(previous){
   let amount=0
   for(let i=0;i<rgba.length;i+=4)amount+=Math.abs(rgba[i]*rgba[i+3]-previous[i]*previous[i+3])
   console.log(n,(amount/65025/9).toFixed(1))
  }
  previous=rgba
 }
}
writeFileSync(base+'/gown/'+(process.argv[2]||'test')+'.png',tile.toBuffer('image/png'))
