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
 snap('ui');snap('hor',844,390);tap('startRunBtn');p.wait_for_timeout(1960);snap('firstshot');p.wait_for_timeout(2350);snap('fight');p.evaluate('''()=>{let r=test.run;r.player.invuln=90;for(const [i,k] of ['healer','stunner','roshan','lava_bomber','venom_spider','void_stalker','shield_brute','splitter'].entries()){test.spawnEnemyNow(r,k,816+Math.sin(i*.785)*235,816+Math.cos(i*.785)*190);let e=r.enemies.at(-1);e.hp-=5;if(i===0)e.healTimer=.19;if(i===2)e.slamTimer=.86}}''');snap('testboss');p.evaluate('test.useSkill(test.run,2)');snap('gaze');p.evaluate('test.openShop(test.run)');snap('sshop',390,844);print('errors:',len(errs));b.close()
