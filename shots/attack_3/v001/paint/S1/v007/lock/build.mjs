// Run from Astra: node shots/attack_3/v001/paint/S1/v007/lock/build.mjs
// 2048 x 1536 interleaved straight sRGB RGBA8 under-paint and foreground A8.
// Preserve v006's original RGB, including all hand grading, via premultiplied
// residual compositing: result = original + (1-mask)*(newBase - oldBase).
// The isolated matte comes from replaying the v006, v003, v002 and v001
// drawing channels on transparent black. The white shoulder cape is body art.
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
const root='shots/attack_3/v001/paint/S1'
const output=root+'/v007/lock/'
const W=2048,H=1536,N=W*H
const transparent=Buffer.alloc(4*N)
function read(file){
 const p=spawnSync('ffmpeg',['-v','error','-nostdin','-i',file,'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'],{maxBuffer:48<<20,windowsHide:true})
 if(p.error||p.status)throw p.error||Error(p.stderr.toString())
 return p.stdout
}
const decode=read
function put(name,data){
 if(existsSync(output+name))assert(readFileSync(output+name).equals(data),'retain earlier result '+name)
 else writeFileSync(output+name,data,{flag:'wx'})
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


const base='shots/attack_3/v001/paint/S1/v004', previous='shots/attack_3/v001/paint/S1/v001'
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
const poses=[["lower",826.46,744.29,-28.87,0.389],null,["elbow_0034",585.69,573.63,-0.83,0.3715],["mid",561.49,361.52,8.2,0.371],null,["high",536.34,369.45,26.5,0.314]].map(key=>{
 if(!key)return null
 const [name,x,y,deg,s]=key
 const pic=layer(name,name==='elbow_0034'?approved:base),ang=rad(deg)
 return {pic,x,y,s,ang,c:Math.cos(ang)/s,t:Math.sin(ang)/s}
})
const forte=layer('arm_0037')
const bridge=decode(reference(37,2))
// Anchor the clean hair and boot silhouettes outside the swept sector of the sword.
for(let y=0;y<1536;y++)for(let x=0;x<2048;x++)if(x>873||y>1250||y<211||(y<465&&x>680)||(x>580&&y>976)){
 const i=ix(x,y);body.writeUInt32LE(bridge.readUInt32LE(i),i)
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
 const img=Buffer.alloc(N*4)
 const j=n<=23?0:n<=33?2:n<=44?3:5
 // A second rigidly registered cel for the cuff turns about the base of the palm.
 const roll=rad(j===0?7.9*ease((n-14)/10):j===3?6.85*ease((n-40)/5):0)
 const xc=j===3?78:56,yc=j===0?-12:24, rc=Math.cos(roll),rs=Math.sin(roll)
 const wristPoint=(u,v)=>world(xc+(u-xc)*rc-(v-yc)*rs,yc+(v-yc)*rc+(u-xc)*rs)
 armInk(img,n,j,wristPoint,angle+roll)
 for(let y=491;y<620;y++)for(let x=747;x<876;x++){
  const i=ix(x,y)
  copy(img,i,transparent,i,mask(pauldron,x+.5,y+.5,1.4))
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

function holdout(n,y){
 const points=links.get(n)[4]
 let i=0
 while(i+1<points.length&&y>points[i+1][0])i++
 const [ya,xa]=points[i]
 if(i+1===points.length||y<=ya)return xa
 const [yb,xb]=points[i+1]
 return xa+(xb-xa)*(y-ya)/(yb-ya)
}

// Registered landmarks from the original, individually drawn turn poses.
// n, guard X/Y, axis, reference X/Y, source axis, scale, spine offset.
const turnData=[
 [34,610,693,-1.58,585.69,573.63,-.83,.3715,-.8],
 [35,606,677,1.22,590,566,0.15,.380,-.5],
 [36,603,660.5,3.40,581.3,532.7,2.95,.385,-1],
 [37,601,644,5.66,568,501,5.83,.405,-.85],
 [38,600,627.5,7.34,530,444.7,9.38,.393,-.35],
 [39,600,613,8.78,564,406,9.03,.376,-.85],
 [40,603,599,10.15,561.49,361.52,8.20,.371,-.6]
]
function armCel(set) {
 const [n,gx,gy,degrees,rx,ry,refdeg,s,off]=set
 const angle=rad(degrees),turn=angle-rad(refdeg),ct=Math.cos(turn),st=Math.sin(turn)
 const co=Math.cos(angle),si=Math.sin(angle),ax=rad(29.73),a=Math.cos(ax),b=Math.sin(ax)
 const forearm=layer(n===40?'elbow_0040c':'elbow_00'+n,[34,40].includes(n)?approved:[36,38].includes(n)?root+'/v002':previous)
 const wrist=n===37?forte:forearm
 const img=Buffer.alloc(4*N)
 const [cx,cy,roll]=n===36?[961,605,-15.5]:[896,587,-11.6]
 for(let y=442;y<807;y++)for(let x=23;x<=880;x++){
  const i=ix(x,y),dx=x-gx,dy=y-gy,u=dx*co+dy*si,v=-dx*si+dy*co
  if(u< -39&&Math.abs(v)>21)continue
  let col=[0,0,0,0]
  const sx=rx+(dx*ct+dy*st)/s,sy=ry+(-dx*st+dy*ct)/s
  // Join in the solid area of the pale sleeve. Keep the grip clear of the elbow.
  if(u>-210&&sx>2&&sx<1300&&sy>0&&sy<940){
   if(n===36||n===38){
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
   }else if(n===34||n===40){
    col=resample(wrist,sx,sy,s,turn)
    if(sx>985)col[3]*=ease((y-565)/4)
    if(n===34&&sy<385&&sx>1000)col[3]=0
    if(n===40&&sy<320&&sx>970)col[3]=0
   }else{
    if(n===37&&sx>1029)col=resample(forearm,sx+22,sy-1.2,s,turn)
    else col=resample(wrist,sx,sy,s,turn)
    if(sx>985) col[3]*=ease((y-566)/4)
    if(n===35&&sy<382&&sx>980&&sx<1061)col[3]=0
    if(n===39&&sy<307&&sx>980) col[3]=0
   }

  }
  // Native K04 blade from the point to the unengraved portion of the forte.
  // This is one rigid registration of the straight steel; no change of blade length.
  if(n>=38&&u< -38&&u>-210&&Math.abs(v)<17){
   // Match the same engraved ricasso through the turn.
   const q=rad(5.83),cs=Math.cos(q),sn=Math.sin(q)
   const lower=resample(forte,568+(u*cs-v*sn)/.405,501+(u*sn+v*cs)/.405,.405,angle-q)
   const t=ease((-38-u)/10)
   for(let c=0;c<4;c++)col[c]=col[c]*(1-t)+lower[c]*t
  }
  if(u< -60&&Math.abs(v)<19) {
   const vy=(v-off)*(n<=36?-1:1),px=580.1+u*a-vy*b,py=502.65+u*b+vy*a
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
  if(x>746&&x<876&&y<620&&y>490)copy(img,i,transparent,i,mask(pauldron,x+.5,y+.5,1.4))
 }
 return img
}

function turnCel(n){
 const stage=Buffer.alloc(4*N)
 armInk(stage,n)
 const high=armCel(turnData[n-34])
 for(let y=562;y<708;y++){
  const cut=holdout(n,y)
  for(let x=Math.floor(cut);x<850;x++){
   const i=ix(x,y)
   if(y<620)copy(stage,i,transparent,i,mask(pauldron,x+.5,y+.5,1.4))
   copy(high,i,stage,i,ease((x-cut)/2.1))
  }
 }
 return high
}

// Reinstate the shoulder in the under-paint, including its exact original hem.
for(let y=491;y<620;y++)for(let x=747;x<876;x++){
 const i=ix(x,y)
 copy(body,i,orig,i,mask(pauldron,x+.5,y+.5,1.4))
}
const frameName=n=>('0000'+n).slice(-4)
// v001/export.mjs removed the final few pixels of the idle sword's old
// blue drop from the ivory skirt. v006 only inherited the fix on 34..40.
// Promote that cleaned edge to the common under-paint on all 16 exposures.
const stats=[]
const records=new Map(readFileSync('docs/review/trial/s1/v009/checks.csv','utf8')
 .trim().split(/\r?\n/).slice(1).map(l=>l.split(','))
 .filter(r=>r[1]==='2048x1536').map(r=>[+r[0],r]))
function render(n) {
 const file=root+'/v006/canvas/'+filename(n,2)
 const record=records.get(n)
 assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),record.at(-2))
 const source=decode(file)
 const cel=links.has(n)?turnCel(n):paint(n)
 const base=Buffer.from(body), alpha=Buffer.alloc(N)
 const bounds=[W,H,0,0]
 let solid=0,edge=0,alphaError=0,channelError=0,miss=0,skirt=0
 for(let p=0;p<N;p++){
  const i=p*4, x=p%W, y=Math.floor(p/W)
  const raw=source[i+3], a=raw?cel[i+3]:0
  alpha[p]=a
  if(!a){
   // The real frame is the best reference for all uncovered regions,
   // including the blink, cleaned hair silhouette and original foot pixels.
   if(x>=756&&x<776&&y>=824&&y<840){
    if(source.readUInt32LE(i)!==bridge.readUInt32LE(i))skirt++
    base.writeUInt32LE(bridge.readUInt32LE(i),i)
   }else{
    // Exclude detached sub-threshold matte dust removed in v006.
    if(raw>=8&&x<873&&y>=465&&y<=885){
     const bg=body[i+3]
     miss=Math.max(miss,Math.abs(raw-bg))
     for(let k=0;k<3;k++)miss=Math.max(miss,Math.abs(source[i+k]*raw-body[i+k]*bg)/255)
    }
    base.writeUInt32LE(source.readUInt32LE(i),i)
   }
   continue
  }
  if(a>=248)solid++;else edge++
  if(a>=8){
   bounds[0]=Math.min(x,bounds[0]);bounds[1]=Math.min(y,bounds[1])
   bounds[2]=Math.max(x,bounds[2]);bounds[3]=Math.max(y,bounds[3])
  }
  const under=body[i+3]*(1-a/255)
  alphaError=Math.max(alphaError,Math.abs(raw-a-under))
  for(let k=0;k<3;k++){
   const fg=(raw*source[i+k]-under*body[i+k])/255
   channelError=Math.max(channelError,-fg,fg-a)
  }
 }
 // A sample following the complete blade center and the registered jewel.
 const [gx,gy,tx,ty,,,px,py]=record.slice(2,10).map(Number)
 const coverage=(x,y)=>alpha[Math.round(y)*W+Math.round(x)]
 let bladeMin=255,blue=0,blueMiss=0
 for(let j=4;j<=98;j++)bladeMin=Math.min(bladeMin,coverage(gx+(tx-gx)*j/100,gy+(ty-gy)*j/100))
 for(let y=Math.round(py)-38;y<=py+38;y++)for(let x=Math.round(px)-18;x<=px+18;x++){
  const i=ix(x,y)
  if(source[i+2]>165&&source[i+2]-source[i]>97&&source[i+2]-source[i+1]>24&&source[i+3]>128){
   blue++
   if(!alpha[i/4])blueMiss++
  }
 }
 assert(solid>20000&&bladeMin>=128&&coverage(gx,gy)>185&&blue>100&&blueMiss===0,'missing sword or pendant '+n)
 assert(alphaError<1.1&&channelError<2.1&&miss<4,'source residual '+n+' '+JSON.stringify({alphaError,channelError,miss}))
 const info={n,solid,edge,bladeMin,blue,blueMiss,alphaError:+alphaError.toFixed(3),channelError:+channelError.toFixed(3),miss:+miss.toFixed(3),skirt,bounds:bounds.join('/')}
 stats.push(info)
 console.log(JSON.stringify(info))
 if(!process.argv.includes('--check-only')){
  put(frameName(n)+'.a8',alpha)
  put(frameName(n)+'.rgba',base)
 }
}
for(let n=30;n<=45;n++)render(n)
if(!process.argv.includes('--check-only')){
 put('validation.csv',Buffer.from([Object.keys(stats[0]),...stats.map(r=>Object.values(r))].map(row=>row.join(',')).join('\n')+'\n'))
}
