import {pose} from '../pose.mjs'
import {sword} from '../sword.mjs'
import {createCanvas,makeInk,base,loadArt} from '../lib.mjs'
import {writeFileSync} from 'node:fs'
const high=createCanvas(4096,3072),ctx=high.getContext('2d'),ink=makeInk(ctx)
ctx.scale(2,2)
const art=loadArt()
const dest=createCanvas(2200,1040),g=dest.getContext('2d')
g.fillStyle='#43445a';g.fillRect(0,0,2200,1040)
const count={}
for(const [i,n] of [1,70].entries()){
 const p=pose(n)
 ctx.clearRect(0,0,2048,1536);const q=sword(ink,p)
 const [x,y]=i===0?[977,818]:[560,692]
 g.drawImage(art[i===0?'K09':'K13'],x,y,275,260,i*1100,0,1100,520)
 g.drawImage(high,x*2,y*2,550,520,i*1100,520,1100,520)
 const a=i===0?{fist:[1105,930],tip:[1683.5,723.5],pommel:[1048.9,957.2],chain:[1054,967],stone:[1170.3,915],star:[1049.7,995.1],charm:[1044.9,1023.3]}:{fist:[687,813],tip:[260.5,1237.5],pommel:[759,746.1],chain:[765,759],stone:[650.6,851.1],star:[765,800],charm:[765.2,826.8]}
 count[n]=Object.entries(a).map(([k,[x0,y0]])=>[k,x0,y0,...q[k],+Math.hypot(q[k][0]-x0,q[k][1]-y0).toFixed(3)])
}
const suffix=process.argv[2]
writeFileSync(base+'/sword/seams-'+suffix+'.png',dest.toBuffer('image/png'),{flag:'wx'})
writeFileSync(base+'/sword/seams-'+suffix+'.csv','n,part,master_x,master_y,cel_x,cel_y,delta\n'+Object.entries(count).flatMap(([k,rows])=>rows.map(r=>[k,...r].join(','))).join('\n')+'\n',{flag:'wx'})
console.log(count)

