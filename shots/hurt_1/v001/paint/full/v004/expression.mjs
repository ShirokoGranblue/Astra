// The iris is the approved i001 drawing. The lid is drawn over it in
// head-bone space. Neither the iris nor its highlight moves with the lash.
import {createCanvas,ImageData,makeInk} from '../../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,constants,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('.',import.meta.url)),base=here+'../v003/run02/'
const sha=b=>createHash('sha256').update(b).digest('hex')
const model=readFileSync(base+'model.json')
assert.equal(sha(model),'870f6acbc1de5d95d8fe8208d802ddfd33efa52dfba2588802d876d094a12c81')
const {frames,tiles,pages}=JSON.parse(model)
const file=base+'skin/page6.png'
const page=readFileSync(file)
assert.equal(sha(page),'a6e3eb590b6fc22071c91dd8ab2b6f257784c938c33f242c3c9a22369132c040')
const w=page.readUInt32BE(16),h=page.readUInt32BE(20)
function ff(args,input){
 const r=spawnSync('ffmpeg',['-nostdin','-v','error','-n',...args],{input,maxBuffer:84*1024*1024})
 if(r.status!==0)throw Error(String(r.stderr))
 return r.stdout
}
const raw=ff(['-i',file,'-pix_fmt','rgba','-f','rawvideo','-'])
assert.equal(raw.length,w*h*4)
const poses=[.09,.18,.33,.55,.78,.94]
const rect=[880,403,82,66]
const [x0,y0,W,H]=rect
function at(n){
 const [,bind,id,dx,dy]=frames[n].sprites.find(s=>s[0]==='Profile')
 const [p,x,y]=tiles[id]
 assert.equal(p,6);assert.equal(bind,'Head')
 return [x+x0-884-dx,y+y0-442-dy]
}
function face(n){
 const [x,y]=at(n),data=new Uint8ClampedArray(4*W*H)
 for(let i=0;i<H;i++){
  const start=4*((y+i)*w+x)
  data.set(raw.subarray(start,start+W*4),i*4*W)
 }
 const c=createCanvas(W,H)
 c.getContext('2d').putImageData(new ImageData(data,W,H),0,0)
 return c
}
const neutral=face(40)
function paint(n,b){
 const scale=4,c=createCanvas(W*scale,H*scale),g=c.getContext('2d')
 g.scale(scale,scale);g.translate(-x0,-y0)
 g.imageSmoothingEnabled=false
 g.drawImage(neutral,x0,y0)
 const {draw,grad}=makeInk(g)
 const lerp=(x,y)=>x+(y-x)*b
 const tension=[.98,.89,.71,.46,.20,.042][n-34]
 g.globalAlpha=tension
 draw('M900 410 Q912 409 922 416 Q912 414 900 410Z','#ad92a1')
 draw('M938 423 Q944 415 948 419 Q943 419 938 423Z','#aa8492')
 draw('M915 462 Q923 458 929 462 Q922 460 915 462Z','#ae62677d')
 g.globalAlpha=1
 // x along the lash, y at the two corners and apex of the visible sclera.
 const a=lerp(429.6,421.1), y=lerp(432.8,425.4)
 const k=lerp(430.9,420.8),u=lerp(434.9,430.9),v=lerp(432.8,430.4)
 const shade=grad(908,416,908,y+1,'#fae0d5','#ffe4db','#f8d8cc')
 const lift=lerp(895,890)
 const delta=[1,1,1,.97,.72,.20][n-34]
 g.globalAlpha=delta
 const corner=894.7-5.3*b
 draw('M888 418.5 L892 419 L895 417 L899 428 Q893 427 888 418.5Z',grad(891,420,896,423,'#e2d9ee','#ded6ec','#f6dacf'))
 draw('M'+corner+' 422 Q904 414 922 419 L925 430 L922 '+(y+.5)+' Q910 '+k+' 901 '+(a+3.6)+' Q895 428 '+corner+' 422Z',shade)
 // The lower rim drops out of the iris gradually. A fixed iris prevents gaze drift.
 const floor=432+6.8*b
 draw('M897 432 Q904 '+(floor+.45)+' 913 '+floor+' Q918 '+(floor-.2)+' 921 '+(y-.2)+' L922 438 Q916 443 906 441 L902 439Z',grad(908,floor-1,908,441,'#f7d5cf','#fee5db','#fde4d9'))
 const farFloor=434+8*b
 g.globalAlpha=delta*(1-b*b)
 draw('M935 435 Q939 '+(farFloor+1.9)+' 942 '+(farFloor+1.5)+' L946 '+(farFloor-3)+' L944 442 L940 444 L936 441Z','#f9dbd0')
 g.globalAlpha=delta
 draw('M934 431 Q942 419 949 424 L949 '+(v-.5)+' Q942 '+(u-.6)+' 935 '+(u+.7)+'Z',grad(939,423,940,436,'#f8dbd2','#ffdfd3'))
 // Keep the fold, tapered outer corner, reflected violet edge and small lashes.
 draw('M901 '+(a-4)+' Q912 '+(k-6)+' 921 '+(y-4),null,'#dda9a4',.86)
 draw('M'+lift+' '+(a-2)+' Q897 '+(a+.4)+' 900 '+(a-.7)+' Q913 '+(k-2.9)+' 922 '+y+' Q916 '+(k+.5)+' 901 '+(a+3.5)+' Q896 '+(a+1.5)+' '+lift+' '+(a-2)+'Z',grad(904,a-1,904,a+4,'#493859','#362b50','#65517c'))
 draw('M'+(lift+.2)+' '+(a-1.6)+' Q897 '+(a+.6)+' 901 '+(a+3.45)+' L896 '+(a+1)+'Z','#41304e')
 draw('M936 '+u+' Q942 '+(v-4.9)+' 949 '+(v-3.1)+' Q948 '+(v+1)+' 945 '+(v+.8)+' Q940 '+(v+.5)+' 936 '+(u+1)+'Z','#463752')
 g.globalAlpha=delta*b
 draw('M899 '+(a+.6)+' l-2 -3 l4 2 M918 '+(y-2)+' l3 -2 l-1 3Z','#584363')
 draw('M939 '+(u-4.5)+' Q945 '+(v-7)+' 948 '+(v-5),null,'#d5a7a5',.8)
 g.globalAlpha=1
 const reduced=createCanvas(W,H),q=reduced.getContext('2d')
 const src=g.getImageData(0,0,W*scale,H*scale).data
 const dst=q.createImageData(W,H)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)for(let channel=0;channel<4;channel++){
  let total=0
  for(let v=0;v<scale;v++)for(let u=0;u<scale;u++)
    total+=src[4*((j*scale+v)*W*scale+i*scale+u)+channel]
  dst.data[(j*W+i)*4+channel]=total/(scale*scale)
 }
 q.putImageData(dst,0,0)
 return reduced
}
const mode=process.argv[2]
assert(/^(proof|run)\d+$/.test(mode))
const output=here+mode+'/'
assert(!existsSync(output))
mkdirSync(output)
const sheet=createCanvas(W*4*3,H*4*3)
const stats=[]
for(let n=33;n<=41;n++){
 const p=n-34
 if(n>=34&&n<=39){
  assert.equal(frames[n].record.blink,poses[p])
  const ink=paint(n,poses[p]),data=ink.getContext('2d').getImageData(0,0,W,H).data
  const [ox,oy]=at(n)
  let count=0
  for(let i=0;i<H;i++)for(let j=0;j<W;j++){
    const x=x0+j,y=y0+i
    if(!((x>=887&&x<=925&&y>=407&&y<=441)||(x>=932&&x<=951&&y>=415&&y<=442)||(x>=913&&x<=932&&y>=457&&y<=465)))continue
    const a=4*((oy+i)*w+ox+j),b=4*(i*W+j)
    if(raw[a+3]<241||data[b+3]<241)continue
    if(raw[a]!=data[b]||raw[a+1]!=data[b+1]||raw[a+2]!=data[b+2])count++
    raw.set(data.subarray(b,b+3),a)
  }
  stats.push({frame:n,blink:poses[p],changed:count})
 }
 sheet.getContext('2d').drawImage(face(n),((n-33)%3)*W*4,Math.floor((n-33)/3)*H*4,W*4,H*4)
}
writeFileSync(output+'portrait.png',sheet.toBuffer('image/png'),{flag:'wx'})
if(mode.startsWith('run')){
 mkdirSync(output+'skin')
 for(let i=0;i<pages;i++){
   const name='skin/page'+i+'.png'
   if(i!==6)copyFileSync(base+name,output+name,constants.COPYFILE_EXCL)
   else ff(['-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-i','-','-frames:v','1','-compression_level','8',output+name],raw)
 }
 writeFileSync(output+'model.json',model,{flag:'wx'})
 writeFileSync(output+'expression.json',JSON.stringify(stats,null,2),{flag:'wx'})
}
console.log(stats)
