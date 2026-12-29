// Judge the contact without the large angle of the blade masking slippage.
import {base,root,createCanvas} from '../lib.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const [name,folder,...frames]=process.argv.slice(2)
const cw=380,ch=240,cols=4,scale=3.15
const a=createCanvas(cw*cols,ch*Math.ceil(frames.length/cols)),g=a.getContext('2d')
g.imageSmoothingQuality='high'
for(const [i,f] of frames.entries()){
 const id=f.padStart(4,'0'),{blade:m}=JSON.parse(readFileSync(base+'/../v007/tracks/'+id+'.json'))
 const img=await loadImage(readFileSync(/^v[78]$/.test(folder)?root+'/paint/S4/v00'+folder[1]+'/canvas/astra_S4_src_'+id+'_v00'+(+folder[1]-2)+'_2048x1536.png':base+'/'+folder+'/'+id+'_2048x1536.png'))
 g.save()
 g.translate((i%cols)*cw,Math.floor(i/cols)*ch)
 g.beginPath();g.rect(1,1,cw-2,ch-2);g.clip()
 g.fillStyle='#1d2736';g.fillRect(1,1,cw,ch)
 g.save()
 g.translate(cw/2,ch/2);g.scale(scale,scale)
 g.rotate(-m.angle*Math.PI/180);g.drawImage(img,-m.fist[0],-m.fist[1])
 g.restore()
 g.fillStyle='#11182c';g.fillRect(0,0,73,23)
 g.font='15px Consolas';g.fillStyle='#f9fdff';g.fillText(id+' '+m.n.toFixed(1),3,17)
 g.restore()
}
writeFileSync(base+'/study/'+name+'.png',a.toBuffer('image/png'),{flag:'wx'})
