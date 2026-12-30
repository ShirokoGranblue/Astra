// From project root, run node shots/idle/v001/paint/S1/v003/render.mjs proof01 0 32 55 79 95
// Omit the frame list to draw the complete loop. File names are 1-based.
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {crc32} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {createCanvas,ImageData,makeInk} from '../../../../../attack_3/v001/paint/S4/v010/../../S1/v007/ink.mjs'
import {resolveInk} from '../../../../../attack_3/v001/paint/S4/v010/resolve.mjs'
import {finish} from '../../../../../attack_3/v001/paint/S4/v010/../v003/finish.mjs'
import {dynamics} from '../../../../../attack_3/v001/paint/S4/v010/gown/seams.mjs'
import {legs} from '../../../../../attack_3/v001/paint/S4/v010/gown/legs.mjs'
import {metal} from '../../../../../attack_3/v001/paint/S4/v010/gown/metals.mjs'
import {train,distant,border,front} from '../../../../../attack_3/v001/paint/S4/v010/gown/folds.mjs'
import {idle} from '../v002/timing.mjs'
import {sash,pendants} from '../v001/filigree.mjs'
import {mantle,torso} from '../v002/body.mjs'
import {backHair,head} from './portrait.mjs'
import {wings} from '../v001/wing.mjs'
import {tail} from '../v001/tail.mjs'
import {sword} from '../v002/arm.mjs'
const [folder='proof01',...args]=process.argv.slice(2)
if(!/^(canvas|proof\d+)$/.test(folder))throw Error('Unexpected output')
const base=fileURLToPath(new URL('./',import.meta.url)),dir=base+folder
const positions=args.length?args.map(Number):Array.from({length:96},(_,i)=>i)
const sha=b=>createHash('sha256').update(b).digest('hex')
const blank=(w,h=w*.75)=>createCanvas(w,h)
const art={K13:blank(2048)}
const raw=execFileSync('ffmpeg',['-v','error','-i',base+'../../../keys/K00.png','-frames:v','1','-pix_fmt','rgba','-f','rawvideo','-'],{maxBuffer:20<<20})
art.K13.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw),2048,1536),0,0)
const stage=blank(4096),hi=blank(2048),lo=blank(1024),g=stage.getContext('2d')
g.scale(2,2)
g.imageSmoothingQuality='high'
const ink=makeInk(g),baseDraw=ink.draw,orig=g.drawImage.bind(g)
let paths=0,samples=[]
ink.draw=(d,...a)=>{if(typeof d==='string'&&d.includes('NaN'))throw Error(d);paths++;return baseDraw(d,...a)}
g.drawImage=(src,...args)=>{
 if(src!==art.K13||args.length!==8||args[2]!==args[6]||args[3]!==args[7]||args[2]>390||args[3]>172||g.globalAlpha!==1)throw Error('Unexpected cel sample')
 samples.push(args.slice(0,4))
 return orig(src,...args)
}
function garment(p){
 const s=dynamics(p)
 Object.assign(s,{buckle:[p.buckle[0]-300,p.buckle[1]-600],tilt:0,tabard:p.tabard,medals:p.medals})
 const at=s.at
 s.at=(kind,x,y,X,Y)=>kind==='leg'?at(kind,x,y,X,Y):p.fabric(kind,X,Y)
 const fabric=metal(ink)
 g.save();g.translate(300,600)
 train(fabric,s);distant(fabric,s)
 g.restore()
 const far=mantle(ink,p,art)
 g.save();g.translate(300,600)
 border(fabric,s)
 const feet=legs(fabric,s,art)
 pendants(fabric,s,feet);front(fabric,s);sash(fabric,s)
 g.restore()
 return {far,feet}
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
for(const x of ['1024','2048','records'])mkdirSync(dir+'/'+x,{recursive:true})
const put=(file,b)=>{if(!existsSync(file))writeFileSync(file,b,{flag:'wx'});else if(!readFileSync(file).equals(Buffer.from(b)))throw Error('Conflicting version '+file)}
for (const i of positions){
 if(!Number.isInteger(i)||i<0||i>96||i===96&&folder==='canvas')throw Error('Invalid exposure')
 const p=idle(i),id=String(i+1).padStart(4,'0')
 paths=0;samples=[]
 g.clearRect(0,0,2048,1536)
 g.save()
 const dragon=tail(ink,p),pair=wings(ink,p)
 backHair(ink,p,art)
 const dress=garment(p),body=torso(ink,p,art)
 head(ink,p,art)
 const blade=sword(ink,p,art)
 g.restore()
 shrink(stage,hi)
 resolveInk(stage,hi,p.head,dress.far.pauldron)
 const debris=[finish(hi)]
 shrink(hi,lo); debris.push(finish(lo))
 const record={source:i,follow:p.follow,curl:p.curl,time:i/24,paths,samples,dragon,pair,curls:p.curls,fabric:p.panels,tuft:p.tuft,head:p.head,blade,body,dress,debris}
 for(const c of [hi,lo]){
   const file=c.width+'/f'+id+'.png'
   const bytes=srgb(c.toBuffer('image/png'))
   put(dir+'/'+file,bytes)
   record[c.width]=sha(bytes)
 }
 put(dir+'/records/f'+id+'.json',JSON.stringify(record,null,1)+'\n')
 if(i%6===0||args.length)console.log(id,paths,debris,dragon.tip.map(Math.round),body.buckle)
}
