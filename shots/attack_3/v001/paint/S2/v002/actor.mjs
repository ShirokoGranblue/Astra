// Local exposure sheet for S2_t04, in 2048-master coordinates.
// S1 supplies the original engraved armour, face cels and the cape's goldwork.
import {add,mix,smooth,scale,zero,createCanvas,ImageData,Path2D,makeInk} from '../../S1/v007/ink.mjs'
import {mantle as cloth,upper as startUpper} from '../../S1/v007/actor.mjs'
import {readFileSync} from 'node:fs'
const start=JSON.parse(readFileSync(new URL('../../S1/v008/motion/tracks.json',import.meta.url)))['0071']
const origin=Object.fromEntries(Object.entries(start).map(([k,v])=>[k,scale(v,64/45)]))

import {curve} from './pose.mjs'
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

const blinks=new Map()
function eyes(n,open){
 const cel=n===52||n===53?'0032':(n>=9&&n<=12||n>=50&&n<=55)?'0034':null
 if(!cel)return open
 if(!blinks.has(cel)){
  const raw=readFileSync(new URL('../../S1/v007/lock/'+cel+'.rgba',import.meta.url))
  if(raw.length!==2048*1536*4)throw Error('Incomplete S1 eye exposure '+cel)
  const art=createCanvas(2048,1536)
  art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw),2048,1536),0,0)
  blinks.set(cel,art)
 }
 return blinks.get(cel)
}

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
 [18,18,17,-.019],[24,25,22,-.026],[31,31,29,-.051],
 [39,39,35,-.070],[49,46,39,-.072],[59,43,39,-.055],[71,38,37,-.033]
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

const crown='M789 269 L848 274 L860 307 L860 341 L884 344 Q906 342 931 349 L934 330 L976 302 L1001 407 L971 431 L980 478 L963 508 L939 508 L913 477 L895 467 L877 478 L863 496 Q836 500 823 505 L810 492 L823 461 L827 422 L824 400 L806 378 L775 362 L779 296Z'
const lock='M830 407 L847 416 L858 435 L879 458 L886 480 L877 497 L857 518 Q853 530 866 538 Q844 535 847 516 L866 491 L871 441Z'
const armor='M943 534 L965 501 L982 492 L1001 468 L1021 451 L1020 475 Q1020 511 1017 520 L1034 531 L1023 558 Q1042 561 1052 598 Q1050 614 1042 623 L1020 629 L997 631 L978 601 L968 563 Q956 539 943 539Z'
const bust='M854 538 L883 496 L897 496 L911 497 L924 506 L940 519 L942 546 C968 548 973 567 971 585 L953 617 L949 632 L887 631 L866 625 L852 614 L845 593 L842 561Z'
const buckle='M864 628 Q910 633 953 625 L957 647 L982 668 L981 685 L970 689 L945 687 L927 684 L912 683 L890 683 L851 696 L853 681 L868 662Z'

// Keep S1's bicubic eye detail at subpixel offsets. The destination crop
// moves by the integer portion of the head excursion, so the remaining
// offset stays inside the sampler even at the furthest exposure.
function face({g},image,pos,tilt){
 const x=Math.round(pos[0]),y=Math.round(pos[1])
 const local={
  save:()=>g.save(),restore:()=>g.restore(),
  translate:(a,b)=>g.translate(a,b),rotate:t=>g.rotate(t),
  clip:p=>g.clip(p),drawImage:(...args)=>g.drawImage(...args),
  set imageSmoothingEnabled(v){g.imageSmoothingEnabled=v},
  setTransform:(a,b,c,d,e,f)=>g.setTransform(a,b,c,d,e+2*x,f+2*y)
 }
 g.save()
 g.translate(x,y)
 makeInk(local).cel(image,crown,[884,442],[pos[0]-x,pos[1]-y],tilt)
 g.restore()
}
function head(ink,p,art){
 const [tilt,u,v]=curve(p.n,[
  [0,.00546,.66,7.13],[7,.012,-1,3],[14,.018,-3,2],[21,.026,-8,-1],
  [28,.034,-9,-4],[35,.018,-6,-3],[45,.006,1,0],[52,.012,3,2],
  [57,.003,1.5,1.5],[65,-.004,-2,-1],[71,-.003,-1,0]
 ])
 const tuft=ink.pen((x,y)=>{
  const t=smooth((347-y)/36)
  return add(p.head,[u*t+(442-y)*Math.sin(tilt),v*t+(x-884)*Math.sin(tilt)])
 })
 tuft('M890 352 Q869 348 873 325 C877 300 912 294 920 312 Q924 319 920 324 C922 306 892 298 884 321 Q877 337 896 351Z','#dbd1ea','#b0a2c6',.96)
 tuft('M885 315 Q872 338 891 349 Q878 335 885 315Z','#b3a6c9')
 tuft('M875 323 Q885 297 910 304',null,'#f5edfa',1)
 face(ink,eyes(p.n,art),p.head,tilt)
 piece(ink,art,lock,[884,442],p.head,tilt)
 const loose=ink.pen((x,y)=>add(p.head,[(442-y)*Math.sin(tilt)-4*smooth((y-460)/51)*smooth((p.n-13)/26),(x-884)*Math.sin(tilt)]))
 loose('M885 462 Q893 482 875 501 C862 509 844 527 864 537 C839 535 841 514 858 504 Q873 496 871 476 L872 460Z','#ded5eb')
 loose('M880 462 Q888 487 865 505 Q844 522 863 537 Q850 527 872 505 Q891 488 885 460Z','#f0e6f3')
 loose('M870 484 C866 502 835 506 849 532 Q845 514 861 505 Q872 497 870 484Z','#bdaecd')
}

export function upper(ink,p,art){
 if(p.n===0)return startUpper(ink,origin,art)
 const {n,chest,belt}=p
 const [x,y,r]=trace(far,n)
 const shoulder=ink.pen((u,v)=>mix(chest,[x,y],smooth((u-925)/40)))
 const lean=Math.atan2(chest[0]-belt[0],178)
 const root=[p.sx-787,p.sy-557]
 const near=(x,y)=>mix(root,mix(chest,belt,smooth((y-554)/83)),smooth((x-790)/78))
 const q=ink.pen(near)
 // The small skin and cloth wedges beneath the near pauldron open as
 // the elbow rises. Finish the light seam before exposing the breastplate.
 q('M789 539 Q811 518 862 502 L886 503 L852 608 Q829 587 813 562Z','#f2d1c6','#b598a4',.83)
 q('M802 556 L844 521 L875 517 L855 553 L830 577Z','#dfacaa')
 q('M819 567 Q838 546 857 515 L864 520 Q848 543 830 579Z','#51465d','#efbf91',2.05)
 q('M831 568 Q845 530 864 521 L881 531 L897 623 L858 615 Q845 605 831 568Z','#d2c9df','#a79ab8',.87)
 q('M832 568 Q844 566 848 575 L862 603 Q844 599 832 568Z','#b9adc8')
 const bridge=ink.pen((x,y)=>mix(mix(chest,belt,smooth((y-572)/58)),p.head,smooth((520-y)/32)))
 bridge('M859 494 L905 453 L949 475 L962 520 L948 561 L864 538Z','#c6bad7')
 bridge('M879 451 L912 469 L904 502 L877 513Z','#e9b4af')
 bridge('M856 610 Q912 576 958 596 L952 646 L869 646Z','#51485e')
 // The collar follows the chin and pivots against the shoulder straps.
 bridge('M874 472 L908 469 L906 503 L899 516 L874 510Z','#ecb7b3')
 shoulder('M912 502 Q949 516 972 503 Q996 554 993 616 Q973 594 944 556Z','#eee5f1','#bcabc5',.84)
 shoulder('M919 500 L945 519 Q952 539 965 541 Q973 553 973 573 L945 545Z','#d7cbe1')
 shoulder('M918 507 Q938 519 952 527 L954 534 L935 526Z','#f6ceb5')
 shoulder('M929 509 Q951 526 958 540 L941 531Z','#54475e','#e6b482',1.1)
 shoulder('M954 544 Q969 546 983 577 L997 610 L977 590 Q966 571 954 544Z','#493d60')
 shoulder('M939 524 Q954 533 968 550 L945 546Z','#ddcce0')
 const cord=ink.pen((u,v)=>mix(chest,[x,y],.18))
 cord('M966 579 L967 610',null,'#f1c391',2.5)
 cord('M965 602 L970 602 L974 640 Q969 646 960 642Z','#e9dfea','#c2b5cf',.86)
 cord('M969 604 L973 640 L967 642Z','#fff4f4')
 cord('M963 603 L967 598 L971 602 L973 606 L961 606Z','#eab78d')
 cord('M964 603 L968 600 L969 605Z','#ffe3bd')
 bridge('M875 482 Q886 478 896 491 Q904 480 911 481 Q907 489 911 503 L896 513 L875 506Z','#564d61','#f1c294',2)
 bridge('M877 486 L888 487 L894 499 L891 500Z M901 489 L908 484 L906 496 L899 501Z','#675b71')
 bridge('M889 480 Q894 484 897 490 L902 482 L899 493 L897 499Z','#fdce98')
 bridge('M892 494 L896 489 L900 494 L896 501Z','#ffe2ac')
 piece(ink,art,bust,[920,647],belt,lean)
 piece(ink,art,buckle,[920,647],belt,0)
 piece(ink,art,armor,[987,535],[x+4*smooth((n-13)/19),y],r)
 head(ink,p,art)
}

