import {makeInk,createCanvas} from '../../../S1/v007/ink.mjs'
import {pose} from '../pose.mjs'
import {hair} from '../hair.mjs'
import {wings} from '../rear.mjs'
const width=1090,height=562
const g=createCanvas(width,height).getContext('2d'),ink=makeInk(g)
g.translate(-288,-320)
const size=width*height
for(let i=0;i<72;i++){
 g.clearRect(288,320,width,height)
 wings(ink,pose(i));hair(ink,pose(i))
 const pixels=g.getImageData(0,0,width,height).data
 const mask=new Uint8Array(size),q=new Uint32Array(size)
 for(let j=0;j<size;j++)mask[j]=pixels[j*4+3]>25?1:0
 const groups=[]
 for(let j=0;j<size;j++)if(mask[j]){
  let h=0,l=1;q[0]=j;mask[j]=0
  while(h<l){
   const p=q[h++]
   for(let r=-1;r<=1;r++){
    const index=p+r*width
    for(let k=index-1;k<=index+1;k++)if(mask[k]){q[l++]=k;mask[k]=0}
   }
  }
  groups.push([j%width+288,Math.floor(j/width)+320,l])
 }
 if(groups.length!==2)console.log(i,groups)
}
