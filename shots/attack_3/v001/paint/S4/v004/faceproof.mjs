import {createCanvas,makeInk,ff,base} from './lib.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const [tag,src,...ls]=process.argv.slice(2)
const get=n=>String(n).padStart(4,'0')
const data=ls.length?ls.map(Number):[0,6,12,15,18,19,20,21,22,23,24,25,26,28,30,33,36,39,43,46,49,54,61,66,70,71]
const cols=5,w=332,h=256,sheet=createCanvas(w*cols,h*Math.ceil(data.length/cols)),ctx=sheet.getContext('2d')
ctx.fillStyle='#293247';ctx.fillRect(0,0,sheet.width,sheet.height)
for(const [i,n] of data.entries()){
 const dir=src==='prior'?base+'/../v003':base
 const canvas=src==='prior'||src==='canvas'
 const v=src==='prior'?'v001':'v002'
 const id=get(n),path=dir+'/'+(canvas?'canvas/astra_S4_src_'+id+'_'+v:id&&src+'/'+id)+'_2048x1536.png'
 const p=canvas?JSON.parse(readFileSync(dir+'/tracks/'+id+'.json')):(await import('./pose.mjs')).pose(n)
 const c=await loadImage(readFileSync(path))
 const [x,y]=p.head,X=i%cols*w,Y=Math.floor(i/cols)*h
 ctx.drawImage(c,Math.round(x)-111,Math.round(y)-109,189,146,X,Y,w,h)
 ctx.fillStyle='#ffffff';ctx.font='bold 15px Consolas';ctx.fillText(id,X+10,Y+20)
 ctx.strokeStyle='#171d2a';ctx.lineWidth=3;ctx.strokeRect(X,Y,w,h)
}
writeFileSync(base+'/'+tag+'.png',sheet.toBuffer('image/png'),{flag:'wx'})
