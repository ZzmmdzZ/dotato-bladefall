  const patternNames=['پیشروی','هجوم','محاصره','کمین','شکار گنج','نخبه','هجوم از دو سو','لانه','نگهبانان','فرمانده'];
  const formations=[['melee','slime','kobold'],['kobold','melee','slime'],['wisp','ranged','melee'],['blinker','kobold','charger'],['melee','wisp','kobold'],['shield_brute','healer','charger'],['slime','splitter','venom_spider'],['brood','venom_spider','splitter'],['healer','shield_brute','stunner'],['herald','warlord','rooter']];
  // The lockout starts on recovery, not on first impact. No stacks or refreshes.
  function releaseControl(p){if(p.stunned>0||p.rooted>0)p.ccGrace=3;p.stunned=0;p.rooted=0}
  function tickControl(p,dt){
    p.sphereCd=Math.max(0,(p.sphereCd||0)-dt);
    if(p.stunned>0||p.rooted>0){
      if(Math.max(p.stunned,p.rooted)<=dt+1e-8||p.buffs.bkb>0)releaseControl(p);
      else if(p.stunned>0){p.stunned-=dt;p.rooted=0}else p.rooted-=dt;
    }else p.ccGrace=Math.max(0,(p.ccGrace||0)-dt);
  }
  function control(r,type,seconds){
    const p=r.player;
    if(p.hp<=0||p.stunned>0||p.rooted>0||p.ccGrace>1e-7||p.buffs.bkb>0||p.buffs.bladefury>0||p.buffs.omni>0||p.invuln>.4)return false;
    if(hasItem(r,'sphere')&&!(p.sphereCd>0)){
      p.sphereCd=12;spawnPixelVfx(r,'barrier',p.x,p.y-18,128,.48);addText(r,p.x,p.y-68,'BLOCK','#82fff0',15);return false;
    }
    if(type==='root')p.rooted=Math.min(.88,seconds||.78);
    else if(type==='stun')p.stunned=Math.min(1,seconds||.85);else return false;
    return true;
  }
  function hitCC(r,dmg,kind,duration){
    const p=r.player,before=p.hp;
    if(p.invuln>0||p.hp<=0)return false;
    hurtPlayer(r,dmg);if(p.hp>=before||p.hp<=0)return false;
    return control(r,kind,duration);
  }
  function biomeIndex(r){return r.mode==='campaign'?Math.floor(((r.stageNum||1)-1)/10):Math.floor((r.wave-1)/3)%10}
  function wavePlan(r){
    const camp=r.mode==='campaign',n=camp?r.stageNum:1,k=biomeIndex(r),w=r.wave;
    r.map=k;mapFor(k);
    r.roundType=camp?(n-1+(w-1)*3+k*7)%10:((w-1)*3+Math.floor(w/10))%10;
    r.roundName=r.bossHere?'نبرد باس':patternNames[r.roundType];
    r.wavePool=CAMPAIGN_CHAPTERS[k].pool;
    r.volley=0;r.passive=0;r.hazards=[];r.corpses=[];r.decals=[];r.texts=[];r.particles=[];
    r.nests=0;r.packDue=0;r.pressure=0;
    if(r.roundType===5&&!r.bossHere)queueSpawn(r,['charger','warlord','stunner'][k%3],r.player.x+250,r.player.y-160);
    if(r.roundType===4)queueSpawn(r,'mimic',r.player.x-185,r.player.y+125);
    if(r.roundType===7)queueSpawn(r,'brood',r.player.x+182,r.player.y-158);
  }
  function pace(r,dt){
    const p=r.player,w=r.wave,horde=r.roundType===1||r.roundType===6;
    r.spawnTimer-=dt;r.passive+=dt;
    if(r.passive>=2.5){r.gold++;r.passive-=2.5}
    for(let i=r.hazards.length-1;i>=0;i--){let a=r.hazards[i];if((a.left-=dt)<=0){
      spawnPixelVfx(r,'blaze',a.x,a.y,a.r*2.36,.39);r.camera.shake=Math.max(4,r.camera.shake);
      if(Math.hypot(p.x-a.x,p.y-a.y)<a.r+p.r*.6&&p.z<16)hurtPlayer(r,a.damage);
      r.hazards.splice(i,1);
    }}
    if(r.spawnTimer>0)return;
    const room=84-r.enemies.length-r.spawns.length;
    const rate=Math.max(.39,.96-.045*w-.055*dangerLevel-.018*r.map);
    r.spawnTimer=rate*(horde?.86:1);if(room<=0)return;
    const early=r.volley++===0;
    const count=Math.min(room,early?5:1+Math.floor(Math.min(w,15)/2.7)+(r.waveTime<9?1:0)+(horde?1:0)+(r.volley%3===0?1:0));
    const form=formations[r.roundType],alpha=Math.random()*6.28;
    for(let i=0;i<count;i++){
      let kind=Math.random()<(r.map?.35:.46)?form[(r.volley+i)%3]:r.wavePool[Math.floor(Math.random()*r.wavePool.length)];
      if(early&&w===1&&r.map===0&&r.roundType===0)kind=['slime','melee','kobold','wisp','slime'][i];
      if(kind==='brood'&&r.nests++>=3)kind='venom_spider';
      if(['healer','herald','stunner','ranged','rooter','catapult'].includes(kind)&&r.enemies.filter(x=>x.kind===kind).length>=(kind==='healer'||kind==='herald'?2:3))kind='melee';
      let a=(early||r.roundType===2)?alpha+i*Math.PI*2/count:r.roundType===6?i%2*Math.PI+Math.sin(r.volley)*.4:alpha+i*.23;
      let dist=early?(235+Math.random()*96):(360+Math.random()*197);
      let x=clamp(p.x+Math.cos(a)*dist,120,1512),y=clamp(p.y+Math.sin(a)*dist,120,1512);
      if(Math.hypot(x-p.x,y-p.y)<190)queueSpawn(r,kind);else queueSpawn(r,kind,x,y);
      if(early){let sp=r.spawns.at(-1);sp.maxTimer=sp.timer=.48+i*.09}
    }
  }
  function shot(r,e,ang,speed,size,type='',power=.8){
    if(r.enemyProjs.length>=36)return;
    r.enemyProjs.push({x:e.x,y:e.y,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed,r:size,life:2.7,dmg:e.dmg*power,effect:type,effectDur:.78});
  }
  function channel(r,e,dist,dt,boss=false){
    const siege=e.kind==='catapult',root=e.kind==='rooter';
    if(e.wind>0){
      if((e.wind-=dt)<=0){
        e.atkAnim=.24;e.shootTimer=e.shootCd+(boss?.75:.44);
        if(siege){if(r.hazards.length<16)r.hazards.push({x:e.lockX,y:e.lockY,r:78,damage:e.dmg,left:.42});spawnPixelVfx(r,'shot',e.x,e.y-21,95,.19,e.aim)}
        else if(boss){
          const count=(e.bossPhase===2?7:3)+2*(r.map%2);
          for(let i=0;i<count;i++)shot(r,e,e.aim+(i-(count-1)/2)*(r.map%3===0?.35:.56),231+(r.map%3)*20,11,'',.63);
        }else shot(r,e,e.aim,root?235:271,root?12:10,root?'root':'');
      }return true;
    }
    if((e.shootTimer-=dt)<=0&&dist<(boss?625:siege?526:445)&&dist>66){
      e.wind=boss?.82:root?.74:siege?.93:.51;e.aim=Math.atan2(r.player.y-e.y,r.player.x-e.x);e.lockX=r.player.x;e.lockY=r.player.y;return true;
    }return false;
  }
  function special(r,e,dx,dy,dist,spd,dt){
    const kind=e.kind;
    function move(cross,forward){const scale=spd*dt/dist;e.x+=(dx*forward+dy*cross)*scale;e.y+=(dy*forward-dx*cross)*scale}
    if(kind==='brood'){
      e.hatch=(e.hatch??4.6)-dt;if(e.hatch<.85)e.atkAnim=.16;
      if(e.hatch<=0){e.hp=0;spawnPixelVfx(r,'ichor',e.x,e.y-13,110,.4);for(let i=0;i<3&&r.enemies.length+r.spawns.length<84;i++)queueSpawn(r,'venom_spider',e.x+53*Math.cos(i*2.1),e.y+53*Math.sin(i*2.1))}
    }else if(kind==='mimic')move(.76,dist>450?.6:-.66);
    else if(kind==='wisp')move(.73,dist<155||e.phase%29>19?1.16:.49);
    else if(kind==='herald'){
      move(-.53,dist<172?-.5:.48);
      if((e.shootTimer-=dt)<=0){e.shootTimer=4.3;spawnPixelVfx(r,'whorl',e.x,e.y,202,.39);let n=0;
        for(const al of r.enemies)if(al!==e&&al.hp>0&&al.kind!=='roshan'&&Math.hypot(al.x-e.x,al.y-e.y)<216){al.haste=2.45;if(++n>3)break}}
    }else if(kind==='lava_bomber'){
      if(dist<108){if(r.hazards.length<16)r.hazards.push({x:e.x,y:e.y,left:.92,damage:e.dmg,r:103});e.hp=0;spawnPixelVfx(r,'dust',e.x,e.y,90,.32)}else move(.2,.91);
    }else if(kind==='ranged'||kind==='catapult'||kind==='rooter'){
      if(!channel(r,e,dist,dt))move(Math.sin(e.phase*.2)*.59,dist>315?1:dist<180?-.69:.08);
    }else return false;
    return true;
  }
  function death(r,e){
    const flesh=['melee','charger','kobold','warlord','herald','roshan'].includes(e.kind);
    const kind=flesh?'blood':['venom_spider','slime','rooter','splitter'].includes(e.kind)?'toxic':['blinker','wisp','brood','void_stalker'].includes(e.kind)?'ichor':e.kind==='lava_bomber'?'blaze':'rocks';
    if(flesh)r.decals.push({x:e.x,y:e.y+6,r:e.r*3.2,rot:Math.random()*6.28,born:r.elapsedTime});
    if(e.kind==='splitter')for(const d of [-1,1])if(r.enemies.length+r.spawns.length<84)queueSpawn(r,'slime',e.x+d*36,e.y+12);
    if(e.kind==='mimic'||e.elite)r.drops.push({type:'crate',x:e.x+15,y:e.y,magnet:false});
    spawnPixelVfx(r,kind,e.x,e.y-12,e.r*5.15,.43);
    if(e.kind==='roshan'||e.elite){spawnPixelVfx(r,'crown',e.x,e.y-36,e.r*5.1,.7);r.hitStop=.064}
    if(e.kind!=='roshan')r.corpses.push({x:e.x,y:e.y,vx:e.vx*.51,vy:e.vy*.51,r:e.r,kind:e.kind,facing:e.facing,life:.32,maxLife:.32});
    if(r.corpses.length>15)r.corpses.shift();
  }
