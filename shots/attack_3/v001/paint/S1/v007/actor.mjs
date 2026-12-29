import {mix,add,zero,smooth} from './ink.mjs'
const cream='#f1e7ef',gold='#fbd1ab',thread='#edc193'
export function mantle({pen,within,gem,star,grad,cel,draw},p,art){
 const flow=(x,y)=>{
  const a=mix(p.shoulder_r,p.cape_trim,smooth((y-562)/296))
  const b=mix(p.cape_star,p.cape_tip,smooth((y-900)/112))
  return mix(a,b,smooth((y-806)/86))
 }
 const q=pen(flow)
 const mantle=q('M951 561 L990 553 Q1018 563 1045 601 L1081 685 Q1101 712 1074 753 C1093 814 1152 941 1158 1017 Q1121 978 1075 965 L1033 940 C1016 823 975 731 951 561Z',grad(989,571,1111,998,'#443a70','#5f5297','#66589a'),'#9888ac',1)
 within(mantle,()=>{
  q('M978 580 C1002 680 1083 819 1088 848 Q1012 797 1028 882 L966 681Z','#47377975')
  q('M994 595 Q1037 677 1069 722 Q1077 694 1081 676Z','#463b77')
  q('M996 630 Q1079 727 1084 699 Q1088 741 1041 774 Q1084 679 1024 715Z','#8472af6a')
  q('M1109 884 L1142 968 L1119 919 L1115 936Z','#56488a')
  q('M1020 793 L1088 862 Q1042 906 1141 963 L1160 1001 L1105 981 L1031 948Z','#bfb3d6')
  q('M1032 806 Q1089 841 1085 891 L1059 957 L1029 923Z','#dcd1e6')
  q('M1069 859 Q1100 925 1147 959 L1161 1016 Q1084 981 1049 938Z',cream)
  q('M1069 882 Q1105 930 1149 961 L1161 1015 Q1130 985 1107 972Z','#f4e9f1')
  q('M1068 887 Q1089 919 1110 931 C1146 950 1140 966 1128 955 Q1117 943 1146 960 L1152 969 M1075 917 C1063 931 1086 942 1091 939 C1107 929 1073 915 1097 941 Q1121 969 1115 949 Q1110 944 1108 953 M1137 980 Q1150 975 1140 968 Q1132 974 1158 989',null,gold,3.25)
  q('M1087 913 Q1108 931 1116 940 C1144 962 1145 972 1135 965 C1127 957 1145 966 1149 978 Q1129 955 1129 965 C1134 971 1118 956 1118 955 Q1126 938 1111 942 Q1098 949 1097 940',null,'#f3c795',1.8)
  q('M979 678 C1005 790 1073 810 1088 878 C1029 837 1004 817 990 773Z',cream)
  q('M984 689 C1011 803 1067 815 1081 861 Q1036 841 999 797',null,gold,2.6)
  q('M1035 801 Q1020 818 1047 827 Q1053 821 1040 816 M1060 851 C1065 834 1053 833 1055 843 Q1061 856 1072 854',null,gold,3)
 })
 star(...add([1024,719],flow(1024,719)),24,15,-.23)
 star(...add([1110,896],p.cape_star),24,15,-.31)
 gem(...add([1027,817],flow(1027,817)),10.6,18,-.20)
 // Free hand and sleeve are a single rigid drawing pivoted under the cape.
 const da=Math.atan2((p.elbow[0]-p.hand[0]),118)
 cel(art,'M1064 704 Q1073 704 1082 715 L1116 798 L1117 835 L1100 853 L1084 846 L1083 832 L1091 824 L1083 823 L1071 784 L1066 781 L1052 741Z',[1094,817],p.hand,da)
 q('M970 569 Q1026 643 1067 666 Q1080 673 1087 699 Q1031 667 1013 659 Q982 635 970 569Z',cream,'#ad9ebe',.84)
 q('M979 603 Q1007 645 1044 654 Q1065 659 1081 684 M1018 641 Q1025 653 1029 646 C1031 639 1022 646 1048 661 Q1053 663 1052 653',null,gold,2.7)
 gem(...add([1002,649],flow(1002,649)),10,17,-.16)
}
export function upper({cel,pen,draw,within,grad},p,art){
 // Head, collar, breastplate and free pauldron retain the approved art.
 // The waist is the body's pivot. Chin and ear determine head inclination.
 draw('M911 483 Q948 462 967 501 L975 532 L938 548Z','#c6bad7')
 const ct=p.belt,turn=(p.chest[0]-ct[0])/101
 cel(art,'M844 518 L879 492 L910 476 L961 517 L976 566 L975 645 L982 668 L981 685 L970 689 L945 687 L927 684 L912 683 L890 683 L851 696 L853 681 L868 662 L867 641 L852 614 L845 593 L833 569Z',[920,647],ct,turn)
 const a=(p.shoulder_r[1]-p.chest[1])/72
 cel(art,'M935 545 L964 499 L982 492 L1001 468 L1021 451 L1020 475 Q1020 511 1017 520 L1034 531 L1023 558 Q1042 561 1052 598 Q1050 614 1042 623 L1020 629 L997 631 L973 598 L965 602 L960 571Z',[987,535],p.shoulder_r,a)
 // Crown is protected through both blinks. The isolated hair spring is
 // drawn first, so the root disappears under the same parting every time.
 const head=mix(p.ear,p.chin,.5)
 const theta=(p.rose[1]-p.ear[1])/135
 const tuft=pen((x,y)=>mix(head,p.ahoge,smooth((347-y)/36)))
 tuft('M890 352 Q869 348 873 325 C877 300 912 294 920 312 Q924 319 920 324 C922 306 892 298 884 321 Q877 337 896 351Z','#dbd1ea','#b0a2c6',.96)
 tuft('M885 315 Q872 338 891 349 Q878 335 885 315Z','#b3a6c9')
 tuft('M875 323 Q885 297 910 304',null,'#f5edfa',1)
 cel(art,'M789 269 L848 274 L860 307 L860 341 L884 344 Q906 342 931 349 L934 330 L976 302 L1001 407 L971 431 L980 478 L963 508 L936 510 L908 481 L885 503 L863 509 Q836 507 823 511 L810 492 L823 461 L827 422 L824 400 L806 378 L775 362 L779 296Z',[884,442],head,theta)
 // Locks joining the exposed part of the neck.
 cel(art,'M830 407 L847 416 L858 435 L879 458 L884 485 L883 511 L852 553 L832 550 L826 530 L800 513 L837 493 Q848 474 842 436Z',[884,442],head,theta)
}
export function shoulder({pen,grad,within,star},p){
 const off=(x,y)=>mix(p.shoulder_l,p.shoulder_l_tip,smooth((y-545)/62))
 const map=(x,y)=>mix(off(x,y),p.chest,smooth((x-805)/52))
 const q=pen(map)
 const base=q('M862 505 C854 529 846 551 850 574 C827 593 781 592 755 607 Q784 541 802 519 C812 509 843 510 862 505Z',grad(817,517,836,600,'#f3eaf3','#ede2ed'),'#aa9cb8',1)
 within(base,()=>{
  q('M813 513 Q830 537 844 576 Q854 561 867 518 L863 500Z','#e0d4eb')
  q('M861 506 Q835 525 840 553 Q848 527 865 519Z','#f6ebf2')
  q('M751 607 C783 591 818 596 845 574 Q825 527 801 513',null,gold,6.8)
  q('M754 604 Q795 594 840 574',null,'#ffdfbf',1.6)
 })
 star(...add([801,561],map(801,561)),17.5,15,.24)
}
