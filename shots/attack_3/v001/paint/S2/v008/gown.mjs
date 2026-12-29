// S2, s02_t04. Master coordinates. Run gown/measure.py to remeasure the source.
// Source frames only supply timing and landmarks. The cloth, ornaments and
// greaves are inked separately. The shoe cels use the locked S1 ankle pose.
import {readFileSync} from 'node:fs'
import {cel as ornament} from './cel.mjs'
import {mix,smooth,zero,scale,add} from '../../S1/v007/ink.mjs'
import * as start from '../../S1/v007/gown.mjs'
const tracks=JSON.parse(readFileSync(new URL('../v002/gown/tracked.json',import.meta.url),'utf8'))
const endS1=JSON.parse(readFileSync(new URL('../../S1/v008/motion/tracks.json',import.meta.url),'utf8'))['0071']
const first=Object.fromEntries(Object.entries(endS1).map(([k,v])=>[k,scale(v,64/45)]))
const edge='#a295b2',deep='#574c87',cream='#f1e7ef',gold='#fbd1ab',thread='#e8b591'
const offset=(a,b)=>[a[0]-b[0],a[1]-b[1]]
// The left pendant is obscured by the second streamer at 0013..0021.
// Continue the cord out from behind the moving hem into the white tassel.
const tassels=[
 // frame, visible tassel, rear streamer star, rear crystal
 [0,357,259,432,246,433,290],[6,358,261,430,247,433,291],
 [10,356,263,423,248,425,292],[12,353,263,408,247,403,289],
 [15,347,264,377,246,366,286],[18,341,265,355,242,348,282],
 [24,327,256,367,242,350,282],[30,326,251,382,246,362,285],
 [36,332,254,393,249,374,290],[42,344,259,407,253,390,293],
 [48,356,268,420,257,405,298],[54,362,273,425,263,416,303],
 [60,357,273,423,264,417,304],[66,349,271,417,263,411,304],
 [71,343,266,412,261,405,303]]
function frame({n,belt}) {
 const at=(i,k)=>tracks[Math.max(0,Math.min(71,i))][k]
 const read=(k,base=k)=>{
  const d=add(scale(add(at(n-1,k),at(n+1,k)),.25),scale(at(n,k),.5))
  return add(first[base]??zero,scale(offset(mix(at(n,k),d,smooth(n/3)),at(0,k)),64/45))
 }
 const knot=(i,j)=>tassels[Math.max(0,Math.min(tassels.length-1,i))][j]
 const i=Math.max(0,tassels.findLastIndex(a=>a[0]<n)), t=(n-knot(i,0))/(knot(i+1,0)-knot(i,0))
 const c=j=>{
  const a=knot(i-1,j),b=knot(i,j),u=knot(i+1,j),v=knot(i+2,j)
  return (b+.5*t*(u-a+t*(2*a-5*b+4*u-v+t*(3*(b-u)+v-a)))-knot(0,j))*64/45
 }
 const left=[c(1),c(2)]
 const s=read('sash'),tip=read('sash_tip')
 return {n,belt,turn:smooth((n-8)/29),open:smooth((n-8)/10),
   waist_l:mix(read('waist_l'),belt,.24), waist_r:mix(read('waist_r'),belt,.24),
   skirt_l_upper:read('top','skirt_l_upper'),outer:read('upper'),edge:read('edge','skirt_l_edge'),
   low:read('low'), star:read('star','skirt_l_star'), hi:read('hi'),corner:read('corner'),
   elbow:read('elbow','skirt_l_elbow'),tube:read('tube'),fold:read('fold'),tip:read('tip','skirt_l_tip'),
   blue:read('blue'),back:read('back','skirt_l_back'),pleat:read('pleat','skirt_l_pleat'),
   inner_tip:read('inner','inner_tip'), back_train:scale(read('inner'),.38),
   skirt_r_back:read('rb','skirt_r_back'),skirt_r_tip:read('rp','skirt_r_tip'),
   skirt_r_top:mix(read('waist_r'),read('right'),.55),skirt_r_star:read('right','skirt_r_star'),
   knee_l:read('knee_l'),knee_r:read('knee_r'),
   sash:s,sash_tip:tip,second:[c(3),c(4)],crystal:[c(5),c(6)],
   ribbon_l:add(first.ribbon_l,left),ribbon_r:read('ribbon_r')
 }
}

// Behind both legs. The two flyaway tips pull against the weight of the waist.
export function train(ink,pose){
 if(!pose.n)return start.train(ink,first)
 const {pen,grad,within}=ink,p=frame(pose)
 const kick=smooth((pose.n-3)/15)
 const q=pen((x,y)=>{
  const lip=mix(p.blue,p.back,smooth((x-521)/71))
  const side=x<890?mix(mix(lip,p.pleat,smooth((x-592)/103)),p.back_train,smooth((x-695)/160)):mix(p.back_train,p.skirt_r_back,smooth((x-892)/178))
  const joinSide=x<890?mix(first.skirt_l_back,first.back_train,smooth((x-614)/208)):mix(first.back_train,first.skirt_r_back,smooth((x-892)/178))
  const held=add(joinSide,offset(p.back,first.skirt_l_back))
  const [dx,dy]=mix(mix(p.belt,held,smooth((y-665)/481)),mix(p.belt,side,smooth((y-695)/462)),smooth((pose.n-1)/8))
  // The lining fans out behind the outer panel and under the back of
  // the near knee. Leave a separate lip on the far side of the ankle.
  const swing=smooth((y-678)/118)*(1-smooth((y-881)/231))*smooth((860-x)/74)
  const fan=smooth((x-985)/68)*smooth((y-818)/210)*smooth(pose.n/11)
  const hem=x<690&&x>596&&y>=1190&&y<1250
  return [dx-96*p.turn*swing+fan*(25+p.skirt_r_tip[0]*.86),dy+fan*7-(hem?25*kick:0)]
 })
 // Deep back face is exposed only as the pale lip sweeps upward.
 const [x,y]=add([695,1190],p.pleat)
 const [a,b]=add([592,1283],p.back)
 const [u,v]=add([800,1156],p.back_train)
 const [h,k]=add([521,1246],p.blue)
 const d=y-49*kick
 const {draw}=ink
 if(kick){
  const [left,bottom]=mix([x+28,y-40],[x-55,y+4],kick)
  draw(`M${left-54*kick} ${bottom-16} Q${left-12} ${bottom+14} ${left+32} ${bottom} Q${x-21*kick} ${bottom-5} ${x-10*kick} ${d-18} L${x+25} ${d-84}Z`,deep)
 }
 const back=q('M870 683 Q821 792 764 884 C692 941 556 1011 521 1246 Q554 1274 592 1283 Q599 1225 650 1192 Q665 1210 681 1209 Q684 1191 695 1190 C735 1125 800 1193 866 1166 Q873 1162 878 1122 L898 1109 C896 1149 861 1181 911 1191 L909 1205 Q951 1232 1056 1161 L1086 941 L998 726 L955 670Z',grad(604,1219,1023,921,'#eadeef','#c8bedb','#b8aece'),edge,.96)
 within(back,()=>{
  q('M551 1252 L802 966 L704 1075 L522 1218 L500 1255Z','#c2b5d6')
  q('M571 1262 Q731 1089 751 974 L639 1172Z','#e4dbeb')
  q('M651 1194 Q666 1183 702 1189 L788 997 Q722 1076 651 1194Z','#e9dfef')
  q('M696 1191 Q580 1176 573 1265 L678 1280Z','#bcaecb')
  q('M853 1154 L888 1063 L861 1179Z','#bbafce')
  q('M816 968 C805 1092 831 1169 872 1164 L883 1109Z','#cabfd8')
  q('M892 1150 Q967 1090 988 812 L1041 1080 L953 1195 L908 1190Z','#c6bad7')
  q('M891 1180 L954 1203 Q917 1195 899 1202Z','#aea2c4')
 })
 // The raised lining exposes a deep reversed pleat and a new fold shadow.
 if(kick)within(back,()=>{
  ink.g.globalAlpha=kick
  draw(`M${h} ${k} Q${h+42} ${k-61} ${x+96} ${y-253} Q${u+89} ${v-247} ${u+40} ${v} C${u-73} ${v-34},${x+35} ${y+14},${x+18} ${y+3} Q${x-64} ${d-25} ${a} ${b} Q${a-39} ${b-9} ${h} ${k}Z`,'#d9cee6')
  draw(`M${h} ${k} Q${h+18} ${b-6} ${a} ${b} Q${x-53} ${d-43} ${x+25} ${y-2} Q${x-4} ${y-56} ${x+50} ${y-188}Z`,'#e9deef')
  draw(`M${h+68} ${k-29} Q${x+12} ${y-92} ${x+114} ${y-276} Q${x+82} ${y-142} ${x+6} ${y-78}Z`,'#c6b9d550')
  draw(`M${x+16} ${y} Q${x-19} ${y-39} ${x+42} ${y-167} Q${x+25} ${y-70} ${x+62} ${y-24}Z`,'#b8acd258')
 })
 // Short light fold in the centre, with a separate turned-under lip.
 const f=pen((x,y)=>mix(p.belt,p.inner_tip,smooth((y-740)/394)))
 f('M846 1137 Q880 1165 920 1147 Q926 1092 879 1064Z','#aa9ec2')
 f('M922 783 Q883 935 847 1139 Q880 1122 920 1145 L940 836Z',grad(882,828,884,1142,'#b6aaca','#cbbfdd','#e9dff1'),edge,.85)
 f('M847 1139 Q880 990 889 987 C901 1012 890 1104 896 1093 Q914 978 919 1144 Q878 1122 847 1139Z','#e9dff1')
}

// Rigid greaves, straps and anchored feet. The overlapping skirt is drawn later.
export function legs(ink,pose,art){
 if(!pose.n)return start.legs(ink,art)
 const {grad,cel,within,pen}=ink,p=frame(pose)
 // Thigh straps follow the femur. Below the patella the calf returns to the
 // original ankle on each side. The sole never takes any hip displacement.
 const fit=(x,y)=>{
  const side=x<923
  // S1 garments were registered to measured displacements, but the leg
  // artwork was inked in absolute coordinates. Cancel this offset at the join.
  const rest=1-smooth(p.n/12)
  const delta=k=>offset(p[k],scale(first[k],rest))
  const thigh=delta(side?'waist_l':'waist_r')
  const knee=delta(side?'knee_l':'knee_r')
  return y<1071?mix(thigh,knee,smooth((y-709)/298)):scale(knee,1-smooth((y-1071)/117))
 }
 const draw=pen(fit)
 const hosiery=grad(856,723,837,1060,'#484052','#564e63','#544d62')
 draw('M871 754 L983 750 L1004 844 L998 1010 L950 1014 L942 798 L914 788 Q897 900 849 1010 L797 1010 Q816 919 871 754Z',hosiery,edge,1)
 draw('M860 814 L900 811 L852 997 L811 997Z','#49435460')
 draw('M947 852 L1008 903 L998 1008 L979 1008Z','#493e5445')
 // Short shorts and the two matte bands.
 draw('M862 743 L975 753 L988 831 L948 837 L944 815 L905 812 L903 838 L853 829Z','#4d445e')
 draw('M855 831 Q882 836 903 836 L889 886 Q854 885 838 880Z','#f9decd','#ac8f92',.9)
 draw('M944 836 Q979 835 984 831 L998 883 Q965 889 945 886Z','#fae1cf','#ac8f92',.86)
 draw('M850 848 Q886 853 899 852 L895 870 Q869 868 846 864Z','#4c4258')
 draw('M945 853 Q980 853 991 849 L993 866 Q969 869 945 868Z','#504658')
 draw('M849 848 L871 850 L868 869 L846 866 Z M965 852 L984 851 L985 868 L966 868Z',null,thread,2.1)
 draw('M868 856 L868 862 M968 856 L968 862',null,'#fff0c8',2)
 draw('M853 831 Q880 836 902 835 L901 844 Q873 844 851 838Z','#d698942e')
 draw('M944 835 Q980 834 983 831 L985 837 Q964 842 944 842Z','#df9b903f')
 draw('M848 841 L863 844 L848 882 L835 879Z M977 842 L986 839 L996 881 L983 884Z','#cf858426')
 draw('M843 881 Q871 885 892 885 L889 898 Q862 891 839 885Z M946 885 Q964 886 998 882 L997 887 L947 892Z','#473d546b')
 // The two enamel settings retain the same engraving and rim width for
 // every exposure. Only the supple leather between knee and ankle bends.
 const shin=pen(fit)
 const L=shin('M772 1068 L830 1068 Q822 1099 810 1127 Q794 1166 785 1197 L753 1197 Q756 1163 759 1130 Q762 1096 772 1068Z',grad(769,1190,807,1066,'#595266','#574f62','#544e60'))
 within(L,()=>{
   shin('M804 1066 Q799 1086 790 1111 Q778 1148 769 1196 Q779 1153 794 1111 Q805 1076 809 1066Z','#716981')
   shin('M770 1197 Q779 1149 792 1108 Q781 1149 770 1197Z','#7b708c88')
   shin('M762 1110 L763 1174 L751 1196Z','#655d715b')
 })
 const R=shin('M945 1066 L999 1066 Q999 1119 997 1166 L998 1195 L965 1195 Q955 1142 947 1106 Q944 1092 945 1066Z',grad(974,1195,974,1060,'#564f62','#585165','#554e61'))
 within(R,()=>{
   shin('M985 1066 Q985 1120 990 1198 Q990 1164 989 1066Z','#716981')
   shin('M988 1069 Q989 1131 991 1187 Q988 1149 988 1069Z','#79718a88')
 })
 // Subpixel placement in a local frame keeps the S1 bicubic sampler's
 // footprint within its bounds even at the furthest right knee position.
 const kneePlate=(path,shift)=>ornament(ink,art,path,zero,shift)
 kneePlate('M800 1007 L850 1007 L837 1037 L828.8 1071 L810 1074 L801 1075 L780 1072 L771 1071 L780 1043 L785 1032Z',fit(812,1044))
 kneePlate('M950 1005 L997.7 1005 L999 1071 L985 1072 L973 1071 L945 1071Z',fit(985,1044))
 cel(art,'M754 1185 L772 1188 L787 1190 L782 1209 L781 1224 L802 1283 L813 1367 L718 1367 L720 1260 L741 1223 L751 1200Z',zero,zero)
 cel(art,'M963 1184 L988 1187 L997 1184 L999 1202 L1008 1229 L1076 1324 L1075 1358 L928 1358 L942 1257 L962 1226 L965 1203Z',zero,zero)
}
function pennant({draw,gem,g},x,y,tilt){
 g.save();g.translate(x,y);g.rotate(tilt)
 draw('M-5 10 Q0 18 5 10 M-5 14 L1 20 L7 14',null,'#ffd9a7',1.4)
 gem(0,0,8,11)
 draw('M-2 6 L-14 15 L-13 52 L0 66 L14 52 L12 15 L2 6Z','#fff4ef',gold,3)
 draw('M0 11 L-6 17 L0 23 L6 17Z M0 21 L0 62 M-8 17 L-13 24 M8 17 L13 24',null,gold,1.85)
 draw('M1 22 L8 21 L9 51 L2 59Z','#fffcfb')
 draw('M-10 21 L-5 25 L-6 52 L0 64 L-12 52Z','#ebdeea')
 g.restore()
}

export function skirts(ink,pose){
 if(!pose.n)return start.skirts(ink,first)
 const p=frame(pose)
 const {draw,pen,grad,within,star}=ink
 const panelMotion=(x,y)=>{
  const root=mix(p.belt,p.skirt_l_upper,smooth((y-683)/41))
  const front=mix(p.edge,p.hi,smooth((x-619)/127))
  const pleat=mix(p.low,p.star,smooth((x-637)/82))
  const apex=mix(p.fold,p.corner,smooth((x-518)/220))
  const elbow=mix(p.elbow,p.tube,smooth((x-548)/122))
  const edgeShift=mix(mix(front,pleat,smooth((y-982)/41)),apex,smooth((y-1024)/32))
  const fold=mix(edgeShift,elbow,smooth((y-1060)/57))
  const tip=mix(p.tip,p.blue,smooth((y-1162)/77))
  const point=mix(fold,tip,smooth((y-1114)/46))
  // Separate the broad outer arc from the inner seam and the rolled hem.
  const upper=mix(p.outer,front,smooth((x-726)/83))
  return mix(root,mix(upper,point,smooth((y-879)/106)),smooth((y-718)/173))
 }
 // Start each pleat at its last position in S1. Each hem control is
 // released to its own track while the wide panel opens.
 const left=(x,y)=>{
  if(p.n>=9)return panelMotion(x,y)
  const front=mix(first.skirt_l_edge,first.skirt_l_star,smooth((x-587)/133))
  const wave=mix(front,first.skirt_l_elbow,smooth((y-993)/101))
  const end=mix(first.skirt_l_tip,first.skirt_l_pleat,smooth((x-521)/180))
  const anchor=mix(first.skirt_l_upper,mix(wave,end,smooth((y-1055)/112)),smooth((y-711)/258))
  const root=mix(p.belt,p.skirt_l_upper,smooth((y-683)/41))
  const free=add(anchor,offset(p.tip,first.skirt_l_tip))
  const top=add(anchor,offset(root,first.skirt_l_upper))
  return mix(mix(top,free,smooth((y-737)/384)),panelMotion(x,y),smooth((p.n-1)/8))
 }
 const right=(x,y)=>{
  const lift=mix(p.skirt_r_top,p.skirt_r_star,smooth((y-817)/186))
  // The inner point falls after the outer white corner has started to lift.
  const corner=mix(p.skirt_r_tip,p.skirt_r_back,smooth((y-1132)/90)*smooth((1090-x)/80))
  return mix(p.waist_r,mix(lift,corner,smooth((y-1018)/154)),smooth((y-687)/174))
 }
 const l=pen(left),r=pen(right)
 const goldWhite=grad(705,883,662,1083,'#eee4ef','#f6ecef','#f1e7ef')
 // Rolled hems reverse direction on the back face.
 l('M885 683 C828 799 787 882 694 975 C619 996 548 999 518 1057 Q505 1082 535 1118 L491 1159 Q486 1186 534 1214 L521 1244 Q524 1240 549 1237 C588 1196 606 1157 639 1133 L671 1118 L707 1066 L752 1065 Q814 916 891 700Z',grad(508,1018,737,1127,deep,'#675ba1','#4b4178'),edge,1)
 l('M523 1238 C562 1229 584 1148 638 1124 Q691 1126 708 1071 Q680 1113 626 1102Z','#695d9c')
 l('M665 1117 Q694 1107 695 1085 Q729 1070 749 1065 L690 1060 L633 1081Z','#51457b')
 // Broad white panel.
 const panel=l('M865 675 L892 690 Q851 809 822 893 C802 947 762 995 742 1053 C697 1051 673 1056 654 1063 Q644 1072 670 1103 C615 1103 561 1104 548 1135 L555 1148 Q503 1152 491 1163 Q512 1132 538 1107 L623 1026 Q552 1021 518 1059 Q538 1031 567 1013 Q'+(594-8*smooth((p.n-1)/8))+' '+(969-19*smooth((p.n-1)/8))+' 692 936 C720 922 719 908 735 884 L766 837 L811 763Z',goldWhite,'#dfc8d5',.9)
 within(panel,()=>{
  l('M566 1015 Q694 944 730 901 L728 868 Q808 758 849 702 L685 995 L733 928 L696 947 Q671 950 566 1015Z','#d7cbe4')
  l('M506 1138 L688 960 C758 888 787 819 877 699 L830 830 Q726 999 506 1138Z','#f3e9f1')
  l('M547 1101 Q691 968 788 860 Q668 1004 547 1101Z','#beaed2')
  l('M735 898 Q799 844 843 751 Q780 836 721 875Z','#c4b5d4')
  l('M888 689 C852 792 792 951 737 1050 Q663 1047 651 1066 Q636 1077 663 1100 C564 1099 546 1116 545 1132 L549 1145 Q502 1149 489 1160 M518 1059 Q551 1019 632 1022',null,gold,5.7)
  l('M542 1135 Q576 1083 650 1091 M639 1076 Q648 1044 691 1046 Q735 1042 741 1025 M722 899 Q796 838 817 774',null,'#f8ca9d',2.3)
  l('M582 1092 Q613 1100 602 1090 Q598 1087 592 1095 M694 1044 Q700 1030 706 1045 Q694 1048 691 1044 M717 1031 Q738 1037 729 1025 M771 839 Q793 831 786 823 Q781 821 779 832',null,gold,2.8)
 })
 for(const [x,y,sz] of [[619,990,23],[637,1051,23],[719,1010,22],[752,958,16]]){
  const pos=add([x,y],left(x,y))
  if(x===619){pos[1]+=24*p.turn;pos[0]+=3*p.turn}
  within(panel,()=>star(...pos,sz,sz*.9,.23+p.turn*.18+left(x,y)[0]/500))
 }
 // Indigo lining on the other side turns in opposite phase.
 r('M951 685 L1010 746 C1044 819 1131 941 1120 1040 L1102 1102 L1100 1181 Q1103 1191 1047 1204 L1000 1224 Q1048 1150 1048 1092 L1030 1082 Q1017 912 949 730Z',grad(1027,751,1093,1183,'#574880','#605594','#67599b'),edge,1.2)
 r('M1072 848 Q1129 909 1098 993 Q1056 1042 1090 1095 L1097 1136 Q1134 1107 1113 1073 Q1104 1048 1148 1024 Q1179 1003 1115 921Z','#665a9c',edge,1)
 r('M1054 910 Q1141 936 1141 982 Q1105 1042 1114 1072 Q1103 1046 1146 1025 Q1180 1006 1119 917 L1082 869Z','#d5cce6')
 r('M1056 906 Q1125 965 1150 999 Q1114 983 1084 1013Z','#b6aacc')
 r('M1046 1092 Q1099 1106 1065 1127 L1051 1146 L1099 1181 Q1111 1120 1046 1092Z',deep)
 const white=r('M959 681 Q1001 812 1027 920 Q1052 1007 1062 1074 C1082 1087 1090 1098 1059 1120 Q1102 1157 1100 1181 L1091 1098 C1070 916 1027 783 983 684Z',cream,edge,.84)
 within(white,()=>{
  r('M973 697 Q1013 829 1061 958 L1032 854 L997 724Z','#d7cde6')
  r('M955 687 Q1048 955 1059 1073 Q1100 1096 1065 1122 Q1101 1159 1103 1172',null,gold,6)
  r('M1078 1070 Q1056 1058 1068 1053 Q1079 1058 1058 1071 M1073 1112 L1096 1126',null,gold,2.25)
 })
 // Long gold piping along the dominant edges sits above the dark lining.
 l('M888 698 C850 809 816 915 772 987 Q753 1026 741 1050 Q694 1047 658 1061',null,gold,6)
 r('M964 698 C1005 769 1048 891 1091 1094 Q1066 1078 1047 1070 Q1036 954 964 698Z',cream)
 r('M961 692 Q998 810 1029 938 Q1048 1016 1047 1069 Q1090 1089 1089 1103',null,gold,5.2)
 for(const [x,y,h] of [[1048,975,19],[1064,1038,24]]) star(...add([x,y],right(x,y)),h,h*.62,-.13)
 r('M1053 1058 Q1064 1075 1070 1073 Q1078 1071 1066 1068 M1067 1120 L1094 1144',null,gold,2.1)
 for(const [root,bottom] of [[add([892,701],p.waist_l),add([822,938],p.ribbon_l)],[add([951,701],p.waist_r),add([1002,941],p.ribbon_r)]]){
  const [x,y]=mix(root,bottom,.55)
  draw('M'+root+' Q'+(x+(bottom[0]<900?-5:6))+' '+y+' '+bottom,null,thread,1.37)
 }
 pennant(ink,...add([822,938],p.ribbon_l),.25-(p.ribbon_l[0]-p.belt[0])/320)
 pennant(ink,...add([1002,941],p.ribbon_r),-.10-(p.ribbon_r[0]-p.belt[0])/290)
}

// The second embroidered tab is hidden under the first one at the S1 join.
// Its blue stone starts moving before the cloth uncovers the star.
function streamer({draw,pen,gem,star,within},p,sash,tip){
 const move=(x,y)=>y<914?mix(p.belt,sash,(y-666)/248):mix(sash,tip,(y-914)/70)
 const s=pen(move)
 const lean=-Math.atan2(tip[0]-sash[0],64+tip[1]-sash[1])
 s('M915 663 L928 663 Q943 811 945 939 L928 962 L910 939 Q912 773 915 663Z','#635793',gold,1.35)
 s('M922 668 L924 753 L926 793 M913 688 L922 695 L932 688 M911 783 L926 797 L940 783 M925 756 L928 761 L934 765 L933 773 L929 776 L925 782 L922 778 L917 776 L916 768 L914 765 L921 761Z',null,'#edbd90',1.6)
 s('M918 671 L922 664 L926 671 L922 675 Z M919 692 L922 686 L925 692 L922 695 Z M921 754 L925 749 L929 754 L925 759Z',gold)
 s('M915 799 L935 791 L943 934 L932 930 L923 838Z','#7465a680')
 star(...add([928,920],sash),20,14,.03+lean*.6)
 s('M916 946 L910 965 L918 972 L928 956 L940 972 L945 965 L937 946 M917 947 L928 963 L938 947',null,gold,2.1)
 gem(...add([927,984],tip),14.5,26,-.10+lean*.6)
}
export function sash(ink,pose){
 if(!pose.n)return start.sash(ink,first)
 const p=frame(pose), {pen,draw,gem}=ink
 const s=pen((x,y)=>mix(p.belt,add(p.belt,[-9*p.turn,0]),smooth((y-670)/145)))
 if(p.open>0)streamer(ink,p,mix(p.sash,p.second,p.open),mix(p.sash_tip,p.crystal,p.open))
 s('M895 671 L945 671 L958 803 L947 822 L925 801 L908 822 L894 800Z','#faf1ef',gold,2.4)
 s('M903 676 L896 797 L907 821 L901 786 L906 698 L921 683 L936 697 L948 790 L942 818 L953 796 L942 673 L933 666 L913 670Z','#ede1e9')
 s('M899 795 L908 795 M903 782 L903 806 M899 790 L907 798 M899 799 L907 790 M945 795 L953 795 M949 782 L949 806 M945 790 L953 798 M945 798 L953 790',null,gold,1.4)
 streamer(ink,p,p.sash,p.sash_tip)
 for(const [x,y,angle,side] of [[844,722,.39,p.skirt_l_upper],[892,695,.10,p.waist_l],[890,758,.14,p.waist_l],[951,695,-.14,p.waist_r],[961,758,-.19,p.waist_r]]){
  const [u,v]=add([x,y],side)
  if(y===695){
   const d=x<920?1:-1
   draw('M'+(u+2*d)+' '+(v-34)+' L'+(u+11*d)+' '+(v-20)+' L'+(u+2*d)+' '+(v+8)+' L'+(u-12*d)+' '+(v-19)+'Z','#fff4ed',gold,2.05)
  }
  if(y>748){
   const dx=x<920?3:-9
   draw('M'+(u+dx)+' '+(v-62)+' L'+u+' '+v,null,thread,1.65)
   draw('M'+(u-4)+' '+(v-18)+' L'+u+' '+(v-23)+' L'+(u+5)+' '+(v-18)+' L'+u+' '+(v-15)+'Z',gold)
  }
  gem(u,v,11.7,y===722?16:18,angle)
 }
}
