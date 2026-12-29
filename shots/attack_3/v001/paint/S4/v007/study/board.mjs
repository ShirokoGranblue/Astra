import {base,frames,createCanvas} from '../lib.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {pose} from '../pose.mjs'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const [name,folder,cs,sc,...nums]=process.argv.slice(2)
const cols=+cs,rows=Math.ceil(nums.length/cols),s=+sc,W=352,H=284
const c=createCanvas(W*cols*s,H*rows*s),g=c.getContext('2d')
g.scale(s,s)
for(const [i,k] of nums.entries()){
 const n=+k,ref=k.startsWith('K'),v=folder==='prev'?6:7
 const f=ref?frames[k].hi:folder==='prev'||folder==='canvas'?base+'/../v00'+v+'/canvas/astra_S4_src_'+String(n).padStart(4,'0')+'_v00'+(v-2)+'_2048x1536.png':base+'/'+folder+'/'+String(n).padStart(4,'0')+'_2048x1536.png'
 const img=await loadImage(readFileSync(f))
 const anchor=ref?{K09:[1048,649],K10:[1069,580],K11:[1010,534],K12:[940,510],K13:[901,509]}[k]:pose(n).collar
 const x=i%cols*W,y=Math.floor(i/cols)*H
 g.fillStyle='#293247';g.fillRect(x+1,y+1,W-2,H-2)
 g.drawImage(img,Math.round(anchor[0])-184,Math.round(anchor[1])-66,W,H,x,y,W,H)
 g.fillStyle='white';g.font='13px Consolas';g.fillText(k,x+5,y+17)
}
writeFileSync(base+'/study/'+name+'.png',c.toBuffer('image/png'),{flag:'wx'})
