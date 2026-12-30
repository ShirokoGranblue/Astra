// T: garter centre, K: kneecap, A: immobile ankle, in the 300,600 window.
// Change the bend of each leg without changing the volume of its boot.
const add=(p,d,k=1)=>[p[0]+k*d[0],p[1]+k*d[1]]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const unit=([x,y])=>[x/Math.hypot(x,y),y/Math.hypot(x,y)]
const side=([x,y])=>[y,-x]
const xy=(a,b,k)=>add(a,sub(b,a),k)
const gold='#f6cca4',glow='#ffe7c5'
function build(s,near){
 const pt=(...p)=>s.at('leg',...p)
 const T=near?pt(596,305,571,257):pt(715,326,665,258)
 const K=near?pt(552,441,518,417):pt(783,417,674,418)
 const A=near?[464,626]:[681,624]
 const U=unit(sub(K,T)),V=unit(sub(A,K))
 const S=side(U),W=side(V)
 const J=unit(add(U,V)),B=side(J)
 const low=1-s.knee
 // At rest the pressure line runs closer to the outer edge of the
 // boots. Ease the bow as the shin straightens, leaving the radii fixed.
 const bow=near?4.5+5*low:3.12+6.58*low
 const upper=(t,x=0)=>add(xy(T,K,t),S,x+1.6*Math.sin(t*Math.PI))
 const lower=(t,x=0)=>{
  const a=add(xy(K,A,t),W,-bow*4*t*(1-t))
  const tangent=unit(add(sub(A,K),W,-bow*4*(1-2*t)))
  return add(a,side(tangent),x)
 }
 const fold=1-(U[0]*V[0]+U[1]*V[1])
 const bias=near?.18:-.03
 const radii=[30.9,26.4+(near?0:.72*low),22.73,24.2,25.9,23.15,18.3,16.48]
 const anchors=[0,.46,1,.145,.355,.57,.813,1]
 const border=k=>{
  const hinge=add(K,B,k*(radii[2]+bias+.61*fold))
  const t=(i)=>upper(anchors[i],k*(radii[i]+bias))
  const b=(i)=>lower(anchors[i],k*(radii[i]+bias))
  const hip=upper(-.5,k*(33.2+bias))
  const arc=[hip,t(0),t(1),hinge,b(3),b(4),b(5),b(6),b(7)]
  const u0=unit(sub(t(1),hip))
  const U1=unit(add(U,S,-k*.055))
  const inTurn=k<0?1-.70*fold:1
  const H=unit(add(U,V,k>0?1.20:1.09))
  const slopes=[unit(sub(t(0),hip)),u0,U1,H]
  for(let i=4;i<8;i++)slopes.push(unit(sub(arc[i+1],arc[i-1])))
  slopes.push(unit([V[0]*.24,1]))
  const lines=[]
  for(let i=1;i<arc.length;i++){
   const d=Math.hypot(...sub(arc[i],arc[i-1]))
   const r0=i===4?Math.min(d*.44,13)*inTurn:d/3
   const r1=i===3?Math.min(d*.38,19)*inTurn:d/3
   lines.push([arc[i-1],add(arc[i-1],slopes[i-1],r0),add(arc[i],slopes[i],-r1),arc[i]])
  }
  return lines
 }
 const left=border(-1),right=border(1)
 const rev=right.map(q=>q.slice().reverse()).reverse()
 const trace=a=>a.map(curve=>' C'+curve.slice(1).join(' ')).join('')
 const contour='M'+left[0][0]+trace(left)+' L'+rev[0][0]+trace(rev)+'Z'
 return {contour,T,K,A,U,V,S,W,J,B,low,near,upper,lower,hip:[left[0][0],right[0][0]],fold}
}
function band(ink,b){
 const {draw,grad,g}=ink
 const {T,near}=b
 // The upper straps lie oblique to the stocking seams in the standing pose.
 const theta=(near?-.205:-.019)*(1-b.low)
 const rot=v=>[v[0]*Math.cos(theta)-v[1]*Math.sin(theta),v[1]*Math.cos(theta)+v[0]*Math.sin(theta)]
 const S=rot(b.S),U=rot(b.U)
 const band=(x,y)=>add(add(T,U,y-(x*x)*.0036),S,x)
 const curve=y=>'M'+band(-44,y)+' Q'+band(0,y+6.95)+' '+band(44,y)
 const slab=(j,k)=>curve(j)+' L'+band(44,k)+' Q'+band(0,k+6.95)+' '+band(-44,k)+'Z'
 const top=-21.6,bot=23.9
 draw(slab(top,bot),grad(...band(-27,0),...band(30,0),'#f0cbbe','#fbe1d6','#fbe4d9','#fae1d5','#edbcb4'),'#d5a49a65',1)
 draw(slab(top,top+4),'#e3ada14b')
 draw('M'+band(-38,top-3)+' L'+band(-15,top+2)+' Q'+band(-25,0)+' '+band(-21,bot+3)+' L'+band(-46,bot+2)+'Z','#e0a19836')
 draw(curve(bot),null,'#544c608e',2.3)
 draw(curve(bot+1.8),null,'#87799842',1)
 draw(slab(-7.7,8.1),grad(...band(-30,1),...band(30,0),'#514b5b','#5a5363','#544e60','#61596f'),'#594f638c',1.05)
 draw(curve(-6.7),null,'#71688079',.84)
 draw(curve(8.8),null,'#cb989448',1.55)
 const x=near?-10.4:12.2
 g.save();g.translate(...band(x,0));g.rotate(Math.atan2(S[1],S[0])-.006*x)
 const buckle='M-7 -8 L7 -8 Q8 -8 8 -7 V7 Q8 8 7 8 H-7 Q-8 8 -8 7 V-7 Q-8 -8 -7 -8Z'
 draw(buckle,'#554f60','#b2857156',3.16)
 draw(buckle,null,grad(-9,-7,8,8,'#ffe3bb','#e6b88f','#f8d1ac'),2.04)
 draw('M-8 3 V-8 H3 M8 -3 V8 H4',null,'#fceac489',.77)
 const k=near?1:-1
 draw('M'+[10*k,0]+' L'+[3*k,0],null,gold,1.9)
 draw('M'+[4*k,1]+' l1 -2',null,glow,.81)
 draw('M'+[-13*k,-7]+'v14',null,'#d19c7959',1.35)
 g.restore()
}
function cloth(ink,b){
 const {draw,grad,within}=ink
 const {contour,T,K,A,B,J,upper:u,lower:v}=b
 const t=draw(contour,grad(...T,...A,'#565063','#575063','#565063','#585164','#595366'),'#6258706b',1.27)
 const hinge=(x,y)=>add(add(K,B,x),J,y)
 within(t,()=>{
  draw('M'+u(-.38,-44)+' L'+u(.36,-19)+' Q'+u(.71,-15)+' '+hinge(-21,-8)+' Q'+hinge(-9,1)+' '+v(.23,-17)+' L'+v(.78,-20)+' L'+v(.55,-87)+'Z','#48405922')
  draw('M'+u(.06,14)+' Q'+u(.4,22)+' '+u(.68,18)+' L'+hinge(12,-4)+' Q'+hinge(18,-4)+' '+v(.28,21)+' L'+u(.4,60)+'Z','#70648c25')
  draw('M'+u(.11,-13)+' C'+u(.41,-25)+' '+u(.58,-13)+' '+hinge(-16,-10)+' Q'+u(.85,-17)+' '+u(.59,-13)+' L'+u(.2,-6)+'Z','#a492b40e')
  draw('M'+u(.16,-36)+' Q'+u(.19,2)+' '+u(.19,34)+' L'+u(.41,33)+' Q'+u(.165,2)+' '+u(.29,-20)+'Z','#4b425c42')
  draw('M'+hinge(-31,14)+' Q'+hinge(-19,4)+' '+hinge(-9,7)+' Q'+hinge(3,13)+' '+hinge(21,4)+' Q'+hinge(11,12)+' '+hinge(9,16)+' Q'+hinge(-5,14)+' '+hinge(-11,23)+'Z','#51466439')
  draw('M'+hinge(-27,3)+' Q'+hinge(-17,-1)+' '+hinge(-8,2)+' Q'+hinge(-14,-2)+' '+hinge(-27,-2)+'Z','#524a6641')
  draw('M'+hinge(17,-16)+' Q'+hinge(25,-7)+' '+hinge(20,5)+' Q'+hinge(21,-6)+' '+hinge(17,-16)+'Z','#ccc1e113')
  const inner='M'+v(.19,-27)+' C'+v(.29,-5)+' '+v(.49,-17)+' '+v(1,-12)+' L'+v(1,-38)+' L'+v(.12,-55)+'Z'
  draw(inner,grad(...v(.2,-30),...v(.2,-5),'#4c465d58','#53496316'))
  draw('M'+v(.146,7)+' C'+v(.33,14)+' '+v(.61,9)+' '+v(.964,2)+' Q'+v(.49,15)+' '+v(.27,14)+'Z','#81759aab')
  draw('M'+v(.25,13)+' Q'+v(.55,13)+' '+v(.85,4),null,'#cfc6e20d',.95)
  draw('M'+v(.21,26)+' Q'+v(.57,19)+' '+v(.86,12)+' L'+v(1,20)+' L'+v(.32,44)+'Z','#4c465d26')
  draw('M'+v(.85,-23)+' Q'+v(.94,-12)+' '+v(.95,6)+' Q'+v(.95,-10)+' '+v(.88,-23)+'Z','#453b5709')
  band(ink,b)
 })
}
// The clasp sits on a curved leather strap fitted to the lower leg.
function knee(ink,b){
 const {draw,g,grad,within}=ink
 const {lower:v,near,contour,low}=b
 const t=near?.156+.084*low:.155+.12*low
 const dx=near?6.9:11.4,cen=v(t,dx),left=v(t,-24),right=v(t,24)
 const tilt=Math.atan2(right[1]-left[1],right[0]-left[0])
 const line='M-43 -10 Q-28 -5 -18 -5 Q-16 -5 -13 -1 Q-12 3 -5 1 L7 1 Q14 2 18 -4 L26 -6'
 within(draw(contour),()=>{
  g.save();g.translate(...cen);g.rotate(tilt)
  draw(line,null,'#4b405959',7.86)
  draw(line,null,grad(-26,0,22,0,'#c99f7c','#f1c79e','#fbd7a8','#f1c69f'),5.2)
  draw('M-34 -8 Q-28 -6 -18 -6 M14 -2 L17 -5',null,'#ffe6c5a3',1.1)
  g.restore()
 })
 g.save();g.translate(...cen);g.rotate(tilt-.08)
 draw('M0 -22 Q1 -17 5 -14 L3 -13 Q4 -5 17 0 Q12 1 11 7 L8 6 Q2 7 0 21 Q-3 7 -11 6 L-13 7 Q-14 1 -17 0 Q-5 -3 -3 -13 L-5 -14Z',
  grad(-15,-10,12,17,'#f0c69b','#f8d1a6','#fbd9af','#e7b88e'),'#bc8d7788',.8)
 draw('M0 -10 Q3 -3 11 0 Q3 2 0 11 Q-3 3 -10 0 Q-3 -2 0 -10Z',
  grad(-7,-5,7,7,'#4b92fa','#2863e5','#3877f3'))
 draw('M0 -9 Q2 -3 9 0 L1 0 L-9 0 Q-2 -3 0 -9Z','#5898fe')
 draw('M0 -8 L1.1 -1 L-5 -.4Z','#b2e0ff')
 draw('M1 -18 L2 -14 L-2 -14Z M-11 2 L-3 7 L-7 3Z','#ffe8ba')
 g.restore()
 return {center:cen,angle:tilt}
}
function shoes(ink,art){
 const {g,draw}=ink
 // Footfall and the faceted ankle mounts are stationary in the master.
 // Cut the two uppers along their welt, outside the hem and tail mattes.
 g.save()
 g.clip(draw('M439 613 Q462 615 486 613 L490 659 L502 707 L502 763 L415 763 L420 659Z M661 614 Q675 620 698 614 L704 640 L720 672 L735 693 L786 707 L777 757 L621 757 L649 646Z'))
 g.drawImage(art.K13,710,1200,390,161,410,600,390,161)
 g.restore()
}
export function legs(ink,s,art){
 const {draw,grad}=ink
 const a=build(s,true),b=build(s,false)
 // Close the seat over the two upper contours. With the legs spread
 // the underside of the skirt should not form a point at the belt.
 const lip=b.upper(-.195,-16),edge=a.upper(-.212,15)
 const inner=xy(a.upper(-.248,7),b.upper(-.258,-9),.5)
 const peak=add(s.body,[10,-13]),L=a.hip[0],R=b.hip[1]
 const arc='M'+L+' Q'+peak+' '+R
 const seat=' Q'+xy(R,lip,.48)+' '+lip+' Q'+add(inner,[9,0])+' '+inner+' Q'+add(inner,[-9,0])+' '+edge+'Z'
 draw(arc+seat,grad(...peak,...inner,'#51495a','#544e60','#50485d'),'#554f636f',1.1)
 cloth(ink,b);cloth(ink,a)
 const left=a.upper(-.397,-31),right=b.upper(-.398,31)
 draw(arc+' L'+right+' Q'+b.upper(-.25,7)+' '+lip+' Q'+add(inner,[9,-1])+' '+inner+' Q'+add(inner,[-9,-1])+' '+edge+' Q'+a.upper(-.23,-14)+' '+left+'Z',grad(...peak,...inner,'#534e61','#554f63','#574d60'))
 draw('M'+a.upper(-.4,-25)+' Q'+a.upper(-.31,4)+' '+edge+' Q'+a.upper(-.34,4)+' '+a.upper(-.4,-25)+' M'+b.upper(-.35,29)+' Q'+b.upper(-.306,2)+' '+lip+' Q'+b.upper(-.26,1)+' '+b.upper(-.35,29)+'Z','#72648916')
 const guard=[knee(ink,a),knee(ink,b)]
 shoes(ink,art)
 return [a,b].map(({T,K,A},i)=>({T,K,A,star:guard[i]}))
}
