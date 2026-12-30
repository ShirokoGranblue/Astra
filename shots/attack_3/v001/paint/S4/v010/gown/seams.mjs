// Pattern coordinates are local to the lower-body window in the master.
import {mix,smooth,clamp} from '../../../S1/v007/ink.mjs'
export const gold='#f6cca7', line='#aa9ab755', white='#f0e6ee', indigo='#5e5391', shadow='#c1b5d2'
export const linear=(a,b,t)=>a+(b-a)*t
export function arc(n,times,vals) {
 let i=0
 while(i+2<times.length && times[i+1]<n)i++
 const a=times[i],b=times[i+1],v=clamp((n-a)/(b-a)),prev=Math.max(0,i-1),next=Math.min(times.length-1,i+2)
 const d=idx=>vals[idx]
 const x=i? (d(i+1)-d(prev))*(b-a)/(b-times[prev]) :0
 const y=next===i+1?0:(d(next)-d(i))*(b-a)/(times[next]-a)
 return linear(d(i),d(i+1),smooth(v))+v*(1-v)*((1-v)*x-v*y)
}
export function dynamics({n,frame=n,belt,turn}) {
 // Use actual exposure time during the release, avoiding the final acceleration
 // of the arm's pose phase. All pleats and trim share the same clock.
 const phase=n
 n=linear(n,frame,smooth((frame-32)/24))
 const trail=1-smooth((n-48)/19)
 const body=[belt[0]-300,belt[1]-600]
 const t=turn
 const [a,b]=mix([660,168],[610,66],t), dx=body[0]-a,dy=body[1]-b
 // Purple hem x measured in s04_t01. Damp the exaggerated source step;
 // upper, outer and folded edges respond on different beats.
 const phases=[0,4,8,13,18,22,26,31,35,39,45,49,54,60,65,71]
 const edge=[476,472,480,503,554,594,618,635,640,634,617,607,592,584,584,585]
 const sweep=lag=>(arc(n-trail*lag,phases,edge)-476)/109
 const wave=k=>arc(n-trail*k,[0,6,13,19,25,32,39,47,55,59,66,71],[0,-20,-28,-18,1,11,18,7,-4,-4.6,-1.3,0])
 const hems=lag=>arc(n-trail*lag,[0,5,14,21,29,35,44,52,61,66,71],[0,-.11,-.16,.05,.40,.69,.79,.94,.997,1.001,1])
 const flap=lag=>.31*sweep(lag)+.69*hems(lag)
 const drop=lag=>arc(n-trail*lag,[0,6,12,17,23,28,35,43,52,60,68,71],[0,-.19,-.07,.11,.33,.63,.94,1.04,1.015,.988,.999,1])
 const lift=arc(n,[0,5,13,19,25,35,43,48,55,65,71],[0,.062,.24,.53,.75,.87,.95,1.01,1,.998,1])
 const knee=arc(n,[0,8,16,21,28,36,43,49,59,69,71],[0,-.07,-.12,.03,.38,.57,.80,.95,1.007,1,1])
 const pivot=arc(n,[0,7,15,23,33,40,49,54,59,66,71],[0,.10,.36,.58,.72,.86,.995,1.016,1.008,1.001,1])
 // Time-dependent fold edges are interpolated in drawing space only.
 function at(kind,x,y,X,Y) {
  if(kind==='leg') {
   const z=1-smooth((y-187)/160)
   const q=smooth((y-285)/155)
   const roll=smooth((y-466)/145)
   const h=linear(t,linear(knee,pivot,roll),q)
   return [linear(x,X,h)+z*dx,linear(y,Y,linear(t,lift,1-z))+z*dy]
  }
  const free=smooth((y-180)/270)
  const z=1-smooth((y-181)/280)
  const lag=kind==='front'?0:kind==='deep'?2:kind==='pleat'?3:kind==='far'?-1:0
  let xx=linear(x,X,linear(t,kind==='far'?pivot:flap(lag),free))+dx*z
  let yy=linear(y,Y,linear(t,drop(lag),free))+dy*z
  if (kind==='far') {
   xx+=free*arc(n,[0,7,16,24,31,42,53,60,65,71],[0,10,-5,-18,6,16,11,0,-.55,0])
   yy+=free*wave(lag)*.41
  } else {
   const flex=smooth((575-x)/390)
   xx+=free*flex*wave(lag)*.58
   yy+=free*(1-flex)*.32*wave(lag)+free*flex*.23*wave(lag+2)
   yy+=free*smooth((y-448)/99)*wave(lag+1)*.46
  }
  return [xx,yy]
 }
 return {at,n,phase,body,t,dx,dy,knee,lift,pivot}
}
export function pattern(ink,s,kind) {
 const pt=(x,y,X,Y)=>s.at(kind,x,y,X,Y)
 function line(a,b,...args) {
  const vals=b.match(/-?[.0-9]+/g).map(Number)
  let i=0
  const d=a.replace(/(-?[.0-9]+)[ ,]+(-?[.0-9]+)/g,(_,x,y)=>pt(+x,+y,vals[i++],vals[i++]).join(' '))
  if(i!==vals.length||d.includes('NaN'))throw Error('Pattern mismatch '+a+' / '+b)
  return ink.draw(d,...args)
 }
 return [line,pt]
}
