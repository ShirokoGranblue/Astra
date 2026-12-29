// Keep only antialiasing connected to the main silhouette. Count detached ink in the audit.
const W=2048,H=1536
const stamp=new Uint8Array(W*H),queue=new Int32Array(W*H)
function clean(data,w,h){
 // Keep the antialias fringe bordering the main filled cel. Small stroke
 // intersections may otherwise leave unconnected samples outside the line.
 const pixelCount=w*h
 stamp.fill(0,0,pixelCount)
 let i=0,k=0
 const test=j=>{if(!stamp[j]&&data[4*j+3]>=8){queue[k++]=j;stamp[j]=1}}
 test((w*3>>3)+Math.round(h*.86)*w)
 if(!k)test(Math.round(w*.45)+Math.round(h*.46)*w)
 if(!k)throw Error('Missing cel seed')
 while(i<k){
  const j=queue[i++]
  test(j-w-1);test(j-w);test(j-w+1);test(j-1);test(j+1);test(j+w-1);test(j+w);test(j+w+1)
 }
 if(k<w*h*.06)throw Error('Unexpected silhouette')
 let removed=0
 for(let j=0;j<pixelCount;j++){
  if(stamp[j]||!data[j*4+3])continue
  if(data[j*4+3]<8&&(stamp[j-w]||stamp[j+w]||stamp[j-1]||stamp[j+1]))continue
  if(data[j*4+3]>=8){
   if(removed===0)console.log('Detached AA',w,j%w,j/w|0,data[j*4+3])
   removed++
  }
  data.fill(0,j*4,j*4+4)
 }
 return removed
}
export function finish(c){
 const ctx=c.getContext('2d')
 const frame=ctx.getImageData(0,0,c.width,c.height)
 const d=frame.data
 const removed=clean(d,c.width,c.height)
 ctx.putImageData(frame,0,0)
 return removed
}
