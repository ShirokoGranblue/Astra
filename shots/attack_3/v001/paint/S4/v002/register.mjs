// Astra S4 v002. Run from the project root with Node and FFmpeg.
// Full drawings in the same 1568 x 1176 reference window. No animated transforms.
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

const sources=[
  ['shots/attack_3/v001/paint/S4/v002/K10-ease_imagegen.png','a91fcb9ebdf437ac4965d6e4bc99d0178ccc375a5c75233cfb4e656df6558860'],
  ['shots/attack_3/v001/paint/S4/v002/K11-turn_imagegen.png','7d1840e4a0282e42b51e2a8f09d1c0b343f912794b44d87378bedf116f0520d5'],
  ['shots/attack_3/v001/keys/candidates/K12/v002/astra_attack_3_K12_v002_imagegen.png','ef902a4911aa36dcfc9f2cff95d1838e0eb43006357b82a953a8cd85793c39dc'],
  ['shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_2048x1536.png','a92a9cbcba6795e90ceee1b1b5c41abe8a7e94ae326404200123ed144ef27c3c'],
  ['shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_1024x768.png','21f6ed592640c313354f1e7edd696726b9b0363d9f2921592d7a97b3ffacfa9b'],
  ['refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png','a309f48892902f5d94a8b0b2288623b36756dc054c6e31a140475b5d28c43267'],
  ['refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png','18a5a3cb312b1fe6ebf12b3f6a0cc17ba37851035d094a9e73239c81f793001a'],
  ['shots/attack_3/v001/keys/candidates/K10/v001/astra_attack_3_K10_v001_imagegen.png','d59508a0b74856f4f6a51611f4b6aa0f1746f91f01fa18b9e6ce2ccc8fb9806e'],
  ['shots/attack_3/v001/paint/S4/v001/K12-settle_imagegen.png','d0dac3a5d5772d62c3a8b48cd85da1f66b906d1f50b0f422f82981fa4a409d16']
]
for(const [p,sha] of sources)if(hash(readFileSync(p))!==sha)throw Error('Changed source '+p)
const [input10,input11,input12,sword9,lo9,swordA,loA,portrait10,skirt12]=sources.map(r=>r[0])
const nine=decode(sword9),idle=decode(swordA)
const inputs=[input10,input11,input12]
const outputs=[
  [
    "shots/attack_3/v001/keys/candidates/K10/v002/canvas/v001/astra_attack_3_K10_v002_2048x1536.png",
    "shots/attack_3/v001/keys/candidates/K10/v002/canvas/v001/astra_attack_3_K10_v002_1024x768.png"
  ],
  [
    "shots/attack_3/v001/keys/candidates/K11/v002/canvas/v001/astra_attack_3_K11_v002_2048x1536.png",
    "shots/attack_3/v001/keys/candidates/K11/v002/canvas/v001/astra_attack_3_K11_v002_1024x768.png"
  ],
  [
    "shots/attack_3/v001/keys/candidates/K12/v002/canvas/v001/astra_attack_3_K12_v002_2048x1536.png",
    "shots/attack_3/v001/keys/candidates/K12/v002/canvas/v001/astra_attack_3_K12_v002_1024x768.png"
  ]
]
function clean(img){
 const w=2048,h=1536, seen=new Uint8Array(w*h), todo=new Uint32Array(w*h)
 let tail=1
 const seed=2048*801+905
 todo[0]=seed;seen[seed]=1
 for(let i=0;i<tail;i++){
  const p=todo[i]
  for(const j of [p-w-1,p-w,p-w+1,p-1,p+1,p+w-1,p+w,p+w+1]){
   if(!seen[j] && img[4*j+3]>=8){seen[j]=1;todo[tail++]=j}
  }
 }
 if(tail<335000||tail>700000)throw Error('Check matte or registration')
 for(let j=0;j<tail;j++){
  const p=todo[j]
  for(const k of [p-w-1,p-w,p-w+1,p-1,p+1,p+w-1,p+w,p+w+1])seen[k]=1
 }
 for(let k=0;k<w*h;k++)if(!seen[k]||img[4*k+3]===0)img.writeUInt32LE(0,4*k)
}

function reduce(hi,lowBoots){
 const small=ff(['-f','rawvideo','-pixel_format','rgba','-video_size','2048x1536','-i','pipe:0',
 '-vf',resize(1024,768),'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'],hi)
 for(let y=636;y<690;y++)for(const [l,r] of [[350,410],[469,544]]){
  const start=(y*1024+l)*4
  lowBoots.copy(small,start,start,start+4*(r-l))
 }
 return small
}
const rad=deg=>deg*Math.PI/180
const cap=[[779,691],[792,673],[804,674],[814,673],[821,672],[840,662],[862,672],[842,682],[820,689],[807,698],[798,700],[786,698]]
const jewel=[[801,697],[804,696],[809,697],[811,702],[808,714],[807,719],[814,722],[809,728],[808,735],[803,735],[802,742],[804,753],[792,774],[786,753],[796,740],[797,733],[793,735],[794,728],[790,726],[798,721],[800,716],[802,709]]
const sleeve=[[816,663],[822,646],[845,633],[863,629],[886,620],[892,571],[945,565],[1469,399],[1455,557],[914,691],[856,692],[851,685],[848,681],[846,677],[840,673],[829,669],[825,666]]


// Preserve the previous K10 face at native resolution. The shoulder, arm and torso are redrawn.
function portrait(hi){
 const face=decode(portrait10,'format=rgba,pad=2048:1536:243:243:color=black@0')
 const region=[[923,224],[1340,224],[1332,570],[1134,572],[1082,557],[1053,557],[1011,534],[949,511],[881,517],[872,488],[884,432],[923,407]]
 for(let y=246;y<622;y++)for(let x=832;x<1312;x++){
  const i=ix(x,y)
  copy(hi,i,face,i,mask(region,x+.5,y+.5,6))
 }
}
function footwear(hi,n){
 // 010 and 011 retain 009's angled calf. Use the upright boot from A in 012.
 const boots=n===12?idle:nine,off=[0,0,0,0]
 for(let y=1188;y<1380;y++)for(let x=690;x<1100;x++){
  const i=ix(x,y)
  if(n===12){
   if((x<819||x>=894)&&x<Math.min(1094,1048+Math.max(y-1268,0)*2))
    copy(hi,i,boots,i,ease((y-1201)/11))
   continue
  }
  if(x<810){
   if(n===11){if(x<790||y>1221)copy(hi,i,boots,i,ease((y-1204)/8))}
   else if(x<789||y>1219){
    const t=ease((y-1198)/7)
    if(y>1195&&y<1212&&x<752)hi[i+3]=Math.round(hi[i+3]*clamp(x+.5-(738+(y-1196)*.96)))
    copy(hi,i,boots,i,t)
   }
   continue
  }
  if(n===10&&y>=1205&&y<1229&&x>=966&&x<980)merge(hi,i,off,clamp((978-(y-1211)*.51)-x))
  if(x<Math.max(936,979-(y-1212)*1.21)||x>=Math.min(1094,(n===11?1041:1036)+Math.max(0,y-1274)*2))continue
  if(x>=1002&&y<1211&&y>=1198)hi[i+3]=Math.round(hi[i+3]*clamp(1029-(y-1198)*1.14-x))
  const t=ease((y-1203)/6)
  if((x>1022&&y<1271)||(x<970&&y<1229)||(x<978&&y<1219))merge(hi,i,off,t)
  else copy(hi,i,boots,i,t)
 }
}
function finish(hi,n){
 if(n===11){
  const area=[[836,906],[861,906],[874,933],[858,936],[835,924]]
  for(let y=900;y<950;y++)for(let x=820;x<885;x++){
   const i=ix(x,y),t=mask(area,x,y,1.4)
   if(t>0)copy(hi,i,hi,ix(x-12,y+11),t)
  }
  const face=decode(input11,'format=rgba,pad=2048:1536:221:254:color=black@0')
  const region=[[858,196],[1198,196],[1198,464],[1102,458],[1083,512],[1059,540],[1014,539],[986,519],[955,498],[931,463],[884,447],[875,398]]
  for(let y=239;y<555;y++)for(let x=850;x<1180;x++){
   const i=ix(x,y)
   copy(hi,i,face,i,mask(region,x+.5,y+.5,7))
  }
 }
 if(n===12){
  // Very faint halo on the outer curl, isolated at the half-opacity threshold.
  for(let y=329;y<331;y++)hi[ix(967,y)+3]=Math.min(119,hi[ix(967,y)+3])
  // The underlying hem is visible in the previous empty-hand drawing.
  const under=decode(skirt12,resize(1568,1176).replace('flags=area','flags=bicubic')+',pad=2048:1536:166:238:color=black@0')
  const trim=[[512,551],[542,552],[552,577],[546,601],[518,608],[486,586],[486,568],[498,563],[508,562]]
  for(let y=824;y<910;y++)for(let x=680;x<775;x++){
   const i=ix(x,y),u=(x-166)/1568*1448,v=(y-238)/1568*1448
   const t=mask(trim,u,v,2.5)
   if(t>0)copy(hi,i,under,i,t)
  }
 }
}
// Trace the idle sword from pommel to point, excluding the back hair and skirt.
// Local numbers for the idle guard are relative to (562,708) in 4x detail.
const outline=[[766,99],[786,92],[807,102],[835,102],[833,134],[848,166],[834,174],[815,197],[799,202],[779,218],[587,408],[608,497],[600,856],[395,846],[-1160,2408],[-1316,2112],[41,761],[42,365],[270,333],[310,394],[356,429],[389,420],[413,354],[469,286],[485,267],[532,262],[563,265],[585,288],[654,218],[697,174],[703,162],[725,157],[730,131],[741,105]].map(([u,v])=>[562+u/4,708+v/4])
function pendant(hi,bx,by,lag){
 const c=Math.cos(rad(lag)),s=Math.sin(rad(lag))
 for(let y=Math.floor(by)-6;y<by+90;y++)for(let x=Math.floor(bx)-76;x<bx+76;x++){
  const u=x+.5-bx,v=y+.5-by,tx=805+c*u+s*v,ty=698-s*u+c*v
  const shape=mask(jewel,tx,ty,1.6)
  if(shape<=0)continue
  const crystal=at(nine,tx+249.5,ty+267.5)
  over(hi,ix(x,y),crystal,shape*clamp((crystal[2]-98)/62))
 }
}
function fit(hi,n,tx,ty,deg,lag){
 const c=Math.cos(rad(deg)),s=Math.sin(rad(deg)),first=n!==12
 const [hx,hy]=first?[855,662]:[687,813]
 const warp=(u,v)=>[tx+c*(u-hx)-s*(v-hy),ty+s*(u-hx)+c*(v-hy)]
 const marks=first?[[920.39,646.96],[1433.5,455.5],[800,688]]:[[650.3,851.1],[260.5,1237.5],[759,746]]
 console.log(n,marks.map(m=>warp(...m).map(w=>(w/2).toFixed(3))))
 for(let y=462;y<1400;y++)for(let x=232;x<1760;x++){
  const u=x+.5-tx,v=y+.5-ty,p=hx+c*u+s*v,q=hy-s*u+c*v
  let t=0
  if(first){
   if(p<775||p>1470||q<390||q>702)continue
   t=mask(sleeve,p,q,1.65)*ease((q-662+.79*(p-825))/5)
   if(p<862&&q>655)t=Math.max(t,mask(cap,p,q,1.3))
   if(t>0)over(hi,ix(x,y),at(nine,p+249.5,q+267.5),t)
  } else {
   if(p<240||p>785||q<721||q>1250)continue
   t=mask(outline,p,q,1.2)
   if(t>0)over(hi,ix(x,y),at(idle,p-.5,q-.5),t)
  }
 }
 pendant(hi,...warp(...(first?[805,698]:[765,756])),lag)
}
function redraw(n){
 const i=n-10
 const [X,Y]=[[176,228],[157,236],[166,238]][i]
 const scale=1568/1448
 const hi=decode(inputs[i],resize(1568,1176).replace('flags=area','flags=bicubic')+',pad=2048:1536:'+X+':'+Y+':color=black@0')
 clean(hi)
 if(n===10)portrait(hi)
 footwear(hi,n)
 finish(hi,n)

 const [u,v,angle,lag]=[[757,628,28,-14],[652,615,63,-24],[521,568,-6.5,-20]][i]
 fit(hi,n,X+u*scale,Y+v*scale,angle,lag)
 clean(hi)
 return hi
}
for(const [index,[master,logical]] of outputs.entries()){
 const hi=redraw(10+index)
 put(master,png(hi,2))
 put(logical,png(reduce(hi,decode(index===2?loA:lo9)),1))
}
