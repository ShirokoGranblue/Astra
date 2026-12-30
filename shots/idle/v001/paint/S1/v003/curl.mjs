// Displacements in the local head frame, prior to v002's small root pivot.
// Central arch follows the skull. The last turn is slightly delayed.
import {idle} from '../v002/timing.mjs'
const N=96, TAU=2*Math.PI
const lift=Array.from({length:N},(_,n)=>idle(n).follow.lift)
const sm=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
export function curl(p){
 const n=p.exposure%N,a=n*TAU/N
 const sample=d=>lift[(n-d+N)%N]
 const crown=sample(4)*.77+sample(6)*.23
 const wave=sample(7)*.7+sample(9)*.3
 const bend=1.82-6.35*crown+.62*Math.sin(a-.61)
 const drift=1.95-7.88*wave+.51*Math.sin(a-1.13)
 const flick=1.86-4.03*wave+2.71*(sample(4)-sample(11))
 const at=([x,y])=>{
   const end=sm((x+37)/34)
   const arc=sm((-y-130)/48)
   const lean=sm((-y-129)/17)*end
   const k=Math.max(lean,arc)
   const u=arc*(1-lean)+lean
   return [x+(1-lean)*arc*bend+lean*drift,
           y+k*((1-end)*(.47*bend)+end*flick)-.48*u*Math.sin(2*a-.60)]
 }
 const world=([x,y])=>{
   const b=.022*p.tuft,t=p.nod,x0=Math.cos(b)*x-Math.sin(b)*(y+131),y0=Math.sin(b)*x+Math.cos(b)*(y+131)-131
   return [p.head[0]+x0*Math.cos(t)-y0*Math.sin(t),p.head[1]+x0*Math.sin(t)+y0*Math.cos(t)]
 }
 const key=[3,-149]
 const metrics={base:world([-40,-128]),previous:world(key),tip:world(at(key)),bend,drift,flick}
 return {at,metrics}
}
