import {scale} from '../../../S1/v007/ink.mjs'
import tracks from '../../../S1/v008/motion/tracks.json' with {type:'json'}
export const first=Object.fromEntries(Object.entries(tracks['0071']).map(([k,v])=>[k,scale(v,64/45)]))

// Time-weighted cubic inbetweens. Stop the tangent at a reversal to avoid
// an extra beat of overshoot between two measured extrema.
export function sample(rows,n){
 const past=rows.findLastIndex(row=>row[0]<=n)
 const i=Math.max(0,Math.min(past,rows.length-2)),a=rows[i],b=rows[i+1]
 const dt=b[0]-a[0],t=Math.max(0,Math.min((n-a[0])/dt,1))
 const tangent=(j,k)=>{
  const p=rows[j-1],q=rows[j],r=rows[j+1]
  if(!p||!r)return 0
  const u=(q[k]-p[k])/(q[0]-p[0]),v=(r[k]-q[k])/(r[0]-q[0])
  return u*v<=0?0:2*u*v/(u+v)
 }
 return a.slice(1).map((x,k)=>x+(b[k+1]-x)*t*t*(3-2*t)+dt*t*(1-t)*((1-t)*tangent(i,k+1)-t*tangent(i+1,k+1)))
}
