// The sleeve rolls BEHIND the pommel. Construction points are in the
// 2048 master. Paint only the exposed cloth, using the existing foreground
// coverage at the rim. The star, links, wrist and fingers stay in front.
import {createCanvas,makeInk,smooth} from '../v007/ink.mjs'
const W=2048, x0=720,y0=630,w=78,h=58,S=6
const poses={
 37:{
  inner:[[638,757.9],[641,759.1],[645,762.3],[650,764.2],[655,765.0],[660,765.0],[665,764.6],[670,763],[674,761],[678,757.3]],
  line:'M756 643 C763 643 771 644 777 643.5 Q784.2 643.3 784.4 635 L798 635 L798 696 L779 684 C771 680 764 678 756 677Z',
  fold:'M752 667 Q768 676 779 679 Q792 685 798 688 L798 701 L751 681Z',
  hem:'M756 643 C763 643 771 644 777 643.5 Q784.2 643.3 784.4 635 M756 677 C764 678 771 680 779 684 Q783 687 788 690',
  upper:'M754 641 C763 642 766 646 766.8 650 Q764 646 759 645Z',
  lower:'M756 675 Q762 674 765 667 Q764 673 758 677.6Z'
 },
 38:{
  inner:[[636,760.9],[640,762.2],[645,763.6],[650,764.15],[656,763.8],[660,762.8],[665,761.2],[669,758.7],[674,753.8],[677,750.3]],
  line:'M750 640 Q765 640 776 640 Q783 640 783.5 633 L798 633 L798 696 L777 683 Q760 675 749 675Z',
  fold:'M750 666 C769 674 777 679 798 688 L798 697 L748 684Z',
  hem:'M756 640 Q765 640 776 640 Q783 640 783.5 633 M749 675 Q763 676 776 682.6 Q783 687 788 690',
  upper:'',
  lower:'M746 673 C752 674 759 671 762 664 C761 670 757 675 751 676Z'
 }
}
function edge(curve,t){
 let k=curve.findIndex(([s])=>s>=t)
 if(k<0)return curve.at(-1)[1]
 if(k===0)return curve[0][1]
 const [s,a]=curve[k-1],[e,b]=curve[k]
 return a+(b-a)*(t-s)/(e-s)
}
function prepare(n){
 const p=poses[n],c=createCanvas(w*S,h*S),g=c.getContext('2d')
 g.scale(S,S);g.translate(-x0,-y0)
 const {draw,within,grad}=makeInk(g)
 const b=draw(p.line,'#f0e6ed')
 within(b,()=>{
  draw(p.fold,'#d0c5da')
  if(p.upper)draw(p.upper,'#f3cb97')
  if(p.lower)draw(p.lower,n===37?'#cda58d':'#e5bb93')
 })
 draw(p.hem,null,'#a296b5',1.4)
 if(n===37){
  // Foreshortened trace of the same braid in the narrow strip above the handle.
  draw('M723.8 640.9 Q731 642.4 743 644.4 Q735.4 644.6 730 646 L728.6 646Z',
       grad(726,641,727,646,'#f3cd9e','#f9cf9f','#d9a87f'))
  draw('M727.8 642.6 L733 643.7 L730.3 644.7Z','#f3e2e1')
  draw('M725.1 641.3 L731 642.8',null,'#ffe6bf',.8)
 }
 return g.getImageData(0,0,w*S,h*S).data
}
export function wristTurn(n,src,under,mask){
 const out=Buffer.from(src),c=prepare(n)
 const inner=poses[n].inner
 for(let y=635;y<685;y++)for(let x=723;x<792;x++){
  const i=y*W+x,j=i*4
  const ax=x+.5,ay=y+.5
  const sliver=n===37&&x>=723&&x<744&&y>=640&&y<=646
  const u=sliver?4:ax-edge(inner,ay)
  if(u< -1.4||!mask[i])continue
  const yEnd=n===37?682.55:681.1
  const right=n===37?790:787
  const wTop=smooth((ay-635)/2)*smooth((right-ax)/1.5)
  const weight=sliver ? 1 : smooth((u+1.4)/1.55)*wTop*smooth((yEnd-ay)/1.3)
                      * (n===38 && ay>657 ? smooth((790-ax)/7) : 1)
  if(!weight)continue
  let rgb=[0,0,0],sum=0
  for(let v=0;v<S;v++)for(let t=0;t<S;t++){
   const q=4*(((y-y0)*S+v)*w*S+(x-x0)*S+t)
   sum+=c[q+3]
   for(let k=0;k<3;k++)rgb[k]+=c[q+k]*c[q+3]
  }
  for(let k=0;k<3;k++){
   const ink=(rgb[k]+(sliver?src[j+k]:under[j+k])*(255*S*S-sum))/(255*S*S)
   out[j+k]=Math.round(src[j+k]+weight*(ink-src[j+k]))
  }
 }
 return out
}
