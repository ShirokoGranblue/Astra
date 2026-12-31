import {add,mix,scale,smooth} from '../../../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {train,skirts,sash} from '../../../../../../attack_3/v001/paint/S1/v007/gown.mjs'
import {sample} from '../../../../../../attack_3/v001/paint/S2/v002/plumes/motion.mjs'
import home from '../../../../../../idle_attack_3/v002/paint/canvas/records/i001.json' with {type:'json'}

const rest=home.rig
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
// Master offsets of the visible lower left hook, turned edge, back lining.
// Source s01_t04. The lining slides behind the boot from 014 to 024.
const hems=[
 [0,0,0,0,0,0,0],[6,0,0,0,0,0,0],
 [7,15,26,25,25,24,22],[8,32,45,46,40,48,35],
 [9,48,63,65,52,69,46],[11,70,81,94,69,102,59],
 [13,91,99,126,76,134,59],[16,111,113,153,81,157,60],
 [18,114,115,158,82,164,59],[20,109,115,155,81,161,58],
 [22,96,108,144,78,151,57],[24,77,96,126,70,136,55],
 [26,52,84,101,60,117,51],[28,30,65,77,49,92,44],
 [30,13,48,54,41,68,36],[32,3,36,33,25,47,29],
 [34,-14,18,13,13,23,17],[36,-22,3,-5,-1,0,5],
 [38,-28,-10,-16,-12,-14,-5],[41,-31,-26,-28,-23,-31,-21],
 [44,-29,-33,-33,-29,-36,-26],[47,-24,-30,-28,-27,-33,-25],
 [50,-13,-18,-19,-18,-22,-18],[53,-4,-6,-7,-7,-8,-6],
 [56,0,0,0,0,0,0],[63,1,1,1,1,1,1],[71,0,0,0,0,0,0]
]
// Far white corner, turned violet pleat and central slip have separate delays.
const far=[
 [0,0,0,0,0,0,0],[6,0,0,0,0,0,0],
 [7,20,-9,23,-4,14,4],[8,48,-22,49,-12,33,8],
 [9,66,-39,80,-25,52,12],[11,96,-65,114,-43,82,10],
 [13,117,-92,146,-56,102,3],[16,135,-117,178,-67,119,-9],
 [18,142,-129,187,-73,125,-18],[20,143,-131,193,-73,123,-22],
 [22,140,-124,189,-70,118,-22],[24,129,-109,182,-61,108,-17],
 [26,118,-94,164,-52,94,-13],[28,105,-77,136,-36,79,-5],
 [30,94,-61,105,-23,60,2],[32,72,-41,83,-11,37,6],
 [34,54,-30,65,-3,20,7],[37,28,-18,45,7,1,4],
 [40,4,-7,16,11,-12,1],[43,-11,0,-4,4,-20,-3],
 [47,-20,6,-23,-1,-21,-5],[50,-15,4,-18,-1,-14,-4],
 [54,-3,1,-5,0,-5,-1],[58,0,0,0,0,0,0],[71,0,0,0,0,0,0]
]
// Offsets across the two openings measured at the knee. The inside seam
// stays over the thigh, even as the lower hook swings past the rear boot.
const gaps=[
 [6,0,0],[9,0,-2],[11,-11,-13],[14,-35,-31],[18,-54,-44],
 [21,-59,-48],[24,-58,-47],[28,-54,-43],[32,-45,-34],
 [35,-33,-24],[37,-24,-19],[40,-10,-11],[43,-2,-3],[47,0,0]
]
// Suspended blue jewel and the two white pendants, relative to the home cel.
const drops=[
 [0,0,0,0,0,0,0],[6,0,0,0,0,0,0],[7,12,3,2,4,0,1],
 [8,18,3,3,7,0,1],[10,22,2,1,11,-4,-1],[12,22,0,-1,12,-8,-3],
 [15,18,-2,-5,13,-11,-5],[18,11,-2,-8,15,-14,-7],
 [21,-3,0,-8,15,-15,-7],[24,-20,3,-8,14,-14,-6],
 [27,-32,4,-7,12,-12,-4],[31,-45,5,-6,8,-8,-2],
 [35,-49,4,-5,6,-5,1],[38,-49,1,-5,4,-3,2],
 [42,-42,-2,-4,1,-1,1],[46,-30,-2,-3,0,1,0],[50,-16,0,-2,-1,1,0],
 [54,-2,0,0,0,0,0],[57,0,0,0,0,0,0],[71,0,0,0,0,0,0]
]

export function drawTrain(ink,n,rig){
 const [,,tx,ty,lx,ly]=sample(hems,n)
 const [cornerX,cornerY,rx,ry,ix,iy]=sample(far,n)
 const p={...rest,belt:rig.belt,
  skirt_l_back:add(rest.skirt_l_back,[tx,ty]),inner_tip:add(rest.inner_tip,[ix,iy]),
  skirt_r_back:add(rest.skirt_r_back,[rx*.74+cornerX*.07,ry*.84+cornerY*.13]),
  back_train:add(rest.back_train,[ix*.71,iy*.45])}
 // At the turned hem the under-layer shows past the dark return. Carry its
 // white corner and curled shadow independently, keeping the seam at 521.
 const slip=(x,y)=>{
   // At full flare the folded-back panel must continue under the upright
   // outer edge. Keep the turn at (521,1246) and deepen the previous arc.
   const sweep=(x===556&&y===1011)?-.22*tx:(x===692&&y===941)?-.045*tx:0
   return add([sweep,0],scale([lx-tx,ly-ty],smooth((y-1135)/142)*smooth((x-521)/78)))
 }
 const layer={...ink,pen:fn=>ink.pen((x,y)=>add(fn(x,y),slip(x,y)))}
 train(layer,p)
 const hem=mix(p.skirt_l_back,p.back_train,smooth((592-614)/208))
 return {root:add([870,683],mix(p.belt,p.back_train,smooth(18/481))),tip:add(add([592,1283],hem),slip(592,1283))}
}

export function drawSkirts(ink,n,rig){
 const base=sub(rig.belt,rest.belt)
 const [hx,hy,tx,ty]=sample(hems,n)
 const [rx,ry,vx,vy]=sample(far,n)
 const [,,px,py,qx,qy]=sample(drops,n)
 const [inside,bow]=sample(gaps,n)
 const p={...rest,waist_l:add(rest.waist_l,base),waist_r:add(rest.waist_r,base),
  ribbon_l:add(rest.ribbon_l,[px,py]),ribbon_r:add(rest.ribbon_r,[qx,qy])}
 // Each gold border and its fabric face share the same Bezier handles. The
 // fold passing behind the hand opens more slowly than the hanging corner.
 function near(x,y){
  const u=smooth((y-685)/489),v=smooth((y-1158)/86)
  const w=smooth((x-493)/310)
  const hook=mix([hx,hy],[hx*.53,hy*.22],w)
  const wave=scale([-.21*hx,.15*hy],smooth((y-813)/176)*smooth((1166-y)/118)*smooth((681-x)/128))
  const hookEdge=1-smooth((y-1094)/67)*smooth((611-x)/118)
  const joint=inside*(.45+.55*smooth((x-506)/200))*smooth((y-675)/251)*smooth((1213-y)/99)*hookEdge
  return add(mix(base,mix(hook,[tx,ty],v),u),add(wave,[joint,0]))
 }
 function distant(x,y){
  const w=smooth((1100-x)/94)*smooth((y-1070)/155)
  const turn=mix([rx,ry],[vx,vy],w)
  const z=Math.max(0,Math.min(1,(y-687)/492))
  return add(mix(base,turn,z*(1+.20*(1-z))),[bow*4*z*(1-z),0])
 }
 let index=0
 const cloth={...ink,pen:fn=>{
   const left=index++===0
   const curve=ink.pen((x,y)=>{
    const shift=fn(x,y)
    if(left){
      // The outer piping has a longer cubic than the seam. Let its two
      // handles bow in over the inner edge of the opening on the recoil.
      const trim=(x===816&&y===915)?.22:(x===850&&y===809)?.04:0
      return add(add(shift,near(x,y)),[trim*inside,0])
    }
    // Remove the native waist contribution before laying in this action's arc.
    return add(sub(shift,scale(base,1-smooth((y-687)/174))),distant(x,y))
   })
   if(!left&&n>6&&n<55){
    // The turning hem is normally hidden by the cape. Its back seam is
    // exposed as the cape lifts away, in front of the tail.
    curve('M1006 770 Q1076 833 1114 913 Q1122 945 1105 986 Q1057 973 1006 770Z','#574c87')
    curve('M1073 848 Q1107 888 1116 945 L1080 926Z','#665a9c')
   }
   return curve
 },star:(x,y,r,w,a,...args)=>{
   const left=x<900, delta=left?near(x,y):distant(x,y)
   const corner=left&&y>1040?inside/56:0
   ink.star(x+delta[0]-7*corner,y+delta[1]+9*corner,r,w,a-(left?hx/515:rx/488),...args)
 }}
 skirts(cloth,p)
 const tip=mix(rest.skirt_l_elbow,rest.skirt_l_tip,smooth(108/112))
 return {root:add(add([865,675],rest.skirt_l_upper),base),tip:add(add([491,1163],tip),near(491,1163)),
  farTip:add(add([1100,1181],rest.skirt_r_tip),[rx,ry]),ribbonL:add([822,938],p.ribbon_l),ribbonR:add([1002,941],p.ribbon_r)}
}

export function drawSash(ink,n,rig){
 const base=sub(rig.belt,rest.belt),[sx,sy]=sample(drops,n)
 const offset=[sx,sy]
 const p={...rest,belt:rig.belt,
  sash:add(rest.sash,mix(base,offset,.74)),sash_tip:add(rest.sash_tip,offset),
  skirt_l_upper:add(rest.skirt_l_upper,base),waist_l:add(rest.waist_l,base),waist_r:add(rest.waist_r,base)}
 const angle=-Math.atan2(sx-base[0],328)
 sash({...ink,gem:(x,y,w,h,a)=>ink.gem(x,y,w,h,a+(y>900?angle:0)),
  star:(x,y,r,w,a)=>ink.star(x,y,r,w,a+angle)},p)
 return {root:add([922,668],p.belt),tip:add([927,984],p.sash_tip)}
}
