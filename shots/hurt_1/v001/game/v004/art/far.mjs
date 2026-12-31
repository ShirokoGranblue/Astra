// The hand and the mantle are drawn on the same four bone tracks as hurt v004.
// Positions are in the original 2048 canvas, before bone-local rasterisation.
import {readFileSync} from 'node:fs'
import {createCanvas,ImageData,Path2D,add,mix,scale,smooth} from '../../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {mantle as coat} from '../../../../../attack_3/v001/paint/S1/v007/actor.mjs'
import {mantle as hand} from '../../../../../idle_attack_3/v002/paint/mantle.mjs'
import {rigFor} from '../../../../../idle_attack_3/v002/paint/rig.mjs'

const native=createCanvas(2048,1536)
const raw=readFileSync(new URL('../../../../../attack_3/v001/paint/S1/v008/lock/0026.rgba',import.meta.url))
native.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw),2048,1536),0,0)
const base=rigFor('idle',1,1)
const {frames}=JSON.parse(readFileSync(new URL('../../../paint/full/v004/run01/model.json',import.meta.url)))
const sub=([x,y],[a,b])=>[x-a,y-b]
const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
const angle=([x,y])=>Math.atan2(y,x)
const rest=frames[55].j
const forearm=angle(sub(rest.LeftHand,rest.LeftElbow))
const restTurn=Math.atan2(base.rig.elbow[0]-base.rig.hand[0],118)
const skip=()=>{}

// The upper arm is painted behind the silk. The bent elbow, the underarm
// shade and the inside of the cuff are exposed progressively by the lift.
function lining({pen,grad,within},m){
 const {sL,eL,hand:h}=m
 const arm=angle(sub(eL,sL)),fore=angle(sub(h,eL))
 const map=(x,y)=>{
   const p=y<106?mix(sL,eL,y/106):mix(eL,h,(y-106)/94)
   return add(p,rot([0,-x],arm+(fore-arm)*smooth((y-70)/70)))
 }
 const q=pen((x,y)=>sub(map(x,y),[x,y]))
 const form=q('M-24 0 Q-26 42 -18 92 Q-20 106 -16 120 L-15 155 Q-8 162 16 156 L18 111 Q23 62 26 0 Q0 -13 -24 0Z',grad(...map(-22,93),...map(21,93),'#eee4ee','#f6edf4','#e4d7e9'),'#ae9fbb',1)
 within(form,()=>{
  q('M-30 0 L29 0 L24 38 L3 53 Q-21 63 -30 92Z','#d9cde3')
  q('M-24 64 Q-22 33 12 32 L-8 71 L-17 102Z','#ebe0ed')
  q('M17 39 Q11 97 16 110 Q11 146 8 156 L23 169 L27 48Z','#c9bbd4')
  q('M-21 99 Q-3 89 13 108 Q-9 95 -21 104Z M-18 111 Q-13 108 -6 110 L-19 114Z','#c6b6ce')
 })
}

// A separate turned hem opens from underneath the lavender cloth. Its
// lowest edge remains behind the piped facing at the neutral pose.
function facing({pen,grad,within},m,t){
 const map=(x,y)=>{
  const k=smooth((y-689)/273)
  const inset=(1-smooth((y-710)/134))*t
  return add(mix(m.rig.belt,[39*t,-39*t],k),[-22*inset,-12*inset])
 }
 const q=pen(map)
 const lower=(x,y,dx,dy)=>[x+dx*t,y+dy*t]
 const front=q('M985 702 C1012 790 1058 848 1093 864 Q'+lower(1137,920,15,5)+' '+lower(1146,990,13,17)+' Q'+lower(1118,967,2,15)+' '+lower(1086,957,5,18)+' C1051 891 1026 854 '+lower(1008,815,-18,7)+'Z',
  grad(1044,801,1098,947,'#e8ddee','#f7eef6','#eee3ed'),'#b8abca',1)
 within(front,()=>{
  q('M970 711 Q1009 811 1091 863 L1117 903 Q1058 864 1038 853 L982 809Z','#d6cbe2')
  q('M1004 784 Q1038 863 1103 882 M1026 823 C1071 919 1145 962 1154 963 C1114 916 1081 945 1120 956 Q1130 957 1126 944 M1090 923 C1075 904 1061 930 1087 936 Q1117 948 1114 937 M1139 966 Q1123 972 1148 981',null,'#f9cfa7',3.15)
 })
}

// Endpoints of the lifted cubic outline in the same order as actor.mantle.
const lifted=[[902,543],[948,551],[1015,563],[1058,610],[1096,659],[1071,655],[1063,668],
 [1116,724],[1212,790],[1281,843],[1124,846],[1090,817],[1059,782],[1013,713],[963,633],[902,543]]
function silk(ink,m,t){
 const drift=sub(m.sL,rest.LeftShoulder)
 const trim=(x,y)=>[x+drift[0]*(1-smooth((x-970)/110))+9*t,y+drift[1]+t*(10-50*smooth((y-570)/104))]
 let piping
 const fold=(x,y)=>{
   const k=smooth((y-695)/327), u=smooth((y-710)/105)
   const d=scale(drift,1-smooth((x-980)/92))
   return [x+d[0]+t*(9+112*k),y+d[1]-t*(39+121*k+17*u)]
 }
 coat({...ink,cel:skip,grad:(x,y,u,v,...colors)=>ink.grad(x+drift[0],y+drift[1],u+123*t,v-174*t,...colors),
  pen:flow=>(path,...style)=>{
    const outer=path.startsWith('M951 561'),rim=path.startsWith('M970 569')||path.startsWith('M979 603')
    const facing=/^M(1020 793|1032 806|1069 859|1069 882|1068 887|1087 913|979 678|984 689|1035 801)/.test(path)
    let n=0
    const shape=ink.pen((x,y)=>{
      const origin=flow(x,y)
      let dst
      if(outer){
        const peak=lifted[n++]
        dst=mix([x,y],peak,t)
        const w=1-smooth((x-970)/101)
        dst=add(dst,scale(add(drift,[55.36*t,.42*t]),w))
      }else if(rim)dst=trim(x,y)
      else if(facing)dst=add([x,y],mix(drift,[39*t,-39*t],smooth((y-689)/273)))
      else dst=fold(x,y)
      return add(sub(dst,[x,y]),scale(origin,1-t))
    })(path,...style)
    if(path.startsWith('M970 569'))piping=shape
    return shape
  },
  star:(x,y,r,w,a)=>{
    const top=y<800
    ink.star(...mix([x,y],top?[1036,687]:[1136,789],t),r-(top?1:2)*t,w,a-.1*t)
    if(!top){
      const k=smooth((t-.5)/.45)
      if(k>.001){
        ink.star(...mix([x,y],[1191,798],t),18*k,13*k,-.27)
        ink.star(...mix([x,y],[1081,782],t),16*k,12*k,.08)
      }
    }
  },
  gem:(x,y,w,h,a)=>{
    const high=y<750
    const p=high?mix([x,y],[986,634],t):add([x,y],mix(drift,[39*t,-39*t],smooth((y-689)/273)))
    ink.gem(...p,w,h,a-(high?.6:.38)*t)
  }
 },base.rig,native)
 return piping
}

// Solve the S1 sleeve pivot from the actual elbow and wrist. The hand has
// its own roll, independent of the decorated cuff. Keep the original four
// masks, thumb, fingers, overlap fill and seam at the idle endpoint.
function glove(ink,m,piping){
 const swing=angle(sub(m.hand,m.eL))-forearm
 const turn=restTurn+swing
 const free=rot(base.p.free,swing)
 const delta=sub(sub(sub(m.hand,[1094,817]),rot([-8,-48],turn)),free)
 const elbow=add(delta,[118*Math.tan(turn),0])
 const socket=add([1068,714],mix(base.rig.shoulder_r,base.rig.cape_trim,.5))
 const shift=sub(add(m.hand,rot(sub(socket,rest.LeftHand),swing)),[1068,714])
 const rig={...base.rig,hand:delta,elbow,shoulder_r:shift,cape_trim:shift}
 const p={...base.p,free,fingers:base.p.fingers+m.palmTurn-swing}
 // The upper piping is the only part of the mantle in front of the cuff.
 const cut=new Path2D()
 cut.rect(800,400,620,760)
 cut.addPath(piping)
 ink.g.save()
 ink.g.clip(cut,'evenodd')
 hand({...ink,within:skip,pen:()=>skip,star:skip,gem:skip},rig,native,p)
 ink.g.restore()
}

export function far(m,paint){
 const t=(frames[m.n].j.MantleTip[0]-1158)/123
 paint('IvorySleeve','LeftElbow',[-209,-221,427,448],ink=>lining(ink,m))
 paint('LowerDrape','Pelvis',[-90,-102,512,541],ink=>facing(ink,m,t))
 let piping
 paint('MantleSilk','Mantle',[-130,-110,576,692],ink=>{piping=silk(ink,m,t)})
 paint('OpenHand','LeftHand',[-145,-140,304,329],ink=>glove(ink,m,piping))
}
