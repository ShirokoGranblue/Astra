// Run with NODE_PATH set to the locally installed Playwright modules.
const {chromium} = require('playwright-core');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
(async()=>{
  const get = name => JSON.parse(require('node:fs').readFileSync(path.resolve(process.argv[2],name),'utf-8'));
  const meta=get('compare/verify.json');
  const slots=meta.segments;
  const target=path.resolve(process.argv[3]);
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']});
  try{
    const page=await browser.newPage({viewport:{width:1380,height:960}});
    const faults=[],results=[];
    page.on('pageerror',err=>faults.push(err.message));
    await page.addInitScript(()=>{
      document.addEventListener('DOMContentLoaded',()=>{
        for(const video of document.querySelectorAll('.stage video')){
          function present(time,meta){
            video.dataset.presented=Math.round(meta.mediaTime*60);
            video.requestVideoFrameCallback(present);
          }
          video.requestVideoFrameCallback(present);
        }
      });
    });
    await page.goto(pathToFileURL(path.resolve(process.argv[2],'view.html')).href);
    const movie=page.locator('#film');
    const read=async()=>movie.evaluate(v=>[Math.floor(v.currentTime*60),Math.round(v.duration*60),v.playbackRate]);
    async function wait(){
      await page.waitForFunction(()=>{const v=document.querySelector('#film');return v.readyState>=2&&!v.seeking});
    }
    const old=get('../v003/compare/verify.json');
    const probeResults=[];
    const pictures={};
    async function verifyPair(mode,frame){
      const expected=[old,meta].map(stats=>{
        const part=stats.segments[1];
        assert.equal(part.comparison_begin+part[mode].idle_local,299);
        return part[mode].start+(frame-part.comparison_begin);
      });
      await page.waitForFunction(({expected,mode})=>{
        return [...document.querySelectorAll('.stage video')].every((v,i)=>
          v.readyState>=2 && !v.seeking && v.paused && v.currentSrc.endsWith('/'+mode+'/normal.mp4')
          && Math.floor(v.currentTime*60)===expected[i] && +v.dataset.presented===expected[i]);
      },{mode,expected},{timeout:6000});
      assert.equal(+await page.locator('#seamLine').inputValue(),frame);
      probeResults.push({mode,frame,expected});
    }
    assert.equal(await page.locator('#sources button').count(),4);
    assert.equal(slots[0].frames,187);
    for(const mode of ['normal','fast']){
      if(mode==='fast')await page.locator('#modes [data-mode=fast]').click();
      await verifyPair(mode,298);
      if(mode==='normal')pictures['seam_298']=await page.screenshot({fullPage:true});
      await page.locator('#edges [data-frame="299"]').click();
      await verifyPair(mode,299);
      if(mode==='normal')pictures['seam_299']=await page.screenshot({fullPage:true});
      for(const region of ['face','hand','feet','body']){
        await page.locator('[data-region='+region+']').click();
        await verifyPair(mode,299);
        assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.stage')].every(p=>{
          const a=p.getBoundingClientRect(),b=p.firstElementChild.getBoundingClientRect();
          return b.x<=a.x&&b.y<=a.y&&b.right>=a.right&&b.bottom>=a.bottom;
        })));
        if(mode==='normal'&&region==='face')pictures['seam_face']=await page.screenshot({fullPage:true});
      }
      await page.keyboard.press('ArrowRight');await verifyPair(mode,300);
      await page.keyboard.press('ArrowLeft');await verifyPair(mode,299);
      await page.keyboard.press('Space');await verifyPair(mode,298);
      await page.locator('#seamPrev').click();await verifyPair(mode,297);
      await page.locator('#seamNext').click();await verifyPair(mode,298);
      console.log(mode,'all aligned seam controls OK');
    }
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    pictures['seam_mobile']=await page.screenshot({fullPage:true});
    await page.setViewportSize({width:1380,height:960});
    await page.locator('[data-id=compare]').click();
    await wait();
    assert.deepEqual(await read(),[0,meta.frames,1]);
    const links=await page.locator('a[href$=".mp4"]').evaluateAll(els=>els.map(el=>el.getAttribute('href')));
    for(const path of ['normal/normal.mp4','fast/normal.mp4','compare/combat.mp4'])assert.ok(links.includes(path));
    for(const href of links){
      const link=page.locator('a[href="'+href+'"]');
      assert.equal(await link.count(),1);
      const duration=await link.evaluate(el=>new Promise((resolve,reject)=>{
        const v=document.createElement('video');
        v.onloadedmetadata=()=>resolve(v.duration);
        v.onerror=()=>reject(new Error(el.href));
        v.preload='metadata';
        v.src=el.href;
      }));
      assert.ok(duration>0);
      console.log(href,'metadata OK',duration);
    }
    for(const button of await page.locator('#rates button').all()){
      await button.click();assert.equal((await read())[2],parseFloat(await button.innerText()));
    }
    let desktop;
    for(const mode of ['compare','normal','fast']){
      await page.locator('[data-id='+mode+']').click();await wait();
      const count=mode==='compare'?meta.frames:get(mode+'/report.json').normal.frames;
      const channels=mode==='compare'?['normal','fast']:[mode];
      const offset=(s,k)=>mode==='compare'?slots[s].comparison_begin:slots[s][k].start;
      assert.equal(await page.locator('.strip').count(),channels.length);
      for(const key of channels){
        const strip=page.locator('.strip[data-mode='+key+']');
        const expected=slots.flatMap((seg,s)=>{
          const pair=seg[key],start=offset(s,key);
          return [...pair.hit_local,pair.idle_local-1,pair.idle_local].map(v=>start+v);
        });
        const buttons=await strip.locator('button').all();
        assert.equal(buttons.length,expected.length);
        for(const [ix,button] of buttons.entries()){
          await button.click();await wait();
          assert.deepEqual(await read(),[expected[ix],count,2]);
          assert.equal(await page.locator('#line').inputValue(),String(expected[ix]));
          assert.ok(await button.evaluate(b=>b.classList.contains('focus')));
          if(mode==='compare'&&key==='normal'&&ix===7){
            desktop=await page.screenshot();
            await page.keyboard.press('ArrowRight');await wait();assert.equal((await read())[0],expected[ix]+1);
            await page.keyboard.press('ArrowLeft');await wait();assert.equal((await read())[0],expected[ix]);
          }
        }
        results.push({mode,key,checked:expected});
      }
      const key=channels[0];
      for(const [id,n] of [['chain',offset(0,key)+slots[0][key].hit_local[0]-30],
                            ['settle',offset(0,key)+slots[0][key].idle_local-30],
                            ['single',offset(1,key)+slots[1][key].hit_local[0]-(mode==='compare'?slots[1].lead:30)]]){
        // Capture the exact starting frame before the media clock advances.
        const start=await page.locator('#'+id).evaluate(button=>{
          button.click();
          return Math.floor(document.querySelector('#film').currentTime*60);
        });
        assert.equal(start,n);
        await page.waitForFunction(n=>{const v=document.querySelector('#film');return !v.paused&&v.currentTime*60>n+3},n);
        await page.keyboard.press('Space');assert.ok(await movie.evaluate(v=>v.paused));
      }
      console.log(mode,count,'frames, all markers and replay buttons OK');
    }
    await page.locator('[data-id=compare]').click();await wait();
    await page.locator('.strip[data-mode=normal] [data-kind=idle]').first().click();await wait();
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    assert.deepEqual(faults,[]);
    fs.mkdirSync(target,{recursive:true});
    for(const [tag,image] of Object.entries(pictures))
       fs.writeFileSync(path.join(target,tag+'.png'),image,{flag:'wx'});
    fs.writeFileSync(path.join(target,'desk.png'),desktop,{flag:'wx'});
    fs.writeFileSync(path.join(target,'mobile.png'),await page.screenshot({fullPage:true}),{flag:'wx'});
    fs.writeFileSync(path.join(target,'browser.json'),JSON.stringify({checked:results,seams:probeResults,errors:faults},null,2)+'\n',{flag:'wx'});
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
