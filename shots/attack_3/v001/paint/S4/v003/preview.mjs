// Independent 24 fps proofs. Each source instant is exposed once or twice.
import {root,base,ff} from './lib.mjs'
import {existsSync} from 'node:fs'
const review=root+'/review/s04_t01_v001/'
const files=base+'/canvas/astra_S4_src_%04d_v001_2048x1536.png'
const rgb='color=c=0x293247:s=2048x1536:r=24,format=rgb24[b];[b][0:v]overlay=shortest=1:format=rgb:alpha=straight,setsar=1'
const toYuv=',scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p'
const codec=['-an','-c:v','libx264','-crf','14','-preset','fast','-threads','4','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart']
const draw=(text,x=19,y=16,fs=24)=>"drawtext=fontfile='C\\:/Windows/Fonts/consolab.ttf':text='"+text+"':fontsize="+fs+":fontcolor=white:box=1:boxcolor=0x0c1526@0.75:boxborderw=8:x="+x+":y="+y
const num=draw('%{eif\\:n\\:d\\:4}')
const make=(name,graph,args=[],isMP4=true)=>{
 if(existsSync(review+name))return
 ff(['-n','-filter_complex_threads','3','-framerate','24','-i',files,...args,'-filter_complex',graph,...(isMP4?codec:['-frames:v','1','-update','1']),review+name])
 console.log(name)
}
make('normal.mp4',rgb+toYuv)
make('half.mp4',rgb+',settb=expr=1/24,setpts=2*N,fps=24,tpad=stop_mode=clone:stop=3,trim=end_frame=144'+toYuv)
make('compare.mp4',rgb+',scale=960:720:flags=area,'+draw('S4  /  REDRAW')+'[p];[1:v]crop=1440:1080:240:0,scale=960:720:flags=area,setsar=1,format=rgb24,'+draw('SOURCE')+'[r];[r][p]hstack=inputs=2:shortest=1,'+draw('%{eif\\:n\\:d\\:4}',919,650,32)+',settb=expr=1/24,setpts=2*N,fps=24,tpad=stop_mode=clone:stop=3,trim=end_frame=144'+toYuv,['-i',root+'/takes/s04_t01.mp4'])
make('wrist.mp4',rgb+",crop=664:512:565:594,scale=1328:1024:flags=lanczos,"+num+",trim=start_frame=31:end_frame=58,setpts=(PTS-STARTPTS)*4,tpad=stop_mode=clone:stop=3,fps=24,trim=end_frame=108"+toYuv)
const subset=arr=>",select='"+arr.map(i=>'eq(n,'+i+')').join('+')+"'"
const tile=(cols,rows)=>',tile='+cols+'x'+rows+':padding=4:margin=5:color=0x11192a'
const choose=[0,6,12,18,23,28,33,38,40,42,44,46,49,54,62,71]
make('contact.png',rgb+",crop=1664:1272:156:156,scale=528:404:flags=area,"+num+subset(choose)+tile(4,4),[],false)
make('all.png',rgb+",crop=1664:1272:156:156,scale=312:238:flags=area,"+draw('%{eif\\:n\\:d\\:4}',11,10,16)+tile(8,9),[],false)
make('joins.png',rgb+",crop=1664:1272:156:156,scale=616:470:flags=area,"+num+subset([0,1,2,69,70,71])+tile(3,2),[],false)
make('grip.png',rgb+",crop=540:384:606:656,"+num+subset([36,39,40,41,42,43,44,45,46,47,48,50])+tile(4,3),[],false)
make('feet.png',rgb+",crop=504:220:656:1160,drawbox=x=0:y=184:w=504:h=1:c=0x98ffda:t=fill,"+num+subset([0,8,18,25,34,39,43,44,45,49,65,71])+tile(3,4),[],false)
make('tip.png',rgb+",crop=864:216:464:1160,drawbox=x=0:y=184:w=864:h=1:c=0x98ffda:t=fill,"+num+subset([40,41,42,43,44,45,46,47])+tile(2,4),[],false)
make('join.mp4',rgb+','+num+subset([...Array.from({length:10},(_,i)=>i),...Array.from({length:10},(_,i)=>i+62)])+',settb=expr=1/24,setpts=N*4,fps=24,tpad=start_mode=clone:start=8:stop_mode=clone:stop=13,trim=end_frame=96'+toYuv)
make('gray.png',rgb.replace('293247','808080')+',scale=560:420:flags=area'+subset([0,9,18,29,36,41,44,46,50,56,64,71])+tile(3,4),[],false)
for (const [key,color] of [['light','d9dad1'],['dark','172033'],['white','ffffff'],['black','000000']]){
 make(key+'.png',rgb.replace('293247',color)+",scale=560:420:flags=area"+subset([0,9,18,29,36,41,44,46,50,56,64,71])+tile(3,4),[],false)
}
