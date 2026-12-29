// Astra S2. Run at project root. Static cel assembly only. Coordinates are in the
// 2048 master, x=0 at master column 256 (registration crop, not content bounds).
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {crc32} from 'node:zlib'
import {createHash} from 'node:crypto'
import {dirname} from 'node:path'
const shot='shots/attack_3/v001',paint=shot+'/paint/S2/v001',keys=shot+'/keys/candidates'
const root=(n,v=['','','','','v013','v001','v001','v012'][n])=>keys+'/K0'+n+'/'+v
const name=(n,v=root(n).slice(-4))=>'astra_attack_3_K0'+n+'_'+v+'_'
const path=(n,s)=>root(n)+'/canvas/v001/'+name(n)+1024*s+'x'+768*s+'.png'
const generation=n=>root(n)+'/'+name(n)+'imagegen.png'
const ff=(args,input)=>{
 const p=spawnSync('ffmpeg',['-v','error','-nostdin',...args],{input,maxBuffer:48<<20})
 if(p.error||p.status)throw p.error||Error(p.stderr.toString())
 return p.stdout
}
const hash=b=>createHash('sha256').update(b).digest('hex')
for(const [f,h] of [[generation(5),'918673d9412882c883c2313c72dc442cdf1ead19a0de31596fec0960c5037187'],
 [generation(6),'6f17ce07d65d17eeedff232b8e36faed23d8e6529a424ee23865ac4569ea3dd0'],
 [paint+'/K05-hair_imagegen.png','7b708e9755e3710856f087950b560c9472bca4da4d23da25ebd8a13a0971690a'],
 [path(4,2),'cb0f9c0dc7a3caaa59bb0c26b59fa2c2c56249c7b8eebcec7a6d7d370012c713'],
 [path(7,2),'8409f491ab334eea35047424c41a9f6b29a0aeb1a673452b3e22fbb1aa4e0834']]){
 if(hash(readFileSync(f))!==h)throw Error('Changed input '+f)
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
const ix=(x,y)=>4*(2048*y+x+256),clamp=t=>Math.min(1,Math.max(0,t))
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
// Align the newly painted hilt as a single unit. The face, shoulder,
// elbow, blade and guard remain on the original registration.
function calibrateGrip(im,file){
 const w=304,h=228
 const part=decode(file,'format=gbrap16le,premultiply=inplace=1,rotate=-3.85*PI/180:c=black@0,scale=304:228:flags=area,unpremultiply=inplace=1,format=rgba')
 // Pivot near the base of the guard (788,642).
 const x0=580,y0=586
 const outline=[[716,741,750],[720,736,759],[731,729,755],[741,718,751],[748,711,748],[767,705,748],[778,711,745],[796,716,740],[803,717,739],[805,719,737]]
 const right=outline.map(([y,l,r])=>[y,r])
 for(let y=716;y<805;y++){
  const l=line(outline,y),r=line(right,y)
  for(let x=Math.floor(l);x<r;x++){
   const fade=y<775?4:3
   const t=ease(Math.min((x-l)/fade,(r-x)/fade,(y-716)/5,(805-y)/3))
   const off=y<731?15:0
   copy(im,ix(x,y),part,((y-y0+off)*w+x-x0-(off?7:0))*4,t)
  }
 }
 const key=decode(path(7,2))
 const edge=[[718,741],[728,735],[741,729],[749,718],[764,718],[774,725],[783,722],[796,721],[808,721],[819,717]]
 for(let y=718;y<819;y++)for(let x=687;x<742;x++){
  const left=line(edge,y)
  const t=ease(Math.min((left-x)/2.5,(y-718)/6,(x-687)/8))
  if(t>0)copy(im,ix(x,y),key,ix(x,y),t)
 }
 const gem=[[801,726,730],[804,725,731],[815,719,737],[818,719,737],[835,727,729]]
 for(let y=780;y<842;y++)for(let x=702;x<747;x++){
  const wrap=ease(Math.min((y-780)/4,Math.max((y-799)/4,(717-x)/3,(x-739)/3),(x-702)/4,(747-x)/5))
  copy(im,ix(x,y),key,ix(x,y),wrap)
  if(y<801||y>=835)continue
  const l=line(gem,y),r=line(gem.map(([a,b,c])=>[a,c]),y)
  if(x>=l&&x<r)copy(im,ix(x,y),key,ix(x+98,y-9),ease(Math.min(x-l,r-x)))
 }
}


// Keep the key's own output raster wherever the two master cels coincide.
// Transfer the full face interior from its own 1024 version even when the
// antialiased plate is 253/255 opaque. The rest of each figure is unchanged.
const destination=(n,s)=>path(n,s).replace('canvas/v001','canvas/v002')
for(const n of [5,6]){
 const k=n===5?4:7
 const hi=decode(path(n,2)),lo=decode(path(n,1)),base=decode(path(k,1))
 if(n===6){
  calibrateGrip(hi,paint+'/K06-hand_imagegen.png')
  const reduced=ff(['-f','rawvideo','-pixel_format','rgba','-video_size','2048x1536','-i','pipe:0','-vf',resize(1024,768),'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'],hi)
  for(let y=357;y<424;y++)for(let x=468;x<512;x++){
   const p=4*(y*1024+x)
   lo.writeUInt32LE(reduced.readUInt32LE(p),p)
  }
 }
 const [fx,fy,dx,dy]=n===5?[432,190,6,3]:[457,206,-7,-4]
 for(let y=fy;y<fy+49;y++){
  const i=4*(y*1024+fx),j=i+4*(dy*1024+dx)
  base.copy(lo,j,i,i+4*44)
 }
 base.copy(lo,480*4096,480*4096)
 put(destination(n,2),png(hi,2))
 put(destination(n,1),png(lo,1))
}
