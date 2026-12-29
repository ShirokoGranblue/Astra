// Run from Astra. node shots/attack_3/v001/paint/S4/v005/render.mjs canvas
// For proofs, replace canvas with proofNN and optionally specify frame numbers.
import {createCanvas,makeInk,loadArt,frames,base} from './lib.mjs'
import {crc32} from 'node:zlib'
import {createHash} from 'node:crypto'
import {mkdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import {finish} from '../v003/finish.mjs'
import {settle} from './settle.mjs'
import {pose} from './pose.mjs'
import {mantle,dragon,torso} from './torso.mjs'
import {head,backHair} from './head.mjs'
import {gown} from './gown.mjs'
import {wings} from './wings.mjs'
import {sword} from './sword.mjs'
const [name='proof01',...nums]=process.argv.slice(2)
if(!/^(canvas|drawing|proof\d+)$/.test(name))throw Error('Invalid folder')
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
 const wingPair=wings(ink,p)
 backHair(ink,p,art)
 let left
 gown(ink,p,art,()=>{left=mantle(ink,p,art)})
 const chest=torso(ink,p,art)
 head(ink,p,art)
 const blade=sword(ink,p,art)
 g.restore()
 shrink(scene,scaleCanvas)
 if(name!=='drawing')settle(scaleCanvas,art,n,blade)
 const dust=[finish(scaleCanvas)]
 shrink(scaleCanvas,loCanvas)
 dust.push(finish(loCanvas))
 const id=String(n).padStart(4,'0')
 const record={...p,n,phase:p.n,...left,...chest,wingPair,tail,blade,dust}
 const endpoint=n===71?'K13':''
 if(endpoint&&final){
  // K13 is the unmodified idle master. Only retain its
  // observed/annotated points. Model-only roll and foreshortening do not apply.
  const seams=readFileSync(base+'/../v003/sword/seams-e.csv','utf8').trim().split(/\r?\n/).slice(1)
  const annotated={}
  for(const line of seams){
   const [neighbor,k,x,y]=line.split(',')
   if(+neighbor===70)annotated[k]=[+x,+y]
  }
  record.blade={...annotated,angle:135.14}
  for(const key of ['tail','collar','chest','buckle','leftHand','pauldron','cloak','dust','wingPair'])delete record[key]
 }
 record.source=endpoint||(n<53?'redraw':'redraw+idle_register')
 for(const [c,k] of [[scaleCanvas,'hi'],[loCanvas,'lo']]){
  const b=(endpoint&&final)?readFileSync(frames[endpoint][k]):srgb(c.toBuffer('image/png'))
  const file=(final?'astra_S4_src_'+id+'_v003_':id+'_')+c.width+'x'+c.height+'.png'
  put(dir+'/'+file,b);record[k]=hash(b)
 }
 if(final)put(base+'/tracks/'+id+'.json',JSON.stringify(record,null,2)+'\n')
 console.log(name,id,dust.join('/'))
}
