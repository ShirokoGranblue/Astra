import {createCanvas,makeInk} from '../../../S1/v007/ink.mjs'
import {near as old} from '../../v005/arm.mjs'
import {near as fresh} from './arm.mjs'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const {loadImage}=createRequire(resolve('output/s1-body-v001/renderer.cjs'))('@napi-rs/canvas')
const poses=JSON.parse(readFileSync(new URL('../../v007/poses.json',import.meta.url)))
const raw=await loadImage(readFileSync(new URL('../../v007/canvas/astra_S2_src_0000_v001_2048x1536.png',import.meta.url)))
const ref=createCanvas(2048,1536).getContext('2d')
ref.drawImage(raw,0,0)
const scratch=createCanvas(832,632),stage=scratch.getContext('2d'),final=createCanvas(416,316).getContext('2d')
stage.scale(2,2);stage.translate(-470,-398)
const ink=makeInk(stage)
const render=(p,fn)=>{
  stage.clearRect(470,398,416,316)
  fn(ink,p)
  final.clearRect(0,0,416,316)
  final.drawImage(scratch,0,0,416,316)
  return final.getImageData(0,0,416,316).data
}
const baseline=ref.getImageData(470,398,416,316).data
for(let n=1;n<=17;n++){
 const p=poses[n],prior=render(p,old),result=render(p,fresh)
 if(n>=14)assert.deepEqual(result,prior)
 if(n!==1)continue
 for(const [name,x1,y1,x2,y2] of [['shoulder',741,511,843,594],['upper',712,601,783,662],['forearm',638,597,701,652],['glove',605,538,657,590],['fingers',597,495,648,537]]){
  let a=0,b=0,c=0
  for(let y=y1;y<y2;y++)for(let x=x1;x<x2;x++){
   let j=((y-398)*416+(x-470))*4
   if(prior[j+3]<200||result[j+3]<200||baseline[j+3]<200)continue
   for(let h=j;h<j+3;h++){
    a+=Math.abs(baseline[h]-prior[h]);b+=Math.abs(baseline[h]-result[h]);c++
   }
  }
  console.log(name, (a/c).toFixed(2), (b/c).toFixed(2), c/3)
 }
}
console.log('0014-0017 identical')
