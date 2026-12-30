import {add,mix} from '../../../../attack_3/v001/paint/S1/v007/ink.mjs'

// Trace the vector knots of the two approved costumes on their own clocks.
// This is done before any ink is deposited. The ink surface is never read.
export function trace(ink,fn,fabric){
 const {g}=ink,paths=[]
 const project=fabric?.metal(()=>({star:(x,y)=>[x,y]})).star
 function at(x,y,follow=true){
  const m=g.getTransform()
  if(follow&&project&&Math.abs(m.e-600)<.01&&Math.abs(m.f-1200)<.01)[x,y]=project(x,y)
  return [(m.a*x+m.c*y+m.e)/2,(m.b*x+m.d*y+m.f)/2]
 }
 const draw=(d,fill,line,w=1)=>{
  const segments=[]
  let cursor=[0,0],origin
  for(const [,op,nums] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)){
   const cmd=op.toUpperCase()
   if(cmd==='Z'){cursor=origin;segments.push(['Z']);continue}
   let vals=(nums.match(/-?[\d.]+/g)||[]).map(Number)
   if(cmd==='H')vals=[vals[0],op===cmd?cursor[1]:0]
   if(cmd==='V')vals=[op===cmd?cursor[0]:0,vals[0]]
   const part=[cmd==='H'||cmd==='V'?'L':cmd]
   for(let i=0;i<vals.length;i+=2){
    const pt=vals.slice(i,i+2)
    cursor=op===cmd?pt:add(cursor,pt)
    part.push(at(...cursor))
    if(cmd==='M')origin=cursor
   }
   segments.push(part)
  }
  const path={d:segments,fill,line,w}
  paths.push(path)
  return path
 }
 const pen=fn=>(d,...args)=>draw(d.replace(/(-?[.0-9]+)[ ,]+(-?[.0-9]+)/g,(_,x,y)=>add([+x,+y],fn(+x,+y)).join(' ')),...args)
 const mark=(x,y,w,h,turn=0)=>{
  const m=g.getTransform()
  paths.push({point:at(x,y),w,h,turn:turn+Math.atan2(m.b,m.a)})
 }
 const grad=(x,y,u,v,...stops)=>({a:at(x,y,false),b:at(u,v,false),stops})
 g.save()
 if(fabric)g.translate(300,600)
 fn({g,draw,pen,grad,star:mark,gem:mark,within:(_,fn)=>fn()})
 g.restore()
 return paths
}
const lerp=(x,y,t)=>x+(y-x)*t
function color(a,b,t){
 if(a===b||t===0)return a
 if(t===1)return b
 const rgba=c=>(c.length===7?c+'ff':c).slice(1).match(/../g).map(v=>parseInt(v,16))
 const s=rgba(a),e=rgba(b)
 return '#'+s.map((x,j)=>Math.round(lerp(x,e[j],t)).toString(16).padStart(2,'0')).join('')
}
function palette(ink,a,b,t){
 if(!a||!b)return a||b
 if(!a.stops&&!b.stops)return color(a,b,t)
 if(!a.stops)a={...b,stops:b.stops.map(()=>a)}
 if(!b.stops)b={...a,stops:a.stops.map(()=>b)}
 const n=Math.max(a.stops.length,b.stops.length)
 const stops=(s,i)=>{
  const v=i*(s.stops.length-1)/(n-1),j=Math.floor(v)
  return color(s.stops[j],s.stops[Math.min(j+1,s.stops.length-1)],v-j)
 }
 return ink.grad(...mix(a.a,b.a,t),...mix(a.b,b.b,t),...Array.from({length:n},(_,i)=>color(stops(a,i),stops(b,i),t)))
}
const raw=d=>d.map(([op,...pts])=>op+pts.join(' ')).join(' ')
export function stamp(ink,p,size=1,xy=null,dx=[0,0]){
 if(size<=0)return
 if(p.point)return ink.star(...add(p.point,dx),p.w*size,p.h*size,p.turn)
 let d=p.d
 if(size!==1&&p.fill&&!xy){
  const pts=d.flatMap(a=>a.slice(1))
  xy=[0,1].map(i=>pts.reduce((v,a)=>v+a[i],0)/pts.length)
 }
 if(xy||dx[0]||dx[1])d=d.map(([op,...pts])=>[op,...pts.map(q=>add(xy?mix(xy,q,size):q,dx))])
 return ink.draw(raw(d),palette(ink,p.fill,p.fill,0),p.line,p.w*size)
}
// Match each edge by the corner it turns around. Split cubics as necessary
// to keep the number and direction of handles equal on a particular seam.
function arc(p,i,j){
 let origin
 const all=p.d.map(([op,...pts])=>{
  if(op==='M')origin=pts[0]
  return op==='Z'?['L',origin]:[op,...pts]
 })
 const out=[]
 for(let k=Math.min(i,j)+1;k<=Math.max(i,j);k++){
  const a=all[k-1].at(-1),b=all[k].at(-1),[op,c,d]=all[k]
  out.push(op==='C'?[a,c,d,b]:op==='Q'?[a,mix(a,c,2/3),mix(b,c,2/3),b]:[a,mix(a,b,1/3),mix(a,b,2/3),b])
 }
 if(i===j)return [Array(4).fill(all[i].at(-1))]
 return j<i?out.reverse().map(q=>q.reverse()):out
}
function split(long){
 const len=c=>c.slice(1).reduce((r,[x,y],j)=>r+Math.hypot(x-c[j][0],y-c[j][1]),0)
 const i=long.map(len).indexOf(Math.max(...long.map(len)))
 const [a,b,c,d]=long[i],mid=(a,b)=>mix(a,b,.5)
 const l=mid(a,b),m=mid(b,c),r=mid(c,d),u=mid(l,m),v=mid(m,r),f=mid(u,v)
 long.splice(i,1,[a,l,u,f],[f,v,r,d])
}
export function sew(ink,a,b,t,edges,close=true){
 let d=''
 for(const [l,r,i,j] of edges){
  const x=arc(a,l,r),y=arc(b,i,j)
  while(x.length<y.length)split(x)
  while(y.length<x.length)split(y)
  if(!d)d='M'+mix(x[0][0],y[0][0],t)
  for(const [k,c] of x.entries())d+=' C'+c.slice(1).map((p,u)=>mix(p,y[k][u+1],t)).join(' ')
 }
 const w=lerp(a.line?a.w:0,b.line?b.w:0,t)
 return ink.draw(d+(close?'Z':''),palette(ink,a.fill,b.fill,t),w>0?palette(ink,a.line,b.line,t):null,w)
}
export function mark(ink,a,b,t,type='star'){
 ink[type](...mix(a.point,b.point,t),lerp(a.w,b.w,t),lerp(a.h,b.h,t),lerp(a.turn,b.turn,t))
}
export function seam(map){
 return map.slice(1).map(([r,j],k)=>[map[k][0],r,map[k][1],j])
}
