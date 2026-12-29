// Playback comparison and registration strip for the S1 motion review, v003.
// Both views are synchronous, at the source 24 fps. Crop only the review.
import { spawnSync } from 'node:child_process'
import { strict as assert } from 'node:assert'
const out='shots/attack_3/v001/review/s01_motion_v003/'
const src='shots/attack_3/v001/paint/S1/'
function run(tool,params){
 const r=spawnSync(tool,params,{windowsHide:true,encoding:'utf8'})
 if (r.error || r.status) throw r.error || Error(r.stderr)
 return r.stdout
}
const tint='0x182135',aqua='0x99e5d7',ivory='0xf3f4ff',gray='0xb9c5dc',gold='0xffd58c'
const label=(text,x,y,size,color=ivory,when='1')=>
 "drawtext=fontfile='C\\:/Windows/Fonts/msyhbd.ttc':text='"+text+"':x="+x+":y="+y+":fontsize="+size+":fontcolor="+color+":enable='"+when+"'"
const inputs=(n)=>['v005','v006'].flatMap(ver=>['-framerate','24','-start_number',String(n),'-i',src+ver+'/canvas/astra_S1_src_%04d_v001_2048x1536.png'])
const shifts = Array.from({length:20},(_,i)=>{
 const mod='mod(n,36)'
 const when=i===0?'lt('+mod+',7)':i===19?'gte('+mod+',25)':'eq('+mod+','+(6+i)+')'
 return label('00'+(28+i),'(w-text_w)/2',1019,36,i>=5 && i<=17?gold:ivory,when)
})
const v= [
 ...[0,1].map(i=>'['+i+':v]trim=end_frame=20,crop=300:380:562:448[art'+i+'];color=c=0x253049:s=300x380:r=24,format=rgb24[bg'+i+'];[bg'+i+'][art'+i+']overlay=shortest=1:format=rgb:alpha=straight,scale=720:912:flags=lanczos,setsar=1[cut'+i+']'),
 '[cut0][cut1]hstack=inputs=2,tpad=start=6:start_mode=clone:stop=10:stop_mode=clone,loop=loop=2:size=36:start=0,setpts=N/24/TB,'+
 [
 'format=rgb24','pad=1440:1080:0:84:'+tint,
 'drawbox=x=718:y=84:w=4:h=912:color='+tint+':t=fill',
 label('修正前',34,24,34,ivory),label('v002',582,30,27,gray),
 label('修正后',754,24,34,aqua),label('v003',1302,30,27,aqua),
 label('S1   /   右臂配色',34,1023,28,gray),...shifts,
 label('原速   ·   24 fps',1200,1023,28,gray),
 'scale=in_range=full:out_range=tv:out_color_matrix=bt709','format=yuv420p'
 ].join(',')
].join(';')
const name=out+'arm-compare.mp4'
run('ffmpeg',['-v','error','-nostdin','-n',...inputs(28),'-filter_complex',v,
 '-an','-c:v','libx264','-preset','medium','-tune','animation','-threads','6',
 '-crf','10','-g','36','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
 '-movflags','+faststart','-video_track_timescale','48000',name])
const stat=JSON.parse(run('ffprobe',['-v','error','-count_frames','-show_streams','-show_entries','frame=pts_time','-of','json',name]))
assert.equal(+stat.streams[0].nb_read_frames,108)
assert.equal(stat.streams[0].avg_frame_rate,'24/1')
assert.equal(+stat.streams[0].duration,4.5)
for(const [i,frame] of stat.frames.entries()) assert.ok(Math.abs(+frame.pts_time-i/24)<1e-6)
console.log(name,stat.frames.length)
const strip=[
 ...[0,1].map(i=>'['+i+':v]select=\'eq(n,0)+eq(n,2)+eq(n,4)+eq(n,5)+eq(n,6)+eq(n,7)+eq(n,8)+eq(n,11)+eq(n,12)\',trim=end_frame=9,crop=264:216:584:512,format=rgb24,tile=9x1:padding=4:color='+tint+'[side'+i+']'),
 '[side0][side1]vstack=inputs=2,'+[
 'pad=2528:508:106:60:'+tint,
 'drawbox=x=0:y=275:w=iw:h=3:color='+tint+':t=fill',
 label('修正前',18,153,23,ivory),label('修正后',18,369,23,aqua),
 ...Array.from({length:9},(_,i)=>label('00'+[33,35,37,38,39,40,41,44,45][i],207+i*268,18,25,i===0||i===8?gray:aqua))
 ].join(',')
].join(';')
run('ffmpeg',['-v','error','-nostdin','-n',...inputs(33),'-filter_complex',strip,'-frames:v','1','-update','1',out+'arm.png'])
console.log(out+'arm.png')
