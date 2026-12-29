import {base,createCanvas,makeInk} from './lib.mjs'
import {wings} from './wings.mjs'
import {pose} from './pose.mjs'
import {writeFileSync} from 'node:fs'
const [label='wing_01']=process.argv.slice(2)
const art=createCanvas(394*4,232*4),g=art.getContext('2d'),ink=makeInk(g)
g.fillStyle='#1a2134';g.fillRect(0,0,art.width,art.height)
for(const [i,n] of [0,2,4,5,6,7,8,9,10,11,12,13,15,18,24,71].entries()){
 g.save()
 g.translate(i%4*394,Math.floor(i/4)*232)
 g.fillStyle='#30374d';g.fillRect(1,1,392,230)
 g.fillStyle='#ffecba';g.font='bold 15px Consolas';g.fillText(String(n).padStart(4,0),9,19)
 g.scale(.39,.39);g.translate(-310,-320)
 const {wingPair}=wings(ink,pose(n))
 for(const a of Object.values(wingPair)){
  g.fillStyle='#ffc96e'
  for(const v of Object.values(a)){g.beginPath();g.arc(...v,5,0,Math.PI*2);g.fill()}
 }
 g.restore()
}
writeFileSync(base+'/'+label+'.png',art.toBuffer('image/png'),{flag:'wx'})
