// The isolated ankle / tail window, at two samples per master pixel.
import {base,createCanvas,makeInk} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {dragon} from '../torso.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const folder=process.argv[2]
if(!/^gap[0-9]+$/.test(folder))throw Error(folder)
const dir=base+'/study/'+folder
mkdirSync(dir,{recursive:true})
const c=createCanvas(520,440),g=c.getContext('2d'),ink=makeInk(g)
g.scale(2,2);g.translate(-910,-1120)
for(let n=0;n<72;n++){
 g.clearRect(910,1120,260,220)
 dragon(ink,pose(n))
 writeFileSync(dir+'/'+String(n).padStart(4,'0')+'.png',c.toBuffer('image/png'),{flag:'wx'})
}
