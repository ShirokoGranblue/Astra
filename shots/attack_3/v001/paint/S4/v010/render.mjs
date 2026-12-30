// Run from Astra. node shots/attack_3/v001/paint/S4/v010/render.mjs canvas
// For proofs, replace canvas with proofNN and optionally specify frame numbers.
import {createCanvas,makeInk,loadArt,base} from './lib.mjs'
import {crc32} from 'node:zlib'
import {createHash} from 'node:crypto'
import {mkdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import {finish} from '../v003/finish.mjs'
import {resolveInk} from './resolve.mjs'
import {pose} from './pose.mjs'
import {mantle,dragon,torso} from './torso.mjs'
import {head,backHair} from './head.mjs'
import {gown} from './gown.mjs'
import {wings} from './wings.mjs'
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
// Audit actual reference samples during drawing. A whole figure or
// time-dependent opacity on a reference piece is never part of this take.
const source=g.drawImage.bind(g)
const audit={parts:[],paths:0}
g.drawImage=(image,...q)=>{
 if(image!==art.K13||q.length!==8||q[2]!==q[6]||q[3]!==q[7]||q[2]>390||q[3]>172||g.globalAlpha!==1)
   throw Error('Unexpected image layer or alpha')
 audit.parts.push([q[0],q[1],q[2],q[3],g.globalAlpha])
 return source(image,...q)
}
const ink=makeInk(g)
const path=ink.draw
ink.draw=(...args)=>{audit.paths++;return path(...args)}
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
 audit.paths=0;audit.parts=[]
 const p=pose(n)
 g.clearRect(0,0,2048,1536)
 g.save()
 const tail=dragon(ink,p)
 const wingPair=wings(ink,p)
 backHair(ink,p,art)
 let left
 const legs=gown(ink,p,art,()=>{left=mantle(ink,p,art)})
 const chest=torso(ink,p,art)
 head(ink,p,art)
 const blade=sword(ink,p,art)
 g.restore()
 shrink(scene,scaleCanvas)
 resolveInk(scene,scaleCanvas,p.head,left.pauldron)
 const dust=[finish(scaleCanvas)]
 shrink(scaleCanvas,loCanvas)
 dust.push(finish(loCanvas))
 const id=String(n).padStart(4,'0')
 const record={...p,n,phase:p.n,...left,...chest,legs,wingPair,tail,blade,dust,audit}
 // The last frame is drawn with exactly the same layers as the first.
 record.source='drawn'
 for(const [c,k] of [[scaleCanvas,'hi'],[loCanvas,'lo']]){
  const b=srgb(c.toBuffer('image/png'))
  const file=(final?'astra_S4_src_'+id+'_v008_':id+'_')+c.width+'x'+c.height+'.png'
  put(dir+'/'+file,b);record[k]=hash(b)
 }
 if(final)put(base+'/tracks/'+id+'.json',JSON.stringify(record,null,2)+'\n')
 console.log(name,id,dust.join('/'))
}
