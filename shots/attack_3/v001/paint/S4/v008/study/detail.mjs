import {base,loadArt,createCanvas} from '../lib.mjs'
import {writeFileSync} from 'node:fs'
const {K09,K13}=loadArt()
const [name,source,x0,y0,w,h,z]=process.argv.slice(2)
const X=+x0,Y=+y0,W=+w,H=+h,k=+z
const a=createCanvas(W*k,H*k),g=a.getContext('2d')
g.scale(k,k);g.imageSmoothingQuality='high'
g.fillStyle='#44455c';g.fillRect(0,0,W,H)
g.drawImage(source==='K13'?K13:K09,-X,-Y)
g.lineWidth=.55/k;g.strokeStyle='#613f6385'
g.fillStyle='#ad475a';g.font=(13/k)+'px Consolas'
for(let x=0;x<W;x+=10){
 g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()
 g.fillText(x+'',x+1,3)
}
for(let y=0;y<H;y+=10){
 g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()
 g.fillText(y+'',2,y-1)
}
writeFileSync(base+'/study/'+name+'.png',a.toBuffer('image/png'),{flag:'wx'})
