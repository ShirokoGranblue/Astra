// K06 v002. Run from Astra. Only the arm is re-posed. Use the original
// gloved hand and weapon art as one cel on the newly drawn underlayer.
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {crc32} from 'node:zlib'
import {createHash} from 'node:crypto'
import {dirname} from 'node:path'

const highFile='shots/attack_3/v001/keys/candidates/K06/v001/canvas/v002/astra_attack_3_K06_v001_2048x1536.png'
const lowFile='shots/attack_3/v001/keys/candidates/K06/v001/canvas/v002/astra_attack_3_K06_v001_1024x768.png'
const paintedFile='shots/attack_3/v001/keys/candidates/K06/v002/astra_attack_3_K06_v002_imagegen.png'
const paint='shots/attack_3/v001/paint/K06/v002'
const highOut='shots/attack_3/v001/keys/candidates/K06/v002/canvas/v001/astra_attack_3_K06_v002_2048x1536.png'
const lowOut='shots/attack_3/v001/keys/candidates/K06/v002/canvas/v001/astra_attack_3_K06_v002_1024x768.png'
const ff=(args,input)=>{
 const p=spawnSync('ffmpeg',['-v','error','-nostdin',...args],{input,maxBuffer:48<<20})
 if(p.error||p.status)throw p.error||Error(p.stderr.toString())
 return p.stdout
}
const hash=b=>createHash('sha256').update(b).digest('hex')

for(const [file,digest] of [[highFile,'bbf542faa65547a6039881e9b4ff5ac45c2e3d5dee05f581a6ec51f53dbc838b'],
 [lowFile,'01abf6955037c3090f83d6b4778b066645d567ebdb5766da97fd75fa9d30aa51'],
 [paintedFile,'4a5e10dd948a8670b374046b8e67acfc88ecaea7c064697e3faee62d6f632742']]){
 if(hash(readFileSync(file))!==digest)throw Error('Changed input '+file)
}
function put(f,b){
 mkdirSync(dirname(f),{recursive:true})
 if(!existsSync(f))writeFileSync(f,b,{flag:'wx'})
 else if(!readFileSync(f).equals(b))throw Error('Version already exists '+f)
 console.log(f,hash(b))
}
function srgb(png){
 for(let p=8;p<png.length;p+=12+png.readUInt32BE(p)){
  const type=png.toString('ascii',p+4,p+8)
  if(type==='sRGB'){png[p+8]=0;png.writeUInt32BE(crc32(png.subarray(p+4,p+9)),p+9);return png}
  if(type==='IDAT')break
 }
 const t=Buffer.alloc(13);t.writeUInt32BE(1);t.write('sRGB',4);t.writeUInt32BE(crc32(t.subarray(4,9)),9)
 return Buffer.concat([png.subarray(0,33),t,png.subarray(33)])
}
const area='format=gbrap16le,premultiply=inplace=1,scale=WIDTH:HEIGHT:flags=area,unpremultiply=inplace=1,format=rgba'
const resize=(w,h)=>area.replace('WIDTH',w).replace('HEIGHT',h)
function decode(file,filter='null'){
 return ff(['-i',file,'-vf',filter,'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'])
}
function png(b,s){
 return srgb(ff(['-f','rawvideo','-pixel_format','rgba','-video_size',1024*s+'x'+768*s,'-i','pipe:0',
 '-frames:v','1','-pix_fmt','rgba','-c:v','png','-pred','mixed','-color_range','pc','-colorspace','rgb','-color_primaries','bt709','-color_trc','iec61966-2-1','-f','image2pipe','pipe:1'],b))
}
const ix=(x,y)=>4*(2048*y+x),clamp=t=>Math.min(1,Math.max(0,t))
const ease=t=>clamp(t)**2*(3-2*clamp(t))
function sample(buf,i){return [buf[i],buf[i+1],buf[i+2],buf[i+3]]}
function merge(b,i,col,t=1){
 if(t<=0)return
 const u=(1-t)*b[i+3],v=t*col[3],alpha=u+v
 for(let k=0;k<3;k++)b[i+k]=alpha<.5?0:Math.round((b[i+k]*u+col[k]*v)/alpha)
 b[i+3]=Math.round(alpha)
}
const copy=(b,i,a,j,t)=>merge(b,i,sample(a,j),t)
function line(points,u){
 for(let i=1;i<points.length;i++)if(u<points[i][0]){
  const [x,y]=points[i-1],[X,Y]=points[i];return y+clamp((u-x)/(X-x))*(Y-y)
 }
 return points.at(-1)[1]
}

// Masks expressed in the 1280 x 960 double-size reference window.
// Positive inside. Feather radius is also in reference pixels.
function mask(poly,u,v,r=4) {
 let inside=false, min=r*r
 let [p,q]=poly[poly.length-1]
 for(let i=0;i<poly.length;i++){
  let [a,b]=poly[i],x=a-p,y=b-q
  if((v<q)!==(v<b) && u<p+(v-q)*x/y)inside=!inside
  const k=clamp(((u-p)*x+(v-q)*y)/(x*x+y*y))
  min=Math.min(min,(u-p-x*k)**2+(v-q-y*k)**2)
  p=a;q=b
 }
 return ease(.5+(inside ? .5 : -.5)*Math.sqrt(min)/r)
}
const dx=25,dy=0
const ref=decode(highFile),low=decode(lowFile)
const base=decode(paintedFile,resize(640,480)+',pad=2048:1536:660:408:color=black@0')
const behind=[
 [120,211],[389,182],[460,212],[541,341],[690,301],[774,173],[805,92],[1048,106],
 [966,448],[859,619],[750,655],[709,692],[692,880],[617,886],[580,799],[528,661],
 [474,679],[392,720],[244,662],[182,583],[115,413]]
// Retain the glove, forearm filigree, grip, blade, both quillons and crystal.
const hilt=[[761,418],[766,413],[782,391],[795,363],[806,345],[823,343],[818,409],[817,433],[819,440],
 [827,445],[836,445],[842,440],[845,430],[844,421],[848,423],[856,432],[861,448],[861,462],[856,478],[846,492],
 [835,502],[818,510],[803,511],[812,505],[818,496],[818,485],[815,478],[808,472],[800,474],
 [788,482],[765,504],[740,546],[746,554],[746,562],[741,570],[742,579],[735,589],[731,591],[731,598],[725,608],
 [720,610],[717,619],[710,625],[706,625],[681,690],[684,714],[673,730],[661,742],[652,743],[653,758],
 [661,768],[652,784],[653,791],[665,816],[650,854],[630,817],[643,789],[642,780],[633,770],[645,759],[645,743],
 [636,733],[632,724],[630,703],[646,692],[650,679],[656,679],[680,623],[648,626],[617,627],[608,630],[569,627],
 [466,615],[381,597],[308,577],[266,561],[262,497],[304,489],[352,491],[443,519],[531,546],[582,559],
 [624,568],[642,558],[675,537],[700,529],[714,530],[733,487],[731,474],[735,463],[729,451],[721,445],[714,443],[708,447],
 [704,454],[702,466],[695,459],[689,448],[688,430],[692,416],[702,401],[714,389],[729,381],[744,378],
 [758,380],[745,387],[736,395],[736,407],[743,416],[753,420]]
function render(){
 const hi=Buffer.from(ref)
 for(let y=60;y<880;y++)for(let x=700;x<1340;x++){
  const i=ix(x,y),u=(x-660)*2+1,v=(y-408)*2+1
  if(v<190 && u>767)hi.writeUInt32LE(0,i)
  if(v>=50 && v<928 && u<1100)copy(hi,i,base,i,mask(behind,u,v,32))
  // Reveal the uninterrupted back of the mantle behind the extended wrist.
  if(u>605 && u<800 && v>525 && v<655){
   const above=mask([[685,548],[720,530],[749,533],[762,548],[759,565],[692,576]],u,v,8)
   copy(hi,i,base,ix(x-(u>729?9:2),y-17),above)
   // The small gap under the cuff reveals the very top of the skirt.
   const below=mask([[622,595],[769,586],[787,632],[762,633],[664,633],[618,629]],u,v,3)
   copy(hi,i,base,ix(x,725),below)
  }
  const p=u-4*dx,q=v-4*dy,k=ix(x-2*dx,y-2*dy)
  const off=p-951+q*.4142
  if(q<210){
   if(Math.abs(off)<52 || (q<0 && p>805))hi.writeUInt32LE(ref.readUInt32LE(k),i)
   continue
  }
  let a=0
  if(q<390){
   const left=line([[210,-33],[228,-27],[354,-27],[365,-21],[375,-17],[385,-9],[390,-7]],q)
   const right=line([[210,31],[265,29],[280,27],[358,27],[386,24]],q)
   a=ease(Math.min(off-left,right-off)/3.5)
  }
  if(q>340 && q<865 && p>242 && p<878)a=Math.max(a,mask(hilt,p,q,2.6)*ease((p-264)/48))
  if(a>0){
   if(q<295 && ref[k+3]<255 && hi[i+3]>0)merge(hi,i,[ref[k],ref[k+1],ref[k+2],255],a*ref[k+3]/255)
   else copy(hi,i,ref,k,a)
  }
 }
 return hi
}

// Keep untouched pixels in both source resolutions, without a new pass
// over the face, boots or any intact part of the translated blade.
function finish(hi){
 const small=ff(['-f','rawvideo','-pixel_format','rgba','-video_size','2048x1536','-i','pipe:0',
  '-vf',resize(1024,768),'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'],hi)
 function same(i,j){
  return hi.readBigUInt64LE(i)===ref.readBigUInt64LE(j) &&
    hi.readBigUInt64LE(i+8192)===ref.readBigUInt64LE(j+8192)
 }
 for(let y=0;y<768;y++)for(let x=0;x<1024;x++){
   const k=(1024*y+x)*4,j=ix(2*x,2*y)
   if(same(j,j))small.writeUInt32LE(low.readUInt32LE(k),k)
   else if(x>=dx&&y>=dy&&same(j,ix(2*(x-dx),2*(y-dy))))
    small.writeUInt32LE(low.readUInt32LE(k-4*(1024*dy+dx)),k)
 }
 return small
}
const hi=render(),small=finish(hi)
put(highOut,png(hi,2))
put(lowOut,png(small,1))
