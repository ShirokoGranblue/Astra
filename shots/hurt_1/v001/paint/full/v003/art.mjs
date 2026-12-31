// Emit bone-local ink, never whole-character plates. All coordinates in master pixels.
import {createCanvas,ImageData,makeInk,add,mix,smooth,clamp,Path2D} from '../../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
export {createCanvas,ImageData,makeInk,add,mix,smooth,clamp,Path2D}
export const sub=([x,y],[a,b])=>[x-a,y-b], mul=([x,y],k)=>[x*k,y*k]
export const angle=([x,y],[a,b])=>Math.atan2(b-y,a-x)
export const offset=(q,a,x,y)=>[q[0]+x*Math.cos(a)-y*Math.sin(a),q[1]+x*Math.sin(a)+y*Math.cos(a)]
export const point=(a,b,t,side=0)=>offset(mix(a,b,t),angle(a,b),0,side)
export const deg=Math.PI/180
export const sha=b=>createHash('sha256').update(b).digest('hex')
export const here=new URL('./',import.meta.url)
export const read=name=>readFileSync(new URL(name,here))
export const json=name=>JSON.parse(read(name))
export const job=process.argv[2]
assert(/^(proof\d+|run\d+)$/.test(job))
const stage=new URL(job+'/',here)
assert(!existsSync(stage),'Preserve the previous build')
mkdirSync(stage)
export function put(name,data){
 const f=new URL(name,stage)
 mkdirSync(new URL('./',f),{recursive:true})
 writeFileSync(f,data,{flag:'wx'})
}
export function plate(file){
 const src=createCanvas(2048,1536)
 const data=new Uint8ClampedArray(readFileSync(file))
 assert.equal(data.length,2048*1536*4)
 src.getContext('2d').putImageData(new ImageData(data,2048,1536),0,0)
 return src
}
export const open=plate('shots/attack_3/v001/paint/S1/v008/lock/0026.rgba')
export const closed=plate('shots/attack_3/v001/paint/S1/v007/lock/0032.rgba')
export function cel(g,source,outline){
 const shape=new Path2D(outline), [x,y,r,b]=shape.getBounds()
 g.save();g.clip(shape)
 g.drawImage(source,x-2,y-2,r-x+4,b-y+4,x-2,y-2,r-x+4,b-y+4)
 g.restore()
}
const scratch=createCanvas(3000,3000),g=scratch.getContext('2d'),ink=makeInk(g)
const small=createCanvas(1500,1500),c=small.getContext('2d')
const cache=new Map(),pieces=[],known=new Map()
const out=createCanvas(2048,1536),p=out.getContext('2d')
const bones={},frames=[]
let frame
export function begin(n){
 frame={n,j:{},sprites:[]};frames.push(frame)
 p.clearRect(0,0,2048,1536)
}
export function joint(name,parent,xy,a=0){
 assert(!frame.j[name] && (!parent||frame.j[parent]) && [...xy,a].every(Number.isFinite),name)
 if(name in bones)assert.equal(bones[name],parent)
 bones[name]=parent
 frame.j[name]=[xy[0],xy[1],a]
}
export function paint(name,bind,box,fn,key=null,local=false){
 const [x,y,a]=frame.j[bind], [l,t,w,h]=box
 const id=name+':'+key
 let ref=key!=null?cache.get(id):null
 if(!ref){
   assert(w<=1500&&h<=1500&&w>0&&h>0,name)
   g.save();g.clearRect(0,0,w*2,h*2)
   g.scale(2,2);g.translate(-l,-t)
   if(!local){g.rotate(-a);g.translate(-x,-y)}
   g.imageSmoothingQuality='low'
   const geom=fn(ink)
   g.restore()
   c.clearRect(0,0,w,h);c.imageSmoothingQuality='low'
   c.drawImage(scratch,0,0,w*2,h*2,0,0,w,h)
   const bytes=c.getImageData(0,0,w,h).data
   let left=w,right=0,top=h,bottom=0
   for(let k=3;k<bytes.length;k+=4)if(bytes[k]){
     const n=k>>2,u=n%w,v=(n/w)|0
     left=Math.min(left,u);right=Math.max(right,u)
     top=Math.min(top,v);bottom=Math.max(bottom,v)
   }
   assert(left>0&&top>0&&right<w-1&&bottom<h-1&&right>=left&&bottom>=top,
     [frame.n,name,l,t,w,h,left,top,right,bottom].join(' '))
   const width=right-left+1,height=bottom-top+1
   const img=c.getImageData(left,top,width,height)
   const hash=width+'_'+height+'_'+sha(img.data)
   let i=known.get(hash)
   if(i===undefined){
     i=pieces.length;known.set(hash,i)
     pieces.push({i,width,height,img})
   }
   ref={i,xy:[l+left,t+top],geom}
   if(key!=null)cache.set(id,ref)
 }
 frame.sprites.push([name,bind,ref.i,...ref.xy])
 if(job.startsWith('proof')){
   const {width,height,img}=pieces[ref.i]
   const src=createCanvas(width,height);src.getContext('2d').putImageData(img,0,0)
   p.save();p.translate(x,y);p.rotate(a);p.drawImage(src,...ref.xy);p.restore()
 }
 return ref.geom
}
export function end(rec){
 frame.record=rec
 if(job.startsWith('proof'))put(String(frame.n).padStart(4,'0')+'.png',out.toBuffer('image/png'))
}
export function pack(){
 const dim=4096,tiles=[],atlas=createCanvas(dim,dim),a=atlas.getContext('2d')
 let u=4,v=4,h=0,page=0,limit=0
 const flush=()=>{
   const surface=createCanvas(limit+4,v+h+4)
   surface.getContext('2d').drawImage(atlas,0,0)
   put('skin/page'+page+'.png',surface.toBuffer('image/png'))
   a.clearRect(0,0,dim,dim)
   page++;u=v=4;limit=h=0
 }
 for(const {i,width,height,img} of pieces.slice().sort((a,b)=>b.height-a.height)){
   if(u+width+4>dim){v+=h+8;u=4;h=0}
   if(v+height+4>dim)flush()
   a.putImageData(img,u,v)
   tiles[i]=[page,u,v,width,height]
   h=Math.max(h,height);limit=Math.max(limit,u+width);u+=width+8
 }
 flush()
 put('model.json',JSON.stringify({bones,frames,tiles,pages:page}))
 console.log('layers',frame.sprites.length,'bones',Object.keys(bones).length,'textures',pieces.length,'pages',page)
}
