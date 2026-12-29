// Run from Astra. node shots/attack_3/v001/paint/S4/v003/render.mjs canvas
// For proofs, replace canvas with proofNN and optionally specify frame numbers.
import {createCanvas,makeInk,loadArt,frames,base} from './lib.mjs'
import {crc32} from 'node:zlib'
import {createHash} from 'node:crypto'
import {mkdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import {finish} from './finish.mjs'
import {pose} from './pose.mjs'
import {mantle,dragon,torso} from './torso.mjs'
import {head,backHair} from './head.mjs'
import {gown} from './gown.mjs'
import {sword} from './sword.mjs'
const [name='proof01',...nums]=process.argv.slice(2)
if(!/^(canvas|proof\d+)$/.test(name))throw Error('Invalid folder')
const dir=base+'/'+name,final=name==='canvas'
const list=nums.length?nums.map(Number):Array.from({length:72},(_,i)=>i)
const art=loadArt(),scene=createCanvas(4096,3072),g=scene.getContext('2d')
const scaleCanvas=createCanvas(2048,1536),loCanvas=createCanvas(1024,768)
g.scale(2,2)
g.imageSmoothingEnabled=true
g.imageSmoothingQuality='high'
const ink=makeInk(g)
const hash=b=>createHash('sha256').update(b).digest('hex')
function put(path,b){
 if(!existsSync(path))writeFileSync(path,b,{flag:'wx'})
 else if(!readFileSync(path).equals(Buffer.from(b)))throw Error('Occupied '+path)
}
function srgb(png){
 for(let p=8;p<png.length;p+=12+png.readUInt32BE(p)){
  if(png.toString('ascii',p+4,p+8)==='sRGB')return png
 }
 const item=Buffer.alloc(13)
 item.writeUInt32BE(1);item.write('sRGB',4)
 item.writeUInt32BE(crc32(item.subarray(4,9)),9)
 return Buffer.concat([png.subarray(0,33),item,png.subarray(33)])
}
function shrink(src,c){
 const ctx=c.getContext('2d')
 ctx.clearRect(0,0,c.width,c.height)
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low'
 ctx.drawImage(src,0,0,c.width,c.height)
}
mkdirSync(dir,{recursive:true})
if(final)mkdirSync(base+'/tracks',{recursive:true})
for(const n of list){
 if(!Number.isInteger(n)||n<0||n>71)throw Error('Invalid index')
 const p=pose(n)
 g.clearRect(0,0,2048,1536)
 g.save()
 const tail=dragon(ink,p)
 backHair(ink,p,art)
 let left
 gown(ink,p,art,()=>{left=mantle(ink,p)})
 const chest=torso(ink,p)
 head(ink,p,art)
 const blade=sword(ink,p,art)
 g.restore()
 shrink(scene,scaleCanvas)
 const dust=[finish(scaleCanvas)]
 shrink(scaleCanvas,loCanvas)
 dust.push(finish(loCanvas))
 const id=String(n).padStart(4,'0')
 const record={...p,...left,...chest,tail,blade,dust}
 const endpoint=n===0?'K09':n===71?'K13':''
 if(endpoint&&final){
  // The two delivered keys are actual original drawings. Retain only their
  // observed/annotated points. Model-only roll and foreshortening do not apply.
  const seams=readFileSync(base+'/sword/seams-e.csv','utf8').trim().split(/\r?\n/).slice(1)
  const annotated={}
  for(const line of seams){
   const [neighbor,k,x,y]=line.split(',')
   if(+neighbor===(n===0?1:70))annotated[k]=[+x,+y]
  }
  record.blade={...annotated,angle:n===0?-19.73:135.14}
  for(const key of ['tail','collar','chest','buckle','leftHand','pauldron','cloak','dust'])delete record[key]
 }
 record.source=endpoint||'redraw'
 for(const [c,k] of [[scaleCanvas,'hi'],[loCanvas,'lo']]){
  const b=(endpoint&&final)?readFileSync(frames[endpoint][k]):srgb(c.toBuffer('image/png'))
  const file=(final?'astra_S4_src_'+id+'_v001_':id+'_')+c.width+'x'+c.height+'.png'
  put(dir+'/'+file,b);record[k]=hash(b)
 }
 if(final)put(base+'/tracks/'+id+'.json',JSON.stringify(record,null,2)+'\n')
 console.log(name,id,dust.join('/'))
}
