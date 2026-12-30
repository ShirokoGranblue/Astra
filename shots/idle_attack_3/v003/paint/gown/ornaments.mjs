import {add,mix,smooth} from '../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {sash,pendants} from '../../../../attack_3/v001/paint/S4/v010/gown/jewels.mjs'
import {sash as tabs} from '../../../../attack_3/v001/paint/S1/v007/gown.mjs'
import {trace,stamp,sew,mark,seam} from './seams.mjs'

export function ribbons(ink,k,s,b,joints){
 const t=smooth((k-70)/15)
 const a=trace(ink,nib=>pendants(nib,s,joints),ink.fabric)
 for(const j of [0,1]){
  const m=j*10,h=32+j*6
  const line=a[m+1],tip=a[m+9]
  const end=b[h+1]
  const shape={...line,d:[line.d[0],['Q',line.d[1][1],tip.point]]}
  sew(ink,shape,b[30+j],t,[[0,1,0,1]],false)
  const d=mix(tip.point,end.point,t)
  ink.g.save();ink.g.translate(...d);ink.g.rotate((1-t)*tip.turn+t*end.turn)
  const thin=1-t,p=(x,y,X,Y)=>mix([x,y],[X,Y],t)
  const gold='#fbd1ab'
  ink.draw('M'+p(-9,15,-2,6)+' L'+p(-1,5,2,6)+' L'+p(10,13,12,15)+' L'+p(14,47,14,52)+' L0 66 L'+p(-14,50,-13,52)+' L'+p(-9,15,-14,15)+' Z','#fff4ef',gold,3)
  ink.draw('M0 10 L-6 18 L0 23 L6 18Z M0 23 L0 64 M-8 17 L-13 24 M8 17 L13 24',null,gold,1.85)
  ink.draw('M-10 21 L-5 25 L-6 52 L0 64 L-12 52Z','#ebdeea')
  if(thin>0)ink.draw('M-8 18 L-11 48 L-1 60 M8 18 L11 46 L4 54 M-9 12 L0 19 L8 12 M-7 25 L-4 27 L0 25 L4 27 L7 25',null,'#fdf3d6',1.8*thin)
  ink.gem(0,0,8+thin,11)
  ink.g.restore()
 }
}

export function clasp(ink,k,s,rig){
 const all=trace(ink,nib=>sash(nib,s),ink.fabric)
 const entries=all.findIndex(row=>row.fill==='#f3e8ef'&&row.line==='#f6cca7')
 if(entries<37)throw Error('Missing release belt')
 const a=all.slice(entries-37),b=trace(ink,nib=>tabs(nib,rig))
 const w=smooth((k-70)/12),t=smooth((k-70)/16)
 const center=add(s.buckle,[300,600])
 // Slide the leather mounts under the waist armour before drawing the
 // tabard. Its tip is weighted with a separate stone below both bands.
 function mounts(){
  if(w>=1)return
  const q=1-smooth((k-73)/9)
  const put=i=>stamp(ink,all[i],q,center)
  put(0)
  ink.within(put(1),()=>{put(2);put(3)})
  put(4)
  for(const i of [5,21]){
   ink.within(put(i),()=>{for(let j=1;j<=10;j++)put(i+j)})
   for(let j=11;j<=15;j++)put(i+j)
  }
 }
 function drops(){
  const tab=sew(ink,a[37],b[0],w,seam([[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[8,7]]))
  ink.within(tab,()=>{
   sew(ink,a[38],b[1],w,seam([[0,0],[1,1],[2,2],[4,4],[5,6],[6,8],[7,9],[9,13]]))
   for(let i=39;i<=41;i++)stamp(ink,a[i],1-w)
  })
  stamp(ink,b[2],w);stamp(ink,a[42],1-w)
  const panel=sew(ink,a[43],b[3],t,seam([[0,0],[1,1],[2,2],[3,3],[4,4],[5,5]]))
  ink.within(panel,()=>{
   sew(ink,a[44],b[6],t,seam([[0,0],[1,1],[2,2],[3,3],[4,5]]))
   for(const i of [45,46,47,48,49,50])stamp(ink,a[i],1-t)
   stamp(ink,b[4],t);stamp(ink,b[5],t)
  })
  mark(ink,a[52],b[7],t)
  const chain=mix(a[56].point,b[9].point,t)
  const shift=chain.map((value,j)=>value-a[56].point[j])
  for(const i of [51,54,55])stamp(ink,a[i],1-t,null,shift)
  sew(ink,a[53],b[8],t,[[0,6,0,6]],false)
  sew(ink,a[53],b[8],t,[[7,9,7,9]],false)
  mark(ink,a[56],b[9],t,'gem')
  const jewel=(i,j,rot)=>{
   const [x,y]=a[i].d[1][1], [X,Y]=a[i].d[3][1]
   const v=a[i].d[0][1]
   const ctr=mix([x,y],[X,Y],.5)
   const w=Math.hypot(x-X,y-Y)/2,h=Math.hypot(v[0]-ctr[0],v[1]-ctr[1])
   mark(ink,{point:ctr,w,h,turn:rot},b[j],t,'gem')
  }
  for(let j=0;j<2;j++){
   const m=57+29*j,l=11+5*j
   const q=sew(ink,a[m],b[l],w,seam([[0,0],[1,1],[3,2],[4,4]]))
   ink.within(q,()=>{stamp(ink,a[m+1],1-w);stamp(ink,a[m+2],1-w)})
   sew(ink,a[m+6],b[l+2],t,[[0,1,0,1]],false)
   for(const i of [3,4,5,7,8,9,10])stamp(ink,a[m+i],1-t)
   stamp(ink,b[l+3],t)
   jewel(m+11,l+1,j?-.078:.078)
   jewel(m+20,l+4,j?-.065:.065)
  }
  jewel(117,10,.53)
  for(const i of [115,116])stamp(ink,a[i],1-t)
  const u=1-smooth((k-70)/11)
  if(u>0)for(let i=126;i<a.length;i++)stamp(ink,a[i],u,add(center,[76,125]))
 }
 mounts()
 return drops
}
