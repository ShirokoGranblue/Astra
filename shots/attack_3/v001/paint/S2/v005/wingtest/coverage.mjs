import {createCanvas,makeInk} from '../../../S1/v007/ink.mjs'
import {wings} from '../wings.mjs'
import {pose} from '../../v004/pose.mjs'
import {hair} from '../../v002/hair.mjs'
import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const scene=createCanvas(900,580),g=scene.getContext('2d')
g.scale(2,2);g.translate(-590,-465)
const ink=makeInk(g)
const out=['frame,wing_coverage_845_570_917_685,wing_hair_coverage_845_570_917_685,wing_hair_background_792_736_838_751']
const box=(x,y,w,h)=>{
 const pixels=g.getImageData((x-590)*2,(y-465)*2,w*2,h*2).data
 let k=0
 for(let i=3;i<pixels.length;i+=4)if(pixels[i]>=128)k++
 return Math.round(10000*k/(pixels.length/4))/100
}
for(let n=0;n<72;n++){
 g.clearRect(590,465,450,290)
 const p=Object.freeze(pose(n))
 wings(ink,p)
 const bare=box(845,570,72,115)
 hair(ink,p)
 const clothed=box(845,570,72,115)
 const below=100-box(792,736,46,15)
 if(n>=23&&n<=29)console.log(n,bare,clothed,below)
 if(n===25)assert(clothed>=99)
 out.push([n,bare,clothed,below.toFixed(2)].join(','))
}
writeFileSync(new URL('coverage.csv',import.meta.url),out.join('\n')+'\n',{flag:'wx'})
