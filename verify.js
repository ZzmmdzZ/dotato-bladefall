()=>{
const T=test,r=T.run,p=r.player,assert=(x,msg)=>{if(!x)throw Error(msg)},out={};
const tick=(dt)=>T.tickControl(p,dt);
p.stunned=p.rooted=p.ccGrace=p.invuln=0;
for(const cc of ['stun','root']){
 assert(T.control(r,cc,1),'initial '+cc);const duration=p.stunned+p.rooted;
 assert(!T.control(r,'root',2)&&!T.control(r,'stun',2),'stack');
 assert(p.stunned+p.rooted===duration,'duration');tick(duration);
 assert(p.ccGrace===3&&!(p.stunned||p.rooted),'clear');
 for(let i=0;i<179;i++){tick(1/60);assert(!T.control(r,'stun',1)&&!T.control(r,'root',1),'blocked frame '+i)}
 tick(1/60);out[cc]=[duration,3,179];
}
p.buffs.bkb=1;assert(!T.control(r,'root',1),'bkb');p.buffs.bkb=0;
p.hp=50000;r.stats.dodge=0;p.invuln=0;r.trees=[];r.spawnTimer=100;r.weapons[0].cdLeft=200;
T.spawnEnemyNow(r,'stunner',p.x+78,p.y);r.enemies[0].slamTimer=.009;
T.spawnEnemyNow(r,'roshan',p.x-95,p.y);r.enemies[1].slamTimer=.009;
r.enemyProjs.push({x:p.x,y:p.y,vx:0,vy:0,r:10,dmg:4,effect:'root',life:2});T.updateWave(r,.016);
assert(!p.rooted&&p.stunned>0,'combo '+p.rooted+'/'+p.stunned);
out.slam=p.stunned;
r.enemies=[];r.hitStop=0;
for(let i=0;i<90;i++){T.updateWave(r,1/60)}
assert(p.ccGrace>2&&p.ccGrace<3,'grace after bosses');
for(let i=0;i<4;i++){p.invuln=0;T.hitCC(r,5,'stun',1);T.hitCC(r,5,'root',1);assert(!p.stunned&&!p.rooted,'damage cc')}
out.graceAfterHits=p.ccGrace;
T.tickControl(p,3);p.invuln=0;T.hitCC(r,5,'root',.75);assert(p.rooted===.75,'root after expiry');
T.releaseControl(p);assert(p.ccGrace===3,'early release');
const items=T.ITEMS,by=id=>items.find(i=>i.id===id);let verified=0;
for(const it of items){
 assert(Number.isFinite(it.price)&&it.price>0,'bad price');if(!it.recipe)continue;
 r.items=[];r.gold=999;r.wish=it.id;r.stats={...r.hero.base};
 for(const id of it.recipe)assert(T.buyDotaItem(r,by(id)),'buy component');
 let c=T.getRecipePlan(r,it);
 assert(c.netPrice===it.scroll&&c.ownedIndices.length===it.recipe.length,'price match '+it.id);
 assert(T.buyDotaItem(r,it)&&r.gold===999-it.price&&r.items.length===1,'craft '+it.id);
 T.removeItemAt(r,0);assert(Object.keys(r.hero.base).every(k=>r.stats[k]===r.hero.base[k]),'stat drift '+it.id);verified++;
}
out.catalog=items.length;out.recipes=verified;
r.gold=400;r.items=[];for(const i of [0,0,0,0,0,7])T.buyDotaItem(r,items[i]);assert(!T.buyDotaItem(r,items[3]),'6 cap');
r.items=[by('ultimate_orb'),by('ultimate_orb'),by('point_booster'),items[0],items[0],items[0]];
assert(T.getRecipePlan(r,by('skadi')).ownedIndices.length===3&&T.buyDotaItem(r,by('skadi'))&&r.items.length===4,'duplicate components');
r.items=[by('energy_booster')];let oct=T.getRecipePlan(r,by('octarine_core'));assert(oct.netPrice===by('octarine_core').price-by('energy_booster').price,'nested discount');
for(let it of items.filter(x=>x.recipe)){
 let v={items:[],gold:999};let n=0;while(n<12){let step=T.followUp(v,it);if(step===it)break;const plan=T.getRecipePlan(v,step);v.items=v.items.filter((x,i)=>!plan.ownedIndices.includes(i));v.items.push(step);n++}
 assert(n<12,'quick loop');
}
let seen=new Set(),arenas=new Set(),modes=new Set(),boss=0,count=0;
for(const meta of T.CAMPAIGN_STAGES){r.mode='campaign';r.stageNum=meta.num;r.stageMeta=meta;
 for(let w=1;w<=meta.waves;w++){
 r.wave=w;r.spawns=[];r.enemies=[];r.bossHere=meta.isBoss&&w===meta.waves;if(r.bossHere)boss++;
 T.wavePlan(r);arenas.add(r.map);modes.add(r.roundType);r.spawnTimer=0;r.waveTime=39;
 for(let i=0;i<13;i++){T.pace(r,1);for(const sp of r.spawns){seen.add(sp.kind);assert(T.CREEPS.includes(sp.kind),'unknown '+sp.kind)}r.spawns.length=0}count++;
 }
}
assert(boss===20&&arenas.size===10&&modes.size===10,'stage coverage');
out.schedule={waves:count,boss,creeps:seen.size,arenas:arenas.size,patterns:modes.size};
r.mode='campaign';r.wave=3;r.stageNum=35;r.stageMeta=T.CAMPAIGN_STAGES[34];r.items=[];r.stats={...r.hero.base};T.startWave(r);r.enemies=[];r.spawns=[];r.player.invuln=90;r.spawnTimer=10;
for(let i=0;i<83;i++){T.spawnEnemyNow(r,T.CREEPS[i%21],816+Math.cos(i*.75)*(100+i*3.2),816+Math.sin(i*.75)*(100+i*2))}
T.spawnEnemyNow(r,'roshan',851,981);
let maxm=0,maxfx=0,maxdrops=0,maxp=0,peak=0;
for(let f=0;f<965;f++){
 if(f%120===20){for(let i=0;i<3;i++){p.mp=500;p.skillCds[i]=0;T.useSkill(r,i)}}
 T.updateWave(r,1/60);
 if(f%16===0)T.renderWorld(r);
 for(let e of r.enemies)assert(Number.isFinite(e.hp+e.x+e.y),'bad enemy '+e.kind);
 assert(Number.isFinite(p.hp+p.x+r.gold+p.mp),'invalid player');
 maxm=Math.max(maxm,r.enemies.length+r.spawns.length);maxfx=Math.max(maxfx,r.spriteVfx.length);maxp=Math.max(maxp,r.enemyProjs.length);maxdrops=Math.max(maxdrops,r.drops.length);
}
out.stress={maxm,maxfx,maxp,maxdrops,kills:r.kills};assert(maxm<=84&&maxfx<=32&&maxp<=36,'budget');return out
}
