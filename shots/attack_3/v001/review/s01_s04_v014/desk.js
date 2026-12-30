(() => {
'use strict';
const $=id=>document.getElementById(id);
const all=s=>Array.from(document.querySelectorAll(s));
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const pad=(n,k=3)=>String(n).padStart(k,'0');
const focus=window.ASTRA_FOCUS;
const icons={
 video:'M4 5h11v14H4z M15 10l6-4v12l-6-4z',
 out:'M6 18 18 6M7 6h11v11',
 keyboard:'M2 5h20v14H2zM6 9h.3M10 9h.3M14 9h.3M18 9h.3M6 12h.3M10 12h.3M14 12h.3M18 12h.3M8 15h8',
 bookmark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z',
 single:'M3 5h18v14H3z',split:'M2 5h8v14H2zM14 5h8v14h-8z',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 fit:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4M8 9h8v6H8z',
 expand:'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6',
 contract:'M10 4v6H4m10-6v6h6M4 14h6v6m4 0v-6h6',
 edit:'M4 16 16 4l4 4L8 20H4zM14 6l4 4',arrow:'M3 12h17m-6-6 6 6-6 6',
 back:'M5 5v14M19 5 9 12l10 7z',forward:'M19 5v14M5 5l10 7-10 7z',
 prev:'M7 5v14M17 6l-6 6 6 6',next:'M17 5v14M7 6l6 6-6 6',
 play:'M7 4.8Q7 3.4 8.3 4.2L20 11.3q1.1.7 0 1.4L8.3 19.8Q7 20.6 7 19.2Z',
 pause:'M6 5h4v14H6zM14 5h4v14h-4z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 down:'m6 9 6 6 6-6',x:'m6 6 12 12M18 6 6 18',save:'M12 3v13m-5-5 5 5 5-5M4 16v4h16v-4',
 trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7'
};
function svg(key){
 return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['play','pause'].includes(key)?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+icons[key]+'"/></svg>';
}
function icon(button,key){
 const item=button.querySelector('i');
 item.dataset.i=key;
 item.innerHTML=svg(key);
}
all('[data-i]').forEach(el=>el.innerHTML=svg(el.dataset.i));

const parts=[
 {tag:'S1',title:'提剑',a:0,b:11,color:'#c7b3ff'},
 {tag:'S2',title:'起斩',a:12,b:30,color:'#86c1f4'},
 {tag:'S3',title:'随挥',a:31,b:32,color:'#86d8c6'},
 {tag:'S4',title:'回待机',a:33,b:81,color:'#edbf91'}
];
const LAST=81, FPS=96, joins=parts.slice(1).map(p=>p.a);
const frames=Array.from({length:LAST+1},(_,i)=>({i,p:parts.findIndex(p=>p.a<=i&&i<=p.b)}));
const RETURN=joins.length, SPLICE=RETURN+1;
const studies={
 [RETURN]:{range:[68,81],value:'follow',zone:8,box:{x:190,y:170,w:1290,h:1230}},
 [SPLICE]:{range:[76,81],value:'splice',zone:9,box:{x:200,y:620,w:945,h:790}}
};
const studyBoxes=Object.fromEntries(Object.values(studies).map(s=>[s.zone,s.box]));
// Playback compares equal elapsed time. Only the source link uses retained frame IDs.
function oldFrame(n){return n<=80?n:86}
const fresh={revision:'v014',tag:'新版 v014',color:'#8be4ff',duration:(LAST+1)/FPS,
 url:'./Astra_S1-S4_v014.mp4',
 png:n=>'../../paint/S1_S4/v014/canvas/astra_S1-S4_v014_'+pad(n,4)+'_2048x1536.png'};
const prior={revision:'v013',tag:'旧版 v013',color:'#ffc788',duration:87/FPS,
 url:'../s01_s04_v013/Astra_S1-S4_v013.mp4',
 png:n=>'../../paint/S1_S4/v013/canvas/astra_S1-S4_v013_'+pad(n,4)+'_2048x1536.png'};
let mode='single',at=getStart(),zoom=1,zone=-1,offset=[0,0],actualSize=false,autoFitDetail=false;
let playing=false,token=0,run=0,seam=-1,loopPart=frames[at].p,previousSpeed=null;
let galleryBuilt=false,toastId,loadingId,lastUI=-1,controller,started=false;
const frameStrip=$('film'),stage=$('stage'),art=$('art');
function seekFrame(n){at=clamp(Math.round(n),0,LAST)}
const panes=[['art','movie','artLabel'],['refCanvas','refMovie','refLabel']].map(([id,m,l],index)=>{
 const cv=$(id),video=$(m);
 video.muted=true;
 return {index,cv,video,label:$(l),container:cv.parentElement,ctx:cv.getContext('2d'),still:null};
});
const active=()=>panes.filter(p=>!p.container.hidden);
function indexAt(p){
 return p.index&&mode==='prev'?Math.max(0,at-1):at;
}
function stamp(i){
 const ms=Math.round(i*1000/FPS);
 return '00:'+pad(Math.floor(ms/1000),2)+'.'+pad(ms%1000);
}
function nameOf(i){return pad(i)+' · '+parts[frames[i].p].tag+' '+parts[frames[i].p].title}
const attr=(el,on)=>el.setAttribute('aria-pressed',String(on));
function current(el,on){
 if(!el)return;
 if(on)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');
}
function getStart(){
 const found=location.hash.match(/^#(?:frame=)?(\d{1,3})$/);
 return found?clamp(Number(found[1]),0,LAST):0;
}
const storageKey='astra-review/attack_3/s01_s04_v014/v1';
let stored=true,notes={};
try{
 const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
 for(const [id,text] of Object.entries(saved)){
   if(/^\d{1,3}$/.test(id)&&+id<=LAST&&typeof text==='string')notes[Number(id)]=text;
 }
}catch{stored=false}
const marked=n=>Object.hasOwn(notes,n);
const marksOrder=()=>Object.keys(notes).map(Number).sort((a,b)=>a-b);
function toast(t){
 clearTimeout(toastId);
 $('toast').textContent=t;$('toast').hidden=false;
 toastId=setTimeout(()=>$('toast').hidden=true,1900);
}
function createThumb(i,inGrid=false){
 const b=document.createElement('button');
 b.type='button';b.className='thumb';b.dataset.frame=i;
 if(!inGrid)b.tabIndex=-1;
 b.style.setProperty('--x',(i%18)*100/17+'%');
 b.style.setProperty('--y',Math.floor(i/18)*100/9+'%');
 b.innerHTML='<span>'+pad(i)+'</span>';
 b.title=nameOf(i);
 if(i>=studies[SPLICE].range[0]&&i<=studies[SPLICE].range[1])b.classList.add('follow');
 b.setAttribute('aria-label','转到 '+nameOf(i));
 current(b,i===at);
 b.classList.toggle('flagged',marked(i));
 return b;
}
const thumbs=frames.map(f=>createThumb(f.i));
frameStrip.append(...thumbs);
const tabs=parts.map((part,i)=>{
 const link=document.createElement('button'),rail=document.createElement('div');
 for(const el of [link,rail])el.style.setProperty('--accent',part.color);
 link.innerHTML='<b>'+part.tag+'</b>'+part.title+'<small>'+pad(part.a)+' – '+pad(part.b)+'</small>';
 link.title='转到 '+part.tag+' '+part.title+' · '+pad(part.a)+'–'+pad(part.b)+' · '+(part.b-part.a+1)+' 帧  ['+(i+1)+']';
 link.onclick=()=>goPart(i);
 $('sections').append(link);$('rail').append(rail);
 return [link,rail];
});
function showThumb(i,center=false){
 const thumb=thumbs[i];
 const x=thumb.getBoundingClientRect().left-frameStrip.getBoundingClientRect().left;
 const w=thumb.offsetWidth, area=frameStrip.clientWidth;
 if(!area)return;
 if(center||x<0||x+w>area)frameStrip.scrollLeft+=x-(area-w)/2;
}
frameStrip.addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(btn)jump(Number(btn.dataset.frame));
});
frameStrip.addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX)||e.shiftKey)return;
 e.preventDefault();
 frameStrip.scrollLeft+=e.deltaY*(e.deltaMode===1?30:1);
},{passive:false});

function updateFlags(){
 const ids=marksOrder();$('count').textContent=ids.length;
 $('marksOpen').classList.toggle('hasmarks',ids.length>0);
 $('flags').replaceChildren(...ids.map(n=>{
   const dot=document.createElement('i');dot.style.left=n/LAST*100+'%';return dot;
 }));
 for(const el of all('.thumb'))el.classList.toggle('flagged',marked(el.dataset.frame));
 renderMark();
}
function renderMark(){
 const on=marked(at);
 attr($('mark'),on);
 $('mark').querySelector('span').textContent=on?'已标记':'标记';
 $('editNote').hidden=!on;
 $('editNote').querySelector('span').textContent=on&&notes[at].trim()?notes[at]:'添加备注';
}

function refresh(){
 const frame=frames[at],part=parts[frame.p];
 const was=lastUI;lastUI=at;
 if(document.activeElement!==$('jump'))$('jump').value=pad(at);
 $('time').textContent=stamp(at);
 $('section').textContent=part.tag+'  '+part.title;
 $('metadata').style.setProperty('--part',part.color);
 $('oldFrame').textContent=pad(oldFrame(at));
 for(const btn of all('[data-splice]'))current(btn,Number(btn.dataset.splice)===at);
 $('oldPng').href=prior.png(oldFrame(at));
 $('png').href=fresh.png(at);
 $('png').title=fresh.png(at).split('/').pop();
 $('art').setAttribute('aria-label','合片 '+nameOf(at)+'，滚轮缩放，拖动画面');
 $('scrub').value=at;
 $('scrub').setAttribute('aria-valuetext',nameOf(at));
 $('ruler').style.setProperty('--pos',at*100/LAST+'%');
 for(const p of active()){
   const n=indexAt(p);
   const name=mode==='single'?fresh.tag+'  '+part.tag+' '+part.title:
    mode==='prev'?(p.index?'前一帧':'当前帧'):p.cut.tag;
   p.label.textContent=name+'  ·  '+pad(n);
 }
 $('prev').disabled=at===0;$('next').disabled=at===LAST;
 $('back').disabled=frame.p===0;$('forward').disabled=frame.p===3;
 if(was!==at){
   $('toast').hidden=true;
   if(was>=0)current(thumbs[was],false);
   current(thumbs[at],true);
   if(galleryBuilt){
    if(was>=0)current($('grid-'+was),false);
    current($('grid-'+at),true);
   }
   if(was<0||frames[was].p!==frame.p){
     tabs.forEach((pair,i)=>pair.forEach(el=>current(el,i===frame.p)));
   }
   showThumb(at,was<0||Math.abs(was-at)>1);
 }
 renderMark();
}


// Keep a short cache of the original RGBA cels. Motion is played by
// native decoders so PNG load times cannot change the chosen timing.
const pool=new Map();
function fetchArt(url){
 let item=pool.get(url);
 if(item){pool.delete(url);pool.set(url,item);return item}
 const img=new Image();img.decoding='async';
 item=new Promise((resolve,reject)=>{
   img.onload=async()=>{
     try{await img.decode()}catch{/* onload supplied the bitmap. */}
     resolve(img);
   };
   img.onerror=()=>{pool.delete(url);reject(new Error(url))};
   img.src=url;
 });
 item.catch(()=>{});
 pool.set(url,item);
 while(pool.size>12)pool.delete(pool.keys().next().value);
 return item;
}
function prepare(){
 const ticket=++token,group=active();
 const images=group.map(p=>fetchArt(p.cut.png(indexAt(p))));
 clearTimeout(loadingId);
 loadingId=setTimeout(()=>{if(token===ticket)$('busy').hidden=false},180);
 return Promise.all(images).then(loaded=>{
   if(ticket!==token)return;
   clearTimeout(loadingId);$('busy').hidden=true;$('error').hidden=true;
   group.forEach((p,j)=>{
     p.still=loaded[j];p.stillFrame=indexAt(p);
   });
   draw();
   for(const n of [at-1,at+1])if(n>=0&&n<=LAST)fetchArt(fresh.png(n));
 },error=>{
   if(ticket!==token)return;
   clearTimeout(loadingId);$('busy').hidden=true;
   $('error').textContent='无法载入原画，请检查目录。'+error.message;
   $('error').hidden=false;
   for(const p of group){p.still=null;p.ctx.clearRect(0,0,p.cv.width,p.cv.height)}
 });
}
function render(){
 refresh();
 if(!playing)return prepare();
 draw();
}
const W=2048,H=1536;
function fixedCenter(){
 if(zone<0)return [W/2,H/2];
 const box=studyBoxes[zone];
 if(box)return [box.x+box.w/2,box.y+box.h/2];
 if(zone>=5)return [[648,626],[718,1044],[1154,1083]][zone-5];
 const pt=focus?.[at];
 return pt?[pt[2*zone],pt[2*zone+1]]:[W/2,H/2];
}
function viewport(c){
 const w=c.clientWidth,h=c.clientHeight;
 if(!w||!h)return null;
 const ratio=Math.min(window.devicePixelRatio||1,2);
 const scale=Math.min(w/W,h/H);
 const mid=fixedCenter();
 let k=actualSize?1/ratio:scale*zoom;
 if(autoFitDetail){
   // Reserve room for the caption above the study area in either layout.
   const box=studyBoxes[zone];
   const top=44,margin=8;
   k=Math.max(scale,Math.min((w-2*margin)/box.w,(h-top-margin)/box.h));
   mid[1]-=(top-margin)/(2*k);
 }
 const range=(axis,span,limit)=>span>=limit?limit/2:clamp(mid[axis]+offset[axis],span/2,limit-span/2);
 const cx=range(0,w/k,W),cy=range(1,h/k,H);
 return {w,h,ratio,k,scale,cx,cy,x:w/2-cx*k,y:h/2-cy*k};
}

function paint(p){
 const {cv,video,ctx:c}=p;
 // Keep the previous picture until a new frame is ready, including loop seeks.
 if(playing&&(!started||video.seeking||video.readyState<2))return;
 const moving=playing;
 const i=moving?indexAt(p):p.stillFrame;
 if(!moving&&!p.still)return;
 const v=viewport(cv);
 if(!v)return;
 const {ratio,w,h,x,y,k}=v;
 const width=Math.round(w*ratio),height=Math.round(h*ratio);
 if(cv.width!==width)cv.width=width;
 if(cv.height!==height)cv.height=height;
 c.setTransform(ratio,0,0,ratio,0,0);
 c.clearRect(0,0,w,h);
 // The video decoder and the paused PNG share one canvas and one crop.
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality=moving?'low':'high';
 c.drawImage(moving?video:p.still,x,y,W*k,H*k);
 if($('guide').checked){
   c.save();
   c.strokeStyle=['light','gray'].includes(stage.dataset.bg)?'#7c4115':'#ffce86';
   c.fillStyle=c.strokeStyle;
   c.lineWidth=1.1;c.setLineDash([6,5]);c.beginPath();
   c.moveTo(0,y+1344*k);c.lineTo(w,y+1344*k);c.stroke();
   for(const [px,py] of [[761,1347.5],[1031,1340.5],[969,1334.5]]){
    c.beginPath();c.arc(x+px*k,y+py*k,2.4,0,Math.PI*2);c.fill();
   }
   c.restore();
 }

 cv.dataset.frame=i;cv.dataset.version=p.cut.revision;cv.dataset.resolution=moving?video.videoWidth:p.still.naturalWidth;
 cv.dataset.source=moving?'video':'png';
}
function draw(){for(const p of active())paint(p)}
const zoneZoom=[1,4,3.6,4.4,2.15,4.6,2.65,2.03,2.55,1,1];
function zoomUI(){
 const v=viewport(art);
 if(!v)return;
 const z=v.k/v.scale;
 $('zoomRead').textContent=actualSize?'1∶1':z<=1.001?'适应':Number(z.toFixed(2))+'×';
 $('less').disabled=z<=1.001;
 $('more').disabled=z>=9.99;
 stage.dataset.zoom=z>1.001;
 stage.dataset.zone=zone;
 stage.dataset.autoFit=autoFitDetail;
 all('[data-zone]').forEach(b=>attr(b,Number(b.dataset.zone)===zone&&(zone!==-1||z<=1.001)));
}
function setView(z){
 zone=z;actualSize=false;autoFitDetail=!!studyBoxes[z];zoom=zoneZoom[z+1];offset=[0,0];
}
function fitTo(z){
 setView(z);
 zoomUI();render();
}
function changeScale(factor,c=art,point=null,native=false){
 const v=viewport(c);
 if(!v)return;
 const z=native?1/v.ratio/v.scale:clamp(v.k/v.scale*factor,1,10);
 if(z<=1&&!native){fitTo(-1);return}
 const [x,y]=point||[v.w/2,v.h/2], [mx,my]=fixedCenter();
 const adjust=1/v.k-1/(v.scale*z);
 offset=[v.cx-mx+(x-v.w/2)*adjust,v.cy-my+(y-v.h/2)*adjust];
 zoom=z;actualSize=native;autoFitDetail=false;
 zoomUI();draw();
 
}

function configure(){
 stage.dataset.mode=mode;
 $('scrub').max=LAST;
 const list=mode==='single'?[fresh]:[fresh,mode==='prev'?fresh:prior];
 panes.forEach((p,i)=>{
   p.container.hidden=!list[i];
   if(!list[i])return;
   p.cut=list[i];p.label.style.setProperty('--tone',p.cut.color);
   if(p.video.getAttribute('src')!==p.cut.url){
     p.video.src=p.cut.url;
   }
 });
 all('[data-mode]').forEach(b=>attr(b,b.dataset.mode===mode));
 $('duration').textContent=fresh.duration.toFixed(3)+' s';
 $('swingStamp').textContent=(parts[1].b/FPS).toFixed(4)+' s';
 $('total').textContent='/　'+stamp(LAST+1);
 $('clip').href=fresh.url;
 $('full').href=fresh.url;$('half').href='./Astra_S1-S4_v014_half.mp4';
 loopUI();zoomUI();
}
function choose(m){
 if(mode===m)return;
 const resume=playing;
 halt(false);
 mode=m;
 loopPart=frames[at].p;
 configure();
 if(resume)play();
 else render();
}
function zen(on){
 $('app').classList.toggle('zen',on);
 icon($('zen'),on?'contract':'expand');
 attr($('zen'),on);
 zoomUI();draw();showThumb(at,true);
}
function addGestures(canvas){
 let drag=null;
 const coords=e=>{const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]};
 canvas.addEventListener('wheel',e=>{
   if(e.ctrlKey)return;
   e.preventDefault();
   changeScale(e.deltaY>0?1/1.18:1.18,canvas,coords(e));
 },{passive:false});
 canvas.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return;
   const v=viewport(canvas);
   if(!v)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,view:v,move:false};
   canvas.setPointerCapture(e.pointerId);
 };
 canvas.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.move&&Math.hypot(dx,dy)<4)return;
   const {cx,cy,k,scale}=drag.view;
   if(!drag.move){
     drag.move=true;
     if(k<=scale)return;
     // A manual pan owns the crop. Never add the next frame's moving
     // landmark (especially the sword tip) to a pointer displacement.
     zone=-1;autoFitDetail=false;zoom=k/scale;
     canvas.classList.add('grabbing');
     zoomUI();
   }
   if(k<=scale)return;
   offset=[cx-W/2-dx/k,cy-H/2-dy/k];draw();
 };
 canvas.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.move)changeScale(zoom===1&&!autoFitDetail?2.5:1.35,canvas,coords(e));
   drag=null;canvas.classList.remove('grabbing');
 };
 canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;canvas.classList.remove('grabbing')};
 canvas.ondblclick=()=>fitTo(-1);
}
function bounds(){
 const val=$('loop').value;
 if(studies[seam]&&val===studies[seam].value)return studies[seam].range;
 if(val==='join'&&seam>=0&&seam<joins.length)return [joins[seam]-6,joins[seam]+5];
 if(val==='part')return [parts[loopPart].a,parts[loopPart].b];
 return [0,LAST];
}
function loopUI(){
 attr($('liftStudy'),seam===RETURN);
 attr($('spliceStudy'),seam===SPLICE);
 all('[data-seam]').forEach(btn=>attr(btn,Number(btn.dataset.seam)===seam));
 const [a,b]=bounds();
 $('watch').hidden=a===0&&b===LAST;
 $('watch').style.left=a/frames.length*100+'%';
 $('watch').style.width=(b-a+1)/frames.length*100+'%';
}
function leaveSeam(){
 if(previousSpeed!==null)$('speed').value=previousSpeed;
 previousSpeed=null;seam=-1;
 if(['join','follow','splice'].includes($('loop').value))$('loop').value='once';
}
function playUI(){
 icon($('play'),playing?'pause':'play');
 $('play').setAttribute('aria-label',playing?'暂停':'播放');
}

function halt(redraw=true){
 if(!playing)return;
 playing=false;started=false;run++;
 controller?.abort();
 for(const p of panes)p.video.pause();
 clearTimeout(loadingId);$('busy').hidden=true;
 playUI();
 if(redraw)render();
}
function jump(n){
 halt(false);
 seekFrame(n);
 const [a,b]=bounds();
 if(seam!==-1&&(at<a||at>b))leaveSeam();
 loopPart=frames[at].p;loopUI();
 return render();
}
function goPart(p){
 leaveSeam();
 jump(parts[clamp(p,0,3)].a);
}
function stepBy(n){jump(at+n)}

function timeFor(p,seconds){
 return mode==='prev'&&p.index?Math.max(0,seconds-1/FPS):seconds;
}
function setRates(){
 const slow=Number($('speed').value);
 for(const p of active())p.video.playbackRate=slow;
}
function ready(p,seconds,signal){
 const video=p.video;
 const time=Math.min(timeFor(p,seconds),p.cut.duration-.5/FPS);
 return new Promise((resolve,reject)=>{
   let sought=false;
   const timer=setTimeout(fail,8000);
   function remove(){
     clearTimeout(timer);
     for(const type of ['loadedmetadata','canplay','seeked','error'])video.removeEventListener(type,check);
     signal.removeEventListener('abort',cancel);
   }
   function cancel(){remove();resolve()}
   function fail(){remove();reject(new Error(p.cut.url))}
   function check(){
     if(video.error){fail();return}
     if(!video.readyState)return;
     if(!sought){
       sought=true;
       if(Math.abs(video.currentTime-time)>.001||video.ended)video.currentTime=time;
     }
     if(!video.seeking&&video.readyState>=3){remove();resolve()}
   }
   signal.addEventListener('abort',cancel,{once:true});
   for(const type of ['loadedmetadata','canplay','seeked','error'])video.addEventListener(type,check);
   check();
 });
}
async function play(){
 const [a,b]=bounds();
 if(playing)halt(false);
 if(at>=b||at<a)seekFrame(a);
 const serial=++run;
 const fps=FPS,group=active(),master=panes[0];
 const movie=master.video,start=at/fps;
 const stop=(b+1)/fps;
 controller=new AbortController();
 playing=true;started=false;token++;
 clearTimeout(loadingId);$('error').hidden=true;
 loadingId=setTimeout(()=>{$('busy').hidden=false},200);
 refresh();playUI();
 function interrupted(){return serial!==run||!playing}
 function fail(err){
   if(interrupted())return;
   halt();
   toast('视频未能播放，请检查本地合片。可继续逐帧查看。');
   console.warn('Astra',err);
 }
 function tick(){
   if(interrupted())return;
   const elapsed=movie.currentTime;
   if(movie.ended||elapsed>=stop){
     if($('loop').value==='once'){seekFrame(b);halt()}
     else{seekFrame(a);play()}
     return;
   }
   const target=clamp(Math.floor(elapsed*fps+.0001),a,b);
   if(target!==at){
     seekFrame(target);
     refresh();draw();
   }
   for(const p of group){
     if(p===master)continue;
     const wanted=timeFor(p,elapsed);
     const v=p.video;
     if(v.error){fail(v.error);return}
     if(wanted>=p.cut.duration)continue;
     if(mode==='prev'&&elapsed<1/fps)continue;
     if(v.seeking)continue;
     if(Math.abs(v.currentTime-wanted)>3/FPS)v.currentTime=wanted;
     if(v.paused&&!v.ended)v.play().catch(fail);
   }
   requestAnimationFrame(tick);
 }
 try{
   await Promise.all(group.map(p=>ready(p,start,controller.signal)));
   if(interrupted())return;
   setRates();
   await Promise.all(group.map(p=>{
     if(mode==='prev'&&p.index&&!at)return;
     if(timeFor(p,start)<p.cut.duration)return p.video.play();
   }));
   if(interrupted())return;
   started=true;clearTimeout(loadingId);$('busy').hidden=true;
   draw();requestAnimationFrame(tick);
 }catch(error){fail(error)}
}
function togglePlay(){if(playing)halt();else play()}
function trial(){
 halt(false);leaveSeam();
 mode='single';at=0;loopPart=0;
 $('loop').value='once';$('speed').value='1';
 setView(-1);configure();play();
}
function study(id){
 halt(false);
 mode=id===RETURN?'sync':'prev';
 setView(studies[id].zone);
 configure();
 showSeam(id);
}
function showSeam(n){
 halt(false);
 if(previousSpeed===null)previousSpeed=$('speed').value;
 $('speed').value=studies[n]?'0.25':'0.5';
 seam=n;
 $('loop').value=studies[n]?.value||'join';
 loopUI();at=bounds()[0];play();
}
$('loop').onchange=()=>{
 $('loop').blur();
 const choice=$('loop').value;
 if(choice==='follow'||choice==='splice')study(choice==='follow'?RETURN:SPLICE);
 else if(choice==='join'){
   const dist=joins.map(n=>Math.abs(at-n));
   showSeam(dist.indexOf(Math.min(...dist)));
 }else{
   leaveSeam();loopPart=frames[at].p;loopUI();
   if(playing)play();
 }
};
$('speed').onchange=()=>{
 $('speed').blur();
 if(seam!==-1)previousSpeed=$('speed').value;
 if(playing)setRates();
};
$('scrub').oninput=e=>jump(Number(e.target.value));
$('scrub').onpointermove=e=>{
 const box=e.currentTarget.getBoundingClientRect(),f=clamp((e.clientX-box.left)/box.width,0,1);
 const hover=Math.round(f*LAST);
 $('peek').hidden=false;
 $('peek').textContent=nameOf(hover);
 $('peek').style.left=clamp(f*box.width,66,box.width-66)+'px';
};
$('scrub').onpointerleave=$('scrub').onpointerup=()=>$('peek').hidden=true;

const jumpBox=$('jump');
jumpBox.onfocus=()=>{halt();jumpBox.select()};
jumpBox.onclick=()=>jumpBox.select();
jumpBox.onkeydown=e=>{
 if(e.key==='Enter'){e.preventDefault();jumpBox.blur()}
 if(e.key==='Escape'){jumpBox.value='';jumpBox.blur()}
};
jumpBox.onblur=()=>{
 const v=jumpBox.value.trim();
 if(/^\d+$/.test(v)){
   if(Number(v)<=LAST)jump(Number(v));
   else toast('合片帧号为 000–081');
 }
 jumpBox.value=pad(at);
};
$('back').onclick=()=>goPart(frames[at].p-1);
$('forward').onclick=()=>goPart(frames[at].p+1);
$('prev').onclick=()=>stepBy(-1);
$('next').onclick=()=>stepBy(1);
$('play').onclick=togglePlay;
$('trial').onclick=trial;
$('fit').onclick=()=>fitTo(-1);
$('less').onclick=()=>changeScale(.8);
$('more').onclick=()=>changeScale(1.25);
$('zoomRead').onclick=()=>actualSize?fitTo(-1):changeScale(1,art,null,true);
$('zen').onclick=()=>zen(!$('app').classList.contains('zen'));

$('guide').onchange=()=>{$('guide').blur();draw()};
all('[data-zone]').forEach(b=>b.onclick=()=>fitTo(Number(b.dataset.zone)));
all('[data-mode]').forEach(b=>b.onclick=()=>choose(b.dataset.mode));
$('swingTime').onclick=()=>jump(parts[1].b);
for(const btn of all('[data-splice]'))btn.onclick=()=>jump(Number(btn.dataset.splice));
$('followStudy').onclick=$('liftStudy').onclick=()=>study(RETURN);
$('spliceStudy').onclick=()=>study(SPLICE);
all('[data-seam]').forEach(b=>b.onclick=()=>showSeam(Number(b.dataset.seam)));
for(const p of panes)addGestures(p.cv);
const resize=new ResizeObserver(()=>{zoomUI();draw();showThumb(at)});
resize.observe(art);resize.observe(frameStrip);

function openModal(id){halt();$(id).showModal()}
all('dialog').forEach(d=>{
 d.querySelector('[data-close]').onclick=()=>d.close();
 d.addEventListener('click',e=>{
   const box=d.getBoundingClientRect();
   if(e.target===d&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))d.close();
 });
});
function showGallery(){
 if(!galleryBuilt){
   parts.forEach(p=>{
     const head=document.createElement('h3');
     head.className='partLabel';head.style.setProperty('--accent',p.color);
     head.innerHTML='<b>'+p.tag+'　'+p.title+'</b><small>'+pad(p.a)+' – '+pad(p.b)+'</small>';
     const grid=document.createElement('div');grid.className='galleryGrid';
     for(let n=p.a;n<=p.b;n++){
       const img=createThumb(n,true);img.id='grid-'+n;grid.append(img);
     }
     $('galleryBody').append(head,grid);
     const btn=document.createElement('button');btn.textContent=p.tag;btn.style.setProperty('--accent',p.color);
     btn.onclick=()=>head.scrollIntoView({block:'start',behavior:'instant'});
     $('jumpParts').append(btn);
   });
   $('galleryBody').onclick=e=>{
     const t=e.target.closest('[data-frame]');
     if(t){$('gallery').close();jump(Number(t.dataset.frame))}
   };
   galleryBuilt=true;
 }
 openModal('gallery');
 $('grid-'+at).scrollIntoView({block:'center',behavior:'instant'});
}
function storageHint(){
 $('storageHint').textContent=stored?'备注保存在当前浏览器本地。换电脑或移动页面前，请导出备注。':'浏览器未提供本地存储。请在关闭页面前导出备注。';
}
function saveNotes(){
 try{localStorage.setItem(storageKey,JSON.stringify(notes));stored=true}catch{stored=false}
 storageHint();
}
function toggleMark(n){
 if(marked(n)){
   if(notes[n].trim()&&!window.confirm('移除 '+nameOf(n)+' 的标记和备注？'))return false;
   delete notes[n];
 }else notes[n]='';
 saveNotes();updateFlags();return true;
}
function fillMarks(){
 const list=$('markList');
 list.replaceChildren();
 const ids=marksOrder();
 $('export').disabled=!ids.length;
 if(!ids.length){
   const hint=document.createElement('p');hint.className='empty';
   hint.textContent='暂停在要复查的帧，按 M 加入标记，再点「添加备注」。';
   list.append(hint);
 }
 for(const n of ids){
   const el=document.createElement('div');el.className='markRow';
   const thumb=createThumb(n,true);thumb.classList.remove('flagged');
   const info=document.createElement('div');
   info.innerHTML='<div class="markInfo"><strong>'+nameOf(n)+'</strong><button>定位</button><button title="移除标记" aria-label="移除标记 '+pad(n)+'">'+svg('trash')+'</button></div><textarea rows="2" aria-label="帧 '+pad(n)+' 的备注" placeholder="记录要调整的部位或动作…"></textarea>';
   const [go,remove]=info.querySelectorAll('button'),note=info.querySelector('textarea');
   note.id='note-'+n;note.value=notes[n];
   note.oninput=()=>{notes[n]=note.value;saveNotes();renderMark()};
   go.onclick=thumb.onclick=()=>{$('marks').close();jump(n)};
   remove.onclick=()=>{if(toggleMark(n))fillMarks()};
   el.append(thumb,info);list.append(el);
 }
 storageHint();
}
function showMarks(edit=false){
 halt();fillMarks();openModal('marks');
 if(edit&&marked(at)){
   const note=$('note-'+at);note.focus();note.scrollIntoView({block:'center'});
 }
}

function exportMarks(){
 const lines=['# Astra · 斜劈收尾评审 S1–S4 · v014','','新版共 82 帧，从 000 开始，已删去旧版 081–085。各标记附 v013 对应原帧号。',''];
 for(const n of marksOrder()){
   lines.push('## '+nameOf(n)+' · v013 '+pad(oldFrame(n)),'',notes[n].trim()||'待复查','');
 }
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/markdown;charset=utf-8'}));
 link.download='Astra_S1-S4_v014_review_'+new Date().toISOString().slice(0,10)+'.md';
 $('marks').append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
$('mark').onclick=()=>{halt();toggleMark(at)};
$('marksOpen').onclick=()=>showMarks();
$('editNote').onclick=()=>showMarks(true);
$('export').onclick=exportMarks;
$('galleryOpen').onclick=showGallery;
$('helpOpen').onclick=()=>openModal('help');
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||document.querySelector('dialog[open]'))return;
 const el=e.target;
 if(el.matches('textarea,input:not([type=range]):not([type=checkbox])'))return;
 if(el.matches('select')&&['ArrowDown','ArrowUp','Enter',' '].includes(e.key))return;
 if(e.key===' '&&el.id==='guide')return;
 const key=e.key.toLowerCase();
 const actions={
   ' ':togglePlay,a:trial,'arrowleft':()=>stepBy(e.shiftKey?-10:-1),'arrowright':()=>stepBy(e.shiftKey?10:1),
   home:()=>jump(0),end:()=>jump(LAST),pageup:()=>goPart(frames[at].p-1),pagedown:()=>goPart(frames[at].p+1),
   '1':()=>goPart(0),'2':()=>goPart(1),'3':()=>goPart(2),'4':()=>goPart(3),
   '0':()=>fitTo(-1),'+':()=>changeScale(1.25),'=':()=>changeScale(1.25),'-':()=>changeScale(.8),
   f:()=>$('zen').click(),escape:()=>zen(false),m:()=>$('mark').click(),g:showGallery,

   d:()=>choose(mode==='sync'?'single':'sync'),
   c:()=>choose(mode==='prev'?'single':'prev'),
   r:()=>study(RETURN),w:()=>fitTo(studies[at>=76&&at<=81?SPLICE:RETURN].zone),s:()=>study(SPLICE),'?':()=>openModal('help')
 };
 if(!Object.hasOwn(actions,key))return;
 e.preventDefault();
 if(!e.repeat||['arrowleft','arrowright','+','=','-'].includes(key))actions[key]();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
window.addEventListener('hashchange',()=>jump(getStart()));
configure();updateFlags();render();
})();
