// Astra S3, 008. Run from the project root with Node and FFmpeg.
// The drawing is registered at native size. Local u,v refer to K08-raise.
// K09 coordinates below refer to K09.png's 1488 x 1116 reference window.
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {crc32} from 'node:zlib'
import {createHash} from 'node:crypto'
import {dirname} from 'node:path'


const paint='shots/attack_3/v001/paint/K08/v001'
const source='shots/attack_3/v001/paint/K08/v001/K08-raise_imagegen.png',foot='shots/attack_3/v001/keys/candidates/K07/v012/canvas/v001/astra_attack_3_K07_v012_2048x1536.png',lofoot='shots/attack_3/v001/keys/candidates/K07/v012/canvas/v001/astra_attack_3_K07_v012_1024x768.png',sword='shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_2048x1536.png'
const out='shots/attack_3/v001/keys/candidates/K08/v001/canvas/v001/astra_attack_3_K08_v001_2048x1536.png',smallOut='shots/attack_3/v001/keys/candidates/K08/v001/canvas/v001/astra_attack_3_K08_v001_1024x768.png'
const ff=(args,input)=>{
 const p=spawnSync('ffmpeg',['-v','error','-nostdin',...args],{input,maxBuffer:48<<20})
 if(p.error||p.status)throw p.error||Error(p.stderr.toString())
 return p.stdout
}
const hash=b=>createHash('sha256').update(b).digest('hex')


for(const [file,digest] of [
 [source,'d3972255559e3ed8e528551a97c133749590202df66dc184e3d8fd2887c27179'],
 [foot,'8409f491ab334eea35047424c41a9f6b29a0aeb1a673452b3e22fbb1aa4e0834'],
 [lofoot,'1c336f35556bd09ffbc34ae1284d0990bf5887d98e82db95ad6da1efd30eeef9'],
 [sword,'a92a9cbcba6795e90ceee1b1b5c41abe8a7e94ae326404200123ed144ef27c3c']]){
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

// Polygon masks in master pixels.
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

const X=266,Y=292
const original=decode(source,'format=rgba,pad=2048:1536:'+X+':'+Y+':color=black@0')
const boots=decode(foot),lowBoots=decode(lofoot),steel=decode(sword)
function at(buf,x,y){
 const x0=Math.floor(x),y0=Math.floor(y),dx=x-x0,dy=y-y0,p=[0,0,0,0]
 for(const [xx,yy,w] of [[x0,y0,(1-dx)*(1-dy)],[x0+1,y0,dx*(1-dy)],[x0,y0+1,(1-dx)*dy],[x0+1,y0+1,dx*dy]]){
  const k=ix(xx,yy),wa=w*buf[k+3]
  for(let c=0;c<3;c++)p[c]+=wa*buf[k+c]
  p[3]+=wa
 }
 if(p[3]>0)for(let c=0;c<3;c++)p[c]/=p[3]
 return p
}
function over(buf,i,p,t=1){
 const u=p[3]*t,v=buf[i+3]*(1-u/255)
 if(u+v<.5){buf.writeUInt32LE(0,i);return}
 for(let c=0;c<3;c++)buf[i+c]=Math.round((u*p[c]+v*buf[i+c])/(u+v))
 buf[i+3]=Math.round(u+v)
}
// Register the gloved fingers and guard together at the new wrist.
// The chain is isolated from the fabric directly behind it.
const angle=-6.1*Math.PI/180,C=Math.cos(angle),S=Math.sin(angle)
const pivot=[853,548]
const newCut=[[808,576],[829,553],[833,539],[849,527],[859,521],[877,513],[879,476],[897,474],[911,474],[925,470],[969,464],[1170,298],[1445,210],[1442,474],[997,565],[861,603],[846,667],[809,650],[792,601],[794,571]]
const cap=[[779,691],[792,673],[804,674],[814,673],[821,672],[840,662],[862,672],[842,682],[820,689],[807,698],[798,700],[786,698]]
const jewel=[[801,697],[804,696],[809,697],[811,702],[808,714],[807,719],[814,722],[809,728],[808,735],[803,735],[802,742],[804,753],[792,774],[786,753],[796,740],[797,733],[793,735],[794,728],[790,726],[798,721],[800,716],[802,709]]
const sleeve=[[816,663],[822,646],[845,633],[863,629],[886,620],[892,571],[945,565],[1469,399],[1455,557],[914,691],[856,692],[851,685],[848,681],[846,677],[840,673],[829,669],[825,666]]
// Align the distal blade from the high cut with the new guard and pommel.
// The two silhouettes join in the gold inlay just outside the guard.
const bladeAngle=(30.207-26.0)*Math.PI/180,co=Math.cos(bladeAngle),si=Math.sin(bladeAngle)
// Align the exposed pommel segment to the blade under the little finger.
const swing=14*Math.PI/180,cs=Math.cos(swing),sn=Math.sin(swing)
function redraw(){
 const hi=Buffer.from(original)
 for(let v=210;v<674;v++)for(let u=755;u<1446;u++){
  const i=ix(X+u,Y+v), x=u+.5, y=v+.5
  const cut=mask(newCut,x,y,1.8)
  if(cut>0)hi[i+3]=Math.round(hi[i+3]*(1-cut))
  // The tip of the far wing passes behind the upper crescent.
  if(v>430 && v<533 && u>875 && u<955){
   const w=ease((y-453)/17)*ease((x-875)/18)
   copy(hi,i,boots,ix(u+250+70,v+268+58),w)
  }
  const a=x-pivot[0],b=y-pivot[1],p=855+C*a+S*b,q=662-S*a+C*b
  const m=mask(sleeve,p,q,1.7)
  const hp=p+6,hq=q+7
  if(hq>655&&hq<705 && hp<860){
   const ct=mask(cap,hp,hq,1.2)
   if(ct>0)over(hi,i,at(steel,hp+249.5,hq+267.5),ct)
  }
  if(m>0)over(hi,i,at(steel,p+249.5,q+267.5),m)
  if(u>954 && v<535){
   const U=x-1405,V=y-274.46
   const blade=at(boots,1649+co*U+si*V,398-si*U+co*V)
   merge(hi,i,blade,ease((x-954)/32))
  }
  // Allow the free chain to lag slightly toward screen right.
  if(hq>687&&hq<786&&hp<850&&hp>775){
   const U=hp-805,V=hq-698,tx=805+cs*U-sn*V,ty=698+sn*U+cs*V
   const shape=mask(jewel,tx,ty,1.6)
   const crystal=at(steel,tx+249.5,ty+267.5)
   const light=clamp((crystal[2]-98)/62)
   over(hi,i,crystal,shape*light)
  }
 }
 // Lock the two feet, retaining the new knees, skirt hem and tail.
 for(let y=1202;y<1392;y++)for(let x=695;x<1092;x++){
  const u=x-X,v=y-Y,i=ix(x,y)
  const r=u>444 && u<542 && v>=922
  const l=u>683 && u<Math.min(814,757+Math.max(0,v-976)*1.5) && v>=923
  if(r||l)copy(hi,i,boots,i,ease((v-924)/14))
 }
 clean(hi)
 return hi
}

// Remove only disconnected matte residue. Keep low-opacity edge coverage.
function clean(img){
 const w=2048,h=1536, seen=new Uint8Array(w*h), todo=new Uint32Array(w*h)
 let tail=1
 const seed=2048*(Y+330)+X+675
 todo[0]=seed;seen[seed]=1
 for(let i=0;i<tail;i++){
  const p=todo[i]
  for(const j of [p-w-1,p-w,p-w+1,p-1,p+1,p+w-1,p+w,p+w+1]){
   if(!seen[j] && img[4*j+3]>=8){seen[j]=1;todo[tail++]=j}
  }
 }
 if(tail<480000||tail>520000)throw Error('Check matte or registration')
 for(let j=0;j<tail;j++){
  const p=todo[j]
  for(const k of [p-w-1,p-w,p-w+1,p-1,p+1,p+w-1,p+w,p+w+1])seen[k]=1
 }
 for(let k=0;k<w*h;k++)if(!seen[k]||img[4*k+3]===0)img.writeUInt32LE(0,4*k)
}
function reduce(hi){
 const small=ff(['-f','rawvideo','-pixel_format','rgba','-video_size','2048x1536','-i','pipe:0',
 '-vf',resize(1024,768),'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'],hi)
 // Use the same 1024 footwear pixels as in 007 below the ankle ornaments.
 for(let y=636;y<690;y++)for(const [l,r] of [[350,410],[469,544]]){
  const start=(y*1024+l)*4
  lowBoots.copy(small,start,start,start+4*(r-l))
 }
 return small
}
const hi=redraw()
put(out,png(hi,2))
put(smallOut,png(reduce(hi),1))
