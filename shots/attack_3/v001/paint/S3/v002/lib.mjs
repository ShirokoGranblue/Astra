import {createCanvas,ImageData,makeInk} from '../../S1/v007/ink.mjs'
import {spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
export {createCanvas,ImageData,makeInk}
export const root='shots/attack_3/v001',base=root+'/paint/S3/v002'
export const frames=Object.fromEntries(readFileSync(root+'/pick/attack_3_v011_key_selection.csv','utf8').trim().split(/\r?\n/).slice(1).map(x=>{const [key,t,v,status,hi,lo]=x.split(',');return [key,{v,hi,lo}]}))
frames.A=frames.K13
for(const [key,index] of [['S2','0071'],['S4','0001']]){
 const v=key==='S4'?'v004':'v005',image=key==='S4'?'v002':'v001'
 const f=root+'/paint/'+key+'/'+v+'/canvas/astra_'+key+'_src_'+index+'_'+image+'_'
 frames[key]={hi:f+'2048x1536.png',lo:f+'1024x768.png',v}
}
export function loadArt(keys=['K07','K08','K09','A','S2','S4']){
 const out={}
 for(const k of keys){
   const im=spawnSync('ffmpeg',['-nostdin','-v','error','-i',frames[k].hi,'-pix_fmt','rgba','-f','rawvideo','-'],{maxBuffer:20<<20})
   if(im.status!==0||im.stdout.length!==2048*1536*4)throw Error('Bad cel '+k)
   const c=createCanvas(2048,1536)
   c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.stdout),2048,1536),0,0)
   out[k]=c
 }
 return out
}
