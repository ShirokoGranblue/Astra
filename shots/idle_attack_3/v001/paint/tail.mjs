// Scales and ridge inherited from S4 v010. New traveling curvature in arc length.
import {mix} from '../../../attack_3/v001/paint/S4/v010/../../S1/v007/ink.mjs'
export function tail({draw,grad,within},p){
 const root=[-15,0],m=[0,0],b=[0,0],t=[0,0]
 const section=[
  [[1061,885,46,root],[1145,923,47,mix(root,m,.53)],[1249,977,37,m],[1253,1078,27,m]],
  [[1253,1078,27,m],[1257,1148,25,mix(m,b,.47)],[1203,1194,13,b],[1147,1204,9,b]],
  [[1147,1204,9,b],[1085,1214,8,mix(b,t,.58)],[1061,1233,4,t],[1059,1253,2.85,t]],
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
 // Integrate the local tangent of the scaled tail at constant arc length.
 // Each segment inherits its parent's end, so the scale rows never slide.
 const origin=path.map(q=>[q.x,q.y]),s=p.tailPhase+2.63
 for(let i=1;i<path.length;i++){
  const a=origin[i-1], b=origin[i], u=path[i].d/dist
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const roll=Math.sin(s-u*2.51-.39), ripple=Math.sin(s*2-u*3.41+.83)
  const drift=(.171-.152*roll-.021*ripple)*(-Math.sin(u*3.03))+
       (.082*Math.sin(s-3.1*u+1.7)+.097*Math.sin(s*2-5.1*u))*u*u
  const angle=drift*(1-p.tailCatch), c=Math.cos(angle),h=Math.sin(angle)
  path[i].x=path[i-1].x+c*dx-h*dy
  path[i].y=path[i-1].y+h*dx+c*dy
 }
 const sample=i=>[path[i].x,path[i].y]
 const record={length:dist,root:sample(0),side:sample(72),bend:sample(144),tip:sample(path.length-1)}
 if(!draw)return record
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
 // Overlapping edge plates, with a separate shadow like the master ridge.
 for(let j=15;j>=0;j--){
  const u=.074+j*(.049-.00062*j)
  const d=dist*u
  const w=dist*(.036-.019*u)
  const h=1.32-.023*u-Math.max(0,u-.42)*.315
  draw('M'+pt(d-w,.78)+' Q'+pt(d-.215*w,h+.048)+' '+pt(d+.86*w,h-.071)+' Q'+pt(d+1.1*w,h-.117)+' '+pt(d+.27*w,.79)+'Z','#c1b6d2','#b7aaca89',1.16)
  draw('M'+pt(d-w*.96,.88)+' Q'+pt(d-.19*w,h+.055)+' '+pt(d+.8*w,h-.093)+' Q'+pt(d+.06*w,h-.209)+' '+pt(d-.6*w,.8)+'Z','#d9cfe7')
  draw('M'+pt(d-.79*w,.854)+' Q'+pt(d-.145*w,h+.041)+' '+pt(d+.69*w,h-.104),null,'#f3e9f571',1.75)
 }
 const body=draw(stripe(-1,1),grad(1100,897,1210,1230,'#ece3f0','#eee5f2','#e7ddef'),'#b6a8ce6c',1.05)
 within(body,()=>{
  draw(stripe(.65,1),'#ded5ea')
  draw(stripe(.926,1),'#d1c6e1')
  draw(stripe(-1,-.64),'#d1c6e1')
  draw(stripe(-1,-.84),'#c6bada5c')
  // Two continuous families of arcs. The circumferential spacing
  // contracts at the silhouette, and at the tail tip along the axis.
  const bands=[.029]
  while(bands.at(-1)<.86){
   const u=bands.at(-1)
   bands.push(u+.0354-.0255*u)
  }
  const xy=(j,k)=>pt(dist*bands[j],Math.sin(Math.max(-1.57,Math.min(1.57,k*.5236))))
  for(let j=0;j<bands.length-1;j++){
   const fade=1-Math.min(1,Math.max(0,(bands[j]-.54)/.279))
   const w=.49+.96*fade
   for(let k=-3+j%2;k<4;k+=2){
    for(const dir of [-1,1]){
     if(Math.abs(k+dir)>3)continue
     const a=xy(j,k),b=xy(j+1,k+dir)
     const mid=pt(dist*(.442*bands[j]+.558*bands[j+1]),Math.sin((k+.442*dir)*.5236))
     const mid2=pt(dist*(.649*bands[j]+.351*bands[j+1]),Math.sin((k+.51*dir)*.5236))
     const path='M'+a+' Q'+mid+' '+b
     draw(path+' Q'+mid2+' '+a+'Z',dir===-1?'#cabddd48':'#fff9fa74')
     draw(path,null,k+dir===-3?'#ad9dc449':k+dir===3?'#bcacd49d':'#b9a9d265',w)
     if(j%2===(dir>0?0:1))draw('M'+a+' Q'+mid2+' '+b,null,'#f9eff976',w*.67)
    }
   }
  }
  draw(stripe(-.54,-.36),'#fff2f622')
  draw(stripe(.951,1),'#ede2ef73')
 })
 return record
}
