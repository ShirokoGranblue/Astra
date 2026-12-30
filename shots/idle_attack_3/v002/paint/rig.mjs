// Rebind the idle timing to the exact handles used by attack_3 v014 A001.
// A001 is v012 opening.draw(1), bodyTime 2.9, native plate 0026.
import {idle} from '../../../idle/v001/paint/S1/v002/timing.mjs'
import {curl} from '../../../idle/v001/paint/S1/v003/curl.mjs'
import {bridge,phases,rise,settle} from '../../v001/paint/joints.mjs'
import {tail} from '../../v001/paint/tail.mjs'
import {add,scale,mix,smooth} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
import controls from './start.json' with {type:'json'}
export {phases,rise,settle}
const home=idle(0)
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const rigAt=()=>Object.fromEntries(Object.entries(controls.a).map(([k,v])=>[k,[...v]]))
const homeTuft=curl(home).metrics
const baseTail=tail({},{...home,tailCatch:1})
export function rigFor(kind,phase,i){
 const isIdle=kind==='idle',out=kind==='out'
 const n=isIdle?i-1:out?0:phase-1
 const t=isIdle?0:i/(1+(out?settle:rise))
 const breathe=idle(n)
 const p=isIdle?breathe:bridge(phase,i,out)
 const a=controls.a, b=controls.b
 const weight=out?1:1-smooth(t)
 const wHair=out?1:1-smooth(t*.99),wCloth=out?1:1-smooth(t*.98)
 p.out=out;p.weight=weight;p.progress=t;p.kind=kind
 const rig=rigAt()
 const move=(key,d,w=1)=>rig[key]=add(a[key],scale(d,w))
 // Keep a constant chin-to-collar fit. The body and the head breathe on the
 // same beat. Move the gold fastening and the tabard with the breastplate.
 const skull=out?delta(p.head,home.head):scale(delta(breathe.head,home.head),weight)
 const chest=out?delta(p.collar,home.collar):scale(delta(breathe.collar,home.collar),weight)
 const belt=out?delta(p.buckle,home.buckle):chest
 const tilt=out?p.nod-home.nod:(breathe.nod-home.nod)*weight
 move('ear',skull);move('chin',skull)
 move('rose',add(skull,[0,135*tilt]))
 move('neck',chest);move('chest',chest)
 move('belt',belt)
 const shoulder=out?delta(p.shoulder,home.shoulder):scale(delta(breathe.shoulder,home.shoulder),weight)
 const far=out?delta(p.far,home.far):scale(delta(breathe.far,home.far),weight)
 move('shoulder_l',shoulder)
 move('shoulder_l_tip',add(shoulder,[-1.7*Math.sin(t*Math.PI),0]))
 move('shoulder_r',far)
 for(const k of ['waist_l','waist_r','skirt_l_upper'])move(k,belt)
 const tuft=curl(breathe).metrics
 const drift=tuft.drift-homeTuft.drift
 const tip=[1.52*drift+2.55*(breathe.tuft-home.tuft),1.33*(tuft.flick-homeTuft.flick)]
 move('ahoge',add(skull,add([tilt*118,0],scale(tip,wHair))))
 const carry=out?1-smooth(t):0
 for(const [k,x,y,drag] of [
  ['hair_loop',634,478,[23,-4]],['hair_upper',730,430,[30,-3]],['hair_bend',600,566,[14,-5]],
  ['hair_mid',638,657,[11,-4]],['hair_lower',588,733,[8,4]],['hair_end',605,794,[12,7]]
 ]){
  const d=delta(breathe.hairAt([x,y]),home.hairAt([x,y]))
  move(k,add(scale(d,wHair),scale(drag,carry)))
 }
 // Tips keep the independent travel of the two wings. Do not propagate
 // the velocity of the blade through the wing or the trailing hem.
 for(const [key,side,correction] of [['wing_l','near',[3,-5]],['wing_r','far',[39,-4]]]){
  const shift=delta(breathe.wings[side].tip,home.wings[side].tip)
  move(key,add(scale(shift,wCloth),scale(correction,carry)))
 }
 for(const [k,c,d] of [['cape_trim','capeUpper',[19,7]],['cape_star','cloak',[25,-6]],['cape_tip','cloakFacing',[3,-9]]])
  move(k,add(scale(delta(breathe[c],home[c]),wCloth),scale(d,carry)))
 const part=key=>delta(breathe.panels[key],home.panels[key])
 for(const [key,panel,c] of [
  ['skirt_l_edge','lip',1],['skirt_l_elbow','edge',.92],['skirt_l_star','lip',.65],
  ['skirt_l_tip','edge',1],['skirt_l_back','liner',.82],['skirt_l_pleat','back',.7],
  ['inner_tip','liner',1],['back_train','back',1],['skirt_r_top','far',.43],
  ['skirt_r_star','far',.65],['skirt_r_tip','far',1],['skirt_r_back','far',.95],
  ['ribbon_l','fold',.76],['ribbon_r','far',.59],['sash','fold',.51],['sash_tip','fold',.81]
 ]){
  const drift=key.includes('_r')?[16,1]:key.includes('sash')?[13,3]:[6,3]
  move(key,add(scale(part(panel),wCloth*c),scale(drift,carry)))
 }
 const dragon=tail({},{...breathe,tailCatch:1-wCloth})
 for(const [k,key] of [['tail_mid','side'],['tail_bend','bend'],['tail_tip','tip']])
  move(k,delta(dragon[key],baseTail[key]))
 // Preserve the direction of hair and gown travel into A002.
 if(kind==='in'){
  for(const k of Object.keys(rig))if(/^(hair|skirt|wing|tail|inner|ribbon|cape|sash|ahoge)/.test(k))
    rig[k]=add(rig[k],scale(delta(a[k],b[k]),smooth(t)*(1-t)*3.4))
 }
 if(out){
  // The inside pleat becomes visible as the returning arm clears the
  // lap. Let its curled end and the hem settle after the belt.
  const late=1-smooth(t)
  for(const [name,x,y] of [
   ['back_train',28,-14],['inner_tip',29,-18],['skirt_l_edge',6,4],
   ['skirt_l_elbow',3,8],['skirt_l_tip',2,-3],['skirt_l_back',7,-4],
   ['ribbon_l',22,-1],['ribbon_r',-4,-4],['skirt_r_tip',-1,-11],
   ['sash_tip',4,-1],['cape_trim',-16,4],['cape_star',-17,2],['cape_tip',-4,-11],
   ['shoulder_l_tip',20,-2],['shoulder_l',-3,6]
  ])rig[name]=add(rig[name],scale([x,y],late))
 }
 return {p,rig,layerTime:kind==='in'?t**2.2:0,skull,chest,belt,tilt}
}
