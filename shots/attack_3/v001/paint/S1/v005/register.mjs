// S1 animation v005. Run from the Astra root with Node 24 and FFmpeg.
// This shot keeps the seven individually drawn grips. Only the sleeve missed
// the continuous shoulder and elbow channels used by v004 on each side.
// The v004 plate, ink renderer and PNG encoder are retained in this version
// so earlier production scripts and renders can remain immutable.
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

function over(buf,i,p,t=1){
 const u=p[3]*t,v=buf[i+3]*(1-u/255)
 if(u+v<.5){buf.writeUInt32LE(0,i);return}
 for(let c=0;c<3;c++)buf[i+c]=Math.round((u*p[c]+v*buf[i+c])/(u+v))
 buf[i+3]=Math.round(u+v)
}


const base='shots/attack_3/v001/paint/S1/v004', previous='shots/attack_3/v001/paint/S1/v001', dir='shots/attack_3/v001/paint/S1/v005/canvas'
function filename(n,s){return 'astra_S1_src_'+String(n).padStart(4,'0')+'_v001_'+(s*1024)+'x'+(s*768)+'.png'}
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

const rad=a=>a*Math.PI/180
function evalTrack(track,n) {
 let i=0
 while(i<track.length-2&&track[i+1][0]<n)i++
 const a=track[Math.max(0,i-1)],b=track[i],c=track[i+1],d=track[Math.min(track.length-1,i+2)]
 const len=c[0]-b[0],t=Math.min(1,Math.max(0,(n-b[0])/len))
 return b.slice(1).map((x,j)=>{
  const y=c[j+1],u=(x-a[j+1])/(b[0]-a[0]),v=(y-x)/len,w=(d[j+1]-y)/(d[0]-c[0])
  const m=Number.isFinite(u)?(u*v>0?2*u*v/(u+v):0):v
  const k=Number.isFinite(w)?(w*v>0?2*w*v/(w+v):0):v
  return +(x+(3*t*t-2*t*t*t)*(y-x)+len*t*(1-t)*(m*(1-t)-k*t)).toFixed(4)
 })
}
const pauldron=[[755,607],[763,590],[772,575],[785,550],[797,526],[807,510],[834,499],[865,512],[869,567],[838,579],[813,590],[785,596],[764,603]]

// Shoulder (807.5,559) sits behind the gold trim. Radius accounts for the
// outside of the fabric appearing as the elbow turns. The continuation at
// 33 and 41 is rendered by the original v004 generator.
const elbowKeys = [
 [33,804.6,675.9,20],[34,804.9,675.95,20.4],[35,805.1,674.55,21.1],
 [36,805.1,672.95,22.1],[37,805,671.35,23.2],[38,804.8,670.7,24.2],
 [39,804.2,671.0,25],[40,803,672.05,25.6],[41,800.8,672.8,25.6]
]
// x, y, sleeve half width and tangent at the trailing edge of each cuff.
// The [y, x] pairs delimit the foreground with a scanline holdout.
// Source art coordinates are fixed. Neither the sword nor hand is re-posed.
const links = new Map([
 [34,[766,680,17.4,-2, [[639,765],[671,765],[683,775],[693,779],[698,775],[705,773],[710,772]]]],
 [35,[764,671.4,18.2,-1, [[636,764],[667,764],[676,770],[684,776.5],[689,770.5],[695,766],[705,760]]]],
 [36,[761,664.7,18.4,1, [[628,761],[656,761],[666,766],[675.5,773.5],[680,769],[687,765],[690,760],[698,760],[707,766]]]],
 [37,[775,659.5,19.4,17, [[625,772],[639,778],[641,783],[645,787],[647,788],[650,788.5],[669,788],[672,787.5],[675,786.5],[679,783],[680,781.5],[681,773],[688,761]]]],
 [38,[775,657.9,20,18, [[620,771],[636,774],[639,781],[643,785],[645,785.5],[650,786],[669,786],[675,781],[678,778],[680,772],[686,763]]]],
 [39,[766,667.7,18.2,6, [[628,772],[642,768],[651,765],[668,764],[687,764],[701,756]]]],
 [40,[756,671.4,17.2,11, [[606,771],[633,771],[643,766],[651,756],[673,754],[687,754],[697,752]]]]
])
function armInk(img,n){
 const [ex,ey,r]=evalTrack(elbowKeys,n)
 const [cx,cy,r0,t]=links.get(n),a=rad(t)
 const sx=807.5-5*ease((n-42)/11),sy=559, arm=Math.atan2(sy-ey,sx-ex)
 const fx=Math.cos(a),fy=Math.sin(a),fa=Math.atan2(ey-cy,ex-cx)
 const ax=Math.cos(arm),ay=Math.sin(arm),tx=Math.cos(fa),ty=Math.sin(fa)
 const pts=[]
 const length=Math.hypot(cx-ex,cy-ey)
 const q=Math.min(length*.28,18)
 // Cuff -> elbow. Change the tangent towards the elbow without transforming the hand.
 for(let step=-4;step<=30;step++){
  let f=step/30, h=1-f
  const x=cx+(ex-cx)*f*f*(3-2*f)+3*f*h*(h*fx*q-f*tx*q)
  const y=cy+(ey-cy)*f*f*(3-2*f)+3*f*h*(h*fy*q-f*ty*q)
  pts.push([x,y,r0+(r-r0)*ease(f)+1.24*Math.sin(f*Math.PI)])
 }
 for(let step=1;step<=32;step++){
  const f=step/32,bow=Math.sin(f*Math.PI)*1.1
  pts.push([ex+(sx-ex)*f-ay*bow,ey+(sy-ey)*f+ax*bow,r+(Math.min(23,r+.8)-r)*ease(f)])
 }
 const startX=Math.floor(Math.min(ex,cx,sx)-40),startY=Math.floor(Math.min(ey,cy,sy)-38)
 const endX=Math.ceil(Math.max(ex,cx,sx)+36),endY=Math.ceil(Math.max(ey,cy,sy)+38)
 const w=endX-startX,h=endY-startY,N=w*h
 const dist=new Float32Array(N).fill(99),sh=new Float32Array(N),foreDist=new Float32Array(N).fill(99),other=new Float32Array(N).fill(99)
 for(let k=1;k<pts.length;k++){
  let [x0,y0,rad0]=pts[k-1],[x1,y1,rad1]=pts[k],dx=x1-x0,dy=y1-y0
  const D=dx*dx+dy*dy,rr=Math.ceil(Math.max(rad0,rad1)+5)
  const left=Math.floor(Math.min(x0,x1))-rr,right=Math.ceil(Math.max(x0,x1))+rr
  for(let y=Math.floor(Math.min(y0,y1))-rr;y<=Math.ceil(Math.max(y0,y1))+rr;y++)for(let x=left;x<=right;x++){
   const xx=x-x0,yy=y-y0,k0=(y-startY)*w+x-startX
   const f=clamp((xx*dx+yy*dy)/D),ux=xx-f*dx,uy=yy-f*dy,radius=rad0+(rad1-rad0)*f,dd=Math.sqrt(ux*ux+uy*uy)-radius
   if(k<=34)foreDist[k0]=Math.min(foreDist[k0],dd)
   else other[k0]=Math.min(other[k0],dd)
   if(dd<dist[k0]){
    dist[k0]=dd
    const light=ux*.645+uy*.764
    sh[k0]=Math.min(-dd,3.2+light*.36)
   }
  }
 }
 for(let y=startY;y<endY;y++)for(let x=startX;x<endX;x++){
  const ii=(y-startY)*w+x-startX,sd=dist[ii]-1.7*clamp(1-Math.abs(foreDist[ii]-other[ii])/6.8)**2*ease((ey-y)/10)
  if(sd>1.1||y<565)continue
  const reach=(x-cx)*fx+(y-cy)*fy
  if(reach< -7&&x<779)continue
  let dark=ease((sh[ii]+sd+1.3)/1.6)*ease((sh[ii]+.75)/1.5)
  const strength=.57+.43*ease((n-18)/13)
  dark*=strength
  const ink=(1-ease((-sd-.05)/1.6))*strength
  const shade=ease((598-y-(x-782)*.29)/10)
  let col=[237,226,232,255]
  const L=[181,168,197],M=[109,96,139]
  for(let p=0;p<3;p++)col[p]=col[p]+(L[p]-col[p])*Math.max(.73*dark,.66*shade)+(M[p]-col[p])*.87*ink
  const fade=Math.max(ease((reach+7)/5),ease((x-776)/3))*ease((y-565)/5)
  over(img,ix(x,y),col,ease((.95-sd)/1.85)*fade)
 }
 // Tapered cloth folds follow the inner corner of the sleeve.
 const bend=ease((n-14)/20)
 const swivel=ease((n-42)/13)
 const theta=rad(25-4*bend+35*swivel)
 const tx1=Math.cos(theta),ty1=Math.sin(theta)
 const cx1=ex+(1.1-6.5*bend+10*swivel),cy1=ey-r*(.22+.41*bend+.04*swivel)
 for(let y=Math.floor(cy1-24);y<cy1+25;y++)for(let x=Math.floor(cx1-24);x<cx1+25;x++){
  const ii=(y-startY)*w+x-startX
  if(!(dist[ii]<-.7))continue
  const u0=(x-cx1)*tx1+(y-cy1)*ty1,v0=(y-cy1)*tx1-(x-cx1)*ty1
  for(let m=0;m<2;m++){
   const t=(u0+(m?4.5:0))/(m?14:17)
   if(Math.abs(t)>1)continue
   const d=v0-(m?3.5:-1)-(m?4:5.6)*t*t
   const thick=(m?1.22:1.86)*(1-t*t)
   const fade=ease((thick+.7-Math.abs(d))/1.48)
   if(fade>0)over(img,ix(x,y),[152,137,176,170],fade*(m?bend*.79:1))
  }
 }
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

// Overlap during the wrist turn is handled by the original foreground exposure.
// Contours travel according to the animation tracks, never by warping a cel.
function holdout(n,y){
 const points=links.get(n)[4]
 let i=0
 while(i+1<points.length&&y>points[i+1][0])i++
 const [ya,xa]=points[i]
 if(i+1===points.length||y<=ya)return xa
 const [yb,xb]=points[i+1]
 return xa+(xb-xa)*(y-ya)/(yb-ya)
}
const source=(n,s)=>base+'/canvas/'+filename(n,s)
function render(n,folder){
 const stage=Buffer.from(body)
 armInk(stage,n)
 const high=decode(source(n,2))
 for(let y=562;y<708;y++){
  const cut=holdout(n,y)
  for(let x=Math.floor(cut);x<850;x++){
   const i=ix(x,y)
   if(y<620)copy(stage,i,orig,i,mask(pauldron,x+.5,y+.5,1.4))
   copy(high,i,stage,i,ease((x-cut)/2.1))
  }
 }
 const low=decode(source(n,1)),composite=game(high)
 for(let y=281;y<354;y++) {
  const first=(y*1024+375)*4
  composite.copy(low,first,first,first+50*4)
 }
 put(folder+'/'+filename(n,2),png(high,2))
 put(folder+'/'+filename(n,1),png(low,1))
}
const review=process.argv[2]==='--proof'
if(review&&!/^t[0-9]+$/.test(process.argv[3]))throw Error('Expected a proof name such as t1')
const folder=review?'output/s1-motion-v002/'+process.argv[3]:dir
for(let n=0;n<72;n++){
 if(links.has(n))render(n,folder)
 else if(!review||[33,41].includes(n)){
  for(const s of [1,2]) put(folder+'/'+filename(n,s),readFileSync(source(n,s)))
 }
}
