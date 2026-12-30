import {trace,stamp,sew,mark,seam} from './seams.mjs'
import {smooth} from '../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {train,front,distant,border} from '../../../../attack_3/v001/paint/S4/v010/gown/folds.mjs'
import {train as rest,skirts} from '../../../../attack_3/v001/paint/S1/v007/gown.mjs'

export function pleats(ink,fabric,k,s,rig){
 const old=fn=>trace(ink,nib=>fn(nib,s),fabric)
 const home=fn=>trace(ink,nib=>fn(nib,rig))
 const rear=old(train),r=home(rest),l=old(front),f=old(distant),e=old(border),b=home(skirts)
 function detail(paths,keys,weight){for(const key of keys)stamp(ink,paths[key],weight)}
 // The lining lags the gold return by one exposure. Treat the folded lip
 // as a separate piece: it is behind the inner front but above the train.
 function behind(){
  const t=smooth((k-71)/16)
  const p=smooth((k-70)/16)
  const outside=()=>sew(ink,rear[0],b[15],p,seam([[0,0],[1,1],[2,4],[3,5],[4,6],[5,7],[7,9],[8,10]]))
  outside()
  const roll=1-smooth((k-74)/9)
  if(roll>0){
   const u=1068+38*roll
   ink.draw('M1054 1078 Q'+(u+7)+' 1080 '+u+' 1125 Q'+u+' 1154 1063 1173Z','#635791')
  }
  detail(rear,[1,2,3,4],1-t)
  const back=sew(ink,rear[5],r[0],t,seam([[0,0],[3,2],[4,3],[6,5],[7,6],[8,7],[9,8],[10,9],[11,10],[12,11],[14,12],[15,13],[16,15],[17,16]]))
  ink.within(back,()=>{
   detail(rear,[6,7,8,9,10,11,12,13,14,15,16,17,18,19],1-t)
   detail(r,[1,2,3,4,5,6,7,8],t)
  })
  const turn=sew(ink,rear[20],r[9],t,seam([[0,0],[2,1],[3,2],[5,3]]))
  ink.within(turn,()=>detail(rear,[21,22,23],1-t))
  const lip=sew(ink,rear[24],r[10],t,seam([[0,0],[1,1],[2,2],[3,3],[4,4]]))
  ink.within(lip,()=>{
   detail(rear,[25,26,27,28,29,30],1-t)
   stamp(ink,r[11],t)
  })
  // The rear edge turns toward the viewer. Match opposite winding orders.
  if(p>0)ink.within(ink.draw('M'+(1110-p*160)+' 680 H1220 V1240 H'+(1110-p*160)+' Z'),outside)
  const far=sew(ink,f[0],b[16],p,seam([[0,7],[1,6],[2,5],[3,4],[4,3],[5,2],[6,0]]))
  ink.within(far,()=>{
   detail(f,[1,2,3],1-p)
  })
  detail(b,[17,18],p)
  detail(f,[4,5],1-p)
  // The folded ivory trim belongs behind the returning arm at rest.
  stamp(ink,b[19],p)
  if(p>0)farSeam(p,p)
 }
 function fore(){
  const t=smooth((k-70)/16)
  if(t>=1)return
  const rim=ink.draw('M'+(955+t*168)+' 655 Q'+(1058+t*98)+' 779 '+(1110+t*9)+' 1150 L1125 1240 H912 V700Z')
  ink.within(rim,()=>{
   if(t<.87){
    const shift=85*smooth(t/.87)
    const wedge=ink.draw('M'+(935+shift)+' 688 Q'+(1009+shift)+' 914 '+(1018+shift)+' 1150 L'+(996+shift)+' 1219 L1105 1172 L1094 911Z')
    ink.within(wedge,()=>detail(e,[0,1,2,3,4,5],1))
   }
   farSeam(t,t)
  })
 }
 function farSeam(t,reveal){
  const edge=sew(ink,e[6],b[20],t,seam([[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[7,6],[8,7]]))
  ink.within(edge,()=>{
   sew(ink,e[7],b[21],t,seam([[0,0],[4,4]]))
   sew(ink,e[8],b[22],t,seam([[0,0],[2,1],[3,2],[4,3]]),false)
   detail(e,[9,10,11,12,13],1-t)
   stamp(ink,b[23],t)
  })
  if(reveal>0){
   // The narrow second pleat opens from the same gold seam rather
   // than growing down from the waist independently of the hem.
   const tip=b[25].d[1].at(-1),start=b[25].d[0][1]
   const closed={...b[25],d:[['M',start],['Q',b[26].d[1][1],tip],['L',tip],['Q',b[26].d[1][1],start],['Z']]}
   sew(ink,closed,b[25],reveal,seam([[0,0],[1,1],[2,2],[3,3]]))
   stamp(ink,b[26],reveal)
  }
  mark(ink,e[14],b[27],t)
  mark(ink,e[15],b[28],t)
  stamp(ink,b[29],t)
 }
 function nearEdge(){
  const t=smooth((k-70)/16)
  const lining=sew(ink,l[0],b[0],t,seam([[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],[8,8],[9,9],[10,10],[11,11],[13,12],[14,13]]))
  ink.within(lining,()=>detail(l,[1,2],1-t))
  detail(b,[1,2],t)
  const upper=smooth((k-70)/12)
  for(const [a,c] of [[3,[4,5]],[6,[7,8,9]]]){
   const tab=stamp(ink,l[a],1-upper,[779,916])
   if(tab)ink.within(tab,()=>detail(l,c,1-upper))
  }
  detail(l,[10,11],1-upper)
  // Both top and broad panels share the same crease in the idle drawing.
  const ridge={...b[3],d:[['M',b[3].d[10].at(-1)],...b[3].d.slice(11,17),['L',b[3].d[0][1]],['Z']]}
  const mid=sew(ink,l[12],ridge,t,[...seam([[0,7],[1,4],[2,1],[3,0]]),[3,6,8,7]])
  ink.within(mid,()=>{
   detail(l,[13,14],1-t)
   sew(ink,l[15],b[8],t,seam([[0,7],[1,8],[2,8]]),false)
   stamp(ink,b[4],t)
  })
  ink.within(mid,()=>detail(l,[16,17,18,19],1-t))
  const flat={...b[3],d:[...b[3].d.slice(0,11),['Z']]}
  const panel=sew(ink,l[20],flat,t,seam([[0,11],[1,10],[2,8],[3,7],[4,6],[5,5],[6,3],[8,1],[9,0]]))
  ink.within(panel,()=>{
   detail(l,[21,22,23,24,25,26,27,28,29,30,31],1-t)
   detail(b,[4,5,6,7],t)
   sew(ink,l[32],b[8],t,seam([[0,6],[1,5],[2,4],[3,3],[4,1],[6,0]]),false)
   detail(l,[33,34,35,36,37],1-t)
   detail(b,[9,10],t)
  })
  const lip=stamp(ink,l[38],1-t)
  if(lip)ink.within(lip,()=>detail(l,[39,40,41],1-t))
  stamp(ink,b[24],t)
  for(const [i,j] of [[42,11],[44,12],[45,13],[46,14]])mark(ink,l[i],b[j],t)
  stamp(ink,l[43],1-t)
 }
 return {behind,fore,nearEdge,b}
}
