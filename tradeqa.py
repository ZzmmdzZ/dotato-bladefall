from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as q:
 b=q.chromium.launch(args=['--disable-dev-shm-usage','--no-sandbox']);p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);p.set_default_timeout(12500)
 errs=set()
 def err(s):
  if s not in errs:print(s[:350]);errs.add(s)
 p.on('pageerror',lambda e:err(str(e)));p.on('console',lambda m:err(m.text) if m.type=='error' else None)
 def hook(route):
  s=open('site/game.js').read().replace('  window.onload = () => {','  window.test={CREEPS,control,hitCC,tickControl,releaseControl,updateWave,renderWorld,spawnPixelVfx,ITEMS,getRecipePlan,buyDotaItem,removeItemAt,CAMPAIGN_STAGES,metaState, get run(){return run},get screen(){return screen},spawnEnemyNow,openShop,startWave,damageEnemy,finishWave,useSkill,useBlink,renderShopUI};window.onload = () => {');route.fulfill(body=s,content_type='application/javascript')
 p.add_init_script('Element.prototype.requestFullscreen=()=>Promise.resolve()');p.route('**/game.js',hook);p.goto('http://localhost:8080/');p.wait_for_timeout(300)
 def snap(n,w=0,h=0):
  if w:p.set_viewport_size({'width':w,'height':h});
  p.wait_for_timeout(270);p.screenshot(path=n+'.png')
 def tap(x):p.locator('#'+x).first.tap()
 tap('startRunBtn');p.evaluate('test.run.gold=58;test.openShop(test.run)');snap('shop11');print(p.evaluate('[test.ITEMS.length,test.ITEMS.filter(x=>x.recipe).length,test.run.shopCat,test.run.selectedShopId]'));tap('markItem');snap('shop11l',844,390);tap('quickStep');print(p.evaluate('[test.run.items.map(i=>i.id),test.run.gold]'));tap('rewind');print(p.evaluate('[test.run.items.length,test.run.gold]'));p.evaluate("test.run.shopCat='upgrades';test.run.selectedShopId='octarine_core';test.renderShopUI(test.run)");snap('build11',360,640);tap('shopFilterBar [data-cat=weapons]');snap('arm11',667,375);tap('nextWaveBtn');print('new wave',p.evaluate('test.run.wave'));b.close()
