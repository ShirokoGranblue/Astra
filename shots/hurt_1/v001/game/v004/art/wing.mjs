import {drawWing} from '../../../paint/full/v003/rear/wing.mjs'
import {wings} from '../../../../../attack_3/v001/paint/S1/v007/rear.mjs'
import {rigFor} from '../../../../../idle_attack_3/v002/paint/rig.mjs'
import {mix,smooth} from '../../../../../attack_3/v001/paint/S1/v007/ink.mjs'

const home=rigFor('idle',1,1).rig
const grad=(...a)=>a
const within=(_,fn)=>fn()
const pair=/(-?[.0-9]+)[ ,]+(-?[.0-9]+)/g
function idle(side){
 const marks=[]
 let left=true
 wings({grad,within,pen:flow=>{
   const use=left===(side==='L')
   left=false
   return (d,...style)=>{
     if(use)marks.push([d.replace(pair,(_,a,b)=>{
       const x=Number(a),y=Number(b),[u,v]=flow(x,y)
       return (x+u).toFixed(3)+' '+(y+v).toFixed(3)
     }),...style])
   }
 }},home)
 return marks
}
function live(n,side,rig){
 const marks=[]
 const points=drawWing({grad,within,draw:(...args)=>marks.push(args)},n,side,rig)
 return {marks,points}
}

// Use a common cubic representation for each pair of corresponding ribs.
// Split at the extra join in the idle outer arc or inner scallop.
function cubic(d){
 const segments=[]
 let a
 for(const [,op,list] of d.matchAll(/([MCLQ])([^MCLQZ]+)/g)){
  const p=Array.from(list.matchAll(pair),([,x,y])=>[+x,+y]),b=p.at(-1)
  if(op==='Q')segments.push([a,mix(a,p[0],2/3),mix(b,p[0],2/3),b])
  if(op==='C')segments.push([a,...p])
  if(op==='L')segments.push(line(a,b))
  a=b
 }
 return segments
}
const line=(a,b)=>[a,mix(a,b,1/3),mix(a,b,2/3),b]
const rev=s=>s.slice().reverse()
function split([a,b,c,d],t){
 const x=mix(a,b,t),y=mix(b,c,t),z=mix(c,d,t)
 const p=mix(x,y,t),q=mix(y,z,t),r=mix(p,q,t)
 return [[a,x,p,r],[r,q,z,d]]
}
const trace=c=>'M'+c[0][0]+c.map(s=>' C'+s.slice(1).join(' ')).join(' ')
function paths(a,b,t){
 return trace(a.map((s,i)=>s.map((p,j)=>mix(p,b[i][j],t))))
}
const resting={L:idle('L'),R:idle('R')}
const reference=side=>cubic(live(55,side,home).marks[0][0])
const rest={L:reference('L'),R:reference('R')}

export function wing(ink,n,side,rig){
 const t=n<23?smooth((n-6)/6):smooth((55-n)/17)
 if(t>=1)return drawWing(ink,n,side,rig)
 const l=side==='L',base=resting[side],ref=rest[side]
 const {marks,points}=live(n,side,rig)
 const {draw,within,grad,g}=ink
 const current=cubic(marks[0][0])
 // Distal point, hinge, buried socket, both scallops. Keep all tracked
 // offsets live during the return, including the overshoot at 46.
 const field=[0,1,2,4,5].map(i=>{
   const [x,y]=ref[i][0],[u,v]=current[i][0]
   return [x,y,u-x,v-y]
 })
 const carry=d=>d.replace(pair,(_,a,b)=>{
   const x=+a,y=+b
   let u=0,v=0,k=0
   for(const [px,py,dx,dy] of field){
     const f=1/(.25+(px-x)**2+(py-y)**2)
     u+=f*dx;v+=f*dy;k+=f
   }
   return (x+u/k)+' '+(y+v/k)
 })
 const [d,colors,lineColor,width]=base[0]
 const origin=cubic(carry(d))
 const [outer,hinge,root,inner,second,first]=current.map(rev)
 const main=l?[...split(outer,.78),first,second,inner,root,hinge]:[outer,...split(first,.42),second,inner,root,hinge]
 if(l)origin.push(line(origin.at(-1)[3],origin[0][0]))
 else origin.splice(4,1,...split(origin[4],.67))
 const shade=colors.map((v,i)=>i<4?v+(marks[0][1][i]-v)*t:v)
 const body=draw(t===0?d:paths(origin,main,t)+' Z',grad(...shade),lineColor,width+(1.1-width)*t)
 within(body,()=>{
  // Only the small translucent washes change density. The contour, spars
  // and edge highlight each remain a single continuous brush stroke.
  const [wash,color]=base[1]
  g.save()
  g.globalAlpha=1-t
  draw(t===0?wash:carry(wash),color)
  g.globalAlpha=t
  if(t>0)for(const j of [1,2])draw(...marks[j])
  g.restore()
  for(const [i,j] of [[2,5],[3,3],[4,4],[5,6]]){
    const [path,...style]=base[i]
    if(t===0){draw(path,...style);continue}
    const a=cubic(carry(path)),b=cubic(marks[j][0])
    if(!l&&i===4)b.push(b.shift())
    draw(paths(a,b,t)+(i===5?'':' Z'),...style)
  }
  if(t>0){
    g.save()
    g.globalAlpha=t
    for(const j of [7,8,9])draw(...marks[j])
    g.restore()
  }
 })
 return points
}
