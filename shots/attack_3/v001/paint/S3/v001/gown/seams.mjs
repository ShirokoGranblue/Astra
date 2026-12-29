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
 [618163,[632,101]],[480329,[382,216]],[325227,[420,285]],[265307,[342,306]],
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
 [273352,[252,398]],[267425,[265,405]],[384403,[377,388]],[431372,[419,383]],
 [148388,[148,398]],[152318,[217,350]],[262341,[302,321]],[360325,[352,312]],
 [396366,[378,331]],[158452,[165,464]],[145431,[141,419]],
 [622162,[628,103]],[495289,[413,228]],[359319,[389,296]],[281349,[316,323]],[166310,[150,363]],
 [169326,[167,383]],[223369,[213,379]],[294414,[311,385]],[404355,[404,323]],
 [150385,[148,396]],[170324,[168,379]],[223366,[213,375]],[287409,[304,377]],[398349,[401,321]],
 [468301,[454,237]],[562261,[554,159]],[630200,[644,119]],
 [620162,[628,103]],[486292,[417,250]],[402334,[408,272]],[284373,[272,356]],
 [113396,[197,444]],[77464,[106,504]],[105448,[129,496]],[149490,[154,494]],[174488,[174,493]],
 [157445,[181,462]],[218475,[224,462]],[253495,[260,463]],[273505,[288,466]],[299501,[311,468]],
 [257429,[265,421]],[334442,[341,424]],[403457,[400,432]],[505343,[452,324]],[560289,[512,249]],
 [597254,[565,175]],[654207,[662,113]],
 [188435,[194,453]],[410334,[346,312]],[455286,[406,278]],[628152,[625,103]],[503329,[448,238]],[363353,[354,311]],[440332,[416,288]],
 [172455,[192,446]],[482340,[380,328]],[622180,[628,103]],[635188,[632,106]],[482344,[381,334]],
 [76465,[106,505]],[104446,[131,493]],[148486,[154,489]],[171486,[173,491]],[156438,[180,458]],
 [218471,[226,459]],[253492,[257,457]],[273501,[287,464]],[295499,[306,466]],
 [263426,[269,420]],[331436,[335,418]],[400454,[396,428]],[496343,[446,316]],[557285,[510,245]],[601244,[571,170]],[650206,[662,109]]
])
const openLining=new Map([
 [102528,[183,519]],[124548,[177,561]],[64567,[168,579]],[103611,[154,602]],
 [137658,[211,644]],[166661,[239,652]],[172635,[246,613]],[185612,[265,593]],
 [244550,[315,559]],[283600,[339,540]],[307627,[366,559]],[362601,[390,558]],
 [391557,[398,540]],[422569,[401,564]],[439592,[407,565]],
 [512631,[437,511]],[565603,[538,583]],[581604,[579,570]],
 [186614,[302,557]],[234559,[334,528]],[267587,[395,552]],[224637,[368,578]],[178630,[302,557]]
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
  if(kind==='leg')return kneeShift(x,y,X,Y)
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
  return add(mix([X,Y],[x,y],linear(turn,f,near)),add(scale(waist,1-near),[near*(26*(1-f)-.91*farLag),near*farLag*.66]))
 }
 return {at,n,body,t:1-turn,turn,knee,atKey,along,farLag,hem,train,tip,roll,edge,lip,kneeA,kneeB,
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
