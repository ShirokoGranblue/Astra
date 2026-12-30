import {createCanvas,ImageData,makeInk} from '../../S1/v007/ink.mjs'
import {spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
export {createCanvas,ImageData,makeInk}
export const root='shots/attack_3/v001', base=root+'/paint/S4/v010'
export function ff(args,input){
 const r=spawnSync('ffmpeg',['-nostdin','-v','error',...args],{input,maxBuffer:96<<20})
 if(r.error||r.status)throw r.error||Error(r.stderr.toString())
 return r.stdout
}
export const frames=Object.fromEntries(readFileSync(root+'/pick/attack_3_v011_key_selection.csv','utf8').trim().split(/\r?\n/).slice(-5).map(x=>{const [key,t,v,status,hi,lo]=x.split(',');return [key,{v,hi,lo}]}))
export function loadArt(){
 const art={}
 for (const [id,row] of Object.entries(frames)){
  const rgba=ff(['-i',row.hi,'-pix_fmt','rgba','-f','rawvideo','-'])
  const c=createCanvas(2048,1536)
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba),2048,1536),0,0)
  art[id]=c
 }
 return art
}
