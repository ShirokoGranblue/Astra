// From the project root: node tools/trial-v001/s1-preview-v001.mjs [new-review-folder]
// This preview uses the approved artwork register, never the gray video frames.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { strict as assert } from 'node:assert';

const shot = 'shots/attack_3/v001';
const output = process.argv[2] ?? shot + '/review/s01_motion_v001';
const directory = shot + '/paint/S1/v004/canvas';
const doc = 'docs/review/trial';
const pad = n => String(n).padStart(4,'0');
const hash = data => createHash('sha256').update(data).digest('hex');
const csv = file => readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(1).map(line => line.split(','));
const beats = csv(doc + '/v008/timing.csv').filter(r => r[0]==='attack_3').slice(0,6);
assert.deepEqual(beats.map(r => [Number(r[2]), Number(r[3])]), [[0,1],[1,2],[3,2],[5,2],[7,1],[8,1]]);
const selected = csv(shot + '/pick/attack_3_v011_key_selection.csv');
assert.deepEqual(selected.find(r => r[0]==='K04').slice(1,4),['7','v013','selected']);
assert.equal(selected.find(r => r[0]==='K05')[1],'8');
const rows = csv(doc + '/s1/v006/checks.csv');
assert.equal(rows.length,144);

// Exactly 14 intervals to the high pose. K04 covers both halves of the last beat.
const original = Array.from({length:72}, (_,i)=>i);
const action = [0,14,19,23,26,28,30,32,34,37,40,44,48,53,71,71];
assert.equal(action.indexOf(71),Number(beats[4][2])*2);
assert.equal(action.length,Number(beats[5][2])*2);
const round = [...Array(24).fill(0), ...action, ...Array(32).fill(71)];
const variants = [
  {id:'original',width:2048,rate:24,seq:original},
  {id:'battle',width:1024,rate:48,seq:[...round,...round,...round]}
];
for(const file of ['original.mp4','battle.mp4','exposures.csv']){
  if(existsSync(output+'/'+file)) throw Error('Choose a new preview directory: '+output);
}
const frames = new Map();
for(const [n,size,...values] of rows){
  const file = directory+'/astra_S1_src_'+n+'_v001_'+size+'.png';
  const png = readFileSync(file);
  const [w,h]=size.split('x').map(Number);
  assert.equal(png.readUInt32BE(16),w);
  assert.equal(png.readUInt32BE(20),h);
  assert.equal(png.readUInt16BE(24),0x0806);
  assert.equal(hash(png),values.at(-2),file);
  frames.set(size+'/'+n,png);
}
assert.equal(frames.size,144);
mkdirSync(output,{recursive:true});
function run(cmd,args,input){
  const p=spawnSync(cmd,args,{input,maxBuffer:32<<20,windowsHide:true});
  if(p.error || p.status!==0)throw p.error ?? Error(p.stderr.toString());
  return p.stdout;
}
const map=['clip,frame,pts_s,round,phase,action_beat,source_frame'];
for(const {id,width,rate,seq} of variants){
  const size=width+'x'+width*3/4;
  const dest=output+'/'+id+'.mp4';
  const buf=Buffer.concat(seq.map(n=>frames.get(size+'/'+pad(n))));
  const filter=[
    'gradients=s='+size+':r='+rate+':seed=10:speed=0:t=radial:n=3:c0=0x35445f:c1=0x29354c:c2=0x182135:x0='+width*7/16+':y0='+width*3/8+':x1='+width+':y1='+width*3/4+'[BG]',
    '[BG][0:v]overlay=shortest=1:format=rgb:alpha=straight,setsar=1,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p'
  ].join(';');
  run('ffmpeg',['-v','error','-n','-nostdin','-f','image2pipe','-framerate',String(rate),'-c:v','png','-i','pipe:0',
    '-filter_complex',filter,'-an','-c:v','libx264','-threads','6','-preset','medium','-tune','animation',
    '-crf','10','-g',String(rate*1.5),'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-movflags','+faststart','-video_track_timescale','48000',dest],buf);
  const stats=JSON.parse(run('ffprobe',['-v','error','-count_frames','-show_streams','-show_entries',
    'frame=pts_time','-of','json',dest]));
  assert.equal(stats.streams.length,1);
  const stream=stats.streams[0];
  assert.equal(stream.codec_name,'h264');
  assert.equal(stream.width,width);
  assert.equal(stream.height,width*3/4);
  assert.equal(stream.avg_frame_rate,rate+'/1');
  assert.equal(Number(stream.nb_read_frames),seq.length);
  assert.equal(Number(stream.duration),seq.length/rate);
  for(const [i,n] of seq.entries()){
    assert.ok(Math.abs(Number(stats.frames[i].pts_time)-i/rate)<.000001);
    const j=i%round.length, once=id==='original';
    const phase=once?'original':j<24?'before':j<38?'lift':j<40?'K04':'after';
    const beat=once||j<24||j>=40?'':(j-24)/2;
    map.push([id,i,(i/rate).toFixed(6),1+Math.floor(i/round.length),phase,beat,pad(n)].join(','));
  }
  console.log(dest,size,seq.length,stream.avg_frame_rate,stream.duration,hash(readFileSync(dest)));
}
writeFileSync(output+'/exposures.csv',map.join('\n')+'\n',{flag:'wx'});
