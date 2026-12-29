'use strict';
// Static layout studies. World XY is the unchanged 1024 x 768 game grid.
const sheet = [
  {key:'K04', tick:7, name:'右肩蓄力', heading:'左上', note:'剑提到右肩外，前臂带剑侧转。剑格收窄，露出背侧的金边。',
   head:[434,205,-5],hip:[440,375],r:[393,264],e:[346,327],f:[326,251],l:[475,268],el:[527,324],free:[552,397],angle:-148,roll:60,lean:-4},
  {key:'K07', tick:10, name:'斜上切入', heading:'右上', note:'前臂带剑略向内扣。下侧刃口先行，顺着砍落弧线切入，接触时稳住手腕。',
   head:[480,221,6],hip:[464,385],r:[443,280],e:[512,319],f:[581,355],l:[469,272],el:[393,291],free:[323,319],angle:-31,roll:32,lean:8},
  {key:'K09', tick:13, name:'侧身下压', heading:'右上', note:'侧身下压，继续内转至接近侧视。护手两翼重叠，剑尖保持右上 25°。',
   head:[530,263,9],hip:[468,414],r:[484,320],e:[508,396],f:[563,450],l:[488,312],el:[410,299],free:[335,284],angle:-25,roll:84,lean:18,side:true},
  {key:'K23',tick:46,name:'朝前跪伏',heading:'朝画右',note:'下巴略收，视线落在身前的剑柄下方。双手、膝、前脚与剑尖都沿用上版坐标。',
   oldHead:[509,350,14],head:[503,350,36],hip:[417,519],r:[461,401],e:[538,428],f:[600,372.63],l:[498,397],el:[558,381],angle:90,kneel:true,lean:30},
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
 const bow=p.kneel&&!p.previous;
 const eye=bow?path('M-8 0Q-3 0 8 0Q3 5 -7 3Z','#fff2f4')+disc([1,2],2.3,c.violet)+line('M-11 -2Q-7 1 7 0',c.deep,2.4):path('M-8 -2 Q0 -4 8 0 Q0 6 -6 2Z','#fff2f4')+disc([2,0],3.3,c.violet)+line('M-10 -4Q-4 -3 7 -1',c.deep,2.4);
 const rose=at([31,-20],disc([0,0],9.4,c.ice,c.hair3,2)+line('M0 2Q6 0 2 -4C-5 -6 -9 2 -2 6Q6 9 8 -2',c.hair3,2));
 const common=path(p.side?'M-37 29Q-55 -44 0 -42Q39 -41 35 -5L19 11L-10 23L-23 36Z':'M-37 29Q-55 -44 0 -42Q43 -41 40 16L35 47L-4 26Z',c.hair2,c.hair3,1.4)+
 line('M-3 -39C-39 -68 24 -75 12 -41',c.hair,4)+horn;
 const profile=(p.side?'':path('M19 -29Q23 -40 21 -54Q41 -39 34 -20Z',c.ice,c.hair3,1.2))+
 path('M-16 -11L29 -22L34 3L39 8L34 10L32 19L21 30Q8 30 -13 14Z',c.skin,'#cb9c9f',1.3)+
 at([p.side?15:9,3],eye)+line(p.side?'M6 -4L21 -3M25 16l4 -1':'M25 4l7 -1M0 -3L14 -2M25 16l4 -1',c.violet,1.6)+
 path('M-33 -10Q-27 -45 4 -42Q46 -39 38 9L31 -5L25 2L22 -16Q22 -4 14 0L9 -20Q0 -4 -9 -4L-10 11L-3 16L-17 17Q-25 27 -19 41Q-38 24 -33 -10Z',c.hair,c.hair2,1.3)+
 path('M-16 3L-45 -4L-20 14Z',c.skin,'#ce9b9d',1.3)+(p.side?'':rose)+group([-21,15],bow||p.side?-r:0,gem([0,0],5)+path('M0 4L-5 19L3 21Z',c.white));
 return group([x,y],r,common+profile);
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
const offHand=(p,L)=>group(L,angleOf(p.el,L),path('M-7 -11L10 -10L17 0L7 12L-9 10Z',c.glove,c.ice,1.6)+line('M6 -7l17 1M9 -1l18 4M9 4l14 7M7 6l10 8',c.skin,3));
function weapon(p){
 const {G,M,L}=swordPoints(p);
 const chainEnd=pt(M,p.kneel?22:p.angle<0?7:-31,p.kneel?26:p.angle>0?-12:28);
 if(!p.kneel&&!p.previous)return rolledWeapon(p,offHand(p,L));
 const sword=group(G,p.angle,
  path('M0 -9L198 -6L275.37 0L198 6L0 9Z',c.gold,c.ochre,1.7)+
  path('M10 0L275.37 0L198 6L10 9Z','#dc9158')+
  line('M23 -5L209 -3',c.white,1.4)+
  path('M-76 -6H0V6H-76Z',c.deep,c.gold,2)+line('M-72 -4L-64 4L-56 -4L-48 4L-40 -4L-32 4L-24 -4L-16 4',c.ochre,1.7)+
  path('M-14 -39Q14 -35 -6 -12L-13 0L-6 12Q14 35 -14 39Q7 42 18 30Q6 25 8 16L23 0L8 -16Q6 -25 18 -30Q7 -42 -14 -39Z',c.gold,c.ochre,2)+
  disc([0,0],10,c.violet)+gem([0,0],9));
 const off=p.kneel?grip(L,p.angle,false):offHand(p,L);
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
 const hem=p.kneel?110:220-(y-375), drift=p.kneel?24:p.tick>=10?72:21;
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
// Right shoulder toward camera. The far shoulder, wing and hip recede behind the near side.
function sideCut(p){
 const {L}=swordPoints(p);
 const tail=path('M449 434C541 471 653 515 583 597Q556 627 535 637Q541 619 555 610C632 530 517 514 447 479Z',c.hair2,c.hair3,2)+
  line('M554 499Q620 538 577 590',c.hair,3);
 const wings='<g opacity=".74">'+wing([475,312],-1,176,-68)+'</g>'+
  wing([451,316],-1,231,6);
 const lining=path('M453 379Q415 490 242 580L328 627Q396 571 514 612L541 587Q504 511 486 387Z',c.violet,c.hair3,2);
 const back=tail+wings+lining+backHair(p)+arm(p.l,p.el,L,false);
 // Keep both boot contacts in the same game coordinates while the knees take the weight.
 const boots=leg([481,412],[537,522],[492,621],[515,670.5],'left')+
    leg([453,416],[445,526],[380,624],[380.5,673.5],'right');
 const drape=path('M445 381Q424 472 258 558L303 576Q324 563 368 535L315 602L352 610Q434 538 464 411Z',c.ice,c.gold,2)+
    path('M439 385Q417 461 292 564L347 555Q404 519 466 398Z',c.white,c.gold,2)+
    path('M460 386Q459 436 417 511L431 529L445 510Q472 453 476 391Z',c.violet,c.gold,1.8)+
    path('M477 385Q477 458 511 510L518 492Q500 432 492 387Z',c.white,c.gold,2)+
    star([359,532],12)+star([450,483],10)+gem([432,512],8)+gem([483,408],8);
 const dark=path('M470 307L477 288L509 294L512 315Q518 348 489 391L442 380Q474 340 470 307Z',c.deep,c.ochre,1.7);
 const collar=path('M475 310L491 279L523 282L508 318Z',c.skin,c.ochre,1.6)+
    path('M475 307L484 290Q501 294 510 307L505 323L482 317Z',c.deep,c.gold,2.2);
 const chest=path('M476 305Q517 304 537 333Q540 351 514 366L482 354L468 328Z',c.ice,c.gold,2.3)+
    path('M484 317Q510 306 532 327Q500 323 488 347Z',c.white)+
    path('M496 349L536 335Q531 354 514 362Z',c.hair3)+
    line('M496 345Q515 338 536 335',c.gold,2)+group([523,319],-40,gem([0,0],8));
 const belt=path('M445 366L495 379L490 393L440 379Z',c.glove,c.gold,2)+
    group([486,384],14,path('M-6 -7H5V7H-6Z',c.glove,c.gold,2));
 const plate=group(p.r,16,path('M-22 21L-21 -1Q-20 -21 0 -22Q21 -21 23 14L6 34Z',c.ice,c.gold,2)+
    path('M-22 15Q-21 -21 -3 -19Q14 -18 21 13L5 27Z',c.white,c.gold,1.6)+star([1,7],13,c.ochre));
 return back+boots+drape+dark+collar+chest+belt+head(p)+arm(p.r,p.e,p.f,true)+plate+weapon(p);
}
function draw(p){
 if(p.side)return sideCut(p);
 const [x,y]=p.hip, k=p.kneel;
 const anchor=[x,y-83];
 const legs=k?[[[450,649],[322,639],[294,672],'back'],[[552,506],[544,621],[566,670.5],'left']]:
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
function directions(i,p){
 if(i===0)return arrow('M650 151 C777 148 858 237 861 311 C862 374 786 415 699 421',[699,421],176);
 if(i===1)return arrow('M686 99 C864 77 965 219 914 371',[914,371],109);
 if(i===2&&p.side)return arrow('M867 183Q907 233 872 305',[872,305],116);
 if(i===2)return arrow('M921 282 C942 381 894 492 846 540',[846,540],135);
 if(i===3)return disc([450,672],6,c.teal)+disc([566,670.5],6,c.teal);
 return ''
}
const textAt=(x,y,s,col,size=23)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="600" fill="'+col+'">'+s+'</text>';
function vitals(i,p){
 const {T}=swordPoints(p);
 if(p.side)return textAt(T[0]-108,T[1]-24,'右上 25°',c.gold,23);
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

// Project the blade, guard and setting about the local X axis (G → T).
// Y spans the flat. Z is relief above the flat, toward the viewer at zero roll.
// K09. The blade is edge-on enough to see both ridges and the near cutting edge.
// The last coordinate is half the thickness, sized from the narrow elevation.
const edgeSections=[[7,14,4.1],[24,13,3.8],[37,9.4,3.5],[110,8.55,3.15],[182,7.7,2.8],[238,5.6,2.35],[world.blade,0,0]];
function edgeView(a) {
 const cs=Math.cos(rad(a)),sn=Math.sin(rad(a));
 const back=edgeSections.map(([x,w,h])=>[x,n(-h*sn)]);
 const near=edgeSections.map(([x,w])=>[x,n(-w*cs)]);
 const front=edgeSections.map(([x,w,h])=>[x,n(h*sn)]);
 const strip=(u,v,col)=>path('M'+u.join('L')+'L'+v.slice().reverse().join('L')+'Z',col);
 const gold='#ffc47a',dark='#a46447',ink='#494471';
 let d=strip(back,near,'#cac8ed')+strip(near,front,'#eeecff')+
  line('M'+back.join('L'),ink,.68)+line('M'+front.join('L'),'#9991cf',.66)+
  line('M'+near.join('L'),'#fffefa',1.14);
 // Round grip retains its diameter. Only the weave, thumb and knuckles roll.
 d+=path('M-74 -6H-11V6H-74Z','#363462',ink,.7)+path('M-72 -5H-12V-2H-72Z','#534f8d');
 for(let x=-71;x<=-23;x+=12){
  d+=line('M'+[x,-5.4]+'q5 7 12 10.8M'+[x,5.4]+'q7 -4 12 -10.8',gold,.91);
 }
 d+=path('M-71 -6.3H-67V6.3H-71ZM-16 -6.3H-12V6.3H-16Z',gold,dark,.65)+
    path('M-86 0L-80 -5L-75 -6L-70 -5V5L-76 6L-80 5Z',c.ice,ink,.87)+
    path('M-85 0L-80 -4L-71 -3V0Z','#fbf7ff')+line('M-80 -4L-78 0L-80 4',c.hair3,.65)+
    line('M-69 -5V5','#fff0c8',1);
 // At a narrow angle the crescent tips overlap. The near quillon hides the middle
 // of the setting, leaving the raised sapphire visible on either side.
 d+=path('M-14 -4L0 -7L17 -4L24 1L14 5L1 7L-14 5Z','#aea3d6',ink,.86)+
    path('M-14 0L0 -8.7L14 0L0 8.7Z','#3787f2',ink,.65)+
    path('M-12 0L0 -8.5L0 8.5Z','#73c9ff')+
    path('M-15 0L-8 -3.6L0 -5.4L9 -3.7L21 0L9 3.7L0 5.4L-8 3.6Z','#e3b08a',dark,.76)+
    path('M-12 0L0 -4.3L17 0L0 4.3Z','#fff0c7',gold,.9);
 const endY=n(-38*cs);
 d+=at([0,endY],path('M-12 0Q-6 -2 1 -1Q9 -1 13 0Q5 5 -5 4Z','#cbc0e4',dark,.8)+
    path('M-11 0L0 -.9L11 0Z','#fff4e6')+line('M-12 0Q-2 1 13 0',gold,1.25));
 return d;
}
function edgeGrip(){
 let grip=path('M-13 -7L-10 -12Q-3 -16 6 -13L12 -9L13 6Q11 12 4 13L-9 11Q-14 5 -13 -7Z',c.glove,c.outline,1.5)+
  path('M-12 -7L-10 -11L3 -13L10 -9L6 4L-8 7Z','#535470')+
  line('M-10 -8L-4 -10L2 -10',c.ice,1.15);
 for(let j=0;j<4;j++){
  const x=-10.7+j*5.4,y=6.1+Math.sin(j*1.05)*1.6;
  grip+=path('M'+[n(x),n(y)]+'l4 .1 -.2 3.8q-2 1.7 -4 -.3Z',c.skin,c.outline,.75);
 }
 return grip+path('M10 -3Q5 -1 4 4L9 6L13 1Z',c.skin,c.outline,1);
}
function forge(a){
 if(a>=80)return edgeView(a);
 const cs=Math.cos(rad(a)),sn=Math.sin(rad(a)),tip=world.blade;
 const proj=(x,y,z=0)=>[n(x),n(y*cs+z*sn)];
 const poly=(points,color,edge='none',width=.7)=>path('M'+points.map(v=>proj(...v)).join('L')+'Z',color,edge,width);
 const face=(z,d)=>'<g transform="matrix(1 0 0 '+cs+' 0 '+n(z*sn)+')">'+d+'</g>';
 const ink='#525071', dark='#a86944', light='#fff1bb', gold='#f4be6d';
 const root=[[7,14],[24,13],[37,9.4],[182,7.7],[238,5.6],[tip,0]];
 // At a grazing angle the far bevel disappears behind the ridge.
 let body='';
 const pts=(sign,spine)=>root.map(([x,w])=>[x,sign*w,spine*w/9.4]);
 const ridge=pts(0,2.7);
 const strip=(s,col)=>{
  const side=pts(s,0);
  return poly([...side,...ridge.slice().reverse()],col,ink,.65)+line('M'+side.map(v=>proj(...v)).join('L'),s<0?'#fff5da':'#e8e7ff',1.05);
 };
 body+=strip(-1,sn>.55?'#faf9ff':'#ecebff')+strip(1,sn<-.15?'#8789c4':'#b5b2e1');
 body+=line('M'+ridge.map(v=>proj(...v)).join('L'),'#fef7ed',.9);
 body+=face(2.7,path('M14 -8Q30 -3 92 -3L103 0L92 3Q33 3 14 8Z','#fff4e1','#d2924e',.95)+
    star([33,0],4.5,gold)+line('M41 0Q48 4 54 0T66 0T77 0M83 0H94','#d8974d',.85));
 body+=path('M-76 -6H0V6H-76Z','#353568',gold,1.1);
 for(let i=-67;i<-9;i+=12){
  const y=n(4.8*sn);
  body+=line('M'+[i,-5]+'L'+[i+6,y]+'L'+[i+12,-5]+'M'+[i,5]+'L'+[i+6,y]+'L'+[i+12,5],gold,.95);
 }
 body+=path('M-74 -7H-69V7H-74ZM-15 -7H-11V7H-15Z',gold,dark,.7);
 const guard='M-14 -32Q-2 -24 -6 -10L-13 -5V5L-6 10Q-2 24 -14 32C-5 44 7 44 13 36Q1 33 7 15L24 0L7 -15Q1 -33 13 -36C7 -44 -5 -44 -14 -32Z';
 const sideColor=sn>0?'#cc844f':'#885532';
 body+=face(-3.2,path(guard,sideColor,ink,1.1));
 for(const side of [-1,1]){
  const cap=[[-14,32],[-8,38],[1,41],[8,40],[13,36]];
  const edge=cap.map(([x,y])=>[x,y*side,3.2]);
  body+=poly([...edge,...edge.slice().reverse().map(([x,y])=>[x,y,-3.2])],sideColor);
 }
 body+=face(3.2,path(guard,'#cbc7e8',gold,1.5)+
  path('M-13 -32Q-1 -23 -6 -10L-1 -6Q2 -27 -13 -32M-13 32Q-1 23 -6 10L-1 6Q2 27 -13 32',light)+
  path('M13 -36Q-3 -27 21 0Q-3 27 13 36Q-4 32 1 11L13 0L1 -11Q-4 -32 13 -36Z','#49447d',dark,1)+
  path('M-15 0L-7 -5L-4 -12L1 -7L17 0L1 7L-4 12L-7 5Z',light,dark,1));
 const rim=[[-9,0,4.2],[0,-5.8,4.2],[9,0,4.2],[0,5.8,4.2]];
 const high=[0,-.7,8.4];
 const colors=['#9fe6ff','#569df9','#1e52c4','#3170e2'];
 for(const i of (sn>0?[2,3,0,1]:[0,1,2,3]))body+=poly([rim[i],rim[(i+1)%4],high],colors[i]);
 body+=face(4.2,line('M-9 0L0 -5.8L9 0L0 5.8Z',gold,.8));
 body+=face(-2,path('M-86 0L-76 -10L-71 -6V6L-76 10Z',dark,ink,1))+
       face(2,path('M-86 0L-76 -10L-71 -6V6L-76 10Z',c.ice,gold,1)+star([-76,0],7));
 return body;
}
function turnGrip(p){
 if(p.roll>=80)return edgeGrip();
 const sn=Math.sin(rad(p.roll)),seam=n(sn*8);
 let d=path('M-13 -9Q-5 -18 9 -12L13 -6L12 9Q5 16 -12 12Z',c.glove,c.outline,1.6);
 d+=path('M-12 -8Q1 '+(-16+seam*.5)+' 10 -10L10 '+seam+'L-12 '+(seam+2)+'Z','#4f5170');
 for(let j=0;j<4;j++){
  const x=-10+j*5.5, y=seam+j*.65;
  d+=path('M'+[x,y+1]+'q1 -2 4 -1l-.3 5q-1 2 -4 .6Z',j==3?'#ffc5b3':c.skin,c.outline,.8);
 }
 return d+path('M10 '+(seam-7)+'q-7 -1 -9 6l4 2 7 -4Z',c.skin,c.outline,1)+line('M-9 -9L-1 -11',c.ice,1.3);
}
function rolledWeapon(p,off){
 const {G,M}=swordPoints(p);
 const end=p.side?pt(M,26,12):pt(M,p.angle<0?7:-31,p.angle>0?-12:28);
 const chain=line('M'+M+'Q'+(p.side?pt(M,15,3):pt(M,p.angle<0?1:-13,p.angle>0?-9:16))+' '+end,c.gold,1.4)+star([(M[0]+end[0])/2,(M[1]+end[1])/2],5.2,c.gem)+gem(end,6);
 const cuff=p.key==='K09'?group(p.f,angleOf(p.e,p.f),path('M-37 -11L-14 -10L-12 8L-37 11L-30 0Z',c.white,c.gold,1.8)+star([-26,0],6)):'';
 return chain+group(G,p.angle,forge(p.roll))+cuff+group(p.f,p.angle,turnGrip(p))+off;
}

function neck(p){
 const [x,y,a]=p.head,O=[x,y],N=[(p.r[0]+p.l[0])/2,(p.r[1]+p.l[1])/2],b=angleOf(O,N);
 return {O,N,a,b,deg:n(b-a)};
}
function stage(p,markers=true,ghost=false,showTrace=false) {
 const i=sheet.findIndex(q=>p.key===q.key),T=swordPoints(p).T;
 const ground=line('M0 672H1024','#768b9c',1.4)+line('M448 665V679',c.teal,2);
 const axis='<path class="axis" d="M448 76V669" stroke="#bacfe5" opacity=".28" stroke-dasharray="8 10" stroke-width="1.5"/>';
 return board(ground+(ghost?img(baseSrc,'ghost'):'')+(p.kneel?'':axis)+(showTrace&&i===2?target(): '')+draw(p)+(markers?
    '<g class="dir">'+directions(i,p)+disc(T,5.5,c.teal)+vitals(i,p)+'</g>':''),p.kneel?'141 199 606 499':'8 18 993 691');
}
function fig(title,sub,image,caption=''){
 return '<figure><div class="title"><strong>'+title+'</strong><small>'+sub+'</small></div>'+image+
   (caption?'<div class="caption">'+caption+'</div>':'')+'</figure>';
}
const rollLabel=a=>(a>0?'+':a<0?'−':'')+Math.abs(a)+'°';
function sectionCut(a) {
 return group([0,0],0,disc([0,0],21,'#171e2f','#626783',.8)+line('M-16 0H16M0 -16V16','#494f69',.5)+
 group([0,0],a,path('M-16 0L0 -4.6L16 0L0 4.6Z','#aba6d2',c.hair3,.6)+path('M-16 0L0 -4.6L16 0Z',c.white)+
 line('M-16 0L0 -4.6L16 0',c.gold,1.6)+disc([0,-4.6],1.9,c.gem)+disc([16,0],1.9,c.teal)));
}
function closeBlade(p){
 return board(forge(p.roll)+at([-24,0],turnGrip(p))+at([92,-30],sectionCut(p.roll)),'-95 -54 219 106');
}
function card(p,i){
 return '<button type="button" data-show="'+i+'" class="card"><div class="title"><strong><b>'+p.key+
  '</b>　'+p.name+'</strong><small>转刃 '+rollLabel(p.roll)+'</small></div>'+stage(p)+closeBlade(p)+
  '<div class="caption">'+p.note+'</div></button>';
}

const finish=sheet[2];
const priorFinish={...finish,roll:40,note:'侧身沉肩，右拳压低。剑尖仍朝右上，刃口顺势再向内扣 8°，停在标注区内。'};
const v006=p=>p.side?priorFinish:p;
// Hand-traced on panel 2 of the 1398 × 808 review. See target.csv for both coordinate systems.
const rim=[[540.74,466.5],[549.79,446.13],[567.9,423.49],[588.28,403.12],[613.18,391.8],[642.6,375.95],[674.3,364.63],[712.78,355.58],[749,344.26],[787.48,326.15],[816.91,317.09],[855.39,317.09],[841.81,330.68],[821.44,357.84],[796.54,375.95],[780.69,400.85],[755.79,428.02],[721.83,450.65],[696.93,459.71],[653.92,468.76],[615.44,477.82],[581.48,480.08],[549.79,475.55]];
function target(){
 return '<g class="trace">'+path('M'+rim.join('L')+'Z','#ff524b16','#ff655c',4.2)+'</g>';
}
function compareWeapon(p){
 const {T}=swordPoints(p);
 const pose=board(target()+arm(p.r,p.e,p.f,true)+rolledWeapon(p,'')+
  '<g class="axis">'+disc(T,3,c.teal,c.deep,.95)+'</g>','465 291 423 222');
 const detail=board(forge(p.roll)+at([-24,0],turnGrip(p))+at([78,-29],sectionCut(p.roll)),'-95 -53 202 100');
 return pose+detail;
}
function drawReview(){
 el('delta').innerHTML=fig('v006　上版','转刃 +40°',compareWeapon(priorFinish))+
   fig('<b>v007　接近侧视</b>','转刃 +84°',compareWeapon(finish));
 el('attack').innerHTML=sheet.slice(0,3).map(card).join('');
}
let current=2;
function select(i){
 current=i;
 const raw=sheet[i],old=el('earlier').checked,p=old?v006(raw):raw,T=swordPoints(p).T;
 el('zoom').innerHTML=stage(p,true,el('ghost').checked,true);
 el('current').textContent=p.key+' · '+p.name+'　'+(old?'v006':'v007');
 el('desc').textContent=p.note;
 el('x').textContent=T[0].toFixed(1);
 el('y').textContent=T[1].toFixed(1);
 el('height').textContent=(672-T[1]).toFixed(1);
 el('measure').textContent=p.kneel?'头颈夹角':'剑面绕轴角';
 el('angle').textContent=p.kneel?neck(p).deg.toFixed(1)+'°':rollLabel(p.roll);
 document.querySelectorAll('[data-i]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.i)===i));
}
drawReview();
el('tabs').innerHTML=sheet.map((p,i)=>'<button data-i="'+i+'">'+p.key+'</button>').join('');
document.querySelectorAll('[data-i]').forEach(btn=>btn.onclick=()=>select(+btn.dataset.i));
document.querySelectorAll('[data-show]').forEach(btn=>btn.onclick=()=>{el('earlier').checked=false;select(+btn.dataset.show);el('inspector').scrollIntoView({block:'center'})});
el('ghost').onchange=el('earlier').onchange=()=>select(current);
el('marks').onchange=e=>document.body.classList.toggle('nomark',!e.target.checked);
el('arrows').onchange=e=>document.body.classList.toggle('hide',!e.target.checked);
el('guides').onchange=e=>document.body.classList.toggle('noaxis',!e.target.checked);
select(current);
