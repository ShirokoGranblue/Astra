// node shots/idle_attack_3/v003/paint/render.mjs [proof01 70 71 ...]
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {crc32} from 'node:zlib'
import {createCanvas,ImageData,makeInk,add,mix} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {loadArt} from '../../../attack_3/v001/paint/S3/v004/lib.mjs'
import {finish} from '../../../attack_3/v001/paint/S3/v002/finish.mjs'
import {resolveInk} from '../../../attack_3/v001/paint/S4/v010/resolve.mjs'
import {clothes,fabric} from '../../../attack_3/v001/paint/S1_S4/v012/motion.mjs'
import {clothes as rest} from '../../v002/paint/layers.mjs'
import {cutter} from '../../v002/paint/cutter.mjs'
import {sockets} from './rig.mjs'
import {portrait} from './portrait.mjs'
import {rear} from './rear.mjs'
import {weapon} from './weapon.mjs'
import {gown} from './gown.mjs'
import {cape} from './cape.mjs'
const [folder='canvas',...jobs]=process.argv.slice(2)
if(!/^(canvas|proof\d+)$/.test(folder))throw Error('Invalid render directory')
const dir=fileURLToPath(new URL(folder==='canvas'?'canvas/':'../../../../output/idle_attack_3_v003/'+folder+'/',import.meta.url))
const sha=buf=>createHash('sha256').update(buf).digest('hex')
const blank=w=>createCanvas(w,w*.75)
const stage=blank(4096),hi=blank(2048),lo=blank(1024),g=stage.getContext('2d')
const native=blank(2048)
const raw=readFileSync(new URL('../../../attack_3/v001/paint/S1/v008/lock/0026.rgba',import.meta.url))
native.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw),2048,1536),0,0)
g.scale(2,2);g.imageSmoothingQuality='low'
const ink=makeInk(g)
ink.cel=cutter(g)

const art=loadArt()
art.K13=art.A
function shrink(src,c){
 const ctx=c.getContext('2d')
 ctx.clearRect(0,0,c.width,c.height)
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low'
 ctx.drawImage(src,0,0,c.width,c.height)
}
function srgb(png){
 for(let i=8;i<png.length;i+=12+png.readUInt32BE(i))if(png.toString('ascii',i+4,i+8)==='sRGB')return png
 const it=Buffer.alloc(13);it.writeUInt32BE(1);it.write('sRGB',4);it.writeUInt32BE(crc32(it.subarray(4,9)),9)
 return Buffer.concat([png.subarray(0,33),it,png.subarray(33)])
}
for(const x of ['1024','2048','records'])mkdirSync(dir+x,{recursive:true})
const put=(file,b)=>{if(!existsSync(file))writeFileSync(file,b,{flag:'wx'});else if(!readFileSync(file).equals(Buffer.from(b)))throw Error('Conflicting version '+file)}

for(const k of jobs.length?jobs.map(Number):Array.from({length:18},(_,i)=>70+i)){
 if(!Number.isInteger(k)||k<70||k>87)throw Error('release range')
 const id=k>80?'out_0'+(k-80):'a0'+k, kind=k>80?'out':'attack'
 const {s4,p,rig,phase,skull,arm,armorTurn,frame}=sockets(k)
 g.clearRect(0,0,2048,1536);g.save()
 g.imageSmoothingQuality=k<=76?'high':'low'
 ink.outputIndex=k+18
 const cloth={...ink}
 clothes(cloth,k+8)
 ink.fabric=fabric(cloth,phase,4)
 rest(ink,0)
 const back=rear(ink,art,k,s4,phase,rig)
 let far
 const sash=gown(ink,art,k,s4,p,rig,native,()=>{far=cape(ink,art,k,s4,p,rig,native,ink.fabric)},ink.fabric)
 const body=portrait(ink,art,k,s4,p,rig,native,skull,arm,armorTurn,frame)
 sash?.()
 const blade=weapon(ink,art,k,s4,p,rig)
 g.restore()
 shrink(stage,hi)
 if(k<=76)resolveInk(stage,hi,s4.head,far.pauldron??s4.far)
 const debris=[finish(hi)]
 shrink(hi,lo);debris.push(finish(lo))
 const head=add([902,429.4],mix(rig.chin,rig.ear,.5))
 const record={kind,phase,index:k>80?k-80:k,head,body,back,blade,rig,far,debris}
 for(const c of [hi,lo]){
   const bytes=srgb(c.toBuffer('image/png'))
   put(dir+c.width+'/'+id+'.png',bytes)
   record[c.width]=sha(bytes)
 }
 put(dir+'records/'+id+'.json',JSON.stringify(record,null,1)+'\n')
 if(k%4===0||jobs.length||debris.some(Boolean))console.log(id,debris,blade.tip,head)
}
