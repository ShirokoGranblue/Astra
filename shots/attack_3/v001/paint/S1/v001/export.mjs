// Static S1 cleanup. Run with node from the Astra project root.
// The full size cel, not the compressed video, supplies the untouched areas.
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

// Second matte pass, still the same v001 painting. Retain one connected silhouette.
// Input files from register.mjs remain available for an exact pixel comparison.
const root='shots/attack_3/v001/paint/S1/v001/canvas/'
for(const file of [35,37,39]){
 for(const s of [2,1]){
  const w=s*1024,h=s*768,name='astra_S1_src_00'+file+'_v001_'+w+'x'+h+'.png'
  const b=decode(root+name), seen=new Uint8Array(w*h), todo=new Int32Array(w*h)
  function keep(p,end){
   if(seen[p]||!b[4*p+3])return end
   seen[p]=1;todo[end++]=p
   return end
  }
  let end=keep(w*s*315+s*452,0)
  for(let i=0;i<end;i++){
   const p=todo[i]
   for(let r=-1;r<=1;r++)for(let c=-1;c<=1;c++)end=keep(p+r*w+c,end)
  }
  if(end<102000*s*s||end>150000*s*s)throw Error('Unexpected silhouette')
  for(let p=0;p<seen.length;p++)if(!seen[p]){
   if(b[4*p+3]>5)throw Error('Inspect detached pixels')
   b.writeUInt32LE(0,4*p)
  }
  // Restore the skirt edge where A's original blue drop just touched it.
  // Use the adjacent ivory trim's colour, retaining the antialias coverage.
  for(let y=412*s;y<420*s;y++)for(let x=378*s;x<388*s;x++){
   const i=4*(w*y+x)
   if(b[i+3]&&b[i+2]-b[i]>22&&b[i+1]-b[i]>-6){
    const l=.30*b[i]+.59*b[i+1]+.11*b[i+2]
    b[i]=Math.min(255,l+4);b[i+1]=Math.max(0,l-5);b[i+2]=Math.min(255,l+14)
   }
  }
  put(root+'v002/'+name,png(b,s))
 }
}
