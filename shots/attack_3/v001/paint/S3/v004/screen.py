"""Local, offline playback check on Chrome. CLI sessions cannot navigate file:// on this host."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
D=Path(__file__).resolve().parent
dest=D/'output/playwright'
dest.mkdir(exist_ok=True,parents=True)
doc=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else D.parents[5]/'docs/review/trial/s3/v005/index.html'
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    context=browser.new_context(viewport={'width':1400,'height':880},offline=True)
    page=context.new_page()
    page.set_default_timeout(6500)
    errors=[]
    page.on('pageerror',lambda x:errors.append(str(x)))
    page.goto(doc.as_uri())
    print(page.title(),flush=True)
    player=page.locator('#player')
    def ready():
        page.wait_for_function("() => {const v=document.querySelector('video');return v.readyState>=2&&!v.seeking}")
    def expect(n,rate):
        ready()
        assert page.locator('#sourceFrame').inner_text()==f'{n:04d}'
        assert abs(player.evaluate('(e)=>e.currentTime')-rate*n/24)<.02
        for k,size in [('hi','2048x1536'),('lo','1024x768')]:
            link=page.locator('#'+k).get_attribute('href')
            assert link.endswith(f'astra_S3_src_{n:04d}_v004_{size}.png') and (doc.parent/link).is_file(),link
    ready()
    assert page.evaluate("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)")
    expect(0,1)
    page.locator('#jump14').click()
    expect(14,1)
    page.screenshot(path=str(dest/'neck14.png'))
    page.locator('#jump48').click()
    expect(48,1)
    assert player.evaluate("v=>v.currentSrc.endsWith('/change.mp4')")
    page.locator('#points button').nth(9).click()
    expect(9,1)
    page.screenshot(path=str(dest/'desktop.png'))
    for name,rate,w in [('neck',1,960),('legs',1,960),('arm',1,960),('change',1,1920),('grip',1,960),('compare',1,1920),('original',1,2048),('half',2,2048),('review',1,1280)]:
        page.locator(f'button[data-mode={name}]').click()
        expect(9,rate)
        assert player.evaluate("e=>[e.videoWidth,e.duration]")==[w,3*rate]
        page.locator('#next').click()
        expect(10,rate)
        page.locator('#prev').click()
        expect(9,rate)
        page.locator('#play').click()
        page.wait_for_function("() => Number(document.querySelector('#sourceFrame').textContent)>12")
        page.locator('#play').click()
        page.locator('#frameInput').fill('9')
        page.locator('#frameInput').press('Enter')
        expect(9,rate)
        print(name,'OK',flush=True)
    page.keyboard.press('End')
    expect(71,1)
    page.keyboard.press('Home')
    expect(0,1)
    page.locator('#localLoop').click()
    page.wait_for_function("() => Number(document.querySelector('#sourceFrame').textContent)>10")
    page.wait_for_function("() => Number(document.querySelector('#sourceFrame').textContent)<8")
    page.locator('#play').click()
    page.locator('#localLoop').click()
    page.locator('#points button').nth(13).click()
    expect(13,1)
    for w in (1400,1152,984,768,390,360):
        page.set_viewport_size({'width':w,'height':850})
        assert page.evaluate('document.documentElement.scrollWidth')<=w,w
        if w==390:page.screenshot(path=str(dest/'phone.png'),full_page=True)
    assert page.locator('#error').is_hidden() and not errors,errors
    print('6 layouts, seek, PNG paths, local loop and posters OK')
    browser.close()
