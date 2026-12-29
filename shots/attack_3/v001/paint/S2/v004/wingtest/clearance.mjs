import {wings} from '../wings.mjs'
import {pose} from '../../v002/pose.mjs'
import {hair} from '../../v002/hair.mjs'
import {createCanvas,makeInk} from '../../../S1/v007/ink.mjs'
const c=createCanvas(912,960),g=c.getContext('2d'),ink=makeInk(g)
g.translate(-300,0)
const gaps=[]
for(let n=0;n<72;n++){
 const p=pose(n)
 let pt
 wings({...ink,pen:f=>ink.pen((x,y)=>{
  let [u,v]=f(x,y)
  if(x===552&&y===727)pt=[u+x,v+y]
  return[u,v]
 })},p)
 g.clearRect(300,0,912,960)
 hair(ink,p)
 const d=g.getImageData(pt[0]-400,pt[1]-100,200,200).data
 let min=200
 for(let i=0;i<40000;i++)if(d[4*i+3]>128)min=Math.min(min,Math.hypot(i%200-100,Math.floor(i/200)-100))
 if(min<7)console.log(n,min.toFixed(1),pt.map(x=>x.toFixed()))
 gaps.push(min)
}
console.log(Math.min(...gaps))
