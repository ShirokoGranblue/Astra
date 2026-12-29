// Re-ink the S2 tail with independently timed base, bend and taper.
// Retain the original station count, so the scales follow the contour.
import {mix,smooth} from '../../S1/v007/ink.mjs'
import {readFileSync} from 'node:fs'
import {curve} from './pose.mjs'
const scan=JSON.parse(readFileSync(new URL('./tail.json',import.meta.url)))
export function dragon({draw,grad,within},p){
 const {n,turn}=p
 const [x,y,u,v,bend]=scan[n]
 // Perspective pulls the taper towards the lens at frame 12.
 // Past 22 the tip touches the edge of the measurement window, so
 // constrain the occluded samples to its path along the rear boot.
 const d=64/45
 const base=smooth(Math.min(1,n/19)),final=smooth((n-52)/19)
 const dx=(x-scan[0][0])*d, dy=(y-scan[0][1])*d
 const m=mix([22+dx+base*5,1+dy*.65],[-10,20],final)
 const tip=curve(n,[[0,12,-8],[4,15,-9],[7,30,-10],[9,74,-6],[12,114,-16],[14,93,-10],[17,36,5],[19,-3,-3],[22,-45,-21],[25,-69,-30],[28,-73,-37],[33,-57,-42],[37,-42,-44],[42,-46,-43],[50,-62,-31],[56,-62,-25],[65,-56,-22],[71,-53,-19]])
 const taper=mix([tip[0]*.67+(.345*(u-scan[0][2])*d+4),tip[1]*.77+(v-scan[0][3])*d*.22-1.8],tip,smooth((n-18)/5))
 const open=smooth((n-16)/7)
 const t=[taper[0]+open*(18+12*smooth((-taper[0]-35)/26))-8*final,taper[1]+open*19]
 const bx=curve(n,[[0,25],[5,29],[9,48],[12,62],[15,45],[18,6],[23,-17],[29,-35],[40,-25],[50,-21],[71,-18]])
 const b=mix([bx,-4+.64*(bend-853)*d],[-18,9],final)
 // The base is attached at the far hip, kept behind both skirt and legs.
 if(n>6&&n<18){
  const f=4*smooth((n-6)/12)*(1-smooth((n-6)/12))
  b[0]+=21*f; b[1]+=10*f
 }
 const root=mix([11.85,-41.61],[p.belt[0]-1068,p.belt[1]-731],turn)
 const wave=Math.min(1,Math.max(0,(t[0]-24)/86))
 const ctrl=mix(b,t,.58)
 const section=[
  [[1061,885,46,root],[1145,923,47,mix(root,m,.53)],[1249,977,37,m],[1253,1078,27,m]],
  [[1253,1078,27,m],[1257,1148,25,mix(m,b,.47)],[1203,1194,13,b],[1147,1204,9,b]],
  [[1147,1204,9,b],[1085+24*wave,1214,8,ctrl],[1061+2*wave,1233,4,t],[1059,1253,2.85,t]],
  [[1059,1253,2.85,t],[1058,1260,2.2,t],[1060,1269,1,t],[1069,1262,.1,t]]
 ]
 // Share tangents at the joins, even when the tip trails the bend.
 for(let j=1;j<section.length;j++){
  const a=section[j-1][2],b=section[j][0],c=section[j][1]
  const delta=(r,k)=>r[k]+(k<2?r[3][k]:0)
  const span=(l,r)=>Math.hypot(...[0,1].map(k=>delta(l,k)-delta(r,k)))
  const u=span(a,b),v=span(c,b)
  for(let k=0;k<3;k++){
   const rate=(delta(c,k)-delta(a,k))/(u+v)
   a[k]+=delta(b,k)-u*rate-delta(a,k)
   c[k]+=delta(b,k)+v*rate-delta(c,k)
  }
 }
 let path=[],dist=0
 for(const cp of section)for(let j=path.length?1:0;j<=72;j++){
  const v=j/72,u=1-v,coef=[u**3,3*u*u*v,3*u*v*v,v**3]
  let x=0,y=0,w=0
  cp.forEach(([a,b,c,o],i)=>{x+=coef[i]*(a+o[0]);y+=coef[i]*(b+o[1]);w+=coef[i]*c})
  if(path.length)dist+=Math.hypot(x-path.at(-1).x,y-path.at(-1).y)
  path.push({x,y,w,d:dist})
 }
 for(let i=0;i<path.length;i++){
  const a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)]
  const length=Math.hypot(b.x-a.x,b.y-a.y)
  path[i].nx=(b.y-a.y)/length;path[i].ny=(a.x-b.x)/length
 }
 function xy(q,r){return [q.x+r*q.nx*q.w,q.y+r*q.ny*q.w]}
 function pt(d,r){
  let i=path.findIndex(q=>q.d>=d)
  if(i<0)return xy(path.at(-1),r)
  if(i===0)return xy(path[0],r)
  const a=path[i-1],b=path[i]
  return mix(xy(a,r),xy(b,r),(d-a.d)/(b.d-a.d))
 }
 function stripe(a,b){
  return 'M'+path.map(q=>xy(q,a)).join(' L')+' L'+path.slice().reverse().map(q=>xy(q,b)).join(' L')+' Z'
 }
 // Keep the same dorsal and flank rows as the S1 end pose. Subtle
 // perspective changes should not create or remove a scale.
 const pitch=dist/595.58825518858
 for(let d=54*pitch;d<dist*.67;d+=23*pitch){
  let h=1.52-Math.max(0,d/dist-.39)*.76
  draw('M'+pt(d-19,.78)+' Q'+pt(d+1,h)+' '+pt(d+21,h-.22)+' Q'+pt(d+26,.97)+' '+pt(d+10,.75)+' Z','#d5c8e3','#ac9fbe',.90)
 }
 const body=draw(stripe(-1,1),grad(1100,897,1210,1230,'#ede4f2','#ece4f5','#e5def2'),'#afa0c4',1.1)
 within(body,()=>{
  draw(stripe(.52,1),'#d7cce6')
  draw(stripe(.84,1),'#c8bcdc')
  draw(stripe(-1,-.80),'#dcd1ea')
  for(let d=26*pitch;d<dist*.77;d+=pitch*Math.max(14,30-16*(d/dist))){
   for(const flip of [-1,1]){
    const width=Math.min(54,1.36*(path.find(q=>q.d>=d)?.w||2))
    let curve=''
    for(let i=0;i<=24;i++){
     const t=i/24
     curve+=(i?' L':'M')+pt(d+(t-.5)*width,Math.sin(Math.PI*(t-.5))*flip)
    }
    draw(curve,null,'#c9bbd9',1.1)
   }
  }
  draw(stripe(-.60,-.46),'#fffbff4f')
  draw(stripe(.955,1),'#ede2ef90')
 })

 return {tip:[1069+t[0],1262+t[1]],bend:[1147+b[0],1204+b[1]],mid:[1253+m[0],1078+m[1]],root:[1061+root[0],885+root[1]]}
}
