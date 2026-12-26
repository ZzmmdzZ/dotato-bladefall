from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as q:
 b=q.chromium.launch(args=['--disable-dev-shm-usage','--no-sandbox']);p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,offline=True);p.set_default_timeout(6500)
 errors=[];requests=[]
 p.on('pageerror',lambda e: errors.append(str(e)[:260]));p.on('console',lambda m:errors.append(m.text[:215]) if m.type=='error' else None)
 p.on('request',lambda r:requests.append(r.url[:110]) if r.url.startswith(('http','file')) else None)
 p.add_init_script('Element.prototype.requestFullscreen=()=>Promise.resolve()')
 p.goto(Path('Bladefall-v11-Emberwild.html').resolve().as_uri());p.wait_for_timeout(390);p.screenshot(path='offline.png')
 p.tap('#quality');p.tap('#navCampaignBtn');p.tap('#v91ChapterTabs [data-ch="10"]');p.locator('.way').last.tap();p.wait_for_timeout(220);p.screenshot(path='finalmap.png');p.tap('#closeCampPanelBtn')
 p.tap('#startRunBtn');p.wait_for_timeout(1350);p.tap('#pauseBtn');p.tap('#fpsToggle');p.tap('#resumeBtn');p.wait_for_timeout(1120);p.screenshot(path='play.png');print('timer',p.locator('#waveTimer').inner_text());print('HUD',p.locator('#engineMeter').inner_text());assert 'FPS' in p.locator('#engineMeter').inner_text()
 p.set_viewport_size({'width':360,'height':640});p.wait_for_timeout(290);p.tap('#pauseBtn');p.screenshot(path='paused.png');p.tap('#quitToMenuBtn');p.tap('#navShopBtn');p.wait_for_timeout(105);p.screenshot(path='offskin.png');print('offline requests',requests,'errors',errors);assert len(requests)==1 and not errors
 b.close()
