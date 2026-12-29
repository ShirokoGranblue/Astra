// S3 v004 is a read-only reference from the adjoining shot.
import {root,base,ff} from './lib.mjs'
import {existsSync,mkdirSync} from 'node:fs'
const src=root+'/paint/S3/v004/canvas/astra_S3_src_%04d_v004_2048x1536.png'
const dest=base+'/canvas/astra_S4_src_%04d_v006_2048x1536.png'
const review=root+'/review/s04_t01_v006/'
mkdirSync(review,{recursive:true})
const out=review+'bridge.png'
if(!existsSync(out)){
 const strip=(i,name,start)=>{
  const tag="drawtext=fontfile='C\\:/Windows/Fonts/consolab.ttf':text='"+name+"   %{eif\\:n+"+start+"\\:d\\:4}':fontsize=21:fontcolor=white:x=12:y=14"
  return 'color=0x293247:s=2048x1536:r=24,format=rgb24[b'+i+'];[b'+i+']['+i+':v]overlay=shortest=1:format=rgb,trim=end_frame=3,crop=1632:1224:198:174,scale=672:504:flags=area,'+tag+',tile=3x1:padding=4:margin=3:color=0x141b27[p'+i+'];'
 }
 ff(['-n','-filter_complex_threads','2','-framerate','24','-start_number','69','-i',src,'-framerate','24','-i',dest,'-filter_complex',strip(0,'S3 v004',69)+strip(1,'S4 v008',0)+'[p0][p1]vstack','-frames:v','1','-update','1',out])
}
