// Drawing coordinates within the lower-body region, (300,600) in the master.
// Pattern landmarks in folds and legs follow the S4/v003 drafting grid.
// They are control points for paths, not image samples.
import {readFileSync} from 'node:fs'
import {mix,smooth,clamp,add,scale} from '../../../S1/v007/ink.mjs'
export const gold='#fad1a5', line='#a394b3', white='#f1e7ef', indigo='#584d87', shadow='#bdaed0'
export const linear=(a,b,t)=>a+(b-a)*t
const tracks=JSON.parse(readFileSync(new URL('./cloth.json',import.meta.url)))
const dif=(a,b)=>[a[0]-b[0],a[1]-b[1]]
// Exact S2 (0071) boundaries. As the torso turns each crease releases
// separately, then the freely flying edges follow the measured track.
const openFront=new Map([
 [618163,[636,110]],[480329,[538,202]],[325227,[457,260]],[265307,[361,341]],
 [260317,[305,309]],[262332,[237,360]],[174335,[161,381]],[135344,[130,383]],[149423,[165,462]],
 [64448,[126,483]],[79491,[107,505]],[88527,[120,535]],[119546,[164,566]],
 [86574,[154,602]],[114566,[161,601]],[130564,[185,596]],[155539,[207,566]],
 [191519,[246,539]],[209505,[276,497]],[254499,[298,476]],[297505,[308,467]],
 [345452,[334,453]],[403472,[400,443]],[479385,[492,289]],[584298,[558,195]],[658205,[661,111]],
 [88574,[155,602]],[162523,[208,533]],[208503,[266,494]],[248486,[281,471]],[275493,[295,467]],
 [298494,[309,467]],[272537,[295,490]],[202506,[264,496]],[145545,[211,548]],[130565,[185,596]],
 [618162,[628,103]],[542219,[503,196]],[511275,[438,206]],[398271,[387,293]],
 [363271,[360,307]],[278278,[240,290]],[264312,[214,368]],
 [302270,[258,337]],[402315,[353,338]],[544276,[510,235]],[621214,[638,126]],
 [263312,[232,387]],[560219,[505,214]],
 [273352,[253,404]],[267425,[266,402]],[384403,[377,387]],[431372,[421,359]],
 [148388,[152,397]],[152318,[217,350]],[262341,[302,321]],[360325,[352,312]],
 [396366,[378,331]],[158452,[165,464]],[145431,[141,419]],
 [622162,[624,108]],[495289,[438,246]],[359319,[366,305]],[281349,[266,301]],[166310,[205,375]],
 [169326,[167,383]],[223369,[213,379]],[294414,[311,385]],[404355,[404,323]],
 [150385,[148,396]],[170324,[168,379]],[223366,[213,375]],[287409,[304,377]],[398349,[401,321]],
 [468301,[454,237]],[562261,[554,159]],[630200,[644,119]],
 [620162,[624,108]],[486292,[455,201]],[402334,[356,312]],[284373,[266,383]],
 [113396,[182,453]],[77464,[107,506]],[105448,[122,496]],[149490,[154,494]],[174488,[174,493]],
 [157445,[176,465]],[218475,[216,463]],[253495,[258,461]],[273505,[290,466]],[299501,[311,468]],
 [257429,[278,420]],[334442,[314,422]],[403457,[396,433]],[505343,[445,347]],[560289,[489,272]],
 [597254,[546,200]],[654207,[650,123]],
 [188435,[194,453]],[410334,[346,312]],[455286,[406,278]],[628152,[625,103]],[503329,[448,238]],[363353,[354,311]],[440332,[416,288]],
 [172455,[192,446]],[482340,[380,328]],[622180,[628,103]],[635188,[632,106]],[482344,[381,334]],
 [76465,[106,505]],[104446,[131,493]],[148486,[154,489]],[171486,[173,491]],[156438,[180,458]],
 [218471,[226,459]],[253492,[257,457]],[273501,[287,464]],[295499,[306,466]],
 [263426,[268,417]],[331436,[314,418]],[400454,[392,429]],[496343,[438,349]],[557285,[489,272]],[601244,[552,196]],[650206,[646,121]]
])
const openLining=new Map([
 [102528,[183,519]],[124548,[177,561]],[64567,[168,579]],[103611,[154,602]],
 [137658,[196,640]],[166661,[239,652]],[172635,[243,611]],[185612,[275,577]],
 [244550,[305,550]],[283600,[335,540]],[307627,[362,559]],[362601,[389,559]],
 [391557,[398,540]],[422569,[401,564]],[439592,[407,565]],
 [512631,[450,513]],[565603,[541,574]],[581604,[570,568]],[558570,[580,561]],[659600,[584,465]],[690583,[720,510]],
 [186614,[302,557]],[234559,[334,528]],[267587,[395,552]],[224637,[368,578]],[178630,[302,557]]
])
// In the S2 pose the thigh straps sit farther in, the rear calf has
// a pronounced outward arc and the toes are already planted.
const openLeg=new Map([
 [619192,[622,182]],[686209,[665,194]],[651253,[636,272]],[626295,[611,320]],
 [611330,[591,353]],[596394,[574,391]],[591426,[564,412]],[587445,[554,432]],[568473,[540,457]],
 [551499,[534,468]],[529511,[517,471]],[506494,[497,461]],[503478,[485,456]],[520460,[494,436]],[529445,[501,420]],
 [548414,[511,398]],[555373,[530,351]],[563313,[545,317]],[582263,[583,247]],
 [654201,[688,188]],[695211,[735,184]],[705273,[748,225]],[752321,[740,283]],[789376,[736,350]],
 [813414,[732,388]],[831434,[732,430]],[782481,[724,463]],[778485,[714,469]],[745484,[692,463]],
 [725464,[674,452]],[732455,[678,438]],[748438,[683,417]],[693396,[685,361]],[668342,[689,302]],[635245,[692,239]],
 [575279,[592,254]],[603281,[618,259]],[626294,[639,259]],[613339,[613,304]],[580323,[578,303]],[558324,[563,298]],
 [570293,[583,270]],[594293,[618,274]],[623308,[631,273]],[618324,[623,289]],[586310,[597,288]],[562310,[575,284]],
 [591297,[582,270]],[607301,[604,271]],[603318,[596,289]],[585313,[575,286]],[601308,[599,278]],[606309,[601,278]],
 [672319,[691,259]],[700296,[726,259]],[730291,[732,255]],[756332,[740,301]],[720339,[707,306]],[690368,[687,303]],
 [677334,[691,274]],[713307,[726,274]],[741304,[737,271]],[750318,[737,286]],[704333,[713,288]],[684351,[689,288]],
 [715311,[711,274]],[730305,[730,273]],[740318,[729,288]],[722324,[710,288]],[713321,[713,280]],[720318,[715,280]],
 [506476,[505,409]],[536493,[524,414]],[554489,[558,408]],[558499,[530,484]],[531511,[508,534]],[515550,[496,556]],
 [489605,[486,589]],[479630,[480,613]],[450628,[451,613]],[454562,[460,522]],[470518,[485,456]],[486479,[494,436]],
 [725462,[683,408]],[754487,[710,408]],[782478,[732,406]],[749530,[724,499]],[722585,[702,560]],[698623,[696,615]],[666626,[665,615]],
 [670614,[664,581]],[679577,[663,551]],[691501,[664,507]],
 [535499,[516,461]],[765488,[718,459]]
])
const openFar=new Map([
 [692193,[715,114]],[716263,[744,236]],[750324,[761,335]],[766374,[777,404]],[803450,[773,448]],[801470,[772,475]],
 [800488,[817,488]],[771501,[800,500]],[744523,[776,519]],[775513,[815,553]],[800490,[813,576]],
 [825439,[813,334]],[766320,[765,208]],[707212,[739,117]],[690195,[717,125]],[714265,[742,234]],
 [748328,[761,351]],[800470,[775,473]],[761367,[778,386]],[781441,[792,448]],
 [707448,[747,431]],[782458,[814,505]],[791516,[813,576]],[765550,[776,592]],[698572,[708,627]],
 [723260,[721,196]],[758389,[819,329]],[798453,[826,458]],[811506,[816,534]],[775540,[811,577]],
 [738565,[774,591]],[700583,[708,627]],[778462,[769,535]],[718396,[753,487]]
])
const value=(n,k)=>tracks[Math.max(0,Math.min(71,n))][k]
function avg(n,k){
 const a=value(n-1,k), b=value(n,k), c=value(n+1,k)
 return mix(b,mix(a,c,.5),.5)
}
function arc(n,keys) {
 if(n<=keys[0][0])return keys[0][1]
 if(n>=keys.at(-1)[0])return keys.at(-1)[1]
 const i=keys.findIndex(k=>k[0]>n)-1
 const a=keys[i],b=keys[i+1],c=keys[i-1]||a,d=keys[i+2]||b
 const h=b[0]-a[0],t=(n-a[0])/h
 return linear(a[1],b[1],smooth(t))+t*(1-t)*h*((1-t)*(b[1]-c[1])/(b[0]-c[0])-t*(d[1]-a[1])/(d[0]-a[0]))
}
export function dynamics({n,belt,turn}) {
 const body=[belt[0]-300,belt[1]-600]
 const atKey=(name,start,end,completion,gain=1)=>{
   const src=avg(n,name),a=avg(0,name),b=avg(71,name)
   // Correct each landmark to the two character sheets while preserving the
   // measured acceleration, lag and damped oscillation of its own material.
   return add(mix(start,end,completion),scale(dif(src,mix(a,b,completion)),gain*64/45))
 }
 const along=(...knots)=>arc(n,knots)
 const joint=along([0,0],[3,.015],[6,.23],[8,.54],[10,.86],[13,1],[71,1])
 const kneeA=atKey('knee',[514,460],[535,499],joint)
 const kneeB=atKey('farKnee',[717,459],[765,488],joint)
 const waist=dif(body,mix([610,66],[660,168],turn))
 const knee=1-joint
 const d1=dif(kneeA,mix([510,452],[535,499],joint))
 const d2=dif(kneeB,mix([688,453],[765,488],joint))
 const a=along([0,0],[4,.03],[7,.25],[10,.52],[13,.81],[16,.97],[19,1],[71,1])
 const b=along([0,0],[4,.025],[8,.19],[11,.39],[14,.64],[17,.90],[21,1],[71,1])
 const c=along([0,0],[4,.01],[6,.1],[9,.35],[11,.65],[15,.95],[18,1],[71,1])
 const f=along([0,0],[4,.03],[8,.18],[11,.29],[15,.76],[19,1.08],[22,1.20],[28,1.032],[36,.97],[45,1.03],[65,.995],[71,1])
 const flap=along([0,0],[5,.05],[8,.13],[11,.45],[15,.78],[19,1.05],[22,1.15],[26,1],[34,.96],[46,1.02],[71,1])
 const lip=atKey('lip',[148,398],[148,388],c,.64)
 const turnUp=atKey('crest',[243,390],[264,312],c,.68)
 const hem=atKey('low',[106,504],[77,464],a,.88)
 const tip=atKey('tip',[171,490],[174,488],a,.80)
 const roll=atKey('roll',[311,468],[299,501],a,.85)
 const edge=atKey('end',[400,432],[403,457],a,.82)
 const train=atKey('white',[240,660],[166,661],b,.93)
 const bottom=atKey('below',[164,612],[103,611],b,.92)
 const curl=atKey('turn',[261,551],[185,612],b,.88)
 const ripple=atKey('ripple',[339,535],[283,600],b,.79)
 const under=atKey('under',[535,559],[565,603],b,.66)
 const farLag=along([0,0],[5,5],[10,8],[14,14],[19,26],[22,22],[27,-2],[35,-7],[45,5],[57,-3],[71,0])
 const H=dif(hem,[77,464]),T=dif(tip,[174,488]),R=dif(roll,[299,501]),E=dif(edge,[403,457])
 const L=dif(lip,[148,388]),U=dif(turnUp,[264,312])
 const M=dif(train,[166,661]),D=dif(bottom,[103,611]),B=dif(curl,[185,612]),J=dif(ripple,[283,600]),P=dif(under,[565,603])
 const drift=along([0,0],[5,1],[9,-4],[12,2],[15,9],[20,-6],[24,-8],[30,3],[38,-1],[46,.6],[55,-1],[71,0])
 const outer=([x,y])=>{
   const fy=smooth((y-208)/194)
   const fore=mix(H,T,smooth((x-94)/90))
   const crest=mix(L,U,smooth((x-154)/123))
   const control=mix(mix(crest,fore,smooth((y-390)/64)),mix(R,E,smooth((x-260)/135)),smooth((x-164)/125)*smooth((y-307)/119))
   const rX=smooth((x-412)/201)
   const rY=smooth((y-145)/165)
   const anchor=add(body,[-62-13*turn,12-35*turn])
   const attach=dif(anchor,[618,162])
   const inner=mix(attach,add(E,[drift,-drift*.7]),smooth((y-176)/243))
   const level=smooth((y-142)/106)
   const hood=mix(attach,crest,level)
   const side=mix(hood,control,rY)
   const [u,v]=add([x,y],mix(side,inner,Math.max(rX*fy,smooth((x-319)/277))))
   const slope=smooth((y-494)/71)*smooth((218-x)/84)
   const scallop=smooth((y-480)/85)*smooth((177-x)/49)
   return [u+slope*(34*(1-b)+5),v-10*slope*(1-b)-3*scallop]
 }
 // Taper the upper panel down to the original belt plate. The narrow
 // indigo tube below it curls after the upper plane has been checked.
 const kneeShift=(x,y,X,Y)=>{
  const high=1-smooth((y-186)/282)
   const center=mix(d1,d2,smooth((x-609)/56))
  const fall=1-smooth((y-483)/132)
   const [u,v]=add(mix([X,Y],[x,y],linear(joint,turn,high)),scale(mix(center,waist,high),fall))
   return [u-20*high*(1-turn)*smooth((641-x)/27),v+10*high*(1-turn)]
 }
 function at(kind,x,y,X,Y) {
  if(kind==='leg'){
   const target=openLeg.get(x*1000+y)
   const xy=kneeShift(x,y,X,Y)
   return target?mix(target,xy,smooth(n/10)):xy
  }
  if(kind==='front'){
    const target=openFront.get(x*1000+y)
    return target?mix(target,outer([x,y]),smooth(n/10)):outer([x,y])
  }
  if(kind==='deep') {
    const lip=mix(D,M,smooth((x-105)/57))
    const fold=mix(B,J,smooth((x-178)/98))
    const main=mix(mix(lip,fold,smooth((x-150)/65)),P,smooth((x-267)/257))
    const sw=mix(main,[30*(1-f)-8*farLag/4,-48*(1-c)+farLag*.5],smooth((x-555)/187))
    const [u,v]=add([x,y],mix(dif(body,[660,168]),sw,smooth((y-192)/332)))
    const recessed=smooth((x-466)/103)*smooth((y-538)/71)
    const cuff=smooth((173-x)/46)*smooth((y-533)/57)
    const point=[u+63*(1-f)*recessed+15*cuff*(1-b),v-15*recessed*(1-f)]
    const target=openLining.get(x*1000+y)
    return target?mix(target,point,smooth(n/11)):point
  }
  if(kind==='pleat'){
   const near=1-smooth((x-544)/114)
   return add(mix([X+10,Y],[x,y],flap),[near*farLag*(-.82)+drift,farLag*.62])
  }
  // At maximum swing the far hem passes behind the right shin; this is a
  // separate fold and the silhouette must not ride on top of the knee.
  const near=smooth((y-193)/207)
  const result=add(mix([X,Y],[x,y],linear(turn,f,near)),add(scale(waist,1-near),[near*(26*(1-f)-.91*farLag),near*farLag*.66]))
  const target=openFar.get(x*1000+y)
  return target?mix(target,result,smooth(n/10)):result
 }
 return {at,n,body,t:1-turn,turn,knee,atKey,along,farLag,
    hem:at('front',77,464),train:at('deep',166,661),tip,roll,edge,lip,
    kneeA:at('leg',535,499,510,452),kneeB:at('leg',765,488,688,453),
    pulse:clamp(1-f),crest:along([0,12],[5,11],[10,4],[14,13],[20,-5],[28,1],[36,-1],[42,2],[71,0]),
    twist:drift*.026}
}
export function pattern(ink,s,kind) {
 const pt=(x,y,X,Y)=>s.at(kind,x,y,X,Y)
 function line(a,b,...args) {
  const vals=b.match(/-?[.0-9]+/g).map(Number)
  let i=0
  const d=a.replace(/(-?[.0-9]+)[ ,]+(-?[.0-9]+)/g,(_,x,y)=>pt(+x,+y,vals[i++],vals[i++]).join(' '))
  if(i!==vals.length||d.includes('NaN'))throw Error('Pattern mismatch '+a+' / '+b)
  return ink.draw(d,...args)
 }
 return [line,pt]
}
