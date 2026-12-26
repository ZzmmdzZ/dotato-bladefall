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
 snap('land',844,390);tap('navCampaignBtn');snap('camp',390,844);tap('closeCampPanelBtn');tap('navShopBtn');snap('skins');tap('closeShopPanelBtn');tap('navHeroesBtn');snap('hh',667,375);tap('closeHeroesPanelBtn');tap('v91ModeSurvBtn');snap('small',320,568)
 for i in range(3):tap('squadSlots .empty')
 snap('team',360,640);snap('teamland',740,360);tap('startRunBtn');p.wait_for_timeout(1350);snap('world');snap('vertical',390,844)
 p.evaluate('''()=>{let r=test.run;r.player.invuln=99;for(const [i,k] of ['healer','stunner','roshan','lava_bomber','venom_spider','void_stalker','shield_brute','splitter'].entries()){test.spawnEnemyNow(r,k,816+Math.sin(i*.785)*210,816+Math.cos(i*.785)*210);let e=r.enemies.at(-1);e.hp-=5;if(i===0)e.healTimer=.19;if(i===2)e.slamTimer=.86}}''');snap('boss',844,390);p.evaluate('test.useSkill(test.run,0)');p.wait_for_timeout(1000);p.evaluate('test.useBlink(test.run)');p.evaluate('test.openShop(test.run)');snap('shop',390,844);print('tree',p.locator('.d2-tree-node').count());print('overflow',p.evaluate("[...document.querySelectorAll('#shopOverlay *')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+4).map(n=>[n.className,n.clientWidth,n.scrollWidth]).slice(0,15)"));snap('shopland',844,390);b.close()
