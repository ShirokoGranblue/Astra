// Run at the project root after v007/check.py. All master PNGs remain untouched.
// node tools/trial-v001/s1-body-v001.mjs [new-review-folder]
import {spawnSync} from 'node:child_process'
import {readFileSync,existsSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'

const shot='shots/attack_3/v001'
const out=process.argv[2]??shot+'/review/s01_body_v001'
const base=shot+'/paint/S1/'
const pattern=v=>base+v+'/canvas/astra_S1_src_%04d_v001_2048x1536.png'
const raw=shot+'/raw/s01_t01/src_%04d.png'
const review='docs/review/trial/s1/v010/'
const verified=readFileSync(review+'checks.csv','utf8').trim().split(/\r?\n/).slice(1)
assert.equal(verified.length,32)
for(const line of verified){
 const [id,dims,...values]=line.split(',')
 const b=readFileSync(base+'v007/canvas/astra_S1_src_'+id+'_v001_'+dims+'.png')
 assert.equal(createHash('sha256').update(b).digest('hex'),values.at(-2))
}
const dest=id=>out+'/'+id+'.mp4'
const files=['original','previous','source','compare','reference','review']
for(const file of [...files.map(dest),out+'/contact.png']){
 if(existsSync(file))throw Error('Choose another output folder. File already exists '+file)
}
mkdirSync(out,{recursive:true})
function run(cmd,args){
 const p=spawnSync(cmd,args,{windowsHide:true,maxBuffer:8<<20})
 if(p.error||p.status)throw p.error??Error(p.stderr.toString().slice(-1700))
 return p.stdout
}
function ff(args){run('ffmpeg',['-nostdin','-v','error','-n','-filter_complex_threads','4',...args])}
const input=path=>['-framerate','24','-start_number','30','-t','0.666667','-i',path]
const background='gradients=s=2048x1536:r=24:seed=10:speed=0:t=radial:n=3:c0=0x35445f:c1=0x29354c:c2=0x182135:x0=896:y0=768:x1=2048:y1=1536'
const rgb='setsar=1,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p'
const layer=(i,tag)=>background+'[bg'+i+'];[bg'+i+']['+i+':v]overlay=shortest=1:format=rgb:alpha=straight'+tag
const label=(text,x,y,sz=26,color='0xe7edf6')=>"drawtext=fontfile='C\\:/Windows/Fonts/msyhbd.ttc':text='"+text+"':fontsize="+sz+':fontcolor='+color+':x='+x+':y='+y
function render(id,args,graph,w,h,count=16){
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
for(const [id,ver] of [['original','v007'],['previous','v006']]){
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
  '[new]crop=1024:1184:352:224'+panel+','+label('全身补绘   /   v007',42,14,26,'0x9de6d3')+'[b]',
  "[a][b]hstack=inputs=2:shortest=1,drawbox=x=959:y=0:w=2:h=ih:c=0x45536b:t=fill,"+label('0030 – 0045    /    24 fps','w-tw-40',17,21,'0xb2bdcf')+','+rgb
 ].join(';')
 render(ref?'reference':'compare',[...input(ref?raw:pattern('v006')),...input(pattern('v007'))],graph,1920,1080)
}
// A short, separate viewing copy. The player and the frame tables never use holds.
render('review',input(pattern('v007')),layer(0,',trim=end_frame=16,crop=1344:1184:0:224,'+rgb+',tpad=start=8:start_mode=clone:stop=12:stop_mode=clone,loop=loop=3:size=36:start=0,setpts=N/(24*TB)'),1344,1184,144)
const number=label("%{eif\\:n+30\\:d\\:4}",18,15,24,'0xb9dfdf')
ff([...input(pattern('v007')),'-filter_complex',layer(0,',crop=1344:1184:0:224,scale=588:518:flags=lanczos,'+number+',tile=4x4:padding=4:margin=6:color=0x121b2a'),'-frames:v','1','-update','1',out+'/contact.png'])
console.log('contact.png')
