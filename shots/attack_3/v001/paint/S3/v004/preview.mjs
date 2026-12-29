// S3 only. Run from the project root after render.mjs canvas.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const {createCanvas,loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const d=fileURLToPath(new URL('.',import.meta.url)),base=resolve(d,'../../..'),out=join(base,'review/s03_body_v004')
const src=join(d,'canvas/astra_S3_src_%04d_v004_2048x1536.png'),s2=join(base,'paint/S2/v005/canvas/astra_S2_src_%04d_v001_2048x1536.png'),s4=join(base,'paint/S4/v004/canvas/astra_S4_src_%04d_v002_2048x1536.png')
const film=join(base,'takes/s03_t02.mp4'),main=join(out,'original.mp4')
const nums=Array.from({length:72},(_,i)=>i)
const poses=nums.map(n=>JSON.parse(readFileSync(join(d,'tracks',String(n).padStart(4,'0')+'.json'))))
mkdirSync(out,{recursive:true})
const vg='color=c=0x30374d:s=2048x1536:r=24,format=rgb24[b];[b][0:v]overlay=format=rgb:shortest=1,format=yuv420p[v]'
const input=(seq,n=0)=>['-framerate','24','-start_number',String(n),'-i',seq]
function encode(name,inputs,graph,amount){
 const path=join(out,name+'.mp4')
 if(existsSync(path))return
 execFileSync('ffmpeg',['-nostdin','-v','error','-n',...inputs,'-filter_complex_threads','4','-filter_complex',graph,'-map','[v]','-an','-frames:v',String(amount),'-c:v','libx264','-threads','5','-crf','14','-g','12','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',path],{stdio:'inherit'})
 console.log(name)
}

encode('original',input(src),vg,72)
encode('review',input(src),vg.replace(',format=yuv420p[v]',',crop=1536:1152:260:252,scale=1280:960:flags=lanczos,format=yuv420p[v]'),72)
const old=join(base,'review/s03_body_v003/original.mp4')
encode('legs',input(src),vg.replace(',format=yuv420p[v]',',crop=800:600:512:774,scale=960:720:flags=lanczos,format=yuv420p[v]'),72)
const follow=(k,off)=>poses.map((p,i)=>'eq(n,'+i+')*'+Math.round(p.head[k]-off)).join('+')
const side="crop=320:240:x='"+follow(0,201)+"':y='"+follow(1,141)+"':exact=1,scale=960:720:flags=lanczos,setsar=1"
encode('neck',input(src),vg.replace('format=yuv420p[v]',side+',format=yuv420p[v]'),72)
encode('change',['-i',old,'-i',main],'[0:v]'+side+'[l];[1:v]'+side+'[r];[l][r]hstack=inputs=2:shortest=1[v]',72)
encode('arm',input(src),vg.replace(',format=yuv420p[v]',',crop=672:504:728:482,scale=960:720:flags=lanczos,format=yuv420p[v]'),72)
encode('compare',['-i',film,'-i',main],'[0:v]crop=1440:1080:240:0,scale=960:720:flags=lanczos,setsar=1[l];[1:v]scale=960:720:flags=lanczos,setsar=1[r];[l][r]hstack=inputs=2:shortest=1[v]',72)
// 12 lead frames, 72 frames in this shot and 12 follow-on frames. Shared endpoints occur once.
encode('join',[...input(s2,59),...input(src),...input(s4,1)],'[0:v]trim=end_frame=12,setpts=PTS-STARTPTS[a];[2:v]trim=end_frame=12,setpts=PTS-STARTPTS[c];[a][1:v][c]concat=n=3:v=1:a=0,fps=24[all];'+vg.replace('[0:v]','[all]'),96)
encode('half',input(src),vg.replace('[0:v]', '[slow]').replace('color=', '[0:v]setpts=2*PTS,tpad=stop=1:stop_mode=clone,fps=24[slow];color='),144)
// Crop in native RGB before encoding. The extra space below the fingers is for the weight on the chain.
const origin=(k,off)=>poses.map((p,i)=>'eq(n,'+i+')*'+Math.round(p.blade.fist[k]-off)).join('+')
const track="crop=320:240:x='"+origin(0,160)+"':y='"+origin(1,89)+"',scale=960:720:flags=lanczos"
encode('grip',input(src),vg.replace('format=yuv420p[v]',track+',format=yuv420p[v]'),72)
function table(name,view,columns,values){
 if(!existsSync(join(out,name+'.png')))execFileSync(process.execPath,[join(d,'board.mjs'),'canvas',name,view,String(columns),...values.map(String)],{stdio:'inherit'})
}
table('contact','all',6,nums)
table('grip','grip',4,[0,1,4,6,7,8,9,10,11,12,13,16,19,22,28,71])
table('joins','full',4,['S2',0,1,2,69,70,71,'S4'])
table('highlights','full',3,[0,4,6,7,8,9,10,13,71])
table('keys','full',3,['A','S2','S4',0,7,71])
table('elbow','arm',4,[0,1,3,4,5,6,7,8,9,10,11,13])
table('change','neck14',3,['V5','V9','V48',5,9,48])
table('neck','neck',4,[0,5,7,8,9,10,11,13,14,16,22,71])
table('neck14','neck14',3,['K09','V14',14])
table('legs','legs',4,[0,5,7,8,9,10,11,13,18,24,48,71])
if(!existsSync(join(out,'ref.png')))execFileSync(process.execPath,[join(d,'references.mjs')],{stdio:'inherit'})
table('opening','full',3,[0,1,2,4,6,7,8,9,11])
table('wings','wing',3,[0,1,4,6,7,8,9,10,11,13,18,71])
table('details','face',4,[0,1,5,6,7,8,9,10,12,16,22,71])
table('stance','feet',3,[0,6,8,10,12,19,24,34,71])
for(let k=0;k<3;k++)table('all'+(k+1),'small',6,nums.slice(k*24,k*24+24))
const img=createCanvas(2160,2430),g=img.getContext('2d')
g.imageSmoothingQuality='high'
let j=0
for(const n of [0,1,3,4,5,6,7,8,9,10,11,12,13,14,16,18,19,21,24,29,36,48,57,71]){
 const y=Math.floor(j/4)*405,x=j%4*540
 const id=String(n).padStart(4,'0')
 const pic=await loadImage(readFileSync(join(d,'canvas/astra_S3_src_'+id+'_v004_1024x768.png')))
 const bg=['#000','#fff','#888','#31283c','#dabfa5'][(j+Math.floor(j/4)*2)%5]
 g.fillStyle=bg;g.fillRect(x,y,540,405)
 g.drawImage(pic,x,y,540,405)
 g.fillStyle='#514963';g.fillRect(x+4,y+4,47,19)
 g.fillStyle='#fff';g.font='13px Consolas';g.fillText(id,x+13,y+18);j++
}
if(!existsSync(join(out,'scale24.png')))writeFileSync(join(out,'scale24.png'),img.toBuffer('image/png'),{flag:'wx'})
