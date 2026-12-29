// Source positions are sampled on the original 24 Hz clock. All outputs are in 2048 units.
import {readFileSync} from 'node:fs'
import {smooth,mix} from '../../S1/v007/ink.mjs'
const source=JSON.parse(readFileSync(new URL('./source.json',import.meta.url)))
export const rad=d=>d*Math.PI/180
export function curve(n,keys) {
 let i=0
 while(i<keys.length-2&&n>keys[i+1][0])i++
 const b=keys[i],c=keys[i+1],a=keys[i-1]||b,d=keys[i+2]||c
 const l=c[0]-b[0],t=Math.min(1,Math.max(0,(n-b[0])/l))
 return b.slice(1).map((v,j)=>{
  const k=j+1, m=(c[k]-v)/l
  const tangent=(x)=>x*m>0?2*x*m/(x+m):0
  return v+(c[k]-v)*smooth(t)+l*t*(1-t)*((1-t)*tangent((v-a[k])/(b[0]-a[0]))-t*tangent((d[k]-c[k])/(d[0]-c[0])))
 })
}
function marker(n,name){
 return [0,1].map(i=>[-2,-1,0,1,2].reduce((total,j)=>total+source[Math.min(71,Math.max(0,n+j))][name][i]*(3-Math.abs(j)),0)/9)
}
const torso=[
 [0,-1,-.5,-.7,-1.5],[4,1,1,-2,1],[8,4,3,-8,4],[12,10,7,-8,8],[16,20,10,11,11],[20,31,13,32,16],
 [24,41,16,50,20],[28,52,20,60,23],[32,58,23,68,26],[36,62,25,76,29],[40,63,26,81,31],
 [44,63.6,27,83,32],[48,63.4,29,83,33],[52,62.5,30,82,35],[56,61.7,31,81,36],[61,60.5,31.8,80,36.8],[66,60,32,79,37],[71,60,32.1,79,37.3]]
// t, guard x/y, clockwise angle from screen left. Lower the arc during top clipping.
// Fingers stay on the same side of the hilt even as the palm rolls behind it.
const blade=[
 [0,580.1,502.65,29.73],[4,578,495,31.05],[8,568,469,35.75],[11,564,440,36.9],[13,569,413,34.9],
 [16,591,378,24],[19,631,357,13],[21,674,344,9.5],[23,734,330,9.45],[25,801,321,13.25],
 [27,869,318,19.6],[29,936,331,26.5],[31,995,378,34.8],[33,1045,446,44.45],
 [36,1095,535,58.4],[38,1117,577,68],[40,1130,602,78.1],[42,1139,618,87.2],
 [44,1144,626,96.3],[46,1148,628,104.5],[48,1154,630,112.55],[50,1163,636,120],
 [53,1176,648,129.6],[56,1185,662,137.1],[60,1189,676,143.8],[64,1186,682,147.35],
 [68,1182.6,684.5,148.26],[71,1181.46,685.4,148.49]]
// Physical anchors of the near arm and shoulder cape. The elbow is partially
// foreshortened where the forearm passes in front of the breastplate.
const joints=[
 [0,708.5,668,787,557],[5,702,660,786,555],[9,686,637,785,551],[12,681,610,786,542],
 [16,701,566,795,524],[20,763,537,813,515],[24,833,516,839,512],[27,893,508,862,516],
 [29,931,516,876,522],[31,954,542,887,529],[33,965,573,894,535],[36,977,610,899,541],
 [39,988,636,905,545],[42,993,653,907,550],[46,990,661,906,554],[49,985,659,904,555],
 [54,983,654,899,559],[60,991,649,894,563],[66,997,648,890,565],[71,999,648,889,566]]
// angles of the loose pendant measured relative to down, independent of blade roll
const arc=[[0,-.3],[6,-3],[10,-13],[15,19],[20,39],[24,48],[27,23],[31,-17],[36,-32],[39,-15],[43,17],[48,32],[52,14],[57,-15],[60,-19],[65,-8],[68,-6],[71,-10]]
export function pose(n){
 const [hx,hy,cx,cy]=curve(n,torso)
 const [gx,gy,angle]=curve(n,blade)
 const [ex,ey,sx,sy]=curve(n,joints)
 const a=rad(angle),c=Math.cos(a),s=Math.sin(a)
 const world=(u,v)=>[gx+c*u-s*v,gy+s*u+c*v]
 const roll=curve(n,[[0,0],[9,.025],[13,.09],[18,.29],[23,.43],[26,.57],[31,.75],[37,.87],[45,.945],[58,1],[71,1]])[0]
 const reach=smooth((n-17)/18)
 const grip=48+24*reach+5*smooth((n-45)/26)
 const [fx,fy]=world(grip,0)
 const fore=Math.atan2(ey-fy,ex-fx)
 const turn=(fore-a+Math.PI*2)%(Math.PI*2)
 const len=Math.hypot(ey-fy,ex-fx)
 const [wx,wy]=[fx+Math.cos(fore)*Math.min(52,len*.42),fy+Math.sin(fore)*Math.min(52,len*.42)]
 const drop=rad(curve(n,arc)[0])
 const [mx,my]=world(152-11*reach,0)
 const [ax,ay]=[mx+13*Math.sin(a)*.15,my+12]
 const tip=world(-548,0),crystal=[ax-Math.sin(drop)*57,ay+Math.cos(drop)*57]
 const belt=marker(n,'belt')
 const f=1-smooth(n/6)
 return {n,head:[hx,hy],chest:[cx,cy],belt:[belt[0]-.8*f,belt[1]-1.4*f],sx,sy,ex,ey,wx,wy,fx,fy,fore,turn,len,grip,roll,reach,gx,gy,a,angle,world,tip,mx,my,ax,ay,drop,crystal}
}
