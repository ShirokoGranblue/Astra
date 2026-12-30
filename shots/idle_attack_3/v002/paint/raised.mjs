// Right arm in S1's palette. Coordinates are in the 2048 master.
// The forearm is redrawn between the articulated cuff and the elbow on every cel.
import {readFileSync} from 'node:fs'
import {createCanvas,ImageData,clamp,smooth,mix} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {shoulder} from '../../../attack_3/v001/paint/S1/v007/actor.mjs'

// Reuse just the drawing and colour passes of S1's batch programs. Neither
// program's export loop nor its image writers may run while drawing the join.
const s1=new URL('../../../attack_3/v001/paint/S1/',import.meta.url)
const read=name=>readFileSync(new URL(name,s1),'utf8')
const paint=read('v008/lock/build.mjs'), grade=read('v006/register.mjs')
function cut(src,from,to){
 const a=src.indexOf(from), b=src.indexOf(to,a+from.length)
 if(a<0||b<0)throw Error('Unrecognised S1 source at '+from)
 return src.slice(a,b)
}
const source=[
 "import {spawnSync} from 'node:child_process'",
 "import {readFileSync} from 'node:fs'",
 cut(paint,'const root=','function put('),
 cut(paint,'const ix=','const base='),
 cut(paint,'const base=','const rear=layer').replace('const orig=decode(aFile), k04=', 'const k04='),
 cut(paint,'function sampleLayer','function plate()'),
 cut(paint,'const rad=','const bridge=decode')
   .replace(/\["mid",[^\]]+\]/,'null').replace(/\["high",[^\]]+\]/,'null')
   .replace("const forte=layer('arm_0037')",''),
 cut(paint,'function local(','// Reinstate the shoulder'),
 cut(grade,'const grade=','const source=(n,s)'),
 'export {paint,rightArmTones,axes,elbowKeys,swing,evalTrack}'
].join('\n')
const hooks=[
 ['function paint(n) {','function paint(n,joints) {'],
 ['evalTrack(axes,n)','joints.axis'],
 ['function rightArmTones(img,n){','function rightArmTones(img,n,joints){'],
 ['function armInk(img,n,j,world,angle){','function armInk(img,n,j,world,angle,joints){'],
 ['armInk(img,n,j,wristPoint,angle+roll)','armInk(img,n,j,wristPoint,angle+roll,joints)'],
 ['evalTrack(elbowKeys,n)','joints.elbow'],
 ['const sx=807.5-5*ease((n-42)/11),sy=559,','const [sx,sy]=joints.socket,'],
 ['mask(pauldron,x+.5,y+.5,1.4)','mask(pauldron,x+.5-joints.cap[0],y+.5-joints.cap[1],1.4)'],
 ['function pendant(img,n,j,world){','function pendant(img,n,j,world,joints){'],
 ['pendant(img,n,j,world)\n','pendant(img,n,j,world,joints)\n'],
 ['evalTrack(swing,n)','joints.chain']
]
let code=source.replaceAll('\r\n','\n')
for(const [match,replacement] of hooks){
 if(!code.includes(match))throw Error('S1 drawing hook not found: '+match)
 code=code.replaceAll(match,replacement)
}
const original=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const {axes,evalTrack,elbowKeys,swing}=original
const layer=createCanvas(2048,1536),ctx=layer.getContext('2d')
const rad=a=>a*Math.PI/180
const [x1,y1,d1]=evalTrack(axes,20.6)
const endX=x1+51*Math.cos(rad(d1))
const fix=a=>a.map(q=>+q.toFixed(4))

export function raised(ink,art,p,rig){
 const {g}=ink
 const angle=p.swordAngle, deg=angle-180
 if(!Number.isFinite(angle)||angle<120||angle>145)throw Error('Expected the low S1 grip')
 const co=Math.cos(rad(deg)),si=Math.sin(rad(deg))
 const fist=p.fist, guard=[fist[0]-51*co,fist[1]-51*si]
 const world=(u,v)=>[guard[0]+u*co-v*si,guard[1]+u*si+v*co]
 // The S1 elbow sits higher than the earlier idle sleeve's elbow. Carry
 // its breathing offset, then converge to the real 20.6 exposure at 001.
 const reach=clamp((678-fist[0])/(678-endX))
 const pitch=clamp((angle-136.8)/(d1+180-136.8))
 const t=clamp(.72*reach+.28*pitch), n=20.6*Math.sqrt(t)
 const release=1-smooth(t)
 const elbow=evalTrack(elbowKeys,n)
 elbow[0]+=.84*(p.elbow[0]-758)*release
 elbow[1]+=.83*(p.elbow[1]-690)*release
 const cap=mix(rig.shoulder_l,rig.shoulder_l_tip,.65).map(v=>release*v)
 const socket=[807.5+cap[0],559+cap[1]]
 const [sway,unit]=evalTrack(swing,n)
 const delay=1-smooth(t*1.55)
 const chain=[sway+(p.ornament-sway)*delay,unit]
 const joints={axis:[...guard,deg],elbow,cap,socket,chain}
 const image=original.paint(n,joints)
 original.rightArmTones(image,n,joints)
 ctx.putImageData(new ImageData(new Uint8ClampedArray(image.buffer,image.byteOffset,image.byteLength),2048,1536),0,0)
 shoulder(ink,rig)
 g.save()
 g.imageSmoothingEnabled=false
 g.drawImage(layer,0,0)
 g.restore()
 // Match S1's attachment point, blue star and centre of the lower crystal.
 const anchor=world(155,17), swayRad=rad(chain[0])
 const drop=k=>fix([anchor[0]-k*unit*Math.sin(swayRad),anchor[1]+k*unit*Math.cos(swayRad)])
 const roll=7.9*smooth((n-14)/10),c=Math.cos(rad(roll)),s=Math.sin(rad(roll))
 const wrist=world(56+33*c+8*s,-12+33*s-8*c)
 return {n,angle,fist:fix(fist),guard:fix(guard),stone:fix(guard),tip:fix(world(-548,0)),
         shoulder:fix(socket),elbow:fix(elbow.slice(0,2)),wrist:fix(wrist),pommel:fix(world(155,0)),
         chain:fix(anchor),star:drop(90),charm:drop(156),sway:chain[0],drop:90*unit,
         roll,depth:0,projection:1}
}
