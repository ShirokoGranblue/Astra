import {wings} from '../wings.mjs'
import {pose} from '../pose.mjs'
import {createCanvas,makeInk,loadArt} from '../lib.mjs'
import {writeFileSync} from 'node:fs'
const tag=process.argv[2]
if(!/^w\d+$/.test(tag))throw Error('use w001 etc.')
const body=process.argv[3]==='body'
const [fg,upper,art]=body?[await import('../head.mjs'),await import('../torso.mjs'),loadArt()]:[]
const ls=process.argv.slice(4).map(Number)
const ids=ls.length?ls:[0,6,11,15,17,19,20,21,22,23,24,25,26,28,30,33,36,39,44,49,55,63,69,71]
const W=496,H=294,cols=3, proof=createCanvas(W*cols,H*Math.ceil(ids.length/cols))
const d=proof.getContext('2d')
d.fillStyle='#202239';d.fillRect(0,0,proof.width,proof.height)
const c=createCanvas(2800,1936),g=c.getContext('2d')
g.scale(2,2)
const ink=makeInk(g)
const rows=['frame,phase,nearRootX,nearRootY,nearWristX,nearWristY,nearTipX,nearTipY,farRootX,farRootY,farWristX,farWristY,farTipX,farTipY,projectedArea']
for(let i=0;i<72;i++){
 const p=pose(i);if(p.frame===undefined)p.frame=i
 g.clearRect(0,0,c.width/2,c.height/2)
 const pair=wings(ink,p)
 const {root:R,knuckle:K,tip:T}=pair.far
 const area=(T[0]-K[0])*(R[1]-K[1])-(T[1]-K[1])*(R[0]-K[0])
 rows.push([i,p.n,...Object.values(pair.near).flat(),...Object.values(pair.far).flat(),area].map(a=>Math.round(a*100)/100).join(','))
 const j=ids.indexOf(i)
 if(j<0)continue
 if(body){
  fg.backHair(ink,p,art);upper.mantle(ink,p);upper.torso(ink,p);fg.head(ink,p,art)
 }
 const x=j%cols*W,y=Math.floor(j/cols)*H
 d.drawImage(c,680,500,4*W,4*H,x,y,W,H)
 d.fillStyle='white';d.font='14px Consolas';d.fillText(''+i,x+12,y+22)
 d.strokeStyle='#131426';d.lineWidth=2;d.strokeRect(x,y,W,H)
}
writeFileSync(new URL(tag+'.csv',import.meta.url),rows.join('\n')+'\n',{flag:'wx'})
writeFileSync(new URL(tag+'.png',import.meta.url),proof.toBuffer('image/png'),{flag:'wx'})
