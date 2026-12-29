// Run at the project root. Rigid registration for the blade and grip on the same ImageGen cel.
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

const dir='shots/attack_3/v001/keys/candidates/K04';
const plate='shots/attack_3/v001/keys/candidates/K04/v010/astra_attack_3_K04_v010_imagegen.png';
const base={1:'shots/attack_3/v001/keys/candidates/K04/v006/canvas/v003/astra_attack_3_K04_v006_1024x768.png',2:'shots/attack_3/v001/keys/candidates/K04/v006/canvas/v003/astra_attack_3_K04_v006_2048x1536.png'};
const blade={"w":1596,"d":420,"angle":-0.35,"left":6,"top":48,"padX":74,"padY":56}, hand={"w":1536,"d":396,"angle":0,"left":24,"top":64,"padX":2,"padY":1};
for(const [f,hash] of [
 [base[1],'6466d06ab7be8b0520f4d831af190b9a8ff92f39f4ebff63cd9fc51cbfbda431'],
 [base[2],'2cf80cd42bb76722546350383f448c463cfd8c689200ea6272c780ea0effce03'],
 [plate,'62cd38418123bac942454154a045957959dac42a0e35c822f0eebf92323a5427']
])if(digest(readFileSync(f))!==hash)throw Error('Source changed: '+f);

// Project-space exposure windows. Each row is y, left edge, right edge.
const steel=[[92,32,122],[165,38,212],[216,153,302],[232,192,307],[240,222,306.4],[243,225,302.5],[246,234,300.7],[249,235,301.5],[252,237,305.9],[257,247,314],[259,249,309],[261,251,303],[263,254,299],[266,256,294.5],[269,259,289.5],[272,262,282.5],[275,265,275.5],[277,267,271]];
const glove=[[249,313,318],[252,311,326],[254,310,330],[256,307.5,338],[258,304.5,343],[261,301,348],[265,301,357],[276,302,368],[289,309,369],[300,314,369],[309,333,368],[316,342,367],[326,349,366],[329,354,363]];
function matte(span,s){
 const width=1024*s, plane=Buffer.alloc(width*768*s);
 const first=span[0][0],last=span.at(-1)[0];
 for(let j=first*s,k=1;j<last*s;j++){
   const y=(j+.5)/s;
   while(y>span[k][0])k++;
   const [y0,l0,r0]=span[k-1],[y1,l1,r1]=span[k],t=(y-y0)/(y1-y0);
   const left=l0+t*(l1-l0),right=r0+t*(r1-r0);
   for(let i=Math.floor(left*s);i<Math.ceil(right*s);i++){
     const x=(i+.5)/s;
     const l=span===glove && y<270?1.2:3;
     const r=span===steel?1.15:6;
     const a=Math.max(0,Math.min(1,(x-left)/l,(right-x)/r,(y-first)/3,(last-y)/(span===steel ? 0.9 : 4)));
     plane[j*width+i]=Math.round(255*a*a*(3-2*a));
   }
 }
 return Buffer.concat([plane,plane,plane,plane]);
}
function place(file,slot,s,mat){
 const {w,d,angle,left,top,padX,padY}=slot;
 const layout=['format=gbrap16le','pad='+[w,w*.75,padX,padY,'color=black@0'].join(':'),
  'premultiply=inplace=1','rotate='+angle+'*PI/180:c=black@0',
  'scale='+d*s+':'+d*.75*s+':flags=area','unpremultiply=inplace=1','format=gbrap',
  'pad='+[1024*s,768*s,left*s,top*s,'color=black@0'].join(':')].join(',');
 const graph='[0:v]format=gbrap[b];[1:v]'+layout+'[l];[b][l][2:v]maskedmerge=planes=15,format=rgba,setsar=1/1[out]';
 const f=spawnSync('ffmpeg',['-nostdin','-v','error','-i',file,'-i',plate,
  '-f','rawvideo','-pixel_format','gbrap','-video_size',1024*s+'x'+768*s,'-i','pipe:0',
  '-filter_complex',graph,'-map','[out]','-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed',
  '-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],
  {input:mat,maxBuffer:32<<20});
 if(f.error || f.status)throw f.error||Error(f.stderr.toString());
 return srgb(f.stdout);
}
function save(path, data){
 mkdirSync(dirname(path),{recursive:true});
 if(!existsSync(path))writeFileSync(path,data,{flag:'wx'});
 else if(!readFileSync(path).equals(data))throw Error('Use another version: '+path);
 console.log(path,digest(data));
}
for(const s of [2,1]){
 const dim=1024*s+'x'+768*s+'.png';
 const temp='shots/attack_3/v001/paint/K04/v010/layers/steel_'+dim;
 save(temp,place(base[s],blade,s,matte(steel,s)));
 save(dir+'/v010/canvas/v001/astra_attack_3_K04_v010_'+dim,place(temp,hand,s,matte(glove,s)));
}
