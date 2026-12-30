import {add,mix,smooth} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {upper} from '../../../attack_3/v001/paint/S1/v007/actor.mjs'
import {torso} from '../../../attack_3/v001/paint/S4/v010/torso.mjs'
import {library} from '../../../attack_3/v001/paint/S1_S4/v009/motion.mjs'
const {plate}=await library('../../S4/v010/cuirass.mjs',s=>s
 .replace('P(65.5,81-', 'P(65.5-6*ink.tuft,81+2*ink.tuft-')
 .replace('rotate(-r.a+.17','rotate(-r.a+.16*ink.tuft+.17'))
const {torso:neck}=await library('../../S4/v010/torso.mjs',s=>s.replaceAll('\n shoulderPlate(ink,p,art)','').replace('\n plate(ink,p,r)','\n ink.plate(ink,p,r)'))
const {head}=await library('../../S4/v010/head.mjs',s=>s
 .replace('let hornBack=q(',`const back=line(ink,(a,b)=>{
   const [x,y]=mix(a,b,t)
   const tip=smooth((-y-112)/56)*p.open
   return [x+tip*(6-(y+143)*.46),y+tip*8]
 })
 // The distal horn clears the crown, then reveals its outer point.
 const contour=[[-9,-117],[-12,-139],[4,-159],[26,-160],[10,-155],[9,-139],[14,-130],[22,-118],[20,-94],[7,-85],[-19,-93]]
 let idx=0
 const curveHorn=line(ink,(a,b)=>mix(mix(a,b,t),contour[idx++],p.open))
 let hornBack=curveHorn(`)

 .replace(/within\(hornBack,[\s\S]*?\n \}\)/,seg=>seg.replaceAll(" q('"," back('"))
 .replace('g.rotate(.022*tuft)','g.rotate(.022*tuft-.048*p.open)')
 .replace('let near=q(',`g.translate(-2*p.open,-3*p.open)
 let near=q(`)
 .replace('tassel(-63.6,-29.1,earAngle-theta)','tassel(-63.6-1.6*p.open,-29.1,earAngle-theta+.052*p.open)'))
import {chain} from '../../../attack_3/v001/paint/S4/v010/drapery.mjs'

export function portrait(ink,art,k,s4,p,rig,native,skull,arm,armorTurn,frame){
 const {g}=ink
 let body
 if(k===76||k===77){
   g.save();g.translate(...skull)
   ink.draw('M901 460 Q947 462 964 499 L976 532 L934 553 L913 512Z','#c6bad7')
   ink.draw('M930 472 Q936 502 957 522 Q932 512 930 472Z','#b7aaca')
   g.restore()
 }
 if(k<78){
  if(k>70&&k<74){
   const f=frame.at(79,37),a=add(f,[-16,20]),b=add(f,[40,48])
   for(const t of [55,80])chain(ink,a,add(a,[25,t]),add(b,[10,t*.72]),b,1,t===55?22:29)
  }
  body=(k<74?torso:neck)({...ink,plate,tuft:smooth((k-71)/7)},s4,art)
 }
 if(k>=74){
  if(k>=78)body={collar:add([901,509],rig.neck),buckle:add([920,647],rig.belt)}
  const bodyInk={...ink,draw:(d,...args)=>{
    if(k<78)return
    g.save();g.translate(...skull)
    const path=ink.draw(d,...args)
    g.restore();return path
   },pen:fn=>k<76?()=>{}:ink.pen(fn),cel:(img,clip,pivot,shift,turn)=>{
    if(clip.startsWith('M935')){
      // Cut below the lower chain, following its curve, to expose the
      // embroidered border of the moving cloak instead of the old flat lip.
      const u=smooth((k-78)/9),v=(x,y)=>x+(y-x)*u
      const curve='Q'+[v(1038,1050),v(620,614)]+' '+[v(1028,1042),v(620,623)]+' Q'+[v(1013,1020),v(631,629)]+' '+[v(998,997),v(616,631)]
      return ink.cel(img,clip.replace('Q1050 614 1042 623 L1020 629 L997 631',curve),pivot,arm,armorTurn)
    }
    if(clip.startsWith('M844'))return k>=78?ink.cel(img,clip,pivot,shift,turn):undefined
    if(k<76)return
    if(clip.startsWith('M830')){
      const angle=.0029*p.endLock*p.weight
      const root=[856,432],dx=root[0]-pivot[0],dy=root[1]-pivot[1]
      const c=Math.cos(turn),s=Math.sin(turn)
      ink.cel(img,clip,root,add(shift,[(c-1)*dx-s*dy,s*dx+(c-1)*dy]),turn+angle)
    }else ink.cel(img,clip,pivot,shift,turn)
  }}
  upper(bodyInk,rig,native)
 }
 if(k<76)head(ink,{...s4,open:smooth((k-70)/6)},art)
 return body
}
