// Fixed view during the recovery. Always draw the timecode before retiming.
import {ff,base,root} from './lib.mjs'
import {existsSync} from 'node:fs'
const review=root+'/review/s04_t01_v004/'
const files=[root+'/paint/S4/v005/canvas/astra_S4_src_%04d_v003_2048x1536.png',base+'/canvas/astra_S4_src_%04d_v004_2048x1536.png']
const tag=(text,x,y,size)=>"drawtext=fontfile='C\\:/Windows/Fonts/consolab.ttf':text='"+text+"':fontsize="+size+":fontcolor=white:box=1:boxcolor=0x101927@.83:boxborderw=7:x="+x+":y="+y
const crop=(i,view,label)=>'color=c=0x293247:s=2048x1536:r=24,format=rgb24[b'+i+'];[b'+i+']['+i+':v]overlay=shortest=1:format=rgb:alpha=straight,setsar=1,'+view+','+tag(label,17,16,22)+'[v'+i+'];'
const input=files.flatMap(f=>['-framerate','24','-start_number','48','-i',f])
function make(name,view,filters,exportArgs){
 if(existsSync(review+name))return
 const graph=crop(0,view,'v005')+crop(1,view,'v006')+'[v0][v1]hstack=shortest=1,'+tag('%{eif\\:n+48\\:d\\:4}',17,52,20)+filters
 ff(['-n','-filter_complex_threads','3',...input,'-filter_complex',graph,...exportArgs,review+name])
}
make('body.mp4','crop=560:480:634:390,scale=980:840:flags=lanczos',',settb=expr=1/6,setpts=N,fps=6,tpad=stop_mode=clone:stop=2,trim=end_frame=24,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',['-an','-c:v','libx264','-crf','12','-preset','fast','-threads','4','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart'])
make('body.png','crop=526:342:650:427',",select='eq(n,12)+eq(n,16)+eq(n,20)+eq(n,23)',tile=1x4:margin=4:padding=4:color=0x11192a",['-frames:v','1','-update','1'])
