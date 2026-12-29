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


const base=[null,'shots/attack_3/v001/keys/candidates/K07/v004/canvas/v002/astra_attack_3_K07_v004_1024x768.png','shots/attack_3/v001/keys/candidates/K07/v004/canvas/v002/astra_attack_3_K07_v004_2048x1536.png'];
const hair='shots/attack_3/v001/keys/candidates/K07/v005/astra_attack_3_K07_v005_imagegen.png', sword='shots/attack_3/v001/keys/candidates/K07/v006/astra_attack_3_K07_v006_imagegen.png';
for(const [file,h] of [
 [base[1],'00abf1058fa44514471119a9908907e9e679f79c8e70898ca0061cfd2ee61e55'],
 [base[2],'10dc024f16d932291aa5d8b7da00c2ead36728e307b88571c6b27ab3dba4e6f9'],
 [hair,'64f089a535945ba8d260be691ef125500d3212bec2a8aa9ad38e9bc3fef0c943'],
 [sword,'db0ec013f81427f495b1aae8a383ef36ecc305e64eab95ee7d5b05c5fd32903a']]){
 if(digest(readFileSync(file))!==h)throw Error('Input changed: '+file);
}
function save(path, data){
 mkdirSync(dirname(path),{recursive:true});
 if(!existsSync(path))writeFileSync(path,data,{flag:'wx'});
 else if(!readFileSync(path).equals(data))throw Error('Use another version: '+path);
 console.log(path,digest(data));
}

// World coordinates, one span per row. Feather only inside the joining region.

const tucked=[[198,169,362],[226,169,394],[251,169,417],[268,169,432],[293,169,437],[310,169,438],[323,169,444],[350,169,436],[370,169,415],[386,169,383],[423,169,300],[430,169,281]];
const steel=[[175,796,842],[220,715,842],[241,526,842],[254,524,842],[260,526,842],[267,528,788],[280,529,772],[284,529,761],[294,537,722],[307,547,698],[332,554,649],[341,563,643],[346,571,639],[351,574,639],[355,571,639],[361,569,639],[366,569,639],[372,567,639],[382,567,639],[388,568,639],[410,568,639],[429,568,639]];
function matte(span,s){
 const w=1024*s,p=Buffer.alloc(w*768*s);
 for(let j=s*span[0][0],k=1;j<s*span.at(-1)[0];j++){
  const y=(j+.5)/s;
  while(y>span[k][0])k++;
  const [a,b,c]=span[k-1],[d,e,f]=span[k],t=(y-a)/(d-a),l=b+t*(e-b),r=c+t*(f-c);
  for(let i=Math.floor(l*s);i<r*s;i++){
   const x=(i+.5)/s;
   const ramp=span===tucked?8:y<278?1.1:y<300?Math.min(9,1.1+(y-278)*.9):y>382?0.9:2.5;
   const alpha=Math.max(0,Math.min(1,(x-l)/ramp,(r-x)/ramp,(y-span[0][0])/ramp,(span.at(-1)[0]-y)/ramp));

   p[j*w+i]=Math.round(255*alpha*alpha*(3-2*alpha));
  }
 }
 return Buffer.concat([p,p,p,p]);
}

function layer(s,src,x,y,a,b,background,window){
 const w=1024*s,h=768*s;
 const place='format=gbrap16le,pad='+a+':'+a*.75+':0:0:color=black@0,premultiply=inplace=1,'+(window===steel?'rotate=-0.27*PI/180:c=black@0,':'')+'scale='+b*s+':'+b*.75*s+':flags=area,unpremultiply=inplace=1,format=gbrap,pad='+w+':'+h+':'+x*s+':'+y*s+':color=black@0';
 const args=['-nostdin','-v','error','-i',src,'-i',background,'-f','rawvideo','-pixel_format','gbrap','-video_size',w+'x'+h,'-i','pipe:0'];
 const graph='[0:v]'+place+'[im];[1:v]format=gbrap[bg];[bg][im][2:v]maskedmerge=planes=15,format=rgba,setsar=1/1[out]';
 const f=spawnSync('ffmpeg',[...args,'-filter_complex',graph,'-map','[out]','-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed',
  '-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],
  {input:matte(window,s),maxBuffer:32<<20});
 if(f.error||f.status)throw f.error||Error(f.stderr.toString());
 return srgb(f.stdout);
}

const work='shots/attack_3/v001/paint/K07/v006/layers/';
const output='shots/attack_3/v001/keys/candidates/K07/v006/canvas/v001/astra_attack_3_K07_v006_';
for(const s of [2,1]){
 const dim=1024*s+'x'+768*s+'.png';
 // Register the hair and wing revealed by tucking the far arm. Retain the original fist, thumb and pendant at the guard join.
 const first=work+'arm-'+dim;
 save(first,layer(s,hair,162,106,1448,488,base[s],tucked));
 save(output+dim,layer(s,sword,449,154,1548,436,first,steel));
}
