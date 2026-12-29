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


const prop='shots/attack_3/v001/keys/candidates/K04/v010/astra_attack_3_K04_v010_imagegen.png';
const base=[null,'shots/attack_3/v001/keys/candidates/K07/v007/canvas/v001/astra_attack_3_K07_v007_1024x768.png','shots/attack_3/v001/keys/candidates/K07/v007/canvas/v001/astra_attack_3_K07_v007_2048x1536.png'];
const prev=[null,'shots/attack_3/v001/keys/candidates/K04/v010/canvas/v001/astra_attack_3_K04_v010_1024x768.png','shots/attack_3/v001/keys/K04.png'];
const crown='shots/attack_3/v001/keys/candidates/K07/v008/astra_attack_3_K07_v008_imagegen.png';
const sword='shots/attack_3/v001/keys/candidates/K07/v009/astra_attack_3_K07_v009_imagegen.png';
for(const [file,h] of [
 [prop,'62cd38418123bac942454154a045957959dac42a0e35c822f0eebf92323a5427'],
 [prev[1],'68e66b82ca62756a871314d985272271f3963efc4e7ec688b107544e33a4e390'],
 [prev[2],'2b910be6581d3ca2e2486f7848165cc365e4d4518801b5f0d3157628cce5b786'],
 [base[1],'f069cf5df7395e34b1bb2dd385eeb3f6721707917b432bb38fc6ed263e43115e'],
 [base[2],'a1420f65d14d99b9f57ef4914ea8de21fb1850a57266b99ec85de3e133f6febb'],
 [crown,'a289f28be18443bdb87aa5f949424ac70b0fbf0ab0b47dc2e7a6fec4d2da2bef'],
 [sword,'0b0cd4f528e026f899ffebc9800ace2e3a4d75a452610d6f677f624e8e241acb']]){
 if(digest(readFileSync(file))!==h)throw Error('Input changed: '+file);
}
function save(path, data){
 mkdirSync(dirname(path),{recursive:true});
 if(!existsSync(path))writeFileSync(path,data,{flag:'wx'});
 else if(!readFileSync(path).equals(data))throw Error('Use another version: '+path);
 console.log(path,digest(data));
}

// World coordinates, one span per row. Feather only inside the joining region.


// Replace the guard and exposed wing locally. Retain the thumb and pendant.
// The edge window takes only the K04 blade from its root forward, aligned tip-right.
// Neither hand nor body is flipped.
const steel=[[175,790,846],[270,641,846],[297,590,777],[305,570,736],[308,566,717],[310,563,710],[311,564,707],[312,564,706],[320,559,690],[334,557,650],[339,560,642],[342,563,639],[343,564,639],[344,568,639],[346,570,639],[351,573,639],[354,572,618],[356,572,615],[360,573,622],[362,574,622],[364,576,622],[375,578,626]];
// The two heads have identical crowns, offset by (+25,+16) on the working canvas.
const top=[[138,410,523],[164,409,523],[180,418,523],[188,421,517],[194,423,514],[198,425,513],[200,440,512],[202,465,509],[204,487,508],[206,492,506]];
const edge=[[175,791,859],[283,643,858],[300,615,731],[314,602,710],[321,597,689],[325,594,670],[328,593,660],[330,594,650],[333,595,645],[336,595,640],[340,596,637],[343,609,635]];
const top4=top.map(([y,l,r])=>[y-16,l-25,r-25]);
function matte(span,s){
 const w=1024*s,p=Buffer.alloc(w*768*s);
 for(let j=s*span[0][0],k=1;j<s*span.at(-1)[0];j++){
  const y=(j+.5)/s;
  while(y>span[k][0])k++;
  const [a,b,c]=span[k-1],[d,e,f]=span[k],t=(y-a)/(d-a),l=b+t*(e-b),r=c+t*(f-c);
  for(let i=Math.floor(l*s);i<r*s;i++){
   const x=(i+.5)/s;
   const ramp=span===edge?1.9:span===steel?(y<314?(x<578?5.0:1.2):y>352?(x<598?5.4:1.1):y>341?0.8:5.5):y>span.at(-1)[0]-10?5.5:1.8;
   const blend=span===steel&&y<313&&x<592?
     Math.min(1,Math.max(0,(y-298)/11)):
     span===steel&&y>362?Math.max(0,1-(y-362)/9):1;
   const alpha=blend*Math.max(0,Math.min(1,(x-l)/ramp,(r-x)/ramp,(y-span[0][0])/ramp,(span.at(-1)[0]-y)/ramp));

   p[j*w+i]=Math.round(255*alpha*alpha*(3-2*alpha));
  }
 }
 return Buffer.concat([p,p,p,p]);
}

function layer(s,src,x,y,a,b,background,window){
 const w=1024*s,h=768*s;
 const place='format=gbrap16le,premultiply=inplace=1,'+
  (src===prop?'hflip,pad=1596:1197:78:52:color=black@0,rotate=-0.35*PI/180:c=black@0,scale='+420*s+':'+315*s+':flags=area':src===crown?'scale='+144*s+':'+128*s+':flags=area':
   'pad='+a+':'+a*.75+':1:0:color=black@0,rotate=-1.09*PI/180:c=black@0,scale='+b*s+':'+b*.75*s+':flags=area')+
  ',unpremultiply=inplace=1,format=gbrap,pad='+w+':'+h+':'+x*s+':'+y*s+':color=black@0';
 const args=['-nostdin','-v','error','-i',src,'-i',background,'-f','rawvideo','-pixel_format','gbrap','-video_size',w+'x'+h,'-i','pipe:0'];
 const graph='[0:v]'+place+'[im];[1:v]format=gbrap[bg];[bg][im][2:v]maskedmerge=planes=15,format=rgba,setsar=1/1[out]';
 const f=spawnSync('ffmpeg',[...args,'-filter_complex',graph,'-map','[out]','-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed',
  '-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],
  {input:matte(window,s),maxBuffer:32<<20});
 if(f.error||f.status)throw f.error||Error(f.stderr.toString());
 return srgb(f.stdout);
}

const work='shots/attack_3/v001/paint/K07/v009/layers/';
for(const s of [2,1]){
 const dim=1024*s+'x'+768*s+'.png';
 const interim=work+'head-'+dim;
 save(interim,layer(s,crown,392,126,0,0,base[s],top));
 save('shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_'+dim,layer(s,crown,367,110,0,0,prev[s],top4));
 const back=work+'wing-'+dim;
 save(back,layer(s,sword,435,121,1456,468,interim,steel));
 save('shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_'+dim,layer(s,prop,451,135,0,0,back,edge));
}
