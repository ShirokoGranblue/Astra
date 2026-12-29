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


const base=[null,'shots/attack_3/v001/keys/candidates/K07/v006/canvas/v001/astra_attack_3_K07_v006_1024x768.png','shots/attack_3/v001/keys/candidates/K07/v006/canvas/v001/astra_attack_3_K07_v006_2048x1536.png'];
const sword='shots/attack_3/v001/keys/candidates/K07/v007/astra_attack_3_K07_v007_imagegen.png';
for(const [file,h] of [
 [base[1],'55fe1621ba2b25dbd69b134ed6aaaf11c68231dc0ecdce93bc2936fcb334ec39'],
 [base[2],'c3b7d32712b930d29410119ac168a026ad66eb43220389466e7e96d4183621b6'],

 [sword,'68305e8df26a5da4b8a80db48856eddbfa0ddb225ba0e5eee71bd6f3aecf040f']]){
 if(digest(readFileSync(file))!==h)throw Error('Input changed: '+file);
}
function save(path, data){
 mkdirSync(dirname(path),{recursive:true});
 if(!existsSync(path))writeFileSync(path,data,{flag:'wx'});
 else if(!readFileSync(path).equals(data))throw Error('Use another version: '+path);
 console.log(path,digest(data));
}

// World coordinates, one span per row. Feather only inside the joining region.


// Include the lower far wing behind the guard. Stop before the thumb and original pendant.
const steel=[[175,790,846],[270,641,846],[297,590,777],[305,586,736],[308,584,717],[310,583,710],[311,576,707],[312,566,706],[320,559,690],[334,557,650],[339,561,642],[342,563,639],[343,564,639],[344,568,639],[346,570,639],[351,573,639],[354,572,639],[361,569,639],[366,569,639],[372,567,639],[382,567,639],[388,568,639],[410,568,639],[429,568,639]];
function matte(span,s){
 const w=1024*s,p=Buffer.alloc(w*768*s);
 for(let j=s*span[0][0],k=1;j<s*span.at(-1)[0];j++){
  const y=(j+.5)/s;
  while(y>span[k][0])k++;
  const [a,b,c]=span[k-1],[d,e,f]=span[k],t=(y-a)/(d-a),l=b+t*(e-b),r=c+t*(f-c);
  for(let i=Math.floor(l*s);i<r*s;i++){
   const x=(i+.5)/s;
   const ramp=y<315?0.85:y>382?0.9:y>341&&y<357?0.8:2.5;
   const alpha=Math.max(0,Math.min(1,(x-l)/ramp,(r-x)/ramp,(y-span[0][0])/ramp,(span.at(-1)[0]-y)/ramp));

   p[j*w+i]=Math.round(255*alpha*alpha*(3-2*alpha));
  }
 }
 return Buffer.concat([p,p,p,p]);
}

function layer(s,src,x,y,a,b,background,window){
 const w=1024*s,h=768*s;
 const place='format=gbrap16le,pad='+a+':'+a*.75+':0:0:color=black@0,premultiply=inplace=1,rotate=-0.075*PI/180:c=black@0,scale='+b*s+':'+b*.75*s+':flags=area,unpremultiply=inplace=1,format=gbrap,pad='+w+':'+h+':'+x*s+':'+y*s+':color=black@0';
 const args=['-nostdin','-v','error','-i',src,'-i',background,'-f','rawvideo','-pixel_format','gbrap','-video_size',w+'x'+h,'-i','pipe:0'];
 const graph='[0:v]'+place+'[im];[1:v]format=gbrap[bg];[bg][im][2:v]maskedmerge=planes=15,format=rgba,setsar=1/1[out]';
 const f=spawnSync('ffmpeg',[...args,'-filter_complex',graph,'-map','[out]','-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed',
  '-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],
  {input:matte(window,s),maxBuffer:32<<20});
 if(f.error||f.status)throw f.error||Error(f.stderr.toString());
 return srgb(f.stdout);
}

const output='shots/attack_3/v001/keys/candidates/K07/v007/canvas/v001/astra_attack_3_K07_v007_';
for(const s of [2,1]){
 const dim=1024*s+'x'+768*s+'.png';
 save(output+dim,layer(s,sword,445,153,1504,428,base[s],steel));
}
