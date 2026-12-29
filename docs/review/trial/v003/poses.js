'use strict';
// Static layout studies. World XY is the unchanged 1024 x 768 game grid.
const sheet = [
  {key:'K04', tick:7, name:'右肩蓄力', heading:'左上', note:'右手提到右肩外，左手向后平衡。重心压在持剑侧，准备向对侧送肩。',
   head:[434,205,-5],hip:[440,375],r:[393,264],e:[346,327],f:[326,251],l:[475,268],el:[527,324],free:[552,397],angle:-148,lean:-4},
  {key:'K07', tick:10, name:'斜上切入', heading:'右上', note:'腰先转，右肩和肘把拳送过身体中线。手已往下，剑尖仍指斜上，刃腹开始切入。',
   head:[480,221,6],hip:[464,385],r:[443,280],e:[512,319],f:[581,355],l:[469,272],el:[393,291],free:[323,319],angle:-31,lean:8},
  {key:'K09', tick:13, name:'向对侧砍落', heading:'右下', note:'顺势俯身，把剑压向 Astra 自身左下方。剑刃保持斜角，在前膝外侧悬空减速。',
   head:[514,260,16],hip:[471,403],r:[461,321],e:[505,390],f:[580,408],l:[476,303],el:[395,300],free:[316,301],angle:36,lean:20},
  {key:'K23',tick:46,name:'朝前跪伏',heading:'朝画右',note:'身体朝向前方敌人。右膝落地，左脚前撑，双手扶在身前同一剑柄上。剑尖在前脚之外。',
   head:[509,350,14],hip:[417,519],r:[461,401],e:[538,428],f:[600,372.63],l:[498,397],el:[558,381],angle:90,kneel:true,lean:30},
  {key:'K23',tick:46,name:'正面视角',heading:'朝镜头',note:'供核对视角。正面也保持右膝落地、左膝抬起，双手合握，剑尖撑地。',
   head:[448,289,0],hip:[448,513],r:[405,362],e:[378,408],f:[448,372.63],l:[493,362],el:[516,396],angle:90,kneel:true,front:true,lean:0}
];
const world = {width:1024,height:768,ground:672,P:[448,672],blade:275.37};
const el=id=>document.getElementById(id);
const rad=a=>a*Math.PI/180;
const n=x=>Math.round(x*100)/100;
const polar=([x,y],a,len)=>[n(x+len*Math.cos(rad(a))),n(y+len*Math.sin(rad(a)))];
const pt=([x,y],u,v)=>[x+u,y+v];
const angleOf=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const swordPoints=p=>({G:polar(p.f,p.angle,24),T:polar(p.f,p.angle,24+world.blade),M:polar(p.f,p.angle,-51.6),L:p.kneel?polar(p.f,p.angle,-28):p.free});
const c={outline:'#302f50',hair:'#dad8f6',hair2:'#b4afd8',hair3:'#918bbc',skin:'#ffdacf',white:'#f6f1fa',ice:'#c7c5e8',
         wing:'#918dbe',wing2:'#6d6a9b',teal:'#79ead1',gold:'#ffda99',ochre:'#d1955c',violet:'#53508c',boot:'#434360',
         deep:'#272941',red:'#ff8475',gem:'#63c8fd',glove:'#373950',lilac:'#c3b7fc'};
function path(d,f,s='none',w=1){return '<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'}
const line=(d,s,w=2)=>path(d,'none',s,w);
const disc=([x,y],r,f,s='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const group=([x,y],a,body)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+body+'</g>';
const at=(p,body)=>group(p,0,body);
function star(p,r,col=c.gold){return path('M'+Array.from({length:8},(_,i)=>polar(p,i*45-90,(i%2?.34:1)*r)).join('L')+'Z',col)}
const gem=(p,r)=>at(p,path('M0 '+(-r)+'L'+(.67*r)+' 0L0 '+r+'L'+(-.67*r)+' 0Z',c.gem,c.gold,1.8));
function wing(base,sign,width,dy){
 const q=(x,y)=>pt(base,sign*x*width,y+dy*x).join(' ')+' ';
 const hinge=q(.51,-45);
 return path('M'+q(0,0)+'Q'+q(.36,2)+hinge+'Q'+q(.96,-30)+q(1,102)+'Q'+q(.82,29)+q(.67,87)+'Q'+q(.5,27)+q(.32,90)+'Q'+q(.19,54)+q(0,80)+'Z',c.wing,c.hair2,3)+
 path('M'+q(0,3)+'Q'+q(.36,4)+hinge+'Q'+q(.96,-22)+q(1,99)+'Q'+q(.83,13)+q(.65,64)+'Q'+q(.54,17)+q(.35,59)+'L'+q(0,71)+'Z',c.wing2)+
 line('M'+q(0,0)+'Q'+q(.36,2)+hinge+'Q'+q(.96,-30)+q(1,100)+'M'+hinge+'Q'+q(.62,-9)+q(.67,85)+'M'+hinge+'Q'+q(.35,16)+q(.32,87),c.hair2,4);
}
function head(p){
 const [x,y,r]=p.head;
 const horn=path('M-20 -14C-67 -28 -23 -58 -54 -69C-17 -62 -49 -44 -4 -31Z',c.ice,c.hair3,1.8)+line('M-38 -54l9 1M-42 -43l13 2M-39 -31l12 -4M-30 -23l9 -6',c.hair3,1.4);
 const eye=path('M-8 -2 Q0 -4 8 0 Q0 6 -6 2Z','#fff2f4')+disc([2,0],3.3,c.violet)+line('M-10 -4Q-4 -3 7 -1',c.deep,2.4);
 const rose=at([31,-20],disc([0,0],9.4,c.ice,c.hair3,2)+line('M0 2Q6 0 2 -4C-5 -6 -9 2 -2 6Q6 9 8 -2',c.hair3,2));
 const lock=path('M-26 -28C-43 -19 -41 18 -27 51Q-28 37 -14 29L-17 -7Q-4 -3 1 -20Q10 -9 4 1Q24 -8 13 -30Z',c.hair,c.hair2,1);
 const common=path('M-37 29Q-55 -44 0 -42Q43 -41 40 16L35 47L-4 26Z',c.hair2,c.hair3,1.4)+
 line('M-3 -39C-39 -68 24 -75 12 -41',c.hair,4)+horn;
 const profile=path('M19 -29Q23 -40 21 -54Q41 -39 34 -20Z',c.ice,c.hair3,1.2)+
 path('M-16 -11L29 -22L34 3L39 8L34 10L32 19L21 30Q8 30 -13 14Z',c.skin,'#cb9c9f',1.3)+
 at([9,3],eye)+line('M25 4l7 -1M0 -3L14 -2M25 16l4 -1',c.violet,1.6)+
 path('M-33 -10Q-27 -45 4 -42Q46 -39 38 9L31 -5L25 2L22 -16Q22 -4 14 0L9 -20Q0 -4 -9 -4L-10 11L-3 16L-17 17Q-25 27 -19 41Q-38 24 -33 -10Z',c.hair,c.hair2,1.3)+
 path('M-16 3L-45 -4L-20 14Z',c.skin,'#ce9b9d',1.3)+rose+gem([-21,15],5)+path('M-21 19L-26 34L-18 36Z',c.white);
 const front='<g transform="scale(-1,1)">'+horn+'</g>'+
 path('M-31 -16L31 -16L29 15L0 33L-29 15Z',c.skin)+at([-13,8],eye)+'<g transform="scale(-1,1)">'+at([-13,8],eye)+'</g>'+lock+
 path('M8 -30Q29 -31 28 10L24 19L31 18L33 39Q52 -15 22 -34Z',c.hair)+rose+
 path('M-29 4L-51 -3L-28 16M29 4L51 -3L28 16',c.skin)+line('M-4 22h8',c.violet,1.6);
 return group([x,y],r,common+(p.front?front:profile));
}
function arm(a,b,end,near){
 const upper=near?c.white:c.ice, lower=near?c.white:'#aaa8cc';
 const seg=(a,b,u,v,fill)=>{const l=dist(a,b);
 return group(a,angleOf(a,b),path('M0 '+(-u)+'Q'+l*.54+' '+(-u+1)+' '+l+' '+(-v)+'L'+l+' '+v+'Q'+l*.5+' '+u+' 0 '+u+'Z',fill,c.outline,2))};
 return seg(a,b,15,12,upper)+disc(b,12,upper)+seg(b,end,12,9,lower)+disc(b,10,lower)+group(end,angleOf(b,end),path('M-36 -12L-11 -10L-9 10L-30 12L-23 1Z',lower,c.gold,2)+line('M-17 -10L-17 10',c.ochre,2)+star([-23,0],5))+disc(end,11,c.glove);
}
function leg(hip,knee,ankle,shoe,side){
 const legSeg=(a,b,u,v,col)=>{
  const d=dist(a,b);
  return group(a,angleOf(a,b),path('M0 '+(-u)+'Q'+d*.43+' '+(-u-3)+' '+d+' '+(-v)+'L'+d+' '+v+'Q'+d*.26+' '+(u+2)+' 0 '+u+'Z',col,c.deep,2));
 };
 return legSeg(hip,knee,23,17,c.boot)+group(hip,angleOf(hip,knee),path('M37 -23H74V23H37Z',c.skin)+path('M48 -24H61V24H48Z',c.glove)+line('M49 -2h11v9H49z',c.gold,1.5))+
 legSeg(knee,ankle,17,10,c.boot)+disc(knee,18,c.boot)+star(knee,14)+gem(knee,7)+
 group(shoe,0,side==='back'?path('M6 -19L30 -36L47 -15L22 -2H-10Q-16 -7 6 -19Z',c.boot,c.deep,2):side==='right'?path('M-12 -52H9L11 -21L15 -7Q16 0 7 0H-7Q-17 0 -15 -7Z',c.boot,c.deep,2):path('M-34 -51H-13L-9 -23Q-6 -12 14 -10L19 -4L17 0H-10L-26 -24V-4H-33L-36 -26Z',c.boot,c.deep,2))+
 star(ankle,13)+gem(ankle,6)
}
function grip(p,a,near){
 return group(p,a,path('M-12 -13Q7 -20 13 -8V9Q3 18 -12 13Z',c.glove,near?c.teal:c.ice,2.5)+line('M-7 5H9M-5 10H7',c.skin,2.3)+disc([-1,-4],4,near?c.teal:c.hair));
}
function weapon(p){
 const {G,T,M,L}=swordPoints(p);
 const chainEnd=pt(M,p.kneel?22:p.angle<0?7:-31,p.kneel?26:p.angle>0?-12:28);
 const sword=group(G,p.angle,
  path('M0 -9L198 -6L275.37 0L198 6L0 9Z',c.gold,c.ochre,1.7)+
  path('M10 0L275.37 0L198 6L10 9Z','#dc9158')+
  line('M23 -5L209 -3',c.white,1.4)+
  path('M-76 -6H0V6H-76Z',c.deep,c.gold,2)+line('M-72 -4L-64 4L-56 -4L-48 4L-40 -4L-32 4L-24 -4L-16 4',c.ochre,1.7)+
  path('M-14 -39Q14 -35 -6 -12L-13 0L-6 12Q14 35 -14 39Q7 42 18 30Q6 25 8 16L23 0L8 -16Q6 -25 18 -30Q7 -42 -14 -39Z',c.gold,c.ochre,2)+
  disc([0,0],10,c.violet)+gem([0,0],9));
 const off=p.kneel?grip(L,p.angle,false):group(L,angleOf(p.el,L),path('M-7 -11L10 -10L17 0L7 12L-9 10Z',c.glove,c.ice,1.6)+line('M6 -7l17 1M9 -1l18 4M9 4l14 7M7 6l10 8',c.skin,3));
 const handle=sword+star(M,12)+line('M'+M+'L'+chainEnd,c.gold,2)+gem(chainEnd,7);
 const cuff=p.key==='K09'?group(p.f,angleOf(p.e,p.f),path('M-37 -11L-14 -10L-12 8L-37 11L-30 0Z',c.white,c.gold,1.8)+star([-26,0],6)):'';
 return handle+cuff+grip(p.f,p.angle,true)+off;
}
function backHair(p){
 const [x,y]=p.head;
 const reach=p.kneel?182:p.tick>=10?253:152;
 return group([x,y],p.kneel?-6:p.tick>=10?13:2,
 path('M-12 -30Q-38 -29 -50 15Q-87 38 -118 30C-163 14 -189 32 -174 61Q-151 24 -111 52Q-69 63 -36 36Q-47 70 -126 72Q-'+(reach+52)+' 86 -'+reach+' 123Q-'+(reach-5)+' 99 -121 111Q-'+reach+' 135 -130 170Q-105 192 -86 169Q-76 143 -27 149L12 61Z',c.hair2,c.hair3,1.6)+
 path('M-17 -25Q-43 13 -73 37C-120 66 -168 31 -171 76Q-166 99 -115 87Q-183 91 -170 133Q-163 92 -112 111Q-87 118 -58 92Q-109 126 -99 151Q-83 176 -58 155Q-88 162 -68 131Q-16 108 -20 61Z',c.hair)+
 line('M-42 18Q-64 61 -118 50Q-191 29 -184 71M-46 109Q-57 155 -98 151Q-165 142 -145 180',c.hair,5));
}
function costume(p){
 const [x,y]=p.hip, [hx,hy]=p.head, mid=[(p.r[0]+p.l[0])/2,(p.r[1]+p.l[1])/2];
 const hem=p.kneel?110:220-(y-375), drift=p.front?0:p.kneel?24:p.tick>=10?72:21;
 return line('M'+[hx,hy+12]+'L'+mid,c.skin,28)+
 line('M'+mid+'L'+[x,y-21],c.deep,58)+
 group(mid,p.lean,path('M-42 3Q0 -15 40 4L32 47L4 57L-37 44Z',c.ice,c.gold,2)+
 path('M-39 6L0 15L37 4L25 23L0 41L-30 24Z',c.white,c.gold,2)+gem([1,16],10)+line('M-31 46L1 54L32 46',c.gold,2.5))+
 at([x,y],path('M-27 -38Q-56 64 '+(-147-drift)+' '+(hem-29)+'L'+(-102-drift)+' '+hem+'Q-98 129 -8 -11L8 -11L'+(85-drift*.2)+' '+(hem-17)+'L'+(115-drift*.2)+' '+hem+'Q60 63 31 -38Z',c.white,c.gold,2)+
 path('M-9 -36L-17 -23L'+(-20-drift*.36)+' '+(hem*.65)+'L'+(-5-drift*.36)+' '+(hem*.72)+'L'+(7-drift*.36)+' '+(hem*.66)+'L12 -36Z',c.violet,c.gold,1.5)+
 star([-5-drift*.36,hem*.56],12)+gem([-6-drift*.36,hem*.69],8)+
 path('M-36 -46H35V-32H-36Z',c.glove,c.gold,2)+path('M-7 -46H7V-32H-7Z',c.glove,c.gold,2)+
 gem([-27,-24],7)+gem([24,-24],7));
}
function draw(p){
 const [x,y]=p.hip, k=p.kneel, front=p.front;
 const anchor=[x,y-83];
 const legs=front?[[[400,649],[375,640],[345,672],'back'],[[516,494],[503,621],[526,670.5],'left']]:
 k?[[[450,649],[322,639],[294,672],'back'],[[552,506],[544,621],[566,670.5],'left']]:
 [[[404+(y-375)*1.44,516+(y-375)*.32],[380,624],[380.5,673.5],'right'],[[488+(y-375)*1.36,517+(y-375)*.28],[492,621],[515,670.5],'left']];
 const tail=k?'M425 535Q256 493 220 600Q197 680 352 653Q215 634 267 587Q309 550 430 586Z':
 'M'+[x,y+22]+'C737 468 687 609 590 613Q556 614 539 635Q547 610 575 603C699 562 572 463 '+[x,y+74]+'Z';
 let body=path(tail,c.hair2,c.hair3,2)+wing(pt(anchor,-12,0),-1,k?145:215,k?36:16)+wing(pt(anchor,9,0),1,k?118:151,k?51:14);
 const hem=k?660:621;
 body+=path('M'+pt(anchor,-24,2)+'Q'+[x-65,y+120]+' '+[x-(p.tick>=10?217:161),hem-50]+'L'+[x-107,hem]+'Q'+[x,hem-73]+' '+[x+111,hem-19]+'L'+[x+117,hem-64]+'L'+pt(anchor,38,0)+'Z',c.violet,c.hair3,1.5);
 body+=backHair(p);
 const pauldron=group(p.l,p.lean,path('M-25 13L-21 -18L-11 -9L18 -39L14 -16L37 -16L23 4L29 26Z',c.glove,c.hair3,2)+star([1,0],17)+gem([1,0],8));
 const{L}=swordPoints(p);
 const far=arm(p.l,p.el,L,false);
 if(!k)body+=far;
 body+=leg([x+23,y],...legs[1])+leg([x-24,y],...legs[0]);
 body+=costume(p);
 if(k){
  body+=far;
  // The raised thigh is in front of the split coat on the kneeling poses.
  body+=leg([x+23,y],...legs[1])+at([x+23,y],path('M-13 -27L18 -32L6 -11L11 20Q-19 30 -16 63Z',c.white,c.gold,2)+gem([2,-20],7));
 }
 body+=pauldron+head(p)+arm(p.r,p.e,p.f,true)+group(p.r,p.lean,path('M-34 22L-17 -14Q0 -27 13 -8L27 9L-4 20Z',c.white,c.gold,2)+star([-6,4],12));
 body+=weapon(p);
 return body
}
function arrow(d,end,a,col=c.red){
 return '<g class="dir">'+line(d,'#24263c',14)+line(d,col,10)+group(end,a,path('M6 0L-32 -20L-23 0L-32 20Z',col,col,3))+'</g>';
}
function directions(i){
 if(i===0)return arrow('M650 151 C777 148 858 237 861 311 C862 374 786 415 699 421',[699,421],176);
 if(i===1)return arrow('M686 99 C864 77 965 219 914 371',[914,371],109);
 if(i===2)return arrow('M921 282 C942 381 894 492 846 540',[846,540],135);
 if(i===3)return arrow('M691 327Q726 408 719 529',[719,529],94,c.teal)+disc([450,672],6,c.teal)+disc([566,670.5],6,c.teal);
 return arrow('M676 359V531',[676,531],90,c.teal)+disc([400,672],6,c.teal)+disc([526,670.5],6,c.teal)
}
const textAt=(x,y,s,col,size=23)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="600" fill="'+col+'">'+s+'</text>';
function vitals(i){
 const p=sheet[i],{G,T}=swordPoints(p);
 if(p.kneel)return line('M'+T+'v-18',c.teal,2)+textAt(T[0]+14,663,'撑地',c.teal,22);
 const st=i===0?'左上':i===1?'右上 31°':'右下 36°';
 const x=i===0?T[0]+18:i===1?T[0]-98:T[0]+21;
 let label=textAt(x,T[1]-16,st,c.gold,23);
 if(i===2)label+=line('M'+T+'V672M'+[T[0]-10,672]+'h20',c.teal,2)+textAt(T[0]+22,641,'88 px',c.teal,23);
 return label;
}
const img=(src,cls='')=>'<image class="'+cls+'" href="'+src+'" width="1024" height="768"/>';
const baseSrc='../../../../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png';
const board=(content,box='0 0 1024 768')=>'<svg class="board" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>';
function tile(i,previous=false,extra=false){
 const p=sheet[i],{G,T,M}=swordPoints(p);
 const prior=img('prior/'+(i===3?'die':'attack_3')+'-'+p.key+'.svg');
 const ground=line('M0 672H1024','#768b9c',1.4)+line('M448 665V679',c.teal,2);
 const ghost=extra&&el('ghost').checked?img(baseSrc,'ghost'):'';
 const mid='<path class="axis" d="M448 75V669" stroke="#adbfcd" opacity=".35" stroke-dasharray="8 10" stroke-width="1.5"/>';
 return board(ground+(previous?prior:ghost+(i<3?mid:'')+'<g class="live">'+draw(p)+'</g>'+directions(i)+
 '<g class="dir">'+disc(T,6,c.teal)+vitals(i)+'</g>'),p.kneel?'119 170 702 527':'8 18 993 691');
}
function makeCard(i){
 const p=sheet[i];
 return '<button type="button" data-show="'+i+'" class="card"><div class="title"><strong><b>'+p.key+'</b>　'+p.name+'</strong><small>起拍 '+p.tick+'</small></div>'+tile(i)+'<div class="caption">'+p.note+'</div></button>'
}
function renderOverview(){
 el('attack').innerHTML=[0,1,2].map(makeCard).join('');
 el('kneel').innerHTML='<figure><div class="title">上版　剑在身后</div>'+tile(3,true)+'</figure>'+
 '<figure><div class="title"><b>本轮　朝前方敌人</b><small>推荐</small></div>'+tile(3)+'</figure>'+
 '<figure><div class="title">朝镜头的正面视角<small>备选</small></div>'+tile(4)+'</figure>';
 el('delta').innerHTML=[0,1,2].map(i=>'<figure><div class="title"><strong>'+sheet[i].key+'　'+sheet[i].name+'</strong><small>上版</small></div>'+tile(i,true)+'<div class="title"><b>'+sheet[i].heading+'　'+(i===0?'持剑侧':i===1?'拳先压下，剑仍上扬':'砍向对侧，剑尖悬空')+'</b><small>本轮</small></div>'+tile(i)+'</figure>').join('');
}
let current=1;
function select(i){
 current=i;
 const p=sheet[i],{G,T}=swordPoints(p);
 el('zoom').innerHTML=tile(i,false,true);
 el('current').textContent=p.key+' · '+p.name;
 el('desc').textContent=p.note;
 el('x').textContent=T[0].toFixed(1);
 el('y').textContent=T[1].toFixed(1);
 el('height').textContent=(672-T[1]).toFixed(1);
 el('angle').textContent=p.kneel?'双手拄剑':p.heading+' '+(p.angle< -90?180+p.angle:Math.abs(p.angle))+'°';
 document.querySelectorAll('[data-i]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.i)===i));
}
renderOverview();
el('tabs').innerHTML=sheet.map((p,i)=>'<button data-i="'+i+'">'+(i<3?p.key:i===3?'跪伏 · 前方':'跪伏 · 正面')+'</button>').join('');
document.querySelectorAll('[data-i]').forEach(btn=>btn.onclick=()=>select(+btn.dataset.i));
document.querySelectorAll('[data-show]').forEach(btn=>btn.onclick=()=>{select(+btn.dataset.show);el('inspector').scrollIntoView({block:'center'})});
el('ghost').onchange=()=>select(current);
el('arrows').onchange=e=>document.body.classList.toggle('hide',!e.target.checked);
el('guides').onchange=e=>document.body.classList.toggle('noaxis',!e.target.checked);
select(current);
