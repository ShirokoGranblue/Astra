// Local exposure sheet for S2_t04, in 2048-master coordinates.
// S1 supplies the original engraved armour, face cels and the cape's goldwork.
import {add,mix,smooth,scale,zero,Path2D} from '../../S1/v007/ink.mjs'
import {mantle as cloth,upper as startUpper} from '../../S1/v007/actor.mjs'
import {readFileSync} from 'node:fs'
const start=JSON.parse(readFileSync(new URL('../../S1/v008/motion/tracks.json',import.meta.url)))['0071']
const origin=Object.fromEntries(Object.entries(start).map(([k,v])=>[k,scale(v,64/45)]))

import {curve} from '../v005/pose.mjs'
const trace=(frames,n)=>curve(n,frames)

// Unlike the tight S1 sample window these rigid cels may travel over 100px.
// The clip and source share one native pixel grid.
function piece({g},image,d,[x,y],[dx,dy],angle){
 const path=new Path2D(d),[l,t,r,b]=path.getBounds()
 const a=Math.floor(l)-2,c=Math.floor(t)-2,w=Math.ceil(r)-a+2,h=Math.ceil(b)-c+2
 g.save()
 g.translate(x+dx,y+dy)
 g.rotate(angle)
 g.translate(-x,-y)
 g.clip(path)
 g.imageSmoothingEnabled=true
 g.imageSmoothingQuality='high'
 g.drawImage(image,a,c,w,h,a,c,w,h)
 g.restore()
}

import {head} from '../v005/head.mjs'
import {shell} from '../v006/plates.mjs'
// Fingertip track follows the opening arc. On the return, take the hand
// inside the fold before the sword enters that space. Do not repeat the
// source's accidental second grip at 0052.
const free=[
 [0,...origin.hand,-.003],[3,4,-1,-.028],[6,22,-11,-.12],[9,45,-24,-.27],
 [12,66,-38,-.43],[16,79,-51,-.54],[20,76,-57,-.63],[24,66,-60,-.71],
 [28,45,-64,-.77],[31,20,-69,-.83],[34,-12,-74,-.89],[37,-43,-78,-.9],
 [41,-56,-80,-.85],[46,-65,-78,-.73],[51,-70,-72,-.58],[57,-78,-64,-.42],[71,-83,-57,-.35]
]
const far=[
 [0,...origin.shoulder_r,.0007],[6,0,1,-.014],[12,7,9,-.018],
 [18,20,16,-.018],[24,29,22,-.034],[31,36,31,-.068],
 [39,41,40,-.089],[49,44,43,-.077],[59,43,39,-.055],[71,38,37,-.033]
]
function freeArm({g,draw,grad,within},p){
 const [dx,dy,roll]=trace(free,p.n)
 g.save()
 g.translate(1094+dx,817+dy)
 g.rotate(roll)
 g.translate(-1094,-817)
 // The upper end tucks into the gold-edged opening in the cloak.
 const sleeve=draw('M1024 633 Q1052 639 1063 677 Q1075 708 1087 734 L1102 770 Q1089 764 1069 775 Q1053 742 1041 715 L1017 670Z',grad(1050,729,1088,706,'#c8bcd8','#efe8f1','#f6eaf0'),'#a494af',.88)
 within(sleeve,()=>{
  draw('M1035 687 Q1066 718 1082 711 L1071 711 Q1056 709 1034 694Z M1042 728 L1075 773 L1069 776Z','#cbbfdb')
  draw('M1053 747 L1064 704 Q1077 730 1095 735 M1056 739 Q1060 742 1069 741 Q1075 736 1064 732 Q1071 740 1078 733 C1088 724 1068 718 1072 727 M1060 762 Q1072 746 1092 754 Q1081 748 1084 740 Q1088 739 1093 744',null,'#fbd2ac',2.8)
  draw('M1066 717 L1070 722 L1068 727 L1065 724Z','#f8cb9e')
 })
 draw('M1065 766 Q1080 750 1099 762 Q1103 768 1103 772 Q1095 782 1070 776Z','#cbbfdb','#b5a5bd',.84)
 draw('M1064 763 Q1078 748 1098 758 L1103 772 Q1084 758 1068 773Z','#f3ebef','#cfc1d8',.8)
 const curl=smooth((p.n-14)/24)
 g.save()
 g.translate(1106,805)
 g.rotate(curl*.39)
 g.translate(-1106,-805)
 // Three overlapping far digits and the foreshortened index.
 draw('M1096 803 C1103 829 1084 832 1084 839 Q1086 844 1098 835 C1090 844 1086 855 1095 847 Q1105 838 1106 830 C1105 847 1108 854 1112 841 Q1117 825 1114 805Z','#f2c2be','#a07788',.76)
 draw('M1108 806 Q1110 825 1106 838 C1107 846 1109 852 1112 840 Q1116 822 1114 806Z','#ffe6df')
 draw('M1091 846 Q1101 830 1102 822 M1090 834 Q1097 830 1100 819',null,'#d89fa7',.9)
 draw('M1090 841 Q1097 833 1099 833 L1095 845 Q1088 853 1090 841Z','#ffe0d1')
 g.restore()
 draw('M1073 769 Q1085 760 1098 768 C1106 783 1117 792 1114 810 Q1108 807 1102 812 L1095 809 L1080 799 Q1072 790 1073 769Z',grad(1077,770,1115,809,'#564d64','#645a72','#554b65'),'#574c63',.9)
 draw('M1081 790 Q1092 790 1096 809 L1095 820 Q1090 830 1087 817Z','#574c62')
 draw('M1080 795 Q1086 789 1091 796 L1093 816 Q1091 825 1086 818Z','#f6cfc7','#ad8493',.79)
 draw('M1082 796 Q1086 792 1090 796 L1087 804Z M1086 811 L1092 808 Q1093 817 1089 819Z','#ffeadf')
 draw('M1093 790 Q1090 797 1099 803 M1098 793 L1105 802',null,'#51465c',.8)
 g.restore()
}

export function mantle(ink,p,art){
 if(p.n===0)return cloth(ink,origin,art)
 const [x,y]=trace(far,p.n)
 const lining=ink.pen((u,v)=>mix(mix(p.chest,p.belt,smooth((v-570)/96)),[x,y],smooth((u-935)/55)))
 lining('M936 527 L973 524 Q1009 571 1017 656 L1011 731 L970 671 L954 647Z','#493b72')
 lining('M959 557 L1002 651 Q979 645 976 621Z','#392e62')
 const trim=trace([[0,...origin.cape_trim],[7,8,-6],[16,35,-19],[23,41,-20],[32,31,-18],[44,17,-23],[56,9,-16],[71,10,-11]],p.n)
 const star=trace([[0,...origin.cape_star],[10,9,-5],[22,46,-17],[29,48,-19],[42,24,-19],[55,-5,-15],[65,-4,-3],[71,1,1]],p.n)
 const tip=trace([[0,...origin.cape_tip],[11,6,-2],[23,42,-12],[31,51,-17],[45,28,-16],[57,-9,-16],[66,1,-7],[71,8,0]],p.n)
 // Once the glove is entirely clear of the trim it can go behind the
 // mantle for the rest of the cut. Keep a single silhouette on re-entry.
 // The upper arm never projects past the inside edge of the mantle.
 const under=ink.pen((u,v)=>mix([x,y],trim,smooth((v-561)/295)))
 const occlusion=under('M979 559 L1380 559 L1380 895 L1080 895 L1047 792 L1007 667Z')
 ink.within(occlusion,()=>freeArm(ink,p))
 cloth({...ink,cel:()=>{}},{shoulder_r:[x,y],cape_trim:trim,cape_star:star,cape_tip:tip,elbow:zero,hand:zero},art)
 if(p.n<11){
  // The lower cuff rides over the front face only while the fingers rest
  // against the trim. Slide the fold under the wrist as it lifts.
  const edge=1076+74*smooth((p.n-1)/10)
  const cut=ink.draw('M'+(edge-14)+' 705 L1320 705 L1320 880 L'+(edge+15)+' 880 L'+(edge-24)+' 744Z')
  ink.within(cut,()=>freeArm(ink,p))
 }
}

const armor='M943 534 L965 501 L982 492 L1001 468 L1021 451 L1020 475 Q1020 511 1017 520 L1034 531 L1023 558 Q1042 561 1052 598 Q1050 614 1042 623 L1020 629 L997 631 L978 601 L968 563 Q956 539 943 539Z'
const buckle='M864 628 Q910 633 953 625 L957 647 L982 668 L981 685 L970 689 L945 687 L927 684 L912 683 L890 683 L851 696 L853 681 L868 662Z'


export function underlock({pen,grad},p){
 // A single deep lock behind the ear bridges the moving shoulder and
 // floating curls. Its outer contour travels under the raised forearm.
 const [u,v]=trace([[0,2,13],[8,0,11],[15,-5,3],[21,-13,-9],[25,-24,-13],
  [29,-20,-11],[33,-13,-8],[43,-6,-2],[55,-2,6],[71,1,9]],p.n)
 const f=pen((x,y)=>{
  const d=smooth((870-x)/124)
  return add(mix(p.head,[p.sx-787,p.sy-557],smooth((y-428)/142)*.72),[u*d,v*d])
 })
 // A moving top arc closes only the back of the loose strand, leaving
 // the curl's outer notch and the gaps above the horn open.
 const a=smooth((p.n-6)/12)*(1-smooth((p.n-35)/16))
 if(a>0){
  const lock=pen((x,y)=>{
   const d=smooth((870-x)/124)
   const b=mix(p.head,[p.sx-787,p.sy-557],smooth((y-428)/142)*.72)
   return add(b,[u*d+68*(1-a)*d,v*d+76*(1-a)*d])
  })
  lock('M862 393 C831 410 797 419 774 428 C742 442 745 453 692 458 C728 495 759 488 796 503 L863 512Z',grad(777,416,837,530,'#b9aacd','#b6a8cb','#cec2dd'),'#aa9abd',.75)
  lock('M852 406 C819 426 775 426 756 454 Q787 431 804 432 Q830 429 852 406Z','#dcd1e9')
  lock('M837 428 Q822 450 786 465 Q816 458 841 441Z','#a396bd')
 }
 // A second lock passes behind the high collar as the chin turns.
 const h=pen((x,y)=>mix(p.head,p.chest,smooth((y-464)/78)))
 h('M891 452 Q920 437 941 442 C928 489 944 505 959 523 L911 551 L877 495Z','#b4a6c7')
 h('M928 446 Q924 500 949 513 L919 510Z','#cfbfdf')
}
export function upper(ink,p,art){
 if(!p.n)return startUpper(ink,origin,art)
 const {n,chest,belt,yaw,lift}=p
 const [x,y,r]=trace(far,n)
 const shoulder=ink.pen((u,v)=>mix(chest,[x,y],smooth((u-925)/40)))
 shoulder('M886 480 L920 475 Q933 501 965 505 L951 565 L908 545Z','#b9accc')
 shoulder('M913 508 Q922 505 959 499 Q1006 522 1006 605 L974 621 L946 547Z','#e7ddee','#b5a5bd',.9)
 shoulder('M929 514 Q945 540 985 551 L974 607 L957 554Z','#524969')
 const cord=ink.pen((u,v)=>mix(chest,[x,y],.4))
 cord('M966 579 L967 610',null,'#f1c391',2.5)
 cord('M965 602 L970 602 L974 640 Q969 646 960 642Z','#e9dfea','#c2b5cf',.86)
 cord('M969 604 L973 640 L967 642Z','#fff4f4')
 cord('M963 603 L967 598 L971 602 L973 606 L961 606Z','#eab78d')
 // The dark pauldron slips behind the silver plate in the turn. Its
 // far edge and the gold braid stay on the cloak side of the contour.
 const farPlate=()=>piece(ink,art,armor,[987,535],[x+9*yaw,y+3*lift],r-.055*yaw)
 farPlate()
 shell(ink,p)
 // The engraved surface of the front plate is still face-on at the seam.
 // Register it to the buckle until the new cel catches the light. Keep
 // the shoulder, far plate, glove and hair on their own exposure sheets.
 if(n<7){
  const front='M843 555 L860 526 L877 501 L882 479 L909 481 L909 495 L935 514 L942 537 L942 546 Q967 551 970 578 L953 616 L947 631 L886 632 L867 625 L852 613 L843 590Z'
  const alpha=[1,.96,.82,.61,.38,.17,.045]
  ink.g.save()
  ink.g.globalAlpha=alpha[n]
  piece(ink,art,front,[920,647],belt,Math.atan2(chest[0]-belt[0],178))
  ink.g.restore()
 }
 piece(ink,art,buckle,[920,647],belt,.038*p.hip)
 // Redraw the star and horn over the plate, leaving the inboard edge behind it.
 ink.g.save()
 ink.g.beginPath()
 const cut=921+chest[0]+6*yaw+4*lift
 ink.g.moveTo(cut-20,410);ink.g.lineTo(1220,410);ink.g.lineTo(1220,724)
 ink.g.lineTo(cut+90,695);ink.g.lineTo(cut+30,564+chest[1])
 ink.g.lineTo(cut+10,540+chest[1]);ink.g.closePath();ink.g.clip()
 farPlate()
 ink.g.restore()
 head(ink,p,art)
}
