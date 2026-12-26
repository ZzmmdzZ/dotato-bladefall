from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as q:
 b=q.chromium.launch(args=['--disable-dev-shm-usage','--no-sandbox']);p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);p.set_default_timeout(12500)
 errs=set()
 def err(s):
  if s not in errs:print(s[:350]);errs.add(s)
 p.on('pageerror',lambda e:err(str(e)));p.on('console',lambda m:err(m.text) if m.type=='error' else None)
 def hook(route):
  s=open('site/game.js').read().replace('  window.onload = () => {','  window.test={get run(){return run},get screen(){return screen},spawnEnemyNow,openShop,startWave,damageEnemy,finishWave,useSkill,useBlink,renderShopUI};window.onload = () => {');route.fulfill(body=s,content_type='application/javascript')
 p.add_init_script('Element.prototype.requestFullscreen=()=>Promise.resolve()');p.route('**/game.js',hook);p.goto('http://localhost:8080');p.wait_for_timeout(300)
 def snap(n,w=0,h=0):
  if w:p.set_viewport_size({'width':w,'height':h});
  p.wait_for_timeout(270);p.screenshot(path=n+'.png')
 def tap(x):p.locator('#'+x).first.tap()
 p.set_default_timeout(3000);cdp=p.context.new_cdp_session(p)
 def touch(t,x=0,y=0):cdp.send('Input.dispatchTouchEvent',dict(type='touch'+t,touchPoints=[] if t=='End' else [dict(x=x,y=y,id=0)]))
 tap('navCampaignBtn');print('chapters',p.locator('#v91ChapterTabs button').count());tap('v91ChapterTabs button[data-ch="10"]');print('last stage',p.locator('.way').last.inner_text());tap('closeCampPanelBtn');tap('navShopBtn');tap('v91ShopSkinsGrid button[data-buy]');tap('closeShopPanelBtn');print('coins',p.locator('#v91CoinCount').inner_text());snap('rare');
 for hero in ['medusa','axe','sniper','bristle','zeus']:
  tap('v91QuickHeroes [data-hid='+hero+']');tap('startRunBtn');p.wait_for_timeout(250);assert p.evaluate('test.run.hero.id')==hero
  if hero=='medusa':
   touch('Start',70,602);touch('Move',130,602);p.wait_for_timeout(330);touch('End');print('movement x',p.evaluate('test.run.player.x'));tap('blinkBtn');print('blink',p.evaluate('test.run.player.blinkCd'));tap('jumpBtn');snap('solo')
  p.evaluate('''()=>{let r=test.run;for(let i=0;i<4;i++){test.spawnEnemyNow(r,'shield_brute',r.player.x+120,r.player.y+i*50);r.enemies.at(-1).hp=9999}r.player.invuln=20}''')
  for i in range(3):
   p.evaluate('test.run.player.mp=150');tap('skBtn_'+str(i));p.wait_for_timeout(64);print(hero,i,p.evaluate('test.run.player.skillCds['+str(i)+']'))
  if hero=='zeus':break
  tap('pauseBtn');tap('quitToMenuBtn')
 p.evaluate('test.run.gold=850;test.openShop(test.run)');tap('shopInspector [data-jump-id]');tap('shopBuySelectedBtn');print('items',p.evaluate('test.run.items.length'));tap('nextWaveBtn');print('next',p.evaluate('test.run.wave'));p.wait_for_timeout(350);tap('pauseBtn');tap('quitToMenuBtn');tap('navCampaignBtn');snap('landmap',780,360);print(len(errs),'errors');b.close()
