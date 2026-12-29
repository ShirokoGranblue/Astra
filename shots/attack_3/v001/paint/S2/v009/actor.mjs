// The S1 cut separates a corset, an articulated cuirass and a hanging tassel.
// Keep the engraved surfaces opaque. Draw the revealed side as the body turns.
import {mix,add,scale,smooth} from '../../S1/v007/ink.mjs'
import {upper as join} from '../../S1/v007/actor.mjs'
import {curve} from '../v005/pose.mjs'
import {head} from '../v008/head.mjs'
import {cel} from '../v008/cel.mjs'
import {readFileSync} from 'node:fs'
const start=JSON.parse(readFileSync(new URL('../../S1/v008/motion/tracks.json',import.meta.url)))['0071']
const first=Object.fromEntries(Object.entries(start).map(([k,v])=>[k,scale(v,64/45)]))
const far=[
 [0,...first.shoulder_r,.0007],[6,0,1,-.014],[12,7,9,-.018],
 [18,20,16,-.018],[24,29,22,-.034],[31,36,31,-.068],
 [39,41,40,-.089],[49,44,43,-.077],[59,43,39,-.055],[71,38,37,-.033]]
const armor='M943 545 L942 514 L964 503 L982 492 L1001 468 L1021 451 L1020 475 Q1020 511 1017 520 L1034 531 L1023 558 Q1042 561 1052 598 Q1050 614 1042 623 L1020 629 L997 631 L981 603 L976 589 Q972 550 943 548Z'
const belt='M858 618 Q884 613 891 621 L921 600 L944 621 L954 618 L955 650 L982 668 L981 685 L970 689 L945 687 L927 684 L912 683 L890 683 L851 696 L853 681 L868 662 L867 641Z'
const plate='M846 566 Q855 549 870 527 L893 505 L886 503 L887 482 L901 477 L905 482 L909 502 L929 511 L942 525 L945 547 Q979 555 968 586 Q962 599 956 617 L946 615 L943 622 L920 601 L892 621 L886 615 L857 620 L846 602 Q839 590 846 566Z'
const thread='M963 594 L968 590 L970 605 L973 612 L972 617 L976 641 Q969 646 957 642 L960 618 L960 613 L964 599Z'
export function upper(ink,p,art){
 const {n,chest:c,belt:b,yaw:t,hip,lift}=p
 if(!n)return join(ink,first,art)
 const [x,y,r]=curve(n,far)
 const farPos=[x+9*t,y+3*lift],rise=smooth((n-1)/16)
 // Fill behind the earring and neck before exposing either shoulder.
 const back=ink.pen((u,v)=>mix(p.head,c,smooth((v-473)/45)*.45))
 back('M824 419 Q886 412 936 451 L956 481 Q955 502 971 520 L959 545 L855 523 L821 488Z','#b8abca')
 back('M847 439 Q886 476 871 517 L850 525 L832 509Z','#cbbdda')
 back('M905 452 C926 479 911 504 960 518 L942 493 L942 456Z','#aa9dbc')
 const shadow=ink.pen((u,v)=>mix(mix(c,b,smooth((v-564)/87)),farPos,smooth((u-935)/47)))
 shadow('M895 500 Q927 491 959 496 L972 507 L963 540 L912 535Z','#c6b9d4')
 shadow('M906 480 Q937 461 965 501 L977 549 L968 642 Q965 629 951 632 L926 563Z','#b7abc9')
 shadow('M940 537 Q958 575 965 600 Q964 627 971 662 Q958 654 950 652 L937 597Z','#c5b9d7')
 shadow('M915 502 Q943 519 959 509 Q978 537 979 570 L968 579 L951 546Z','#e4dcea','#c9b7cd',.8)
 shadow('M938 521 L969 532 L960 565 L954 547Z','#f2e5ee')
 shadow('M959 552 Q969 569 966 591 L963 590Z','#c7bad6')
 // Small return on the inside edge of the pauldron, behind the hair tip.
 if(n>=8&&n<18){
   const w=smooth((n-8)/3)*(1-smooth((n-15)/3))
   const inner=ink.pen((u,v)=>add(p.head,[(u-949)*(w-1),6*(1-w)]))
   inner('M935 502 Q951 490 963 501 Q967 516 945 520Z','#b8abca')
 }
 const plateAngle=Math.atan2(c[0]-b[0],188)+.048*t+.012*lift
 const centre=[c[0]+7*t+2*lift,c[1]+1.8*t]
 const side=ink.pen((u,v)=>{
  const pivot=mix(centre,b,smooth((v-561)/56))
  const z=smooth((891-u)/45)
  return add(pivot,[5-z*(3*t+lift),z*(-3*t-2*lift)])
 })
 const arm=ink.pen((u,v)=>{
  const f=smooth((866-u)/61)*smooth((606-v)/67)
  return mix(add(c,[-10*t,0]),[p.sx-787,p.sy-557],f)
 })
 // Underarm, strap and edge of the silver side panel.
 arm('M796 540 Q816 505 884 493 L894 533 L855 590 Q825 584 820 555Z','#f0cfc5','#cd9da2',.76)
 arm('M814 552 Q838 557 868 513 L847 585 Q827 576 814 552Z','#dfa9a4')
 ink.g.save();ink.g.globalAlpha=smooth((n-1)/10)
 arm('M826 567 Q843 550 864 519 L871 519 Q848 548 834 576Z','#4e4055','#dda675',1.6)
 ink.g.restore()
 const rim=ink.pen((u,v)=>add(c,[smooth((n-1)/15)*42*smooth((887-u)/54),6*rise]))
 if(n<16){ink.g.save();ink.g.globalAlpha=1-smooth((n-2)/12);rim('M819 510 Q853 513 873 496 L874 510 L843 541 L822 550Z','#e5dced');ink.g.restore()}
 side('M839 571 Q844 542 872 526 L894 549 L891 607 L858 615 Q844 601 839 571Z','#d5cbe0','#b1a2bf',.78)
 side('M841 570 Q849 592 874 599 L863 613 Q850 600 841 570Z','#c5b9d5')
 side('M844 559 Q857 534 875 539 L888 550 Q863 545 844 559Z','#efe6f1')
 // Fitted waist and collar. The centre seam remains registered to the buckle.
 const waist=ink.pen((u,v)=>mix(centre,b,smooth((v-593)/45)))
 waist('M853 583 L953 579 L953 638 L939 646 L870 645 L860 616Z','#50465b')
 waist('M878 613 Q904 621 917 612 Q922 615 944 614 L943 632 L874 630Z','#493f53')
 cel(ink,art,belt,[920,647],b,.038*hip)
 const neck=ink.pen((u,v)=>mix(p.head,centre,smooth((v-463)/48)))
 neck('M872 455 Q890 471 914 460 L913 504 L931 515 L871 545 L863 508Z','#edbdb1')
 neck('M870 454 Q886 472 912 460 L908 489 L896 497 L874 481Z','#dfa4a4')
 neck('M870 469 Q878 469 890 479 L882 486 L873 487Z','#ce9299')
 neck('M867 483 Q878 478 889 483 L893 504 L882 503 L869 497Z','#50465b','#efc192',1.58)
 neck('M873 486 L887 485 L884 493Z','#655b71')
 neck('M909 483 Q921 491 947 490 Q946 503 970 514 C929 513 920 511 909 498Z','#c8bbd5')
 neck('M917 486 Q922 500 940 508 Q932 507 921 503Z','#afa2c4')
 const plateAt=[914,544]
 const a=ink.pen((u,v)=>mix(centre,farPos,smooth((u-939)/32)))
 a('M927 536 Q953 514 970 540 L973 573 L966 590 Q967 570 947 549Z','#dcd3e6')
 const dark=()=>cel(ink,art,armor,[987,535],farPos,r-.055*t)
 dark()
 const anchor=mix(centre,farPos,.1*rise)
 cel(ink,art,thread,[966,585],anchor,.095*t+.052*lift)
 cel(ink,art,plate,plateAt,centre,plateAngle)
 // The far pauldron is hidden along its inside edge when the near plate passes it.
 ink.g.save()
 const cut=919+centre[0]
 ink.g.beginPath()
 ink.g.moveTo(cut-20,410);ink.g.lineTo(1220,410);ink.g.lineTo(1220,717)
 ink.g.lineTo(cut+68,695);ink.g.lineTo(cut+51,586+c[1]);ink.g.lineTo(cut+34,555+c[1])
 ink.g.lineTo(cut+18,537+c[1]);ink.g.closePath();ink.g.clip()
 dark()
 ink.g.restore()
 head(ink,p,art)
}
