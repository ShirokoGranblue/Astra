import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
const {createCanvas,loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const dir=fileURLToPath(new URL('.',import.meta.url)),out=join(dir,'../../../review/s02_body_v009')
const frames=[6,9,12,16,19,22,23,25,27,32]
const w=640,h=448
const img=createCanvas(w*2,h*frames.length+46),g=img.getContext('2d')
g.imageSmoothingQuality='high'
g.fillStyle='#191b2a';g.fillRect(0,0,img.width,img.height)
for(const [k,ver] of ['v009','v010'].entries()){
 g.font='bold 20px Consolas'
 g.fillStyle=k?'#ffe5ba':'#c7c3db'
 g.fillText(k?'v010   /   REVISED':'v009   /   PREVIOUS',k*w+16,31)
 for(const [j,n] of frames.entries()){
  const id=String(n).padStart(4,'0')
  const pic=await loadImage(readFileSync(join(dir,'..',ver,'canvas/astra_S2_src_'+id+'_v001_2048x1536.png')))
  g.save()
  g.translate(k*w,j*h+46)
  g.fillStyle='#44435a';g.fillRect(2,2,w-4,h-4)
  g.drawImage(pic,724,363,400,280,2,2,w-4,h-4)
  g.font='bold 16px Consolas'
  g.fillStyle='#16182c';g.fillRect(2,2,64,30)
  g.fillStyle=k?'#ffe5ba':'#c7c3db';g.fillText(id,14,23)
  g.restore()
 }
}
writeFileSync(join(out,'revision.png'),img.toBuffer('image/png'),{flag:'wx'})
