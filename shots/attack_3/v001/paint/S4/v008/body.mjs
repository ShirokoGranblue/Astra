// Read all 72 drawings at half speed, one PNG per video frame.
import {ff,base,root} from './lib.mjs'
import {existsSync,mkdirSync} from 'node:fs'
const review=root+'/review/s04_t01_v006/'
mkdirSync(review,{recursive:true})
const viewBox='crop=720:630:560:334'
const files=[root+'/paint/S4/v007/canvas/astra_S4_src_%04d_v005_2048x1536.png',base+'/canvas/astra_S4_src_%04d_v006_2048x1536.png']
const tag=(text,x,y,size)=>"drawtext=fontfile='C\\:/Windows/Fonts/consolab.ttf':text='"+text+"':fontsize="+size+":fontcolor=white:box=1:boxcolor=0x101927@.83:boxborderw=7:x="+x+":y="+y
const crop=(i,view,label)=>'color=c=0x293247:s=2048x1536:r=12,format=rgb24[b'+i+'];[b'+i+']['+i+':v]overlay=shortest=1:format=rgb:alpha=straight,setsar=1,'+view+','+tag(label,17,16,22)+'[v'+i+'];'
const input=files.flatMap(f=>['-framerate','12','-start_number','0','-i',f])
function make(name,view,filters,exportArgs){
 if(existsSync(review+name))return
 const graph=crop(0,view,'v007')+crop(1,view,'v008')+'[v0][v1]hstack=shortest=1,'+tag('%{eif\\:n\\:d\\:4}',17,52,20)+filters
 ff(['-n','-filter_complex_threads','3',...input,'-filter_complex',graph,...exportArgs,review+name])
}
make('body.mp4',viewBox+',scale=960:840:flags=lanczos',',trim=end_frame=72,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',['-an','-r','12','-frames:v','72','-c:v','libx264','-crf','12','-preset','fast','-threads','4','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart'])
make('body.png',viewBox,",select='eq(n,18)+eq(n,32)+eq(n,44)+eq(n,60)+eq(n,71)',tile=1x5:margin=4:padding=4:color=0x11192a",['-frames:v','1','-update','1'])
make('legs.mp4','crop=640:620:592:762'+',scale=832:806:flags=lanczos',',trim=end_frame=72,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',['-an','-r','12','-frames:v','72','-c:v','libx264','-crf','12','-preset','fast','-threads','4','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart'])
make('legs.png','crop=640:620:592:762',",select='eq(n,0)+eq(n,13)+eq(n,20)+eq(n,38)+eq(n,71)',tile=1x5:margin=4:padding=4:color=0x11192a",['-frames:v','1','-update','1'])
