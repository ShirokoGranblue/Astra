// The face, throat and plate have three centres of rotation. Connect them at
// the clavicle. Track the source only while the collar is actually visible.
import {add,mix,smooth} from '../../S1/v007/ink.mjs'
import {cel} from '../v008/cel.mjs'
import {skull} from './skull.mjs'
import {readFileSync} from 'node:fs'
const source=JSON.parse(readFileSync(new URL('../v002/source.json',import.meta.url)))
const swing=(x,y,r)=>[x*(Math.cos(r)-1)-y*Math.sin(r),y*(Math.cos(r)-1)+x*Math.sin(r)]
const join=[900,508]
const platePivot=[914,544]
const throat='M886.7 481 Q894 481 897 489 L899 489 Q900 481 909.7 482 L910 499 L906 504 L910 509 L904 518 L892 510 L894 507 L890 504 L886 502Z'
export function anchors(p){
 const {n,head,chest:c,belt:b,yaw:t,lift}=p
 const face=skull(p)
 const origin=add(head,[face.lead,face.lift])
 const jaw=add(origin,swing(36,38,face.tilt))
 const offset=[0,1].map(i=>[-1,0,1].reduce((z,j)=>{
  const a=source[Math.min(25,Math.max(0,n+j))]
  return z+(a.neck[i]-a.chin[i])*(j===0?.5:.25)
 },0))
 const nominal=[c[0]+7*t+2*lift,c[1]+1.8*t]
 const angle=Math.atan2(c[0]-b[0],188)+.048*t+.012*lift
 const old=add(nominal,swing(-14,-36,angle))
 const blend=smooth((n-2)/5)*(1-smooth((n-27)/13))
 const ring=mix(old,add(jaw,offset),blend)
 const turn=angle*(1-blend)+(.42*face.tilt+.012*t)*blend
 const centre=mix(nominal,add(ring,swing(14,36,angle)),.55*blend)
 const upper=(x,y)=>add(ring,swing(x-join[0],y-join[1],turn))
 const lower=(x,y)=>add(centre,swing(x-platePivot[0],y-platePivot[1],angle))
 const brow=(x,y)=>add(origin,swing(x-884,y-442,face.tilt))
 return {centre,upper,lower,brow,ring,turn,angle,blend,jaw,old,offset}
}
export function shoulder(ink,p,parts){
 const {upper,lower,brow}=parts
 const {lift}=p
 const socket=[p.sx-787,p.sy-557]
 const skin=ink.pen((x,y)=>{
  const spine=mix(upper(x,y),lower(x,y),smooth((y-500)/57))
  // Controls next to the cap travel with the arm. Seat the concave fold on
  // the body even when the elbow is projected directly on top of the cap.
  const f=smooth((862-x)/62)*(1-smooth((y-554)/32))
  return mix(spine,socket,f)
 })
 const u=skin('M789 545 C811 523 849 519 880 494 L900 502 L904 555 L854 602 C836 591 835 570 817 565 Q800 562 789 560Z','#f7d6c8','#cb9799',.86)
 ink.within(u,()=>{
  skin('M794 537 Q816 548 828 550 C846 555 862 541 884 521 L852 605 L806 583Z','#e9b4ac')
  skin('M798 533 Q815 555 842 557 Q833 551 827 542 L828 536 Q817 540 803 526Z','#dc9fa0')
  skin('M809 533 Q844 519 875 500 C865 516 849 517 838 524 Q827 531 809 533Z','#ffe3d3')
  skin('M827 548 C834 550 845 557 853 555 Q837 556 827 548Z','#dc9d9c')
  skin('M824 548 Q820 552 823 560 Q828 568 832 571 Q827 559 824 548Z','#d59a9a')
  skin('M832 564 Q837 573 842 576 L848 594 L832 584Z','#edbdb2')
 })
 if(lift>.1){
  ink.g.save();ink.g.globalAlpha=smooth((lift-.1)/.48)
  const cap=ink.pen(()=>socket)
  cap('M778 542 Q797 537 819 543 Q822 555 827 563 C816 572 791 579 773 565Z','#eae1ee','#ab9dbb',.84)
  cap('M774 553 C790 571 809 559 822 553 L827 563 C815 572 791 579 773 565Z','#d4c7df')
  cap('M819 543 Q822 555 827 563',null,'#f3c7a2',2.2)
  cap('M819 544 Q821 555 826 563',null,'#ffe8c6',.83)
  ink.g.restore()
 }
 const throatPen=ink.pen((x,y)=>mix(brow(x,y),upper(x,y),smooth((y-465)/21)))
 throatPen('M873 449 L912 462 Q905 488 917 500 C926 506 936 508 951 514 L959 537 L882 532 L859 510 L871 496 Q878 487 873 449Z','#f3c3b4')
 throatPen('M872 454 L912 461 Q910 475 906 479 C895 481 889 490 881 493 L872 491Z','#dfa0a0')
 throatPen('M878 465 Q886 474 906 478 Q898 479 891 476Z','#cf9094')
 throatPen('M908 479 Q908 485 911 492 L909 500 Q904 484 908 479Z','#f9d8c6')
}
// The pale shoulder return is behind the single gold-trimmed halter. Keep
// the two facets of the high collar and the small blue clasp in one cel.
export function inset(ink,p,parts){
 const {upper,lower}=parts
 const joint=(x,y)=>mix(upper(x,y),lower(x,y),smooth((y-506)/31))
 const trim=ink.pen(joint)
 trim('M867 531 Q881 513 887 501 L903 496 Q922 513 949 525 L953 553 L914 574 L860 552Z','#ffe3d8')
 trim('M882 509 L897 511 L914 525 L900 520 L882 523 L871 536 L864 538Z','#f5cfc1')
 trim('M912 507 L945 528 L948 543 L926 534Z','#f9d7c9')
 trim('M886 522 Q893 518 896 519 Q889 520 884 526Z','#fff1e5')
 trim('M916 523 L933 532 L922 531Z','#fff2e5')
 const chain='M903 513 Q904 522 911 535'
 trim(chain,null,'#f0bd93',2.1)
 trim('M906 521 L910 526 L907 529 L904 525Z','#fff3db','#f8cb9e',1.2)
 // A narrow band continuing around the side of the silver breastplate.
 const strap='M895 505 Q886 520 868.5 535 Q862 549 854 565'
 const far='M905 505 Q921 522 940 533 L947 538'
 for(const s of [strap,far]){
  trim(s,null,'#dda48e',6.66)
  trim(s,null,'#f9c99e',6.6)
  trim(s,null,'#ffe0bd',5.1)
  trim(s,null,'#574e62',3.64)
 }
 trim('M890 508 Q879 521 865 534 Q873 526 880 520 Q887 514 890 508Z','#fff1d6')
 trim('M867 536 Q862 542 859 549 Q864 544 867 536Z','#ffd7b0')
 trim('M874 520 Q881 514 886 509 L882 514Z','#ffebda')
 trim('M908 504 Q918 510 930 518 L925 518 L918 514Z','#fff0dc')
}
export function collar(ink,art,parts){
 const {upper,ring,turn}=parts
 const pen=ink.pen((x,y)=>add(upper(x,y),[(1-parts.blend)*Math.max(0,888-x),0]))
 if(parts.blend>.03){
 pen('M874 481 Q886 479 891 487 L892 503 L873 498Z','#51485e','#fac692',1.55)
 pen('M875 483 L885 484 L886 492 Q880 487 875 488Z','#655c73')
 pen('M874 482 Q886 480 890 485',null,'#ffe3b5',.87)
 pen('M882 500 L885 486 L889 486 L893 495 L892 503Z','#50455d')
 }
 cel(ink,art,throat,join,ring,turn)
}
