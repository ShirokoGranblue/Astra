import {readFileSync} from 'node:fs'
import {createCanvas,ImageData,add,mix} from '../../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {legs} from '../../../../../attack_3/v001/paint/S1/v007/gown.mjs'
import {upper} from '../../../../../attack_3/v001/paint/S1/v007/actor.mjs'
import {rigFor} from '../../../../../idle_attack_3/v002/paint/rig.mjs'
import {cutter} from '../../../../../idle_attack_3/v002/paint/cutter.mjs'

const origin=rigFor('idle',1,1)
const {rig:rest}=origin
const native=createCanvas(2048,1536)
const raw=readFileSync(new URL('../../../../../attack_3/v001/paint/S1/v008/lock/0026.rgba',import.meta.url))
native.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw),2048,1536),0,0)
const skip=()=>{}
const paths=new Map()
upper({draw:skip,pen:()=>skip,cel:(_,clip,pivot,shift,turn)=>paths.set(clip.slice(0,4),{clip,pivot,shift,turn})},rest,native)
const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),y*Math.cos(a)+x*Math.sin(a)]
const sub=([x,y],[u,v])=>[x-u,y-v]
const relative=(pt,pivot,a)=>sub(rot(sub(pt,pivot),a),sub(pt,pivot))

const greaves=[]
legs({grad:skip,draw:skip,cel:(_,path)=>greaves.push(path)},native)
export function torso(m,paint){
 for(const [i,side] of ['Right','Left'].entries()){
   const ankle=i?m.ankleL:m.ankleR
   for(const boot of [false,true]){
     paint(side+(boot?'Boot':'Greave'),side+(boot?'Ankle':'Knee'),null,({g})=>{
       g.beginPath();g.rect(620,boot?1214:952,500,boot?162:266);g.clip()
       cutter(g)(native,greaves[i],ankle,[0,0],boot?0:i?m.kL:m.kR)
     })
   }
 }
 // The two chest pieces pivot together from the buckle. Their overlap lies
 // in the dark band below the shell, clear of the filigree and belt.
 const delta=sub(m.belt,add([920,647],rest.belt))
 for(const [name,bind,y0,y1] of [['Stays','Pelvis',604,710],['Carapace','Spine',460,606]]){
   paint(name,bind,[-140,-180,320,360],({g})=>{
     const {clip,pivot,shift,turn}=paths.get('M844')
     g.save()
     g.translate(...m.belt);g.rotate(m.tilt+turn)
     g.beginPath();g.rect(-120,y0-647,235,y1-y0);g.clip()
     g.setTransform(2,0,0,2,0,0)
     cutter(g)(native,clip,pivot,add(delta,shift),m.tilt+turn)
     g.restore()
   })
 }
 paint('RosePauldron','LeftShoulder',[-125,-125,255,300],({g})=>{
   const {clip,pivot,shift,turn}=paths.get('M935')
   const move=sub(m.sL,[987.46,536.64])
   cutter(g)(native,clip,pivot,add(shift,move),turn-.25*m.strength)
 })
 // Keep v004's entire eyelid series, including 0039. Use the same cubic
 // sampling as the idle for the open face. The strand pivots at the ear.
 if(m.blink===1)paint('Profile','Head',[-180,-210,360,360],({g})=>{
   const {clip,pivot,shift,turn}=paths.get('M789')
   cutter(g)(native,clip,pivot,add(shift,sub(m.headBase,pivot)),turn+m.nod)
 })
 paint('SilverLock','SideLock',[-95,-85,215,245],({g})=>{
   const {clip,pivot,shift,turn}=paths.get('M830'),ear=[856,432]
   const tie=add(add(shift,sub(m.headBase,pivot)),relative(ear,pivot,turn+m.nod))
   cutter(g)(native,clip,ear,tie,turn+m.nod+.0029*origin.p.endLock-.17*m.wind+.06*m.strength)
 })
 paint('Spring','Forelock',[-65,-95,152,147],ink=>{
   const head=mix(rest.ear,rest.chin,.5)
   const spin=m.nod+.045*m.wind-.09*m.strength
   const root=add(m.headBase,rot([-2,-95],m.nod))
   ink.g.translate(...root);ink.g.rotate(spin);ink.g.translate(-882,-347)
   upper({...ink,draw:skip,cel:skip},{...rest,chin:head,ear:head},native)
 })
}
