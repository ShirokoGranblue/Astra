import {sword as previous} from '../../v004/sword.mjs'
import assert from 'node:assert/strict'
import {pose} from '../pose.mjs'
import {sword} from '../sword.mjs'
import {createCanvas,makeInk,loadArt,base} from '../lib.mjs'
import {writeFileSync} from 'node:fs'
const target=base+'/sword/'
const layer=createCanvas(4096,3072),ctx=layer.getContext('2d')
ctx.scale(2,2)
const art=loadArt(),ink=makeInk(ctx),res=[]
const shots=[0,9,18,25,35,39,41,43,44,45,46,47,48,49,52,56,60,71]
const full=createCanvas(400*6,560*3),arms=full.getContext('2d')
const hand=createCanvas(430*5,340*4),hd=hand.getContext('2d')
const contact=createCanvas(280*4,420*3),cg=contact.getContext('2d')
const ref=[0,18,39,49,71]
let c=0
for(let n=0;n<72;n++){
 ctx.clearRect(0,0,2048,1536)
 const p=pose(n),before=previous(ink,p,art)
 ctx.clearRect(0,0,2048,1536)
 const q=sword(ink,p,art)
 assert.deepEqual(q,before)
 res.push(q)
 const fp=shots.indexOf(n)
 const [x,y]=p.fist,[a,b]=p.shoulder
 if(fp>=0){
  const i=fp%6,l=Math.floor(fp/6)
  arms.fillStyle='#39405a';arms.fillRect(i*400,l*560,399,559)
  arms.drawImage(layer,(a-220)*2,(b-90)*2,800,1120,i*400,l*560,400,560)
  arms.fillStyle='white';arms.font='20px Arial';arms.fillText(n,i*400+10,l*560+33)
 }
 if(n>=35&&n<55){
  const i=(n-35)%5,l=Math.floor((n-35)/5)
  hd.fillStyle='#847b9e';hd.fillRect(i*430,l*340,429,339)
  hd.drawImage(layer,x*2-215,y*2-170,430,340,i*430,l*340,430,340)
  hd.fillStyle='white';hd.font='20px Arial';hd.fillText(n,i*430+10,l*340+33)
 }
 if(ref.includes(n)){
  const i=c%4,l=Math.floor(c/4)
  cg.fillStyle='#343851';cg.fillRect(i*280,l*420,559,419)
  cg.drawImage(art['K'+String(9+ref.indexOf(n)).padStart(2,'0')],a-160,b-82,280,420,i*280,l*420,280,420)
  cg.drawImage(layer,(a-160)*2,(b-82)*2,560,840,i*280+280,l*420,280,420)
  c+=2
 }
}
const id=process.argv[2]??'a'
for(const [file,img] of Object.entries({full,hand,contact}))writeFileSync(target+file+'-'+id+'.png',img.toBuffer('image/png'),{flag:'wx'})
writeFileSync(target+'joints-'+id+'.json',JSON.stringify(res,null,1),{flag:'wx'})
console.log(res.slice(33,55).map(q=>[q.n,...q.tip,q.depth.toFixed(1)].join(' ')).join('\n'))

