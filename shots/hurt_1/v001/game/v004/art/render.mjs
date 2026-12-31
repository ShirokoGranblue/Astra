// Pose-local ink for the real 1024 battle grid. Nothing here samples a flattened
// character image. Both the bind offset and the inverse raster angle are keyed,
// so live secondary-hit rotations still act through the original Bone2D tree.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks,createRequire} from 'node:module'
import {resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {createCanvas,makeInk,smooth,ImageData} from '../../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {drawHair,drawTrain,drawSkirts,drawSash} from '../../../paint/full/v003/fabric/index.mjs'
import {wing as drawWing} from './wing.mjs'
import {drawTail} from '../../../paint/full/v003/rear/index.mjs'
import {torso} from './torso.mjs'
import {far} from './far.mjs'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const base=new URL('../../../paint/full/v004/run01/',import.meta.url)
const read=name=>readFileSync(new URL(name,base))
const sha=data=>createHash('sha256').update(data).digest('hex')
const model=read('model.json')
assert.equal(sha(model),'870f6acbc1de5d95d8fe8208d802ddfd33efa52dfba2588802d876d094a12c81')
const {frames,bones,tiles}=JSON.parse(model)
// Import only pure helpers, before the v003 writer creates its output folder.
const old=new URL('../../v003/art.mjs',base)
const hook=registerHooks({load(url,context,next){
 if(url!==old.href)return next(url,context)
 const [source,writer]=readFileSync(old,'utf8').split('export const job=')
 assert(writer)
 return {format:'module',shortCircuit:true,source}
}})
const {sample}=await import('../../../paint/full/v003/motion.mjs')
hook.deregister()
const [job,...ids]=process.argv.slice(2)
assert(/^(proof|run)\d+$/.test(job))
const full=job.startsWith('run')
const cache=new URL('../.local/'+job+'-layers/',import.meta.url)
const batch=full&&ids.length>0
const root=new URL('../'+(full?'rig/':'.local/')+job+'/',import.meta.url)
const near=existsSync(new URL('near.mjs',import.meta.url))?(await import('./near.mjs')).near:null
assert(!full||near)
if(!batch)mkdirSync(root)
if(full&&!batch)mkdirSync(cache)
if(!batch)for(const d of ['canvas','canvas/1024','canvas/records','AstraHurt','AstraHurt/skin'])mkdirSync(new URL(d+'/',root))
const put=(p,b)=>writeFileSync(new URL(p,root),b,{flag:'wx'})
const serial=n=>String(n).padStart(4,'0')
const oldPages=new Map()
const dim=4096
const stage=createCanvas(4096,3072),g=stage.getContext('2d'),ink=makeInk(g)
const hi=createCanvas(2048,1536),h=hi.getContext('2d')
const lo=createCanvas(1024,768),l=lo.getContext('2d')
const actor=createCanvas(1024,768),out=actor.getContext('2d')
const all=[],pieces=[],known=new Map(),table=['n,approved_png_sha256']
const copy=(src,ctx,w)=>{ctx.clearRect(0,0,w,w*.75);ctx.imageSmoothingQuality='low';ctx.drawImage(src,0,0,w,w*.75)}
function tile(image,name,n){
 const {data,width,height}=image
 let x0=width,x1=-1,y0=height,y1=-1
 for(let k=3;k<data.length;k+=4)if(data[k]){
   const i=k>>2,x=i%width,y=i/width|0
   if(x<x0)x0=x;if(x>x1)x1=x
   if(y<y0)y0=y;if(y>y1)y1=y
 }
 assert(x0>1&&y0>1&&x1<width-2&&y1<height-2&&x1>=x0&&y1>=y0,[name,n,x0,y0,x1,y1].join(' '))
 const img=l.getImageData(x0-1,y0-1,x1-x0+3,y1-y0+3)
 return [intern(img),x0-1,y0-1]
}
// Bound the lifetime of native raster buffers even on machines with 16 GB.
function intern(img){
 const code=[img.width,img.height,sha(img.data)].join('-')
 let i=known.get(code)
 if(i===undefined){
   i=pieces.length;known.set(code,i);pieces.push({i,img,width:img.width,height:img.height})
 }
 return i
}
for(const n of ids.map(Number)){
 const frame=frames[n],m=sample(n),draw=new Map()
 assert.equal(m.blink,frame.record.blink)
 function paint(name,bind,box,fn,key,local=false){
   assert(!draw.has(name))
   assert.equal(frame.sprites.find(s=>s[0]===name)[1],bind)
   draw.set(name,()=>{if(local){const [x,y,a]=frame.j[bind];g.translate(x,y);g.rotate(a)}fn(ink)})
 }
 for(const side of ['L','R'])paint('Wing'+side+'Ink','Wing'+side,null,i=>drawWing(i,n,side,m.rig))
 for(const [bind,fn] of Object.entries({Tail:drawTail,Hair:drawHair,Train:drawTrain,Skirt:drawSkirts,Sash:drawSash}))
   paint(bind+'Ink',bind,null,i=>{
     // Finish the free hems on the same exposure as the tail. Keep the
     // independently observed motion and the turn intact up to the rebound.
     const late=smooth((n-46)/9)
     const end={Hair:56,Train:58,Skirt:58,Sash:57,Tail:56}[bind]
     const t=n===55&&['Skirt','Train'].includes(bind)?0:n<=55?n+late*(end-55):n
     const drawn=fn(i,t,m.rig)
     if(n<=55&&late>0){
       frame.record.loose[bind]=drawn
       frame.j[bind+'Tip'].splice(0,2,...drawn.tip)
       if(drawn.mid)frame.j[bind+'Mid']=[...drawn.mid,Math.atan2(drawn.tip[1]-drawn.mid[1],drawn.tip[0]-drawn.mid[0])]
     }
   })
 far(m,paint);torso(m,paint);if(near)near(m,paint)
 const sprites=[]
 out.clearRect(0,0,1024,768)
 for(const [name,bind,tid,dx,dy] of frame.sprites){
   const [x,y,a]=frame.j[bind]
   if(draw.has(name)){
     g.clearRect(0,0,4096,3072);g.save();g.scale(2,2);g.imageSmoothingQuality='low'
     draw.get(name)();g.restore()
     copy(stage,h,2048)
   }else{
     const [p,u,v,w,b]=tiles[tid]
     if(!oldPages.has(p))oldPages.set(p,await loadImage(read('skin/page'+p+'.png')))
     h.clearRect(0,0,2048,1536)
     h.save();h.translate(x,y);h.rotate(a)
     h.drawImage(oldPages.get(p),u,v,w,b,dx,dy,w,b);h.restore()
   }
   copy(hi,l,1024)
   out.drawImage(lo,0,0)
   const [id,x0,y0]=tile(l.getImageData(0,0,1024,768),name,n)
   const px=x0*2-x,py=y0*2-y,c=Math.cos(a),s=Math.sin(a)
   sprites.push([name,bind,id,px*c+py*s,py*c-px*s,-a,x0,y0])
 }
 const bytes=actor.toBuffer('image/png'),hash=sha(bytes),id=serial(n)
 put('canvas/1024/'+id+'.png',bytes)
 put('canvas/records/'+id+'.json',JSON.stringify({...frame.record,'1024':hash}))
 table.push(n+','+hash)
 all.push({...frame,sprites})
 global.gc?.()
 if(!full||n%6===0)console.log(n,Math.round(process.memoryUsage().rss/1048576)+' MB')
}
if(batch){
 const files=pieces.map(({img,i,width,height})=>{
   const name=ids[0]+'-'+i+'.rgba'
   writeFileSync(new URL(name,cache),img.data,{flag:'wx'})
   return {name,width,height}
 })
 writeFileSync(new URL(ids[0]+'.json',cache),JSON.stringify({all,files,table}),{flag:'wx'})
}else if(full){
 for(let offset=0;offset<72;offset+=12){
   const list=Array.from({length:12},(_,k)=>String(offset+k))
   const proc=spawnSync(process.execPath,['--expose-gc',fileURLToPath(import.meta.url),job,...list],{stdio:'inherit'})
   assert.equal(proc.status,0)
   const data=JSON.parse(readFileSync(new URL(offset+'.json',cache)))
   const map=data.files.map(({name,width,height})=>intern(new ImageData(new Uint8ClampedArray(readFileSync(new URL(name,cache))),width,height)))
   for(const frame of data.all){
     assert.equal(frame.n,all.length)
     for(const layer of frame.sprites)layer[2]=map[layer[2]]
     all.push(frame)
   }
   table.push(...data.table.slice(1))
 }
 const inkTiles=[],atlas=createCanvas(dim,dim),a=atlas.getContext('2d')
 let x=4,y=4,b=0,page=0,max=0
 function flush(){
   const img=createCanvas(max+4,y+b+4)
   img.getContext('2d').drawImage(atlas,0,0)
   put('AstraHurt/skin/page'+page+'.png',img.toBuffer('image/png'))
   page++;x=y=4;max=b=0;a.clearRect(0,0,dim,dim)
 }
 for(const {i,width:w,height:h,img} of pieces.sort((a,b)=>b.height-a.height)){
   if(x+w+4>dim){y+=b+8;x=4;b=0}
   if(y+h+4>dim)flush()
   a.putImageData(img,x,y)
   inkTiles[i]=[page,x,y,w,h]
   b=Math.max(b,h);max=Math.max(max,x+w);x+=w+8
 }
 flush()
 put('model.json',JSON.stringify({bones,frames:all,tiles:inkTiles,pages:page}))
 put('exposures.csv',table.join('\n')+'\n')
 console.log('tiles',inkTiles.length,'pages',page)
}
