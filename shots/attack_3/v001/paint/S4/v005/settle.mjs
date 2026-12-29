// The action is drawn first. Only as each part comes to rest do its
// contours and internal colours register with the corresponding idle cel.
// All art remains in 2048 master coordinates. No camera or body scale.
import {readFileSync} from 'node:fs'
import {smooth} from '../../S1/v007/ink.mjs'
const X=228,Y=248,w=1100,h=1140,N=w*h
// Subpixel signed distance from a half-coverage edge. Two chamfer passes
// preserve just one silhouette where adjacent cels differ by a few pixels.
function outline(p){
 const d=new Float32Array(N)
 for(let i=0;i<N;i++)d[i]=p[4*i+3]/255-.5
 const visit=(i,j,c)=>{
  const a=d[i],b=d[j]
  if(a>0){if(b>0)d[i]=Math.min(a,b+c)}
  else if(b<=0)d[i]=Math.max(a,b-c)
 }
 for(let i=0;i<N;i++){
  const s=d[i],v=s>0?1:-1
  {
   const l=p[4*i-1],r=p[4*i+7],a=p[4*(i-w)+3],b=p[4*(i+w)+3]
   if(v>0?Math.min(l,r,a,b)>=128:Math.max(l,r,a,b)<128)d[i]=72*v
  }
 }
 for(let i=w;i<N-1;i++){
  visit(i,i-1,1);visit(i,i-w,1);visit(i,i-w+1,1.414);visit(i,i-w-1,1.414)
 }
 for(let i=N-w-2;i>=1;i--){
  visit(i,i+1,1);visit(i,i+w,1);visit(i,i+w-1,1.414);visit(i,i+w+1,1.414)
 }
 return d
}
const lerp=(a,b,t)=>a+t*(b-a)
const ease=(x,a,b)=>smooth((x-a)/(b-a))
// Times are frame numbers in the output. The last element to move in
// the clip is the blue weight below the pommel.
function windowAt(x,y){
 const skirt=ease(y,612,750)
 const front=ease(x,681,822)*(1-ease(x,968,1060))
 const wing=Math.max((1-ease(x,566,646))*ease(y,450,540),ease(x,1036,1150))
 const hair=(1-ease(x,695,839))*ease(y,310,509)*(1-ease(y,682,748))
 const crown=(1-ease(y,422,539))*ease(x,652,780)
 const sleeve=ease(y,512,610)*(1-ease(y,797,880))*ease(x,612,686)*(1-ease(x,757,866))
 const tail=ease(x,1050,1195)*ease(y,788,926)
 const curl=ease(y,1134,1224)*ease(x,1010,1095)
 const cloak=ease(x,942,1068)*ease(y,573,753)*(1-ease(y,989,1137))
 let start=lerp(56.4,52.8,skirt)
 let end=lerp(65.8,63.3,skirt)
 function part(amount,a,b){
  start=lerp(start,a,amount);end=lerp(end,b,amount)
 }
 part(skirt*front,53.3+1.8*ease(y,722,964),63.8)
 part(skirt*(1-front),55.1+2.8*ease(y,742,1121),66.9)
 part(wing*(1-skirt),56.9,68.1)
 part(hair,55.2+2.4*ease(y,446,713),67.7+1.5*ease(y,500,708))
 part(crown,58.8,66.9)
 part(sleeve,61.5,68.7)
 part(cloak,59.2,69.4)
 part(tail,59.5,69.4)
 part(curl,64.6,71)
 // Grip and blade have their own clock. Especially near the tip, the
 // profile must stay solid until the blade is on the idle axis.
 const steel=(1-ease(x,691,747))*ease(y,717,813)*ease(y+x,1388,1465)*(1-ease(y+x,1610,1680))
 part(steel,62.7,69.8)
 const charm=ease(x,734,751)*(1-ease(x,801,819))*ease(y,731,759)*(1-ease(y,849,864))
 part(charm,68,71)
 return [start,end]
}
let ref,dist,begin,span
function prepare(art){
 ref=art.K13.getContext('2d').getImageData(X,Y,w,h).data
 dist=outline(ref)
 begin=new Float32Array(N)
 span=new Float32Array(N)
 for(let i=0;i<N;i++){
  const [a,b]=windowAt(i%w+X,Math.floor(i/w)+Y)
  begin[i]=a;span[i]=1/(b-a)
 }
}
// Match the ornamental lines on the two corresponding silhouettes.
// The vector pass supplies the entire action, including every moving joint.
// The file holds only small bidirectionally matched ink residuals.
const step=275
function correction(table,j,s,t){
 const top=lerp(table[j],table[j+2],s)
 const low=lerp(table[j+2*step],table[j+2*step+2],s)
 return lerp(top,low,t)/16
}
function tap(data,field,x,y,c){
 const u=x|0,v=y|0,s=x-u,t=y-v
 const i=v*w+u,j=i*4
 const a=(1-s)*(1-t),b=s*(1-t),d=(1-s)*t,e=s*t
 const A=data[j+3]*a,B=data[j+7]*b,D=data[j+4*w+3]*d,E=data[j+4*w+7]*e
 c[3]=A+B+D+E
 c[4]=a*field[i]+b*field[i+1]+d*field[i+w]+e*field[i+w+1]
 for(let k=0;k<3;k++)c[k]=data[j+k]*A+data[j+4+k]*B+data[j+4*w+k]*D+data[j+4*w+4+k]*E
}
export function settle(canvas,art,frame,blade){
 if(frame<53||frame>70)return
 if(!ref)prepare(art)
 const ctx=canvas.getContext('2d'), img=ctx.getImageData(X,Y,w,h)
 const pixels=img.data,drawn=pixels.slice(),now=outline(drawn)
 const table=new Int16Array(readFileSync(new URL('./register/'+String(frame).padStart(4,'0')+'.i16',import.meta.url)).buffer)
 if(table.length!==step*285*2)throw Error('Registration table size')
 const ca=new Float64Array(5),cb=new Float64Array(5)
 for(let y=2;y<h-4;y++)for(let x=2;x<w-4;x++){
  const i=y*w+x,j=i*4
  if(now[i]<-23&&dist[i]<-23)continue
  const t=smooth((frame-begin[i])*span[i])
  if(t<=0)continue
  if(t>=1){
   pixels[j]=ref[j];pixels[j+1]=ref[j+1];pixels[j+2]=ref[j+2];pixels[j+3]=ref[j+3]
   continue
  }
  const u=(x-1.5)*.25,v=(y-1.5)*.25,z=2*((u|0)+step*(v|0))
  let dx=correction(table,z,u%1,v%1)
  let dy=correction(table,z+1,u%1,v%1)
  // Register both sides of the steel to the measured straight axis.
  const ax=x+X,ay=y+Y
  if(ay>813&&ax<704){
   const k=ease(ay,813,895)*ease(ax+ay,1408,1460)*ease(ax+ay,1578,1547)
   const fraction=Math.min(1,Math.max(0,((ax-260.5)-(ay-1237.5))/776.5))
   dx=lerp(dx,lerp(260.5-blade.tip[0],650.6-blade.stone[0],fraction),k)
   dy=lerp(dy,lerp(1237.5-blade.tip[1],851.1-blade.stone[1],fraction),k)
  }
  if(ax>736&&ax<800&&ay>751&&ay<858&&frame>=68){
   const k=ease(ax,740,753)*ease(ax,793,779)*ease(ay,854,842)
   const h=ease(ay,759,827)
   dx=lerp(dx,lerp(765-blade.chain[0],765.2-blade.charm[0],h),k)
   dy=lerp(dy,lerp(759-blade.chain[1],826.8-blade.charm[1],h),k)
  }
  tap(drawn,now,x-dx*t,y-dy*t,ca)
  tap(ref,dist,x+dx*(1-t),y+dy*(1-t),cb)
  const a=ca[3],b=cb[3]
  if(a+b<.5){pixels[j+3]=0;continue}
  let m=t
  // Prevent soft double borders between ribbons and on the return of the hand.
  if(a>190&&b>190){
   const gap=Math.abs(ca[0]/a-cb[0]/b)+Math.abs(ca[1]/a-cb[1]/b)+Math.abs(ca[2]/a-cb[2]/b)
   m=lerp(t,ease(t,.27,.73),smooth((gap-48)/160)*.69)
  }
  const opacity=lerp(a,b,m)
  let coverage=opacity
  if(Math.min(a,b)<250){
   const at=lerp(ca[4],cb[4],t)
   const mask=ease(t,0,.15)*ease(t,1,.85)*ease(Math.abs(a-b),.2,28)
   coverage=lerp(opacity,Math.min(254.5,opacity*4)*smooth(.5+at*.83),mask)
  }
  pixels[j+3]=coverage
  for(let k=0;k<3;k++)pixels[j+k]=lerp(ca[k],cb[k],m)/Math.max(1,opacity)
 }
 ctx.putImageData(img,X,Y)
}
