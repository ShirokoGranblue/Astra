// Static S1 cleanup. Run with node from the Astra project root.
// The full size cel, not the compressed video, supplies the untouched areas.
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {crc32} from 'node:zlib'
import {createHash} from 'node:crypto'
import {dirname} from 'node:path'


const ff=(args,input)=>{
 const p=spawnSync('ffmpeg',['-v','error','-nostdin',...args],{input,maxBuffer:48<<20})
 if(p.error||p.status)throw p.error||Error(p.stderr.toString())
 return p.stdout
}
const hash=b=>createHash('sha256').update(b).digest('hex')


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


const base='shots/attack_3/v001/paint/S1/v002', previous='shots/attack_3/v001/paint/S1/v001', dir=base+'/canvas'
function filename(n,s){return 'astra_S1_src_00'+n+'_v001_'+(s*1024)+'x'+(s*768)+'.png'}
function reference(n,s){return previous+'/canvas/v002/'+filename(n,s)}
const aFile='refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png', kFile='shots/attack_3/v001/keys/candidates/K04/v013/canvas/v001/astra_attack_3_K04_v013_2048x1536.png'
const orig=decode(aFile), k04=decode(kFile)
function layer(name,folder=previous) {
 const f=folder+'/layers/'+name+'_imagegen.png', fbuf=readFileSync(f)
 return {w:fbuf.readUInt32BE(16),h:fbuf.readUInt32BE(20),buf:decode(f)}
}
const rear=layer('backhair')
function sampleLayer({w,h,buf},x,y) {
 if(x<0||y<0||x>=w-1||y>=h-1)return [0,0,0,0]
 const x0=Math.floor(x),y0=Math.floor(y),u=x-x0,v=y-y0,q=[0,0,0,0]
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){
  const l=4*((y0+j)*w+x0+i),weight=buf[l+3]*(i?u:1-u)*(j?v:1-v)
  q[3]+=weight
  for(let c=0;c<3;c++) q[c]+=weight*buf[l+c]
 }
 if(q[3]>.001) for(let c=0;c<3;c++)q[c]/=q[3]
 return q
}
function resample(pic,x,y,scale,angle=0,n=3){
 const q=[0,0,0,0], cs=Math.cos(angle)/scale/n,sn=Math.sin(angle)/scale/n
 for(let j=.5-n/2; j<n/2;j++)for(let i=.5-n/2;i<n/2;i++){
  let p=sampleLayer(pic,x+i*cs+j*sn,y+j*cs-i*sn)
  for(let c=0;c<3;c++)q[c]+=p[c]*p[3]
  q[3]+=p[3]
 }
 if(q[3]>.001) for(let c=0;c<3;c++)q[c]/=q[3]
 q[3]/=n*n
 return q
}
function plate(){
 let b=Buffer.from(orig)
 // Replace only the silhouette above the brow with the approved K04 crown.
 for(let y=230;y<=411;y++)for(let x=752;x<1005;x++){
  const i=ix(x,y),fade=ease((392-y)/23)
  copy(b,i,k04,i,fade)
 }
 // Take the old weapon out through the transparent corridor beside the skirt.
 const erase=[[185,1230],[475,915],[547,773],[618,796],[731,773],[760,827],[714,904],[684,913],[634,926],[590,955],[250,1306]]
 for(let y=770;y<1307;y++)for(let x=182;x<763;x++) if(mask(erase,x,y,1)>.5)b.writeUInt32LE(0,ix(x,y))
 // Keep A's collar, breastplate, belt, and skirt to the right of the cutline.
 const contour=[[398,435],[557,425],[693,419],[757,431],[824,458],[846,482],[847,502],[835,529],[852,550],[840,574],[848,594],[858,615],[865,646],[853,680],[842,704],[820,748],[794,789],[781,807],[774,822],[771,829],[766,836],[762,841],[747,854],[726,877],[706,900],[627,921],[437,879],[390,787]]
 for(let y=410;y<=924;y++)for(let x=401;x<870;x++){
  const i=ix(x,y)
  const weight=mask(contour,x+.5,y+.5,y<510?13:2)*ease((y-421)/33)
  if(weight<.001)continue
  const sc=540/rear.w,p=resample(rear,(x+.5-368)/sc-.5,(y+.5-390)/sc-.5,sc)
  merge(b,i,p,weight)
 }
 return b
}
const body=plate()

// Each pose is its own drawing. Register on the blue guard jewel using the physical grip length.
// n, Gx, Gy, blade angle, source Gx,Gy, source projected blade angle, uniform patch scale, spine offset
const forte=layer('arm_0037')
const data=[
 [36,603,660.5,3.40,581.3,532.7,2.95,.385,-1],
 [38,600,627.5,7.34,530,444.7,9.38,.393,-.35]
]
const rad=a=>a*Math.PI/180
// Retain the original A shoulder plate and the native collar above its seam.
const pauldron=[[755,607],[763,590],[772,575],[785,550],[797,526],[807,510],[834,499],[865,512],[869,567],[838,579],[813,590],[785,596],[764,603]]
function armCel(set) {
 const [n,gx,gy,degrees,rx,ry,refdeg,s,off]=set
 const angle=rad(degrees),turn=angle-rad(refdeg),ct=Math.cos(turn),st=Math.sin(turn)
 const co=Math.cos(angle),si=Math.sin(angle),ax=rad(29.73),a=Math.cos(ax),b=Math.sin(ax)
 const wrist=layer('elbow_00'+n,base)
 if(wrist.w!==1567||wrist.h!==1004)throw Error('Unexpected cel size')
 const img=Buffer.from(body)
 const [cx,cy,roll]=n===36?[961,605,-15.5]:[896,587,-11.6]
 for(let y=442;y<807;y++)for(let x=23;x<=880;x++){
  const i=ix(x,y),dx=x-gx,dy=y-gy,u=dx*co+dy*si,v=-dx*si+dy*co
  if(u< -39&&Math.abs(v)>21)continue
  let col=[0,0,0,0]
  const sx=rx+(dx*ct+dy*st)/s,sy=ry+(-dx*st+dy*ct)/s
  // Use the solid part of the sleeve to register the elbow under the fixed shoulder cap.
  if(u>-210&&sx>2&&sx<1300&&sy>0&&sy<940){
   const joint=n===38&&sx>=1011
   col=resample(wrist,sx+(joint?36:0),sy+(joint?3.25:0),s,turn)
   if(sx>990)col[3]*=ease((y-565)/4)
   if(n===36&&sy<383&&sx>977&&sx<1059)col[3]=0
   if(n===38&&sy<330&&sx>965)col[3]=0
   // Keep the attachment fixed; align only the freely suspended chain and drop.
   if(sy>=cy&&Math.abs(sx-cx)<82&&(n===36||sx<946||sy>605)){
    const d=rad(roll), dx=sx-cx,dy=sy-cy
    // Tuck a single spare link behind the clasp. The crystal stays rigid.
    const link=sy>cy+10?(n===36?14:9):0
    const ex=cx+dx*Math.cos(d)+dy*Math.sin(d)-link*.22,ey=cy-dx*Math.sin(d)+dy*Math.cos(d)+link
    if(ey>cy-1&&ey<860)col=resample(wrist,ex,ey,s,turn+d)
   }
  }
  // Native K04 blade and bevel.
  // This is one rigid registration of the straight steel; no change of blade length.
  if(n===38&&u< -38&&u>-210&&Math.abs(v)<17){
   // Match the same engraved ricasso through the turn.
   const q=rad(5.83),cs=Math.cos(q),sn=Math.sin(q)
   const lower=resample(forte,568+(u*cs-v*sn)/.405,501+(u*sn+v*cs)/.405,.405,angle-q)
   const t=ease((-38-u)/10)
   for(let c=0;c<4;c++)col[c]=col[c]*(1-t)+lower[c]*t
  }
  if(u< -60&&Math.abs(v)<19) {
   const vy=(v-off)*(n===36?-1:1),px=580.1+u*a-vy*b,py=502.65+u*b+vy*a
   const steel=at(k04,px,py)
   // Keep the bevel outline but discard the old gilded fillet under the new engraving.
   if(u>-194&&vy>4&&vy<11.3&&steel[0]>steel[2]-11){
    const clean=at(k04,580.1-212*a-5.6*b,502.65-212*b+5.6*a)
    for(let c=0;c<3;c++)steel[c]=clean[c]
   }
   const border=ease((Math.abs(v-off)-6.35)/1.8)*ease((-60-u)/44)
   const t=Math.max(border,ease((-186-u)/23))
   const l=col[3]*(1-t),r=steel[3]*t
   if(l+r>0)for(let c=0;c<3;c++)col[c]=(l*col[c]+r*steel[c])/(l+r)
   col[3]=l+r
  }
  if(col[3]>3)over(img,i,col)
  if(x>746&&x<876&&y<620&&y>490)copy(img,i,orig,i,mask(pauldron,x+.5,y+.5,1.4))
 }
 return img
}

// Drop faint detached matte noise, preserving partial coverage on real contours.
function matte(b,w,h){
 const core=new Uint8Array(w*h)
 for(let p=0;p<core.length;p++)if(b[4*p+3]>14)core[p]=1
 for(let p=0;p<w*h;p++){
  const i=4*p
  if(!b[i+3]){b.writeUInt32LE(0,i);continue}
  if(core[p])continue
  let near=false
  for(let q=-1;q<=1;q++)for(let r=-1;r<=1;r++)if(core[p+q*w+r])near=true
  if(!near)b.writeUInt32LE(0,i)
 }
}
function game(hi){
 const lo=ff(['-f','rawvideo','-pixel_format','rgba','-video_size','2048x1536','-i','pipe:0',
 '-vf',resize(1024,768),'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'],hi)
 matte(lo,1024,768)
 return lo
}
// The rest of the silhouette already passed cleanup; take those pixels including boots exactly.
function registered(b,s){
 const anchor=decode(reference(37,s)),w=s*1024,h=s*768
 for(let y=s*233;y<s*397;y++){
  const i=(y*w+10*s)*4
  b.copy(anchor,i,i,i+4*s*430)
 }
 const mask=new Uint8Array(w*h),queue=new Uint32Array(w*h)
 const first=w*s*315+s*452
 mask[first]=1;queue[0]=first
 let end=1
 for(let i=0;i<end;i++){
  const p=queue[i]
  for(let r=-1;r<=1;r++)for(let c=-1;c<=1;c++){
   const j=p+r*w+c
   if(!mask[j]&&anchor[j*4+3]>0){mask[j]=1;queue[end++]=j}
  }
 }
 if(end<102000*s*s||end>150000*s*s)throw Error('Invalid silhouette')
 for(let i=0;i<w*h;i++)if(!mask[i]){
  if(anchor[i*4+3]>14)throw Error('Check detached detail '+(i%w)+','+Math.floor(i/w))
  anchor.writeUInt32LE(0,4*i)
 }
 return anchor
}
for(const row of data){
 const hi=armCel(row)
 matte(hi,2048,1536)
 for(const [s,b] of [[2,hi],[1,game(hi)]]){
  put(dir+'/'+filename(row[0],s),png(registered(b,s),s))
 }
}
for(const n of [35,37,39])for(const s of [2,1])put(dir+'/'+filename(n,s),readFileSync(reference(n,s)))
