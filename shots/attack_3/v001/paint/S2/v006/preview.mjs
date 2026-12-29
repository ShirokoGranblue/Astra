// S2 only. Run from the project root after render.mjs canvas.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const {createCanvas,loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const d=fileURLToPath(new URL('.',import.meta.url)),base=resolve(d,'../../..'),out=join(base,'review/s02_body_v005')
const src=join(d,'canvas/astra_S2_src_%04d_v001_2048x1536.png'),s1=join(base,'paint/S1/v009/canvas/astra_S1_src_%04d_v001_2048x1536.png')
const film=join(base,'takes/s02_t04.mp4'),main=join(out,'original.mp4')
const poses=JSON.parse(readFileSync(join(d,'poses.json')))
mkdirSync(out,{recursive:true})
const vg='color=c=0x38364b:s=2048x1536:r=24,format=rgb24[b];[b][0:v]overlay=format=rgb:shortest=1,format=yuv420p[v]'
const input=(seq,n=0)=>['-framerate','24','-start_number',String(n),'-i',seq]
function encode(name,inputs,graph,amount){
 const path=join(out,name+'.mp4')
 if(existsSync(path))return
 execFileSync('ffmpeg',['-nostdin','-v','error','-n',...inputs,'-filter_complex',graph,'-map','[v]','-an','-frames:v',String(amount),'-c:v','libx264','-threads','6','-crf','14','-g','12','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',path],{stdio:'inherit'})
 console.log(name)
}
encode('original',input(src),vg,72)
encode('compare',['-i',film,'-i',main],'[0:v]crop=1440:1080:240:0,scale=960:720:flags=lanczos,setsar=1[l];[1:v]scale=960:720:flags=lanczos,setsar=1[r];[l][r]hstack=inputs=2:shortest=1[v]',72)
encode('join',[...input(s1,48),...input(src,1)],'[0:v][1:v]concat=n=2:v=1:a=0[all];'+vg.replace('[0:v]','[all]'),95)
encode('half',['-i',main],'[0:v]setpts=2*PTS,fps=24,tpad=stop_mode=clone:stop_duration=0.05[v]',144)
const old=join(base,'review/s02_body_v003/original.mp4')
encode('previous',['-i',old,'-i',main],'[0:v]scale=960:720:flags=lanczos,setsar=1[l];[1:v]scale=960:720:flags=lanczos,setsar=1[r];[l][r]hstack=inputs=2:shortest=1[v]',72)
encode('turn',['-i',old,'-i',main],'[0:v]trim=start_frame=12:end_frame=48,setpts=PTS-STARTPTS,crop=1060:680:310:206,scale=954:612:flags=lanczos,setsar=1[l];[1:v]trim=start_frame=12:end_frame=48,setpts=PTS-STARTPTS,crop=1060:680:310:206,scale=954:612:flags=lanczos,setsar=1[r];[l][r]hstack=inputs=2:shortest=1,tpad=start_mode=clone:start=5:stop_mode=clone:stop=7,loop=loop=2:size=48:start=0,setpts=N/(24*TB)[v]',144)
const pad=n=>String(n).padStart(4,'0')
async function sheet(name,nums,cols,w,h,wrist){
 const full=join(out,name+'.png')
 if(existsSync(full))return
 const canvas=createCanvas(w*cols,h*Math.ceil(nums.length/cols))
 const g=canvas.getContext('2d')
 g.fillStyle='#1b1c2c';g.fillRect(0,0,canvas.width,canvas.height)
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 for(const [j,n] of nums.entries()){
  const pic=await loadImage(src.replace('%04d',pad(n)))
  const x=(j%cols)*w,y=Math.floor(j/cols)*h
  g.save();g.translate(x,y);g.beginPath();g.rect(2,2,w-4,h-4);g.clip()
  g.fillStyle='#535369';g.fillRect(0,0,w,h)
  if(wrist){
   const p=poses[n],cx=(p.gx+p.mx)/2,cy=(p.gy+p.my)/2+26
   g.drawImage(pic,Math.round(cx-200),Math.round(cy-152),400,304,0,0,w,h)
  }else g.drawImage(pic,0,0,w,h)
  g.font='bold 15px Consolas';g.fillStyle='#14182ac0';g.fillRect(2,2,54,26);g.fillStyle='#f5ddaf';g.fillText(pad(n),11,20)
  g.restore()
 }
 writeFileSync(full,canvas.toBuffer('image/png'),{flag:'wx'})
}
await sheet('contact',[0,6,10,14,16,18,20,21,22,23,24,25,26,27,28,29,30,32,34,37,40,44,53,71],6,372,279,false)
await sheet('grip',[0,14,21,25,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,46,52,71],6,372,283,true)
for(let j=0;j<3;j++)await sheet('all'+(j+1),Array.from({length:24},(_,i)=>j*24+i),6,364,273,false)
