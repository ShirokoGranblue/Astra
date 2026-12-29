// Diagnostic only: pose the two boot outlines without covering skirts and sword.
import {base,createCanvas,loadArt,makeInk} from '../lib.mjs'
import {pose} from '../pose.mjs'
import {dynamics} from '../gown/seams.mjs'
import {legs as old} from '../../v007/gown/legs.mjs'
import {legs as revised} from '../gown/legs.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const [name,version,...items]=process.argv.slice(2)
if(!/^[0-9a-z]+$/.test(name))throw Error('test name')
const path=base+'/study/'+name
const c=createCanvas(1120,1260),g=c.getContext('2d')
const a=loadArt()
const leg=version==='v007'?old:revised
const frames=items.length?items.map(Number):Array.from({length:72},(_,i)=>i)
g.scale(2,2);g.translate(-340,-131)
const ink=makeInk(g)
mkdirSync(path,{recursive:true})
const out={}
for(const n of frames){
 g.clearRect(340,131,560,630)
 const s=dynamics(pose(n))
 const control=leg(ink,s,a)
 const id=('000'+n).slice(-4)
 const pts=p=>s.at('leg',...p)
 const sample=[
 [[596,305,571,257],[578,373,545,325],[552,441,518,417],[528,490,507,450],[465,625,465,625]],
 [[715,326,665,258],[762,375,670,332],[783,417,674,418],[754,480,674,450],[682,622,682,622]]
 ].map(ps=>ps.map(pts))
 out[id]={sample,control}
 writeFileSync(path+'/'+id+'.png',c.toBuffer('image/png'),{flag:'wx'})
}
writeFileSync(path+'/data.json',JSON.stringify(out),{flag:'wx'})
