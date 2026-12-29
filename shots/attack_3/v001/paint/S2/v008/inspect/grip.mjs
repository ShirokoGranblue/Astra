import {createCanvas} from '../../../S1/v007/ink.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const pics=createCanvas(1250,1150),g=pics.getContext('2d'),k=4.35
const [name,folder]=process.argv.slice(2)
const poses=JSON.parse(readFileSync(new URL('../poses.json',import.meta.url)))
for(let i=0;i<2;i++){
 const p=poses[i]
 const art=await loadImage(readFileSync(new URL('../'+(i?folder:'canvas')+'/astra_S2_src_000'+i+'_v001_2048x1536.png',import.meta.url)))
 for(const [cx,cy,angle,sx,sy,w,h,x0,y0] of [[p.fx,p.fy,p.fore,8,0,1216,530,-55,-53],[p.gx,p.gy,p.a,8,570,1216,550,-68,-52]]){
  g.save();g.translate(sx,sy+i*h/2)
  g.beginPath();g.rect(0,0,w,h/2);g.clip()
  const scale=cy===p.fy?4.6:4.45,step=scale*10
  g.scale(scale,scale);g.translate(-x0,-y0-22)
  g.save();g.rotate(-angle);g.translate(-cx,-cy)
  g.drawImage(art,0,0);g.restore()
  g.font='2.8px Consolas'
  for(let x=-60;x<210;x+=10){
    g.fillStyle='#77262261';g.fillRect(x,-36,.2,75)
    g.fillStyle='#d83b52';g.fillText(x.toString(),x+.2,23)
  }
  for(let y=-30;y<40;y+=5){
    g.fillStyle='#256ab03e';g.fillRect(-60,y,275,.16)
    g.fillStyle='#0069b5';for(let x=-45;x<180;x+=65)g.fillText(y.toString(),x,y-.2)
  }
  g.restore()
 }
}
writeFileSync(new URL('../proof/'+name+'.png',import.meta.url),pics.toBuffer('image/png'))
