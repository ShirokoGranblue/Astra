// Reuse S1's two stars, both gold borders, facing and brooch placements.
// The image selected in opening.mjs for exposure 001 is S1/v008/lock/0026.
import {mantle as original} from '../../../attack_3/v001/paint/S1/v007/actor.mjs'
import {Path2D,add,mix,scale} from '../../../attack_3/v001/paint/S1/v007/ink.mjs'

const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
const sub=([x,y],[u,v])=>[x-u,y-v]
const axis=([x,y])=>Math.atan2(y,x)
const wrist=[1086,769], fold=[1065,705], knuckles=[1104,807]
// These paths lie inside the original free-arm cel. No part of the rear
// mantle should travel with the fingertips as they leave the purple field.
const sleeve=new Path2D('M1064 704 Q1073 704 1082 715 L1107 774 L1083 772 Q1067 781 1064 767 L1052 746 Z')
const glove=new Path2D('M1070 768 Q1085 758 1099 767 L1111 783 L1118 802 L1117 815 Q1105 812 1094 816 L1082 805 Q1072 795 1073 777 Z')
const thumb=new Path2D('M1079 795 Q1084 789 1091 795 L1094 811 Q1095 823 1087 822 Q1083 821 1082 810 Z')
const fingers=new Path2D('M1095 810 Q1104 811 1117 805 L1116 833 L1105 851 Q1100 852 1100 838 Q1087 854 1087 843 L1090 835 Q1081 841 1084 832 Q1096 823 1095 810 Z')

function arm(ink,native,p,rig,pivot,offset,turn,w){
 const {g,draw,grad}=ink
 const initial=pt=>add(add(pivot,offset),rot(sub(pt,pivot),turn))
 // bridge() already moves the wrist toward [-4,3]. Remove only that
 // substitute endpoint before anchoring it to native 0026.
 const shift=p.kind==='in'?sub(p.free,scale([-4,3],1-w)):scale(p.free,w)
 const centre=add(initial(wrist),shift)
 // Aim the elbow under the interior fold. The shoulder and the bent
 // elbow take up the small change in reach, leaving cuff length fixed.
 const pin=add(initial(fold),scale(shift,.28))
 const angle=axis(sub(centre,pin))-axis(sub(wrist,fold))
 const proximal=add(centre,rot(sub(fold,wrist),angle))
 const palm=turn+(angle-turn)*.42+p.fingers*w
 const tip=add(centre,rot(sub(knuckles,wrist),palm))
 const socket=add([1068,714],mix(rig.shoulder_r,rig.cape_trim,.5))
 const across=(x,y)=>add(proximal,rot([x,y],angle))
 // A small triangle of the inner lining turns into view on the lift.
 // Its lower outline is behind the sleeve, never over the gold piping.
 draw('M'+add(socket,[-3,4])+' Q'+add(socket,[2,-8])+' '+across(11,5)+
   ' L'+across(12,24)+' L'+across(0,23)+'Z',
   grad(...socket,...proximal,'#9384ad','#b6abcf'))
 function piece(mask,anchor,position,radians){
   g.save()
   g.translate(...position);g.rotate(radians);g.translate(-anchor[0],-anchor[1])
   g.clip(mask)
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low'
   g.drawImage(native,1046,696,82,163,1046,696,82,163)
   g.restore()
 }
 // The cuff overlaps the back of the glove. Leave underpaint in the
 // overlap so the wrist cannot show a sliver of the background.
 g.save();g.translate(...centre);g.rotate(palm)
 draw('M-13 -4 Q0 -8 12 -1 L16 12 L-11 12Z','#574f64')
 g.restore()
 piece(sleeve,wrist,centre,angle)
 piece(glove,wrist,centre,palm)
 piece(thumb,[1085,796],add(centre,rot([-1,27],palm)),palm-.17*w*p.wristRoll)
 piece(fingers,knuckles,tip,palm+.7*w*p.flex)
 return {leftHand:centre,knuckles:tip}
}

export function mantle(ink,rig,native,p){
 const weight=p.out?1:p.weight
 if(weight===0)return original(ink,rig,native)
 let posed
 original({...ink,cel:(art,clip,pivot,offset,turn)=>{
   posed=arm(ink,art,p,rig,pivot,offset,turn,weight)
 }},rig,native)
 return posed
}
