from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as q:
 b=q.chromium.launch(args=['--disable-dev-shm-usage','--no-sandbox']);p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);p.set_default_timeout(12500)
 errs=set()
 def err(s):
  if s not in errs:print(s[:350]);errs.add(s)
 p.on('pageerror',lambda e:err(str(e)));p.on('console',lambda m:err(m.text) if m.type=='error' else None)
 def hook(route):
  s=open('site/game.js').read().replace('  window.onload = () => {','  window.test={gainXP,keys,createRun,renderShopUI,channel,toggleMute,followUp,wavePlan,pace,CREEPS,control,hitCC,tickControl,releaseControl,updateWave,renderWorld,spawnPixelVfx,ITEMS,getRecipePlan,buyDotaItem,removeItemAt,CAMPAIGN_STAGES,metaState, get run(){return run},get screen(){return screen},spawnEnemyNow,openShop,startWave,damageEnemy,finishWave,useSkill,useBlink,renderShopUI};window.onload = () => {');route.fulfill(body=s,content_type='application/javascript')
 p.add_init_script('Element.prototype.requestFullscreen=()=>Promise.resolve()');p.route('**/game.js',hook);p.goto('http://localhost:8080/');p.wait_for_timeout(300)
 def snap(n,w=0,h=0):
  if w:p.set_viewport_size({'width':w,'height':h});
  p.wait_for_timeout(270);p.screenshot(path=n+'.png')
 def tap(x):p.locator('#'+x).first.tap()
 tap('startRunBtn');p.evaluate('test.toggleMute()');
 print('economy trials',p.evaluate('''()=>{let list=[];let T=test,r=T.run;for(let k=0;k<6;k++){Object.assign(r,T.createRun());r.mode='campaign';r.stageMeta=T.CAMPAIGN_STAGES[0];r.stageNum=1;T.startWave(r);for(let f=0;f<1200;f++){if(k>2){for(let j=0;j<4;j++)T.keys[['KeyA','KeyW','KeyD','KeyS'][j]]=j===Math.floor(f/68)%4}T.updateWave(r,1/60);if(r.player.hp<=0)break;}list.push([r.kills,r.gold,r.level,r.player.hp,r.bagGold]);}return list}'''))
 print('ranged',p.evaluate('''()=>{let r=test.run;Object.assign(r,test.createRun());r.mode='campaign';r.stageNum=16;r.stageMeta=test.CAMPAIGN_STAGES[15];test.startWave(r);r.spawnTimer=60;r.weapons[0].cdLeft=50;r.player.invuln=90;test.spawnEnemyNow(r,'rooter',616,816);test.spawnEnemyNow(r,'ranged',1100,816);test.spawnEnemyNow(r,'catapult',950,670);test.spawnEnemyNow(r,'healer',1040,703);r.enemies[1].hp=1;for(let e of r.enemies)e.shootTimer=e.healTimer=.1;let casts=new Set(),m=0,n=0,heal=false;for(let i=0;i<420;i++){test.updateWave(r,1/60);m=Math.max(m,r.enemyProjs.length);n=Math.max(n,r.hazards.length);heal||=r.enemies[1].hp>1;for(const z of r.enemyProjs)casts.add(z.effect)}return [m,n,heal,...casts]}'''))
 snap('ranged',844,390);p.evaluate('''()=>{let r=test.run;test.startWave(r);r.player.invuln=90;r.mode='campaign';r.stageNum=65;r.stageMeta=test.CAMPAIGN_STAGES[64];test.wavePlan(r);r.enemies=[];r.spawns=[];r.spawnTimer=20;r.weapons[0].cdLeft=20;for(const [i,k] of test.CREEPS.entries()){test.spawnEnemyNow(r,k,816+Math.cos(i*.32)*(i%2?370:270),816+Math.sin(i*.32)*(i%2?225:185))}test.spawnEnemyNow(r,'roshan',1010,900);r.enemies.at(-1).slamTimer=.94;r.enemies.at(-1).bossPhase=2;test.useSkill(r,2)}''');snap('chaos',898,412);p.evaluate('test.gainXP(test.run,33)');snap('skillP',360,640);p.evaluate('test.run.gold=47;test.openShop(test.run)');snap('shopP',320,568);tap('shopFilterBar [data-cat=weapons]');snap('wshop',640,360);b.close();assert not errs
