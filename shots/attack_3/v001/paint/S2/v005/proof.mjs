import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
const {createCanvas,loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const dir=fileURLToPath(new URL('./proof/',import.meta.url))
const [tag,w,h,left,top,width,height,columns,...frames]=process.argv.slice(2)
const l=+w,r=+h,c=+columns
const sheet=createCanvas((l+2)*c,(r+2)*Math.ceil(frames.length/c))
const g=sheet.getContext('2d');g.fillStyle='#252338';g.fillRect(0,0,sheet.width,sheet.height)
let i=0;g.imageSmoothingQuality='high';g.font='14px Arial'
for(const s of frames){
 const x=i%c*(l+2),y=Math.floor(i/c)*(r+2)
 const pic=await loadImage(join(dir,s.padStart(4,'0')+'.png'))
 g.fillStyle='#565568';g.fillRect(x,y,l,r)
 g.drawImage(pic,+left,+top,+width,+height,x,y,l,r)
 g.fillStyle='#ccc';g.fillText(s,x+8,y+18);i++
}
writeFileSync(join(dir,tag+'.png'),sheet.toBuffer('image/png'))
