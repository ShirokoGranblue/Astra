// Construction measured in the 1024 layout, exported to master coordinates.
// Shape-preserving Hermite tangents keep the hand and head from overshooting.
export function curve(n,keys){
 const col=k=>keys.map(r=>r[k]),x=col(0)
 const calc=y=>{
  if(n<=x[0])return y[0]
  if(n>=x.at(-1))return y.at(-1)
  const i=x.findIndex(v=>n<v)-1,h=x[i+1]-x[i],u=(n-x[i])/h
  const slope=j=>(y[j+1]-y[j])/(x[j+1]-x[j])
  function rate(j){
   if(j===0||j===x.length-1)return 0
   const a=slope(j-1),b=slope(j)
   return a*b<=0 ? 0 : 2*a*b/(a+b)
  }
  return y[i]+(y[i+1]-y[i])*u*u*(3-2*u)+h*u*(1-u)*((1-u)*rate(i)-u*rate(i+1))
 }
 const q=keys[0].slice(1).map((_,i)=>calc(col(i+1)))
 return q.length===1?q[0]:q
}
// Output time, body phase and grip phase are distinct. The spine, head,
// clavicles and fist use one continuous return, with no hold at the turn.
export function pose(frame){
 const at=(...keys)=>curve(frame,keys)
 const n=at([0,0],[5,5.5],[11,11.2],[17,16.2],[22,21.6],[28,29.5],[34,35.8],[39,40.35],[44,44],[50,48.35],[56,53.3],[62,60.25],[66,65.8],[69,69.75],[71,71])
 const turn=at([0,0],[6,.035],[12,.116],[18,.248],[24,.407],[30,.553],[36,.685],[42,.797],[48,.895],[55,.967],[62,.995],[71,1])
 const shoulder=at([0,1004,682],[6,1004,672],[12,997,642],[18,980,612],[24,954,593],[30,924,584],[36,894,578],[42,864,572],[48,835,568],[54,814,568],[60,805,573],[66,803,575.6],[71,804,576])
 const elbow=at([0,1022,808],[6,1020,801],[12,1005,775],[18,987,751],[24,959,739],[30,926,733],[36,887,729],[42,843,723],[48,801,715],[54,772,705],[61,757,692],[66,757,689.5],[71,758,690])
 const fist=at([0,1105,930],[6,1092,924],[12,1053,915],[18,1008,905],[24,963,898],[30,915,895],[36,865,892],[42,811,885],[48,759,865],[54,718,838],[60,694,818],[65,686,811],[71,687,813])
 const belt=at([0,960,768],[7,963,764],[13,971,752],[18,977,738],[24,976.5,725],[31,970,710],[38,956,697],[45,937,684],[52,919,672],[59,911,666.5],[65,909.5,665.4],[71,910,666])
 const far=at([0,1006,656],[9,1042,636],[18,1101,602],[23,1106,586],[30,1093,574],[36,1072,566],[42,1047,557],[49,1016,546],[56,995,538],[63,985,535],[71,986,536])
 // The socket is attached to the ribcage. The chin keeps a fixed distance
 // above the high collar while the foreshortening changes horizontally.
 const collar=at([0,1048,649],[6,1054,638],[12,1064,611],[17,1069,588],[20,1068,577],[25,1058,562],[31,1037,547],[37,1007,534.8],[43,971,524],[49,938,516],[55,914,511],[61,903,508.7],[66,900.6,508.6],[71,901,509])
 const neck=[62-39*turn,25.5+5.08*turn]
 const head=[collar[0]+neck[0],collar[1]-neck[1]]
 const swordN=at([0,0],[6,6.25],[12,11.5],[18,16.5],[24,23],[30,32.5],[35,37.4],[38,39.8],[41,41.9],[44,44],[47,46.1],[50,48.4],[53,50.9],[58,54.6],[64,60],[71,71])
 return {n,frame,swordN,turn,head,collar,neck,belt,shoulder,elbow,fist,far}
}
