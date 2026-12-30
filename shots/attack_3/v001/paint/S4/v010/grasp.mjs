import {curve} from './pose.mjs'
const f=(a,b,t)=>a+(b-a)*t
const K='#4d445c9e',skin='#fce2d5',edge='#c48c9287'
const clamp=x=>Math.min(1,Math.max(0,x))
// Local +X runs towards the guard. Relative to the grip, the four
// curled fingertips roll forward from the negative Y edge at slightly
// different times. The thumb crosses the index last, over the positive edge.
export function grasp({g,draw,grad,within},q){
 const {n}=q
 const [top,base,pull,wrap,bend]=curve(n,[
  [0,-25,18.75,0,0,0],[36,-25,18.75,0,0,0],[39,-23.4,19.6,.025,0,.05],
  [40.2,-19,20.7,.12,0,0],[41.25,-10,21.55,.284,0,0],
  [42,-3.8,22.3,.52,.39,.40],[43,2.2,23.1,.76,.72,.68],
  [44,6,23,.89,.9,.83],[45.3,8.2,22,.97,.988,.965],
  [47.2,9.5,21.8,1,1,1],[50,9.4,22.9,1,1,1],[71,9.4,22.9,1,1,1]
 ])
 const root=curve(n,[[0,0],[42,0],[44,.15],[46,.72],[49,1],[71,1]])
 const left=-25-pull*3.8*root+4.1*(1-root)*pull,cap=32-11.2*pull,lower=base,span=base-top
 const p=(x,y)=>[x,top+span*y]
 // Preserve the palm volume as the knuckles turn under the wrap.
 const back=draw('M'+p(left,.124)+' C'+p(-18,-.12)+' '+p(-10,-.105)+' '+p(0,-.077)+' Q'+p(16,-.028)+' '+p(cap,.274)+
  ' Q'+p(cap+2.2,.55)+' '+p(cap-.4,.82)+' Q'+p(cap-1,1.04)+' '+p(cap-11,.99)+
  ' Q'+p(-2,1.02)+' '+p(-10,1.03)+' Q'+p(-16,.77+pull*.33)+' '+p(left+3,.59+.98*root)+' Q'+p(left-1,.44+.65*root)+' '+p(left,.124)+'Z',
  grad(-12,top,3,base,'#5c5368','#60586d','#585166','#524c62'),K,.88)
 within(back,()=>{
  draw('M'+p(-24,.15)+' Q'+p(-10,-.19)+' '+p(11,.1)+' Q'+p(6,.05)+' '+p(-10,.08)+' Q'+p(3,.15)+' '+p(6,.29)+' Q'+p(-10,.147)+' '+p(-24,.19)+'Z','#84739632')
  draw('M'+p(-26,.29)+' Q'+p(-14,.2)+' '+p(-6,.42)+' L'+p(-24,.38)+'Z M'+p(-16,.51)+' Q'+p(-13,.53)+' '+p(-10,.81)+' L'+p(-24,.77)+'Z','#453b532d')
  draw('M'+p(-25,.065)+' Q'+p(-12,-.084)+' '+p(-2,-.017)+' M'+p(-21,.12)+' Q'+p(-17,.046)+' '+p(-12,.05),null,'#382e472a',1.12)
  draw('M'+p(-10,.1)+' Q'+p(-2,.12)+' '+p(5,.21)+' M'+p(-17,.22)+' L'+p(-11,.25),null,'#9988a734',.86)
  draw('M'+p(-25,.38)+' Q'+p(-7,.66)+' '+p(12,.47)+' Q'+p(-8,.78)+' '+p(-23,.46)+'Z','#927ba524')
  draw('M'+p(left,.71)+' Q'+p(-19,.76)+' '+p(-17,1.19)+' L'+p(left+3,2)+'Z','#3c2d4724')
 })
 // Short tips below the edge of the fingerless glove turn out of sight
 // around the shaft. Their roots never coincide or cross one another.
 const pink=curve(n,[[0,1],[35,1],[39,.9],[40.4,.54],[41.55,0],[71,0]])
 const front=clamp(1-1.16*pull)
 if(front>.0001){
  for(let i=0;i<4;i++){
   const x=-13.2+10.8*i-6.5*pull
   const y=lower+[0,.85,.28,-1.05][i]*front-6*(1-front)**3
   const height=21.8*front+1.3
   const l=(x0,u)=>[x+x0,y-u*height]
   if(pink>.001){
    draw('M'+[x,y-2.3]+' Q'+[x+.2,y+6.4*pink]+' '+[x+5.4,y+4.5*pink]+
     ' Q'+[x+11,y+4.7*pink]+' '+[x+11,y-.87]+' L'+[x+7,y-6]+'Z',skin,edge,.87)
    draw('M'+[x+1.5,y+pink]+' q3 1.4 8 -.06',null,'#e6a39858',.98*pink)
   }
   const rim='M'+l(0,.025)+' Q'+l(3,.43)+' '+l(-4.9,1)
   const glove=draw(rim+' Q'+l(1.5,1.24)+' '+l(6,1.05)+' Q'+l(14,.74)+' '+l(10.8,.002)+' Q'+l(5,-.092)+' '+l(0,.025)+'Z',grad(...l(2,1),...l(5,0),'#5e5569','#5b5367','#544c60'))
   within(glove,()=>{
    draw('M'+l(0,.03)+' Q'+l(6,.6)+' '+l(-3,1.07)+' Q'+l(9,.53)+' '+l(3,0)+'Z','#4537534a')
    draw('M'+l(1.05,.94)+' Q'+l(10,.82)+' '+l(8.5,.3)+' Q'+l(7,.7)+' '+l(1.05,.94)+'Z','#9886a837')
    draw('M'+l(0,.13)+' Q'+l(6,.045)+' '+l(11,.148),null,'#93839e55',.97*front)
   })
   draw(rim+' M'+l(0,.025)+' Q'+l(4,-.065)+' '+l(10.7,.005),null,K,.91*front)
   draw('M'+l(-3.1,.95)+' Q'+l(-.7,1.04)+' '+l(3,.96),null,'#7665896e',.75*front)
  }
 }
 // The far fingertips curl towards the camera one at a time. They
 // advance over the top of the grip before the last knuckle goes under.
 for(let i=0;i<4;i++){
  const delay=(3-i)*.042
  const t=clamp((wrap-delay)/(1-delay))
  if(t<.038)continue
  const x=-13.28+i*10.065+(1-t)*1.4
  const y=-8.55+3.1*t+[.12,.68,.47,-.35][i]*t
  const h=t*[.945,1.115,1.084,1.054][i]
  // Curvature across the cylinder, with the nail travelling less than
  // the fingertip. The edge of the glove is a separate dark crescent.
  const a=(u,v)=>[x+u*(.9+.148*t),y+h*v]
  draw('M'+a(-4.7,-.7)+' C'+a(-4,-10)+' '+a(6,-15.7)+' '+a(11,-10)+' L'+a(9,-1.4)+' Q'+a(1,2.9)+' '+a(-4.7,-.7)+'Z','#574e65',K,.79*t)
  const arc=draw('M'+a(-4.85,3.1)+' Q'+a(-6.1,-2.6)+' '+a(2,-9.1)+' Q'+a(8.1,-14.2)+' '+a(11.05,-9.7)+' Q'+a(13.4,-6.1)+' '+a(10.8,-3.3)+' Q'+a(7.2,-4.3)+' '+a(4.6,4.1)+' Q'+a(2.8,9.2)+' '+a(-.95,8.68)+' Q'+a(-5,8.1)+' '+a(-4.85,3.1)+'Z',grad(...a(-4,2),...a(10,2),'#f3c4ba','#fce4d9','#fce1d5','#f7ccbe'),edge,.95*t)
  within(arc,()=>{
   draw('M'+a(1,-8)+' Q'+a(6.3,-8.4)+' '+a(8.7,-3.8)+' Q'+a(6.5,-10)+' '+a(1,-8)+'Z M'+a(-5,5)+' L'+a(-.5,9.2)+' L'+a(-6,9.2)+'Z','#de918c4a')
   draw('M'+a(-4.5,0)+' Q'+a(-1.8,-1.17)+' '+a(1,.08)+' M'+a(6.5,-4.8)+' Q'+a(8.1,-6.4)+' '+a(11,-6.4),null,'#d68c8760',.77*t)
   draw('M'+a(-3.6,2)+' Q'+a(-2.4,.42)+' '+a(1.6,1.95)+' Q'+a(2.4,7.1)+' '+a(-2,7.1)+' Q'+a(-4.3,6.2)+' '+a(-3.6,2)+'Z','#ffe4dc91','#d89d984d',.61*t)
   draw('M'+a(-.3,-4.4)+' Q'+a(2,-7.8)+' '+a(5.7,-9)+' M'+a(-2.6,3.2)+' L'+a(-2.5,4.9),null,'#fff6e878',1.24*t)
  })
 }
 if(bend>.001){
  const z=bend,thumb=(u,v)=>[21+(1-z)*6.25+u*(.54+z*.46),11.54+v*z*.94]
  const cut=draw('M'+thumb(-12,8.5)+' Q'+thumb(-5.3,6.2)+' '+thumb(-5.6,-1)+' L'+thumb(-7.6,-7.4)+
   ' Q'+thumb(-8,-11.5)+' '+thumb(-4.8,-12.9)+' Q'+thumb(-.7,-14.4)+' '+thumb(2.2,-9.3)+
   ' L'+thumb(6.1,-1.9)+' Q'+thumb(9.8,4.2)+' '+thumb(4.4,7.5)+' Q'+thumb(-4,12.9)+' '+thumb(-10.6,10.9)+'Z',
   grad(...thumb(-3,-12),...thumb(0,10),'#ffe6da','#fbe0d5','#f7cab8'),edge,.97*z)
  within(cut,()=>{
   draw('M'+thumb(-6.3,-6)+' Q'+thumb(-7,-10.8)+' '+thumb(-3.4,-11.6)+' Q'+thumb(-.5,-11)+' '+thumb(.9,-6)+' L'+thumb(-3.9,-3.9)+'Z','#ffe3d890','#deaba068',.61*z)
   draw('M'+thumb(-4,1.1)+' Q'+thumb(0,.3)+' '+thumb(2,-2.1)+' M'+thumb(-3.9,2.7)+' L'+thumb(-1.8,1.9),null,'#db928b3a',.7*z)
   draw('M'+thumb(-3.2,-10.6)+' L'+thumb(-1.6,-8.9)+' M'+thumb(1.8,-4.1)+' L'+thumb(4,1),null,'#fff5dc62',1.1*z)
  })
 }
}
