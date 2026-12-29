// Rigid, moving review crop only. The master and gameplay camera are fixed.
import {readFileSync,existsSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const dir=fileURLToPath(new URL('.',import.meta.url))
const folder=join(dir,'../../../review/s02_body_v007')
const pts=JSON.parse(readFileSync(join(dir,'poses.json')))
const x=pts.map(p=>(p.gx+p.mx)*.5),y=pts.map(p=>(p.gy+p.my)*.5+25)
const smooth=(v,i)=>Math.round([1,2,3,2,1].reduce((a,w,k)=>a+w*v[Math.max(0,Math.min(71,i+k-2))],0)/18)*2
const expr=(v,half)=>v.map((_,i)=>'eq(n,'+i+')*'+(smooth(v,i)-half)).join('+')
const vf="crop=464:348:x='"+expr(x,232)+"':y='"+expr(y,174)+"',scale=928:696:flags=lanczos"
const file=join(folder,'detail.mp4')
if(!existsSync(file))execFileSync('ffmpeg',['-v','error','-n','-i',join(folder,'original.mp4'),'-vf',vf,'-an','-c:v','libx264','-crf','13','-g','8','-movflags','+faststart',file],{stdio:'inherit'})
const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=width,height,avg_frame_rate,duration,nb_read_frames','-of','json',file])).streams[0]
if(+meta.nb_read_frames!==72||meta.width!==928||meta.height!==696||meta.avg_frame_rate!=='24/1')throw Error(JSON.stringify(meta))
console.log(meta)
