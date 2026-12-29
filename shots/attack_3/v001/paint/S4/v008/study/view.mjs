import {root,base,createCanvas,frames} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const [name,dest,cols,scale,zone,...items]=process.argv.slice(2)
const pad=n=>('000'+n).slice(-4)
function frame(item){
 const match=item.match(/^(?:(v7|v8|src|s3|proof\d+)-)?(\d+|K\d+)$/)
 if(!match)throw Error(item)
 const folder=match[1]??dest, key=match[2]
 const n=key.startsWith('K')?({K09:0,K10:19,K11:38,K12:51,K13:71})[key]:+key
 const path=key.startsWith('K')?frames[key].hi:
 folder==='src'?root+'/raw/s04_t01/src_'+pad(n)+'.png':
 folder==='s3'?root+'/paint/S3/v004/canvas/astra_S3_src_'+pad(n)+'_v004_2048x1536.png':
 folder==='v7'||folder==='v8'?root+'/paint/S4/v00'+folder[1]+'/canvas/astra_S4_src_'+pad(n)+'_v00'+(+folder[1]-2)+'_2048x1536.png':base+'/'+folder+'/'+pad(n)+'_2048x1536.png'
 const p=pose(n),d=JSON.parse(readFileSync(base+'/../v007/tracks/'+pad(n)+'.json','utf8'))
 const anchor={
  face:[p.head,-161,-218,264,284], hair:[p.head,-567,-162,646,498], eyes:[p.head,-112,-137,181,155],
  torso:[p.collar,-145,-83,316,300], jewel:[p.collar,-90,-44,189,208], far:[d.pauldron,-89,-92,224,229],
  glove:[p.fist,-99,-111,207,225], arm:[p.shoulder,-174,-96,355,438], free:[d.leftHand,-85,-140,174,243],
  wing:[d.wingPair.near.knuckle,-365,-78,615,426],legs:[[908,1172],-220,-253,480,460],
  waist:[d.buckle,-193,-58,371,446], hem:[[850,975],-483,-219,851,559],
  whole:[[0,0],172,212,1540,1170], comp:[[0,0],236,248,1210,1140],
  torsoWide:[p.collar,-319,-248,581,651],tail:[d.tail.mid,-211,-272,373,517],
  weapon:[d.blade.stone,-139,-166,288,325]
 }[zone]
 if(!anchor)throw Error(zone)
 const [c,x,y,w,h]=anchor
 return [path,Math.round(c[0]+x),Math.round(c[1]+y),w,h,key.startsWith('K')?key:folder+' '+pad(n)]
}
const poses=items.map(frame),z=+scale,row=Math.ceil(poses.length/cols)
const W=Math.round(poses[0][3]*z),H=Math.round(poses[0][4]*z)
const canvas=createCanvas((W+3)*+cols,(H+3)*row),g=canvas.getContext('2d')
g.imageSmoothingQuality='high'
g.fillStyle='#11182a';g.fillRect(0,0,canvas.width,canvas.height)
for(const [i,[path,x,y,w,h,tag]] of poses.entries()){
 const img=await loadImage(readFileSync(path))
 const X=3+(i%cols)*(W+3),Y=3+Math.floor(i/cols)*(H+3)
 g.fillStyle='#2d364c';g.fillRect(X,Y,W,H)
 if(img.width===1920)g.drawImage(img,240+x*1080/1536,y*1080/1536,w*1080/1536,h*1080/1536,X,Y,W,H)
 else g.drawImage(img,x,y,w,h,X,Y,W,H)
 g.fillStyle='#10182dcc';g.fillRect(X+2,Y+2,tag.length*8+10,20)
 g.fillStyle=tag.startsWith('v8')?'#9bf4dd':tag.startsWith('K')?'#ffdbac':'#f5f1ff';g.font='bold 14px Consolas';g.fillText(tag,X+6,Y+16)
}
if(!/^[A-Za-z0-9_-]+$/.test(name))throw Error(name)
const dir=name.startsWith('review-')?root+'/review/s04_t01_v006':base+'/study'
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'/'+name+'.png',canvas.toBuffer('image/png'),{flag:'wx'})
