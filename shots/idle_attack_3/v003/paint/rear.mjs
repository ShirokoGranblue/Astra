import {add,mix,smooth} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {wings,tail} from '../../../attack_3/v001/paint/S1/v007/rear.mjs'
import {hair as resting} from '../../../attack_3/v001/paint/S1/v007/hair.mjs'
import {hair,wing} from '../../../attack_3/v001/paint/S1_S4/v011/follow.mjs'
import {library} from '../../../attack_3/v001/paint/S1_S4/v009/motion.mjs'
const {neck4,rig:wingPose,wing4,dragon}=await library('./motion.mjs',s=>s
 .replace('tail(ink,{belt:root','return {belt:root').replace('tail_tip:control(4,4.25)})','tail_tip:control(4,4.25)}')
 +'\nexport {neck4,rig,wing4,dragon}')
// Solve the dorsal row and the two etched scale patterns on the same
// cross-sections. Opening a ridge moves its apex and shortens its shadow.
const {tail:sweep}=await library('../../S4/v010/tail.mjs',s=>s
 .replace('for(let j=15;j>=0;j--){',`const r=p.roll,L=(a,b)=>a+(b-a)*r,c=p.hue
 const first=draw
 for(let j=15;j>=0;j--){
  const d1=54+j*23,f=1-r*smooth((d1-dist*.67+5)/9)
  const D=(d,l,v)=>first(d,l,v,L(1.16,.9))`)
 .replace('import {mix}', 'import {mix,smooth}')
 .replace('const d=dist*u','const d=L(dist*u,d1)')
 .replace('const w=dist*(.036-.019*u)','const w=L(dist*(.036-.019*u),19)')
 .replace("draw('M'+pt(d-w,.78)+' Q'+pt(d-.215*w,h+.048)+' '+pt(d+.86*w,h-.071)+' Q'+pt(d+1.1*w,h-.117)+' '+pt(d+.27*w,.79)+'Z','#c1b6d2','#b7aaca89',1.16)",
 `const apex=z=>.62+f*(z-.62)
  D('M'+pt(d-w,.78)+' Q'+pt(d+L(-.215*w,1),apex(h+L(.048,0)))+' '+pt(d+L(.86*w,21),apex(h-L(.071,.22)))+' Q'+pt(d+L(1.1*w,26),apex(L(h-.117,.97)))+' '+pt(d+L(.27*w,10),L(.79,.75))+'Z',c('c1b6d2','d5c8e3',r),c('b7aaca89','ac9fbeff',r))
  if(r>.995)continue`)
 .replace("pt(d-.19*w,h+.055)","pt(d-.19*w,apex(h+.055))").replace("pt(d+.8*w,h-.093)","pt(d+.8*w,apex(h-.093))")
 .replace("pt(d-.145*w,h+.041)","pt(d-.145*w,apex(h+.041))").replace("pt(d+.69*w,h-.104)","pt(d+.69*w,apex(h-.104))")
 .replace("'#d9cfe7')","c('d9cfe7ff','d9cfe700',r))").replace("'#f3e9f571',1.75","c('f3e9f571','f3e9f500',r),1.75*(1-r)")
 .replace("'#ece3f0','#eee5f2','#e7ddef'),'#b6a8ce6c',1.05","c('ece3f0','ede4f2',r),c('eee5f2','ece4f5',r),c('e7ddef','e5def2',r)),c('b6a8ce6c','afa0c4ff',r),L(1.05,1.1)")
 .replace(".65,1),'#ded5ea'", "L(.65,.52),1),c('ded5ea','d7cce6',r)")
 .replace(".926,1),'#d1c6e1'", "L(.926,.84),1),c('d1c6e1','c8bcdc',r)")
 .replace("-1,-.64),'#d1c6e1'", "-1,L(-.64,-.8)),c('d1c6e1','dcd1ea',r)")
 .replace("-1,-.84),'#c6bada5c'", "-1,-.84),c('c6bada5c','c6bada00',r)")
 .replace("const w=.49+.96*fade", "const w=(.49+.96*fade)*(1-r)")
 .replace("dir===-1?'#cabddd48':'#fff9fa74'", "dir===-1?c('cabddd48','cabddd00',r):c('fff9fa74','fff9fa00',r)")
 .replace("draw(stripe(-.54,-.36),'#fff2f622')",`for(let d=26;d<dist*.77;d+=Math.max(14,30-16*d/dist)){
    for(const flip of [-1,1]){
     const width=Math.min(54,1.36*(path.find(q=>q.d>=d)?.w||2))
     let line=''
     for(let i=0;i<=24;i++){
      const t=i/24
      line+=(i?' L':'M')+pt(d+(t-.5)*width,Math.sin(Math.PI*(t-.5))*flip)
     }
     if(r>0)draw(line,null,'#c9bbd9',1.1*r)
    }
   }
   draw(stripe(L(-.54,-.6),L(-.36,-.46)),c('fff2f622','fffbff4f',r))`)
 .replace('const h=1.32-.023*u-Math.max(0,u-.42)*.315','const h=(1-p.roll)*(1.32-.023*u-Math.max(0,u-.42)*.315)+p.roll*(1.52-Math.max(0,d/dist-.39)*.76)'))
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const hue=(a,b,t)=>'#'+a.match(/../g).map((c,i)=>Math.round(parseInt(c,16)*(1-t)+parseInt(b.slice(i*2,i*2+2),16)*t).toString(16).padStart(2,'0')).join('')
const coords=/(-?[.0-9]+)[ ,]+(-?[.0-9]+)/g
function lag(ink,phase,k,s4,rig){
 // Both drawings use the same 40 lock paths. Re-aim each control point
 // along its arc. The strand over the ear reaches rest before the bottom curls.
 let atRest
 resting({...ink,within:(_,f)=>f(),pen:fn=>{atRest=fn;return ()=>{}}},rig)
 const nib={...ink,pen:motion=>ink.pen((x,y)=>{
   const bottom=smooth((y-490)/260)
   const t=smooth((k-72-bottom*2)/(12+bottom))
   const travel=motion(x,y)
   return mix(travel,atRest(x,y),t)
  })}
 hair(nib,phase,4,s4.head,k+18)
}
// Cubic equivalent of the idle wing borders and first two finger ribs.
// Each station consists of one contour, a single shadow and its spars.
const outline=[
 [[687,502],[585,533],[484,613],[439,814],[456,730],[532,648],[552,727],[558.67,685.67],[578.67,660.33],[612,651],[625.33,627],[654,617],[698,621],[730,557],[733,522],[687,502]],
 [[1026,476],[1082,493],[1163,638],[1178,782],[1155,716],[1087,623],[1072,711],[1057,673],[1033,649.33],[1001,640],[996,627],[991,614],[986,601],[1037,579],[1073,536],[1026,476]]
]
const veins=[
 [[[634,517],[576,567],[539,658],[551,726],[550,641],[578,571],[634,517]],[[637,523],[616,535],[577,588],[608,651],[600,603],[606,561],[637,523]]],
 [[[1026,476],[1063,537],[1075,591],[1072,711],[1086,607],[1069,530],[1026,476]],[[1028,474],[1057,532],[1052,575],[1016,604],[1063,576],[1057,524],[1028,474]]]
]
function membranes(ink,s4,k,rig){
 const pair=wingPose(s4)
 pair.near=wing(k+18)
 if(k>=86){wings(ink,rig);return}
 const t=smooth((k-71)/14)
 let side=1,ix=0
 function draw(d,fill,line,width){
   if(t===0)return ink.draw(d,fill,line,width)
   const id=ix++
   const near=!side
   const target=outline[side],rib=veins[side]
   const socket=near?rig.hair_loop:rig.shoulder_r
   const tip=near?rig.wing_l:rig.wing_r
   function aim([x,y]){
     const w=near?smooth((706-x)/255)*.50+smooth((y-518)/251)*.50:smooth((x-1022)/134)*.53+smooth((y-480)/267)*.47
     return add([x,y],mix(socket,tip,w))
   }
   function redraw(to){
    const from=Array.from(d.matchAll(coords),m=>[+m[1],+m[2]])
    if(from.length!==to.length)throw Error('rib '+id+' '+from.length)
    const at=to.map((dest,j)=>mix(from[j],aim(dest),t))
    let j=0
    d=d.replace(coords,()=>at[j++].join(' '))
    if(near&&(id===0||id===7||id===10)){
      // Split the last span at the tangent where the tip curls downward.
      const [a,b,c,e]=from
      const cut=(x,y)=>mix(x,y,.81)
      const x=cut(a,b),y=cut(b,c),z=cut(c,e),u=cut(x,y),v=cut(y,z)
      const first=[a,x,u,cut(u,v),v,z,e],last=[[687,502],[584,533],[488,626],[454,739],[443.333,769.667],[438.333,794.667],[439,814]]
      const q=last.map((p,i)=>mix(first[i],aim(p),t).join(' '))
      d='M'+q[0]+' C'+q.slice(1,4).join(' ')+' C'+q.slice(4).join(' ')+d.slice(d.indexOf(at[3].join(' '))+at[3].join(' ').length)
    }
    if(id===7&&!near){
      const M=(v,p)=>mix(v,aim(p),t)
      const a=M(from[0],[1026,476]),b=M(from[1],[1110.67,548]),c=M(from[2],[1163.33,648.33]),e=M(from[3],[1184,777])
      d='M'+a+' C'+b+' '+c+' '+e+' C'+at.slice(4,7).join(' ')+'Z'
    }
   }
   const origin=near?pair.near:pair.far
   const pull=(x,y)=>ink.grad(...mix(origin.knuckle,aim(x),t),...mix(origin.tip,aim(y),t),
       hue('9e95c3',near?'9588b6':'9a8dbb',t),hue('b1a9ce','b6abcf',t),hue('c3bade',near?'c8bfde':'cac1df',t))
   if(id===0){
    redraw(target)
    fill=pull(near?[483,540]:[1037,467],near?[603,763]:[1165,750])
    line=hue('aa9fbe76','9586acff',t)
   }
   if([3,4,8,9,10,11,12,13,14,15,16].includes(id)&&typeof line==='string')line=hue(line.slice(1).padEnd(8,'f'),line.slice(1,7)+'00',t)
   if(id===3||id===4)redraw(target.slice(3,13))
   if(id===7||id===8||id===9||id===10){
    const inner=near?[[467,664],[549,562],[687,502]]:[[1158,648],[1067,522],[1026,476]]
    if(id===9&&near&&t>.2){
     ink.pen((x,y)=>sub(aim([x,y]),[x,y]))('M438 810 Q476 601 655 517',null,'#f6effc',t)
    }
    if(id===7)fill=hue('e2d8ed','dad0ec',t)
    if(id===7)redraw([...target.slice(0,4),...inner,target[0]])
    else if(id===10)redraw(target.slice(0,4))
    else redraw([inner[2],inner[1],inner[0],target[3]])
   }
   if(id>=11&&id<=16){
    const v=rib[id>=14?1:0],part=(id-11)%3
    redraw(part===0?v:part===1?v.slice(3).reverse():v.slice(0,4))
   }
   if(id===20||id===21){
    const start=target.slice(12)
    if(id===20)redraw([...start,...(near?[[700,555],[690,600],[698,621]]:[[1062,562],[986,601]])])
    else redraw(start)
   }
   if(id===1||id===2||id===5||id===6||id>=17){
    // At rest the membrane has a narrow cel shadow; retract the light
    // band under the knuckle as the outer contour opens to its final span.
    if(id===1){
     const p=near?'M448 750 Q562 624 550 721 C580 649 579 633 608 629 Q603 592 634 580 L694 519 Q593 551 569 595 C548 555 472 663 448 750Z':'M1027 473 Q1117 520 1162 691 C1118 595 1096 616 1074 698 C1072 591 1041 579 1019 602 C1077 574 1049 486 1027 473Z'
     const dark=hue(near?'9185b200':'9283b100',near?'9185b260':'9283b157',t)
     ink.pen((x,y)=>sub(aim([x,y]),[x,y]))(p,dark)
     const pale=x=>hue(x+'ff',x+'00',t)
     fill=ink.grad(...origin.knuckle,...origin.tip,pale('c2bada'),pale('c8c0de'),pale('c8c0df'))
    }
    if(id!==1&&typeof fill==='string')fill=hue(fill.slice(1).padEnd(8,'f'),fill.slice(1,7)+'00',t)
    if(id!==1&&typeof line==='string')line=hue(line.slice(1).padEnd(8,'f'),line.slice(1,7)+'00',t)
   }
   return ink.draw(d,fill,line,width)
 }
 const brush={...ink,draw,within:(path,fn)=>{ink.within(path,fn);side--;ix=0}}
 wing4(brush,{...s4,wings:pair})
}
export function rear(ink,art,k,s4,phase,rig){
 const roll=smooth((k-70)/15)
 const q=dragon(ink,phase,4)
 for(const key of ['belt','cape_star','tail_mid','tail_bend','tail_tip']){
   const root=key==='belt'||key==='cape_star'
   q[key]=mix(q[key],rig[key],root?smooth((k-78)/9):roll)
 }
 if(k<85)sweep(ink,{...q,roll,hue})
 else tail(ink,q)
 membranes(ink,s4,k,rig)
 if(k<76)neck4(ink,s4,art)
 lag(ink,phase,k,s4,rig)
 return {tip:add([1069,1262],q.tail_tip)}
}
