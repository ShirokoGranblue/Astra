"""Exercise the local review in Chromium. Run after producing timeline.js."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
assert (root / 'timeline.js').exists(), 'Build the timeline first.'

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True, args=[
        '--allow-file-access-from-files', '--disable-background-networking'])
    page = browser.new_page(viewport={'width': 1440, 'height': 960})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url))
    page.goto((root / 'index.html').as_uri())
    page.wait_for_function("document.getElementById('status').hidden")

    def visible(id='art'):
        return page.locator('#'+id).evaluate("""canvas => {
            const g=canvas.getContext('2d'), rgba=g.getImageData(0,0,canvas.width,canvas.height).data;
            let n=0;
            for(let i=3;i<rgba.length;i+=4*97) if(rgba[i]>180)n++;
            return n > 20;
        }""")

    def stop():
        page.wait_for_function("!active", timeout=8000)
        assert visible()

    assert visible()
    assert page.evaluate("phases.every(p=>p.rows.filter(r=>r.hit).length===1)")
    for at in [0, 'events.start', 'events.hit', 'events.out']:
        page.evaluate(f"jump(rows[{at}].at)")
        assert page.evaluate("""async () => {
            const hi = new Image();
            hi.src=document.getElementById('png').href;
            await hi.decode();
            return hi.naturalWidth===2048 && hi.naturalHeight===1536;
        }""")
    page.evaluate("jump(0)")
    count = page.locator('#phase option').count()
    for i in range(1, count):
        page.select_option('#phase', index=i)
        page.wait_for_function("document.getElementById('status').hidden")
        assert visible()
        page.locator('#seam').click()
        assert page.evaluate("paired && rows[previous()].label==='起手 06' && rows[index].label==='斜劈 001'")
        assert visible('prevArt') and visible()
        page.locator('#return').click()
        assert page.evaluate("paired && rows[previous()].label==='斜劈 080' && rows[index].label==='收势 01'")
        assert visible('prevArt') and visible()
    page.select_option('#phase', index=0)
    page.wait_for_function("document.getElementById('status').hidden")
    page.keyboard.press('j')
    page.wait_for_timeout(200)
    assert visible('prevArt') and visible()
    page.screenshot(path=str(root/'seam.png'))
    page.keyboard.press('k')
    page.wait_for_timeout(150)
    assert page.evaluate("paired && rows[previous()].label==='斜劈 080' && rows[index].label==='收势 01'")
    assert visible('prevArt') and visible()
    assert page.evaluate("""() => {
        const {w,h,scale}=layout($('art'));
        return cx-w/(2*scale)<130 && cx+w/(2*scale)>650
            && cy-h/(2*scale)<135 && cy+h/(2*scale)>678;
    }""")
    page.screenshot(path=str(root/'return.png'))
    for i in range(8):
        page.keyboard.press('ArrowRight')
        assert visible('prevArt') and visible()
    assert page.evaluate("rows[index].label==='待机 002'")
    page.locator('#single').click()
    page.locator('#reset').click()
    page.evaluate('jump(0)')
    page.locator('#plus').click()
    b = page.locator('#art').bounding_box()
    x, y = b['x']+b['width']/2, b['y']+b['height']/2
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+85,y-50,steps=4)
    page.mouse.up()
    page.locator('#play').click()
    samples=[]
    for _ in range(10):
        page.wait_for_timeout(80)
        samples.append(page.locator('#seek').input_value())
        assert visible()
    assert len(set(samples)) >= 7
    page.locator('#play').click()
    page.locator('#reset').click()
    page.locator('[data-event=start]').click()
    page.screenshot(path=str(root/'desk.png'))
    page.locator('#pair').click()
    assert visible('prevArt') and visible()
    page.keyboard.press('ArrowLeft')
    assert page.evaluate("rows[index].part==='idle'")
    page.keyboard.press('ArrowRight')
    assert page.evaluate("index===events.start")
    page.locator('[data-view=grip]').click()
    assert visible('prevArt') and visible()
    page.locator('#single').click()
    page.locator('#reset').click()
    page.keyboard.press('i')
    stop()
    assert page.evaluate("rows[index].part==='attack'")
    page.keyboard.press('o')
    stop()
    assert page.evaluate("index>=events.end")
    page.keyboard.press('a')
    stop()
    assert page.evaluate("index>=events.end")
    page.locator('[data-event=hit]').click()
    assert page.evaluate("rows[index].hit")
    page.locator('[data-speed="0.5"],[data-speed=".5"]').click()
    page.keyboard.press('End')
    page.keyboard.press('ArrowRight')
    assert page.evaluate("index===0 && speed===0.5")
    for width, height in [(1280,720),(1024,768),(390,844)]:
        page.set_viewport_size({'width': width,'height': height})
        page.wait_for_timeout(100)
        assert visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto((root/'index.html').as_uri()+'#return')
    page.reload()
    page.wait_for_function("document.getElementById('status').hidden")
    assert page.evaluate("paired && index===events.out")
    assert visible('prevArt') and visible()
    browser.close()
    assert not errors, errors
    print('Verified', count, 'phases, playback, panning, focus, paired view, keys A/I/O/J/K, hit, wrap and resize.')
