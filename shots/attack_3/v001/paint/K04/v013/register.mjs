// Run from the Astra root. Register the ImageGen crop against both original K04 v011 canvases.
import {readFileSync, existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {crc32} from 'node:zlib';
import {dirname} from 'node:path';

const root='shots/attack_3/v001/keys/candidates/K04';
const patch=root+'/v013/astra_attack_3_K04_v013_imagegen.png';
const plate=(v,w)=>root+'/'+v+'/canvas/v001/astra_attack_3_K04_'+v+'_'+w+'x'+(w*3/4)+'.png';
const sha=b=>createHash('sha256').update(b).digest('hex');
for(const [file,hash] of [
 [patch,'73113247333fb8ae4aae76db8f776decf4e9fbcb4c8c4e91a8084d956fa77fa6'],
 [plate('v011',2048),'1c40b50d883ac4a49a372b8f7850ee9cb299a281286a863754661a484617a9ea'],
 [plate('v011',1024),'675571f185998589d24e3eb52fbcfa1f741486bd18b346e3303d5ccaaf97b0fe']
]) if(sha(readFileSync(file))!==hash)throw Error('Input changed: '+file);

function ff(args,input){
 const p=spawnSync('ffmpeg',['-v','error','-nostdin',...args],{input,maxBuffer:32<<20});
 if (p.error||p.status)throw p.error||Error(p.stderr.toString());
 return p.stdout;
}
function rgba(src,filter='null'){
 return ff(['-i',src,'-vf',filter,'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1']);
}
function png(buf,w){
 const result=ff(['-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+3*w/4,'-i','pipe:0',
  '-frames:v','1','-c:v','png','-pred','mixed','-pix_fmt','rgba','-f','image2pipe','pipe:1'],buf);
 const tag=Buffer.alloc(13);
 tag.writeUInt32BE(1);tag.write('sRGB',4);
 tag.writeUInt32BE(crc32(tag.subarray(4,9)),9);
 return Buffer.concat([result.subarray(0,33),tag,result.subarray(33)]);
}

const hand=rgba(patch,'scale=1400:1050:flags=area');
// [y, left, right] in 1024 coordinates. The second narrow window removes the old
// isolated fingertip below the handle, leaving the wrist and its outline alone.
const rows=[
 [251,310,315],[252,308,317],[254,306,321],[255,303,324],[258,302,327],
 [260,301.4,329],[263,301.3,332.7],[266,301.5,333.5],[269,302,333.5],
 [271,304,332.5],[273,307,329],[275,310,326],[276,314,323]
];
const fleck=[[275.5,327,328],[277,326,330.5],[280,326,330.5],[282,326.5,329]];
function weight(x,y,bounds,ramp){
 if(y<=bounds[0][0]||y>=bounds.at(-1)[0])return 0;
 const i=bounds.findIndex(r=>r[0]>y);
 const [y0,l0,r0]=bounds[i-1],[y1,l1,r1]=bounds[i],t=(y-y0)/(y1-y0);
 const dist=Math.min(x-l0-t*(l1-l0),r0+t*(r1-r0)-x,y-bounds[0][0],bounds.at(-1)[0]-y);
 const u=Math.min(1,Math.max(0,dist/ramp));
 return u*u*(3-2*u);
}
function register(s){
 const w=1024*s,n=10/s,frame=rgba(plate('v011',w));
 for(let j=251*s;j<282*s;j++)for(let i=301*s;i<334*s;i++){
  const k=4*(j*w+i),diff=[0,0,0];
  // Integrate the local matte on a 10-sample grid. Keep v011's alpha unconditionally.
  for(let v=0;v<n;v++)for(let u=0;u<n;u++){
   const xx=i*n+u,yy=j*n+v,x=(xx+.5)/10,y=(yy+.5)/10;
   const a=Math.max(weight(x,y,rows,1.55),weight(x,y,fleck,1));
   if(!a)continue;
   // The generated wrist contour sits 1 px left of the old one below the grip.
   const h=4*((yy-2100)*1400+xx-2500-(y>275.5&&x>326?10:0));
   const r=hand[h],g=hand[h+1],b=hand[h+2];
   // Match local midtones of the original graphite glove, skin and indigo grip.
   const line=Math.min(16,Math.max(0,(210-g)*0.37));
   const adjust=(r>g+20&&r>b+10)?[3+line,6+line,4+line]:b<150?(b-g<30?[12,12,13]:[7,7,4]):[0,1,1];
   const opacity=a*Math.min(1,hand[h+3]/250);
   for(let c=0;c<3;c++)diff[c]+=opacity*(hand[h+c]-adjust[c]-frame[k+c]);
  }
  for(let c=0;c<3;c++)frame[k+c]=Math.max(0,Math.min(255,Math.round(frame[k+c]+diff[c]/(n*n))));
 }
 return png(frame,w);
}
for(const s of [2,1]){
 const w=1024*s;
 const file=plate('v013',w);
 const out=register(s);
 mkdirSync(dirname(file),{recursive:true});
 if(!existsSync(file))writeFileSync(file,out,{flag:'wx'});
 else if(!readFileSync(file).equals(out))throw Error('Choose another version: '+file);
 console.log(file,sha(out));
}
