// Run at the project root after v008/check.py. All master PNGs remain untouched.
// node tools/trial-v001/s1-body-v002.mjs [new-review-folder]
import {spawnSync} from 'node:child_process'
import {readFileSync,existsSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'

const shot='shots/attack_3/v001'
const out=process.argv[2]??shot+'/review/s01_body_v002'
const base=shot+'/paint/S1/'
const pattern=v=>base+v+'/canvas/astra_S1_src_%04d_v001_2048x1536.png'
const raw=shot+'/raw/s01_t01/src_%04d.png'
const review='docs/review/trial/s1/v011/'
const verified=readFileSync(review+'checks.csv','utf8').trim().split(/\r?\n/).slice(1)
assert.equal(verified.length,144)
for(const line of verified){
 const [id,dims,...values]=line.split(',')
 const b=readFileSync(base+'v008/canvas/astra_S1_src_'+id+'_v001_'+dims+'.png')
 assert.equal(createHash('sha256').update(b).digest('hex'),values.at(-2))
}
const dest=id=>out+'/'+id+'.mp4'
const files=['original','previous','source','compare','reference','review']
for(const file of [...files.map(dest),out+'/contact.png',out+'/joins.png']){
 if(existsSync(file))throw Error('Choose another output folder. File already exists '+file)
}
mkdirSync(out,{recursive:true})
function run(cmd,args){
 const p=spawnSync(cmd,args,{windowsHide:true,maxBuffer:8<<20})
 if(p.error||p.status)throw p.error??Error(p.stderr.toString().slice(-1700))
 return p.stdout
}
function ff(args){run('ffmpeg',['-nostdin','-v','error','-n','-filter_complex_threads','4',...args])}
const input=path=>['-framerate','24','-start_number','0','-t','3','-i',path]
const background='gradients=s=2048x1536:r=24:seed=10:speed=0:t=radial:n=3:c0=0x35445f:c1=0x29354c:c2=0x182135:x0=896:y0=768:x1=2048:y1=1536'
const rgb='setsar=1,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p'
const layer=(i,tag)=>background+'[bg'+i+'];[bg'+i+']['+i+':v]overlay=shortest=1:format=rgb:alpha=straight'+tag
const label=(text,x,y,sz=26,color='0xe7edf6')=>"drawtext=fontfile='C\\:/Windows/Fonts/msyhbd.ttc':text='"+text+"':fontsize="+sz+':fontcolor='+color+':x='+x+':y='+y
function render(id,args,graph,w,h,count=72){
 const file=dest(id)
 ff([...args,'-filter_complex',graph,'-an','-frames:v',String(count),'-c:v','libx264','-threads','6','-preset','fast','-crf','10','-tune','animation',
 '-g','12','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-video_track_timescale','48000',file])
 const stats=JSON.parse(run('ffprobe',['-v','error','-count_frames','-show_streams','-show_entries','frame=pts_time','-of','json',file]))
 assert.equal(stats.streams.length,1)
 const v=stats.streams[0]
 assert.deepEqual([v.codec_name,v.width,v.height,v.avg_frame_rate,+v.nb_read_frames],['h264',w,h,'24/1',count])
 assert.ok(Math.abs(+v.duration-count/24)<.000001)
 assert.equal(stats.frames.length,count)
 stats.frames.forEach((f,i)=>assert.ok(Math.abs(+f.pts_time-i/24)<.000001))
 console.log(id,w,h,v.duration,count,'24 fps')
}
for(const [id,ver] of [['original','v008'],['previous','v006']]){
 render(id,input(pattern(ver)),layer(0,','+rgb),2048,1536)
}
render('source',input(raw),'[0:v]'+rgb,1920,1080)
// 16:9 source was a centred 1440x1080 render within a 1920x1080 frame.
// Crop both columns to the same body scale. Full blades are in the single views.
for(const ref of [false,true]){
 const left=ref?'[0:v]crop=720:832:488:158':'[old]crop=1024:1184:352:224'
 const panel=',scale=880:1018:flags=lanczos,format=rgb24,pad=960:1080:40:58:0x182135'
 const title=ref?'原片   /   逐帧参考':'旧版   /   v006'
 const graph=[
  ...ref?[]:[layer(0,'[old]')],layer(1,'[new]'),
  left+panel+','+label(title,42,14)+'[a]',
  '[new]crop=1024:1184:352:224'+panel+','+label('全身补绘   /   v008',42,14,26,'0x9de6d3')+'[b]',
  "[a][b]hstack=inputs=2:shortest=1,drawbox=x=959:y=0:w=2:h=ih:c=0x45536b:t=fill,"+label('0000 – 0071    /    24 fps','w-tw-40',17,21,'0xb2bdcf')+','+rgb
 ].join(';')
 render(ref?'reference':'compare',[...input(ref?raw:pattern('v006')),...input(pattern('v008'))],graph,1920,1080)
}
// One continuous pass, with unchanged timing and a tighter, fixed crop.
render('review',input(pattern('v008')),layer(0,',crop=1344:1232:0:172,'+rgb),1344,1232)
const number=label("%{eif\\:n\\:d\\:4}",19,16,21,'0xc2eee4')
const writeSheet=(filter,file)=>ff([...input(pattern('v008')),'-filter_complex',layer(0,filter),'-frames:v','1','-update','1',out+'/'+file])
writeSheet(',crop=1344:1232:0:172,scale=432:396:flags=lanczos,'+number+',tile=8x9:padding=4:margin=6:color=0x121b2a','contact.png')
// Draw labels before selecting the two four-frame windows so n is the source index.
const tag=label("%{eif\\:n\\:d\\:4}",22,20,26,'0xf4f7ff')+','+
 label('v007',110,23,21,'0x9de6d3')+":enable='between(n,30,45)',"+
 label('v008',110,23,21,'0xc0cbe5')+":enable='not(between(n,30,45))'"
writeSheet(',crop=1344:1232:0:172,scale=672:616:flags=lanczos,'+tag+
 ",select='between(n,28,31)+between(n,44,47)',tile=4x2:padding=5:margin=8:color=0x121b2a",'joins.png')
console.log('contact.png   joins.png')
