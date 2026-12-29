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
// Cross the dark waist and continue in the original skirt below the new sleeve.
// Keep the base feet, tights, distant scale tail and embroidery pixel for pixel.
const lower5=[[-250,875],[344,879],[470,844],[498,824],[516,803],[528,797],[540,753],[547,737],[566,719],[580,696],[592,661],[610,634],[621,626],[690,625],[711,610],[701,608],[712,568],[714.5,544],[721,520],[735,458],[742,380],[896,378],[1110,369]]
const lower6=[[-250,860],[307,868],[430,812],[537,781],[577,766],[607,732],[619,710],[642,716],[680,725],[711,731],[750,726],[758,739],[771,775],[780,809],[800,827],[820,839],[853,843],[898,866],[1150,913]]

function upper(n){
 const five=n===5
 const filter=resize(1312,984)+',pad=2048:1536:'+(five?'232:0':'226:14')+':color=black@0'
 const art=decode(generation(n),filter)
 if(five){
  const calm=decode(paint+'/K05-hair_imagegen.png',filter)
  for(let y=0;y<884;y++){
   const edge=y<700?565:Math.max(565,574-Math.abs(722-y)*.50)
   for(let x=-10;x<edge;x++){
    const i=ix(x,y);copy(art,i,calm,i,ease((edge-x)/12))
   }
  }
 }
 if(five){
  // Clear the corrected hair/skirt gap before placing the calibrated lower drawing.
  for(let y=707;y<895;y++){
   const cut=line([[704,574],[727,551],[737,547],[747,537],[753,535],[758,531],[764,525],[780,512],[790,502],[804,481],[819,473],[825,448],[841,396],[890,381]],y)
   for(let x=Math.floor(cut);x<Math.max(547,574-(y-707)*0.83);x++) art.fill(0,ix(x-4,y+16),ix(x-4,y+16)+4)
  }
 }
 return art
}
function assemble(n,base,art){
 const five=n===5, out=Buffer.from(base)
 const [sx,sy]=five?[4,-16]:[-6,-4]
 for(let x=-200;x<1640;x++){
  const bottom=line(five?lower5:lower6,x)
  for(let y=16;y<bottom+12;y++){
   const feather=five? (x<567?6:14): (x<530?5:10)
   let t=ease(.5+(bottom-y)/feather)
   if(!five && x>=620&&x<782) t=ease(.5+(bottom-y)/4)
   copy(out,ix(x,y),art,ix(x-sx,y-sy),t)
  }
 }
 if(five){
  // Use the existing left pauldron, crossed straps and buckle beyond the moving arm.
  const rim=[[464,732],[478,711],[488,696],[496,675],[506,614],[530,608],[545,598],[566,587],[596,579],[620,566],[656,565],[704,558],[747,545]]
  for(let y=454;y<735;y++){
   const l=line(rim,y)
   for(let x=Math.floor(l);x<812;x++){
    const t=ease((x-l)/15)*ease((y-455)/18)
    copy(out,ix(x,y),base,ix(x,y),t)
   }
  }
 }

 const [dx,dy]=five?[12,6]:[-14,-8]
 // Register the head plate without scaling or repainting the expression.
 const left=five?[[240,468],[362,472],[375,423],[401,438],[419,456],[432,437],[441,448],[446,510],[450,530],[472,556],[497,599]]:[[277,542],[388,549],[416,578],[425,598],[457,609],[481,613],[514,611],[533,638]]
 const right=five?[[260,797],[422,785],[453,744],[471,736],[487,709],[508,689]]:[[290,816],[446,780],[460,767],[489,763],[508,755],[534,722]]
 const bottom=five?[[545,475],[586,489],[603,502],[630,501],[662,489],[676,503],[700,500],[743,477]]:[[579,487],[627,534],[649,543],[672,536],[702,521],[734,531],[771,501]]
 for(let y=233;y<550;y++){
  const l=line(left,y),r=line(right,y)
  for(let x=Math.floor(l);x<r;x++){
   const t=ease(Math.min(x-l,r-x,line(bottom,x)-y)/8)
   copy(out,ix(x+dx,y+dy),base,ix(x,y),t)
  }
 }
 if(five){
  for(let x=481;x<=526;x++){
   const top=line([[481,456],[507,453],[526,452]],x)
   for(let y=439;y<=456;y++)out[ix(x,y)+3]=Math.round(out[ix(x,y)+3]*ease((y-top+1)/2))
  }
 }
 return out
}

// Register the approved steel as a rigid piece against the new drawn guard.
// Only the narrow occluded strip at the hair or wing crossing needs edge fill.
function steel(n,base,art){
 const five=n===5
 const [x0,y0,theta0,x1,y1,theta1]=five?
   [459,578.4,29.54,522,700,59.85] : [797,747.9,149.78,738,769,112.50]
 const a=(theta0-theta1)*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
 const behind=Buffer.from(art)
 const low=five?520:583,high=five?545:612
 const mix=(p,q,t)=>p.map((v,j)=>v+(q[j]-v)*t)
 for(let y=40;y<high;y++){
  const edge=five? 154+.5*(y+.5):1054.9-.4*(y+.5)
  const l=Math.floor(edge-(five?18:16)),r=Math.ceil(edge+(five?17:16))
  const hidden=sample(art,ix(l,y)),right=sample(art,ix(r,y))
  const t=ease((high-y)/(high-low))
  for(let x=l+1;x<r;x++){
   const j=ix(x,y)
   if(y<(five?483:532)){merge(art,j,[0,0,0,0],t);continue}
   const u=(x-l)/(r-l)
   let fill=mix(hidden,right,u)
   if(five&&y<=505){
    const contour=423-(y-480)*1.55
    fill=[...right.slice(0,3),Math.round(255*ease((x-contour)/3))]
   }else if(!five&&y<596){
    // The wing's upper edge continues diagonally beneath the blade.
    const patch=sample(behind,ix(x+24,y+25))
    fill=mix(fill,patch,ease((595-y)/20))
   }
   merge(art,j,fill,t)
  }
  const lineX=x1+(y+.5-y1)/Math.tan(theta1*Math.PI/180)
  for(let x=Math.floor(lineX)-22;x<=lineX+22;x++){
   const u=x+.5-x1,v=y+.5-y1
   const X=x0+c*u-s*v-.5,Y=y0+s*u+c*v-.5
   const i=Math.floor(X),j=Math.floor(Y),q=X-i,r=Y-j
   const p=[0,0,0,0]
   for(const [xx,yy,wt] of [[i,j,(1-q)*(1-r)],[i+1,j,q*(1-r)],[i,j+1,(1-q)*r],[i+1,j+1,q*r]]){
    const k=ix(xx,yy),w=base[k+3]*wt
    for(let a=0;a<3;a++)p[a]+=base[k+a]*w
    p[3]+=w
   }
   if(p[3]<.01)continue
   for(let a=0;a<3;a++)p[a]/=p[3]
   const idx=ix(x,y),z=t*p[3]/255
   const a0=art[idx+3]/255*(1-z),a1=a0+z
   for(let a=0;a<3;a++)art[idx+a]=Math.round((a0*art[idx+a]+z*p[a])/a1)
   art[idx+3]=Math.round(a1*255)
  }
 }
}


// The two ImageGen wrist corrections have different local layouts. Use the
// master-space cuff, jewel and pommel as registration points. No body deforms.
function wrist(n,im){
 const five=n===5,file=paint+'/K0'+n+'-hand_imagegen.png'
 const sig=five?'f2ffe974bb395f7aaad97d2df57f5d4fb1d2103637c6f27d1dedc31f67769e33':'3b18a3d8df80aa727ed97963318e08ef19ec23145ac1c18789f68de50fc47a41'
 if(hash(readFileSync(file))!==sig)throw Error('Changed wrist input')
 const [x0,y0,w]=five?[290,492,352]:[588,584,288]
 const part=decode(file,resize(w,w*3/4))
 const matte=five?
 [[494,394,441],[520,391,480],[540,380,513],[565,379,520],[578,366,528],[620,364,538],[663,370,551],[689,424,566],[705,476,561],[725,487,556],[749,497,542],[756,502,540]]:
 [[589,799,836],[599,744,844],[622,737,855],[648,727,856],[663,699,839],[672,669,825],[689,613,818],[703,610,817],[718,648,811],[722,649,811],[730,678,810],[735,687,809],[741,699,794],[745,707,749],[759,707,745],[767,713,735],[779,712,732],[784,714,731],[788,715,729]]
 const right=matte.map(([y,l,r])=>[y,r])
 for(let y=matte[0][0];y<matte.at(-1)[0];y++){
  const l=line(matte,y),r=line(right,y)
  for(let x=Math.floor(l);x<r;x++){
   const j=4*((y-y0)*w+x-x0)
   const edge=five?(y<550?10:y<676?14:6):(y<668?9:y<732?6:3)
   const mix=ease(Math.min((x-l)/edge,(r-x)/edge,(y-matte[0][0])/13,(matte.at(-1)[0]-y)/(five?3:5)))
   copy(im,ix(x,y),part,j,mix)
  }
 }
 if(five){
  // Preserve a tapered curl beside the suspended crystal; clear the earlier tip.
  for(let y=680;y<771;y++){
   const start=line([[680,585],[688,567],[695,557],[703,550],[709,546],[717,545],[724,547],[732,547],[739,541],[745,535],[749,531],[753,527],[754,524],[755,518],[758,515],[765,516],[771,514]],y)
   const end=line([[680,589],[698,577],[716,568],[734,560],[742,556],[751,553],[761,548],[771,543]],y)
   for(let x=Math.floor(start)-1;x<end;x++){
    const i=ix(x,y);im[i+3]=Math.round(im[i+3]*(1-ease((x-start+1)/2)*ease((end-x)/2)))
   }
  }
 }else{
  // Original belt embroidery behind the hanging gem.
  const prev=decode(path(7,2))
  for(let y=782;y<844;y++)for(let x=692;x<750;x++){
   const t=ease(Math.min(y-782,844-y,x-692,750-x)/6)
   copy(im,ix(x,y),prev,ix(x,y),t)
  }
  // Preserve the dark overskirt below the pinky and continue the seam behind it.
  const under=decode(generation(6),resize(1312,984)+',pad=2048:1536:220:10:color=black@0')
  for(let y=719;y<756;y++){
   const l=line([[719,755],[728,750],[735,746],[744,743],[755,743]],y)
   for(let x=Math.floor(l);x<812;x++){
    const t=ease(Math.min((x-l)/2,(812-x)/11,(y-719)/3,(756-y)/9))
    const p=ix(x,y)
    const fold=759+(y-725)*.43,side=778-(Math.min(y,738)-724)*.36
    const a=ease((x-fold+2)/4),b=ease((x-side+2)/4)
    const strap=sample(prev,p),fabric=sample(under,ix(776,741)),cape=sample(under,p)
    merge(im,p,cape.map((v,k)=>b*v+(1-b)*(a*fabric[k]+(1-a)*strap[k])),t)
   }
  }
  const diamond=[[781,720,724],[784,719,725],[788,718,726],[795,715,730],[800,713,732],[805,715,731],[812,719,727],[819,722,724]]
  for(let y=781;y<819;y++){
   const l=line(diamond,y),r=line(diamond.map(([a,b,c])=>[a,c]),y)
   for(let x=Math.floor(l);x<r;x++)copy(im,ix(x,y),prev,ix(x+104,y+8),ease(Math.min(x-l,r-x)/1.2))
  }
 }
 return im
}

function render(n){
 const base=decode(path(n===5?4:7,2))
 const art=upper(n)
 steel(n,base,art)
 return wrist(n,assemble(n,base,art))
}

// Area sampling with pre-multiplied alpha. Restore the corresponding 1024 plate
// where the master is untouched, plus the unscaled face interior on its own grid.
function down(n,hi){
 const p=n===5?4:7,ref=decode(path(p,2)),low=decode(path(p,1))
 const sm=ff(['-f','rawvideo','-pixel_format','rgba','-video_size','2048x1536','-i','pipe:0','-vf',resize(1024,768),'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'],hi)
 const [dx,dy]=n===5?[6,3]:[-7,-4]
 for(let y=0;y<768;y++)for(let x=0;x<1024;x++){
  const k=4*(1024*y+x),j=(2048*y+x)*8
  if(hi.readBigUInt64LE(j)===ref.readBigUInt64LE(j)&&hi.readBigUInt64LE(j+8192)===ref.readBigUInt64LE(j+8192)){
   sm.writeUInt32LE(low.readUInt32LE(k),k)
  }
  const x0=x-dx,y0=y-dy
  const [l,r,t,b]=n===5?[416,480,188,240]:[441,505,204,256]
  if(x0>=l&&x0<r&&y0>=t&&y0<b){
   const a=4*(y0*1024+x0)
   if(low[a+3]===255&&sm[k+3]===255) sm.writeUInt32LE(low.readUInt32LE(a),k)
  }
  if(!sm[k+3])sm.writeUInt32LE(0,k)
 }
 return sm
}
for(const n of [5,6]){
 const hi=render(n)
 for(let i=0;i<hi.length;i+=4)if(!hi[i+3])hi.writeUInt32LE(0,i)
 put(path(n,2),png(hi,2))
 put(path(n,1),png(down(n,hi),1))
}
