// From project root: node shots/attack_3/v001/paint/S3/v001/render.mjs canvas
import {createCanvas,makeInk,loadArt,frames,base} from './lib.mjs'
import {crc32} from 'node:zlib'
import {mkdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import {pose} from './pose.mjs'
import {dragon} from './tail.mjs'
import {mantle,torso} from './torso.mjs'
import {head,backHair} from './head.mjs'
import {gown} from './gown.mjs'
import {sword} from './sword.mjs'
import {finish} from './finish.mjs'
const [name='proof01',...nums]=process.argv.slice(2)
if(!/^(canvas|entry|proof\d+)$/.test(name))throw Error('Invalid folder')
const variant=name==='entry'||name==='proof05',final=name==='canvas'||name==='entry'
const folder=base+(name==='entry'?'/entry':''),dir=folder+'/'+(final?'canvas':name)
const list=nums.length?nums.map(Number):Array.from({length:variant?11:72},(_,i)=>i)
const art=loadArt(),scene=createCanvas(4096,3072),g=scene.getContext('2d')
const hi=createCanvas(2048,1536),lo=createCanvas(1024,768)
g.scale(2,2)
g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'
const ink=makeInk(g)
function put(path,b){
 if(!existsSync(path))writeFileSync(path,b,{flag:'wx'})
 else if(!readFileSync(path).equals(Buffer.from(b)))throw Error('Occupied '+path)
}
function srgb(png){
 for(let p=8;p<png.length;p+=12+png.readUInt32BE(p))if(png.toString('ascii',p+4,p+8)==='sRGB')return png
 const item=Buffer.alloc(13);item.writeUInt32BE(1);item.write('sRGB',4);item.writeUInt32BE(crc32(item.subarray(4,9)),9)
 return Buffer.concat([png.subarray(0,33),item,png.subarray(33)])
}
function shrink(src,c){
 const ctx=c.getContext('2d')
 ctx.clearRect(0,0,c.width,c.height)
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low'
 ctx.drawImage(src,0,0,c.width,c.height)
}
mkdirSync(dir,{recursive:true})
if(final)mkdirSync(folder+'/tracks',{recursive:true})

for(const n of list){
 if(!Number.isInteger(n)||n<0||n>71)throw Error('Invalid index')
 const p=pose(n)
 if(variant)p.incoming4=true
 g.clearRect(0,0,2048,1536);g.save()
 const tail=dragon(ink,p)
 backHair(ink,p,art)
 let cape
 const skirt=gown(ink,p,art,()=>{cape=mantle(ink,p,art)})
 const body=torso(ink,p)
 const face=head(ink,p,art)
 const blade=sword(ink,p,art)
 g.restore()
 shrink(scene,hi)
 const id=String(n).padStart(4,'0')
 const dust=[finish(hi)]
 shrink(hi,lo)
 dust.push(finish(lo))
 const record={...p,...body,...cape,...face,...skirt,tail,blade,dust}
 const seam=n===0&&final
 if(seam){
  const last=JSON.parse(readFileSync(base+'/../../S2/v003/poses.json')).at(-1)
  record.origin=variant?'S2 v004 0071':'S2 v003 0071'
  record.blade.wrist=[last.wx,last.wy]
  record.blade.crystal=last.crystal
  record.layoutNote='S3 design guides only. Actual raster and grip anchors inherited from S2 0071.'
 }
 for(const [c,k] of [[hi,'hi'],[lo,'lo']]){
  const b=seam?readFileSync(variant?frames.S2[k].replace('/v003/','/v004/'):frames.S2[k]):srgb(c.toBuffer('image/png'))
  const file=(final?'astra_S3_src_'+id+'_v001_':id+'_')+c.width+'x'+c.height+'.png'
  put(dir+'/'+file,b)
 }
 put((final?folder+'/tracks':dir)+'/'+id+'.json',JSON.stringify(record,null,2)+'\n')
 console.log(id,dust.join('/'))
}
