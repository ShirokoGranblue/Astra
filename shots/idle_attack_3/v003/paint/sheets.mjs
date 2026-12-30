// Contact sheets sample the final PNGs, including the untouched strike.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
const {createCanvas,loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const root=new URL('../review/',import.meta.url)
const data=JSON.parse(readFileSync(new URL('timeline.js',root),'utf8').split('=')[1].trim().slice(0,-1))
const [rows]=data.phases.map(p=>p.rows)
const start=rows.findIndex(r=>r.part==='in'), end=rows.findIndex(r=>r.part==='out')
const hand=rows.slice(end-12,end+8)
const contact=[...rows.slice(start-1,start+9),...rows.filter(r=>['斜劈 010','斜劈 018','斜劈 030','斜劈 044','斜劈 066'].includes(r.label)),...rows.slice(end-2,end+8)]
const id=r=>r.label.replace('起手','IN').replace('收势','OUT').replace('待机','IDLE').replace('斜劈','ATK')
async function sheet(name,label,list,cols,w,h,rect){
 const H=68,W=(w+4)*cols+20
 const image=createCanvas(W,H+Math.ceil(list.length/cols)*(h+32)+12),g=image.getContext('2d')
 g.fillStyle='#111928';g.fillRect(0,0,W,image.height)
 g.font='bold 23px Arial';g.fillStyle='#edeffa';g.fillText('ASTRA    /    '+label,16,41)
 g.textAlign='right';g.fillStyle='#e6bf83';g.font='bold 15px Arial'
 g.fillText('A080   +   OUT 01     /     JOIN  003',W-20,40)
 g.textAlign='left'
 for (const [j,r] of list.entries()){
   const im=await loadImage(readFileSync(new URL(r.image,root)))
   const x=12+j%cols*(w+4),y=H+Math.floor(j/cols)*(h+32)
   const [l,t,a,b]=typeof rect==='function'?rect(r):rect
   g.fillStyle='#293247';g.fillRect(x,y,w,h)
   const k=Math.min(w/a,h/b)
   g.drawImage(im,l,t,a,b,x+(w-a*k)/2,y+(h-b*k)/2,a*k,b*k)
   g.fillStyle=({attack:'#dddfff',idle:'#aea6f6',in:'#83e8d5',out:'#9aceff'})[r.part]
   if(r.hit)g.fillStyle='#ffcb74'
   g.fillText((r.prefix||'')+id(r)+(r.hit?'    HIT':''),x+5,y+h+20)
 }
 writeFileSync(new URL(name+'.png',root),image.toBuffer('image/png'))
}
const firsts=data.phases.flatMap(p=>{
 const i=p.rows.findIndex(r=>r.part==='in')
 return [-1,0,2,4,5,6].map(j=>({...p.rows[i+j],prefix:p.key.padStart(3,'0')+'    /    '}))
})
await sheet('contact','SEQUENCE',contact,5,316,278,r=>r.part==='attack'&&[10,18,30,44,66].includes(+r.label.slice(-3))?[0,0,1024,768]:[24,92,695,610])
await sheet('grip','WRIST   +   BLADE',hand,5,291,218,[201,266,308,231])
await sheet('portrait','HEAD   +   SHOULDERS',hand,5,272,240,[300,120,298,263])
await sheet('phases','FOUR STARTS',firsts,6,239,239,[72,86,613,613])
const focus=rows.slice(end-3,end+3)
const old=JSON.parse(readFileSync(new URL('../../v002/review/timeline.js',root),'utf8').split('=')[1].trim().slice(0,-1)).phases[0].rows
const before=old.slice(end-3,end+3).map(q=>({...q,prefix:'v002  /  ',image:q.image.replace(/^\.\.\/paint\//,'../../v002/paint/')}))
const after=focus.map(q=>({...q,prefix:'v003  /  '}))
await sheet('change','BEFORE   /   AFTER',[...before,...after],6,298,326,[118,116,548,574])
await sheet('seam_detail','ARMOUR   +   HAND',[...before,...after],6,289,310,[279,194,306,328])
await sheet('release','RETURN',hand,5,305,346,[92,112,561,584])
await sheet('cycle','IDLE  /  4 SECONDS',Array.from({length:16},(_,i)=>{
 const n=i*6+1
 return {image:'../../v002/paint/canvas/1024/i'+String(n).padStart(3,'0')+'.png',part:'idle',label:'IDLE '+String(n).padStart(3,'0')}
}),4,285,263,[95,95,570,600])
