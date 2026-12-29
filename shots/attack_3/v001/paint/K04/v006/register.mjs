// From the Astra root, run node shots/attack_3/v001/paint/K04/v006/register.mjs. Static cel registration only.
// ImageGen drew the entire sword, grip, fingers and pendant together on one transparent plate.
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
const plate='shots/attack_3/v001/keys/candidates/K04/v006/astra_attack_3_K04_v006_imagegen.png';
const expected=[
 ['refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png','a309f48892902f5d94a8b0b2288623b36756dc054c6e31a140475b5d28c43267'],
 ['refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png','18a5a3cb312b1fe6ebf12b3f6a0cc17ba37851035d094a9e73239c81f793001a'],
 ['shots/attack_3/v001/keys/candidates/K04/v005/canvas/v001/astra_attack_3_K04_v005_2048x1536.png','79edc908cb14f8d08158de75e67dc6f3f40d952d47acd45a2b29782a3385ab21'],
 ['shots/attack_3/v001/keys/candidates/K04/v005/canvas/v001/astra_attack_3_K04_v005_1024x768.png','69262da740f81a989af358d2a6af537ef6d139383e6d14685140b451e6970258'],
 [plate,'00a1ab7b4a884221dc0761a39eef63bf92cc87162121102e6f036ae6d94617cc']
];
for(const [f,hash] of expected)if(digest(readFileSync(f))!==hash)throw Error('Input changed: '+f);

// A row is [y, left, right] in 1024 coordinates. Feather only the joins in the hair and sleeve.
const windowGrip=[[92,36,138],[165,36,248],[220,149,311],[239,204,316],
 [247,220,314],[252,230,327],[266,252,348],[273,276,362],[282,295,372],
 [290,303,372],[299,312,370],[305,321,369],[313,341,369],[326,348,367],[331,354,365]];
const windowHead=[[116,372,501],[205,372,501],[220,370,501],[228,370,501],
 [235,374,500],[244,383,493],[250,397,490],[253,418,483],[256,427,474],[260,435,466],[263,446,462],[266,453,461]];
function matte(span,soft,s) {
 const width=1024*s, plane=Buffer.alloc(width*768*s);
 const first=span[0][0], last=span.at(-1)[0];
 for(let j=first*s,k=1;j<last*s;j++) {
   const y=(j+.5)/s;
   while(y>span[k][0])k++;
   const [y0,l0,r0]=span[k-1], [y1,l1,r1]=span[k], t=(y-y0)/(y1-y0);
   const left=l0+t*(l1-l0), right=r0+t*(r1-r0);
   for(let i=Math.floor(left*s);i<Math.ceil(right*s);i++){
     const x=(i+.5)/s;
     const wing=span===windowGrip?Math.max((280-y)/12,(x-294-.54*(y-272))/6):1;
     const rightRamp=span===windowGrip && y<251 ? 8 : soft;
     const neckline=span===windowHead ? Math.max((Math.abs(x-450)-9)/8,(249-y)/7) : 1;
     const a=Math.max(0,Math.min(1,neckline,wing,(x-left)/soft,(right-x)/rightRamp,(y-first)/soft,(last-y)/soft));
     plane[j*width+i]=Math.round(255*a*a*(3-2*a));
   }
 }
 return Buffer.concat([plane,plane,plane,plane]);
}
function place(base,layer,mat,s,local) {
 // The plate is uniformly registered at 33/128 in game coordinates. The padding preserves tip coverage at both sizes.
 const layout=local?
  'format=gbrap16le,pad=1536:1152:2:1:color=black@0,premultiply=inplace=1,scale='+396*s+':'+297*s+':flags=area,unpremultiply=inplace=1,format=gbrap,pad='+1024*s+':'+768*s+':'+24*s+':'+64*s+':color=black@0':
  'format=gbrap';
 const graph='[0:v]format=gbrap[b];[1:v]'+layout+'[l];[b][l][2:v]maskedmerge=planes=15,format=rgba,setsar=1/1[out]';
 const f=spawnSync('ffmpeg',['-nostdin','-v','error','-i',base,'-i',layer,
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
 const base=expected[4-s][0], head=expected[2-s][0];
 const file=dir+'/v006/canvas/v003/astra_attack_3_K04_v006_';
 const dim=(1024*s)+'x'+(768*s)+'.png';
 const locked=file+'keepV005_'+dim;
 save(locked,place(base,plate,matte(windowGrip,3,s),s,true));
 save(file+dim,place(locked,head,matte(windowHead,3,s),s,false));
}
