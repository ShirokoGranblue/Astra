import {createCanvas,loadArt,makeInk,base} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {head,backHair} from '../head.mjs'
import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const art=loadArt(['A']),results=[]
const c=createCanvas(1024,640),g=c.getContext('2d')
const sheet=createCanvas(5*336,5*204),view=sheet.getContext('2d')
g.translate(-300,-263)
const ink=makeInk(g)
for(let n=0;n<72;n++){
 g.clearRect(300,263,1024,640)
 const p=pose(n)
 backHair(ink,p,art)
 const m=head(ink,p,art)
 const keys=['chin','crown','upperWingTip','lowerWingTip']
 for (const key of keys) {
  const [x,y]=m[key]
  assert(Number.isFinite(x)&&Number.isFinite(y)&&x>300&&x<1324&&y>263&&y<903)
 }
 results.push(m)
 const i=n%25,x=i%5*336,y=Math.floor(i/5)*204
 if(!i){view.fillStyle='#222d42';view.fillRect(0,0,1680,1020)}
 view.drawImage(c,0,0,1024,640,x,y,336,204)
 view.fillStyle='#fff'
 view.font='13px Arial'
 view.fillText(String(n),x+8,y+17)
 if(i===24||n===71)writeFileSync(base+'/head/motion_'+Math.floor(n/25)+'.png',sheet.toBuffer('image/png'))
}
for (const k of ['chin','crown','upperWingTip','lowerWingTip']){
 const jumps=results.slice(1).map((v,i)=>Math.hypot(...v[k].map((x,j)=>x-results[i][k][j])))
 const max=Math.max(...jumps)
 console.log(k,'max Δ',max.toFixed(1),'at',jumps.indexOf(max)+1,'after f25',Math.max(...jumps.slice(25)).toFixed(1))
}
