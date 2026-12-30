"""Exercise local file playback, compare, pan, scrubbing and seam controls in a clean Chromium profile."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
here=Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True,args=['--allow-file-access-from-files','--disable-background-networking','--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page(viewport=dict(width=1440,height=960))
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('requestfailed',lambda req:errors.append(req.url))
    page.goto((here/'index.html').as_uri())
    page.wait_for_function("document.getElementById('status').textContent.indexOf('正在载入')===-1 || document.getElementById('status').offsetWidth===0")
    page.wait_for_timeout(700)
    page.screenshot(path=str(here/'desk.png'))
    def has_art(sel):
        return page.locator(sel).evaluate("""el=>{
           const g=el.getContext('2d'),p=g.getImageData(0,0,el.width,el.height).data
           let n=0;for(let j=3;j<p.length;j+=4*101)if(p[j]>180)n++
           return n
        }""")
    assert has_art('#art')>30
    page.locator('#plus').click()
    r=page.locator('#art').bounding_box()
    x=r['x']+r['width']/2;y=r['y']+r['height']/2
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+113,y-45,steps=10);page.mouse.up()
    page.locator('#play').click()
    seen=[]
    for _ in range(20):
        page.wait_for_timeout(100)
        seen.append(int(page.locator('#seek').input_value()))
        assert has_art('#art')>30
    assert len(set(seen))>=10
    page.locator('#play').click()
    page.locator('#reset').click()
    for mode in ['source','master','previous','prior']:
        page.locator('button[data-mode="'+mode+'"]').click()
        page.wait_for_timeout(300)
        assert has_art('#ref')>40
        assert has_art('#art')>40
        if mode=='source':page.screenshot(path=str(here/'desk-compare.png'))
        page.locator('button[data-focus="temple"]').click()
        page.wait_for_function("shown?.hi?.naturalWidth===2048 && (shown.mode==='source'||shown.refHi?.naturalWidth===2048)")
        page.locator('#reset').click()
        if mode=='prior':
            for view in ('tuft','temple','hand','sword','blade'):
                page.locator('button[data-focus="'+view+'"]').click()
                page.wait_for_timeout(180)
                assert has_art('#ref')>40 and has_art('#art')>40
                if view=='tuft':
                    page.wait_for_function("shown?.hi?.naturalWidth===2048 && shown.refHi?.naturalWidth===2048")
                    page.screenshot(path=str(here/'desk-prior.png'))
                    page.locator('#play').click()
                    page.wait_for_timeout(550)
                    assert has_art('#art')>40 and has_art('#ref')>40
                    page.locator('#play').click()
            page.locator('#reset').click()
    page.locator('button[data-mode="single"]').click()
    page.locator('#seek').focus()
    page.keyboard.press('End');page.wait_for_timeout(120)
    assert page.locator('#seek').input_value()=='96'
    page.locator('#next').click();page.wait_for_timeout(120)
    assert page.locator('#seek').input_value()=='1'
    page.locator('#seam').click()
    page.wait_for_function("document.getElementById('seek').value==='12' && document.querySelector('#play').getAttribute('aria-pressed')==='false'",timeout=10000)
    assert has_art('#art')>30
    page.set_viewport_size(dict(width=1180,height=735));page.wait_for_timeout(300)
    assert has_art('#art')>30
    page.set_viewport_size(dict(width=1440,height=960))
    results={}
    for file in ['Astra_idle_v003.mp4','Astra_idle_v003_half.mp4','Astra_idle_v003_loop5.mp4','Astra_idle_v003_compare.mp4']:
        # The video element receives local files only. Never play the source AAC.
        a=page.evaluate("""async f=>{
          const v=document.createElement('video');v.muted=true;v.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:1000;background:#222'
          document.body.appendChild(v);v.src=f
          const end=new Promise((ok,fail)=>{v.onended=ok;v.onerror=()=>fail(Error('decode '+v.error?.message));setTimeout(()=>fail(Error('playback timeout')),35000)})
          await v.play();await end
          const q=v.getVideoPlaybackQuality(),d=[v.currentTime,q.totalVideoFrames,q.droppedVideoFrames]
          v.remove();return d
        }""",file)
        print(file,a,flush=True)
        results[file]=a
    browser.close()
    assert not errors,errors
    (here/'playcheck.json').write_text(json.dumps(dict(seen=seen,seam_stop=12,errors=errors,video=results),indent=2))
