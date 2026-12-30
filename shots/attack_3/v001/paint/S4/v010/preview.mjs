// 24 fps scene and review views. Half speed exposes each new drawing twice.
import {root,base,ff,frames} from './lib.mjs'
import {existsSync,mkdirSync} from 'node:fs'
const review=root+'/review/s04_t01_v008/'
const files=base+'/canvas/astra_S4_src_%04d_v008_2048x1536.png'
mkdirSync(review,{recursive:true})
const rgb='color=c=0x293247:s=2048x1536:r=24,format=rgb24[b];[b][0:v]overlay=shortest=1:format=rgb:alpha=straight,setsar=1'
const toYuv=',scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p'
const codec=['-an','-c:v','libx264','-crf','14','-preset','fast','-threads','4','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart']
const draw=(text,x=19,y=16,fs=24)=>"drawtext=fontfile='C\\:/Windows/Fonts/consolab.ttf':text='"+text+"':fontsize="+fs+":fontcolor=white:box=1:boxcolor=0x0c1526@0.75:boxborderw=8:x="+x+":y="+y
const num=draw('%{eif\\:n\\:d\\:4}')
const make=(name,graph,args=[],isMP4=true,input=files)=>{
 if(existsSync(review+name))return
 ff(['-n','-filter_complex_threads','3','-framerate','24','-i',input,...args,'-filter_complex',graph,...(isMP4?codec:['-frames:v','1','-update','1']),review+name])
 console.log(name)
}
make('normal.mp4',rgb+toYuv)
make('half.mp4',rgb+',settb=expr=1/24,setpts=2*N,fps=24,tpad=stop_mode=clone:stop=3,trim=end_frame=144'+toYuv)
const sourceGraph=rgb+',scale=960:720:flags=area,'+draw('S4  /  REDRAW')+'[p];[1:v]crop=1440:1080:240:0,scale=960:720:flags=area,setsar=1,format=rgb24,'+draw('SOURCE')+'[r];[r][p]hstack=inputs=2:shortest=1,'+draw('%{eif\\:n\\:d\\:4}',919,650,32)+',settb=expr=1/24,setpts=2*N,fps=24,tpad=stop_mode=clone:stop=3,trim=end_frame=144'+toYuv
const original=['-i',root+'/takes/s04_t01.mp4']
make('compare.mp4',sourceGraph,original)
// Preserve the very small motion near rest independently of the prior
// frames on the source comparison. The animation and its timing are unchanged.
if(!existsSync(review+'source.mp4')){
 const high=codec.slice()
 high[high.indexOf('-crf')+1]='8'
 ff(['-n','-filter_complex_threads','3','-framerate','24','-i',files,...original,'-filter_complex',sourceGraph,...high,'-bf','0','-g','12','-force_key_frames','expr:gte(n,140)',review+'source.mp4'])
 console.log('source.mp4')
}
make('wrist.mp4',rgb+",crop=664:512:565:594,scale=1328:1024:flags=lanczos,"+num+",trim=start_frame=31:end_frame=58,setpts=(PTS-STARTPTS)*4,tpad=stop_mode=clone:stop=3,fps=24,trim=end_frame=108"+toYuv)
const subset=arr=>",select='"+arr.map(i=>'eq(n,'+i+')').join('+')+"'"
const tile=(cols,rows)=>',tile='+cols+'x'+rows+':padding=4:margin=5:color=0x11192a'
const choose=[0,8,12,16,18,20,22,24,26,29,33,38,44,50,60,71]
const twice=',settb=expr=1/24,setpts=2*N,fps=24,tpad=stop_mode=clone:stop=3,trim=end_frame=144'
const old=root+'/paint/S4/v008/canvas/astra_S4_src_%04d_v006_2048x1536.png'
const args=['-framerate','24','-i',old]
function versions(view,rest=false,playing=false){
 const prev=rgb.replaceAll('[b]','[o]').replace('[0:v]','[1:v]')
 const left=prev+view+','+draw(rest?'A   /   K13':'S4   /   v008')+'[before]'
 const right=rgb+view+','+draw('S4   /   v010')+'[after]'
 // Stamp the source index before any trim, selection or speed change.
 return left+';'+right+';[before][after]hstack=inputs=2:shortest=1,'+draw(rest&&!playing?'0071':'%{eif\\:n\\:d\\:4}',playing?1268:20,63,23)
}
make('before-after.mp4',versions(',scale=960:720:flags=area')+twice+toYuv,args)
make('neck.mp4',versions(',crop=590:488:704:256,scale=944:780:flags=lanczos')+twice+toYuv,args)
// The only appearance of the original idle is the left-hand reference.
// The idle master is a separate, still reference panel in this video.
make('idle.mp4',versions(',crop=1664:1272:156:156,scale=1248:954:flags=area',true,true)+twice+toYuv,['-framerate','24','-loop','1','-i',frames.K13.hi])
make('rest.png',versions(',crop=1256:1196:168:204,scale=942:898:flags=area',true),['-framerate','24','-i',frames.K13.hi],false,files.replace('%04d','0071'))
make('ink.png',rgb+',crop=728:644:456:290,'+num+subset([52,56,60,62,64,66,68,70,71])+tile(3,3),[],false)
const settle=',trim=start_frame=52:end_frame=72,settb=expr=1/24,setpts=4*N,tpad=stop_mode=clone:stop=4,fps=6,trim=end_frame=20'
make('return.mp4',versions(',crop=1664:1272:156:156,scale=960:734:flags=area')+settle+toYuv,args)
make('detail.png',versions(',crop=1040:900:456:216')+subset([0,12,20])+tile(1,3),args,false)
make('landing.png',rgb+',crop=1472:1260:144:156,scale=736:630:flags=area,'+num+subset([56,60,64,68,70,71])+tile(3,2),[],false)
make('wings.mp4',rgb+',crop=1112:680:266:208,scale=1668:1020:flags=lanczos,'+num+twice+toYuv)
make('wing-pose.png',rgb+',crop=1000:564:320:262,scale=525:296:flags=area,'+num+subset([0,9,15,18,19,20,21,22,23,24,25,27,31,40,51,71])+tile(4,4),[],false)
make('neck.png',rgb+',crop=466:392:774:310,'+num+subset([12,15,17,19,20,21,22,23,24,26,29,33])+tile(4,3),[],false)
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
