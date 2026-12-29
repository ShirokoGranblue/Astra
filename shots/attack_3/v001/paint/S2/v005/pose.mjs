// Shoulder, elbow and thorax are timed separately. The v004 grip anchors
// the blade, not the upper arm. Master coordinates, original movie clock.
import {pose as prior} from '../v004/pose.mjs'
import {curve} from '../v002/pose.mjs'
export {curve}
const phases=[
 // near shoulder, inclination of upper sleeve, turn of chest, turn of pelvis
 [0,787,557,0,0,0],[5,783,555,.03,-.04,-.01],
 [10,777,547,.24,-.19,-.07],[13,781,535,.45,-.15,-.09],
 [16,794,522,.70,-.06,-.08],[19,811,514,.91,.09,.01],
 [22,820,513,1,.28,.11],[24,831,513,.96,.42,.20],
 [26,847,515,.8,.55,.31],[29,874,521,.44,.70,.47],
 [32,895,529,.19,.84,.63],[36,919,535,.06,.98,.76],
 [40,927,543,0,1,.91],[44,925,551,0,.95,1],
 [49,918,556,0,.85,.96],[55,906,558,0,.68,.82],
 [62,896,561,0,.56,.68],[67,892,565,0,.50,.61],[71,891,566,0,.49,.6]]
const elbows=[
 [0,0,0],[10,0,0],[16,2,-7],[19,8,-9],[20,14,-8],
 [21,22,-3],[23,45,9],[25,54,14],[27,54,24],[29,44,23],
 [31,33,13],[34,27,-12],[37,18,-21],[41,14,-13],[46,10,0],[54,3,1],[64,0,0],[71,0,0]]
export function pose(n){
 const p=prior(n)
 const [sx,sy,lift,yaw,hip]=curve(n,phases)
 const [dx,dy]=curve(n,elbows)
 const ex=p.ex+dx,ey=p.ey+dy,fore=Math.atan2(ey-p.fy,ex-p.fx)
 const len=Math.hypot(ey-p.fy,ex-p.fx)
 const turn=(fore-p.a+2*Math.PI)%(2*Math.PI)
 const wx=p.fx+Math.cos(fore)*Math.min(52,len*.42),wy=p.fy+Math.sin(fore)*Math.min(52,len*.42)
 return {...p,sx,sy,lift,yaw,hip,ex,ey,fore,len,turn,wx,wy}
}
