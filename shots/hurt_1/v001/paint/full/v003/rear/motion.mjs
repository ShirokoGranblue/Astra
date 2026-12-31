// Hand-measured screen reference knots use 1920 x 1080. No texture warping.
// C1 Hermite tracks keep each visible extremum on the reference sample.
export const pixel = ([x,y])=>[(x-240)*64/45,y*64/45]
export const view = ([x,y])=>[240+x*45/64,y*45/64]
export const zero=[0,0]
export const mix=(p,q,t)=>p.map((v,i)=>v+t*(q[i]-v))
export const add=(p,q)=>[p[0]+q[0],p[1]+q[1]]
export function curve(knots,n){
 const k=knots.findIndex(r=>r[0]>=n)
 if(k<0)return knots.at(-1).slice(1)
 if(!k||knots[k][0]===n)return knots[k].slice(1)
 const left=knots[k-1],right=knots[k],dt=right[0]-left[0],u=(n-left[0])/dt
 const rate=(a,b,i)=>(b[i]-a[i])/(b[0]-a[0])
 function tangent(j,i){
  if(j===0||j===knots.length-1)return 0
  const a=rate(knots[j-1],knots[j],i),b=rate(knots[j],knots[j+1],i)
  return a*b>0?2*a*b/(a+b):0
 }
 return left.map((v,i)=>v+(right[i]-v)*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*tangent(k-1,i)-u*tangent(k,i))).slice(1)
}
