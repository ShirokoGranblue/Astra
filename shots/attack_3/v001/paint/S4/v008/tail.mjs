import {mix} from '../../S1/v007/ink.mjs'
export function tail({draw,grad,within},p){
 const root=mix(p.belt,p.cape_star,.55),m=p.tail_mid,b=p.tail_bend,t=p.tail_tip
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
 // Each staggered row follows the same material coordinate from frame to frame.
 for(let j=16;j>=0;j--){
  const d=dist*(.085+j*.039)
  const k=1-Math.max(0,d/dist-.4)*.86,w=dist*.036*k
  const h=1.38-Math.max(0,d/dist-.39)*.34
  draw('M'+pt(d-w,.74)+' Q'+pt(d-.15*w,h+.12)+' '+pt(d+w,h-.09)+' Q'+pt(d+.94*w,1.06)+' '+pt(d+.2*w,.74)+'Z','#cfc2e5','#9c8ebe',1.05)
  draw('M'+pt(d-.68*w,.8)+' Q'+pt(d,h-.03)+' '+pt(d+w,h-.09)+' Q'+pt(d+.1*w,h-.26)+' '+pt(d-.25*w,.8)+'Z','#f1e8fb')
  draw('M'+pt(d-w*.84,.86)+' Q'+pt(d-.12*w,h+.03)+' '+pt(d+.7*w,h-.09),null,'#faf5ffad',1.07)
  draw('M'+pt(d,.89)+' L'+pt(d+.69*w,h-.21)+' Q'+pt(d+.32*w,.92)+' '+pt(d+.35*w,.8)+'Z','#b2a1d1')
 }
 const body=draw(stripe(-1,1),grad(1100,897,1210,1230,'#eee5f5','#eee6fa','#e4dcf5'),'#9982bb',1.19)
 within(body,()=>{
  draw(stripe(.6,1),'#d2c6ea')
  draw(stripe(.88,1),'#bcafdb')
  draw(stripe(-1,-.73),'#dbcfec')
  const rings=[]
  for(let d=.06;d<.84;d+=.058-.038*d)rings.push(d)
  for(const u of rings.reverse()){
   const w=dist*(.058-.038*u)
   for(let row=-3;row<=3;row++){
    const d=u*dist+(row%2===0?0:w*.5)
    const xy=(i,k)=>pt(d+i*w,Math.sin((row+k)*.508))
    const a=xy(-.54,-.51),b=xy(.32,0),c=xy(-.54,.51)
    const path='M'+a+' Q'+xy(-.025,-.36)+' '+b+' Q'+xy(.07,.34)+' '+c
    draw(path+'Z',row>1?'#c1b0d331':'#fff9ff1a')
    draw(path,null,'#ae9bcbba',1.09)
    draw('M'+xy(-.31,-.42)+' Q'+xy(.06,-.30)+' '+xy(.26,0)+' L'+xy(-.36,-.26)+'Z','#fffaff78')
    draw('M'+xy(.24,.07)+' Q'+xy(.18,.35)+' '+xy(-.44,.47)+' Q'+xy(.11,.28)+' '+xy(.24,.07)+'Z','#beaed755')
    if(Math.abs(row)<3){
     draw('M'+xy(.20,.04)+' Q'+xy(-.27,.17)+' '+xy(-.51,.45)+' Q'+xy(.16,.37)+' '+xy(.28,.035)+'Z',row>0?'#a08ac642':'#c5b6d934')
     draw('M'+xy(-.38,-.39)+' Q'+xy(.023,-.34)+' '+xy(.148,-.10),null,'#fffcffad',.76)
    }
   }
  }
  draw(stripe(-.58,-.43),'#fffbff40')
  draw(stripe(.955,1),'#ede2ef90')
 })
}
