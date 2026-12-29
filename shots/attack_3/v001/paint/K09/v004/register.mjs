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
      // Match the rendering intent of the two approved canvases, without changing image samples.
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

const images={
  "roll": ["shots/attack_3/v001/keys/candidates/K09/v007/astra_attack_3_K09_v007_imagegen.png","fb65b41c96cb341ae9953730affe3f84b9d5e7a3a3a517c56c7688bfa20d47ea"],
  "pose": [
    "shots/attack_3/v001/keys/candidates/K09/v001/astra_attack_3_K09_v001_imagegen.png",
    "ad5b897d7c7be821eea1534b083220de5644accd673d1ae00eb59281635cc172"
  ],
  "grip": [
    "shots/attack_3/v001/keys/candidates/K07/v011/astra_attack_3_K07_v011_imagegen.png",
    "847ed9bb1331ecb23f17559abe11b033b839e0d77d1b12ee2e97cb2469734e73"
  ],
  "drop": [
    "shots/attack_3/v001/keys/candidates/K09/v006/astra_attack_3_K09_v006_imagegen.png",
    "7d1b5e871c2121faaf0a0ffb19fcf6046a59f49867059b75c4e17acacf0bac34"
  ],
  "K071": [
    "shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_1024x768.png",
    "e971796f4c0d1550671029e8cb5c08e4c2031482992fff6255935ce22109f085"
  ],
  "K072": [
    "shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_2048x1536.png",
    "63c5f396b7e0f627bc20cf8ade891be52585e75519dd12975b9d0f0dd5eaf1b2"
  ],
  "K091": [
    "shots/attack_3/v001/keys/candidates/K09/v005/canvas/v002/astra_attack_3_K09_v005_1024x768.png",
    "81bae81b706d3c3ce0ed194d4cc99eb9ac95e5894bc78b887cadc696531adfd8"
  ],
  "K092": [
    "shots/attack_3/v001/keys/candidates/K09/v005/canvas/v002/astra_attack_3_K09_v005_2048x1536.png",
    "f4942d56733521ea9f216b39c3eacee22ffcdb8c379b5c444b7608891d561e6d"
  ]
};
for(const [path,sha] of Object.values(images))if(digest(readFileSync(path))!==sha)throw Error('Unexpected source '+path);
function save(path, data){
 mkdirSync(dirname(path),{recursive:true});
 if(!existsSync(path))writeFileSync(path,data,{flag:'wx'});
 else if(!readFileSync(path).equals(data))throw Error('Use another version: '+path);
 console.log(path,digest(data));
}

// Placement masks in the common 1024 canvas. Rows specify y, left and right edges.
const glove=[[342,560,567],[344,561,570],[347,561,572],[351,564,575],[353,566,575],[355,569,574],[357,570,573]];
const grip=[[417,557,642],[429,554,642],[449,546,642],[458,533,624],[468,515,613],[475,511,596],[482,510,561],[493,513,541],[516,513,538],[532,516,537]];
const blade=[[304,800,876],[383,664,876],[405,614,780],[420,590,741],[438,587,727],[443,588,710],[449,589,695],[454,595,690],[462,598,687],[475,606,663]];
function mask(s,rows,ramp) {
 const w=1024*s,h=768*s,buf=Buffer.alloc(w*h);
 let r=1;
 for(let j=s*rows[0][0];j<s*rows.at(-1)[0];j++){
  const y=(j+.5)/s;
  while(y>rows[r][0])r++;
  const [y1,a,b]=rows[r-1],[y2,c,d]=rows[r],t=(y-y1)/(y2-y1);
  const start=a+t*(c-a),end=b+t*(d-b);
  for(let i=Math.floor(start*s);i<end*s;i++){
   const x=(i+.5)/s, feather=typeof ramp==='number'?ramp:ramp(x,y);
   const s0=Math.max(0,Math.min(1,(x-start)/feather,(end-x)/feather,(y-rows[0][0])/feather,(rows.at(-1)[0]-y)/feather));
   buf[j*w+i]=Math.round(255*s0*s0*(3-2*s0));
  }
 }
 return Buffer.concat([buf,buf,buf,buf]);
}
function frame(s,id){
 const w=s*1024,h=s*768;
 let stage=null, tips;
 function place(key,x,y,width,height,rows,ramp,rotate=0){
  const args=['-nostdin','-v','error','-i',images[key][0]];
  let first='format=gbrap';
  if(width){
   // Match the K07 glove's sampled midtone while preserving cuff whites and skin highlights.
   const tone=key==='grip'?"format=rgba,lutrgb=r='clip(val-10*max(0,1-abs(val-103)/103),0,255)':g='clip(val-9*max(0,1-abs(val-95)/95),0,255)':b='clip(val-11*max(0,1-abs(val-118)/110),0,255)',":(key==='drop'||key==='roll')?"format=rgba,lutrgb=r='clip(val-13*max(0,1-abs(val-105)/105),0,255)':g='clip(val-11*max(0,1-abs(val-96)/105),0,255)':b='clip(val-9*max(0,1-abs(val-115)/104),0,255)',":"";
   first=tone+'format=gbrap16le,premultiply=inplace=1,';
   if(key==='pose')first+='pad=1472:1104:8:8:color=black@0,';
   if(rotate)first+='rotate='+rotate+'*PI/180:c=black@0,';
   first+='scale='+width*s+':'+height*s+':flags=area,unpremultiply=inplace=1,format=gbrap,pad='+w+':'+h+':'+s*x+':'+s*y+':color=black@0';
  }
  let filters='[0:v]'+first, input;
  if(rows){
   args.push('-f','rawvideo','-pixel_format','gbrap','-video_size',w+'x'+h,'-i','pipe:0');
   const pm=key==='pose'?',premultiply=inplace=1':'';
   filters+=pm+'[im];[1:v]split=2[top][base];[top]trim=start_frame=1:end_frame=2,setpts=PTS-STARTPTS[m];[base]trim=end_frame=1,setpts=PTS-STARTPTS'+pm+'[bg];[bg][im][m]maskedmerge=planes=15'+(pm?',unpremultiply=inplace=1':'');
   input=Buffer.concat([stage,mask(s,rows,ramp)]);
  }
  const f=spawnSync('ffmpeg',[...args,'-filter_complex',filters+',format=gbrap[out]','-map','[out]','-frames:v','1','-pix_fmt','gbrap','-f','rawvideo','pipe:1'],{input,maxBuffer:64<<20});
  if(f.error||f.status||f.stdout.length!==4*w*h)throw f.error||Error('Plate '+key+' '+f.stderr);
  // The generated detail may have holes where the original wing is opaque.
  // Composite the glove over that wing and keep the original opacity.
  if(key==='grip'){
   const pixels=w*h;
   for(let i=0;i<pixels;i++){
    const a=f.stdout[3*pixels+i];
    if(a<247 && stage[3*pixels+i]>=250){
     const mix=Math.max(0,(a-96)/151);
     for(let j=i;j<3*pixels;j+=pixels)f.stdout[j]=Math.round(mix*f.stdout[j]+(1-mix)*stage[j]);
    }
    f.stdout[3*pixels+i]=stage[3*pixels+i];
   }
  }
  if(key==='pose'){
   // Resolve the two partly overlapping edge pixels at the blade root.
   // Preserve each edge's coverage and RGB instead of leaving a second faint contour.
   const a=3*w*h;
   for(let i=592*s;i<621*s;i++){
    const mid=Math.round((446-.36*(i/s-600))*s);
    for(const sign of [-1,1]){
     let coverage=0, edge=mid;
     for(let j=mid;j!==mid+sign*10*s;j+=sign){
      const v=f.stdout[a+j*w+i];
      if(v>=253){edge=j;coverage=0;}
      else coverage+=v;
     }
     for(let j=edge+sign;j!==mid+sign*10*s;j+=sign){
      const strength=Math.max(0,Math.min(255,coverage)), k=a+j*w+i;
      if(f.stdout[k])f.stdout[k]=Math.round(.78*strength+.22*f.stdout[k]);
      coverage-=strength;
     }
    }
   }
   const n=w*h,alpha=input.subarray(4*n,5*n);
   for(let i=0;i<n;i++)if(!alpha[i])for(let j=i;j<4*n;j+=n)f.stdout[j]=stage[j];
  }
  if(key==='drop' && rotate){tips=f.stdout;return}
  // Keep the narrow exposed fingers visible at game size, behind the rolled glove.
  if(key==='roll'){
   const n=w*h;
   for(let y=465*s;y<481*s;y++)for(let x=548*s;x<571*s;x++){
    const i=y*w+x;
    if(tips[i+2*n]-tips[i+n]<16 || tips[i+3*n]<8 || y/s<473-(x/s-551)*.46)continue;
    const a=f.stdout[i+3*n]/255, b=tips[i+3*n]/255*(1-a);
    for(let j=i;j<3*n;j+=n)f.stdout[j]=Math.round((a*f.stdout[j]+b*tips[j])/(a+b));
    f.stdout[i+3*n]=Math.round((a+b)*255);
   }
  }
  stage=f.stdout;
 }

 place((id==='base'?'K09':id)+s,0,0,0,0);
 if(id==='K07'){
  // Fill the narrow gap between the generated glove and the first gold thread.
  place('grip',487,313,127,103,[[343,562,566],[345,561.8,566],[346,563,565]],0.65);
  place('grip',487,315,127,103,glove,1.15);
 }else{
  // Register only the new hilt, fist and swinging pendant, then the original straight blade.
  place('drop',456,399,188,141,grip,(x,y)=>x>596?4:y<446?5:2.6);
  if(id==='K09'){
   place('drop',463,405,172,129,null,null,6);
   place('roll',456,399,188,141,[[447,548,563],[450,544,569],[453,539,573],[462,535,575],[468,536,576],[477,545,572],[481,550,561]],2.3);
  }
  place('pose',60,62,920,690,blade,(x,y)=>x<650?24:4,6.15);
 }
 const f=spawnSync('ffmpeg',['-nostdin','-v','error','-f','rawvideo','-pixel_format','gbrap','-video_size',w+'x'+h,'-i','pipe:0','-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed','-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],{input:stage,maxBuffer:32<<20});
 if(f.error||f.status)throw f.error||Error(f.stderr.toString());
 return srgb(f.stdout);
}

const out={base:'shots/attack_3/v001/keys/candidates/K09/v006/canvas/v001/astra_attack_3_K09_v006_',K07:'shots/attack_3/v001/keys/candidates/K07/v011/canvas/v001/astra_attack_3_K07_v011_',K09:'shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_'};
for(const id of ['K07','base','K09'])for(const s of [1,2])save(out[id]+s*1024+'x'+s*768+'.png',frame(s,id));
