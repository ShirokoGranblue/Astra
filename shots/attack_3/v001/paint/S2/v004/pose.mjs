// The closed grip stays at the tracked position. Rotate the sword about it in
// three dimensions. Unit vector X,Y gives the projection, Z points out of plane.
import {pose as original,curve,rad} from '../v002/pose.mjs'
import {smooth} from '../../S1/v007/ink.mjs'
const at=n=>[n,...original(n).tip]
const sweep=[
 at(21),at(22),at(23),[24,232,222],[25,277,195],[26,331,166],
 [27,394,135],[28,466,108],[29,545,85],[30,628,70],[31,714,65],
 [32,802,71],[33,891,83],[34,982,101],[35,1077,125],
 [36,1175,155],[37,1271,190],[38,1363,226],[39,1447,262],
 [40,1519,295],[41,1578,323],[42,1621,345],[43,1648,360],
 [44,1656,367],[45,1656,370]
]
const recover=[
 [43,147.18,13.5],[44,147.5,8],[45,148,5],[47,148.85,2],
 [50,149.18,0],[54,148.25,0],[58,148.06,0],[63,148.36,0],
 [68,148.47,0],[71,148.49,0]
]
// Only the pendant swings free. It trails the moving pommel, then settles.
const swing=[[21,43],[24,48],[27,23],[31,-17],[34,-26],[37,-17],
 [41,13],[44,31],[47,27],[51,1],[55,-17],[59,-20],[63,-12],[66,-7],[68,-6],[71,-10]]
export function pose(n){
 const p=original(n)
 if(n<=23||n===71)return {...p,plane:1,depth:0}
 const {fx,fy}=p
 let a,plane
 if(n<=44){
  const [x,y]=curve(n,sweep),u=fx-x,v=fy-y
  a=Math.atan2(v,u)
  plane=Math.hypot(u,v)/(548+p.grip)
  if(plane>1)throw Error('Blade exceeds physical length at '+n)
 }else{
  const [az,depth]=curve(n,recover)
  a=rad(az);plane=Math.cos(rad(depth))
 }
 const c=Math.cos(a),s=Math.sin(a)
 const grip=p.grip*plane,gx=fx-grip*c,gy=fy-grip*s
 const world=(u,v)=>[gx+c*plane*u-s*v,gy+s*plane*u+c*v]
 const tip=world(-548,0)
 const [mx,my]=world(152-11*p.reach,0)
 const turn=(p.fore-a+Math.PI*2)%(Math.PI*2)
 const drop=rad(curve(n,swing)[0])
 const ax=mx+13*s*.15,ay=my+12,crystal=[ax-Math.sin(drop)*57,ay+Math.cos(drop)*57]
 const roll=p.roll+(1-p.roll)*.52*smooth((n-25)/12)*(1-smooth((n-43)/12))
 return {...p,gx,gy,a,plane,depth:Math.sqrt(1-plane*plane),turn,grip,tip,roll,world,angle:a*180/Math.PI,mx,my,drop,ax,ay,crystal}
}
