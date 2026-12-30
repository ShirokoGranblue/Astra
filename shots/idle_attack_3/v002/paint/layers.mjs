// Cloth and hair handles from S1_S4 v012. Only the opening is sampled.
import {sample} from '../../../attack_3/v001/paint/S2/v002/plumes/motion.mjs'
import {add,scale,smooth} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
const mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t)

// Frame, swing (degrees), horizontal carry, drop, curl at the turned lip.
// The front panel is lifted by the arm, settles as the grip turns, and
// follows the lunge before swinging back behind the standing leg.
const skirt=[
 [0,0,0,0,0],[3,.55,-2,-.3,1],[7,2.4,-6,-1,3.5],
 [11,3.85,-7,-1,6],[14,4.1,-7,0,7],[19,2.45,-5,4,4],
 [24,.7,-1,5,-2],[29,1.5,-5,0,-4],[32,1.7,-4,-3,-3],
 [35,.65,2,-3,0],[38,-1.3,13,0,3],[41,-2.8,25,5,6],
 [45,-3.5,33,8,7],[48,-3.2,32,6,5],[54,-1.25,23,-2,-3],
 [60,.4,8,-7,-7],[66,2.4,-5,-7,-4],[71,3.1,-11,-4,1],
 [76,2,-9,1,4],[81,.05,-1,3,2],[85,-.66,3,1,-1],
 [89,-.36,2,0,-.5],[92,0,0,0,0],[94,0,0,0,0]
]
// One seam field per exposure. Evaluate at the final nib position, after
// the previous fold corrections. Adjacent paths then share their junctions.
export function drape(n){
 const cues=[sample(skirt,n),sample(skirt,n-2.8*smooth((94-n)/9))]
 return (x,y)=>{
  if(x>=860||y<=712)return [0,0]
  const depth=smooth((y-1050)/229)
  const [angle,dx,dy,lip]=mix(...cues,depth)
  const a=angle*Math.PI/180,s=Math.sin(a),c=Math.cos(a)-1
  const u=x-880,v=y-685
  const roll=smooth((686-x)/157)*(smooth((y-931)/151)-1.55*depth)
  const weight=smooth((860-x)/226)*smooth((y-712)/291)
  return scale([c*u-s*v+dx+lip*roll*.52,s*u+c*v+dy+lip*roll],weight)
 }
}

// Lift passes from the top curl into the long ends. Release it into the
// existing head-follow paths well before the main hit. No change to roots.
const locks=[
 [0,0,0,0],[2,1.0,-2,.4],[5,3.4,-5,-1],[9,6.3,-8,-3],
 [12,7.1,-7,-4],[16,5.2,-3,-2],[20,1.35,1,1.2],
 [24,-1.15,2,2],[27,-.55,.8,.75],[30,0,0,0]
]
function curl(n){
 const early=sample(locks,n),late=sample(locks,n-2.5)
 return (x,y)=>{
  const u=x-864,v=y-438,w=smooth((Math.hypot(u,v)-49)/208)
  if(!w)return [0,0]
  const [deg,dx,dy]=mix(early,late,smooth((y-465)/302))
  const a=deg*Math.PI/180,s=Math.sin(a),c=Math.cos(a)-1
  return scale([u*c-v*s+dx,u*s+v*c+dy],w)
 }
}
function brush(ink,motion){
 const layer={...ink,pen:fn=>ink.pen((x,y)=>{
  const d=fn(x,y)
  return add(d,motion(x+d[0],y+d[1]))
 })}
 for(const k of ['star','gem'])layer[k]=(x,y,...rest)=>ink[k](...add([x,y],motion(x,y)),...rest)
 return layer
}
export function clothes(ink,n){
 ink.breeze=drape(n)
 ink.hem=brush(ink,ink.breeze)
 ink.locks=n<33?brush(ink,curl(n)):ink
}
