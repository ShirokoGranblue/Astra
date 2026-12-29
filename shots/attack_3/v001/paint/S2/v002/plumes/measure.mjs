import {createRequire} from "node:module"
import {resolve} from "node:path"
const {createCanvas,loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const g=createCanvas(1920,1080).getContext('2d')
for(let i=0;i<72;i++){
 g.drawImage(await loadImage('shots/attack_3/v001/raw/s02_t04/src_'+String(i).padStart(4,'0')+'.png'),0,0)
 const data=g.getImageData(0,0,1920,1080).data
 const dot=(x,y)=>{let k=4*(y*1920+x);return data[k+2]-data[k+1]>11&&data[k+2]>146}
 const p=(x,y)=>[Math.round((x-240)*64/45),Math.round(y*64/45)]
 const wing=(start,end,y0,y1,dx)=>{
   for(let x=start;x!=end;x+=dx)for(let y=y1;y>y0;y--)if(dot(x,y)&&dot(x+dx,y)&&dot(x+2*dx,y-2))return p(x,y)
   return []
 }
 const tip=()=>{
  for(let y=926;y>833;y--)for(let x=994;x<1090;x++)if(dot(x,y)&&dot(x,y-1)&&dot(x+2,y-2))return p(x,y)
  return []
 }
 const crest=()=>{
  for(let y=260;y<366;y++)for(let x=645;x<741;x++)if(dot(x,y)&&dot(x,y+1)&&dot(x+2,y+2))return p(x,y)
  return []
 }
 console.log(i,wing(460,620,406,602,1),wing(1180,1050,422,605,-1),wing(1200,1090,650,816,-1),tip(),crest())
}
