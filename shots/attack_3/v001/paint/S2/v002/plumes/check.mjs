import {near} from '../arm.mjs'
import {createCanvas,makeInk,ImageData} from '../../../S1/v007/ink.mjs'
import * as s1 from '../../../S1/v007/rear.mjs'
import {hair as legacyHair} from '../../../S1/v007/hair.mjs'
import {wings,tail} from '../rear.mjs'
import {hair} from '../hair.mjs'
import {mantle,upper} from '../actor.mjs'
import {skirts,train,legs,sash} from '../gown.mjs'
import {pose} from '../pose.mjs'
import {first} from './motion.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
const scene=createCanvas(4096,3072),g=scene.getContext('2d')
g.scale(2,2)
const ink=makeInk(g)
for(const [a,b] of [[s1.wings,wings],[s1.tail,tail],[legacyHair,hair]]){
 function draw(fn,p){
  g.clearRect(0,0,2048,1536)
  fn(ink,p)
  return Buffer.from(g.getImageData(0,0,4096,3072).data.buffer)
 }
 const original=draw(a,first),current=draw(b,pose(0))
 let count=0
 for(let i=0;i<current.length;i+=4)if(current.readUInt32LE(i)!==original.readUInt32LE(i))count++
 console.log(a.name,count)
}
const w=736,h=536
const sheet=createCanvas(w*2,h*3),ctx=sheet.getContext('2d')
const save=(suffix)=>writeFileSync(new URL((process.argv[2]||'joined')+suffix+'.png',import.meta.url),sheet.toBuffer('image/png'),{flag:'wx'})
const test=[0,11,18,22,25,28,30,32,36,41,52,71]
const tailTest=[]
for(let n=0;n<72;n++){
 const p=pose(n)
 g.clearRect(0,0,2048,1536)
 wings(ink,p)
 let count=0
 tail({...ink,draw:(...args)=>{count++;return ink.draw(...args)}},p)
 tailTest.push(count)
 hair(ink,p)
 const j=test.indexOf(n)
 if(j<0)continue
 if(j%6===0){ctx.fillStyle='#68697A';ctx.fillRect(0,0,sheet.width,sheet.height)}
 train(ink,p)
 legs(ink,p,art)
 skirts(ink,p)
 mantle(ink,p,art)
 upper(ink,p,art)
 sash(ink,p,art)
 near(ink,p)
 ctx.drawImage(scene,686,620,w*2,h*2,w*(j%2),h*(Math.floor(j/2)%3),w,h)
 if(j%6===5)save(Math.floor(j/6)+1)
}
console.log('Tail strokes',new Set(tailTest))
