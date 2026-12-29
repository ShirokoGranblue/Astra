// Render S1 v006 from the source artwork and the existing motion channels.
// The turn uses the v005 joints and its original seven occlusion mattes.
// Run from Astra with Node 24. Use --proof t1 to review selected exposures.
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


const base='shots/attack_3/v001/paint/S1/v004', previous='shots/attack_3/v001/paint/S1/v001', dir='shots/attack_3/v001/paint/S1/v006/canvas'
function filename(n,s){return 'astra_S1_src_'+String(n).padStart(4,'0')+'_v001_'+(s*1024)+'x'+(s*768)+'.png'}
const approved='shots/attack_3/v001/paint/S1/v003'
function reference(n,s){return approved+'/canvas/'+filename(n,s)}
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
// Hand and blade landmarks in master pixels. Timeline is indexed in source frames.
const axes=[[0,650.3,850.4,-45.02],[4,650.1,850.6,-44.99],[8,649.2,850.65,-44.84],[11,647.1,850,-44.57],[14,642.8,847.2,-43.52],[17,633.6,841.9,-41.4],[20,621,832,-37.54],[22,613.5,821.4,-34],[24,608.3,807.4,-29.9],[26,605.8,791.1,-24.9],[28,606,771.7,-19.1],[30,610.7,748.6,-13.25],[32,614,721.6,-7.65],[33,612.9,707.7,-4.53],[34,610,693,-1.58],[35,606,677,1.24],[36,603,660.5,3.4],[37,601,644,5.65],[38,600,627.5,7.34],[39,600,613,8.8],[40,603,599,10.15],[41,605.2,585.8,11.16],[42,605.7,573.5,12.28],[43,604.3,562.2,13.55],[44,602.1,552.5,14.97],[46,596.7,538.1,18.12],[48,591,527.7,21.32],[50,585.8,519.4,24.07],[52,582.4,512.1,26.41],[54,580.7,507.7,28.05],[56,579.8,504.65,29.1],[59,579.6,502.55,29.68],[62,580.2,502.25,29.84],[65,580.5,502.8,29.76],[68,580.15,502.64,29.72],[71,580.1,502.65,29.73]]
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
const half=layer('blink_0034',approved),closed=layer('close',base)
const poses=[["lower",826.46,744.29,-28.87,0.389],null,["elbow_0034",585.69,573.63,-0.83,0.3715],["mid",561.49,361.52,8.2,0.371],null,["high",536.34,369.45,26.5,0.314]].map(key=>{
 if(!key)return null
 const [name,x,y,deg,s]=key
 const pic=layer(name,name==='elbow_0034'?approved:base),ang=rad(deg)
 return {pic,x,y,s,ang,c:Math.cos(ang)/s,t:Math.sin(ang)/s}
})
const forte=layer('arm_0037')
const bridge=decode(reference(37,2)), bridgeLo=decode(reference(37,1))
// Anchor the clean hair and boot silhouettes outside the swept sector of the sword.
for(let y=0;y<1536;y++)for(let x=0;x<2048;x++)if(x>873||y>1250||y<211||(y<465&&x>680)||(x>580&&y>976)){
 const i=ix(x,y);body.writeUInt32LE(bridge.readUInt32LE(i),i)
}
function eyes(n,img){
 const blink=[30,34,46].includes(n)?half:[31,32,33,42,43,44,45].includes(n)?closed:null
 if(!blink)return
 const left=[[886,418],[899,417],[914,417],[924,421],[925,431],[918,438],[905,438],[896,434]]
 const right=[[933,426],[939,424],[947,423],[952,428],[944,441],[934,441]]
 const sc=192/blink.w
 for(let y=410;y<447;y++)for(let x=883;x<956;x++){
  const i=ix(x,y)
  const weight=mask(x<930?left:right,x+.5,y+.5,2)
  if(weight<.001)continue
  const color=resample(blink,(x+.5-808)/sc-.5,(y+.5-326-(blink===half ? .95 : 1.25))/sc-.5,sc,0,6)
  over(img,i,color,weight)
 }
}
function local(p,u,v,turn){
 return resample(p.pic,p.x+p.c*u-p.t*v,p.y+p.t*u+p.c*v,p.s,turn-p.ang)
}

// New sleeve drawing for each exposure. A tapered Bezier centerline defines each
// bone. Signed distance gives two cel tones, outer ink and the crease at the bend.
const elbowKeys=[[0,768,653,20],[11,768.6,652.1,20],[17,770.8,652.65,20],[22,777,657,20],[25,784,662,20],[28,792.7,665.9,20],[31,802.7,670.4,20],[34,804.8,677.8,20],[40,803,674,26],[41,800.8,672.8,25.6],[44,783,671.4,24.4],[47,754,671,23.2],[51,727,669.5,22.2],[56,711,667.7,22.5],[60,708,668.2,22.7],[65,709,668.9,22.8],[71,708.5,668,22.8]]
// u, v, sleeve half width, tangent, pommel clasp, 3/4-view grip.
const cuts=[
 [156,-29.6,16.1,-11,155,17],
 null,
 [158,-9.5,17.4,-2,147,16],
 [157,46.6,16.7,8,151,16],
 null,
 [145,61.0,17.4,24,152,14]
]

// Shoulder (807.5,559) sits behind the gold trim. Radius accounts for the
// outside of the fabric appearing as the elbow turns. The continuation at
// 33 and 41 is rendered by the original v004 generator.
const turnElbows = [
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
function armInk(img,n,j,world,angle){
 const turn=links.has(n)
 const [ex,ey,r]=evalTrack(turn?turnElbows:elbowKeys,n)
 const [u,v,r0,t]=turn ? links.get(n) : cuts[j]
 const [cx,cy]=turn ? [u,v] : world(u,v),a=turn ? rad(t) : angle+rad(t)
 const sx=807.5-5*ease((n-42)/11),sy=559, arm=Math.atan2(sy-ey,sx-ex)
 const fx=Math.cos(a),fy=Math.sin(a),fa=Math.atan2(ey-cy,ex-cx)
 const ax=Math.cos(arm),ay=Math.sin(arm),tx=Math.cos(fa),ty=Math.sin(fa)
 const pts=[]
 const length=Math.hypot(cx-ex,cy-ey)
 const q=turn?Math.min(length*.28,18):Math.min(length*.37,29)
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
    sh[k0]=3.2+light*.36
   }
  }
 }
 for(let y=startY;y<endY;y++)for(let x=startX;x<endX;x++){
  const ii=(y-startY)*w+x-startX,sd=dist[ii]-1.7*clamp(1-Math.abs(foreDist[ii]-other[ii])/6.8)**2*ease((ey-y)/10)
  if(sd>1.1||y<565)continue
  const reach=(x-cx)*fx+(y-cy)*fy
  if(turn ? reach< -7&&x<779 : reach< -6)continue
  // The contour union pushes sd out at the elbow. Light is calculated
  // from one consistent distance so the join cannot cut a slit in the shadow.
  const rim=ease((sh[ii]+sd+1.0)/1.6)
  const shade=Math.max(rim,ease((598-y-(x-782)*.29)/10))
  const ink=1-ease((-sd-.05)/1.6)
  const col=[240,230,237,255], shadow=[208,197,218], line=[130,116,153]
  for(let p=0;p<3;p++){
   const tone=col[p]+(shadow[p]-col[p])*shade
   col[p]=tone+(line[p]-tone)*ink
  }
  const fade=(turn?Math.max(ease((reach+7)/5),ease((x-776)/3)):ease((reach+6)/5))*ease((y-565)/5)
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
   if(fade>0)over(img,ix(x,y),[149,135,172,155],fade*(m?bend*.79:1))
  }
 }
}
// Only the two axial rigid pieces, straight blade and suspended crystal, share material across poses.
const swing=[[0,-1,.354],[5,-1.8,.354],[11,-.75,.354],[17,-3,.357],[20,-6.5,.357],[25,-9.2,.361],[30,-6.2,.37],[34,0,.3715],[40,21,.365],[42,25,.36],[45,33,.351],[47,37,.342],[49,31,.338],[52,16,.335],[55,5,.331],[58,-3,.33],[60,-7,.329],[63,-7.7,.328],[66,-5.2,.328],[69,-1.6,.328],[71,-.3,.328]]
function pendant(img,n,j,world){
 const [p,q]=world(...cuts[j].slice(4))
 const [angle,s]=evalTrack(swing,n),a=rad(angle),cs=Math.cos(a),sn=Math.sin(a)
 const pic=poses[2].pic
 for(let y=Math.floor(q)-6;y<q+82;y++)for(let x=Math.floor(p)-60;x<p+36;x++){
  const dx=x-p,dy=y-q,u=(dx*cs+dy*sn)/s,v=(dy*cs-dx*sn)/s
  if(v< -10||v>210||Math.abs(u)>(v<51?10.9:31))continue
  let col=resample(pic,982.4+u,618+v,s,a)
  if(col[3]>4)over(img,ix(x,y),col,ease((v+10)/6))
 }
}
function paint(n) {
 const [gx,gy,degrees]=evalTrack(axes,n)
 const angle=rad(degrees),co=Math.cos(angle),si=Math.sin(angle),ax=rad(29.73),a=Math.cos(ax),b=Math.sin(ax)
 const world=(u,v)=>[gx+u*co-v*si,gy+u*si+v*co]
 const img=Buffer.from(body)
 eyes(n,img)
 const j=n<=23?0:n<=33?2:n<=44?3:5
 // A second rigidly registered cel for the cuff turns about the base of the palm.
 const roll=rad(j===0?7.9*ease((n-14)/10):j===3?6.85*ease((n-40)/5):0)
 const xc=j===3?78:56,yc=j===0?-12:24, rc=Math.cos(roll),rs=Math.sin(roll)
 const wristPoint=(u,v)=>world(xc+(u-xc)*rc-(v-yc)*rs,yc+(v-yc)*rc+(u-xc)*rs)
 armInk(img,n,j,wristPoint,angle+roll)
 for(let y=491;y<620;y++)for(let x=747;x<876;x++){
  const i=ix(x,y)
  copy(img,i,orig,i,mask(pauldron,x+.5,y+.5,1.4))
 }
 const p=poses[j],off=n<34 ? -.8 : -.6
 const [X,Y]=world(-550,0)
 const y0=Math.floor(Math.min(gy-202,Y-20)),y1=Math.ceil(Math.max(gy+175,Y+20))
 for(let y=y0;y<y1;y++)for(let x=Math.max(0,Math.floor(X-12));x<gx+220;x++){
  const i=ix(x,y),dx=x-gx,dy=y-gy,u=dx*co+dy*si,v=-dx*si+dy*co
  if(u< -39&&Math.abs(v)>21)continue
  if(u>179||v< -77||v>119)continue
  let col=[0,0,0,0]
  if(u> -210){
   const [u0,v0,r0,ad]=cuts[j],t=rad(ad)
   const threshold=(u-u0)*Math.cos(t)+(v-v0)*Math.sin(t)
   const leavePommel=u>117&&u<169&&Math.abs(v-3)<16&&(j!==2||u<159.5+Math.max(0,9-Math.abs(v-4)*.94))
   if((threshold<6||leavePommel)&&!(j===2&&v>=16&&u>125)&&!(j===3&&v< -19&&u>121)&&!(j===5&&v< -19&&u>130)){
    col=local(p,u,v,angle)
    if(!leavePommel)col[3]*=ease((5-threshold)/6)
    if(j===2&&u>159&&v> -8)col[3]*=ease((167.8-Math.abs(v-4)*.79-u)/1.1)
   }
   if(roll!==0&&u>54){
    // Preserve the entire finger/handle occlusion of the original hand drawing.
    const dist=j===0?-v-4.5:v-(u<83?12.8:u<125?9.3:19.1)
    const x1=xc+(u-xc)*rc+(v-yc)*rs, y1=yc+(v-yc)*rc-(u-xc)*rs
    const mix=j===3?ease((u-66)/12)*(u<83?ease((y1-10.5)/2):1):ease((u-55)/17)
    if(dist>0)col[3]*=1-mix
    const cut=(x1-u0)*Math.cos(t)+(y1-v0)*Math.sin(t)
    if(cut<5&&x1>44&&(j===0?y1< -4.1:y1>9.15)&&(j===0?Math.abs(y1-v0)<52:y1>=(x1>120?19:10.35)&&y1<115)){
     const inner=local(p,x1,y1,angle+roll)
     const cover=mix*ease((5-cut)/6)
     if(dist>0){
      const a0=col[3],a1=inner[3]*cover
      for(let k=0;k<3;k++)col[k]=(a0*col[k]+a1*inner[k])/(a0+a1||1)
      col[3]=a0+a1
     }else if(j===0&&y1< -6.3&&v< -3.5&&u<129&&inner[3]>8)col=inner
    }
   }
   if(u< -37&&Math.abs(v)<18){
    const q=rad(5.83),cs=Math.cos(q),sn=Math.sin(q)
    const lower=n<34?local(poses[2],u,v,angle):resample(forte,568+(u*cs-v*sn)/.405,501+(u*sn+v*cs)/.405,.405,angle-q)
    const t=ease((-37-u)/9)
    for(let c=0;c<4;c++)col[c]=col[c]*(1-t)+lower[c]*t
   }
  }
  if(u< -60&&Math.abs(v)<19) {
   const vy=(v-off)*(n<34?-1:1),px=580.1+u*a-vy*b,py=502.65+u*b+vy*a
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

 }
 pendant(img,n,j,world)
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
function clean(b,s,n) {
 const w=1024*s,h=768*s,anchor=b
 const fixed=s===1?bridgeLo:bridge
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const X=x*2/s,Y=y*2/s
  if((X>=880&&!(X<962&&Y>=407&&Y<450))||Y>1252||Y<207||(Y<461&&X>680&&!(X>=878&&X<962&&Y>=407&&Y<450))||(Y>976&&X>=580)){
   const k=(y*w+x)*4;b.writeUInt32LE(fixed.readUInt32LE(k),k)
  }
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
 let largest=0,pt=[]
 for(let i=0;i<w*h;i++)if(!mask[i]){
  if(anchor[i*4+3]>30 && anchor[i*4+3]>largest){largest=anchor[i*4+3];pt=[i%w,Math.floor(i/w)]}
  anchor.writeUInt32LE(0,4*i)
 }
 if(largest>80)console.warn("Inspect loose ink",n,s,largest,pt)
 return anchor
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

// Offsets of the cel midtones, measured in the local basis of the hand.
// Each row belongs to an artwork layer, not to screen position or time.
// Matte leather | skin | warm gold | ivory. Keep original highlights and ink.
const grade=[
 [[12,12,17],[0,3,6],[5,10,28],[6,10,13]],     // lowered
 [[11,10,13],[1,4,6],[2,4,32],[4,8,10]],     // through 0034
 [[6,4,5],[2,4,2],[0,-3,-12],[3,6,8]],       // 0035
 [[5,5,7],[1,3,4],[3,3,-5],[5,9,10]],        // 0036
 [[-7,-6,-5],[1,-4,-1],[-1,-2,-14],[2,3,4]], // 0037
 [[7,8,6],[1,4,5],[0,5,1],[3,3,5]],         // 0038
 [[10,10,8],[0,4,3],[-3,2,3],[1,6,8]],       // 0039
 [[-8,-4,-6],[-1,-2,-3],[-4,-1,-1],[0,3,4]],// 0040
 [[-8,-4,-6],[0,-2,-3],[5,10,13],[1,4,5]],  // mid
 [[11,12,9],[0,3,3],[-3,3,10],[0,2,2]]       // raised
]
function rightArmTones(img,n){
 const [gx,gy,theta]=evalTrack(axes,n),c=Math.cos(rad(theta)),s=Math.sin(rad(theta))
 const [leather,skin,gold,ivory]=grade[n<=23?0:n<=34?1:n<=40?n-33:n<=44?8:9]
 // Keep the grade on the rotating material. In particular the deep blue
 // grip, the pommel and its chain pass through the gauntlet during the turn.
 for(let y=Math.floor(gy-168);y<=gy+180;y++) for(let x=Math.floor(gx-16);x<=gx+202;x++){
  const dx=x-gx,dy=y-gy,u=dx*c+dy*s,v=dy*c-dx*s
  if(u<12||u>198||v< -67||v>104)continue
  const i=ix(x,y),r=img[i],g=img[i+1],b=img[i+2]
  if(img[i+3]<36||u<18||b-r>48)continue
  // The dark wrapping and the gold cross-lacing run along v=0.
  // The palm is in front of them while it rolls across the grip.
  if(u>=83 && u<=161 && Math.abs(v)<8.5 && (n>=37||v>-3||r>130||b-r>20))continue
  if(u>=123 && u<=161 && Math.abs(v-2)<13 && (n<37||n>38))continue
  let mix=0,tone
  if(r<145&&u<145){
   const hand=ease((u-13)/13)*ease((145-u)/12)*ease((68-Math.abs(v))/12)
   const neutral=ease((32-b+r)/10)*ease((22-r+g)/10)*ease((28-b+g)/7)
   const value=ease((g-21)/29)*ease((134-g)/30)
   mix=hand*neutral*value
   tone=leather
  }else if(u<87&&Math.abs(v)<42&&r>155&&g>b){
   mix=ease((u-13)/9)*ease((87-u)/10)*ease((41-Math.abs(v))/8)
      *ease((r-155)/55)*ease((r-g-7)/20)*ease((35-g+b)/10)
   tone=skin
  }else if(u>80&&r>172){
   let weight
   if(n===37||n===38) weight=ease((x-757)/6)*ease((792-x)/6)*ease((y-630)/9)*ease((687-y)/9)
   else{
    const side=n<=36?-v:v
    weight=ease((u-80)/13)*ease((167-u)/12)*ease((side-7)/6)
       *ease(((n<=36?61:94)-side)/10)
   }
   if(weight<=0)continue
   const au=ease((r-b-8)/44)*ease((g-b-3)/22)
   const cloth=ease((r-206)/25)*ease((b-201)/24)*ease((r-b+7)/8)*ease((23-r+g)/6)
   weight*=ease((r-172)/50)
   if(au>cloth){tone=gold;mix=weight*au}
   else{tone=ivory;mix=weight*cloth}
  }
  if(mix>0)for(let j=0;j<3;j++)img[i+j]=Math.max(0,Math.min(255,Math.round(img[i+j]+mix*tone[j])))
 }
}
const source=(n,s)=>base+'/canvas/'+filename(n,s)
function turnCel(n){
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
 return high
}
function make(n,folder){
 const hi=links.has(n)?turnCel(n):paint(n)
 rightArmTones(hi,n)
 matte(hi,2048,1536)
 for(const [s,buffer] of [[2,hi],[1,game(hi)]]){
  put(folder+'/'+filename(n,s),png(clean(buffer,s,n),s))
 }
}
const review=process.argv[2]==='--proof'
if(review&&!/^t[0-9]+$/.test(process.argv[3]))throw Error('Expected a proof name such as t1')
const folder=review?'output/s1-motion-v003/'+process.argv[3]:dir
const subset=[0,23,24,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,71]
for(let i=0;i<72;i++)if(!review||subset.includes(i))make(i,folder)
