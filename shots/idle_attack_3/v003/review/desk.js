'use strict';
const $=id=>document.getElementById(id);
const all=selector=>Array.from(document.querySelectorAll(selector));
const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const {fps,phases}=window.ASTRA||{};
const views={release:[393,405,1.78],body:[508,384,1],head:[450,248,2.9],grip:[352,405,3],hem:[364,534,2.25],feet:[451,628,2.75]};
const cache=new Map();
let rows=[],frames=[],events,total,token=0,loaded=false,active=false,loop=true;
let index=0,tick=0,speed=1,mode='all',to=0,epoch=0,request=0;
let cx,cy,zoom,paired=false,floor=false,drag=null;
const previous=()=>index?index-1:rows.length-1;
const clock=t=>(t/fps).toFixed(3)+' s';
function layout(canvas){
  const {width:w,height:h}=canvas.getBoundingClientRect();
  const scale=Math.min(w/1024,h/768)*zoom;
  return {w,h,scale};
}
function paint(canvas,i){
  const {w,h,scale}=layout(canvas),dpr=Math.min(2,devicePixelRatio);
  if(!w||!h)return;
  const image=cache.get(rows[i].image);
  if(!image?.naturalWidth)return;
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(image,w/2-cx*scale,h/2-cy*scale,1024*scale,768*scale);
  if(floor){
    const y=h/2+(672-cy)*scale;
    ctx.strokeStyle='#5fded9';ctx.setLineDash([6,4]);ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();
  }
}
function draw(){
  if(!rows.length)return;
  paint($('art'),index);
  if(paired)paint($('prevArt'),previous());
}
function show(value){
  tick=clamp(value,0,total-1);
  index=frames[tick];
  const row=rows[index];
  $('label').textContent=row.label+(row.hit?' · 主斩':'');
  $('label').dataset.hit=!!row.hit;
  $('prevName').textContent=rows[previous()].label;
  $('png').href=row.image.replace('/1024/','/2048/').replace('_1024x768.png','_2048x1536.png');
  $('seek').value=tick;
  $('seek').setAttribute('aria-valuetext',row.label+' '+clock(tick));
  $('clock').textContent=clock(tick)+' / '+clock(total);
  $('cursor').style.left=100*tick/total+'%';
  draw();
}
function takeView(key){
  [cx,cy,zoom]=views[key];
  if(key==='release'){
    const {w,h}=layout($('art'));
    if(w&&h)zoom=Math.min(w/565,h/583)/Math.min(w/1024,h/768);
  }
  for(const b of all('[data-view]'))press(b,b.dataset.view===key);
  $('scale').textContent=Math.round(zoom*100)+'%';
  draw();
}
function pan(x,y){
  cx=clamp(x,220,750);cy=clamp(y,138,673);
  for(const b of all('[data-view]'))press(b,false);
  draw();
}
function magnify(ratio,e){
  const canvas=e?.target.closest('.pane')?.querySelector('canvas')||$('art');
  const {w,h,scale}=layout(canvas),rect=canvas.getBoundingClientRect();
  const ratioUsed=clamp(zoom*ratio,.65,8)/zoom;
  const delta=(1-1/ratioUsed)/scale;
  zoom*=ratioUsed;
  $('scale').textContent=Math.round(zoom*100)+'%';
  pan(cx+(e?e.clientX-rect.left-w/2:0)*delta,cy+(e?e.clientY-rect.top-h/2:0)*delta);
}
function updateControls(){
  press($('play'),active);
  $('play').textContent=active?'Ⅱ 暂停':'▶ 播放';
  for(const key of ['entry','exit','strike'])press($(key),active&&mode===key);
  for(const b of all('[data-speed]'))press(b,+b.dataset.speed===effectiveSpeed());
  press($('loop'),loop);
}
function pause(){
  cancelAnimationFrame(request);active=false;mode='all';
  updateControls();
}
function effectiveSpeed(){
  return (mode==='entry'||mode==='exit') ? .25 : speed;
}
function step(now){
  if(!active)return;
  const value=Math.max(0,Math.floor((now-epoch)*fps*effectiveSpeed()/1000));
  if(value>=to){
    if(mode!=='all'||!loop){show(to-1);pause();return;}
    epoch+=Math.floor(value/total)*total*1000/(fps*effectiveSpeed());
  }
  const next=value%total;
  if(next!==tick)show(next);
  request=requestAnimationFrame(step);
}
function play(kind='all'){
  if(!loaded)return;
  pause();mode=kind;
  let first=tick===total-1?0:tick;
  to=total;
  if(kind==='entry'){
    first=rows[Math.max(0,events.start-6)].at;
    to=rows[Math.min(rows.length-1,events.attack+9)].at;
  }else if(kind==='exit'){
    first=rows[Math.max(0,events.out-13)].at;
    to=rows[events.end+6]?.at??total;
  }else if(kind==='strike'){
    first=rows[events.start].at;to=rows[events.end+8]?.at??total;
  }
  show(first);active=true;updateControls();
  epoch=performance.now()-first*1000/(fps*effectiveSpeed());
  request=requestAnimationFrame(step);
}
function toggle(){if(active)pause();else play();}
function jump(value){if(!loaded)return;pause();show(value);}
function move(dir){if(loaded)jump(rows[(index+dir+rows.length)%rows.length].at);}
function fromEvent(key){if(loaded)jump(rows[events[key]].at);}
function setSpeed(v){
  const resume=active;pause();speed=v;updateControls();
  if(resume)play();
}
function makeRail(){
  $('seek').max=total-1;
  $('rail').replaceChildren(...rows.map(row=>{
    const bar=document.createElement('i');bar.className=row.hit?'hit':row.part;
    bar.style.flexGrow=row.ticks;return bar;
  }));
  const names={start:'出牌',hit:'主斩',end:'回待机'};
  const origin=rows[events.start].at;
  for(const b of all('[data-event]')){
    const key=b.dataset.event,at=rows[events[key]].at;
    b.textContent=names[key]+(key==='start'?'':' +'+clock(at-origin));
    b.style.left=clamp(at/total*100,5,95)+'%';
    b.title=rows[events[key]].label+' · '+clock(at);
  }
}
async function selectPhase(n){
  const serial=++token;
  const offset=loaded?tick-rows[events.start].at:null;
  pause();loaded=false;
  const status=$('status');status.hidden=false;status.textContent='正在读取原画…';
  try{
    rows=phases[n].rows.map(row=>({...row}));
    frames=[];
    rows.forEach((row,k)=>{
      row.at=frames.length;
      for(let i=0;i<row.ticks;i++)frames.push(k);
    });
    total=frames.length;
    events={start:rows.findIndex(r=>r.part==='in'),attack:rows.findIndex(r=>r.part==='attack'),
      hit:rows.findIndex(r=>r.hit),out:rows.findIndex(r=>r.part==='out')};
    events.end=rows.findIndex((r,i)=>i>events.out&&r.part==='idle');
    if(!total||Object.values(events).includes(-1))throw Error('帧表缺少衔接位置');
    makeRail();
    const sources=[...new Set(rows.map(r=>r.image))],keep=new Set(sources);
    for(const src of cache.keys())if(!keep.has(src))cache.delete(src);
    const queue=sources.filter(src=>!cache.has(src));
    let count=sources.length-queue.length;
    const target=offset===null?0:clamp(rows[events.start].at+offset,0,total-1);
    show(target);
    async function load(){
      while(queue.length&&serial===token){
        const src=queue.shift(),pic=new Image();
        pic.src=src;
        try{await pic.decode();}catch{throw Error('无法读取 '+src);}
        if(serial!==token)return;
        cache.set(src,pic);
        status.textContent='载入原画 '+(++count)+' / '+sources.length;
        if(src===rows[index].image)draw();
      }
    }
    await Promise.all(Array.from({length:6},load));
    if(serial!==token)return;
    loaded=true;show(target);status.hidden=true;
    if(offset===null&&location.hash==='#return')inspectReturn();
  }catch(err){
    if(serial===token){token++;status.textContent=err.message;}
  }
}
$('phase').onchange=e=>{
  selectPhase(e.target.selectedIndex);
  e.target.blur();
};
$('play').onclick=toggle;
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
$('seek').oninput=e=>jump(+e.target.value);
$('loop').onclick=()=>{loop=!loop;updateControls();};
for(const key of ['entry','exit','strike'])$(key).onclick=()=>play(key);
for(const b of all('[data-event]'))b.onclick=()=>fromEvent(b.dataset.event);
for(const b of all('[data-speed]'))b.onclick=()=>setSpeed(+b.dataset.speed);
for(const b of all('[data-view]'))b.onclick=()=>takeView(b.dataset.view);
for(const b of all('[data-bg]')){
  b.style.setProperty('--swatch',b.dataset.bg);
  b.onclick=()=>{
    document.documentElement.style.setProperty('--bg',b.dataset.bg);
    for(const option of all('[data-bg]'))press(option,option===b);
  };
}
$('floor').onclick=()=>{floor=!floor;press($('floor'),floor);draw();};
function pair(value){
  paired=value;$('left').hidden=!value;
  press($('pair'),paired);press($('single'),!paired);draw();
}
$('pair').onclick=()=>pair(true);$('single').onclick=()=>pair(false);
function inspectJoin(){
  if(!loaded)return;
  jump(rows[events.attack].at);
  pair(true);
  takeView('head');
}
$('seam').onclick=inspectJoin;
function inspectReturn(){
  if(!loaded)return;
  jump(rows[events.out].at);
  pair(true);
  takeView('release');
}
$('return').onclick=inspectReturn;
$('reset').onclick=$('stage').ondblclick=()=>takeView('body');
$('plus').onclick=()=>magnify(1.24);$('minus').onclick=()=>magnify(1/1.24);
$('stage').addEventListener('wheel',e=>{
  e.preventDefault();magnify(Math.exp(-.0017*e.deltaY),e);
},{passive:false});
$('stage').onpointerdown=e=>{
  if(e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,cx,cy,scale:layout($('art')).scale,id:e.pointerId};
  $('stage').setPointerCapture(e.pointerId);
};
$('stage').onpointermove=e=>{
  if(drag&&e.pointerId===drag.id)pan(drag.cx-(e.clientX-drag.x)/drag.scale,drag.cy-(e.clientY-drag.y)/drag.scale);
};
$('stage').onlostpointercapture=()=>{drag=null;};
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT'||!loaded)return;
  const keys={Space:toggle,ArrowLeft:()=>move(-1),ArrowRight:()=>move(1),Home:()=>jump(0),End:()=>jump(total-1),
    KeyA:()=>play('strike'),KeyI:()=>play('entry'),KeyO:()=>play('exit'),KeyJ:inspectJoin,KeyK:inspectReturn,KeyS:()=>setSpeed(speed===1 ? .5 : 1)};
  if(keys[e.code]){
    e.preventDefault();
    if(!e.repeat||e.code.startsWith('Arrow'))keys[e.code]();
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
new ResizeObserver(draw).observe($('stage'));
takeView('body');
if(phases?.length){
  for(const p of phases)$('phase').add(new Option(p.name,p.key));
  selectPhase(0);
}else $('status').textContent='未找到 timeline.js 中的待机与斜劈帧表。';
