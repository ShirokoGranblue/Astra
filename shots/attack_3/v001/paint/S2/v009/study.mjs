import {createCanvas} from '../../S1/v007/ink.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {writeFileSync, readFileSync} from 'node:fs'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const [name,folder,rx,ry,rw,rh,z,c,...frames]=process.argv.slice(2)
const [x,y,w,h,k,cols]=[rx,ry,rw,rh,z,c].map(Number),a=Math.round(w*k),b=Math.round(h*k)
const pic=createCanvas(a*cols,b*Math.ceil(frames.length/cols)),g=pic.getContext('2d')
g.fillStyle='#444054';g.fillRect(0,0,pic.width,pic.height)
g.imageSmoothingQuality='high'
for (let j=0;j<frames.length;j++){
 const n=frames[j],id=String(Math.abs(+n)).padStart(4,'0')
 const path=+n<=0?'../v007/canvas/astra_S2_src_'+id+'_v001_2048x1536.png':folder==='proof'?'proof/'+id+'.png':folder+'/astra_S2_src_'+id+'_v001_2048x1536.png'
 const im=await loadImage(readFileSync(new URL(path,import.meta.url)))
 const l=(j%cols)*a,r=Math.floor(j/cols)*b
 g.drawImage(im,x,y,w,h,l,r,a,b)
 g.fillStyle='#1b1c2c';g.fillRect(l,r,50,18)
 g.font='13px Consolas';g.fillStyle=n<0?'#ddbafa':'#ffe4a3';g.fillText((n<0?'-':'')+id,l+4,r+14)
}
writeFileSync(new URL('proof/'+name+'.png',import.meta.url),pic.toBuffer('image/png'))
