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



// K09 v005 uses the far-side thumb grip. The previous closeups stay in history.
const images={
 pose:['shots/attack_3/v001/keys/candidates/K09/v001/astra_attack_3_K09_v001_imagegen.png','ad5b897d7c7be821eea1534b083220de5644accd673d1ae00eb59281635cc172'],
 portrait:['shots/attack_3/v001/keys/candidates/K09/v002/astra_attack_3_K09_v002_imagegen.png','150c8860e8c1ce953f90fdcd6531a0fef40db399b0b8633b687c1c9f12cce632'],
 grip:['shots/attack_3/v001/keys/candidates/K09/v005/astra_attack_3_K09_v005_imagegen.png','bdd2b3ce1b345af3138480550b36632712e67cf27d6065110232f651cf787855'],
 shoes1:['shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_1024x768.png','e971796f4c0d1550671029e8cb5c08e4c2031482992fff6255935ce22109f085'],
 shoes2:['shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_2048x1536.png','63c5f396b7e0f627bc20cf8ade891be52585e75519dd12975b9d0f0dd5eaf1b2']
};
for(const [path,sha] of Object.values(images))if(digest(readFileSync(path))!==sha)throw Error('Unexpected source '+path);
function save(path, data){
 mkdirSync(dirname(path),{recursive:true});
 if(!existsSync(path))writeFileSync(path,data,{flag:'wx'});
 else if(!readFileSync(path).equals(data))throw Error('Use another version: '+path);
 console.log(path,digest(data));
}


// Placement masks in the common 1024 canvas. Rows specify y, left and right edges.
const head=[[180,472,611],[251,474,611],[266,462,611],[284,453,611],[300,454,604],[305,476,583],[309,497,574],[312,505,566],[315,513,559],[319,517,557],[323,518,551],[329,523,542],[333,529,534]];
const belt=[[354,453,483],[360,451,483],[371,454,483],[376,456,482],[382,458,478]];
const hand=[[404,500,532],[410,499,553],[414,498,625],[428,505,641],[448,522,623],[457,529,615],[464,525,608],[470,515,594],[481,510,579],[490,512,561],[503,515,549],[529,519,541]];
const shin=[[526,395,433],[535,385,432],[563,367,425],[575,363,412],[586,358,405],[589,361,404],[594,364.5,403],[595,364.5,402],[598,359,401],[611,356,401],[631,350,403]];
const footR=[[606,341,405],[689,337,405]];
const footL=[[609,493,517],[611,488,517],[616,479,516],[621,473,514],[628,472,512.8],[633,467,512.8],[642,465,528],[652,460,542],[689,460,550]];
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
function frame(s){
 const w=s*1024,h=s*768;
 let stage=null;
 function place(key,x,y,width,height,rows,ramp,rotate=0){
  const args=['-nostdin','-v','error','-i',images[key][0]];
  let first='format=gbrap';
  if(width){
   // Match the K07 glove's sampled midtone while preserving cuff whites and skin highlights.
   const tone=key==='grip'?"format=rgba,lutrgb=r='clip(val-13*max(0,1-abs(val-105)/105),0,255)':g='clip(val-11*max(0,1-abs(val-96)/105),0,255)':b='clip(val-9*max(0,1-abs(val-115)/104),0,255)',":"";
   first=tone+'format=gbrap16le,premultiply=inplace=1,';
   if(key==='pose')first+='pad=1472:1104:8:8:color=black@0,';
   // Match the effective sampling of the preceding cels on the high-res portrait.
   if(key==='portrait')first+='scale='+width*2+':'+height*2+':flags=area,gblur=sigma=0.54:steps=2:planes=15,';
   if(rotate)first+='rotate='+rotate+'*PI/180:c=black@0,';
   first+='scale='+width*s+':'+height*s+':flags=area,unpremultiply=inplace=1,format=gbrap,pad='+w+':'+h+':'+s*x+':'+s*y+':color=black@0';
  }
  let filters='[0:v]'+first, input;
  if(rows){
   args.push('-f','rawvideo','-pixel_format','gbrap','-video_size',w+'x'+h,'-i','pipe:0');
   filters+='[im];[1:v]split=2[top][base];[top]trim=start_frame=1:end_frame=2,setpts=PTS-STARTPTS[m];[base]trim=end_frame=1,setpts=PTS-STARTPTS[bg];[bg][im][m]maskedmerge=planes=15';
   input=Buffer.concat([stage,mask(s,rows,ramp)]);
  }
  const f=spawnSync('ffmpeg',[...args,'-filter_complex',filters+',format=gbrap[out]','-map','[out]','-frames:v','1','-pix_fmt','gbrap','-f','rawvideo','pipe:1'],{input,maxBuffer:64<<20});
  if(f.error||f.status||f.stdout.length!==4*w*h)throw f.error||Error('Plate '+key+' '+f.stderr);
  stage=f.stdout;
 }
 // Calibrate the full-body drawing to the same 274 px sword. Register closeups at their own original sampling.
 place('pose',55,66,920,690);
 place('portrait',396,177,225,239,head,(x,y)=>x<501||y>317?7:2);
 place('portrait',381,158,251,266,belt,3.3);
 place('grip',456,399,188,141,hand,(x,y)=>y<417?5:y<452&&x>600?14:y>470?3:2.5);
 // Translate the free length of the blade along its axis, keeping the silhouette behind the wrist.
 place('pose',56,65,920,690,[[300,777,862],[389,632,862],[411,607,738],[443,599,675]],(x,y)=>x<646?18:4);
 // Plate registration at knee and ankle, keeping both contact patches from K07.
 place('pose',37,54,920,690,shin,(x,y)=>x<367&&y>582?1.5:4,-8);
 place('shoes'+s,0,0,0,0,footR,8);
 place('shoes'+s,0,0,0,0,footL,(x,y)=>x>504?(y>=617?1.2:2):3.8);
 // Only the outside of the forward ankle and the tiny stray matte in the hair gap.
 const alpha=stage.subarray(w*h*3);
 for(let j=598*s;j<614*s;j++){
  const y=(j+.5)/s;
  const limit=Math.max(504.6,513.6-(y-598)*.75);
  for(let i=502*s;i<516*s;i++){
   const x=(i+.5)/s;
   alpha[j*w+i]=Math.round(alpha[j*w+i]*Math.min(1,Math.max(0,(limit+.54-x)/1.08)));
  }
 }
 for(let j=399*s;j<403*s;j++)for(let i=402*s;i<405*s;i++)if(alpha[j*w+i]<=12)alpha[j*w+i]=0;
 const f=spawnSync('ffmpeg',['-nostdin','-v','error','-f','rawvideo','-pixel_format','gbrap','-video_size',w+'x'+h,'-i','pipe:0','-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed','-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],{input:stage,maxBuffer:32<<20});
 if(f.error||f.status)throw f.error||Error(f.stderr.toString());
 return srgb(f.stdout);
}
for(const s of [1,2])save('shots/attack_3/v001/keys/candidates/K09/v005/canvas/v002/astra_attack_3_K09_v005_'+s*1024+'x'+s*768+'.png',frame(s));
