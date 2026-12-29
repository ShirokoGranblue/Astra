// Repaint only the two legs on transparency. Measure silhouette normals
// without losing the outer edge behind the sash, the chain or the skirt.
import {readFileSync,existsSync,writeFileSync} from 'node:fs'
import {createCanvas,makeInk,loadArt,base} from './lib.mjs'
import {dynamics} from '../v002/gown/seams.mjs'
import {legs as before} from '../v002/gown/legs.mjs'
import {legs} from './gown/legs.mjs'
const all=Array.from({length:72},(_,i)=>JSON.parse(readFileSync(base+'/tracks/'+String(i).padStart(4,'0')+'.json')))
const canvas=createCanvas(960,960),g=canvas.getContext('2d')
const art=loadArt(['S2']),ink=makeInk(g)
const turn=[0,.005,.01,.025,.05,.12,.24,.40,.58,.77,.90,.97,1]
const still=[[874,1000,.35],[1048,986,-.78],[792,1147,.42],[1017,1147,.38]]
const start=[[862,966,.45],[1012,963,0],[782,1134,.34],[988,1131,.18]]
const names=['left_thigh','right_thigh','left_calf','right_calf']
const out=['frame,pose,'+['v002','v003'].flatMap(v=>names.map(k=>v+'_'+k)).join(',')]
g.scale(2,2);g.translate(-400,-150)
function sample(p,draw){
 g.clearRect(400,150,480,480)
 draw(ink,dynamics(p),art)
 const data=g.getImageData(0,0,960,960).data
 return still.map((pt,j)=>{
  const key=j%2?'farKnee':'knee'
  const [cx,cy,dz]=pt.map((v,i)=>p.n<13?start[j][i]+turn[p.n]*(v-start[j][i]):i===2?v:v+p[key][i]-all[48][key][i])
  const occupied=k=>{
   const off=k/2/Math.hypot(1,dz)
   const x=Math.floor((cx+off-700)*2),y=Math.floor((cy+off*dz-750)*2)
   return data[4*(x+960*y)+3]>=128
  }
  if(!occupied(0))throw Error('Off axis '+j+' at '+p.n)
  let a=0,b=0
  while(occupied(a-1))--a
  while(occupied(b+1))++b
  if(b-a>220)throw Error('Crossed silhouette')
  return (b-a+1)/2
 })
}
for(const p of all){
 const old=sample(p,before),revised=sample(p,legs)
 out.push([String(p.n).padStart(4,'0'),p.n<13?'turn':'fixed',...old,...revised].join(','))
 if(p.n<14||[19,20,48,71].includes(p.n))console.log(out.at(-1))
}
const file='docs/review/trial/s3/v004/layerwidth.csv'
const body=out.join('\n')+'\n'
if(!existsSync(file))writeFileSync(file,body,{flag:'wx'})
else if(readFileSync(file,'utf8')!==body)throw Error('Occupied '+file)
