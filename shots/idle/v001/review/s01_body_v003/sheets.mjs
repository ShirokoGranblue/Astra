// Project review sheets only, no marks on the RGBA sequence.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {writeFileSync,readFileSync} from 'node:fs'
const {createCanvas,loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const root=fileURLToPath(new URL('../../',import.meta.url)),out=fileURLToPath(new URL('./',import.meta.url))
const pad=(i,w=3)=>String(i).padStart(w,'0')
const N=Array.from({length:96},(_,i)=>i+1)
const set=[1,9,17,25,33,41,49,57,65,73,81,89]
const src=i=>root+'raw/s01_t01/src_'+pad(i-1,4)+'.png'
const cel=(i,r=1024)=>root+'paint/S1/v003/canvas/'+r+'/f'+pad(i,4)+'.png'
async function board(file,section,nums,cols,W,H,region,raw=false,r=1024,bgs=['#293247']){
 const rows=Math.ceil(nums.length/cols),width=cols*(W+4)+36,height=rows*(H+4)+78
 const c=createCanvas(width,height),g=c.getContext('2d')
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const txt=(x,y,s,size,color,font='Consolas')=>{g.fillStyle=color;g.font='bold '+size+'px '+font;g.fillText(s,x,y)}
 rect(0,0,width,height,'#111828')
 txt(20,40,'ASTRA   /   IDLE',22,'#e9d3ac')
 txt(275,40,section,17,'#f3effe')
 txt(width-186,40,'v003   /   24 fps',15,'#afbdd6')
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 for(const [j,n] of nums.entries()){
  const x=20+j%cols*(W+4),y=60+Math.floor(j/cols)*(H+4)
  const img=await loadImage(readFileSync(raw?src(n):cel(n,r)))
  rect(x,y,W,H,bgs[j%bgs.length])
  g.drawImage(img,...region,x,y,W,H)
  rect(x+6,y+7,raw?51:43,22,'#111828d9')
  txt(x+14,y+23,raw?pad(n-1,4):pad(n),14,[1,96].includes(n)?'#ffdb9e':'#e0e6f5')
 }
 writeFileSync(out+file+'.png',c.toBuffer('image/png'),{flag:'wx'})
 console.log(file,width,height)
}
await board('keyframes','TWO BREATHS    /    4.00 s',set,4,415,430,[104,115,560,580])
await board('all96','CLEANUP    /    001 - 096',N,8,277,286,[104,115,581,600])
await board('seam','SEAM    /    093 - 096  +  001 - 004',[93,94,95,96,1,2,3,4],4,416,430,[104,115,581,600])
await board('blade','SWORD    /    WRIST   +   SWORD AXIS',[1,22,36,56,71,95],3,518,478,[208,675,622,574],false,2048)
await board('grip','CLOSE-UP    /    HAND   +   HILT',set,4,348,316,[556,700,255,232],false,2048)
await board('silhouette','ALPHA    /    275 px IN GAME SCALE',[1,33,56,80],4,335,318,[89,110,648,615],false,1024,['#08080a','#fafafa','#808080','#e1ceb5'])
await board('face','FRONT LOCKS    /    CHIN   +   COLLAR',[1,17,32,44,56,68,79,92],4,350,412,[777,252,312,367],false,2048)
await board('hand','RELAXED HAND    /    CUFF   +   FINGERTIPS',[1,17,32,44,56,68,79,92],4,292,366,[937,555,237,297],false,2048)
await board('tuft','HAIR CURL    /    TWO BREATHS',[1,9,13,21,31,38,46,55,64,74,85,96],4,345,249,[778,254,220,159],false,2048)
