// ImageGen detail registration for A, K04 and K07. Run at the Astra root with Node and FFmpeg.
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
      // Match the rendering intent of the approved canvases, without changing image samples.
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


const sources={
  Asrc:['refs/masters/A/v004/astra_idle_A_v004.png','2f1bece538b06f6e8d3cdc70e2cddb2253c721e23693d852edd5e01c3356f5ca'],
  A:['refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png','a309f48892902f5d94a8b0b2288623b36756dc054c6e31a140475b5d28c43267'],
  Asmall:['refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png','18a5a3cb312b1fe6ebf12b3f6a0cc17ba37851035d094a9e73239c81f793001a'],
  B:['shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_2048x1536.png','1c40b50d883ac4a49a372b8f7850ee9cb299a281286a863754661a484617a9ea'],
  Bsmall:['shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_1024x768.png','675571f185998589d24e3eb52fbcfa1f741486bd18b346e3303d5ccaaf97b0fe'],
  K:['shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_2048x1536.png','63c5f396b7e0f627bc20cf8ade891be52585e75519dd12975b9d0f0dd5eaf1b2'],
  Ksmall:['shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_1024x768.png','e971796f4c0d1550671029e8cb5c08e4c2031482992fff6255935ce22109f085'],
  crown:['shots/attack_3/v001/keys/candidates/K07/v008/astra_attack_3_K07_v008_imagegen.png','a289f28be18443bdb87aa5f949424ac70b0fbf0ab0b47dc2e7a6fec4d2da2bef'],
  Borig:['shots/attack_3/v001/keys/candidates/K04/v012/astra_attack_3_K04_v012_imagegen.png','bb17a4704971cb73c5488fcc48dcb9f9a3108724d103c95fcf1355ded7cad053'],
  Korig:['shots/attack_3/v001/keys/candidates/K07/v010/astra_attack_3_K07_v010_imagegen.png','1085d6bbdea95af830274777984cd44909e84a9e9f45bcd13123e567a9bbfc64']
};
const file={};
for(const [key,[path,hash]] of Object.entries(sources)) {
  if(digest(readFileSync(path))!==hash) throw Error('Source changed: '+path);
  file[key]=path;
}
function save(path, data){
 mkdirSync(dirname(path),{recursive:true});
 if(!existsSync(path))writeFileSync(path,data,{flag:'wx'});
 else if(!readFileSync(path).equals(data))throw Error('Use another version: '+path);
 console.log(path,digest(data));
}


// Exposure windows in 1024 coordinates, [scanline, left, right].
// Use exactly the same crown placement as in K04 v011 and K07 v009.
const top=[[138,410,523],[164,409,523],[180,418,523],[188,421,517],[194,423,514],[198,425,513],[200,440,512],[202,465,509],[204,487,508],[206,492,506]];
const idle=top.map(([y,l,r])=>[y-16,l-25,r-25]);
const fist4=[[247,309,317],[249,308,318],[251,307,319],[253,306,319.5],[254,305,320],[255,302,321],[257,301,323.5],[259,300,327],[261,299,330],[264,298,334],[269,298,336],[273,300,344],[278,302,349.5],[281,304,351],[284,305,350],[288,309,348],[289,309,348],[293,312,336],[297,317,332]];
const fist7=[[335,550,565],[337,547,569],[339,545,573],[342,545,574.5],[344,543,576],[347,541,578],[350,537,578],[355,534,576],[360,532,575],[363,531,573],[365,533,572],[368,534.5,569],[370,536,567],[372,538,561],[374,539,545]];
// The 1254 square shares the original boot anchor and the 1168 px reference height.
const sourceScale=1168/500;
function matte(span,s,w,h,square){
 const p=Buffer.alloc(w*h);
 const toY=j=>square?672+(j+.5-1241.5)/sourceScale:(j+.5)/s;
 const toX=i=>square?448+(i+.5-776.75)/sourceScale:(i+.5)/s;
 for(let j=0,k=1;j<h;j++){
  const y=toY(j);
  if(y<span[0][0] || y>=span.at(-1)[0]) continue;
  while(y>span[k][0])k++;
  const [a,b,c]=span[k-1],[d,e,f]=span[k],t=(y-a)/(d-a),l=b+t*(e-b),r=c+t*(f-c);
  const ramp=span===idle?(y>180?5.5:1.8):span===fist4?(y<262?1.1:1.9):1.35;
  for(let i=0;i<w;i++){
   const x=toX(i);
   if(x<=l||x>=r) continue;
   const alpha=Math.max(0,Math.min(1,(x-l)/ramp,(r-x)/ramp,(y-span[0][0])/ramp,(span.at(-1)[0]-y)/ramp));
   p[j*w+i]=Math.round(255*alpha*alpha*(3-2*alpha));
  }
 }
 return Buffer.concat([p,p,p,p]);
}
function layer(s,src,x,y,sw,sh,background,window,square=false){
 const w=square?1254:1024*s,h=square?1254:768*s;
 const place='format=gbrap16le,premultiply=inplace=1,scale='+sw*s+':'+sh*s+':flags=area,'+
   (y<0?'crop='+sw+':'+(sh+y)+':0:'+(-y)+',':'')+
   'unpremultiply=inplace=1,format=gbrap,pad='+w+':'+h+':'+x*s+':'+Math.max(0,y)*s+':color=black@0';
 const args=['-nostdin','-v','error','-i',src,'-i',background,'-f','rawvideo','-pixel_format','gbrap','-video_size',w+'x'+h,'-i','pipe:0'];
 const graph='[0:v]'+place+'[im];[1:v]format=gbrap[bg];[bg][im][2:v]maskedmerge=planes=15,format=rgba,setsar=1/1[out]';
 const f=spawnSync('ffmpeg',[...args,'-filter_complex',graph,'-map','[out]','-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed',
  '-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],
  {input:matte(window,s,w,h,square),maxBuffer:32<<20});
 if(f.error||f.status)throw f.error||Error(f.stderr.toString());
 return srgb(f.stdout);
}


const dest={A:'refs/masters/A/v007/canvas/v001/astra_idle_A_v007_',B:'shots/attack_3/v001/keys/candidates/K04/v012/canvas/v001/astra_attack_3_K04_v012_',K:'shots/attack_3/v001/keys/candidates/K07/v010/canvas/v001/astra_attack_3_K07_v010_',Asrc:'refs/masters/A/v007/astra_idle_A_v007.png'};
save(dest.Asrc,layer(1,file.crown,588,-71,336,299,file.Asrc,idle,true));
for(const s of [2,1]){
 const dim=1024*s+'x'+768*s+'.png', size=s===1?'small':'';
 save(dest.A+dim,layer(s,file.crown,367,110,144,128,file['A'+size],idle));
 // Both hand revisions were withdrawn. Keep them out of normal exports.
 if (!process.argv.includes('--archived-hands')) continue;
 save(dest.B+dim,layer(s,file.Borig,250,210,140,105,file['B'+size],fist4));
 save(dest.K+dim,layer(s,file.Korig,487,303,140,105,file['K'+size],fist7));
}
