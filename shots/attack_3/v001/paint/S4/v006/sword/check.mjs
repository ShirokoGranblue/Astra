import {pose} from '../pose.mjs'
import {sword} from '../sword.mjs'
import {sword as original} from '../../v005/sword.mjs'
import {createCanvas,makeInk,loadArt,base,ff,ImageData} from '../lib.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const layer=createCanvas(4096,3072),ctx=layer.getContext('2d')
ctx.scale(2,2)
const art=loadArt(),ink=makeInk(ctx),res=[]
const dist=([x,y],[u,v])=>Math.hypot(u-x,v-y)
const ref={fist:[687,813],tip:[260.5,1237.5],pommel:[759,746.1],chain:[765,759],stone:[650.6,851.1],star:[765,800],charm:[765.2,826.8]}
const c=createCanvas(2048,1536),cg=c.getContext('2d')
const rgba=ff(['-i',base+'/../v005/drawing/0070_2048x1536.png','-pix_fmt','rgba','-f','rawvideo','-'])
cg.putImageData(new ImageData(new Uint8ClampedArray(rgba),2048,1536),0,0)
const crop=createCanvas(2040,1330),g=crop.getContext('2d')
g.fillStyle='#2a3044';g.fillRect(0,0,2040,1330)
function sample(i,img,k,label){
 const x=i*510
 g.drawImage(img,550*k,690*k,255*k,250*k,x,48,510,500)
 g.drawImage(img,530*k,450*k,400*k,500*k,x,560,510,638)
 g.drawImage(img,228*k,1176*k,166*k,82*k,x,1207,249,123)
 g.fillStyle='#dddde8';g.font='22px Consolas';g.fillText(label,x+10,30)
}
sample(0,c,1,'v005 drawing 0070')
for(let n=0;n<=71;n++){
 const p=pose(n),old=original(ink,p)
 ctx.clearRect(0,0,2048,1536)
 const q=sword(ink,p)
 for(const k of Object.keys(old))if(!['sway','star','charm'].includes(k)) assert.deepEqual(q[k],old[k])
 if(n===70||n===71)sample(n-69,layer,2,'v006 drawing 00'+n)
 res.push(q)
 ctx.clearRect(0,0,2048,1536)
}
sample(3,art.K13,1,'A (K13)')
const info=res.map((q,i)=>[i,q.sway,...q.charm,...['charm','star','fist','stone','tip'].map(k=>+dist(res[Math.max(0,i-1)][k],q[k]).toFixed(3))])
const rows=['n,sway,cx,cy,dc,ds,dfist,dstone,dtip',...info.slice(55).map(r=>r.join(','))]
const suffix=process.argv[2]
writeFileSync(base+'/sword/check-'+suffix+'.png',crop.toBuffer('image/png'),{flag:'wx'})
writeFileSync(base+'/sword/check-'+suffix+'.csv',rows.join('\n')+'\n',{flag:'wx'})
console.log(rows.join('\n'))
for(const k of Object.keys(ref))console.log(k,res[71][k],dist(res[71][k],ref[k]).toFixed(3))

