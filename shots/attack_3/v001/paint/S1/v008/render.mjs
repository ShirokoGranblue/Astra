// Run from Astra. node shots/attack_3/v001/paint/S1/v008/render.mjs [first] [last]
// Optional proof folder as argument 4. Originals are never overwritten.
import {createCanvas,ImageData,makeInk,scale} from '../v007/ink.mjs'
import {wings,tail} from '../v007/rear.mjs'
import {hair} from '../v007/hair.mjs'
import {train,skirts,sash,legs} from '../v007/gown.mjs'
import {mantle,upper,shoulder} from '../v007/actor.mjs'
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {crc32} from 'node:zlib'
import {createHash} from 'node:crypto'
import {dirname} from 'node:path'


const ff=(args,input)=>{
 const p=spawnSync('ffmpeg',['-v','error','-nostdin',...args],{input,maxBuffer:48<<20})
 if(p.error||p.status)throw p.error||Error(p.stderr.toString())
 return p.stdout
}
const hash=b=>createHash('sha256').update(b).digest('hex')


function put(f,b){
 mkdirSync(dirname(f),{recursive:true})
 if(!existsSync(f))writeFileSync(f,b,{flag:'wx'})
 else if(!readFileSync(f).equals(b))throw Error('Version already exists '+f)
 console.log(f,hash(b))
}
function srgb(png){
 for(let p=8;p<png.length;p+=12+png.readUInt32BE(p)){
  const type=png.toString('ascii',p+4,p+8)
  if(type==='sRGB'){png[p+8]=0;png.writeUInt32BE(crc32(png.subarray(p+4,p+9)),p+9);return png}
  if(type==='IDAT')break
 }
 const t=Buffer.alloc(13);t.writeUInt32BE(1);t.write('sRGB',4);t.writeUInt32BE(crc32(t.subarray(4,9)),9)
 return Buffer.concat([png.subarray(0,33),t,png.subarray(33)])
}
const area='format=gbrap16le,premultiply=inplace=1,scale=WIDTH:HEIGHT:flags=area,unpremultiply=inplace=1,format=rgba'
const resize=(w,h)=>area.replace('WIDTH',w).replace('HEIGHT',h)
function decode(file,filter='null'){
 return ff(['-i',file,'-vf',filter,'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'])
}
function png(b,s){
 return srgb(ff(['-f','rawvideo','-pixel_format','rgba','-video_size',1024*s+'x'+768*s,'-i','pipe:0',
 '-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed','-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],b))
}
function matte(b,w,h){
 const core=new Uint8Array(w*h)
 for(let p=0;p<core.length;p++)if(b[4*p+3]>14)core[p]=1
 for(let p=0;p<w*h;p++){
  const i=4*p
  if(!b[i+3]){b.writeUInt32LE(0,i);continue}
  if(core[p])continue
  let near=false
  for(let q=-1;q<=1;q++)for(let r=-1;r<=1;r++)if(core[p+q*w+r])near=true
  if(!near)b.writeUInt32LE(0,i)
 }
}
function game(hi){
 const lo=ff(['-f','rawvideo','-pixel_format','rgba','-video_size','2048x1536','-i','pipe:0',
 '-vf',resize(1024,768),'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'],hi)
 matte(lo,1024,768)
 return lo
}

const W=2048,H=1536,N=W*H
const base='shots/attack_3/v001/paint/S1/v008'
const old=base.slice(0,-1)+'6'
const selected=base.slice(0,-1)+'7'
const reviews='docs/review/trial/s1/'
const digestMap=version=>new Map(readFileSync(reviews+version+'/checks.csv','utf8').trim().split(/\r?\n/).slice(1).map(line=>{
 const [n,size,...values]=line.split(',')
 return [n+'/'+size,values.at(-2)]
}))
const accepted=digestMap('v010'), source=digestMap('v009')
let tracks
const first=+(process.argv[2]??0),last=+(process.argv[3]??71),proof=process.argv[4]
if(first<0||last>71||first>last||!Number.isInteger(first)||!Number.isInteger(last))throw Error('range 0..71')
if(proof&&!/^t[0-9]+$/.test(proof))throw Error('Invalid proof directory')
const folder=proof?'output/s1-body-v002/'+proof:base+'/canvas'
const filename=(id,s)=>'astra_S1_src_'+id+'_v001_'+(1024*s)+'x'+(768*s)+'.png'
const native=createCanvas(W,H)
const scene=createCanvas(W*2,H*2)
const g=scene.getContext('2d')
g.scale(2,2)
g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low'
const ink=makeInk(g)
const resolve=()=>{
 const stage=createCanvas(W,H),ctx=stage.getContext('2d')
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low'
 ctx.drawImage(scene,0,0,W,H)
 return Buffer.from(ctx.getImageData(0,0,W,H).data.buffer)
}
// 'src' is the v006 flattened cel. 'under' and 'mask' are the body
// and actual coverage of its old foreground, from replaying the ink channels.
function composite(img,src,under,mask){
 for(let j=0;j<N;j++){
  if(!mask[j])continue
  const i=4*j
  if(mask[j]===255 || (mask[j]>=248&&under[i+3]===255&&img[i+3]===255)){
   img.writeUInt32LE(src.readUInt32LE(i),i)
   continue
  }
  const remain=1-mask[j]/255
  const a=src[i+3],b=under[i+3],c=img[i+3]
  const out=Math.min(255,Math.max(0,a+remain*(c-b)))
  if(out<.5){img.writeUInt32LE(0,i);continue}
  for(let k=0;k<3;k++){
   const val=(a*src[i+k]+remain*(c*img[i+k]-b*under[i+k]))/out
   img[i+k]=Math.min(255,Math.max(0,Math.round(val)))
  }
  img[i+3]=Math.round(out)
 }
}
// Re-expose the original boot edges on the empty part of the fixed floor.
function feet(img,src,q) {
 for(let y=1254/q;y<1380/q;y++){
  // Isolate the toe on each scanline. A wide rectangular hold would
  // cut off the returning tip of the tail, especially on 0046–0048.
  const origin=y*W/q
  let end=(y<1308/q?1040:1076)/q
  while(end>998/q&&!src[4*(origin+end-1)+3])end--
  const a=(origin+706/q)*4,b=(origin+end+1)*4
  src.copy(img,a,a,b)
 }
}
// The sleeve and pommel overlap in x at high poses, but are separated
// in the clipped shoulder window. Trace only the sleeve back from the arm.
function sleeveTop(mask){
 const area=new Uint8Array(N)
 const queue=[]
 const seed=(x,y)=>{
  const i=y*W+x
  if(x<718||x>=852||y<540||y>620||area[i]||!mask[i])return
  area[i]=1
  queue.push(i)
 }
 for(let x=775;x<852;x++)seed(x,620)
 if(!queue.length)throw Error('Missing sleeve in shoulder window')
 for(let j=0;j<queue.length;j++){
  const x=queue[j]%W,y=(queue[j]-x)/W
  for(let r=y-1;r<=y+1;r++)for(let q=x-1;q<=x+1;q++)seed(q,r)
 }
 return area
}
function draw(n){
 const id=String(n).padStart(4,'0')
 // Signed-off drawings are never re-rendered, even in a short proof.
 const keep=n>=30&&n<=45
 for(const k of [2,1]){
  const name=filename(id,k)
  const bytes=readFileSync((keep?selected:old)+'/canvas/'+name)
  const size=(1024*k)+'x'+(768*k)
  if(hash(bytes)!==(keep?accepted:source).get(id+'/'+size))throw Error('Input mismatch: '+name)
  if(keep)put(folder+'/'+name,bytes)
 }
 if(keep)return
 tracks??=JSON.parse(readFileSync(base+'/motion/tracks.json','utf8'))
 if(!tracks[id]||Object.keys(tracks[id]).length!==59)throw Error('Missing landmarks: '+id)
 const src=decode(old+'/canvas/'+filename(id,2))
 const mask=readFileSync(base+'/lock/'+id+'.a8')
 const under=readFileSync(base+'/lock/'+id+'.rgba')
 if(under.length!==N*4||mask.length!==N)throw Error('Missing lock data')
 const p=Object.fromEntries(Object.entries(tracks[id]).map(([name,d])=>[name,scale(d,64/45)]))
 native.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(under),W,H),0,0)
 g.clearRect(0,0,W,H)
 wings(ink,p)
 tail(ink,p)
 hair(ink,p)
 train(ink,p)
 legs(ink,native)
 skirts(ink,p)
 mantle(ink,p,native)
 upper(ink,p,native)
 sash(ink,p)
 const img=resolve()
 composite(img,src,under,mask)
 g.clearRect(0,0,W,H)
 shoulder(ink,p)
 const close=resolve()
 const sleeve=sleeveTop(mask)
 for(let y=480;y<632;y++)for(let x=717;x<890;x++){
  const i=4*(y*W+x),u=close[i+3],v=img[i+3]*(1-u/255)
  if(!u||(mask[i/4]&&!sleeve[i/4]))continue
  for(let k=0;k<3;k++)img[i+k]=Math.round((u*close[i+k]+v*img[i+k])/(u+v))
  img[i+3]=Math.round(u+v)
 }
 feet(img,src,1)
 matte(img,W,H)
 put(folder+'/'+filename(id,2),png(img,2))
 const lo=game(img)
 feet(lo,decode(old+'/canvas/'+filename(id,1)),2)
 put(folder+'/'+filename(id,1),png(lo,1))
}
for(let i=first;i<=last;i++) draw(i)
