import {createCanvas,makeInk} from '../../../S1/v007/ink.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {writeFileSync,readFileSync} from 'node:fs'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const poses=JSON.parse(readFileSync(new URL('../../v007/poses.json',import.meta.url)))
const test=process.argv[2],src=[0,1,4,7,10,13]
const m=createCanvas(1440,test?1780:1050),g=m.getContext('2d')
g.fillStyle='#36354b';g.fillRect(0,0,m.width,m.height)
for(const k of test?src:[0,1]){
 const p=poses[k]
 let img
 if(!test||k===0)img=await loadImage(readFileSync(new URL('../../v007/canvas/astra_S2_src_000'+k+'_v001_2048x1536.png',import.meta.url)))
 else{
  img=createCanvas(2048,1536)
  const b=img.getContext('2d')
  const a=createCanvas(4096,3072),v=a.getContext('2d')
  v.scale(2,2)
  const {near}=await import('./arm.mjs')
  near(makeInk(v),p)
  b.drawImage(a,0,0,2048,1536)
 }
 const j=src.indexOf(k)
 if(test){
  g.drawImage(img,535,407,360,298,(j%2)*720,Math.floor(j/2)*596,720,596);continue
 }
 for (const [X,Y,a,ox,oy,by] of [[p.fx,p.fy,p.fore,48,65,0],[p.fx,p.fy,p.a,48,42,390],[p.sx,p.sy,Math.atan2(p.ey-p.sy,p.ex-p.sx),36,53,648]]){
  g.save();g.translate(k*720,by)
  g.beginPath();g.rect(0,0,720,by===390?258:390);g.clip()
  g.scale(3,3);g.translate(ox,oy);g.save();g.rotate(-a);g.drawImage(img,-X,-Y);g.restore()
  g.beginPath()
  for(let x=-40;x<=200;x+=10){g.moveTo(x,-90);g.lineTo(x,90)}
  for(let y=-80;y<85;y+=10){g.moveTo(-55,y);g.lineTo(200,y)}
  g.strokeStyle='#31c1dc50';g.lineWidth=.2;g.stroke()
  g.fillStyle='#ff3052';g.fillRect(-1,-1,2,2);g.restore()
 }
}
writeFileSync(new URL('./'+(test||'study')+'.png',import.meta.url),m.toBuffer('image/png'))
