from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as q:
 b=q.chromium.launch(args=['--disable-dev-shm-usage','--no-sandbox']);p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);p.set_default_timeout(12500)
 errs=set()
 def err(s):
  if s not in errs:print(s[:350]);errs.add(s)
 p.on('pageerror',lambda e:err(str(e)));p.on('console',lambda m:err(m.text) if m.type=='error' else None)
 def hook(route):
  s=open('site/game.js').read().replace('  window.onload = () => {','  window.test={followUp,wavePlan,pace,CREEPS,control,hitCC,tickControl,releaseControl,updateWave,renderWorld,spawnPixelVfx,ITEMS,getRecipePlan,buyDotaItem,removeItemAt,CAMPAIGN_STAGES,metaState, get run(){return run},get screen(){return screen},spawnEnemyNow,openShop,startWave,damageEnemy,finishWave,useSkill,useBlink,renderShopUI};window.onload = () => {');route.fulfill(body=s,content_type='application/javascript')
 p.add_init_script('Element.prototype.requestFullscreen=()=>Promise.resolve()');p.route('**/game.js',hook);p.goto('http://localhost:8080/');p.wait_for_timeout(300)
 def snap(n,w=0,h=0):
  if w:p.set_viewport_size({'width':w,'height':h});
  p.wait_for_timeout(270);p.screenshot(path=n+'.png')
 def tap(x):p.locator('#'+x).first.tap()
 tap('startRunBtn');p.wait_for_timeout(70);print(p.evaluate(open('verify.js').read()));p.wait_for_timeout(260);snap('stress',844,390);p.reload();tap('startRunBtn');p.evaluate('''()=>{let r=test.run;r.gold=29;test.openShop(r)}''');tap('markItem');tap('quickStep');print('buy step',p.evaluate('[test.run.gold,test.run.items.map(x=>x.id)]'));tap('quickStep');print('double buy',p.evaluate('[test.run.gold,test.run.items.map(x=>x.id)]'));tap('nextWaveBtn');p.evaluate('''()=>{let r=test.run;r.gold+=27;test.openShop(r)}''');tap('quickStep');print('across waves',p.evaluate('[test.run.gold,test.run.items.map(x=>x.id)]'));tap('ownedItemsStrip .dota-inv-slot');tap('sellOwnedItemBtn');print('sell',p.evaluate('[test.run.gold,test.run.items.map(x=>x.id)]'));tap('shopFilterBar [data-cat=weapons]');p.evaluate('test.run.gold=77;test.renderShopUI(test.run)');tap('shopBuySelectedBtn');print('weapons',p.evaluate('test.run.weapons.length'));tap('nextWaveBtn');snap('more');b.close();assert not errs
