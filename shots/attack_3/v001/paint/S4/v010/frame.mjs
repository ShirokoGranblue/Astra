import {curve} from './pose.mjs'
// Master-space sockets. One monotone turn controls inclination, the projected
// length of the torso, and the turn of both armour shells and belt.
export function frameOf(p){
 const t=p.turn
 const end=-Math.atan2(19,139)
 const a=curve(t,[[0,Math.atan2(65,136)],[.08,.389],[.24,.31],[.52,.258],[.68,.184],[.83,.045],[.925,-.061],[1,end]])
 const L=curve(t,[[0,Math.hypot(65,136)],[.20,153],[.48,152],[.74,147],[1,Math.hypot(19,139)]])
 const C=p.collar
 const c=Math.cos(a),s=Math.sin(a)
 const at=(x,y)=>[C[0]+x*c-y*s,C[1]+x*s+y*c]
 const project=([x,y])=>[(x-C[0])*c+(y-C[1])*s,(y-C[1])*c-(x-C[0])*s]
 const B=at(0,L)
 const tilt=a-end
 return {a,L,C,B,at,project,tilt,t}
}
