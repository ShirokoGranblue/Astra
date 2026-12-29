// Preserve the far arm's S1 spiral, cuff fold and thin fingertips as it
// leaves the mantle. All other outlines and timing come from the S2 sheet.
import {mantle as previous} from '../../v007/actor.mjs'
import {smooth} from '../../../S1/v007/ink.mjs'
const number=/-?[0-9.]+/g
function line(start,end,t){
 const target=end.match(number)
 let i=0
 const d=start.replace(number,x=>(+x*(1-t)+t*Number(target[i++])).toFixed(2))
 if(i!==target.length)throw Error('Mismatched contour '+end)
 return d
}
function color(a,b,t){
 return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
}
export function mantle(ink,p,art){
 if(p.n===0||p.n>=14)return previous(ink,p,art)
 const t=smooth((p.n-1)/13),s=smooth((p.n-1)/9)
 const {draw,grad,g}=ink
 const mark=(d,f,c,w)=>{
  const shape=(a,k=t)=>line(a,d,k)
  if(d.endsWith(' 744Z')){
   // Preserve the tapered cap and move the clipping edge behind the
   // fingers as soon as they are clear of the inner fold.
   const top=Number(d.match(number)[0]),phase=smooth((p.n-1)/5)
   const x=1064*(1-phase)+top*phase
   const y=704+phase
   const left=x-11
   const fore=top+29-7*(1-smooth((p.n-1)/6))
   const edge=x+24*(1-phase)+46*phase
   return draw('M'+x+' '+y+' Q'+(x+12)+' '+(716-9*phase)+' '+edge+' '+(748-43*phase)+' L1320 705 L1320 880 L'+fore+' 880 L'+left+' 744Z')
  }
  if(d.startsWith('M1024 633')){
   const tone=grad(1050,729,1088,706,color('#dfd5e5','#c8bcd8',s),color('#f4eaf1','#efe8f1',s),color('#f1e7ef','#f6eaf0',s))
   return draw(d,tone,c,w)
  }
  if(d.startsWith('M1035 687')){
   draw(d,f,c,w)
   g.save();g.globalAlpha=1-s
   draw('M1063 702 Q1076 705 1081 729 L1071 710 L1063 706Z','#d5c9dc')
   draw('M1053 741 L1067 692 L1058 742 L1073 769 L1060 768Z','#e2d9e3')
   g.restore()
   return
  }
  if(d.startsWith('M1053 747')){
   const a='M1053 747 L1064 704 Q1077 718 1095 737 M1060 724 Q1069 726 1079 739 Q1073 729 1066 735 Q1065 738 1072 741 C1073 750 1065 753 1061 752 M1060 762 Q1065 752 1092 750 Q1090 749 1083 743 Q1081 739 1086 738'
   draw(shape(a,s),null,color('#f7d1ad',c,s),w)
   g.save();g.globalAlpha=1-s
   draw('M1065 704 L1083 733 L1092 755 M1067 753 L1076 751 Q1073 743 1067 737 M1082 750 L1084 754 L1088 749',null,'#f8d3b1',2.35)
   draw('M1066 715 L1075 724 L1076 727 L1065 723Z','#f6cfab')
   g.restore()
   return
  }
  if(d.startsWith('M1066 717'))return draw(shape('M1066 716 L1072 721 L1072 722 L1067 719Z',s),f)
  if(d.startsWith('M1065 766'))return draw(shape('M1065 766 Q1081 755 1099 765 Q1103 768 1102 773 Q1080 770 1067 775Z',s),f,c,w)
  if(d.startsWith('M1064 763')){
   draw(shape('M1062 762 Q1076 750 1097 757 L1102 771 Q1081 756 1066 772Z',s),f,c,w)
   g.save();g.globalAlpha=1-s
   draw('M1062 762 Q1067 754 1069 756 L1074 767 L1067 773Z','#d3c9dc')
   draw('M1064 766 Q1068 759 1076 756 Q1084 753 1093 756 L1101 767 Q1086 759 1072 767Z','#eee6f0')
   g.restore();return
  }
  if(d.startsWith('M1096 803'))return draw(shape('M1096 803 C1099 829 1085 827 1084 837 Q1084 840 1095 831 C1089 838 1083 850 1091 847 Q1105 835 1105 829 C1101 843 1104 852 1109 845 Q1116 825 1114 805Z'),f,color('#d0a1a3',c,t),w)
  if(d.startsWith('M1108 806'))return draw(shape('M1103 806 Q1107 825 1101 839 C1100 846 1104 852 1108 844 Q1116 822 1114 806Z'),f)
  if(d.startsWith('M1091 846'))return draw(shape('M1090 846 Q1103 826 1102 821 M1087 835 Q1098 827 1098 817'),null,color('#edb6ae',c,t),w)
  if(d.startsWith('M1090 841'))return draw(shape('M1089 841 Q1097 833 1099 832 L1093 845 Q1086 853 1089 841Z'),f)
  if(d.startsWith('M1073 769'))return draw(shape('M1072 768 Q1080 760 1097 767 C1107 782 1117 788 1114 809 Q1109 807 1102 812 L1095 809 L1079 797 Q1070 789 1072 768Z'),f,c,w)
  if(d.startsWith('M1081 790'))return draw(shape('M1080 791 Q1093 789 1096 809 L1094 818 Q1088 828 1086 818Z'),f)
  if(d.startsWith('M1080 795'))return draw(shape('M1080 795 Q1086 789 1091 796 L1093 815 Q1090 826 1086 818Z'),color('#f8d6cc',f,t),color('#d4a8af',c,t),w)
  if(d.startsWith('M1082 796'))return draw(shape('M1081 796 Q1087 792 1090 796 L1085 802Z M1085 810 L1092 807 Q1092 822 1087 820Z'),f)
  if(d.startsWith('M1093 790')){
   draw(d,f,color('#60556c',c,t),w)
   const n=p.n
   if(n<10){
    // The embroidery is part of the sleeve, masked as it passes beneath
    // the cape edge. The original fold becomes fully hidden by the turn.
    const glint='M1064 704 L1075 716 L1084 734 L1101 763 Q1092 767 1086 765 L1072 767 L1067 772 L1053 741Z'
    g.save()
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
    g.clip(draw(glint))
    // Only the gold motif catches light. Roll the highlight out across
    // the embroidery while keeping a single solid cuff silhouette.
    const edge=1043+70*smooth((n-2)/8)
    g.clip(draw('M'+edge+' 699 L1112 699 L1112 779 L'+(edge-9)+' 779Z'))
    g.drawImage(art,1048,700,62,76,1048,700,62,76)
    g.restore()
   }
   // Warm reflected light on the fingertips and the wrist.
   g.save();g.globalAlpha=1-t
   draw('M1072 768 Q1088 758 1099 769 Q1080 763 1073 775Z','#483e5266')
   draw('M1085 817 Q1087 821 1090 820 L1092 814 L1089 809Z','#fff1e9')
   draw('M1096 809 Q1095 825 1090 830 Q1101 826 1102 814Z','#e9aba988')
   g.restore()
   return
  }
  return draw(d,f,c,w)
 }
 previous({...ink,draw:mark},p,art)
}
