// T: garter centre, K: kneecap, A: immobile ankle, in the 300,600 window.
// Change the bend of each leg without changing the volume of its boot.
import {setting} from '../settings.mjs'
const add=(p,d,k=1)=>[p[0]+k*d[0],p[1]+k*d[1]]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const unit=([x,y])=>[x/Math.hypot(x,y),y/Math.hypot(x,y)]
const side=([x,y])=>[y,-x]
const xy=(a,b,k)=>add(a,sub(b,a),k)
const gold='#ffce95',glow='#fff1cc',outline='#9a7181'
function build(s,near){
 const pt=(...p)=>s.at('leg',...p)
 const T=near?pt(596,305,571,257):pt(715,326,665,258)
 const K=near?pt(552,441,518,417):pt(783,417,674,418)
 const A=near?[464,626]:[681,624]
 const U=unit(sub(K,T)),V=unit(sub(A,K))
 const S=side(U),W=side(V)
 const J=unit(add(U,V)),B=side(J)
 const low=1-s.knee
 const bow=near?7.5+2*low:6.6+3.1*low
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
 const {T,S,U,near}=b
 const band=(x,y)=>add(add(T,U,y-(x*x)*.0036),S,x)
 const curve=y=>'M'+band(-44,y)+' Q'+band(0,y+6.95)+' '+band(44,y)
 const slab=(j,k)=>curve(j)+' L'+band(44,k)+' Q'+band(0,k+6.95)+' '+band(-44,k)+'Z'
 const top=-21.6,bot=23.9
 draw(slab(top,bot),grad(...band(-27,0),...band(30,0),'#f3c1b9','#ffe5d8','#ffeadf','#ffdfd2','#e4a297'),'#cc8b91',1)
 draw(slab(top,top+4),'#e3ada179')
 draw('M'+band(-38,top-3)+' L'+band(-15,top+2)+' Q'+band(-25,0)+' '+band(-21,bot+3)+' L'+band(-46,bot+2)+'Z','#e0a19862')
 draw(curve(bot),null,'#302545',2.3)
 draw(curve(bot+1.8),null,'#877998',1)
 draw(slab(-7.7,8.1),grad(...band(-30,1),...band(30,0),'#343051','#51456b','#453957','#5f5175'),'#503751',1.05)
 draw(curve(-6.7),null,'#72678b',.84)
 draw(curve(8.8),null,'#cb98947d',1.55)
 const x=near?-9.5:11.5
 g.save();g.translate(...band(x,0));g.rotate(Math.atan2(S[1],S[0])-.006*x)
 const buckle='M-7 -8 L7 -8 Q8 -8 8 -7 V7 Q8 8 7 8 H-7 Q-8 8 -8 7 V-7 Q-8 -8 -7 -8Z'
 draw(buckle,'#433758','#96645c',3.16)
 draw(buckle,null,grad(-9,-7,8,8,'#ffe6b9','#ecad74','#ffdaa1'),2.04)
 draw('M-8 3 V-8 H3 M8 -3 V8 H4',null,'#fff2d0',.77)
 const k=near?1:-1
 draw('M'+[10*k,0]+' L'+[3*k,0],null,gold,1.9)
 draw('M'+[4*k,1]+' l1 -2',null,glow,.81)
 draw('M'+[-13*k,-7]+'v14',null,'#d19c79',1.35)
 g.restore()
}
function cloth(ink,b){
 const {draw,grad,within}=ink
 const {contour,T,K,A,B,J,upper:u,lower:v}=b
 const t=draw(contour,grad(...T,...A,'#443a5b','#504563','#504662','#574c6e','#544e66'),'#675678',1.27)
 const hinge=(x,y)=>add(add(K,B,x),J,y)
 within(t,()=>{
  draw('M'+u(-.38,-44)+' L'+u(.36,-19)+' Q'+u(.71,-15)+' '+hinge(-21,-8)+' Q'+hinge(-9,1)+' '+v(.23,-17)+' L'+v(.78,-20)+' L'+v(.55,-87)+'Z','#332b4d73')
  draw('M'+u(.06,14)+' Q'+u(.4,22)+' '+u(.68,18)+' L'+hinge(12,-4)+' Q'+hinge(18,-4)+' '+v(.28,21)+' L'+u(.4,60)+'Z','#70648c61')
  draw('M'+u(.11,-13)+' C'+u(.41,-25)+' '+u(.58,-13)+' '+hinge(-16,-10)+' Q'+u(.85,-17)+' '+u(.59,-13)+' L'+u(.2,-6)+'Z','#a492b42b')
  draw('M'+u(.16,-36)+' Q'+u(.19,2)+' '+u(.19,34)+' L'+u(.41,33)+' Q'+u(.165,2)+' '+u(.29,-20)+'Z','#2d263f52')
  draw('M'+hinge(-31,14)+' Q'+hinge(-19,4)+' '+hinge(-9,7)+' Q'+hinge(3,13)+' '+hinge(21,4)+' Q'+hinge(11,12)+' '+hinge(9,16)+' Q'+hinge(-5,14)+' '+hinge(-11,23)+'Z','#34284956')
  draw('M'+hinge(-27,3)+' Q'+hinge(-17,-1)+' '+hinge(-8,2)+' Q'+hinge(-14,-2)+' '+hinge(-27,-2)+'Z','#352b506e')
  draw('M'+hinge(17,-16)+' Q'+hinge(25,-7)+' '+hinge(20,5)+' Q'+hinge(21,-6)+' '+hinge(17,-16)+'Z','#ccc1e13b')
  const inner='M'+v(.19,-27)+' C'+v(.29,-5)+' '+v(.49,-17)+' '+v(1,-12)+' L'+v(1,-38)+' L'+v(.12,-55)+'Z'
  draw(inner,grad(...v(.2,-30),...v(.2,-5),'#322c4b8c','#49396934'))
  draw('M'+v(.14,3)+' C'+v(.32,15)+' '+v(.61,11)+' '+v(.92,1)+' Q'+v(.49,18)+' '+v(.24,15)+'Z','#8e80a768')
  draw('M'+v(.25,13)+' Q'+v(.55,13)+' '+v(.85,4),null,'#cfc6e23b',.95)
  draw('M'+v(.21,26)+' Q'+v(.57,19)+' '+v(.86,12)+' L'+v(1,20)+' L'+v(.32,44)+'Z','#322a4c5b')
  draw('M'+v(.85,-23)+' Q'+v(.94,-12)+' '+v(.95,6)+' Q'+v(.95,-10)+' '+v(.88,-23)+'Z','#2d223e4c')
  band(ink,b)
 })
}
// The clasp sits on a curved leather strap fitted to the lower leg.
function knee(ink,b){
 const {draw,g,grad,within}=ink
 const {lower:v,near,contour,low}=b
 const t=near?.178+.07*low:.17+.105*low
 const dx=near?6.4:9.1,cen=v(t,dx),left=v(t,-24),right=v(t,24)
 const tilt=Math.atan2(right[1]-left[1],right[0]-left[0])
 within(draw(contour),()=>{
  g.save();g.translate(...cen);g.rotate(tilt)
  const line='M-41 -11 Q-28 -2 -13 -2 Q-8 -2 0 1 Q9 0 17 -5 Q21 -7 25 -7'
  draw(line,null,'#33294694',8.1)
  draw(line,null,'#d2916b',5.4)
  draw(line,null,grad(-22,1,27,-5,'#f6c58d','#ffe1b7','#e8a96f','#ffe1af'),3.67)
  draw('M-32 -7 Q-24 -3 -14 -3 M11 -3 L17 -6',null,'#fff3c7',.9)
  draw('M-16 -8 Q-13 -8 -11 -5 L-8 1 L-14 1 Q-14 -5 -16 -8Z M12 -5 L18 -10 L17 -3 L10 2Z',gold,'#ae7d6d',.74)
  g.restore()
 })
 setting(ink,...cen,16.3,19.5,tilt*.74-.105)
 return {center:cen,angle:tilt}
}
function shoes(ink,art){
 const {g,draw,within,grad}=ink
 // Keep the native heel cut-out, ball of the foot and toe silhouette.
 g.save()
 g.clip(draw('M448 662 L475 664 L483 671 L502 695 L500 763 L415 763 L420 663Z M650 667 L718 667 L724 670 L795 717 L777 757 L621 757 L638 664Z'))
 g.drawImage(art.K13,710,1200,390,161,410,600,390,161)
 g.restore()
 // Extend the leather to the toe. Keep the footprint and half-open
 // space beneath the arch from the registered shoe, clear of this pass.
 const vamp=draw('M444 648 Q463 641 478 644 Q476 681 483 703 L487 728 Q459 737 435 727 Q439 700 440 682Z',
   grad(438,665,480,719,'#4b4364','#56506c','#554b6b','#524b66'))
 within(vamp,()=>{
   draw('M442 651 Q451 677 440 708 L437 723 L429 673Z M469 653 Q478 682 482 723 Q470 710 469 653Z','#3b33546b')
   draw('M452 707 Q462 704 471 709 Q462 707 452 709Z','#9e91b47f')
   draw('M438 712 Q464 699 483 715 Q460 705 438 712Z','#30264588')
   draw('M446 724 Q461 719 475 724 Q462 728 446 724Z','#80749aa1')
 })
 const arch=draw('M661 637 Q689 643 702 640 Q716 677 725 700 Q731 713 748 716 L757 729 Q736 734 702 729 Q695 699 677 690 Q666 684 654 681 Q651 658 661 637Z',
   grad(658,681,726,714,'#4d4461','#554c69','#544b67','#534b68'))
 within(arch,()=>{
   draw('M651 675 Q690 682 702 715 L711 734 L686 731 L658 705Z','#362d4e6e')
   draw('M695 649 Q710 694 729 705 L715 664Z','#6e618373')
   draw('M710 716 Q717 710 725 709 Q719 712 710 720Z M713 721 Q716 714 725 713 L722 717Z','#32294791')
   draw('M720 715 Q734 722 752 722 Q746 726 719 719Z','#978aaa9e')
 })
 const cover=draw('M448 617 Q463 621 481 617 Q481 629 480 644 Q477 657 477 674 Q459 681 441 674 Q441 649 448 617Z',
  grad(441,650,479,652,'#494161','#59516e','#524b65','#474058'))
 draw('M448 617 Q463 621 481 617 Q481 629 480 644 M441 672 Q441 649 448 617',null,'#695d7e',.87)
 within(cover,()=>{
  draw('M449 628 Q477 632 477 643 Q466 634 451 639Z','#403754')
  draw('M444 640 Q460 649 482 640',null,outline,5.1)
  draw('M444 640 Q460 649 482 640',null,gold,3.8)
  draw('M444 639 Q460 648 482 639',null,glow,1.1)
  draw('M442 646 Q460 659 479 647 L477 661 Q465 652 442 646Z','#2c264842')
 })
 const heel=draw('M664 616 Q680 626 697 616 Q706 638 715 675 Q683 687 652 676 Q650 660 660 640Z',
  grad(651,660,711,655,'#49425c','#554e68','#564e6b','#4d4660'))
 draw('M664 616 Q680 626 697 616 Q706 638 715 675 M652 676 Q650 660 660 640 L664 616',null,'#695d7e',.84)
 within(heel,()=>{
  draw('M654 625 Q686 635 704 635 L695 641 Q682 635 654 625Z','#84738b')
  draw('M650 643 L666 648 Q700 650 714 676 L694 677 Q656 652 650 655Z','#4034547f')
  draw('M657 637 Q674 646 694 645 Q703 644 711 648',null,outline,6.5)
  draw('M657 637 Q674 646 694 645 Q703 644 711 648',null,gold,4.4)
  draw('M657 636 Q674 645 694 644 Q703 643 711 647',null,glow,1.2)
 })
 draw('M457 656 Q463 667 459 703 L465 706 Q462 682 464 654Z','#8e81a981')
 draw('M684 652 Q693 682 713 715 L719 711 Q705 691 691 652Z','#827899c4')
 draw('M447 638 L449 644 L447 646 L445 640Z M477 637 L480 643 L477 646 L475 641Z M684 640 L687 645 L685 648 L681 643Z',gold,outline,.7)
 setting(ink,464.6,643.8,14.6,18.9,.04)
 setting(ink,697.2,644.5,11.9,17.9,-.29)
 draw('M657 681 Q676 685 697 714 L689 707 Q674 687 657 681Z','#39304782')
 draw('M436 733 Q454 738 484 733 M703 731 Q727 738 759 731',null,'#392f48a6',1.35)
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
 draw(arc+seat,grad(...peak,...inner,'#3c314d','#433958','#352948'),'#554465',1.1)
 cloth(ink,b);cloth(ink,a)
 const left=a.upper(-.397,-31),right=b.upper(-.398,31)
 draw(arc+' L'+right+' Q'+b.upper(-.25,7)+' '+lip+' Q'+add(inner,[9,-1])+' '+inner+' Q'+add(inner,[-9,-1])+' '+edge+' Q'+a.upper(-.23,-14)+' '+left+'Z',grad(...peak,...inner,'#393050','#443a5b','#433959'))
 draw('M'+a.upper(-.4,-25)+' Q'+a.upper(-.31,4)+' '+edge+' Q'+a.upper(-.34,4)+' '+a.upper(-.4,-25)+' M'+b.upper(-.35,29)+' Q'+b.upper(-.306,2)+' '+lip+' Q'+b.upper(-.26,1)+' '+b.upper(-.35,29)+'Z','#72648945')
 const guard=[knee(ink,a),knee(ink,b)]
 shoes(ink,art)
 return [a,b].map(({T,K,A},i)=>({T,K,A,star:guard[i]}))
}
