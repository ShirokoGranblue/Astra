// Chin-local landmarks for A, K07 and the flexed three-quarter K09.
// The top of the collar follows the neck. Its lower opening stays on the clasp.
import {mix,smooth} from '../../S1/v007/ink.mjs'
import {curve} from '../v002/pose.mjs'
const at=(p,x,y)=>[p[0]+x,p[1]+y]
export function layout(p,H,C){
 const t=p.turn
 const h=(x,y,u,v)=>at(H,x+(u-x)*t,y+(v-y)*t)
 const press=smooth((18-(C[1]-H[1]))/7)*t
 const back=h(-59,-38,-62,-43),jaw=h(-13,-14,-19,-17)
 const nape=at(h(-55,1,-76,-14),0,-press*2)
 const throat=at(h(-15,3,-37,0),0,-press*2)
 const opening=at(throat,-11+3*t,2-t)
 const point=at(C,-2+5*t,1-3*t)
 return {h,t,back,jaw,nape,throat,opening,point}
}
export function neck(ink,p,H,C){
 const {draw,within,grad}=ink
 const {h,t,back,jaw,nape,throat,opening,point}=layout(p,H,C)
 // The far lock rolls in behind the jaw. Leave the underside of the chin free.
 const drag=curve(p.n,[[0,0],[5,0],[9,2],[12,4],[15,1],[19,-3],[28,1],[38,-.45],[50,.2],[71,0]])
 const low=at(C,14+drag-6*t,41+9*t)
 const arc=h(0,-6,-4,-6)
 const hair=draw('M'+at(C,-74,7)+' Q'+h(-75,-12,-88,-16)+' '+at(back,-6,-14)+' L'+h(-11,-40,-13,-42)+' Q'+h(4,-20,-10,-27)+' '+arc+' C'+h(6,11,-6,23)+' '+at(low,20,-6)+' '+low+' L'+at(C,-15,25)+'Z',grad(...back,...low,'#ae9ec5','#9486ac','#c5bad9'),'#a895b7',.85)
 within(hair,()=>{
  draw('M'+back+' Q'+at(throat,3,7)+' '+at(arc,6,9)+' Q'+at(throat,-5,15)+' '+at(C,0,22)+'Z','#88769e')
  draw('M'+at(arc,-4,-4)+' C'+at(arc,-4,17)+' '+at(low,-16,-3)+' '+at(low,-29,6)+' Q'+at(low,1,5)+' '+at(arc,2,9)+'Z','#bbaece')
  draw('M'+at(arc,-5,3)+' Q'+at(arc,-9,21)+' '+at(low,-15,1)+' Q'+at(arc,-6,21)+' '+at(arc,-5,3)+'Z','#dfd1e8')
 })
 // Ear, nape and submental plane. No skin extends below the collar stand.
 const end=at(throat,-1,6)
 const skin=draw('M'+back+' Q'+h(-57,-16,-66,-24)+' '+at(nape,-2,3)+' Q'+at(nape,17,3)+' '+at(opening,1,12)+' L'+end+' C'+at(throat,0,-7)+' '+h(-16,-8,-25,-8)+' '+jaw+' L'+h(-20,-41,-24,-45)+'Z',
  grad(...back,...throat,'#d99e99','#edafa5','#f0b9ac'),'#ba888b',.93)
 within(skin,()=>{
  draw('M'+back+' L'+at(jaw,7,-5)+' Q'+at(jaw,-1,7)+' '+at(jaw,-5,8)+' Q'+h(-38,-10,-49,-13)+' '+at(back,1,9)+'Z','#ca858570')
  draw('M'+back+' Q'+h(-54,-21,-56,-20)+' '+at(nape,13,3)+' L'+at(nape,-5,8)+'Z','#bd78833d')
  draw('M'+at(nape,9,2)+' Q'+at(nape,9,-8)+' '+at(back,3,6)+' L'+at(nape,18,6)+'Z','#ffe0c44c')
  draw('M'+at(opening,-6,-4)+' Q'+at(throat,-4,-3)+' '+at(jaw,-3,1)+' Q'+at(throat,-4,-12)+' '+end+' L'+at(opening,-2,10)+'Z','#ffe0c952')
 })
 // Dark fitted collar. The gold binding curves around the side plane and
 // the far half becomes a very short return as the chin dips over the rim.
 const seam=at(nape,18,-2+8*t)
 const lip=at(throat,1-2*t,1)
 const near=at(opening,-3,0)
 const base=at(C,-34-4*t,5)
 const rear=at(nape,-4,1)
 const facing=at(C,11,2)
 const top='M'+rear+' Q'+seam+' '+near
 const notch=top+' C'+at(opening,4,1)+' '+at(point,-6+9*t,-11)+' '+point+' C'+at(point,0, -10+4*t)+' '+at(throat,-7,2)+' '+lip
 const panel=draw(notch+' Q'+at(lip,-2,8)+' '+facing+' Q'+at(C,-9,14)+' '+base+' Q'+at(rear,-13*t,11)+' '+rear+'Z',
    grad(...rear,...lip,'#45394f','#584c64','#44374e','#3f364e'),'#8e7187',1)
 within(panel,()=>{
  draw('M'+at(rear,-4,0)+' Q'+at(nape,5,10)+' '+at(base,11,2)+' L'+at(base,-12,2)+'Z','#382d45')
  draw('M'+at(nape,8,0)+' Q'+at(nape,14,15)+' '+at(base,11,0)+' L'+at(base,20,3)+' Q'+at(nape,19,11)+' '+at(nape,18,0)+'Z','#83738b48')
  draw('M'+at(base,-8,-4)+' Q'+at(C,-21,-11)+' '+at(C,-4,1),null,'#e5b181',2.4)
  draw('M'+at(base,-8,-5)+' Q'+at(C,-21,-12)+' '+at(C,-4,0),null,'#ffe2ae',.85)
 })
 draw(notch,null,'#b5816e',3.75)
 draw(notch,null,'#f6c389',2.7)
 draw(top,null,'#ffe6ba',1)
 draw('M'+at(lip,0,0)+' Q'+at(lip,-2,8)+' '+facing,null,'#dcac7b',1.65)
 for(const f of [.48,.76]){
  const pos=mix(mix(rear,seam,f),mix(seam,near,f),f)
  const dot=at(pos,-1-t,7.1)
  draw('M'+at(dot,0,-1.7)+' l1.25 1.7 -1.25 1.6 -1.25 -1.6Z','#e6bb91')
 }
}
