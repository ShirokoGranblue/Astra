// Static registration only. Run at the Astra root with Node and FFmpeg.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { crc32 } from 'node:zlib';
import { createHash } from 'node:crypto';

const digest = b => createHash('sha256').update(b).digest('hex');
function srgb(buf) {
  for (let p=8;p<buf.length;p+=buf.readUInt32BE(p)+12) {
    const tag = buf.toString('ascii',p+4,p+8);
    if (tag==='sRGB') {
      // Match the rendering intent of the original canvases, without changing image samples.
      buf[p+8]=0;
      buf.writeUInt32BE(crc32(buf.subarray(p+4,p+9)),p+9);
      return buf;
    }
    if (tag==='IDAT') break;
  }
  const chunk=Buffer.alloc(13);
  chunk.writeUInt32BE(1);
  chunk.write('sRGB',4);
  chunk.writeUInt32BE(crc32(chunk.subarray(4,9)),9);
  return Buffer.concat([buf.subarray(0,33),chunk,buf.subarray(33)]);
}

const patch='shots/attack_3/v001/keys/candidates/K07/v012/astra_attack_3_K07_v012_imagegen.png';
const plates=[
 ['shots/attack_3/v001/keys/candidates/K07/v011/canvas/v001/astra_attack_3_K07_v011_1024x768.png','301ebfcdc8ca38b2eb1a7ff3b8015a8ef8d65abe09d2ba14cc03f11065b1120f'],
 ['shots/attack_3/v001/keys/candidates/K07/v011/canvas/v001/astra_attack_3_K07_v011_2048x1536.png','5da3708cb4065224079de21032e79b2c7647233396d3b6089222d70cd465b53e']
];
for(const [path, hash] of [...plates,[patch,'59b9d13bb4ea08864549912ccf9fc9d5ebe380801761ed3c5c034073da695a42']]){
 if(digest(readFileSync(path))!==hash)throw Error('Source changed: '+path);
}
const prefix='shots/attack_3/v001/keys/candidates/K07/v012/canvas/v001/astra_attack_3_K07_v012_';
function ff(args,input){
 const proc=spawnSync('ffmpeg',['-v','error','-nostdin',...args],{input,maxBuffer:32<<20});
 if(proc.error||proc.status)throw proc.error||Error(proc.stderr.toString());
 return proc.stdout;
}
function read(path,filter='null'){
 return ff(['-i',path,'-vf',filter,'-frames:v','1','-f','rawvideo','-pix_fmt','rgba','pipe:1']);
}
const clip=v=>Math.max(0,Math.min(1,v));
const smooth=v=>clip(v)**2*(3-2*clip(v));
// Mask the glove only, inside the K07 wrist crop. Coordinates are in 1024 canvas pixels.
const bounds=[[343,552,560],[346,547,564],[348,544,565.5],[351,541,568],[353,539,569.6],[356,537,571],[359,536,571],[362,539,570],[364,544,568],[366,547,565],[370,550,559],[371,551,554]];
function register(s,source){
 const w=1024*s,h=768*s, base=read(source);
 const rate=8, size=96*rate, glove=read(patch,'scale='+size+':'+(72*rate)+':flags=area');
 const dx=0.5,dy=-0.25;
 if(base.length!==4*w*h||glove.length!==size*72*rate*4)throw Error('Geometry mismatch');
 const n=rate/s;
 for(let j=343*s;j<371*s;j++)for(let i=535*s;i<571*s;i++){
  const dest=(j*w+i)*4;
  // Protect the cuff, gold threads and pale background where the glove overlaps the hilt.
  const [red,green,blue]=base.subarray(dest,dest+3);
  if((red-blue>17 && green-blue>11 && red-green<2*(green-blue)) || blue>red+29 || (blue>147 && blue>red))continue;
  const sums=[0,0,0];
  for(let v=0;v<n;v++)for(let u=0;u<n;u++){
   const x=(i*n+u+.5)/rate,y=(j*n+v+.5)/rate;
   const idx=bounds.findIndex(row=>row[0]>y);
   const [y1,l1,r1]=bounds[idx-1], [y2,l2,r2]=bounds[idx];
   const t=(y-y1)/(y2-y1);
   const feather=smooth(Math.min(x-l1-(l2-l1)*t,r1+(r2-r1)*t-x,y-343,371-y)/2);
   if(!feather)continue;
   const k=4*((j*n+v-(320+dy)*rate)*size+i*n+u-(505+dx)*rate);
   const r=glove[k],g=glove[k+1],b=glove[k+2];
   // Matte graphite and shaded knuckles only. Keep the previous finger pads and the wing underneath.
   const a=feather*smooth((145-r)/38)*smooth((148-b)/31)*smooth((47-(b-g))/14)*glove[k+3]/255;
   const color=[r+2,g+3,b-1];
   for(let c=0;c<3;c++)sums[c]+=a*(color[c]-base[dest+c]);
  }
  for(let c=0;c<3;c++)base[dest+c]=Math.round(base[dest+c]+sums[c]/(n*n));
 }
 return srgb(ff(['-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,'-i','pipe:0','-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed','-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],base));
}
for(const [i,[file]] of plates.entries()){
 const s=i+1,out=prefix+1024*s+'x'+768*s+'.png';
 const png=register(s,file);
 mkdirSync(dirname(out),{recursive:true});
 if(!existsSync(out))writeFileSync(out,png,{flag:'wx'});
 else if(!readFileSync(out).equals(png))throw Error('Use a new version: '+out);
 console.log(out,digest(png));
}
