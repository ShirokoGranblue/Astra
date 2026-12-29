// Run at the project root after v009/check.py. All master PNGs remain untouched.
// node tools/trial-v001/s1-wrist-v001.mjs [new-review-folder]
import {spawnSync} from 'node:child_process'
import {readFileSync,existsSync,mkdirSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'

const shot='shots/attack_3/v001'
const out=process.argv[2]??shot+'/review/s01_wrist_v001'
const base=shot+'/paint/S1/'
const pattern=v=>base+v+'/canvas/astra_S1_src_%04d_v001_2048x1536.png'
const raw=shot+'/raw/s01_t01/src_%04d.png'
const review='docs/review/trial/s1/v012/'
const verified=readFileSync(review+'checks.csv','utf8').trim().split(/\r?\n/).slice(1)
assert.equal(verified.length,144)
for(const line of verified){
 const [id,dims,...values]=line.split(',')
 const b=readFileSync(base+'v009/canvas/astra_S1_src_'+id+'_v001_'+dims+'.png')
 assert.equal(createHash('sha256').update(b).digest('hex'),values.at(-2))
}
const dest=id=>out+'/'+id+'.mp4'
const files=['original','previous','source','compare','reference','review']
for(const file of [...files.map(dest),out+'/contact.png',out+'/cuff.png']){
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
const old=shot+'/review/s01_body_v002'
copyFileSync(old+'/source.mp4',dest('source'))
copyFileSync(old+'/original.mp4',dest('previous'))
render('original',input(pattern('v009')),layer(0,','+rgb),2048,1536)
// Hold both comparison cameras still across 0030..0045. Only the
// approach and the high pose need reframing to keep the hand in view.
const y='502+137*(1-clip((n-18)/12,0,1))-105*clip((n-45)/12,0,1)'
const panel=",scale=924:976:flags=lanczos,format=rgb24,pad=960:1080:18:82:0x182135"
const crop="crop=324:342:532:'"+y+"'"
for(const ref of [false,true]){
 const left=ref?"[0:v]crop=228:240:614:'("+y+")*45/64'":'[old]'+crop
 const title=ref?'原片    /    动作参考':'修正前    /    v008'
 const graph=[
  ...ref?[]:[layer(0,'[old]')],layer(1,'[new]'),
  left+panel+','+label(title,34,25,30)+'[a]',
  '[new]'+crop+panel+','+label('修正后    /    v009',34,25,30,'0x9de6d3')+'[b]',
  "[a][b]hstack=inputs=2:shortest=1,drawbox=x=959:y=0:w=2:h=ih:c=0x45536b:t=fill,"+
    label("S1     /     %{eif\\:n\\:d\\:4}",'w-tw-34',28,25,'0xc1d4e0')+','+rgb
 ].join(';')
 render(ref?'reference':'compare',[...input(ref?raw:pattern('v008')),...input(pattern('v009'))],graph,1920,1080)
}
// Show the turn at 24 fps four times for a direct comparison. The
// continuous 72-frame files and the source PNGs contain no extra holds.
render('review',['-i',dest('compare')],'[0:v]trim=start_frame=30:end_frame=46,setpts=PTS-STARTPTS,tpad=start=6:start_mode=clone:stop=10:stop_mode=clone,loop=loop=3:size=32:start=0,setpts=N/(24*TB)',1920,1080,128)
const num=label("%{eif\\:n\\:d\\:4}",15,14,20,'0xc2eee4')
ff([...input(pattern('v009')),'-filter_complex',layer(0,',crop=1344:1232:0:172,scale=432:396:flags=lanczos,'+num+',tile=8x9:padding=4:margin=6:color=0x121b2a'),'-frames:v','1','-update','1',out+'/contact.png'])
const pair=(i,id,name,tint)=>'['+i+':v]format=rgb24,crop=204:104:623:600,scale=816:416:flags=lanczos,'+
 'pad=824:480:4:60:0x182135,'+label(name+"    /    %{eif\\:n+37\\:d\\:4}",22,14,26,tint)+',tile=1x2:padding=3:color=0x3b4b61['+id+']'
const start=v=>['-framerate','24','-start_number','37','-t','0.083333','-i',pattern(v)]
ff([...start('v008'),...start('v009'),'-filter_complex',[
 pair(0,'a','修正前','0xdfe4ed'),pair(1,'b','修正后','0x9de6d3'),'[a][b]hstack=inputs=2'
].join(';'),'-frames:v','1','-update','1',out+'/cuff.png'])
console.log('contact.png   cuff.png')
