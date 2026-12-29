// Run with Node 24 from the Astra workspace. The only writable target is this S2 version.
import {createCanvas,makeInk,ImageData} from '../../S1/v007/ink.mjs'
import {pose} from '../v005/pose.mjs'
import {wings} from '../v005/wings.mjs'
import {tail} from '../v002/rear.mjs'
import {hair} from '../v002/hair.mjs'
import {train,legs,skirts,sash} from '../v002/gown.mjs'
import {mantle,upper,underlock} from './actor.mjs'
import {near} from '../v005/arm.mjs'
import {writeFileSync,readFileSync,mkdirSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {join} from 'node:path'
import {crc32} from 'node:zlib'
const dir=fileURLToPath(new URL('.',import.meta.url))
const W=2048,H=1536, base=join(dir,'../../S1')
const art=createCanvas(W,H),stage=createCanvas(W*2,H*2),resolve=createCanvas(W,H)
const g=stage.getContext('2d'),q=resolve.getContext('2d')
g.scale(2,2)
g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low'
const ink=makeInk(g)
const native=readFileSync(join(base,'v008/lock/0071.rgba'))
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(native),W,H),0,0)
function frame(p){
 g.clearRect(0,0,W,H)
 wings(ink,p);tail(ink,p);underlock(ink,p);hair(ink,p)
 train(ink,p,art);legs(ink,p,art);skirts(ink,p,art)
 mantle(ink,p,art);upper(ink,p,art);sash(ink,p,art)
 near(ink,p)
 q.clearRect(0,0,W,H);q.drawImage(stage,0,0,W,H)
}
function tagged(png){
 const t=Buffer.alloc(13);t.writeUInt32BE(1);t.write('sRGB',4);t.writeUInt32BE(crc32(t.subarray(4,9)),9)
 return Buffer.concat([png.subarray(0,33),t,png.subarray(33)])
}
function convert(bytes,args){
 const out=spawnSync('ffmpeg',['-v','error','-nostdin',...args],{input:bytes,maxBuffer:48<<20})
 if(out.status!==0)throw Error(out.stderr.toString())
 return out.stdout
}
function png(bytes,w,h){
 return tagged(convert(bytes,['-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-i','pipe:0','-frames:v','1','-pred','mixed','-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-c:v','png','-pix_fmt','rgba','-f','image2pipe','pipe:1']))
}
function reduce(bytes){
 return convert(bytes,['-f','rawvideo','-pix_fmt','rgba','-s','2048x1536','-i','pipe:0','-vf','format=gbrap16le,premultiply=inplace=1,scale=1024:768:flags=area,unpremultiply=inplace=1,format=rgba','-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'])
}
const prior=k=>join(base,'v009/canvas/astra_S1_src_0071_v001_'+1024*k+'x'+768*k+'.png')
const ref=k=>convert(null,['-i',prior(k),'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'])
const reference=[null,ref(1),ref(2)]
function clean(bytes,k){
 const width=1024*k,old=reference[k]
 // Keep the tail tip free of the foot lock at the bottom of its swing.
 for(let y=660*k;y<689*k;y++){
  for(const [a,b]of [[349,430],[467,541]]){
   for(let j=y*width+a*k;j<y*width+b*k;j++)if(old[j*4+3] || bytes[j*4+3])bytes.writeUInt32LE(old.readUInt32LE(j*4),j*4)
  }
 }
 // Remove isolated subpixel coverage left by antialiasing. Never discard solid detail.
 const size=width*768*k,mark=new Uint8Array(size),queue=new Int32Array(size)
 const seed=(285*width+460)*k
 if(!bytes[seed*4+3])throw Error('Chest is not inside silhouette')
 queue[0]=seed;mark[seed]=1
 const step=[-width-1,-width,-width+1,-1,1,width-1,width,width+1]
 for(let a=0,b=1;a<b;a++){
  const j=queue[a]
  for(let u=0;u<8;u++){
   const t=j+step[u]
   if(!mark[t]&&bytes[t*4+3]){queue[b++]=t;mark[t]=1}
  }
 }
 for(let j=0;j<size;j++)if(!mark[j]){
  if(bytes[j*4+3]>=8)throw Error('Detached contour at '+(j%width)+','+Math.floor(j/width))
  bytes.writeUInt32LE(0,j*4)
 }
 return bytes
}
const mode=process.argv[2]||'proof'
if(!/^(canvas|proof[A-Za-z0-9_]*)$/.test(mode))throw Error('version')
const folder=join(dir,mode)
mkdirSync(folder,{recursive:true})
const numbers=process.argv.slice(3).map(Number)
if(!numbers.length)numbers.push(...Array.from({length:72},(_,i)=>i))
for(const n of numbers){
 if(!Number.isInteger(n)||n<0||n>71)throw Error('frame')
 const p=pose(n),id=String(n).padStart(4,'0')
 if(mode==='canvas' && (n===0||n>=7)){
  for(const k of [1,2]){
   const name='astra_S2_src_'+id+'_v001_'+1024*k+'x'+768*k+'.png'
   const dest=join(folder,name),bytes=readFileSync(join(dir,'../v006/canvas',name))
   if(!existsSync(dest))writeFileSync(dest,bytes,{flag:'wx'})
   else if(!bytes.equals(readFileSync(dest)))throw Error(name)
  }
  continue
 }
 // The seam frame is shared with the approved S1.
 if(mode==='canvas'&&n===0){
  for(const k of [1,2]){
   const name='astra_S2_src_'+id+'_v001_'+1024*k+'x'+768*k+'.png'
   const old=readFileSync(join(dir,'../v004/canvas',name)),dest=join(folder,name)
   if(existsSync(dest)){if(!old.equals(readFileSync(dest)))throw Error('Existing output differs '+name)}
   else writeFileSync(dest,old,{flag:'wx'})
  }
  continue
 }
 frame(p)
 if(mode==='proof'){
  writeFileSync(join(folder,id+'.png'),resolve.toBuffer('image/png'))
 }else{
  const hi=clean(Buffer.from(q.getImageData(0,0,W,H).data.buffer),2)
  const lo=clean(reduce(hi),1)
  for(const k of [1,2]){
   const file=join(folder,'astra_S2_src_'+id+'_v001_'+1024*k+'x'+768*k+'.png')
   const data=n===0?readFileSync(prior(k)):png(k===1?lo:hi,1024*k,768*k)
   if(!existsSync(file))writeFileSync(file,data,{flag:'wx'})
   else if(!readFileSync(file).equals(data))throw Error('Existing output differs '+file)
  }
 }
 console.log(id)
}
if(numbers.length===72&&!existsSync(join(mode==='canvas'?dir:folder,'poses.json'))){
 writeFileSync(join(mode==='canvas'?dir:folder,'poses.json'),JSON.stringify(numbers.map(pose),null,1),{flag:'wx'})
}
