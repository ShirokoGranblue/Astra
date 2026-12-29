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


const actor='shots/attack_3/v001/keys/candidates/K07/v002/astra_attack_3_K07_v002_imagegen.png', detail='shots/attack_3/v001/keys/candidates/K07/v003/astra_attack_3_K07_v003_imagegen.png';
const free='shots/attack_3/v001/keys/candidates/K07/v004/astra_attack_3_K07_v004_imagegen.png';
const idle=[null,'refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png','refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png'];
for(const [file,h] of [[actor,'07b7f647f41f736cc2201175dc444042d12cf24a7d6e6bff06abd025838b66e6'],
 [detail,'bb60a722b28e6aba653d509d3275531adb91e790d29c24d7166eab00002b4728'],
 [free,'6ffb03ca9ab97b165150c37388aea88ee453f750b0fe7a6b985d1fc8a3a157b6'],
 [idle[1],'18a5a3cb312b1fe6ebf12b3f6a0cc17ba37851035d094a9e73239c81f793001a'],
 [idle[2],'a309f48892902f5d94a8b0b2288623b36756dc054c6e31a140475b5d28c43267']]){
 if(digest(readFileSync(file))!==h)throw Error('Input changed: '+file);
}
function save(path, data){
 mkdirSync(dirname(path),{recursive:true});
 if(!existsSync(path))writeFileSync(path,data,{flag:'wx'});
 else if(!readFileSync(path).equals(data))throw Error('Use another version: '+path);
 console.log(path,digest(data));
}

// World coordinates, one span per row. Feather only inside the joining region.
const head=[[117,404,524],[194,405,524],[209,418,524],[222,425,524],[233,422,524],[244,428,519],[256,435,508],[263,449,506],[268,459,504]];
const steel=[[175,766,852],[289,612,852],[306,610,699],[319,614,672],[330,618,644],[338,626,641]];
const grip=[[296,556,632],[316,552,633],[323,550,633],[332,544,619],[337,520,612],[341,509,610],[349,514,614],[356,524,623],[363,516,630],[369,512,634],[383,516,634],[394,530,634],[410,531,634],[417,532,634]];
const backhand=[[293,265,346],[300,261,352],[314,261,345],[324,262,334],[333,269,327],[340,286,311]];
const bootR=[[603,352,413],[694,352,413]],bootL=[[605,465,519],[625,465,521],[652,465,553],[694,465,553]];
function matte(span,s){
 const w=1024*s,p=Buffer.alloc(w*768*s);
 for(let j=s*span[0][0],k=1;j<s*span.at(-1)[0];j++){
  const y=(j+.5)/s;
  while(y>span[k][0])k++;
  const [a,b,c]=span[k-1],[d,e,f]=span[k],t=(y-a)/(d-a),l=b+t*(e-b),r=c+t*(f-c);
  for(let i=Math.floor(l*s);i<r*s;i++){
   const x=(i+.5)/s;
   let ramp=span===head?6:span===steel?5:span===grip?2.5:span===backhand?6:10;
   let edge=span===head?Math.max((Math.abs(x-475)-6)/10,(265-y)/10):1;
   if(span===backhand && y>329)edge=Math.min(edge,Math.max((x-279)/7,(335-y)/4));
   if(span===grip){
    if(x>600 && y<340)edge=Math.min(edge,(633-x)/17);
    if(x>575 && x<=606 && y<324)edge=Math.min(edge,Math.max((x-598)/4,(0.60*(y-306)+587-x)/4,(y-318)/4));
    if(y<337 && x<578)edge=Math.min(edge,Math.max((x-554)/8,(y-323)/14));
    if(y>330 && y<341 && x>601)edge=Math.min(edge,Math.max((608-x)/3,(337-y)/3));
    if(y>336 && y<358 && x>608)edge=Math.min(edge,Math.max((607.9+0.38*(y-340)-x)/2,(y-348)/10));
   }
   const alpha=Math.max(0,Math.min(1,edge,(x-l)/ramp,(r-x)/(span===grip && y>311 && y<337?8:ramp),(y-span[0][0])/ramp,(span.at(-1)[0]-y)/ramp));
   p[j*w+i]=Math.round(255*alpha*alpha*(3-2*alpha));
  }
 }
 return Buffer.concat([p,p,p,p]);
}
function layer(s,src,x,y,a,b,base,window){
 const w=1024*s,h=768*s;
 const place=a?'format=gbrap16le,pad='+a+':'+a*.75+':'+(window===bootL?1:0)+':0:color=black@0,premultiply=inplace=1,'+(window===steel?'rotate=-0.56*PI/180:c=black@0,':'')+'scale='+b*s+':'+b*.75*s+':flags=area,unpremultiply=inplace=1,format=gbrap,pad='+w+':'+h+':'+x*s+':'+y*s+':color=black@0':
  'format=gbrap,crop='+(1024-x)*s+':'+(768-y)*s+':0:0,pad='+w+':'+h+':'+x*s+':'+y*s+':color=black@0';
 const args=['-nostdin','-v','error','-i',src];
 if(base)args.push('-i',base,'-f','rawvideo','-pixel_format','gbrap','-video_size',w+'x'+h,'-i','pipe:0');
 const premul=window===bootR||window===bootL||window===backhand;
 const graph='[0:v]'+place+(base && !premul?'[im];[1:v]format=gbrap[bg];[bg][im][2:v]maskedmerge=planes=15':base?',format=gbrap16le,premultiply=inplace=1[im];[1:v]format=gbrap16le,premultiply=inplace=1[bg];[2:v]format=gbrap16le[m];[bg][im][m]maskedmerge=planes=15,unpremultiply=inplace=1':'')+',format=rgba,setsar=1/1[out]';
 const f=spawnSync('ffmpeg',[...args,'-filter_complex',graph,'-map','[out]','-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed',
  '-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],
  {input:base?matte(window,s):undefined,maxBuffer:32<<20});
 if(f.error||f.status)throw f.error||Error(f.stderr.toString());
 return srgb(f.stdout);
}
const work='shots/attack_3/v001/paint/K07/v004/layers-v002/';
const release='shots/attack_3/v001/keys/candidates/K07/v004/canvas/v002/astra_attack_3_K07_v004_';
for(const s of [2,1]){
 const dim=1024*s+'x'+768*s+'.png';
 let current;
 function add(label,src,x,y,a,b,mask){
  const data=layer(s,src,x,y,a,b,current,mask);
  current=(label==='full'?release:work+label+'-')+dim;
  save(current,data);
 }
 // Fit the v002 plate at 3/5. Register the two heels independently below the calf.
 add('pose',actor,64,78,1460,876);
 add('right',actor,66,79,1460,876,bootR);
 add('left',actor,61,77,1460,876,bootL);
 // The blade is registered to the idle guard-to-tip length. Register the two local ImageGen cels and paste the A face without scaling.
 add('blade',actor,55,73,1500,920,steel);
 add('grip',detail,461,287,1500,180,grip);
 add('free',free,234,264,1480,148,backhand);
 add('full',idle[s],25,16,0,0,head);
}
