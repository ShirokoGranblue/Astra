// Run from project root. No arguments draws 96 idle + 24 entry + 7 return.
// To inspect an inbetween without writing the final cut use: node .../render.mjs proof01 i001 in001_06 a001
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {crc32} from 'node:zlib'
import {createCanvas,ImageData,makeInk,add,mix} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {upper} from '../../../attack_3/v001/paint/S1/v007/actor.mjs'
import {train,skirts,sash,legs} from '../../../attack_3/v001/paint/S1/v007/gown.mjs'
import {wings,tail} from '../../../attack_3/v001/paint/S1/v007/rear.mjs'
import {hair} from '../../../attack_3/v001/paint/S1/v007/hair.mjs'
import {finish} from '../../../attack_3/v001/paint/S3/v002/finish.mjs'
import {rigFor,phases,rise,settle} from './rig.mjs'
import {clothes} from './layers.mjs'
import {cutter} from './cutter.mjs'
import {raised} from './raised.mjs'
import {mantle} from './mantle.mjs'
import controls from './start.json' with {type:'json'}
const [folder='canvas',...jobs]=process.argv.slice(2)
if(!/^(canvas|proof\d+)$/.test(folder))throw Error('Invalid render directory')
const dir=fileURLToPath(new URL(folder==='canvas'?'canvas/':'../../../../output/idle_attack_3_v002/'+folder+'/',import.meta.url))
const sha=buf=>createHash('sha256').update(buf).digest('hex')
const blank=w=>createCanvas(w,w*.75)
const stage=blank(4096),hi=blank(2048),lo=blank(1024),g=stage.getContext('2d')
const native=blank(2048)
const raw=readFileSync(new URL('../../../attack_3/v001/paint/S1/v008/lock/0026.rgba',import.meta.url))
native.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw),2048,1536),0,0)
g.scale(2,2);g.imageSmoothingQuality='low'
const ink=makeInk(g)
ink.cel=cutter(g)
function torso(rig,p,skull,tilt){
 const body={...ink,draw:(d,...args)=>{
    // The underpainting above the collar inherits the same socket.
    g.save();g.translate(...skull)
    const path=ink.draw(d,...args)
    g.restore()
    return path
 },cel:(img,clip,pivot,shift,turn)=>{
    if(clip.startsWith('M830')){
      // Support the free end of the near lock on its own ear pivot.
      const angle=.0029*p.endLock*p.weight
      const root=[856,432],dx=root[0]-pivot[0],dy=root[1]-pivot[1]
      const c=Math.cos(turn),s=Math.sin(turn)
      ink.cel(img,clip,root,add(shift,[(c-1)*dx-s*dy,s*dx+(c-1)*dy]),turn+angle)
    }else ink.cel(img,clip,pivot,shift,turn)
 }}
 upper(body,rig,native)
}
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
const all=new Map()
for(let i=1;i<=96;i++)all.set('i'+String(i).padStart(3,'0'),['idle',i,i])
for(const phase of phases)for(let i=1;i<=rise;i++)all.set('in'+String(phase).padStart(3,'0')+'_'+String(i).padStart(2,'0'),['in',phase,i])
for(let i=1;i<=settle;i++)all.set('out_'+String(i).padStart(2,'0'),['out',1,i])
if(folder!=='canvas'){
 all.set('a001',['in',1,7])
 all.set('i097',['idle',1,97])
}
for(const id of jobs.length?jobs:all.keys()){
 const [kind,phase,i]=all.get(id)
 const {p,rig,layerTime,skull,belt,tilt}=rigFor(kind,phase,i)
 if(id==='a001'){
  Object.assign(rig,controls.a)
  p.fist=[659.5581064441785,798.8839556041628];p.swordAngle=143.4234
  skull.fill(0)
 }
 g.clearRect(0,0,2048,1536);g.save()
 clothes(ink,layerTime)
 wings(ink,rig);tail(ink,rig);hair(ink.locks,rig)
 train(ink.hem,rig);legs(ink,native);skirts(ink.hem,rig)
 const far=mantle(ink,rig,native,p)
 torso(rig,p,skull,tilt);sash(ink,rig)
 const blade=raised(ink,native,p,rig)
 g.restore()
 shrink(stage,hi);const debris=[finish(hi)]
 shrink(hi,lo);debris.push(finish(lo))
 const head=add([902,429.4],mix(rig.chin,rig.ear,.5)),buckle=add([920,647],rig.belt)
 const record={kind,phase,index:i,out:p.out,head,body:{buckle,collar:add([901,509],rig.belt)},blade,rig,layerTime,far,debris}
 for(const c of [hi,lo]){
   const bytes=srgb(c.toBuffer('image/png'))
   put(dir+c.width+'/'+id+'.png',bytes)
   record[c.width]=sha(bytes)
 }
 put(dir+'records/'+id+'.json',JSON.stringify(record,null,1)+'\n')
 if(i%12===0||jobs.length)console.log(id,debris,blade.tip,head)
}
