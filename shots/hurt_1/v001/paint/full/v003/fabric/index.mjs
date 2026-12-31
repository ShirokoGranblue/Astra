import {add,mix,smooth} from '../../../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {hair} from '../../../../../../attack_3/v001/paint/S1/v007/hair.mjs'
import {sample} from '../../../../../../attack_3/v001/paint/S2/v002/plumes/motion.mjs'
import home from '../../../../../../idle_attack_3/v002/paint/canvas/records/i001.json' with {type:'json'}
export {drawTrain,drawSkirts,drawSash} from './cloth.mjs'

const rest=home.rig
// Source 0006–0043. The small top loop drops under the temple before the
// ends clear the sword. Return of the scalp precedes the two trailing coils.
// frame, loop offset, wave offset, terminal coil offset.
const nearLocks=[
 [0,0,0,0,0,0,0],[6,0,0,0,0,0,0],
 [7,-13,-6,-8,-6,-10,-8],[8,-17,2,-4,-3,-3,-13],
 [9,-15,24,2,5,15,-9],[11,-9,57,27,30,53,3],
 [13,-3,88,61,51,93,11],[15,2,113,97,57,128,6],
 [18,5,126,117,51,155,-7],[21,9,128,120,49,167,-14],
 [24,11,125,114,45,155,-10],[27,9,104,88,40,121,-1],
 [30,4,80,57,36,86,8],[32,1,56,37,31,63,15],
 [34,-1,39,22,23,44,17],[37,-5,18,10,12,30,12],
 [39,-5,6,0,4,12,8],[41,-3,0,-8,-3,0,2],
 [45,-4,-8,-12,-11,-14,-8],[48,-3,-8,-8,-10,-10,-10],
 [52,0,-3,-1,-3,-2,-5],[56,0,0,0,0,0,0],
 [61,0,1,0,1,1,1],[66,0,0,0,0,1,1],[71,0,0,0,0,0,0]
]
// Rightmost points of the far-side locks in 2048 master coordinates.
// The high spiral lifts first. The lower curl crosses the far wing later.
const wind=[
 [6,951,566,0,0],[7,981,586,.13,.02],[8,1043,595,.34,.07],
 [9,1084,606,.56,.16],[10,1120,616,.69,.38],[11,1147,615,.81,.55],
 [12,1169,595,.87,.68],[14,1178,566,.96,.86],[16,1180,540,1,.97],
 [18,1181,526,1,1],[20,1182,522,1,1],[23,1187,526,1,1],
 [25,1190,537,.99,1],[27,1188,555,.98,.97],[30,1178,587,.95,.90],
 [32,1168,628,.90,.81],[34,1158,653,.82,.68],[36,1142,685,.73,.54],
 [37,1120,700,.65,.43],[38,1088,716,.53,.28],[39,1064,711,.40,.18],
 [40,1032,690,.20,.07],[41,992,652,.07,.02],[42,938,618,0,0]
]
const difference=(a,b)=>[a[0]-b[0],a[1]-b[1]]

// New reverse-side locks painted behind the pauldron. The drawing is in
// the 0018 pose. Hidden ends fold down behind the neck on either side of
// the extension. No highlights or impact light are taken from the clip.
function lifted(ink,n,root){
 const [right,level,spring,open]=sample(wind,n)
 if(!spring)return null
 const line='#ac9fc1',white='#e7def1',base='#dcd3eb',shade='#b6a9cc',deep='#a799c1'
 const {within}=ink
 const at=(x,y,which='outer')=>{
   const side=(x-858)/323
   const low=which==='low',high=which==='high'
   const pull=low?open:spring
   const reach=(right-root[0])*(low?.53+.47*open:1)
   const base=47*pull-24*(1-pull)
   const u=base+side*(reach-base)
   const sweep=level-526-(root[1]-453)
   const curl=high?Math.min(1,spring+.32):1
   const v=(y-453)*(.71+.29*pull)+side*(sweep*curl-(low?8:high?5:0)*pull)
   return add(root,[u,v])
 }
 const stroke=kind=>ink.pen((x,y)=>difference(at(x,y,kind),[x,y]))
 const low=stroke('low'),q=stroke(),top=stroke('high')
 // Deep mass under both sets of curls, attached to the nape.
 const body=low('M764 408 Q871 392 920 496 C956 539 978 595 1009 636 Q1030 684 1004 711 Q1020 764 1031 775 Q987 760 986 717 Q933 767 869 717 Q791 657 766 609 Q788 531 764 408Z',base,line,.92)
 within(body,()=>{
  low('M846 460 C907 485 993 594 979 656 Q970 677 985 695 C955 728 904 713 901 673 Q943 718 938 676 C934 634 878 600 846 460Z',deep)
  low('M843 526 C871 582 951 641 933 697 Q912 704 904 681 C938 665 842 616 843 526Z',shade)
  low('M877 528 Q954 619 952 669 Q964 606 877 528Z',white)
  low('M997 672 Q966 730 1028 780 Q993 738 997 672Z',shade)
 })
 // Lower strand turns outward once behind the open hand.
 low('M834 441 C918 549 1048 510 1102 563 C1136 593 1088 689 1142 666 Q1158 661 1159 643 C1181 712 1094 691 1071 647 C1034 577 921 601 834 441Z',white,line,.88)
 low('M1001 548 Q1139 541 1093 634 C1086 581 1054 573 1001 548Z',shade)
 low('M1108 616 Q1095 688 1151 660 Q1104 699 1108 616Z','#c5b8d9')
 // Fold visible through the notch between the longer and shorter waves.
 q('M774 405 Q896 491 1031 466 C956 514 854 513 793 464Z',shade,line,.83)
 q('M871 457 Q938 484 988 473 Q936 502 871 457Z',base)
 q('M806 433 C936 554 1053 377 1115 480 Q1077 443 1014 502 C960 555 874 554 806 433Z',base,line,.88)
 q('M918 497 C992 528 1060 395 1106 479 Q1059 434 1008 497 C989 523 944 524 918 497Z',shade)
 const loop=q('M875 438 Q938 527 1027 493 C1101 465 1158 506 1136 562 C1118 606 1187 596 1173 567 C1209 620 1103 647 1105 573 C1108 482 1017 579 925 507 Q897 487 875 438Z',base,line,1)
 within(loop,()=>{
   q('M954 509 C1033 524 1105 450 1145 535 Q1118 507 1088 512 C1132 541 1090 589 1165 607 Q1104 618 1104 562 C1103 506 1011 584 954 509Z',shade)
   q('M1088 513 C1149 511 1100 613 1174 589 C1119 625 1137 535 1088 513Z',white)
   q('M1144 538 Q1097 597 1162 590 Q1116 590 1144 538Z',deep)
 })
 // Top curl and the split ribbon just below it.
 top('M807 390 C913 428 953 509 972 389 C1044 471 927 493 864 444 Q841 435 807 390Z',base,line,.86)
 top('M856 429 Q965 477 981 412 C973 469 933 477 856 429Z',shade)
 top('M888 459 Q940 497 1019 457 C1060 436 1094 429 1110 461 C1062 420 1027 510 945 497 Q913 486 888 459Z',white,line,.9)
 top('M942 475 C1019 486 1048 395 1102 450 Q1055 427 1019 460 Q992 484 942 475Z',base)
 top('M938 493 Q981 511 1031 473 C999 511 974 510 938 493Z',shade)
 const swift=q('M879 446 Q933 504 1029 484 C1084 472 1174 452 1181 526 Q1159 492 1125 505 Q1187 526 1147 558 C1158 522 1090 498 1028 526 Q931 566 879 446Z',white,line,.97)
 within(swift,()=>{
   q('M889 466 C954 547 1072 469 1158 507 Q1108 494 1145 513 C1096 486 1065 533 1003 544 Q905 545 889 466Z',base)
   q('M1078 499 C1166 489 1174 557 1138 568 Q1154 534 1078 499Z',shade)
   q('M1023 534 Q1102 505 1135 536 Q1114 488 1023 534Z','#c6bada')
   q('M1024 484 C1105 485 1110 443 1172 495 Q1133 461 1024 484Z','#f6eef9')
 })
 return at(1181,526)
}

export function drawHair(ink,n,rig){
 const root=add([884,442],mix(rig.ear,rig.chin,.24))
 const farTip=lifted(ink,n,root)
 const [lx,ly,wx,wy,ex,ey]=sample(nearLocks,n)
 const [hx,hy]=difference(mix(rig.ear,rig.chin,.24),mix(rest.ear,rest.chin,.24))
 // Foreground ring, waves, back curls and temple use separate ink curves.
 // Their y-ranges overlap on 0013–0027. Keep the profiles of the curls
 // independent where the forearm reveals one underneath another.
 const skull=[hx,hy]
 function back(x,y){
   const drift=mix([wx*.83,wy],[ex*.78,ey],smooth((y-663)/167))
   return mix(drift,skull,smooth((x-695)/254)*smooth((795-y)/277))
 }
 function loop(x,y){
   return mix([lx,ly*.91],skull,smooth((x-605)/241))
 }
 function waves(x,y){
   const drift=mix([wx*.73,wy+ly*.06],[wx*.66,wy],smooth((y-601)/120))
   return mix(drift,skull,smooth((x-703)/240)*smooth((679-y)/201))
 }
 function temple(x,y){
   const root=1-(1-smooth((426-y)/48))*(1-smooth((x-644)/213))
   return mix([lx+wx*.095,ly*.55],skull,root)
 }
 const brush={...ink,pen:fn=>{
   let offset=back
   return (path,...args)=>{
     if(path.startsWith('M804 429 '))offset=loop
     if(path.startsWith('M749 511 '))offset=waves
     if(path.startsWith('M831 362 '))offset=temple
     return ink.pen((x,y)=>add(fn(x,y),offset(x,y)))(path,...args)
   }
 }}
 hair(brush,rest)
 return {root,tip:add(add([745,799],mix(rest.hair_lower,rest.hair_end,.88*smooth(37/58))),back(745,799)),farTip}
}
