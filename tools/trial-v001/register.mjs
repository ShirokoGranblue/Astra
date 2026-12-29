// From the Astra root, node tools/trial-v001/register.mjs. Two stills, one shared scale.
// Displacement in source pixels. The B top margin contains 1/255 alpha specks.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { crc32 } from 'node:zlib';
import { createHash } from 'node:crypto';

const stills = process.argv.includes('--v002')
  ? JSON.parse(readFileSync(new URL('./review-v002.json',import.meta.url),'utf8')).map(s=>[s.file,s.dx,s.dy,s.sha])
  : [
  ['shots/idle/v001/keys/candidates/K05/v001/astra_idle_K05_v001_imagegen.png', -1, 0, 'f25c6f83424d316aa06e59ebb34d10946cfa0eecd2e0ba3ea923a6e39d49aea7'],
  ['refs/masters/B/v004/astra_low_health_B_v004_imagegen.png', 3, -28, '3f9d4208f5ae3b56d710205015d3bed5f5b3cf8c719213953f815717a8dc7139'],
];
const digest = b => createHash('sha256').update(b).digest('hex');
function srgb(buf) {
  for (let p=8;p<buf.length;p+=buf.readUInt32BE(p)+12) {
    const tag = buf.toString('ascii',p+4,p+8);
    if (tag==='sRGB') return buf;
    if (tag==='IDAT') break;
  }
  const chunk=Buffer.alloc(13);
  chunk.writeUInt32BE(1);
  chunk.write('sRGB',4);
  chunk.writeUInt32BE(crc32(chunk.subarray(4,9)),9);
  return Buffer.concat([buf.subarray(0,33),chunk,buf.subarray(33)]);
}
for(const [file,dx,dy,expected] of stills) {
  const src = readFileSync(file);
  if(digest(src)!==expected || src.readUInt32BE(16)!==1448 || src.readUInt32BE(20)!==1086) throw Error('Recheck '+file);
  const align = [
    ['crop',1448-Math.abs(dx),1086-Math.abs(dy),Math.max(-dx,0),Math.max(-dy,0)],
    ['pad',1448,1086,Math.max(dx,0),Math.max(dy,0),'color=black@0']
  ].map(([filter,...parts])=>filter+'='+parts.join(':'));
  for(const w of [2048,1024]) {
    const dims=w+'x'+(w*3/4);
    const filters=[...align,'format=gbrap16le','premultiply=inplace=1','scale='+w+':-1:flags=area',
        'unpremultiply=inplace=1','format=rgba','setsar=1/1'];
    const p=spawnSync('ffmpeg',['-nostdin','-v','error','-i','pipe:0','-frames:v','1','-vf',filters.join(','),
      '-pix_fmt','rgba','-c:v','png','-pred','mixed','-color_range','pc','-colorspace','rgb',
      '-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],{input:src,maxBuffer:24<<20});
    if(p.error || p.status) throw p.error || Error(p.stderr.toString());
    const data=srgb(p.stdout);
    const out=dirname(file)+'/canvas/v001/'+file.split('/').pop().replace('_imagegen.png','_'+dims+'.png');
    mkdirSync(dirname(out),{recursive:true});
    if(!existsSync(out)) writeFileSync(out,data,{flag:'wx'});
    else if(!readFileSync(out).equals(data)) throw Error('Use a new version for '+out);
    console.log(out,digest(data));
  }
}
