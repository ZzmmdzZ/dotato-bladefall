
(() => {
  'use strict';
  // Emberwild 11 / Mobile renderer
  const lights=new Map(), reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let quality=(()=>{try{return localStorage.getItem('bf_quality')||'auto'}catch{return 'auto'}})(), stress=0, lite=quality==='low';
  const qbtn=document.getElementById('quality');
  function displayQuality(){qbtn.textContent={auto:'AUTO',low:'LOW',high:'HIGH'}[quality];}
  displayQuality();qbtn.onclick=()=>{quality=({auto:'low',low:'high',high:'auto'})[quality];try{localStorage.setItem('bf_quality',quality)}catch{};lite=quality==='low';stress=0;displayQuality();resize();showToast('کیفیت گرافیک: '+({auto:'خودکار',low:'اقتصادی',high:'بالا'})[quality])};
  function halo(c,x,y,r,col){
    let a=lights.get(col); if(!a){a=document.createElement('canvas');a.width=a.height=64;const g=a.getContext('2d'),l=g.createRadialGradient(32,32,1,32,32,32);l.addColorStop(0,col);l.addColorStop(1,col+'00');g.fillStyle=l;g.fillRect(0,0,64,64);lights.set(col,a)}c.drawImage(a,x-r,y-r,r*2,r*2)
  }
  // Emberwild: two 96px FX pages, one champion sheet, one monster sheet.
  const CHAMPS='medusa axe sniper zeus bristle'.split(' ');
  const CREEPS='slime melee kobold ranged rooter healer stunner charger catapult blinker infernal warlord splitter venom_spider shield_brute lava_bomber void_stalker wisp brood mimic herald'.split(' ');
  const SPELLS='spark crit shot venom gold hex flame slash whorl ice void blaze rocks arc thunder shock heal vine gale eye quill sand ichor blood stain toxic dust seal danger barrier crown spawn loot mend snake shard ember cleave salts bomb curse'.split(' ');
  const fxIndex=Object.fromEntries(SPELLS.map((key,n)=>[key,n]));
  const sprites11={}, artURLs=/*ASSET_URLS*/{};
  function image11(id,done){const img=new Image();img.onload=()=>{sprites11[id]=img;done?.()};img.src=artURLs[id]||('./'+id+'.webp')}
  for(const id of ['champions','fiends','arc','nova','lords','prizes','divine'])image11(id,()=>{if(id==='champions'&&screen==='MENU')renderMenu()});
  let mapId=-1, mapLoad=0;
  function mapFor(index){
    if(index===mapId)return; mapId=index;
    const m=new Image(),generation=++mapLoad;
    m.onload=()=>{if(mapLoad===generation)pixelMapCanvas=m};m.src=artURLs['grove'+index]||`./grove${index}.webp`;
  }
  function stamp(key,x,y,w,frame,rot=0,opacity=1,h=w,g=ctx){
    const i=fxIndex[key],img=i<17?sprites11.arc:i<35?sprites11.nova:sprites11.divine;
    if(!img||opacity<=0||i===undefined)return;
    const alpha=g.globalAlpha;g.globalAlpha*=Math.min(1,opacity);
    const sx=96*(Math.floor(frame)%10),sy=96*(i<17?i:i<35?i-17:i-35);
    if(rot){g.save();g.translate(x,y);g.rotate(rot);g.drawImage(img,sx,sy,96,96,-w*.5,-h*.5,w,h);g.restore()}
    else g.drawImage(img,sx,sy,96,96,Math.round(x-w*.5),Math.round(y-h*.5),w,h);
    g.globalAlpha=alpha;
  }
  function champion(g,hero,skin,x,y,w,f,flash=0){
    const img=sprites11.champions;if(!img)return;
    const row=CHAMPS.indexOf(hero.id)*4+(!skin?.price?0:skin.price<800?1:skin.price<1500?2:3);
    g.drawImage(img,64*f,64*row,64,64,Math.round(x-w/2),Math.round(y-w/2),w,w);
    if(flash){g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=.72;g.drawImage(img,64*f,64*row,64,64,x-w/2,y-w/2,w,w);g.restore()}
  }
  function pose(canvas,hero,skin,t=0){
    const g=canvas.getContext('2d'),w=canvas.width,x=w/2,y=canvas.height/2;
    g.imageSmoothingEnabled=false;g.clearRect(0,0,w,canvas.height);
    if(skin?.aura){halo(g,x,y,w*.55,skin.aura);stamp(skin.price>=1800?'crown':'barrier',x,y,w,t*9,0,.86,w,g)}
    champion(g,hero,skin,x,y,w,Math.floor(t*4)%4);
  }
  let nextPose=0;
  function podium(now){
    if(reduce||now<nextPose)return;nextPose=now+165;
    for(const c of document.querySelectorAll('#squadSlots canvas'))if(c._avatar)pose(c,...c._avatar,now*.001);
  }
  function lordId(r){return r.stageNum===100?0:Math.floor(((r.stageNum||r.wave)-1)/5)%4}
  const overlords=['روشان','دژبان یخ','ساحر طوفان','نگهبان خزان'];
  function showBody(r,e,rad,t){
    const size=rad*(e.elite?3.3:3.05), boss=e.kind==='roshan', wind=e.slamTimer>0||e.chargePrep>0||e.wind>0, charge=e.chargeDash>0;
    const i=CREEPS.indexOf(e.kind),img=boss?sprites11.lords:sprites11.fiends;
    if(!img)return;
    const motion=e.stun>0?0:Math.sin(e.phase||0),atk=e.atkAnim||0;
    const f=wind?(Math.floor(t*10)%2?6:7):charge?8:atk>0?6+Math.min(3,Math.floor((.24-atk)*17)):e.stun>0?0:Math.floor(e.phase*1.35)%6;
    const hit=e.flash>0,phase=e.bossPhase===2;
    const sy=boss?80*(2*lordId(r)+(phase?1:0)):0;
    if(e.elite||boss){stamp(phase?'danger':'crown',0,rad*.56,size*1.18,t*9,0,.95,size*.46);if(!lite)halo(ctx,0,-16,size*.6,phase?'#ff3228':'#fc962a')}
    if(e.haste>0&&!lite)stamp('whorl',0,-8,rad*3,t*12,0,.65,rad*1.3);
    if(e.kind==='healer'){
      stamp('heal',0,-12,rad*3.8,t*11,0,.64);
      if(e.links&&e.healTimer>e.healCd-.65)for(const a of e.links){
        if(a.hp<=0)continue;const u=a.x-e.x,v=a.y-e.y-4;
        stamp('mend',u/2,v/2-18,Math.hypot(u,v),t*12,Math.atan2(v,u),.78,52);stamp('heal',u,v-18,95,t*15);
      }
    }
    ctx.save();
    const jump=e.kind==='slime'||e.kind==='kobold'?Math.abs(motion)*6:Math.abs(motion)*2.7;
    ctx.translate((Math.sin(atk*13)*7-(hit?3:0))*e.facing,rad*.95-jump);
    ctx.scale(e.facing*(1+motion*.029+(wind?.09:0)),1-motion*.032-(wind?.11:0));
    if(boss){ctx.rotate(.045*motion+atk*.48);ctx.drawImage(img,80*f,sy,80,80,-size*.57,-size*1.02,size*1.14,size*1.14)}
    else ctx.drawImage(img,40*f,Math.max(0,i)*40,40,40,-size/2,-size,size,size);
    if(hit||e.reincarnating>0||e.petrified>0){
      ctx.globalAlpha=hit?.83:.47;ctx.globalCompositeOperation='lighter';
      if(boss)ctx.drawImage(img,80*f,sy,80,80,-size*.57,-size*1.02,size*1.14,size*1.14);
      else ctx.drawImage(img,40*f,Math.max(0,i)*40,40,40,-size/2,-size,size,size);
    }
    ctx.restore();
    if(e.kind==='shield_brute'&&e.hp>e.maxHp*.62)stamp('barrier',0,-12,rad*2.52,t*11,0,.64);
    if(e.elite)stamp('loot',0,-rad*2.35,40,2);
    if(e.petrified>0&&e.stun>0)stamp('ice',0,-20,size,4,0,.81);
    if(e.kind==='healer')stamp('loot',16*e.facing,-rad*1.3,40,1,0,.72);
    if(e.reincarnating>0)stamp('crown',0,-size*.42,size*1.2,t*10);
  }
  function dangerFX(e,t){
    if(e.slamTimer>0){
      const boss=e.kind==='roshan',rr=boss?210:110,u=1-e.slamTimer/(boss?1:.7);
      stamp('danger',e.x,e.y,rr*2.28,t*14,0,.9);
      stamp('seal',e.x,e.y,rr*2.28*Math.max(.04,u),t*12,0,.75);
    }
    if(e.wind>0||e.chargePrep>0){
      const a=e.chargePrep>0?e.chargeAng:e.aim,root=e.kind==='rooter',n=e.kind==='roshan'?9:5;
      if(e.kind==='roshan'){const n=(e.bossPhase===2?7:3)+2*(run.map%2);for(let i=0;i<n;i++){let z=a+(i-(n-1)/2)*(run.map%3===0?.35:.56);stamp('flame',e.x+Math.cos(z)*131,e.y+Math.sin(z)*131,132,t*12,z,.9)}}else if(e.kind==='catapult')stamp('danger',e.lockX,e.lockY,178,t*15);
      else for(let i=1;i<=n;i++){let p=i*44;stamp(root?'hex':'flame',e.x+Math.cos(a)*p,e.y+Math.sin(a)*p,46,t*14,a,.79)}
      stamp(root?'vine':'blaze',e.x,e.y-32,84,2+Math.floor(t*12)%3);
    }
  }
  const castAlias={vfx_impact:'spark',vfx_slash:'slash',vfx_explosion:'blaze',vfx_retro_vortex:'gale',vfx_retro_ice:'ice',vfx_retro_void:'void',vfx_retro_shatter:'rocks',vfx_thunder_splash:'shock',vfx_thunder_strike:'thunder',vfx_holy_pillar:'crown',vfx_burst:'whorl',vfx_retro_heal:'heal'};
  function drawCombat(r,t,cx,cy,w,h){
    const visible=(x,y,d)=>x+d>=cx&&y+d>=cy&&x-d<cx+w&&y-d<cy+h;
    const p=r.player;
    for(const sh of r.shrapnels){
      for(let j=0;j<(lite?2:4);j++){
        const phase=(4.5-sh.life)*1.75+j*.26,cycle=Math.floor(phase),rot=j*2.4+cycle*1.22;
        const u=sh.x+Math.cos(rot)*sh.r*.67,v=sh.y+Math.sin(rot)*sh.r*.64;
        stamp('bomb',u,v-46,92,(phase-cycle)*10,0,.96,135);
      }
    }
    for(const z of r.projectiles){
      if(!visible(z.x,z.y,74))continue;
      const kind=z.spriteKey==='bullet_frost'?'shard':z.spriteKey==='bullet_fire'?'flame':z.spriteKey==='bullet_green'||r.hero.id==='medusa'?'venom':z.spriteKey==='bullet_purple'?'hex':'gold';
      const a=Math.atan2(z.vy,z.vx),size=clamp(z.r*6.9,62,124);
      stamp(kind,z.x,z.y-10,size,t*20,a);
    }
    for(const a of r.lightnings){const u=a.x2-a.x1,v=a.y2-a.y1;stamp(a.color==='#34d399'?'snake':a.color==='#ef4444'?'ember':'arc',a.x1+u/2,a.y1+v/2-16,Math.hypot(u,v),t*26,Math.atan2(v,u),a.life*8,104)}
    for(const sl of r.slashes){
      if(!visible(sl.x,sl.y,sl.r))continue;
      const age=1-sl.life/(sl.maxLife||.2);
      const kind=!sl.full?(sl.r<=20?'shot':'slash'):sl.color==='#4ade80'?'heal':sl.color==='#fbbf24'?'quill':'whorl';
      stamp(kind,sl.x,sl.y-10,kind==='shot'?88:sl.r*2.24,age*9.98,sl.ang||0,Math.min(1,(1-age)*3));
    }
    for(const z of r.spriteVfx){
      if(!visible(z.x,z.y,z.radius*.65))continue;
      const k=castAlias[z.key]||z.key||(z.kind==='sprite_dust'?'dust':'blaze');
      const a=1-z.life/z.maxLife;
      stamp(k,z.x,z.y,z.radius,9.99*a,z.rot||0,Math.min(1,(1-a)*3.7));
    }
    for (const pt of r.particles) {
      if(!visible(pt.x,pt.y,8))continue;
      const a=pt.life/pt.maxLife;ctx.globalAlpha=a;
      const z=Math.max(4,pt.r*(a+1)*1.8);stamp(pt.vx>0?'loot':'spark',pt.x,pt.y,z,1,0,.89);
    }
    ctx.globalAlpha=1;
    // Enemy projectiles always on top, even during screen-wide casts.
    for(const z of r.enemyProjs){if(visible(z.x,z.y,56))stamp(z.effect==='root'?'curse':'flame',z.x,z.y-8,z.r*7.4,t*17,Math.atan2(z.vy,z.vx))}
    if(p.buffs.warpath>0)stamp('cleave',p.x,p.y,139,t*13,0,.58,80);
    if(p.buffs.manashield>0||p.buffs.bkb>0)stamp(p.buffs.bkb?'crown':'barrier',p.x,p.y-23,105,t*13,0,.84);
    if(p.ccGrace>0||p.stunned>0||p.rooted>0){
      const active=p.stunned>0||p.rooted>0,life=p.stunned||p.rooted||p.ccGrace;
      stamp(active?(p.rooted?'vine':'shock'):'barrier',p.x,p.y+9,94,t*15,0,.97,45);
      ctx.save();ctx.translate(p.x,p.y-84);ctx.textAlign='center';ctx.font='900 16px Vazirmatn';ctx.strokeStyle='#101127';ctx.lineWidth=5;
      const s=(active?(p.stunned?'STUN ':'ROOT '):'◆ ')+life.toFixed(1);ctx.strokeText(s,0,0);ctx.fillStyle=active?'#ffc954':'#81fff0';ctx.fillText(s,0,0);ctx.restore();
    }
  }
  const awards={gold:0,xp:1,mana:2,tango:3,crate:4,dd:6,haste:7,regen:8,arcane:9};
  function treasure(id,x,y,width,t){
    if(!sprites11.prizes)return;
    ctx.drawImage(sprites11.prizes,((Math.floor(t*10)+Math.floor(Math.abs(x)))%8)*32,id*32,32,32,Math.round(x-width/2),Math.round(y-width/2),width,width);
  }
  function compactDrops(r){
    if(r.drops.length<58||r.drops.length<78&&r.elapsedTime<(r.packDue||0))return; r.packDue=r.elapsedTime+.45;
    let n=0;const buckets=new Map();
    for(const d of r.drops){
      const id=awards[d.type]*10000+(d.x/94|0)*40+(d.y/94|0),mate=buckets.get(id);
      if(!mate||d.type==='crate'){r.drops[n++]=d;buckets.set(id,d)}else if(d.type==='xp'||d.type==='gold'||d.type==='mana'||d.type==='tango')mate.val+=d.val;
    }
    r.drops.length=n;
    for(let i=0;i<r.drops.length&&r.drops.length>76;){const d=r.drops[i];if(d.type==='crate'){i++;continue}
      if(d.type==='xp')gainXP(r,d.val||3);else if(d.type==='gold')r.looseGold=(r.looseGold||0)+(d.val||1);r.drops.splice(i,1);
    }
  }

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

  function lootGlow(d,t){const col=({gold:'#ffb21d',mana:'#339aff',xp:'#39ffae',crate:'#ffc24f',tango:'#84ff57'})[d.type]||'#ffffff';const r=d.type==='crate'?39:22;
    if(!lite||d.type==='crate')halo(ctx,0,0,r+Math.sin(t*6)*3,col);
    if(d.pullX!=null)stamp(d.type==='xp'?'venom':'gold',0,0,62,t*17,Math.atan2(d.y-d.pullY,d.x-d.pullX),.79,38);
    if(!lite&&Math.sin(t*4+d.x)>.55){ctx.fillStyle='#fff';ctx.fillRect(8,-15,2,10);ctx.fillRect(4,-11,10,2)}
  }

  function route(stages,el){
    const steps=[[83,15],[63,22],[42,15],[21,21],[12,49],[34,50],[55,43],[81,50],[66,80],[37,80]];
    const coords=steps.map(([x,y],i)=>[x,y+Math.round(Math.sin(i+stages[0].chapter)*2)]);
    const focus=stages.find(x=>x.num===selectedCampaignStage)||stages[0];
    const path=coords.map(c=>c.join(',')).join(' ');
    const last=clamp(metaState.unlockedStage-stages[0].num,0,9);
    el.innerHTML=`<div class="trail"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${path}" fill="none" stroke="#0d1627" stroke-width="3.15" stroke-linejoin="round"/><polyline points="${path}" fill="none" stroke="#969fb3" stroke-width="1.28" stroke-dasharray="2 1.3"/><polyline points="${coords.slice(0,last+1).map(c=>c.join(',')).join(' ')}" fill="none" stroke="#ffe180" stroke-width="1.42" stroke-linejoin="round"/></svg>${stages.map((s,i)=>`<button aria-label="مرحله ${s.num}" style="left:${coords[i][0]}%;top:${coords[i][1]}%" class="way ${s.isBoss?'boss':''} ${s.num>metaState.unlockedStage?'sealed':''}" data-n="${i}">${s.isBoss?'<canvas width="80" height="80"></canvas>':''}<b>${s.num}</b><small>${s.num>metaState.unlockedStage?'<i class="sealLock"></i>':'★'.repeat(metaState.stars[s.num]||0)}</small></button>`).join('')}</div><div class="brief"></div>`;
    el.querySelector('.trail').style.setProperty('--place','url('+(artURLs['grove'+(stages[0].chapter-1)]||('./grove'+(stages[0].chapter-1)+'.webp'))+')');
    const nodes=el.querySelectorAll('.way'),info=el.querySelector('.brief');
    function preview(s){
      nodes.forEach((x,i)=>x.classList.toggle('target',stages[i]===s));
      const k=s.chapter-1,a=(s.num-1+k*7)%10,id=lordId({stageNum:s.num}),locked=s.num>metaState.unlockedStage;
      info.innerHTML=`<div class="stageLore"><b>${s.isBoss?'باس • '+overlords[id]:s.title}</b><div class="modeHint">${s.waves} موج · ${patternNames[a]} <strong>+${s.reward} سکه</strong></div><canvas width="250" height="44" aria-label="دشمنان این مرحله"></canvas></div><button class="b-btn gold" ${locked?'disabled':''}>${locked?'قفل':'انتخاب'}</button>`;
      const g=info.querySelector('canvas').getContext('2d');g.imageSmoothingEnabled=false;
      const deck=Array.from(new Set([...formations[a],...s.pool]));
      if(sprites11.fiends)deck.slice(0,s.isBoss?4:5).forEach((n,i)=>g.drawImage(sprites11.fiends,0,40*CREEPS.indexOf(n),40,40,207-i*50,3,40,40));
      if(sprites11.lords&&s.isBoss)g.drawImage(sprites11.lords,0,id*160,80,80,1,0,44,44);
      info.querySelector('button').onclick=()=>{if(locked)return;selectedCampaignStage=s.num;gameMode='campaign';updateLobbyModeUI();closeAllLobbyPanels();SFX.buy()};
    }
    nodes.forEach((btn,i)=>{
      btn.onclick=()=>preview(stages[i]);
      if(stages[i].isBoss&&sprites11.lords){
        const g=btn.querySelector('canvas').getContext('2d');
        g.drawImage(sprites11.lords,0,lordId({stageNum:stages[i].num})*160,80,80,0,0,80,80);
      }
    });
    preview(focus);document.querySelector('#v91ChapterTabs .active')?.scrollIntoView({block:'nearest',inline:'center'});
  }

  /* ================= EMBEDDED RAVEN FANTASY ICONS ATLAS ================= */
  const ATLAS_URL = "data:image/png;base64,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";
  const ATLAS_TILE = 48;
  const ATLAS_COLS = 10;
  const ATLAS_ROWS = 7;
  const ICON_MAP = {"katana": [0, 0], "battleaxe": [1, 0], "broadsword": [2, 0], "dagger": [3, 0], "hammer": [4, 0], "spear": [5, 0], "bow": [6, 0], "crossbow": [7, 0], "dagon": [8, 0], "firestaff": [9, 0], "frostwand": [0, 1], "bomb": [1, 1], "skill_bladefury": [2, 1], "skill_ward": [3, 1], "skill_omni": [4, 1], "skill_blink": [5, 1], "skill_call": [6, 1], "skill_helix": [7, 1], "skill_cull": [8, 1], "skill_shrapnel": [9, 1], "skill_aim": [0, 2], "skill_snipe": [1, 2], "skill_arc": [2, 2], "skill_jump": [3, 2], "skill_wrath": [4, 2], "skill_stifle": [5, 2], "skill_pstrike": [6, 2], "skill_coup": [7, 2], "item_branch": [8, 2], "item_treads": [9, 2], "item_phase": [0, 3], "item_ring": [1, 3], "item_mask": [2, 3], "item_blades": [3, 3], "item_mithril": [4, 3], "item_crystalys": [5, 3], "item_daedalus": [6, 3], "item_heart": [7, 3], "item_vanguard": [8, 3], "item_cuirass": [9, 3], "item_butterfly": [0, 4], "item_bkb": [1, 4], "item_bfury": [2, 4], "item_mjollnir": [3, 4], "item_skadi": [4, 4], "item_satanic": [5, 4], "item_midas": [6, 4], "item_aghs": [7, 4], "item_rapier": [8, 4], "item_tango": [9, 4], "item_cloak": [0, 5], "item_ward": [1, 5], "stat_regen": [2, 5], "stat_lifesteal": [3, 5], "stat_dmg": [4, 5], "stat_melee": [5, 5], "stat_ranged": [6, 5], "stat_elem": [7, 5], "stat_as": [8, 5], "stat_crit": [9, 5], "stat_range": [0, 6], "stat_armor": [1, 6], "stat_dodge": [2, 6], "stat_speed": [3, 6], "stat_luck": [4, 6], "stat_harvest": [5, 6], "stat_str": [6, 6], "stat_int": [7, 6], "ui_crate": [8, 6], "ui_trophy": [9, 6]};

  const atlasImg = new Image();
  let atlasReady = false;
  atlasImg.onload = () => { atlasReady = true; };
  atlasImg.src = ATLAS_URL;
  document.documentElement.style.setProperty('--equipment',`url("${ATLAS_URL}")`);

  const DOTA_ITEM_ICON_MAP = {
    dota_blademail: [0, 0], dota_kaya: [1, 0], dota_aether: [2, 0], dota_octarine: [3, 0],
    dota_refresher: [0, 1], dota_aghs: [1, 1], dota_heart:  [2, 1], dota_crimson:  [3, 1],
    dota_lance:     [0, 2], dota_deso: [1, 2], dota_abyssal:[2, 2], dota_satanic:  [3, 2],
    dota_veil:      [0, 3], dota_bloodstone:[1, 3], dota_mjollnir:[2, 3], dota_shiva:[3, 3]
  };
  const DOTA_ITEM_ICON_MAP_2 = {
    dota2_bkb:      [0, 0], dota2_skadi:  [1, 0], dota2_butterfly:[2, 0], dota2_daedalus:[3, 0],
    dota2_bfury:    [0, 1], dota2_manta:  [1, 1], dota2_ac:       [2, 1], dota2_radiance:[3, 1],
    dota2_dagon:    [0, 2], dota2_hex:    [1, 2], dota2_eblade:   [2, 2], dota2_pike:    [3, 2],
    dota2_rapier:   [0, 3], dota2_mkb:    [1, 3], dota2_linken:   [2, 3], dota2_aeon:    [3, 3]
  };

  /* ================= OFFICIAL VALVE DOTA 2 80-ICON ATLAS + HD PICKUP SPRITES (v8.6) ================= */
  const DOTA2_REAL_ATLAS = "data:image/webp;base64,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";
document.documentElement.style.setProperty('--icons',`url(${DOTA2_REAL_ATLAS})`);
  const DOTA2_REAL_COLS = 10;
  const DOTA2_REAL_ROWS = 8;
  const DOTA2_REAL_MAP = {"branches": [0, 0], "tango": [1, 0], "ward_observer": [2, 0], "boots": [3, 0], "gloves": [4, 0], "belt_of_strength": [5, 0], "boots_of_elves": [6, 0], "robe": [7, 0], "blades_of_attack": [8, 0], "chainmail": [9, 0], "helm_of_iron_will": [0, 1], "blight_stone": [1, 1], "lifesteal": [2, 1], "ring_of_health": [3, 1], "void_stone": [4, 1], "broadsword": [5, 1], "claymore": [6, 1], "mithril_hammer": [7, 1], "javelin": [8, 1], "ogre_axe": [9, 1], "blade_of_alacrity": [0, 2], "staff_of_wizardry": [1, 2], "diadem": [2, 2], "vitality_booster": [3, 2], "energy_booster": [4, 2], "point_booster": [5, 2], "talisman_of_evasion": [6, 2], "platemail": [7, 2], "hyperstone": [8, 2], "ultimate_orb": [9, 2], "demon_edge": [0, 3], "mystic_staff": [1, 3], "reaver": [2, 3], "eagle": [3, 3], "relic": [4, 3], "ghost": [5, 3], "tiara_of_selemene": [6, 3], "power_treads": [7, 3], "phase_boots": [8, 3], "hand_of_midas": [9, 3], "vanguard": [0, 4], "blade_mail": [1, 4], "pers": [2, 4], "soul_booster": [3, 4], "lesser_crit": [4, 4], "maelstrom": [5, 4], "kaya": [6, 4], "yasha": [7, 4], "dragon_lance": [8, 4], "aether_lens": [9, 4], "veil_of_discord": [0, 5], "force_staff": [1, 5], "basher": [2, 5], "octarine_core": [3, 5], "skadi": [4, 5], "desolator": [5, 5], "greater_crit": [6, 5], "butterfly": [7, 5], "satanic": [8, 5], "heart": [9, 5], "black_king_bar": [0, 6], "assault": [1, 6], "shivas_guard": [2, 6], "bloodstone": [3, 6], "refresher": [4, 6], "ultimate_scepter": [5, 6], "bfury": [6, 6], "mjollnir": [7, 6], "manta": [8, 6], "hurricane_pike": [9, 6], "monkey_king_bar": [0, 7], "rapier": [1, 7], "radiance": [2, 7], "dagon_5": [3, 7], "sheepstick": [4, 7], "ethereal_blade": [5, 7], "sphere": [6, 7], "aeon_disk": [7, 7], "abyssal_blade": [8, 7], "crimson_guard": [9, 7]};

  function iconHTML(key, size = 32) {
    if (key && key.startsWith('d2_')) {
      const slug = key.slice(3);
      const dp = DOTA2_REAL_MAP[slug];
      if (dp) {
        const w = Math.round(size * 1.18);
        const h = Math.round(w * 64 / 88);
        const bgW = w * DOTA2_REAL_COLS;
        const bgH = h * DOTA2_REAL_ROWS;
        return `<span class="d2-icon" style="width:${w}px;height:${h}px;background-image:var(--icons);background-size:1000% 800%;background-position:${dp[0]*100/9}% ${dp[1]*100/7}%"></span>`;
      }
    }

    const pos = ICON_MAP[key] || [0, 0];
    const scale = size / ATLAS_TILE;
    const bgW = ATLAS_COLS * ATLAS_TILE * scale;
    const bgH = ATLAS_ROWS * ATLAS_TILE * scale;
    const bx = -pos[0] * size;
    const by = -pos[1] * size;
    return `<span class="r-icon" style="width:${size}px;height:${size}px;background-image:var(--equipment);background-size:${bgW}px ${bgH}px;background-position:${bx}px ${by}px;"></span>`;
  }

  function drawAtlasIcon(ctx, key, x, y, size, flipX = false, rot = 0) {
    if (!atlasReady) return;
    const pos = ICON_MAP[key] || [0, 0];
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (flipX) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(atlasImg, pos[0] * ATLAS_TILE, pos[1] * ATLAS_TILE, ATLAS_TILE, ATLAS_TILE, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  /* ================= WEB AUDIO SYNTHESIZER ================= */
  let audioCtx = null;
  let muted = false;
  function initAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  let _activeVoices = 0;
  let _lastToneMs = 0;
  function playTone(freq, endFreq, dur, type = 'triangle', vol = 0.09) {
    if (muted || !audioCtx || audioCtx.state !== 'running') return;
    const tMs = performance.now();
    // Rate-limit & cap simultaneous voices so intense waves never exhaust mobile WebAudio and freeze the tab
    if (_activeVoices >= 10 || (tMs - _lastToneMs < 28 && _activeVoices >= 4)) return;
    _lastToneMs = tMs;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      gain.gain.setValueAtTime(Math.max(0.001, vol), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      _activeVoices++;
      osc.onended = () => {
        _activeVoices = Math.max(0, _activeVoices - 1);
        try { osc.disconnect(); gain.disconnect(); } catch (_) {}
      };
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch (_) {}
  }

  const SFX = {
    slash: () => playTone(320, 110, 0.08, 'sawtooth', 0.06),
    shoot: () => playTone(520, 180, 0.07, 'square', 0.05),
    zap: () => playTone(880, 260, 0.11, 'sawtooth', 0.06),
    crit: () => { playTone(640, 960, 0.06, 'triangle', 0.1); playTone(220, 90, 0.11, 'sawtooth', 0.08); },
    hit: () => playTone(150, 70, 0.06, 'square', 0.05),
    playerHurt: () => playTone(180, 55, 0.18, 'sawtooth', 0.14),
    coin: (streak = 0) => playTone(580 + Math.min(streak, 12) * 35, 880 + Math.min(streak, 12) * 35, 0.06, 'sine', 0.06),
    blink: () => playTone(920, 320, 0.14, 'sine', 0.09),
    skill: () => { playTone(300, 720, 0.15, 'triangle', 0.09); },
    ult: () => { playTone(180, 880, 0.28, 'sawtooth', 0.12); },
    buy: () => { playTone(440, 660, 0.09, 'triangle', 0.08); },
    merge: () => { playTone(440, 880, 0.12, 'triangle', 0.1); setTimeout(() => playTone(660, 1180, 0.16, 'sine', 0.1), 80); },
    waveEnd: () => { [440, 554, 659, 880].forEach((f, i) => setTimeout(() => playTone(f, f * 1.02, 0.15, 'triangle', 0.09), i * 75)); },
    roshan: () => { playTone(110, 45, 0.45, 'sawtooth', 0.16); }
  };

  /* ================= DATA: HEROES, WEAPONS, ITEMS, SETS ================= */
  const TIER_COLORS = { 1: '#d1d5db', 2: '#38bdf8', 3: '#c084fc', 4: '#fb7185', 5: '#f97316' };
  const TIER_NAMES = { 1: 'Tier I', 2: 'Tier II', 3: 'Tier III', 4: 'Tier IV', 5: 'Tier V (Mythic)' };
  const TIER_MULT = { 1: 1, 2: 1.55, 3: 2.35, 4: 3.45, 5: 4.85 };

  const TIER_PRICE_MULT={1:1,2:1.75,3:2.9,4:4.8,5:7.6};
  const WEAPON_SETS = {
    Blade:   { fa: 'تیغه',   b2: { meleeDmg: 3 },        b4: { meleeDmg: 6, crit: 6 },      b6: { meleeDmg: 12, crit: 12, attackSpeed: 15 } },
    Heavy:   { fa: 'سنگین',  b2: { maxHp: 10 },          b4: { maxHp: 22, armor: 2 },       b6: { maxHp: 40, armor: 5, dmgPct: 15 } },
    Precise: { fa: 'دقیق',   b2: { crit: 5 },            b4: { crit: 12, attackSpeed: 8 },  b6: { crit: 22, attackSpeed: 18 } },
    Ranged:  { fa: 'دوربرد', b2: { range: 25 },          b4: { range: 55, rangedDmg: 4 },   b6: { range: 95, rangedDmg: 10 } },
    Arcane:  { fa: 'جادویی', b2: { elemDmg: 3 },         b4: { elemDmg: 7, luck: 12 },      b6: { elemDmg: 15, luck: 25 } },
    Support: { fa: 'حمایتی', b2: { harvesting: 6 },      b4: { harvesting: 14, hpRegen: 2 },b6: { harvesting: 28, hpRegen: 5 } }
  };

  const WEAPONS = [
    { id: 'katana',     name: 'کاتانای جاگرنات',    icon: 'katana',     type: 'melee',  swing: 'sweep',  tags: ['Blade', 'Precise'], dmg: 13, scale: 'melee',  scaleMul: 0.9,  cd: 0.72, range: 195, crit: 12, critMul: 2.0, kb: 10, price: 16 },
    { id: 'battleaxe',  name: 'تبر جنگی اَکس',      icon: 'battleaxe',  type: 'melee',  swing: 'sweep',  tags: ['Blade', 'Heavy'],   dmg: 18, scale: 'melee',  scaleMul: 1.15, cd: 1.05, range: 205, crit: 8,  critMul: 2.0, kb: 18, price: 18 },
    { id: 'broadsword', name: 'شمشیر مقدس',         icon: 'broadsword', type: 'melee',  swing: 'thrust', tags: ['Blade'],            dmg: 14, scale: 'melee',  scaleMul: 1.0,  cd: 0.80, range: 195, crit: 10, critMul: 2.0, kb: 12, price: 15 },
    { id: 'dagger',     name: 'خنجر فانتوم',        icon: 'dagger',     type: 'melee',  swing: 'thrust', tags: ['Blade', 'Precise'], dmg: 9,  scale: 'melee',  scaleMul: 0.65, cd: 0.48, range: 170, crit: 20, critMul: 2.3, kb: 6,  price: 15 },
    { id: 'hammer',     name: 'اسکال بَشر',         icon: 'hammer',     type: 'melee',  swing: 'sweep',  tags: ['Heavy'],            dmg: 22, scale: 'melee',  scaleMul: 1.25, cd: 1.22, range: 185, crit: 6,  critMul: 2.2, kb: 30, stun: 0.35, price: 20 },
    { id: 'spear',      name: 'نیزه اژدها',         icon: 'spear',      type: 'melee',  swing: 'thrust', tags: ['Precise', 'Support'],dmg: 15,scale: 'melee',  scaleMul: 0.95, cd: 0.88, range: 245, crit: 12, critMul: 2.0, kb: 14, price: 18 },
    { id: 'bow',        name: 'کمان باد دُرو',      icon: 'bow',        type: 'ranged', proj: 'arrow',    tags: ['Ranged', 'Precise'],dmg: 11, scale: 'ranged', scaleMul: 0.9,  cd: 0.65, range: 360, crit: 14, critMul: 2.1, kb: 8,  pierce: 1, speed: 680, price: 17 },
    { id: 'crossbow',   name: 'تفنگ اسنایپر',       icon: 'crossbow',   type: 'ranged', proj: 'bullet',   tags: ['Ranged'],           dmg: 20, scale: 'ranged', scaleMul: 1.2,  cd: 1.12, range: 440, crit: 18, critMul: 2.4, kb: 16, pierce: 2, speed: 820, price: 21 },
    { id: 'dagon',      name: 'عصای داگون',         icon: 'dagon',      type: 'ranged', proj: 'zap',      tags: ['Arcane'],           dmg: 16, scale: 'elem',   scaleMul: 1.1,  cd: 0.92, range: 340, crit: 10, critMul: 2.0, kb: 5,  bounce: 1, price: 20 },
    { id: 'firestaff',  name: 'چوب آتشین لینا',     icon: 'firestaff',  type: 'ranged', proj: 'fire',     tags: ['Arcane'],           dmg: 15, scale: 'elem',   scaleMul: 1.05, cd: 0.98, range: 350, crit: 8,  critMul: 2.0, kb: 12, aoe: 62, speed: 520, price: 19 },
    { id: 'frostwand',  name: 'عصای یخی کریستال',   icon: 'frostwand',  type: 'ranged', proj: 'frost',    tags: ['Arcane', 'Support'],dmg: 10, scale: 'elem',   scaleMul: 0.85, cd: 0.72, range: 340, crit: 8,  critMul: 1.9, kb: 6,  slow: 0.45, speed: 560, price: 16 },
    { id: 'bomb',       name: 'بمب‌انداز تِکیز',    icon: 'bomb',       type: 'ranged', proj: 'bomb',     tags: ['Heavy', 'Arcane'],  dmg: 24, scale: 'elem',   scaleMul: 1.25, cd: 1.38, range: 320, crit: 8,  critMul: 2.0, kb: 24, aoe: 90, speed: 400, price: 22 }
  ];

  const MAX_ITEM_SLOTS = 6;
  const ITEMS = [
    // ================= REAL DOTA 2 BASIC COMPONENTS (37 ITEMS) =================
    { id: 'branches',           name: 'Iron Branch',         icon: 'd2_branches',           cat: 'basic', tier: 1, price: 8,  desc: '+1 STR/AGI/INT، +4 Max HP', mods: { str: 1, agi: 1, intel: 1, maxHp: 4 } },
    { id: 'tango',              name: 'Tango',               icon: 'd2_tango',              cat: 'basic', tier: 1, price: 10, desc: '+3 HP Regen، +8 Max HP', mods: { hpRegen: 3, maxHp: 8 } },
    { id: 'ward_observer',      name: 'Observer Ward',       icon: 'd2_ward_observer',      cat: 'basic', tier: 1, price: 12, desc: '+35 Range، +12 Luck، +8 Harvesting', mods: { range: 35, luck: 12, harvesting: 8 } },
    { id: 'blight_stone',       name: 'Blight Stone',        icon: 'd2_blight_stone',       cat: 'basic', tier: 1, price: 12, desc: '+4 Melee/Ranged Dmg (قطعه Desolator)', mods: { meleeDmg: 4, rangedDmg: 4 } },
    { id: 'boots',              name: 'Boots of Speed',      icon: 'd2_boots',              cat: 'basic', tier: 1, price: 14, desc: '+9% Move Speed (قطعه Power Treads و Phase Boots)', mods: { speed: 9 } },
    { id: 'gloves',             name: 'Gloves of Haste',     icon: 'd2_gloves',             cat: 'basic', tier: 1, price: 14, desc: '+12% Attack Speed (قطعه Power Treads، Midas، MKB)', mods: { attackSpeed: 12 } },
    { id: 'belt_of_strength',   name: 'Belt of Strength',    icon: 'd2_belt_of_strength',   cat: 'basic', tier: 1, price: 14, desc: '+5 STR، +10 Max HP (قطعه Power Treads و Basher)', mods: { str: 5, maxHp: 10 } },
    { id: 'boots_of_elves',     name: 'Band of Elvenskin',   icon: 'd2_boots_of_elves',     cat: 'basic', tier: 1, price: 14, desc: '+5 AGI، +6% Attack Speed (قطعه Yasha و Dragon Lance)', mods: { agi: 5, attackSpeed: 6 } },
    { id: 'robe',               name: 'Robe of the Magi',    icon: 'd2_robe',               cat: 'basic', tier: 1, price: 14, desc: '+5 INT، +6 Elemental Dmg (قطعه Kaya)', mods: { intel: 5, elemDmg: 6 } },
    { id: 'blades_of_attack',   name: 'Blades of Attack',    icon: 'd2_blades_of_attack',   cat: 'basic', tier: 1, price: 14, desc: '+5 Melee/Ranged Dmg (قطعه Phase Boots و Crystalys)', mods: { meleeDmg: 5, rangedDmg: 5 } },
    { id: 'chainmail',          name: 'Chainmail',           icon: 'd2_chainmail',          cat: 'basic', tier: 1, price: 15, desc: '+4 Armor (قطعه Phase Boots، Blade Mail، Assault Cuirass)', mods: { armor: 4 } },
    { id: 'ring_of_health',     name: 'Ring of Health',      icon: 'd2_ring_of_health',     cat: 'basic', tier: 1, price: 18, desc: '+4 HP Regen، +10 Max HP (قطعه Vanguard، Perseverance، Force Staff)', mods: { hpRegen: 4, maxHp: 10 } },
    { id: 'void_stone',         name: 'Void Stone',          icon: 'd2_void_stone',         cat: 'basic', tier: 1, price: 18, desc: '+6 INT، +6% CDR (قطعه Perseverance و Aether Lens)', mods: { intel: 6, cdr: 6 } },
    { id: 'lifesteal',          name: 'Morbid Mask',         icon: 'd2_lifesteal',          cat: 'basic', tier: 1, price: 20, desc: '+7% Life Steal (قطعه Satanic و Dagon)', mods: { lifeSteal: 7 } },
    { id: 'helm_of_iron_will',  name: 'Helm of Iron Will',   icon: 'd2_helm_of_iron_will',  cat: 'basic', tier: 1, price: 20, desc: '+5 Armor، +3 HP Regen (قطعه Veil و Crimson Guard)', mods: { armor: 5, hpRegen: 3 } },
    { id: 'energy_booster',     name: 'Energy Booster',      icon: 'd2_energy_booster',     cat: 'basic', tier: 1, price: 20, desc: '+8 INT، +8% CDR (قطعه Soul Booster، Aether Lens، Aeon Disk)', mods: { intel: 8, cdr: 8 } },
    { id: 'vitality_booster',   name: 'Vitality Booster',    icon: 'd2_vitality_booster',   cat: 'basic', tier: 1, price: 22, desc: '+28 Max HP (قطعه Vanguard، Soul Booster، Heart، Aeon Disk)', mods: { maxHp: 28 } },
    { id: 'broadsword',         name: 'Broadsword',          icon: 'd2_broadsword',         cat: 'basic', tier: 1, price: 22, desc: '+8 Melee Dmg، +6% Damage (قطعه Blade Mail، Crystalys، Battle Fury)', mods: { meleeDmg: 8, dmgPct: 6 } },
    { id: 'ogre_axe',           name: 'Ogre Axe',            icon: 'd2_ogre_axe',           cat: 'basic', tier: 2, price: 22, desc: '+9 STR، +15 Max HP (قطعه BKB، Aghanim، Dragon Lance)', mods: { str: 9, maxHp: 15 } },
    { id: 'blade_of_alacrity',  name: 'Blade of Alacrity',   icon: 'd2_blade_of_alacrity',  cat: 'basic', tier: 2, price: 22, desc: '+9 AGI، +8% Attack Speed (قطعه Yasha و Aghanim)', mods: { agi: 9, attackSpeed: 8 } },
    { id: 'staff_of_wizardry',  name: 'Staff of Wizardry',   icon: 'd2_staff_of_wizardry',  cat: 'basic', tier: 2, price: 22, desc: '+9 INT، +8 Elemental Dmg (قطعه Kaya، Force Staff، Aghanim)', mods: { intel: 9, elemDmg: 8 } },
    { id: 'diadem',             name: 'Diadem',              icon: 'd2_diadem',             cat: 'basic', tier: 2, price: 22, desc: '+5 STR/AGI/INT (قطعه Veil، Manta Style، Dagon)', mods: { str: 5, agi: 5, intel: 5 } },
    { id: 'javelin',            name: 'Javelin',             icon: 'd2_javelin',            cat: 'basic', tier: 2, price: 22, desc: '+8% Crit، +8 Ranged/Melee Dmg (قطعه Maelstrom و MKB)', mods: { crit: 8, meleeDmg: 8, rangedDmg: 8 } },
    { id: 'point_booster',      name: 'Point Booster',       icon: 'd2_point_booster',      cat: 'basic', tier: 2, price: 24, desc: '+24 Max HP، +6 INT (قطعه Soul Booster، Skadi، Aghanim)', mods: { maxHp: 24, intel: 6 } },
    { id: 'claymore',           name: 'Claymore',            icon: 'd2_claymore',           cat: 'basic', tier: 2, price: 26, desc: '+12% Damage، +6 Melee Dmg (قطعه Butterfly، Satanic، Battle Fury)', mods: { dmgPct: 12, meleeDmg: 6 } },
    { id: 'talisman_of_evasion',name: 'Talisman of Evasion', icon: 'd2_talisman_of_evasion',cat: 'basic', tier: 2, price: 26, desc: '+14% Dodge (قطعه Butterfly و Radiance)', mods: { dodge: 14 } },
    { id: 'platemail',          name: 'Platemail',           icon: 'd2_platemail',          cat: 'basic', tier: 2, price: 28, desc: '+8 Armor (قطعه Assault Cuirass و Shiva\'s Guard)', mods: { armor: 8 } },
    { id: 'ghost',              name: 'Ghost Scepter',       icon: 'd2_ghost',              cat: 'basic', tier: 2, price: 28, desc: '+6 STR/AGI/INT، +10% Dodge (قطعه Ethereal Blade)', mods: { str: 6, agi: 6, intel: 6, dodge: 10 } },
    { id: 'mithril_hammer',     name: 'Mithril Hammer',      icon: 'd2_mithril_hammer',     cat: 'basic', tier: 2, price: 30, desc: '+14% Damage، +8 Melee/Ranged (قطعه Desolator، BKB، Maelstrom، Basher)', mods: { dmgPct: 14, meleeDmg: 8, rangedDmg: 8 } },
    { id: 'tiara_of_selemene',  name: 'Tiara of Selemene',   icon: 'd2_tiara_of_selemene',  cat: 'basic', tier: 2, price: 32, desc: '+10 INT، +10% CDR (قطعه Octarine Core، Refresher، Hex)', mods: { intel: 10, cdr: 10 } },
    { id: 'hyperstone',         name: 'Hyperstone',          icon: 'd2_hyperstone',         cat: 'basic', tier: 3, price: 36, desc: '+26% Attack Speed (قطعه Assault Cuirass و Mjollnir)', mods: { attackSpeed: 26 } },
    { id: 'demon_edge',         name: 'Demon Edge',          icon: 'd2_demon_edge',         cat: 'basic', tier: 3, price: 38, desc: '+20% Damage، +10 Melee/Ranged (قطعه Daedalus، MKB، Divine Rapier)', mods: { dmgPct: 20, meleeDmg: 10, rangedDmg: 10 } },
    { id: 'ultimate_orb',       name: 'Ultimate Orb',        icon: 'd2_ultimate_orb',       cat: 'basic', tier: 3, price: 40, desc: '+10 STR/AGI/INT (قطعه Eye of Skadi و Linken\'s Sphere)', mods: { str: 10, agi: 10, intel: 10 } },
    { id: 'mystic_staff',       name: 'Mystic Staff',        icon: 'd2_mystic_staff',       cat: 'basic', tier: 3, price: 44, desc: '+18 INT، +14 Elemental Dmg (قطعه Scythe of Vyse)', mods: { intel: 18, elemDmg: 14 } },
    { id: 'reaver',             name: 'Reaver',              icon: 'd2_reaver',             cat: 'basic', tier: 3, price: 44, desc: '+18 STR، +30 Max HP (قطعه Heart of Tarrasque و Satanic)', mods: { str: 18, maxHp: 30 } },
    { id: 'eagle',              name: 'Eaglesong',           icon: 'd2_eagle',              cat: 'basic', tier: 3, price: 44, desc: '+18 AGI، +16% Attack Speed (قطعه Butterfly)', mods: { agi: 18, attackSpeed: 16 } },
    { id: 'relic',              name: 'Sacred Relic',        icon: 'd2_relic',              cat: 'basic', tier: 3, price: 50, desc: '+30% Damage، +12 Melee/Ranged (قطعه Radiance و Divine Rapier)', mods: { dmgPct: 30, meleeDmg: 12, rangedDmg: 12 } },

    // ================= INTERMEDIATE DOTA 2 UPGRADES (16 ITEMS) =================
    { id: 'power_treads',   name: 'Power Treads',    icon: 'd2_power_treads',   cat: 'carry', tier: 2, price: 38, recipe: ['boots', 'gloves', 'belt_of_strength'], synergy: ['medusa','sniper','axe'], desc: '+12% Move Speed، +18% Attack Speed، +6 STR/AGI (چکمه کلاسیک Dota 2)', mods: { speed: 12, attackSpeed: 18, str: 6, agi: 6 } },
    { id: 'phase_boots',    name: 'Phase Boots',     icon: 'd2_phase_boots',    cat: 'tank',  tier: 2, price: 40, recipe: ['boots', 'chainmail', 'blades_of_attack'], synergy: ['axe','bristle'], desc: '+16% Move Speed، +5 Armor، +8 Melee Dmg', mods: { speed: 16, armor: 5, meleeDmg: 8 } },
    { id: 'hand_of_midas',  name: 'Hand of Midas',   icon: 'd2_hand_of_midas',  cat: 'carry', tier: 2, price: 38, recipe: ['gloves'], desc: '+22 Harvesting، +16% Attack Speed (درآمد طلای بیشتر هر موج)', mods: { harvesting: 22, attackSpeed: 16 } },
    { id: 'pers',           name: 'Perseverance',    icon: 'd2_pers',           cat: 'tank',  tier: 2, price: 36, recipe: ['ring_of_health', 'void_stone'], desc: '+6 HP Regen، +8 INT، +8% CDR (قطعه Battle Fury، Refresher، Linken)', mods: { hpRegen: 6, intel: 8, cdr: 8 } },
    { id: 'vanguard',       name: 'Vanguard',        icon: 'd2_vanguard',       cat: 'tank',  tier: 2, price: 40, recipe: ['ring_of_health', 'vitality_booster'], synergy: ['axe','bristle'], desc: '+5 Armor، +35 Max HP، +5 HP Regen (قطعه Crimson، Abyssal، Bloodstone)', mods: { armor: 5, maxHp: 35, hpRegen: 5 } },
    { id: 'blade_mail',     name: 'Blade Mail',      icon: 'd2_blade_mail',     cat: 'tank',  tier: 2, price: 42, recipe: ['broadsword', 'chainmail'], synergy: ['axe','bristle'], desc: '+6 Armor، +20 HP، +10 Melee؛ بازتاب ۵۵٪ دمیج دریافتی به دشمنان اطراف!', mods: { armor: 6, maxHp: 20, meleeDmg: 10 } },
    { id: 'lesser_crit',    name: 'Crystalys',       icon: 'd2_lesser_crit',    cat: 'carry', tier: 2, price: 42, recipe: ['broadsword', 'blades_of_attack'], synergy: ['sniper','medusa'], desc: '+14% Crit Chance، +12% Damage (قطعه Daedalus)', mods: { crit: 14, dmgPct: 12 } },
    { id: 'kaya',           name: 'Kaya',            icon: 'd2_kaya',           cat: 'magic', tier: 2, price: 42, recipe: ['staff_of_wizardry', 'robe'], synergy: ['zeus'], desc: '+14 INT، +18 Elemental Dmg، -12% مصرف مانا اسکیل‌ها', mods: { intel: 14, elemDmg: 18 } },
    { id: 'yasha',          name: 'Yasha',           icon: 'd2_yasha',          cat: 'carry', tier: 2, price: 42, recipe: ['blade_of_alacrity', 'boots_of_elves'], synergy: ['medusa','sniper'], desc: '+14 AGI، +10% Speed، +14% Attack Speed (قطعه Manta Style)', mods: { agi: 14, speed: 10, attackSpeed: 14 } },
    { id: 'aether_lens',    name: 'Aether Lens',     icon: 'd2_aether_lens',    cat: 'magic', tier: 2, price: 42, recipe: ['energy_booster', 'void_stone'], synergy: ['zeus','sniper'], desc: '+115 Range، +12 INT، +12% CDR (قطعه Ethereal Blade)', mods: { range: 115, intel: 12, cdr: 12 } },
    { id: 'force_staff',    name: 'Force Staff',     icon: 'd2_force_staff',    cat: 'magic', tier: 2, price: 42, recipe: ['staff_of_wizardry', 'ring_of_health'], desc: '+10 INT، +10% Speed، +4 HP Regen (قطعه Hurricane Pike)', mods: { intel: 10, speed: 10, hpRegen: 4 } },
    { id: 'veil_of_discord',name: 'Veil of Discord', icon: 'd2_veil_of_discord',cat: 'magic', tier: 2, price: 44, recipe: ['helm_of_iron_will', 'diadem'], synergy: ['zeus','bristle'], desc: '+6 Armor، +12 INT، +14 Elemental؛ اسکیل‌ها دشمنان را ۲۲٪ آسیب‌پذیرتر می‌کنند (قطعه Shiva)', mods: { armor: 6, intel: 12, elemDmg: 14 } },
    { id: 'dragon_lance',   name: 'Dragon Lance',    icon: 'd2_dragon_lance',   cat: 'carry', tier: 2, price: 46, recipe: ['ogre_axe', 'boots_of_elves', 'boots_of_elves'], synergy: ['sniper','medusa'], desc: '+130 Range، +14 AGI، +10 STR، +14% Attack Speed (قطعه Hurricane Pike)', mods: { range: 130, agi: 14, str: 10, attackSpeed: 14 } },
    { id: 'basher',         name: 'Skull Basher',    icon: 'd2_basher',         cat: 'tank',  tier: 3, price: 50, recipe: ['mithril_hammer', 'belt_of_strength'], synergy: ['axe','bristle'], desc: '+10 STR، +12 Melee Dmg، +10% Damage (قطعه Abyssal Blade)', mods: { str: 10, meleeDmg: 12, dmgPct: 10 } },
    { id: 'maelstrom',      name: 'Maelstrom',       icon: 'd2_maelstrom',      cat: 'carry', tier: 3, price: 52, recipe: ['javelin', 'mithril_hammer'], synergy: ['sniper','medusa','zeus'], desc: '+16% Attack Speed، +14% شانس رعدوبرق زنجیره‌ای روی ضربات (قطعه Mjollnir)', mods: { attackSpeed: 16, chainProc: 14, elemDmg: 8 } },
    { id: 'soul_booster',   name: 'Soul Booster',    icon: 'd2_soul_booster',   cat: 'magic', tier: 3, price: 62, recipe: ['vitality_booster', 'energy_booster', 'point_booster'], synergy: ['zeus','bristle','medusa'], desc: '+50 Max HP، +12 INT، +10% CDR (قطعه اصلی Octarine Core و Bloodstone)', mods: { maxHp: 50, intel: 12, cdr: 10 } },

    // ================= LEGENDARY DOTA 2 CORE ITEMS (27 ITEMS — EXACT REAL RECIPES) =================
    { id: 'octarine_core',   name: 'Octarine Core',     icon: 'd2_octarine_core',   cat: 'magic', tier: 4, price: 96,  recipe: ['soul_booster', 'tiara_of_selemene'], synergy: ['zeus','bristle','medusa','axe'], desc: '-24% کولدان تمام اسکیل‌ها، +20 INT، +55 HP، ۱۲٪ Spell Lifesteal از اسکیل‌ها', mods: { cdr: 24, intel: 20, maxHp: 55 } },
    { id: 'skadi',           name: 'Eye of Skadi',      icon: 'd2_skadi',           cat: 'carry', tier: 4, price: 104, recipe: ['ultimate_orb', 'ultimate_orb', 'point_booster'], synergy: ['medusa','sniper'], desc: '+22 STR/AGI/INT، +45 HP؛ همه ضربات دشمنان را یخ‌زده و کند می‌کند!', mods: { str: 22, agi: 22, intel: 22, maxHp: 45 } },
    { id: 'desolator',       name: 'Desolator',         icon: 'd2_desolator',       cat: 'carry', tier: 3, price: 72,  recipe: ['mithril_hammer', 'mithril_hammer', 'blight_stone'], synergy: ['sniper','medusa','axe'], desc: '+22% Damage، +16 Melee/Ranged؛ زره دشمن را می‌شکند (+۲۵٪ دمیج)', mods: { dmgPct: 22, meleeDmg: 16, rangedDmg: 16 } },
    { id: 'greater_crit',    name: 'Daedalus',          icon: 'd2_greater_crit',    cat: 'carry', tier: 4, price: 88,  recipe: ['lesser_crit', 'demon_edge'], synergy: ['sniper','medusa'], desc: '+25% Crit Chance، +32% Damage (بالاترین دمیج کریتیکال بازی!)', mods: { crit: 25, dmgPct: 32 } },
    { id: 'butterfly',       name: 'Butterfly',         icon: 'd2_butterfly',       cat: 'carry', tier: 4, price: 96,  recipe: ['eagle', 'talisman_of_evasion', 'claymore'], synergy: ['medusa','sniper'], desc: '+24 AGI، +32% Attack Speed، +24% Dodge، +16% Damage', mods: { agi: 24, attackSpeed: 32, dodge: 24, dmgPct: 16 } },
    { id: 'satanic',         name: 'Satanic',           icon: 'd2_satanic',         cat: 'tank',  tier: 4, price: 94,  recipe: ['lifesteal', 'reaver', 'claymore'], synergy: ['sniper','medusa','axe'], desc: '+18% Life Steal، +45 HP، +18 STR؛ زیر ۳۵٪ جان Unholy Rage (+45% LS) فعال می‌شود', mods: { lifeSteal: 18, maxHp: 45, str: 18 } },
    { id: 'heart',           name: 'Heart of Tarrasque',icon: 'd2_heart',           cat: 'tank',  tier: 4, price: 86,  recipe: ['reaver', 'vitality_booster'], synergy: ['axe','bristle'], desc: '+75 Max HP، +12 HP Regen، +22 STR (بازسازی جان فوق‌العاده)', mods: { maxHp: 75, hpRegen: 12, str: 22 } },
    { id: 'black_king_bar',  name: 'Black King Bar',    icon: 'd2_black_king_bar',  cat: 'tank',  tier: 3, price: 70,  recipe: ['ogre_axe', 'mithril_hammer'], synergy: ['medusa','axe','bristle','sniper','zeus'], desc: '+12 STR، +35 HP، +5 Armor؛ هر ۱۸ ثانیه ۴ ثانیه مصونیت کامل در برابر Stun و Root!', mods: { str: 12, maxHp: 35, armor: 5, dmgPct: 12 } },
    { id: 'assault',         name: 'Assault Cuirass',   icon: 'd2_assault',         cat: 'tank',  tier: 4, price: 90,  recipe: ['platemail', 'hyperstone', 'chainmail'], synergy: ['axe','bristle','medusa'], desc: '+14 Armor، +34% Attack Speed، +16% Damage (اورای زره)', mods: { armor: 14, attackSpeed: 34, dmgPct: 16 } },
    { id: 'shivas_guard',    name: "Shiva's Guard",     icon: 'd2_shivas_guard',    cat: 'tank',  tier: 4, price: 86,  recipe: ['platemail', 'veil_of_discord'], synergy: ['axe','bristle','zeus'], desc: '+14 Armor، +16 INT؛ موج یخی خودکار هر ۵ ثانیه دشمنان اطراف را کند می‌کند', mods: { armor: 14, intel: 16, elemDmg: 12 } },
    { id: 'bloodstone',      name: 'Bloodstone',        icon: 'd2_bloodstone',      cat: 'magic', tier: 4, price: 98,  recipe: ['vanguard', 'soul_booster'], synergy: ['zeus','bristle','medusa'], desc: '+70 HP، +16 INT، +5 Armor؛ هر کیل +5 مانا و +3 جان فوری برمی‌گرداند', mods: { maxHp: 70, intel: 16, armor: 5 } },
    { id: 'refresher',       name: 'Refresher Orb',     icon: 'd2_refresher',       cat: 'magic', tier: 4, price: 96,  recipe: ['pers', 'tiara_of_selemene'], synergy: ['zeus','bristle','medusa','axe'], desc: 'هر ۱۶ ثانیه کولدان Q/W/R را خودکار ریست می‌کند! +16% CDR، +14 INT، +6 Regen', mods: { cdr: 16, intel: 14, hpRegen: 6 } },
    { id: 'ultimate_scepter',name: "Aghanim's Scepter", icon: 'd2_ultimate_scepter',cat: 'magic', tier: 4, price: 90,  recipe: ['point_booster', 'ogre_axe', 'blade_of_alacrity', 'staff_of_wizardry'], synergy: ['medusa','axe','sniper','zeus','bristle'], desc: '+14 STR/AGI/INT، +35 HP، +35% قدرت تمام اسکیل‌های هیرو!', mods: { str: 14, agi: 14, intel: 14, maxHp: 35 } },
    { id: 'bfury',           name: 'Battle Fury',       icon: 'd2_bfury',           cat: 'carry', tier: 3, price: 84,  recipe: ['broadsword', 'claymore', 'pers'], synergy: ['axe','bristle'], desc: '+22 Melee Dmg، +6 HP Regen، +16% Damage؛ ضربات میلی ۴۵٪ دمیج Cleave می‌زنند!', mods: { meleeDmg: 22, hpRegen: 6, dmgPct: 16 } },
    { id: 'mjollnir',        name: 'Mjollnir',          icon: 'd2_mjollnir',        cat: 'carry', tier: 4, price: 92,  recipe: ['maelstrom', 'hyperstone'], synergy: ['medusa','sniper','zeus'], desc: '+36% Attack Speed، +26% شانس رعدوبرق زنجیره‌ای روی ضربات، +12 Elemental', mods: { attackSpeed: 36, chainProc: 26, elemDmg: 12 } },
    { id: 'manta',           name: 'Manta Style',       icon: 'd2_manta',           cat: 'carry', tier: 3, price: 74,  recipe: ['yasha', 'diadem'], synergy: ['medusa','sniper'], desc: '+20 AGI، +14% Speed، +20% Attack Speed، +10 STR/INT', mods: { agi: 20, speed: 14, attackSpeed: 20, str: 10, intel: 10 } },
    { id: 'hurricane_pike',  name: 'Hurricane Pike',    icon: 'd2_hurricane_pike',  cat: 'carry', tier: 4, price: 88,  recipe: ['dragon_lance', 'force_staff'], synergy: ['sniper','medusa'], desc: '+165 Range، +18 AGI، +12 STR/INT، +12% Speed', mods: { range: 165, agi: 18, str: 12, intel: 12, speed: 12 } },
    { id: 'monkey_king_bar', name: 'Monkey King Bar',   icon: 'd2_monkey_king_bar', cat: 'carry', tier: 4, price: 86,  recipe: ['demon_edge', 'javelin', 'gloves'], synergy: ['sniper','medusa'], desc: '+28% Attack Speed، +16 Melee/Ranged؛ ۳۵٪ شانس +۴۵ دمیج خالص Pierce!', mods: { attackSpeed: 28, meleeDmg: 16, rangedDmg: 16 } },
    { id: 'rapier',          name: 'Divine Rapier',     icon: 'd2_rapier',          cat: 'carry', tier: 4, price: 98,  recipe: ['relic', 'demon_edge'], synergy: ['medusa','sniper'], desc: '+65% Damage، +18 Melee/Ranged، -6 Armor! (قدرتمندترین آیتم دمیج)', mods: { dmgPct: 65, meleeDmg: 18, rangedDmg: 18, armor: -6 } },
    { id: 'radiance',        name: 'Radiance',          icon: 'd2_radiance',        cat: 'tank',  tier: 4, price: 88,  recipe: ['relic', 'talisman_of_evasion'], synergy: ['bristle','axe'], desc: '+24% Damage، +18% Dodge؛ هاله آتش دائمی اطراف هیرو کریپ‌ها را می‌سوزاند!', mods: { dmgPct: 24, dodge: 18, elemDmg: 14 } },
    { id: 'dagon_5',         name: 'Dagon 5',           icon: 'd2_dagon_5',         cat: 'magic', tier: 4, price: 84,  recipe: ['diadem', 'lifesteal'], synergy: ['zeus'], desc: '+18 INT، +22 Elemental، +10% LS؛ هر ۵.۵ ثانیه قوی‌ترین دشمن را با پرتو عظیم می‌سوزاند!', mods: { intel: 18, elemDmg: 22, lifeSteal: 10 } },
    { id: 'sheepstick',      name: 'Scythe of Vyse',    icon: 'd2_sheepstick',      cat: 'magic', tier: 4, price: 90,  recipe: ['mystic_staff', 'tiara_of_selemene'], synergy: ['zeus','medusa'], desc: '+24 INT، +14% CDR؛ هر ۷ ثانیه دشمن نزدیک را ۲.۲ ثانیه Hex (استان) می‌کند!', mods: { intel: 24, cdr: 14 } },
    { id: 'ethereal_blade',  name: 'Ethereal Blade',    icon: 'd2_ethereal_blade',  cat: 'magic', tier: 4, price: 84,  recipe: ['ghost', 'aether_lens'], synergy: ['zeus','medusa'], desc: '+14 AGI، +18 INT، +28 Elemental Dmg، +100 Range', mods: { agi: 14, intel: 18, elemDmg: 28, range: 100 } },
    { id: 'sphere',          name: "Linken's Sphere",   icon: 'd2_sphere',          cat: 'tank',  tier: 4, price: 86,  recipe: ['ultimate_orb', 'pers'], synergy: ['medusa','zeus','sniper'], desc: '+14 STR/AGI/INT، +6 Regen؛ هر ۱۲ ثانیه یک استان یا روت دشمن را خنثی می‌کند!', mods: { str: 14, agi: 14, intel: 14, hpRegen: 6 } },
    { id: 'aeon_disk',       name: 'Aeon Disk',         icon: 'd2_aeon_disk',       cat: 'tank',  tier: 3, price: 64,  recipe: ['vitality_booster', 'energy_booster'], synergy: ['zeus','sniper','bristle'], desc: '+50 HP، +10 INT؛ زیر ۲۵٪ جان ۲.۵ ثانیه نامیرایی Combo Breaker فعال می‌شود!', mods: { maxHp: 50, intel: 10 } },
    { id: 'abyssal_blade',   name: 'Abyssal Blade',     icon: 'd2_abyssal_blade',   cat: 'tank',  tier: 4, price: 96,  recipe: ['basher', 'vanguard'], synergy: ['axe','bristle'], desc: '+50 HP، +18 Melee، +14 STR؛ ۱۸٪ شانس Bash و استان ۱ ثانیه‌ای دشمن', mods: { maxHp: 50, meleeDmg: 18, str: 14 } },
    { id: 'crimson_guard',   name: 'Crimson Guard',     icon: 'd2_crimson_guard',   cat: 'tank',  tier: 3, price: 68,  recipe: ['vanguard', 'helm_of_iron_will'], synergy: ['axe','bristle'], desc: '+10 Armor، +50 HP، +7 Regen؛ بلوک ثابت ۱۰ دمیج از هر ضربه دشمن', mods: { armor: 10, maxHp: 50, hpRegen: 7 } }
  ];
  const marketById=new Map(ITEMS.map(x=>[x.id,x]));
  const targets={medusa:'dragon_lance',axe:'blade_mail',bristle:'vanguard',sniper:'lesser_crit',zeus:'kaya'};
  const fees={power_treads:0,phase_boots:0,pers:0,vanguard:0,maelstrom:4,dragon_lance:4,soul_booster:0,satanic:8,ultimate_scepter:0,rapier:0,black_king_bar:22,hand_of_midas:22};
  // Components retain their value across waves. A shared leaf is consumed at most once.
  function catalogPrice(it,path=new Set()){
    if(it.costed)return it.price;
    if(path.has(it.id))throw new Error('Cyclic recipe '+it.id);
    path.add(it.id);it.scroll=0;
    if(it.recipe?.length){
      const pieces=it.recipe.reduce((n,id)=>n+catalogPrice(marketById.get(id),path),0);
      it.scroll=fees[it.id]??Math.max([0,0,3,6,9][it.tier]||0,it.price-pieces);
      it.price=pieces+it.scroll;
    }
    path.delete(it.id);it.costed=true;return it.price;
  }
  for(const it of ITEMS)catalogPrice(it);
  function followUp(r,item){
    const plan=getRecipePlan(r,item),canFit=a=>r.items.length-a.ownedIndices.length<6;
    if(plan.netPrice<=r.gold&&canFit(plan))return item;
    const branches=[];
    function visit(n){
      if(n.owned)return;
      for(const c of n.children)visit(c);
      if(n.def!==item&&(!n.children.length||n.children.every(a=>a.owned))){
        const p=getRecipePlan(r,n.def);
        if(canFit(p))branches.push({item:n.def,price:p.netPrice,used:p.ownedIndices.length});
      }
    }
    if(plan.tree)visit(plan.tree);
    branches.sort((a,b)=>Number(a.price>r.gold)-Number(b.price>r.gold)||b.used-a.used||a.price-b.price);
    return branches[0]?.item||item;
  }
  function bindMarket(r,sel){
    const by=id=>document.getElementById(id),obj=sel?.kind==='item'?sel.data:null;
    const ui=by('market');ui.classList.toggle('arms',r.shopCat==='weapons');
    const tree=by('shopInspector').querySelector('.d2-tree-box');
    if(tree)tree.scrollLeft=Math.max(0,(tree.scrollWidth-tree.clientWidth)*.5);
    const label=by('quickTarget'),tip=by('quickStep'),pin=by('markItem');
    const queue=marketById.get(r.wish),pinned=obj&&obj.id===r.wish;
    pin.disabled=!obj;pin.textContent=pinned?'حذف هدف':'هدف خرید';pin.classList.toggle('lit',Boolean(pinned));
    pin.onclick=()=>{if(obj){r.wish=pinned?null:obj.id;renderShopUI(r)}};
    by('marketTray').classList.toggle('empty',!queue);
    if(queue){
      const plan=getRecipePlan(r,queue),next=followUp(r,queue),cost=getRecipePlan(r,next),fits=r.items.length-cost.ownedIndices.length<6;
      label.innerHTML=`${iconHTML(queue.icon,30)}<span>${queue.name}<small>${plan.netPrice} باقی‌مانده</small></span>`;
      label.onclick=()=>{r.shopCat='all';r.selectedShopId=queue.id;r.selectedOwnedIdx=-1;renderShopUI(r)};
      tip.innerHTML=`${iconHTML(next.icon,28)}<span>${next.name}<small>${!fits?'ظرفیت پر':r.gold<cost.netPrice?`کمبود ${cost.netPrice-r.gold}`:`خرید سریع • ${cost.netPrice}`}</small></span>`;
      tip.disabled=r.gold<cost.netPrice||!fits;
      tip.onclick=()=>{if(screen==='SHOP'&&buyDotaItem(r,next)){r.selectedShopId=queue.id;renderShopUI(r)}};
    }
    const undo=by('rewind');undo.disabled=!r.tradeUndo;
    undo.onclick=()=>{
      if(!r.tradeUndo||screen!=='SHOP')return;
      const x=r.tradeUndo;r.tradeUndo=null;r.items=x.items;r.stats=x.stats;r.gold=x.gold;r.player.hp=x.hp;r.wish=x.wish;r.selectedOwnedIdx=-1;
      renderHudItemsBar(r);renderShopUI(r);
    };
    const info=by('statsToggle');info.onclick=()=>{ui.classList.toggle('showStats')};
    by('statsClose').onclick=()=>ui.classList.remove('showStats');
    const details=by('shopInspector');details.scrollTop=0;
    if(obj){
      const line=document.createElement('div');line.className='receipt';
      line.innerHTML=`<span>کل ${obj.price}</span><span>قطعات شما ${sel.plan.fullPrice-sel.plan.netPrice}</span><span>دستور ${obj.scroll}</span>`;
      details.insertBefore(line,details.children[1]||null);
      const button=by('shopBuySelectedBtn');if(button&&button.disabled&&r.gold<sel.plan.netPrice)button.textContent=`کمبود ${sel.plan.netPrice-r.gold} طلا`;
      if(!tree){const foot=document.createElement('div');foot.className='noTree';foot.textContent='آیتم پایه • خرید مستقیم';details.appendChild(foot)}
    }
  }

  const HEROES = [
    {
      id: 'medusa', name: 'مدوسا-تیتو', en: 'Medusa', attr: 'AGI', color: '#34d399', accent: '#10b981',
      startWeapon: 'bow',
      traits: ['پاسیو Split Shot: شلیک همزمان ۲ تیر اضافه به کریپ‌های کنار!', '+۴۰ مانای پایه و +۶۵ برد سلاح', 'کمبوی عالی با Skadi، Bloodstone و Butterfly'],
      base: { str: 6, agi: 13, intel: 12, maxHp: 105, hpRegen: 1, lifeSteal: 2, dmgPct: 5, meleeDmg: 0, rangedDmg: 5, elemDmg: 4, attackSpeed: 15, crit: 10, range: 65, armor: 2, dodge: 8, speed: 5, luck: 6, harvesting: 6, cdr: 0, chainProc: 0 },
      skills: [
        { key: 'Q', id: 'mystic_snake', name: 'Mystic Snake', icon: 'skill_arc',    cd: 6,  mana: 26, desc: 'مار جادویی بین ۵ دشمن می‌پرد و از هرکدام +۱۲ مانا می‌دزدد!' },
        { key: 'W', id: 'mana_shield',  name: 'Mana Shield',  icon: 'skill_ward',   cd: 11, mana: 12, desc: '۶.۵ ثانیه سپر جادویی: ۷۰٪ دمیج دشمنان به جای جان از مانا کم می‌شود!' },
        { key: 'R', id: 'stone_gaze',   name: 'Stone Gaze',   icon: 'skill_wrath',  cd: 16, mana: 48, desc: 'نگاه سنگی: همه کریپ‌های اطراف ۲.۸ ثانیه سنگ می‌شوند (+۴۵٪ دمیج)!' }
      ]
    },
    {
      id: 'axe', name: 'اَکس-تیتو', en: 'Axe', attr: 'STR', color: '#c84b4b', accent: '#1f2937',
      startWeapon: 'battleaxe',
      traits: ['+۴۰ جان حداکثر و +۴ زره', '+۴ بازسازی جان (HP Regen)', '-۸٪ سرعت حرکت'],
      base: { str: 14, agi: 6, intel: 5, maxHp: 150, hpRegen: 4, lifeSteal: 0, dmgPct: 5, meleeDmg: 5, rangedDmg: 0, elemDmg: 0, attackSpeed: 0, crit: 5, range: 0, armor: 4, dodge: 0, speed: -8, luck: 0, harvesting: 4, cdr: 0, chainProc: 0 },
      skills: [
        { key: 'Q', id: 'call',  name: "Berserker's Call", icon: 'skill_call',  cd: 10, mana: 25, desc: 'افزایش +۱۲ زره و کشیدن دشمنان به سمت خود' },
        { key: 'W', id: 'helix', name: 'Counter Helix',    icon: 'skill_helix', cd: 6,  mana: 20, desc: 'چرخش ۳۶۰ درجه خونین با دمیج سنگین اطراف' },
        { key: 'R', id: 'cull',  name: 'Culling Blade',    icon: 'skill_cull',  cd: 15, mana: 45, desc: 'اعدام دشمنان کم‌جان در موج شوک + سرعت زیاد' }
      ]
    },
    {
      id: 'sniper', name: 'اسنایپر-تیتو', en: 'Sniper', attr: 'AGI', color: '#e2c5a0', accent: '#15803d',
      startWeapon: 'crossbow',
      traits: ['+۱۱۰ برد (Range) و +۶ دمیج دوربرد', '+۱۲٪ شانس کریت', '-۲۰ جان حداکثر'],
      base: { str: 5, agi: 13, intel: 6, maxHp: 85, hpRegen: 0, lifeSteal: 0, dmgPct: 5, meleeDmg: -2, rangedDmg: 6, elemDmg: 0, attackSpeed: 10, crit: 12, range: 110, armor: 0, dodge: 5, speed: 4, luck: 10, harvesting: 6, cdr: 0, chainProc: 0 },
      skills: [
        { key: 'Q', id: 'shrapnel', name: 'Shrapnel',   icon: 'skill_shrapnel', cd: 9,  mana: 30, desc: 'باران ترکش در ناحیه (کند کردن + دمیج مداوم)' },
        { key: 'W', id: 'aim',      name: 'Take Aim',   icon: 'skill_aim',      cd: 12, mana: 25, desc: '۵ ثانیه +۱۵۰ برد و +۴۰٪ شانس کریت' },
        { key: 'R', id: 'snipe',    name: 'Assassinate',icon: 'skill_snipe',    cd: 16, mana: 50, desc: 'شلیک مرگبار نافذ به قوی‌ترین دشمن یا روشان' }
      ]
    },
    {
      id: 'zeus', name: 'زئوس-تیتو', en: 'Zeus', attr: 'INT', color: '#93c5fd', accent: '#facc15',
      startWeapon: 'dagon',
      traits: ['+۸ دمیج المنتال/جادویی', '-۱۵٪ کول‌داون اسکیل‌ها و +۱۵ شانس', '-۱۵ جان حداکثر'],
      base: { str: 5, agi: 6, intel: 15, maxHp: 90, hpRegen: 1, lifeSteal: 0, dmgPct: 0, meleeDmg: 0, rangedDmg: 0, elemDmg: 8, attackSpeed: 5, crit: 5, range: 40, armor: 0, dodge: 4, speed: 5, luck: 15, harvesting: 8, cdr: 15, chainProc: 18 },
      skills: [
        { key: 'Q', id: 'arc',   name: 'Arc Lightning',    icon: 'skill_arc',   cd: 5,  mana: 22, desc: 'آذرخش زنجیره‌ای که بین ۶ دشمن می‌پرد' },
        { key: 'W', id: 'jump',  name: 'Heavenly Jump',    icon: 'skill_jump',  cd: 9,  mana: 25, desc: 'پرش الکتریکی سریع و شوک دادن به تعقیب‌کنندگان' },
        { key: 'R', id: 'wrath', name: "Thundergod's Wrath",icon:'skill_wrath', cd: 20, mana: 60, desc: 'صاعقه هم‌زمان روی تمام دشمنان صفحه!' }
      ]
    },
    {
      id: 'bristle', name: 'بریستل‌بک-تیتو', en: 'Bristleback', attr: 'STR', color: '#d97706', accent: '#f59e0b',
      startWeapon: 'battleaxe',
      traits: ['پاسیو Bristleback: -۲۲٪ دمیج دریافتی + پاشش خودکار Quill Spray!', '+۴۵ جان حداکثر و +۵ زره پایه', 'کمبوی وحشتناک با Bloodstone، Blade Mail و Radiance'],
      base: { str: 15, agi: 7, intel: 8, maxHp: 155, hpRegen: 4, lifeSteal: 2, dmgPct: 6, meleeDmg: 6, rangedDmg: 0, elemDmg: 6, attackSpeed: 6, crit: 6, range: 0, armor: 5, dodge: 0, speed: 2, luck: 5, harvesting: 5, cdr: 5, chainProc: 0 },
      skills: [
        { key: 'Q', id: 'nasal_goo',   name: 'Viscous Nasal Goo', icon: 'skill_shrapnel', cd: 4,  mana: 16, desc: 'پاشش اسید سبز: کریپ‌ها کند و ۲۲٪ آسیب‌پذیرتر می‌شوند' },
        { key: 'W', id: 'quill_spray', name: 'Quill Spray',       icon: 'skill_spin',     cd: 2.6,mana: 20, desc: 'پاشش تیغ ۳۶۰ درجه استک‌شونده! هر استک +۱۸ دمیج اضافه می‌زند' },
        { key: 'R', id: 'warpath',     name: 'Warpath',           icon: 'skill_call',     cd: 14, mana: 36, desc: '۶.۵ ثانیه خشم وحشی: +۳۵٪ سرعت، +۴۰٪ دمیج و پاشش خودکار تیغ!' }
      ]
    }
  ];

  const LEVEL_UPGRADES = [
    { id: 'u_hp',      name: 'جان حداکثر',      icon: 'item_heart',     stat: 'maxHp',       vals: [5, 10, 16, 25], unit: '' },
    { id: 'u_regen',   name: 'بازسازی جان',      icon: 'stat_regen',     stat: 'hpRegen',     vals: [2, 3, 5, 8],    unit: '' },
    { id: 'u_ls',      name: 'دزدی جان',         icon: 'stat_lifesteal', stat: 'lifeSteal',   vals: [2, 4, 6, 9],    unit: '%' },
    { id: 'u_dmg',     name: 'درصد دمیج',        icon: 'stat_dmg',       stat: 'dmgPct',      vals: [5, 10, 15, 22], unit: '%' },
    { id: 'u_melee',   name: 'دمیج سرد',         icon: 'stat_melee',     stat: 'meleeDmg',    vals: [2, 4, 6, 9],    unit: '' },
    { id: 'u_ranged',  name: 'دمیج دوربرد',      icon: 'stat_ranged',    stat: 'rangedDmg',   vals: [2, 4, 6, 9],    unit: '' },
    { id: 'u_elem',    name: 'دمیج جادویی',      icon: 'stat_elem',      stat: 'elemDmg',     vals: [2, 4, 6, 9],    unit: '' },
    { id: 'u_as',      name: 'سرعت حمله',        icon: 'stat_as',        stat: 'attackSpeed', vals: [6, 12, 18, 26], unit: '%' },
    { id: 'u_crit',    name: 'شانس کریت',        icon: 'stat_crit',      stat: 'crit',        vals: [4, 7, 11, 16],  unit: '%' },
    { id: 'u_range',   name: 'برد سلاح',         icon: 'stat_range',     stat: 'range',       vals: [18, 32, 50, 75],unit: '' },
    { id: 'u_armor',   name: 'زره (Armor)',      icon: 'stat_armor',     stat: 'armor',       vals: [1, 2, 3, 5],    unit: '' },
    { id: 'u_dodge',   name: 'جاخالی (Dodge)',   icon: 'stat_dodge',     stat: 'dodge',       vals: [4, 7, 10, 15],  unit: '%' },
    { id: 'u_speed',   name: 'سرعت حرکت',        icon: 'stat_speed',     stat: 'speed',       vals: [4, 7, 11, 15],  unit: '%' },
    { id: 'u_luck',    name: 'شانس (Luck)',      icon: 'stat_luck',      stat: 'luck',        vals: [6, 12, 18, 28], unit: '' },
    { id: 'u_harvest', name: 'برداشت (Harvest)', icon: 'stat_harvest',   stat: 'harvesting',  vals: [5, 10, 16, 24], unit: '' }
  ];

  /* ================= PIXEL-ART MULTI-BIOME ASSETS & SPRITE BANK ================= */
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  let pixelMapCanvas=null;

  /* ================= CANVAS & 4-BIOME CIRCULAR PIXEL ISLAND ================= */
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  let vw = 1280, vh = 720, dpr = 1;
  // Low-cost path: mirrored monster frames and shared foot shadow, no per-unit transforms.
  const foot=document.createElement('canvas');foot.width=64;foot.height=24;
  {const g=foot.getContext('2d');g.fillStyle='#04091b66';g.beginPath();g.ellipse(32,12,31,11,0,0,Math.PI*2);g.fill()}
  let reversePage=null;
  function fastBody(e,rad,t){
    if(!sprites11.fiends)return;
    if(!reversePage){
      const img=sprites11.fiends,back=document.createElement('canvas');back.width=img.width;back.height=img.height;
      const g=back.getContext('2d');g.translate(img.width,0);g.scale(-1,1);g.drawImage(img,0,0);reversePage=back;
    }
    const flip=e.facing<0,id=e.cell??(e.cell=CREEPS.indexOf(e.kind));
    const atk=e.atkAnim||0,prep=e.slamTimer>0||e.chargePrep>0||e.wind>0;
    const f=prep?6+((t*10|0)&1):e.chargeDash>0?8:atk>0?6+Math.min(3,((.24-atk)*17)|0):e.stun>0?0:(e.phase*1.35|0)%6;
    const d=Math.round(rad*3.05),x=Math.round(e.x-d*.5+e.facing*atk*20),y=Math.round(e.y+rad*.95-d-(e.stun>0?0:Math.abs(Math.sin(e.phase))*3));
    ctx.drawImage(flip?reversePage:sprites11.fiends,(flip?9-f:f)*40,Math.max(id,0)*40,40,40,x,y,d,d);
    if(e.hp<e.maxHp){const w=Math.max(31,2*rad),x0=Math.round(e.x-w/2);ctx.fillStyle='#0a1020';ctx.fillRect(x0,y-4,w,5);ctx.fillStyle='#ff5652';ctx.fillRect(x0+1,y-3,(w-2)*e.hp/e.maxHp,3)}
  }
  function setPixelBudget(){
    const preferred=isMobile?(quality==='high'?1.35:lite?.8:1):Math.min(devicePixelRatio||1,1.5);
    const pixels=lite?213000:quality==='high'?2150000:1190000;
    dpr=Math.min(preferred,Math.max(.54,Math.sqrt(pixels/(vw*vh))));
    const w=Math.round(vw*dpr),h=Math.round(vh*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
  }

  let isMobile = false;
  let camZoom = 1;
  let zoomMode = 'auto'; // 'auto' | 'far' | 'near'

  function detectMobile() {
    return (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
      Math.min(window.innerWidth, window.innerHeight) <= 768;
  }

  function updateCamZoom() {
    // Wide tactical laptop-like FOV on mobile so hero, arena & approaching creeps are clearly visible
    const autoZ = isMobile
      ? clamp(Math.min(vw/920,vh/542),vw<vh?.72:.59,.98)
      : clamp(Math.min(vw / 1180, vh / 660), 0.55, 1.0);
    const mult = zoomMode === 'far' ? 0.82 : (zoomMode === 'near' ? 1.25 : 1.0);
    camZoom = clamp(autoZ * mult, 0.32, 1.15);
  }

  function enterFullscreenMobile() {
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if (req && !document.fullscreenElement && !document.webkitFullscreenElement) {
      try {
        const p = req.call(el);
        if (p && p.then) {
          p.catch(()=>{});

        }
      } catch (_) {}
    }
  }

  function syncHudBtnLabels() {
    const zb = document.getElementById('zoomToggleBtn');
    const ab = document.getElementById('aimToggleBtn');
    if (zb) {
      zb.textContent = isMobile ? (zoomMode === 'far' ? '🔭' : (zoomMode === 'near' ? '🔎' : '🔍'))
        : (zoomMode === 'auto' ? '🔍 خودکار' : (zoomMode === 'far' ? '🔍 دور' : '🔍 نزدیک'));
    }
    if (ab && typeof autoAim !== 'undefined') {
      ab.textContent = isMobile ? (autoAim ? '🤖' : '🎯') : (autoAim ? '🎯 خودکار' : '🎯 دستی');
    }
  }

  function resize() {
    isMobile = detectMobile();
    document.body.classList.toggle('is-mobile', isMobile);
    // Cap DPR to 1 on mobile (4x-9x fewer pixels rendered -> massive FPS boost on crisp pixel art)
    dpr = isMobile ? (quality==='high'?1.35:1) : Math.min(window.devicePixelRatio || 1, 1.5);
    vw = (window.visualViewport && window.visualViewport.width) ? Math.round(window.visualViewport.width) : window.innerWidth;
    vh = (window.visualViewport && window.visualViewport.height) ? Math.round(window.visualViewport.height) : window.innerHeight;
    updateCamZoom();
    syncHudBtnLabels();
    setPixelBudget();

  }
  window.addEventListener('resize', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 150));
  document.addEventListener('fullscreenchange', () => setTimeout(resize, 80));

  // v8.4: Compact Strategic Brotato Rectangle Arena (keeps ALL v8.3 pixel-art graphics!)
  const ARENA_W = 1632;
  const ARENA_H = ARENA_W;
  const ARENA_PAD = 84;
  const ISLAND_CX = ARENA_W / 2;
  const ISLAND_CY = ARENA_H / 2;
  const ISLAND_R = 760;
  const TILE_SZ = 48;
  const GRID_N = 34;
  const GRID_ROWS = GRID_N;
  const MAP_BAKE_SCALE = 3;

  const BIOME_META = {
    center: { name: '✨ میدان مرکزی', color: '#a3e635' },
    rabite: { name: '🌲 جنگل رابیت', color: '#4ade80' },
    jungle: { name: '🌴 جنگل استوایی', color: '#10b981' },
    moon:   { name: '🌙 دره مهتاب', color: '#818cf8' },
    autumn: { name: '🍁 بیشه پاییزی', color: '#fb923c' }
  };

  function getBiomeAt(x, y) {
    const dx = x - ISLAND_CX, dy = y - ISLAND_CY;
    const dist = Math.hypot(dx, dy);
    if (dist < 280) return 'center';
    const wobble = Math.sin(x * 0.0045) * 75 + Math.cos(y * 0.0045) * 75;
    if (dx + wobble < 0 && dy - wobble * 0.5 < 0) return 'rabite';
    if (dx + wobble >= 0 && dy + wobble * 0.5 < 0) return 'jungle';
    if (dx - wobble * 0.5 < 0 && dy >= 0) return 'moon';
    return 'autumn';
  }

  // 12 Complex Multi-Elevation Plateaus & Citadels across 4x Mega-Island (140x140 tiles, center = 70,70)
  const WORLD_PLATEAUS = [];

  const WORLD_TREES = [];
  const WORLD_BOULDERS = [];
  const INTERACTIVE_GRASS = [];
  const WATER_SPARKS = [];

  const ARENA_TERRAIN = {
    elevHeight: 28,
    getElevation(){return 0},

    resolveCollisions(entity) {
      const er = entity.r || entity.radius || 18;
      entity.x = Math.max(ARENA_PAD + er, Math.min(ARENA_W - ARENA_PAD - er, entity.x));
      entity.y = Math.max(ARENA_PAD + er, Math.min(ARENA_H - ARENA_PAD - er, entity.y));

    },
    pickSafePoint(px, py, minDist = 230) {
      for (let tries = 0; tries < 36; tries++) {
        const x = ARENA_PAD + 48 + Math.random() * (ARENA_W - (ARENA_PAD + 48) * 2);
        const y = ARENA_PAD + 48 + Math.random() * (ARENA_H - (ARENA_PAD + 48) * 2);
        if (Math.hypot(x - px, y - py) < minDist) continue;
        return { x, y };
      }
      return { x: ARENA_W * 0.5, y: ARENA_PAD + 72 };
    }
  };

  function elevY(x, y) {
    return y - ARENA_TERRAIN.getElevation(x, y) * ARENA_TERRAIN.elevHeight;
  }

  function spawnPixelVfx(r, key, x, y, size = 120, dur = 0.42, rot = 0) {
    if (!r || !r.spriteVfx) return;
    const cap=lite?14:32;
    if(r.spriteVfx.length>=cap){
      const j=r.spriteVfx.findIndex(o=>o.radius<120||o.life<.085);
      if(j>=0)r.spriteVfx.splice(j,1);else if(size<180)return;else r.spriteVfx.shift();
    }
    r.spriteVfx.push({kind:'pixel_vfx',key,x,y,radius:size,life:dur,maxLife:dur,rot});
  }

  /* ================= GLOBAL STATE ================= */
  let screen = 'MENU'; // MENU, WAVE, CRATE, LEVELUP, SHOP, PAUSED, END
  let selectedHeroId = 'medusa';
  const ROOM_CODE = 'DOTA-' + (1000 + Math.floor(Math.random() * 8999));
  // Up to 3 customizable Squad Companions (total 1-4 players in Brawl Stars-style lobby)
  let squadMembers = []; // [{ heroId: 'axe', name: 'هم‌تیمی ۱' }, ...]
  const SQUAD_COLORS = ['#facc15', '#38bdf8', '#4ade80', '#f472b6'];
  function getSquadDiffMult() {
    const n = 1 + squadMembers.length;
    return [1.0, 1.0, 1.55, 2.15, 2.80][n] || 1.0;
  }
  let maxWaves = 20;
  let dangerLevel = 0;
  let autoAim = false;
  let showOrbitWeapons = false;
  let bestWave = 0;
  try { bestWave = parseInt(localStorage.getItem('dotato_best_wave') || '0', 10) || 0; } catch (_) {}

  const keys = {};
  const mouse = { x: 0, y: 0, wx: ARENA_W / 2, wy: ARENA_H / 2, down: false };
  const joy = { active: false, id: null, sx: 0, sy: 0, cx: 0, cy: 0, dx: 0, dy: 0 };
  const aimJoy = { active: false, id: null, sx: 0, sy: 0, cx: 0, cy: 0, dx: 0, dy: 0, angle: 0, hasAimed: false };

  let run = null;
  let lastTime = 0;
  let rafId = null;

  function createRun() {
    const hero = HEROES.find(h => h.id === selectedHeroId) || HEROES[0];
    const startW = WEAPONS.find(w => w.id === hero.startWeapon) || WEAPONS[0];
    const stats = Object.assign({}, hero.base);
    return {
      hero,
      wave: 1,
      endless: false,
      waveTime: 22,
      waveDuration: 22,
      elapsedTime: 0,
      hitStop: 0,
      vignetteAlpha: 0,
      gold: 14,
      bagGold: 0,
      xp: 0,
      level: 1,
      xpNeeded: 16,
      skillLevels: [1, 1, 1],
      pendingTalents: 0,
      pendingLevelUps: 0,
      pendingCrates: 0,
      kills: 0,
      totalDamage: 0,
      aegis: false,
      stats,
      items: [],
      weapons: [{ ...startW, tier: 1, cdLeft: 0, recoil: 0, angle: 0, swingDir: 1, uid: 1 }],
      nextUid: 2,
      shopOffers: [],
      rerollCost: 2,
      lvlRerollCost: 2,
      allies:[],corpses:[],hazards:[],map:0,
      selectedWeaponIdx: -1,
      player: {
        x: ISLAND_CX, y: ISLAND_CY,
        vx: 0, vy: 0, r: 20, facing: 1,
        hp: stats.maxHp, mp: 100, maxMp: 100,
        invuln: 0, hurtFlash: 0, walkPhase: 0,
        atkAnim: 0, atkCombo: 0, spinAngle: 0,
        squashX: 1, squashY: 1, lean: 0, dustTimer: 0,
        regenTimer: 0, lsCd: 0,
        blinkCd: 0, z: 0, vz: 0, jumpCd: 0,
        skillCds: [0, 0, 0],
        buffs: { bladefury: 0, call: 0, aim: 0, pstrike: 0, coup: 0, omni: 0, omniTimer: 0, omniHits: 0, runeType: null, runeTimer: 0 }
      },
      ward: null,
      shrapnels: [],
      enemies: [],
      spawns: [],
      trees: [],
      runes: [],
      projectiles: [],
      enemyProjs: [],
      drops: [],
      particles: [],
      afterimages: [],
      spriteVfx: [],
      decals: [],
      slashes: [],
      lightnings: [],
      texts: [],
      camera: { x: ISLAND_CX, y: ISLAND_CY, shake: 0 },
      spawnTimer: 0.4,
      runeTimer: 11,
      coinStreak: 0,
      coinStreakTimer: 0
    };
  }

  /* ================= COMPUTED EFFECTIVE STATS ================= */
  function getSetCounts(weapons) {
    const counts = {};
    for (const w of weapons) {
      for (const t of w.tags) counts[t] = (counts[t] || 0) + 1;
    }
    return counts;
  }

  const ITEM_ID_ALIASES = {
    aghs: 'ultimate_scepter', aghanim: 'ultimate_scepter',
    battle_fury: 'bfury', cuirass: 'assault', assault_cuirass: 'assault',
    mjollnir_core: 'mjollnir', bkb: 'black_king_bar', daedalus: 'greater_crit',
    hex: 'sheepstick', linken: 'sphere', abyssal: 'abyssal_blade',
    mkb: 'monkey_king_bar', shiva_guard: 'shivas_guard', veil: 'veil_of_discord',
    treads: 'power_treads', phase: 'phase_boots', midas: 'hand_of_midas',
    crystalys: 'lesser_crit', ring: 'ring_of_health', mask: 'lifesteal',
    blades: 'blades_of_attack', mithril: 'mithril_hammer', branch: 'branches', ward: 'ward_observer'
  };
  function hasItem(r, id) {
    if (!r || !r.items) return 0;
    const canon = ITEM_ID_ALIASES[id] || id;
    let c = 0;
    for (let i = 0; i < r.items.length; i++) {
      if (r.items[i] && (r.items[i].id === id || r.items[i].id === canon)) c++;
    }
    return c;
  }

  function getEffectiveStats(r) {
    const s = Object.assign({}, r.stats);
    // Weapon Set Bonuses
    const counts = getSetCounts(r.weapons);
    for (const [tag, cnt] of Object.entries(counts)) {
      const def = WEAPON_SETS[tag];
      if (!def) continue;
      const bonus = cnt >= 6 ? def.b6 : (cnt >= 4 ? def.b4 : (cnt >= 2 ? def.b2 : null));
      if (bonus) {
        for (const [k, v] of Object.entries(bonus)) s[k] = (s[k] || 0) + v;
      }
    }
    // Dota 2 Primary Attribute scaling
    s.maxHp += Math.round((s.str || 0) * 3);
    s.armor += Math.floor((s.agi || 0) * 0.15);
    s.attackSpeed += Math.round((s.agi || 0) * 0.8);
    s.elemDmg += Math.round((s.intel || 0) * 0.4);
    const primAttr = r.hero.attr === 'STR' ? s.str : (r.hero.attr === 'AGI' ? s.agi : s.intel);
    s.dmgPct += Math.round((primAttr || 0) * 0.6);

    // Active Buffs
    const b = r.player.buffs;
    if (b.satanic > 0) s.lifeSteal = (s.lifeSteal || 0) + 45;
    if (b.warpath > 0) { s.speed = (s.speed || 0) + 35; s.dmgPct = (s.dmgPct || 0) + 40; }
    if (b.call > 0) s.armor += 12;
    if (b.aim > 0) { s.range += 150; s.crit += 40; }
    if (b.pstrike > 0) s.attackSpeed += 100;
    if (b.coup > 0) s.crit += 50;
    if (b.runeType === 'haste' && b.runeTimer > 0) s.speed += 55;
    if (b.runeType === 'arcane' && b.runeTimer > 0) s.cdr = Math.min(60, (s.cdr || 0) + 40);

    s.maxHp = Math.max(10, Math.round(s.maxHp));
    s.dodge = Math.min(65, Math.max(0, Math.round(s.dodge)));
    return s;
  }

  /* ================= TOAST ================= */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>el.classList.remove('show'),screen==='WAVE'?1120:1680);
  }

  /* ================= WAVE & SPAWN MANAGEMENT ================= */
  function startWave(r) {
    screen = 'WAVE';
    const w = r.wave;
    const dur = Math.min(60, 20 + (w - 1) * 4);
    r.waveDuration = dur;
    r.waveTime = dur;
    r.enemies = [];
    r.spawns = [];
    r.projectiles = [];
    r.enemyProjs = [];
    r.drops = [];
    r.shrapnels = [];
    r.ward = null;
    r.runes = [];
    r.trees = [];
    r.slashes = [];
    r.lightnings = [];
    r.spawnTimer = 0.35;
    r.runeTimer = 9;

    r.afterimages = [];
    r.spriteVfx = [];
    r.vignetteAlpha = 0;
    const eff = getEffectiveStats(r);
    r.player.x = ISLAND_CX;
    r.player.y = ISLAND_CY;
    r.camera.x = ISLAND_CX;
    r.camera.y = ISLAND_CY;
    r.player.hp = eff.maxHp;
    r.player.mp = r.player.maxMp;
    r.player.invuln = 0.6;
    r.player.stunned = 0;
    r.player.rooted = 0;
    r.player.ccGrace=0; r.eliteSent=false;r.combatStats=null;
    Object.assign(r.player,{z:0,vz:0,sphereCd:0,jumpCd:0,hurtFlash:0,atkAnim:0,vx:0,vy:0});r.hitStop=0;r.camera.shake=0;
    r.player.skillCds = [0, 0, 0];
    r.player.blinkCd = 0;
    document.getElementById('liveLevelUpBar').classList.add('hidden');document.getElementById('liveLvlOptions').replaceChildren();
    joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0;
    aimJoy.active = false; aimJoy.id = null; aimJoy.dx = 0; aimJoy.dy = 0;
    renderHudItemsBar(r);
    setTimeout(() => { if (run === r && screen === 'WAVE' && r.pendingTalents > 0) openMidWaveTalent(r); }, 120);
    // Spawn Squad Teammates (Brawl Stars 1-4 Player Co-op)
    r.allies = squadMembers.map((sm, idx) => {
      const ah = HEROES.find(h => h.id === sm.heroId) || HEROES[(idx + 1) % HEROES.length];
      const ang = (idx / Math.max(1, squadMembers.length)) * Math.PI * 2 + 0.7;
      const aMaxHp = Math.round((ah.base.maxHp + (r.wave - 1) * 18) * 1.15);
      return {
        hero: ah, name: sm.name, peerId: sm.peerId || null, color: SQUAD_COLORS[idx + 1] || '#38bdf8',
        x: ISLAND_CX + Math.cos(ang) * 78, y: ISLAND_CY + Math.sin(ang) * 78,
        vx: 0, vy: 0, r: 20, facing: 1, z: 0, vz: 0,
        hp: aMaxHp, maxHp: aMaxHp, downTimer: 0,
        atkCd: 0.4, skillCd: 3.5 + idx * 1.2, flash: 0
      };
    });
    r.player.aeonUsed = false; r.player.quillDmgAcc = 0;
    r.player.buffs = { bladefury: 0, satanic: 0, manashield: 0, warpath: 0, bkb: 0, call: 0, aim: 0, pstrike: 0, coup: 0, omni: 0, omniTimer: 0, omniHits: 0, runeType: null, runeTimer: 0 };
    r.player.maxMp=100+hasItem(r,'aether_lens')*65+hasItem(r,'bloodstone')*50+hasItem(r,'octarine_core')*50+hasItem(r,'aghanim')*35;r.player.mp=r.player.maxMp;
    // Spawn Destructible Ancient Shrines (Brotato Trees equivalent, cohesive dark temple look)
    const treeCount = 4 + Math.min(4, Math.floor(w / 3));
    for (let i = 0; i < treeCount; i++) {
      const pt = ARENA_TERRAIN.pickSafePoint(ISLAND_CX, ISLAND_CY, 250);
      const cRoll = Math.random();
      const chestType = cRoll < 0.36 ? 'mana' : (cRoll < 0.72 ? 'hp' : (cRoll < 0.90 ? 'gold' : 'crate'));
      r.trees.push({ x: pt.x, y: pt.y, r: 22, hp: 24 + w * 10, maxHp: 24 + w * 10, flash: 0, chestType });
    }

    // Spawn ROSHAN on waves 5, 10, 15, 20... OR on final wave of Campaign Boss Stages (every 5th stage)
    const isCampBossWave = (r.mode === 'campaign' && r.stageMeta && r.stageMeta.isBoss && w === r.stageMeta.waves);
    r.bossHere=(r.mode!=='campaign'&&w%5===0)||!!isCampBossWave;wavePlan(r);
    if (r.bossHere) {
      queueSpawn(r, 'roshan', ISLAND_CX, ISLAND_CY - 360);
      SFX.roshan();
      showToast(`باس • ${overlords[lordId(r)]}`);
    } else if (r.mode === 'campaign' && w === 1 && r.stageMeta) {
      showToast(`${r.stageMeta.title}  •  ${r.roundName}`);
    }
    if(!r.bossHere&&w>1)showToast(`موج ${w} • ${r.roundName}`);

    hideAllOverlays();
    document.getElementById('hud').classList.remove('hidden');
    buildSkillBar(r);
    buildWeaponDock(r);
    if (netRole === 'host') {
      for (const entry of Object.values(netConns)) {
        if (entry.conn && entry.conn.open) try { entry.conn.send({ type: 'start', wave: r.wave, heroId: r.hero.id }); } catch (_) {}
      }
    }
    updateHUD(r);
  }

  function pickTacticalSpawnPoint(px, py, minR = 230, maxR = 520) {
    for (let tries = 0; tries < 30; tries++) {
      const x = ARENA_PAD + 44 + Math.random() * (ARENA_W - (ARENA_PAD + 44) * 2);
      const y = ARENA_PAD + 44 + Math.random() * (ARENA_H - (ARENA_PAD + 44) * 2);
      const d = Math.hypot(x - px, y - py);
      if (d < minR || d > maxR) continue;
      return { x, y };
    }
    return ARENA_TERRAIN.pickSafePoint(px, py, 200);
  }

  function queueSpawn(r, kind, x, y) {
    if (x === undefined) {
      const pt = pickTacticalSpawnPoint(r.player.x, r.player.y, 380, 720);
      x = pt.x; y = pt.y;
    }
    if(kind==='roshan'||r.spawns.length+r.enemies.length<84)r.spawns.push({kind,x:clamp(x,119,1513),y:clamp(y,119,1513),timer:.87,maxTimer:.87});
  }

  function spawnEnemyNow(r, kind, x, y) {
    const w = r.wave;
    // Real escalating difficulty: Danger 0 = solid challenge, Danger 3 = brutal survival!
    const campStage = (r.mode === 'campaign' && r.stageNum) ? r.stageNum : 0;
    const campHpMul=campStage?.8+campStage*.021:1;
    const campDmgMul=campStage?.83+campStage*.011:1;
    const campSpdAdd = campStage > 0 ? Math.min(58, campStage * 0.58) : 0;
    const dMul = (1 + dangerLevel * 0.45) * getSquadDiffMult();
    const hpScale = (1 + (w - 1) * 0.48 + Math.pow(Math.max(0, w - 5), 1.45) * 0.16) * dMul * campHpMul;
    const dmgScale = (1 + (w - 1) * 0.28 + Math.max(0, w - 6) * 0.14) * dMul * campDmgMul;
    const spdBonus = Math.min(95, (w - 1) * 3.4 + dangerLevel * 14 + campSpdAdd);
    const defs = {
      slime:         { r: 22, hp: 20,  speed: 118, dmg: 8,  color: '#38bdf8', gold: 2, xp: 3 },
      melee:         { r: 23, hp: 26,  speed: 116, dmg: 10, color: '#c2410c', gold: 2, xp: 3 },
      kobold:        { r: 18, hp: 16,  speed: 182, dmg: 8,  color: '#eab308', gold: 2, xp: 2 },
      ranged:        { r: 22, hp: 22,  speed: 88,  dmg: 11, color: '#9333ea', gold: 3, xp: 4, shootCd: 2.0 },
      rooter:        { r: 24, hp: 34,  speed: 96,  dmg: 10, color: '#22c55e', gold: 4, xp: 5, shootCd: 3.5 },
      healer:        { r: 25, hp: 40,  speed: 82,  dmg: 9,  color: '#4ade80', gold: 5, xp: 6, healCd: 4.0 },
      stunner:       { r: 28, hp: 62,  speed: 98,  dmg: 15, color: '#f59e0b', gold: 5, xp: 7, slamCd: 3.6 },
      charger:       { r: 29, hp: 56,  speed: 106, dmg: 16, color: '#be123c', gold: 5, xp: 6, chargeCd: 2.7 },
      catapult:      { r: 32, hp: 82,  speed: 66,  dmg: 17, color: '#78716c', gold: 6, xp: 8, shootCd: 2.6 },
      blinker:       { r: 24, hp: 48,  speed: 145, dmg: 15, color: '#c084fc', gold: 6, xp: 8, blinkCd: 4.2 },
      infernal:      { r: 36, hp: 145, speed: 92,  dmg: 22, color: '#ea580c', gold: 9, xp: 12 },
      warlord:       { r: 30, hp: 115, speed: 125, dmg: 20, color: '#dc2626', gold: 8, xp: 10, shootCd: 2.8 },
      // v9.1 New Campaign Weird Creatures
      splitter:      { r: 26, hp: 46,  speed: 112, dmg: 12, color: '#14b8a6', gold: 5, xp: 6 },
      venom_spider:  { r: 22, hp: 38,  speed: 156, dmg: 13, color: '#84cc16', gold: 5, xp: 6 },
      shield_brute:  { r: 32, hp: 110, speed: 84,  dmg: 18, color: '#64748b', gold: 7, xp: 9 },
      lava_bomber:   { r: 25, hp: 52,  speed: 148, dmg: 22, color: '#f97316', gold: 7, xp: 9 },
      void_stalker:  { r: 26, hp: 92,  speed: 162, dmg: 21, color: '#a855f7', gold: 9, xp: 11, blinkCd: 3.0 },
      wisp:{r:18,hp:17,speed:152,dmg:8,color:'#6efaff',gold:3,xp:3},
      brood:{r:24,hp:53,speed:0,dmg:5,color:'#eb69cf',gold:6,xp:6},
      mimic:{r:23,hp:54,speed:137,dmg:0,color:'#ffdc72',gold:13,xp:7},
      herald:{r:25,hp:56,speed:93,dmg:12,color:'#fb4343',gold:6,xp:6},
      roshan:        { r: 62, hp: 720 * (1 + (Math.max(1, w) / 5 - 1) * 0.85) * (campStage > 0 ? campHpMul * 0.85 : 1), speed: 104, dmg: 24, color: '#7f1d1d', gold: 40, xp: 45, shootCd: 2.2, slamCd: 4.2 }
    };
    const biome = getBiomeAt(x, y);

    const d = defs[kind] || defs.melee;
    const elite=r.roundType===5&&!r.eliteSent&&kind!=='roshan'&&!r.bossHere;
    if(elite)r.eliteSent=true;
    const finalHp=Math.round(d.hp*(kind==='roshan'?dMul:hpScale)*(elite?2.15:1));
    r.enemies.push({
      kind, elite, biome: biome === 'center' ? 'rabite' : biome, x, y, vx: 0, vy: 0, r: d.r*(elite?1.34:1),
      hp: finalHp, maxHp: finalHp,
      speed: d.speed + spdBonus,
      dmg: Math.round(d.dmg*dmgScale/Math.sqrt(getSquadDiffMult())*(elite?1.19:1)),
      color: d.color, gold: Math.max(1,Math.round(d.gold*(elite?2.5:r.roundType===1||r.roundType===6?.76:1))), xp: d.xp,
      facing: 1, phase: Math.random() * 6, flash: 0, slow: 0, stun: 0,
      shootTimer: (d.shootCd || 2.4) * (0.55 + Math.random() * 0.55),
      shootCd: d.shootCd || 2.4,
      chargeTimer: d.chargeCd || 2.8, chargePrep: 0, chargeDash: 0, chargeAng: 0,
      slamCd: d.slamCd || 4.2, slamTimer: 0,
      healTimer: (d.healCd || 4.0) * (0.6 + Math.random() * 0.5), healCd: d.healCd || 4.0,
      blinkTimer: (d.blinkCd || 4.2) * (0.5 + Math.random() * 0.5), blinkCd: d.blinkCd || 4.2,
      bossPhase: kind === 'roshan' ? 1 : 0,
      reincarnating: 0
    });
  }

  /* ================= DAMAGE & COMBAT HELPERS ================= */
  function addText(r, x, y, txt, color = '#fff', size = 14) {
    if(lite&&r.texts.length>10&&size<16)return;const life=size>=18?.63:.48;r.texts.push({x,y,vy:-52,txt,color,size,life,maxLife:life});
  }

  function addParticles(r, x, y, color, count = 6, spd = 120) {
    count=Math.min(Math.ceil(count*(lite?.42:.8)),(lite?28:72)-r.particles.length);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (0.35 + Math.random() * 0.75) * spd;
      r.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.5 + Math.random() * 3.5, color, life: 0.35 + Math.random() * 0.25, maxLife: 0.6 });
    }
  }

  function damageEnemy(r, e, rawDmg, critChance, critMul, kb = 0, srcX = r.player.x, srcY = r.player.y, opts = {}) {
    if (e.hp <= 0 || e.reincarnating > 0) return;
    const eff = r.combatStats||getEffectiveStats(r);
    const ddMul = (r.player.buffs.runeType === 'dd' && r.player.buffs.runeTimer > 0) ? 2 : 1;
    const totalCrit = Math.min(100, Math.max(0, critChance + eff.crit));
    const isCrit = Math.random() * 100 < totalCrit;
    const finalCritMul = (r.player.buffs.coup > 0) ? 4.5 : critMul;
    let itemMul = 1;
    if (hasItem(r, 'desolator') > 0) itemMul *= 1.25;
    if (e.veiled > 0) itemMul *= 1.22;
    if (e.petrified > 0) itemMul *= 1.45;
    if (hasItem(r, 'skadi') > 0) e.slow = Math.max(e.slow || 0, 2.5);
    if(e.kind==='shield_brute'&&e.hp>e.maxHp*.62&&!opts.isSkill)itemMul*=.72;
    let dmg = Math.max(1, Math.round(rawDmg * (1 + eff.dmgPct / 100) * ddMul * itemMul * (isCrit ? finalCritMul : 1)));
    if (!opts.noProcs && hasItem(r, 'mkb') > 0 && Math.random() < 0.35) {
      dmg += 45 * hasItem(r, 'mkb');
      addText(r, e.x, e.y - 34, '+45 PIERCE', '#fde047', 12);
    }
    if (!opts.noProcs && !opts.isSkill && hasItem(r, 'battle_fury') > 0 && (r.hero.id === 'axe' || r.hero.id === 'bristle')) {
      const cDmg = Math.round(dmg * 0.45);
      for (const oe of r.enemies) {
        if (oe !== e && Math.hypot(oe.x - e.x, oe.y - e.y) < 130) damageEnemy(r, oe, cDmg, 0, 1.5, 15, e.x, e.y, { noProcs: true });
      }
    }
    if (!opts.noProcs && hasItem(r, 'abyssal') > 0 && e.kind !== 'roshan' && Math.random() < 0.18) {
      e.stun = Math.max(e.stun || 0, 1.0);
      addText(r, e.x, e.y - 28, '⚡ BASH!', '#c084fc', 13);
    }
    if (opts.isSkill && hasItem(r, 'octarine_core') > 0) {
      r.player.hp = Math.min(eff.maxHp, r.player.hp + Math.max(1, Math.round(Math.min(e.hp,dmg)*.12)));
    }

    e.hp -= dmg;
    e.flash = 0.09;
    r.totalDamage += Math.min(dmg,Math.max(0,e.hp+dmg));
    if (isCrit) spawnPixelVfx(r, 'crit', e.x, elevY(e.x, e.y) - 10, Math.max(96, e.r * 3.6), 0.34, Math.random() * 6.28);
    else if(!opts.noProcs&&e.hp>0&&r.spriteVfx.length<12)spawnPixelVfx(r,'spark',e.x,e.y-17,68,.16);

    if (opts.slow) e.slow = Math.max(e.slow, 2.2);
    if (opts.stun && e.kind !== 'roshan' && Math.random() < opts.stun) e.stun = Math.max(e.stun, 0.7);

    // Knockback (Roshan immune)
    if (kb > 0 && e.kind !== 'roshan') {
      const ang = Math.atan2(e.y - srcY, e.x - srcX);
      e.vx += Math.cos(ang) * kb * 14;
      e.vy += Math.sin(ang) * kb * 14;
    }

    // Life Steal (Brotato cap 10/s)
    if (eff.lifeSteal > 0 && r.player.lsCd <= 0 && Math.random() * 100 < eff.lifeSteal) {
      r.player.hp = Math.min(eff.maxHp, r.player.hp + 1);
      r.player.lsCd = 0.1;
    }

    // Mjollnir / Zeus chain lightning proc
    if (eff.chainProc > 0 && !opts.noChain&&!opts.noProcs && Math.random()*100<Math.min(60,eff.chainProc)) {
      let nearest = null, nd = 220;
      for (const o of r.enemies) {
        if (o === e || o.hp <= 0) continue;
        const d = Math.hypot(o.x - e.x, o.y - e.y);
        if (d < nd) { nd = d; nearest = o; }
      }
      if (nearest) {
        r.lightnings.push({ x1: e.x, y1: e.y, x2: nearest.x, y2: nearest.y, life: 0.22, color: '#38bdf8' });
        spawnPixelVfx(r, 'vfx_thunder_splash', nearest.x, elevY(nearest.x, nearest.y) - 14, 130, 0.38);
        damageEnemy(r, nearest, 10 + eff.elemDmg * 1.1, 5, 1.8, 0, e.x, e.y, { noChain: true });
      }
    }

    if (isCrit) {
      SFX.crit();

      r.camera.shake = Math.max(r.camera.shake, 3.5);
      addText(r, e.x, e.y - e.r*1.89 - 8, `${dmg}!`, r.player.buffs.coup > 0 ? '#fb7185' : '#facc15', 18);
    } else {
      addText(r, e.x + (Math.random() - 0.5) * 14, e.y - e.r*1.86 - 6, `${dmg}`, '#f3f4f6', 13);
    }

    if (e.hp <= 0) {
      if (e.kind === 'roshan' && e.bossPhase === 1) {
        e.hp = 1;
        e.bossPhase = 2;
        e.reincarnating = 2.3;
        e.slamTimer = 0;
        e.shootTimer=1.6;
        r.camera.shake = 14;
        SFX.ult();
        spawnPixelVfx(r, 'vfx_holy_pillar', e.x, elevY(e.x, e.y) - 24, 280, 1.2);
        e.wind=0;
        showToast(`${overlords[lordId(r)]} • فاز دوم`);
      } else {
        killEnemy(r, e);
      }
    }
  }

  function killEnemy(r, e) {
    r.kills++;
    const eff = r.combatStats||getEffectiveStats(r);
    const bsCnt = hasItem(r, 'bloodstone');
    if (bsCnt > 0) {
      r.player.mp = Math.min(r.player.maxMp, r.player.mp + 5 * bsCnt);
      r.player.hp = Math.min(eff.maxHp, r.player.hp + 3 * bsCnt);
    }
    death(r,e);

    // Drops: Gold coins + separate Brotato-style Green XP Gems on the ground!
    if (r.drops.length < 240) {
    const count=e.kind==='roshan'?5:1,valEach=Math.floor(e.gold/count);

      for (let i = 0; i < count; i++) {
        r.drops.push({
          type: 'gold',
          x: e.x + (Math.random() - 0.5) * 28,
          y: e.y + (Math.random() - 0.5) * 28,
          val:valEach+(i===0?e.gold-valEach*count:0)
        });
      }
      const xpCount = e.kind === 'roshan' ? 8 : (e.xp >= 12 ? 2 : 1);
      const xpEach = Math.max(2, Math.round((e.xp || 4) / xpCount));
      for (let i = 0; i < xpCount; i++) {
        r.drops.push({
          type: 'xp',
          x: e.x + (Math.random() - 0.5) * 32,
          y: e.y + (Math.random() - 0.5) * 32,
          val: xpEach
        });
      }
    }

    if(e.kind==='infernal')r.hazards.push({x:e.x,y:e.y,r:116,left:.77,damage:e.dmg*1.15});

    // Guaranteed gold/XP from EVERY creep + Clear Mana Orbs & HP Tangos!
    const luckFactor = 1 + Math.max(0, eff.luck) * 0.015;
    if (Math.random() < 0.20 * luckFactor) {
      r.drops.push({ type: 'mana', x: e.x - 12, y: e.y - 8, val: 28, magnet: false });
    }
    if (Math.random() < 0.12 * luckFactor) {
      r.drops.push({ type: 'tango', x: e.x + 12, y: e.y - 6, val: 16 + Math.floor(r.wave * 1.8), magnet: false });
    }

    // Crate drop
    if (e.kind === 'roshan' || Math.random() < 0.018 * luckFactor) {
      r.drops.push({ type: 'crate', x: e.x - 10, y: e.y + 8, magnet: false });
    }

    // Roshan Aegis of the Immortal!
    if (e.kind === 'roshan') {
      r.aegis = true;
      r.camera.shake = 14;
      SFX.waveEnd();
      addText(r, e.x, e.y - 30, '🛡️ AEGIS OF THE IMMORTAL!', '#facc15', 20);
      showToast(`${overlords[lordId(r)]} شکست خورد • جان دوباره گرفتی`);
    }
  }

  function hurtPlayer(r, rawDmg) {
    const p = r.player;
    if(screen!=='WAVE'||p.hp<=0||p.invuln>0||p.buffs.omni>0)return;
    const eff = r.combatStats||getEffectiveStats(r);

    // Dodge check
    if (Math.random() * 100 < eff.dodge) {
      addText(r, p.x, p.y - 26, 'DODGE!', '#38bdf8', 15);
      p.invuln = 0.22;
      return;
    }

    // Crimson Guard flat damage block
    const crimsonCnt = hasItem(r, 'crimson_guard');
    const blockedRaw = Math.max(1, rawDmg - crimsonCnt * 10);
    // Brotato Armor formula: 1 / (1 + armor / 15)
    const mult = eff.armor >= 0 ? (15 / (15 + eff.armor)) : (1 + Math.min(0.6, -eff.armor * 0.05));
    let dmg = Math.max(1, Math.round(blockedRaw * mult));
    // Bristleback passive: -22% incoming damage + auto Quill Spray every 28 dmg taken!
    if (r.hero.id === 'bristle') {
      dmg = Math.max(1, Math.round(dmg * 0.78));
      p.quillDmgAcc = (p.quillDmgAcc || 0) + dmg;
      if (p.quillDmgAcc >= 28) {
        p.quillDmgAcc = 0;
        triggerQuillSpray(r, 1 + (eff.elemDmg || 0) * 0.03);
      }
    }
    // Medusa Mana Shield: absorbs 70% damage using MP!
    if (p.buffs.manashield > 0 && p.mp > 2) {
      const absorb = Math.min(dmg * 0.70, p.mp * 1.6);
      p.mp = Math.max(0, p.mp - absorb / 1.6);
      dmg = Math.max(1, Math.round(dmg - absorb));
    }
    p.hp -= dmg;
    // Aeon Disk Combo Breaker (once per wave below 25% HP)
    if (hasItem(r, 'aeon_disk') > 0 && !p.aeonUsed && p.hp > 0 && p.hp < eff.maxHp * 0.25) {
      p.aeonUsed = true;
      p.invuln = Math.max(p.invuln, 2.5);
      releaseControl(p);
      SFX.ult();
      addText(r, p.x, p.y - 54, '🛡️ AEON DISK!', '#38bdf8', 17);
    }
    // Blade Mail Damage Return (Axe signature combo!)
    const bmCnt = hasItem(r, 'blade_mail');
    if (bmCnt > 0) {
      const retDmg = Math.round(rawDmg * 0.55 * bmCnt) + 14 * bmCnt;
      addParticles(r, p.x, p.y, '#ef4444', 10, 140);
      for (let ei = r.enemies.length - 1; ei >= 0; ei--) {
        const en = r.enemies[ei];
        if (Math.hypot(en.x - p.x, en.y - p.y) < 195) {
          damageEnemy(r, en, retDmg, 0, 1.5, 45, p.x, p.y, { noProcs: true });
        }
      }
      addText(r, p.x, p.y - 44, `🛡️ بازتاب ${retDmg}!`, '#fb7185', 13);
    }
    // Satanic Unholy Rage auto-proc below 35% HP
    if (hasItem(r, 'satanic') > 0 && p.hp > 0 && p.hp < eff.maxHp * 0.35 && (p.satanicCd || 0) <= 0) {
      p.buffs.satanic = 3.5;
      p.satanicCd = 20;
      SFX.ult();
      addParticles(r, p.x, p.y, '#dc2626', 18, 170);
      addText(r, p.x, p.y - 52, '🩸 UNHOLY RAGE!', '#f87171', 16);
    }
    p.invuln=Math.max(p.invuln,.34);
    p.hurtFlash = 0.18;
    r.camera.shake = Math.max(r.camera.shake, 8);
    r.vignetteAlpha = 0.85;
    r.hitStop = 0.025;
    SFX.playerHurt();
    addText(r, p.x, p.y - 24, `-${dmg}`, '#f87171', 17);

    if (p.hp <= 0) {
      if (r.aegis) {
        r.aegis = false;
        p.hp = Math.round(eff.maxHp * 0.65);
        p.invuln = 2.0; releaseControl(p);
        r.camera.shake = 12;
        SFX.ult();
        addParticles(r, p.x, p.y, '#facc15', 26, 220);
        addText(r, p.x, p.y - 34, 'AEGIS REVIVE!', '#facc15', 20);
        showToast('🛡️ Aegis of the Immortal شما را زنده کرد!');
      } else {
        p.hp = 0;
        endRun(r, false);
      }
    }
  }

  /* ================= DOTA 2 ACTIVE SKILLS & BLINK ================= */
  function useJump(r) {
    const p = r.player;
    if (screen !== 'WAVE' || p.z > 2 || p.jumpCd > 0 || p.stunned > 0 || p.rooted > 0) return;
    p.vz = 475;
    p.z = 2;
    p.jumpCd = 0.44;
    // Slight athletic horizontal boost if moving
    let dx = 0, dy = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;
    if (joy.active && (Math.abs(joy.dx) > 0.1 || Math.abs(joy.dy) > 0.1)) { dx = joy.dx; dy = joy.dy; }
    const len = Math.hypot(dx, dy);
    if (len > 0.05) {
      p.x += (dx / len) * 26;
      p.y += (dy / len) * 26;
    }
    p.squashX = 0.84; p.squashY = 1.22;
    SFX.buy();
    r.spriteVfx.push({ kind: 'sprite_dust', x: p.x, y: p.y + 10, radius: 44, life: 0.28, maxLife: 0.28 });
    addParticles(r, p.x, p.y + 8, '#fde68a', 6, 80);
  }

  function useBlink(r,free=false) {
    const p = r.player;
    if ((!free&&p.blinkCd>0) || screen !== 'WAVE' || p.stunned > 0 || p.rooted > 0) return;
    const eff = getEffectiveStats(r);
    const kayaCnt = hasItem(r, 'kaya');
    const blinkCost = free?0:Math.max(10, Math.round(18 * Math.pow(0.88, kayaCnt)));
    if (p.mp < blinkCost) { showToast(`مانا کافی نیست! (${blinkCost} MP)`); return; }
    p.mp -= blinkCost;
    let dx = 0, dy = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;
    if (joy.active && (Math.abs(joy.dx) > 0.1 || Math.abs(joy.dy) > 0.1)) { dx = joy.dx; dy = joy.dy; }
    if (dx === 0 && dy === 0) dx = p.facing;
    const len = Math.hypot(dx, dy) || 1;
    addParticles(r, p.x, p.y, '#38bdf8', 12, 130);
    r.afterimages.push({ x: p.x, y: p.y, facing: p.facing, life: 0.28, maxLife: 0.28, color: '#38bdf8' });
    r.spriteVfx.push({ kind: 'sprite_dust', x: p.x, y: p.y + 8, radius: 56, life: 0.32, maxLife: 0.32 });
    p.x += (dx / len) * 185;
    p.y += (dy / len) * 185;
    ARENA_TERRAIN.resolveCollisions(p, true);

    const last=r.afterimages.at(-1);
    for(let i=1;i<=3;i++)r.afterimages.push({x:last.x+(p.x-last.x)*i/4,y:last.y+(p.y-last.y)*i/4,facing:p.facing,life:.13+.03*i,maxLife:.34});

    r.afterimages.push({ x: p.x, y: p.y, facing: p.facing, life: 0.22, maxLife: 0.22, color: '#38bdf8' });
    r.spriteVfx.push({ kind: 'sprite_dust', x: p.x, y: p.y + 8, radius: 56, life: 0.32, maxLife: 0.32 });
    p.invuln = Math.max(p.invuln, 0.25);
    if(!free)p.blinkCd = 9.5 * (1 - Math.min(0.65, (eff.cdr || 0) / 100));
    addParticles(r, p.x, p.y, '#38bdf8', 14, 150);
    spawnPixelVfx(r, 'void', r.player.x, elevY(r.player.x, r.player.y) - 10, 125, 0.34);
    SFX.blink();
  }

  function triggerQuillSpray(r, power = 1) {
    const p = r.player;
    const rad = 240;
    r.slashes.push({ x: p.x, y: p.y, r: rad, ang: 0, full: true, color: '#fbbf24', life: 0.22, maxLife: 0.22 });
    addParticles(r, p.x, p.y, '#fde047', 16, 230);
    for (let ei = r.enemies.length - 1; ei >= 0; ei--) {
      const en = r.enemies[ei];
      if (Math.hypot(en.x - p.x, en.y - p.y) <= rad + en.r) {
        en.quillStacks = Math.min(12, (en.quillStacks || 0) + 1);
        const qDmg = Math.round((26 + en.quillStacks * 18) * power);
        damageEnemy(r, en, qDmg, 8, 1.8, 35, p.x, p.y, { isSkill: true });
      }
    }
  }

  function useSkill(r, idx) {
    if (screen !== 'WAVE') return;
    const p = r.player;
    if (p.stunned > 0) { showToast('💫 استان شدی! نمی‌تونی لول بزنی'); return; }
    const sk = r.hero.skills[idx];
    if (!sk || p.skillCds[idx] > 0) return;
    if(sk.id==='jump'&&p.rooted>0)return;
    const skCost = Math.max(6, Math.round(sk.mana * Math.pow(0.88, hasItem(r, 'kaya'))));
    if (p.mp < skCost) { showToast(`مانا کافی نیست! (${skCost} MP)`); return; }

    const eff = getEffectiveStats(r);
    p.mp -= skCost;
    const skLv = (r.skillLevels && r.skillLevels[idx]) || 1;
    p.skillCds[idx] = sk.cd * Math.pow(0.88, skLv - 1) * (1 - Math.min(65, eff.cdr || 0) / 100);
    if (idx === 2) SFX.ult(); else SFX.skill();
    if (hasItem(r, 'veil') > 0) {
      for (const en of r.enemies) {
        if (Math.hypot(en.x - p.x, en.y - p.y) < 380) en.veiled = 6.0;
      }
      addParticles(r, p.x, p.y, '#a855f7', 12, 160);
    }

    const power = (1 + (eff.intel || 0) * 0.03 + (eff.elemDmg || 0) * 0.04) * (1 + hasItem(r, 'aghanim') * 0.35) * (1 + (skLv - 1) * 0.32);
    p.atkAnim=.26;
    if (sk.id === 'mystic_snake') {
      const targets = [...r.enemies].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 5);
      let px = p.x, py = p.y, stolen = 0;
      targets.forEach((en, ti) => {
        const sdmg = Math.round((34 + ti * 12) * power);
        r.lightnings.push({ x1: px, y1: py, x2: en.x, y2: en.y, color: '#34d399', life: 0.30, maxLife: 0.30 });
        damageEnemy(r, en, sdmg, 10, 1.8, 30, px, py, { slow: true, isSkill: true });
        px = en.x; py = en.y; stolen += 12;
      });
      if (stolen > 0) {
        p.mp = Math.min(p.maxMp, p.mp + stolen);
        addText(r, p.x, p.y - 44, `+${stolen} MP 🐍`, '#34d399', 15);
      }
      spawnPixelVfx(r, 'vine', p.x, elevY(p.x, p.y) - 10, 140, 0.35);
    } else if (sk.id === 'mana_shield') {
      p.buffs.manashield = 6.5;
      spawnPixelVfx(r, 'vfx_retro_ice', p.x, elevY(p.x, p.y) - 8, 150, 0.42);
      addText(r, p.x, p.y - 46, '🛡️ MANA SHIELD!', '#22d3ee', 16);
    } else if (sk.id === 'stone_gaze') {
      spawnPixelVfx(r, 'eye', p.x, elevY(p.x, p.y) - 80, 250, 0.66);
      r.camera.shake = Math.max(r.camera.shake, 9);
      for (const en of r.enemies) {
        if (Math.hypot(en.x - p.x, en.y - p.y) < 370) {
          if (en.kind !== 'roshan') en.stun = Math.max(en.stun || 0, 2.8);
          en.petrified = 4.5;
          damageEnemy(r, en, Math.round(28 * power), 0, 1.5, 25, p.x, p.y, { isSkill: true });
        }
      }

    } else if (sk.id === 'nasal_goo') {
      spawnPixelVfx(r, 'salts', p.x, elevY(p.x, p.y) - 8, 190, 0.36);
      for (const en of r.enemies) {
        if (Math.hypot(en.x - p.x, en.y - p.y) < 280) {
          en.slow = Math.max(en.slow || 0, 4.0);
          en.veiled = Math.max(en.veiled || 0, 5.0);
          damageEnemy(r, en, Math.round(20 * power), 0, 1.5, 20, p.x, p.y, { isSkill: true });
        }
      }
      addText(r, p.x, p.y - 40, '💚 NASAL GOO!', '#4ade80', 15);
    } else if (sk.id === 'quill_spray') {
      triggerQuillSpray(r, power);
    } else if (sk.id === 'warpath') {
      p.buffs.warpath = 6.5;
      p.warpathTick = 0.2;
      triggerQuillSpray(r, power);
      addText(r, p.x, p.y - 48, '🦔 WARPATH!', '#fb923c', 18);
    } else if (sk.id === 'bladefury') {
      p.buffs.bladefury = 3.2;
      spawnPixelVfx(r, 'vfx_retro_vortex', p.x, elevY(p.x, p.y) - 10, 210, 0.48);
      spawnPixelVfx(r, 'vfx_slash', p.x, elevY(p.x, p.y) - 10, 180, 0.4);
      addText(r, p.x, p.y - 36, 'BLADE FURY!', '#facc15', 16);
    } else if (sk.id === 'ward') {
      r.ward = { x: p.x + 38, y: p.y - 20, r: 96, life: 6.5, tick: 0 };
      addText(r, p.x, p.y - 36, 'HEALING WARD!', '#4ade80', 16);
    } else if (sk.id === 'omni') {
      p.buffs.omni = 1.6;
      p.buffs.omniHits = 7;
      p.buffs.omniTimer = 0;
      spawnPixelVfx(r, 'vfx_holy_pillar', p.x, elevY(p.x, p.y) - 20, 210, 0.52);
      addText(r, p.x, p.y - 38, 'OMNISLASH!', '#fb7185', 19);
    } else if (sk.id === 'call') {
      p.buffs.call = 4.0;
      r.camera.shake = 8;
      spawnPixelVfx(r, 'crown', p.x, elevY(p.x, p.y) - 8, 255, 0.54);
      spawnPixelVfx(r, 'vfx_burst', p.x, elevY(p.x, p.y) - 8, 240, 0.48);
      addParticles(r, p.x, p.y, '#ef4444', 22, 210);
      addText(r, p.x, p.y - 36, "BERSERKER'S CALL!", '#f87171', 16);
    } else if (sk.id === 'helix') {
      r.slashes.push({ x: p.x, y: p.y, r: 145, ang: 0, full: true, color: '#ef4444', life: 0.28, maxLife: 0.28 });
      spawnPixelVfx(r, 'cleave', p.x, elevY(p.x, p.y) - 10, 245, 0.42);
      spawnPixelVfx(r, 'vfx_slash', p.x, elevY(p.x, p.y) - 10, 235, 0.36);
      for (const e of r.enemies) {
        if (Math.hypot(e.x - p.x, e.y - p.y) <= 150 + e.r) {
          damageEnemy(r, e, (34 + eff.meleeDmg * 1.8) * power, 15, 2.0, 22, p.x,p.y,{isSkill:true});
          spawnPixelVfx(r, 'vfx_impact', e.x, elevY(e.x, e.y) - 10, 96, 0.3);
        }
      }
      r.camera.shake = 7;
    } else if (sk.id === 'cull') {
      r.slashes.push({ x: p.x, y: p.y, r: 175, ang: 0, full: true, color: '#fb7185', life: 0.34, maxLife: 0.34 });
      spawnPixelVfx(r, 'vfx_explosion', p.x, elevY(p.x, p.y) - 14, 270, 0.48);
      spawnPixelVfx(r, 'crit', p.x, elevY(p.x, p.y) - 10, 290, 0.46);
      let executed = false;
      for (const e of r.enemies) {
        if (Math.hypot(e.x - p.x, e.y - p.y) <= 185 + e.r) {
          const isExec = (e.hp / e.maxHp) < 0.35 && e.kind !== 'roshan';
          damageEnemy(r, e, isExec ? 9999 : (65 + eff.meleeDmg * 2.5) * power, 35, 2.2, 26, p.x,p.y,{isSkill:true});
          spawnPixelVfx(r, isExec ? 'vfx_explosion' : 'vfx_impact', e.x, elevY(e.x, e.y) - 12, isExec ? 170 : 105, 0.42);
          if (isExec) executed = true;
        }
      }
      if (executed) {
        p.skillCds[idx] *= 0.35;
        addText(r, p.x, p.y - 40, 'CULLING EXECUTE!', '#facc15', 18);
      }
      r.camera.shake = 11;
    } else if (sk.id === 'shrapnel') {
      const t = (!autoAim) ? { x: mouse.wx, y: mouse.wy } : (findNearestEnemy(r, p.x, p.y, 520) || { x: p.x + p.facing * 160, y: p.y });
      r.shrapnels.push({ x: t.x, y: t.y, r: 135, life: 4.5, tick: 0, dmg: (14 + eff.rangedDmg * 0.9) * power });
      spawnPixelVfx(r, 'vfx_explosion', t.x, elevY(t.x, t.y) - 12, 220, 0.5);
      addText(r, t.x, t.y - 28, 'SHRAPNEL!', '#fb923c', 15);
    } else if (sk.id === 'aim') {
      p.buffs.aim = 5.0;
      spawnPixelVfx(r, 'vfx_holy_pillar', p.x, elevY(p.x, p.y) - 16, 185, 0.52);
      addText(r, p.x, p.y - 36, 'TAKE AIM!', '#facc15', 16);
    } else if (sk.id === 'snipe') {
      let target = null, maxHp = -1;
      for (const e of r.enemies) {
        if (e.hp > maxHp) { maxHp = e.hp; target = e; }
      }
      const ang = target ? Math.atan2(target.y - p.y, target.x - p.x) : Math.atan2(mouse.wy - p.y, mouse.wx - p.x);
      spawnPixelVfx(r, 'shot', p.x + Math.cos(ang) * 28, elevY(p.x, p.y) - 12 + Math.sin(ang) * 28, 130, 0.36);
      r.projectiles.push({
        x: p.x, y: p.y, vx: Math.cos(ang) * 1200, vy: Math.sin(ang) * 1200,
        r: 16, color: '#facc15', spriteKey: 'bullet_fire', dmg: (95 + eff.rangedDmg * 3.2) * power,
        isSkill:true,crit:60, critMul: 2.5, kb: 30, pierce: 6, hitIds: new Set(), life: 1.35, trail: []
      });
      addText(r, p.x, p.y - 38, 'ASSASSINATE!', '#facc15', 18);
      r.camera.shake = 9;
    } else if (sk.id === 'arc') {
      let curr = { x: p.x, y: p.y };
      const hit = new Set();
      for (let i = 0; i < 6; i++) {
        let best = null, bd = 340;
        for (const e of r.enemies) {
          if (hit.has(e) || e.hp <= 0) continue;
          const d = Math.hypot(e.x - curr.x, e.y - curr.y);
          if (d < bd) { bd = d; best = e; }
        }
        if (!best) break;
        hit.add(best);
        r.lightnings.push({ x1: curr.x, y1: curr.y, x2: best.x, y2: best.y, life: 0.28, color: '#38bdf8' });
        spawnPixelVfx(r, 'vfx_thunder_strike', best.x, elevY(best.x, best.y) - 38, 175, 0.48);
        spawnPixelVfx(r, 'vfx_thunder_splash', best.x, elevY(best.x, best.y) - 8, 130, 0.42);
        damageEnemy(r, best, (26 + eff.elemDmg * 1.9) * power, 12, 2.0, 6, curr.x, curr.y, { noChain:true,isSkill:true });
        curr = best;
      }
      SFX.zap();
    } else if (sk.id === 'jump') {
      useBlink(r,true);

      spawnPixelVfx(r, 'vfx_thunder_splash', p.x, elevY(p.x, p.y) - 10, 220, 0.48);
      for (const e of r.enemies) {
        if (Math.hypot(e.x - p.x, e.y - p.y) < 210) {
          r.lightnings.push({ x1: p.x, y1: p.y, x2: e.x, y2: e.y, life: 0.26, color: '#fde047' });
          spawnPixelVfx(r, 'vfx_thunder_strike', e.x, elevY(e.x, e.y) - 36, 165, 0.45);
          damageEnemy(r, e, (20 + eff.elemDmg * 1.4) * power, 10, 2.0, 20, p.x, p.y, { slow: true, noChain:true,isSkill:true });
        }
      }
    } else if (sk.id === 'wrath') {
      r.camera.shake = 14;
      addText(r, p.x, p.y - 40, "THUNDERGOD'S WRATH!", '#38bdf8', 20);
      spawnPixelVfx(r, 'vfx_thunder_splash', p.x, elevY(p.x, p.y) - 12, 260, 0.54);
      for (const e of [...r.enemies]) {
        if(r.lightnings.length<(lite?8:17))r.lightnings.push({ x1: e.x, y1: e.y - 280, x2: e.x, y2: e.y, life: 0.38, color: '#fde047' });
        spawnPixelVfx(r, 'vfx_thunder_strike', e.x, elevY(e.x, e.y) - 52, 240, 0.58);
        spawnPixelVfx(r, 'vfx_thunder_splash', e.x, elevY(e.x, e.y) - 8, 150, 0.48);
        damageEnemy(r, e, (52 + eff.elemDmg * 2.8) * power, 18, 2.1, 10, p.x, p.y, { noChain:true,isSkill:true });
      }
    } else if (sk.id === 'stifle') {
      const t = autoAim ? findNearestEnemy(r, p.x, p.y, 480) : null;
      const baseAng = t ? Math.atan2(t.y - p.y, t.x - p.x) : Math.atan2(mouse.wy - p.y, mouse.wx - p.x);
      spawnPixelVfx(r, 'vfx_retro_ice', p.x + Math.cos(baseAng) * 24, elevY(p.x, p.y) - 10 + Math.sin(baseAng) * 24, 120, 0.32, baseAng);
      for (const off of [-0.22, 0, 0.22]) {
        const a = baseAng + off;
        r.projectiles.push({
          x: p.x, y: p.y, vx: Math.cos(a) * 820, vy: Math.sin(a) * 820,
          r: 11, color: '#22d3ee', spriteKey: 'bullet_frost', dmg: (22 + eff.meleeDmg * 1.3) * power,
          crit: 35, critMul: 2.6, kb: 8, pierce: 1, slow: true, hitIds: new Set(), life: 0.95, trail: []
        });
      }
    } else if (sk.id === 'pstrike') {
      useBlink(r);
      p.buffs.pstrike = 4.0;
      spawnPixelVfx(r, 'vfx_retro_void', p.x, elevY(p.x, p.y) - 12, 195, 0.45);
      addText(r, p.x, p.y - 36, 'PHANTOM STRIKE!', '#22d3ee', 16);
    } else if (sk.id === 'coup') {
      p.buffs.coup = 5.0;
      spawnPixelVfx(r, 'vfx_retro_void', p.x, elevY(p.x, p.y) - 12, 225, 0.5);
      spawnPixelVfx(r, 'vfx_retro_shatter', p.x, elevY(p.x, p.y) - 12, 200, 0.45);
      addText(r, p.x, p.y - 38, 'COUP DE GRÂCE!', '#fb7185', 19);
    }
  }

  function findNearestEnemy(r, x, y, maxRange) {
    let best = null, bd = maxRange*maxRange;
    for (const e of r.enemies) {
      if (e.hp <= 0) continue;
      const d = (e.x-x)**2+(e.y-y)**2;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  /* ================= MAIN UPDATE LOOP ================= */
  function updateWave(r, dt) {
    netSyncTimer += dt;
    if (netRole === 'guest') {
      r.elapsedTime+=dt;
      if (netSyncTimer >= 0.04) { netSyncTimer = 0; sendGuestInput(); }
      return;
    }
    if (netRole === 'host' && netSyncTimer >= 0.05) {
      netSyncTimer = 0;
      broadcastHostState(r);
    }
    r.elapsedTime += dt;
    r.vignetteAlpha = Math.max(0, r.vignetteAlpha - dt * 2.2);
    if (r.hitStop > 0) {
      r.hitStop -= dt;
      return;
    }
    const p = r.player;
    const eff = getEffectiveStats(r);
    r.combatStats=eff;

    for (let i = r.spriteVfx.length - 1; i >= 0; i--) {
      r.spriteVfx[i].life -= dt;
      if (r.spriteVfx[i].life <= 0) r.spriteVfx.splice(i, 1);
    }
    for (let i = r.afterimages.length - 1; i >= 0; i--) {
      r.afterimages[i].life -= dt;
      if (r.afterimages[i].life <= 0) r.afterimages.splice(i, 1);
    }
    p.atkAnim = Math.max(0, p.atkAnim - dt);
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);
    if (p.buffs.bladefury > 0) p.spinAngle += dt * 19;

    // Wave countdown
    r.waveTime -= dt;
    if (r.waveTime <= 0) {
      r.combatStats=null;finishWave(r);
      return;
    }

    // Cooldowns & Mana Regen
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);
    p.lsCd = Math.max(0, p.lsCd - dt);
    p.blinkCd = Math.max(0, p.blinkCd - dt);
    tickControl(p,dt);

    for (let i = 0; i < 3; i++) p.skillCds[i] = Math.max(0, p.skillCds[i] - dt);

    // Scarce mana: forces picking up Blue Mana Orbs & Mana Chests!
    const manaRegen = 1.15 + (eff.intel || 0) * 0.10 + (p.buffs.runeType === 'regen' && p.buffs.runeTimer > 0 ? 14 : 0);
    p.mp = Math.min(p.maxMp, p.mp + manaRegen * dt);

    // HP Regen (Brotato formula)
    if (eff.hpRegen > 0 || (p.buffs.runeType === 'regen' && p.buffs.runeTimer > 0)) {
      const hps = (eff.hpRegen > 0 ? (0.2 + (eff.hpRegen - 1) * 0.14) : 0) + (p.buffs.runeType === 'regen' && p.buffs.runeTimer > 0 ? 10 : 0);
      p.regenTimer += hps * dt;
      if (p.regenTimer >= 1) {
        const heal = Math.floor(p.regenTimer);
        p.regenTimer -= heal;
        if (p.hp < eff.maxHp) p.hp = Math.min(eff.maxHp, p.hp + heal);
      }
    }

    // Buff timers
    const b = p.buffs;
    for (const k of ['bladefury', 'call', 'aim', 'pstrike', 'coup', 'runeTimer']) {
      if (b[k] > 0) b[k] = Math.max(0, b[k] - dt);
    }
    if (b.runeTimer <= 0) b.runeType = null;

    // Blade Fury active tick
    if (b.bladefury > 0) {
      b.bfTick = (b.bfTick || 0) - dt;
      if (b.bfTick <= 0) {
        b.bfTick = 0.2;
        SFX.slash();
        spawnPixelVfx(r, 'vfx_retro_vortex', p.x, elevY(p.x, p.y) - 10, 195, 0.28, p.spinAngle);
        for (const e of r.enemies) {
          if (Math.hypot(e.x - p.x, e.y - p.y) <= 92 + e.r) {
            damageEnemy(r, e, 16 + eff.meleeDmg * 1.1, 10, 1.9, 6, p.x, p.y);
          }
        }
      }
    }

    // Omnislash active leaps
    if (b.omni > 0) {
      b.omni = Math.max(0, b.omni - dt);
      b.omniTimer -= dt;
      if (b.omniTimer <= 0 && b.omniHits > 0) {
        b.omniTimer = 0.19;
        b.omniHits--;
        const t = findNearestEnemy(r, p.x, p.y, 440);
        if (t) {
          r.lightnings.push({ x1: p.x, y1: p.y, x2: t.x, y2: t.y, life: 0.18, color: '#facc15' });
          r.afterimages.push({ x: p.x, y: p.y, facing: p.facing, life: 0.3, maxLife: 0.3, color: '#facc15' });
          p.x = t.x + (Math.random() - 0.5) * 34;
          p.y = t.y + (Math.random() - 0.5) * 34;
          ARENA_TERRAIN.resolveCollisions(p, true);
          p.atkAnim = 0.25; p.atkCombo = 1 - p.atkCombo;
          r.slashes.push({ x: t.x, y: t.y, r: 68, ang: Math.random() * 6, full: false, color: '#facc15', life: 0.22, maxLife: 0.22 });
          spawnPixelVfx(r, 'vfx_slash', t.x, elevY(t.x, t.y) - 10, 155, 0.3, Math.random() * 6.28);
          spawnPixelVfx(r, 'vfx_holy_pillar', t.x, elevY(t.x, t.y) - 26, 170, 0.38);
          damageEnemy(r, t, 36 + eff.meleeDmg * 1.8, 55, 2.3, 10, p.x, p.y);
        }
      }
    }

    // Healing Ward update
    if (r.ward) {
      r.ward.life -= dt;
      const dx = (p.x + 36) - r.ward.x, dy = (p.y - 24) - r.ward.y;
      r.ward.x += dx * Math.min(1, dt * 3.2);
      r.ward.y += dy * Math.min(1, dt * 3.2);
      r.ward.tick -= dt;
      if (r.ward.tick <= 0) {
        r.ward.tick = 0.45;
        const heal = Math.max(2, Math.round(eff.maxHp * 0.045));
        p.hp = Math.min(eff.maxHp, p.hp + heal);
        addText(r, p.x, p.y - 26, `+${heal}`, '#4ade80', 12);
      }
      if (r.ward.life <= 0) r.ward = null;
    }

    // Shrapnel Zones
    for (let i = r.shrapnels.length - 1; i >= 0; i--) {
      const sh = r.shrapnels[i];
      sh.life -= dt;
      sh.tick -= dt;
      if (sh.tick <= 0) {
        sh.tick = 0.42;
        spawnPixelVfx(r, 'vfx_explosion', sh.x + (Math.random()-0.5)*sh.r*1.1, elevY(sh.x, sh.y) - 8 + (Math.random()-0.5)*sh.r*0.7, 118, 0.38);
        for (const e of r.enemies) {
          if (Math.hypot(e.x - sh.x, e.y - sh.y) <= sh.r + e.r) {
            damageEnemy(r, e, sh.dmg, 8, 1.8, 0, sh.x, sh.y, { slow:true,isSkill:true });
          }
        }
      }
      if (sh.life <= 0) r.shrapnels.splice(i, 1);
    }

    // Player Movement
    let mx = 0, my = 0;
    if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) my += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
    if (joy.active) { mx += joy.dx; my += joy.dy; }
    p.jumpCd = Math.max(0, (p.jumpCd || 0) - dt);
    p.satanicCd = Math.max(0, (p.satanicCd || 0) - dt);
    if (p.buffs.satanic > 0) p.buffs.satanic = Math.max(0, p.buffs.satanic - dt);
    if (p.buffs.manashield > 0) p.buffs.manashield = Math.max(0, p.buffs.manashield - dt);
    if (p.buffs.bkb > 0) { p.buffs.bkb = Math.max(0, p.buffs.bkb - dt); releaseControl(p); }
    if (p.buffs.warpath > 0) {
      p.buffs.warpath = Math.max(0, p.buffs.warpath - dt);
      p.warpathTick = (p.warpathTick || 0) - dt;
      if (p.warpathTick <= 0) { p.warpathTick = 1.8; triggerQuillSpray(r, 1 + (eff.elemDmg || 0) * 0.03); }
    }
    // Radiance permanent burn aura
    if (hasItem(r, 'radiance') > 0) {
      p.radTimer = (p.radTimer || 0) - dt;
      if (p.radTimer <= 0) {
        p.radTimer = 0.6;
        const radDmg = Math.round((20 + r.wave * 2.5 + (eff.elemDmg || 0) * 0.5) * hasItem(r, 'radiance'));
        for (let ei = r.enemies.length - 1; ei >= 0; ei--) {
          const en = r.enemies[ei];
          if (Math.hypot(en.x - p.x, en.y - p.y) < 245) damageEnemy(r, en, radDmg, 0, 1.5, 0, p.x, p.y, { noProcs: true, isSkill: true });
        }
      }
    }
    // Dagon 5 auto-zap burst
    if (hasItem(r, 'dagon_5') > 0) {
      p.dagonTimer = (p.dagonTimer ?? 5.5) - dt;
      if (p.dagonTimer <= 0 && r.enemies.length > 0) {
        p.dagonTimer = 5.5;
        let tgt=null; for(const foe of r.enemies)if(foe.hp>0&&!(foe.reincarnating>0)&&(!tgt||foe.hp>tgt.hp)&&Math.hypot(foe.x-p.x,foe.y-p.y)<480)tgt=foe;
        if (tgt) {
          const dd = Math.round((145 + (eff.intel || 0) * 5) * hasItem(r, 'dagon_5'));
          r.lightnings.push({ x1: p.x, y1: p.y - 12, x2: tgt.x, y2: tgt.y, color: '#ef4444', life: 0.35, maxLife: 0.35 });
          damageEnemy(r, tgt, dd, 15, 2.0, 40, p.x, p.y, { isSkill: true });
          addText(r, tgt.x, tgt.y - 38, `⚡ DAGON ${dd}!`, '#f87171', 15);
        }
      }
    }
    // Scythe of Vyse (Hex) auto-stun
    if (hasItem(r, 'hex') > 0) {
      p.hexTimer = (p.hexTimer ?? 7.0) - dt;
      if (p.hexTimer <= 0 && r.enemies.length > 0) {
        p.hexTimer = 7.0;
        const tgt = findNearestEnemy(r, p.x, p.y, 440);
        if (tgt && tgt.kind !== 'roshan') {
          tgt.stun = Math.max(tgt.stun || 0, 2.2);
          addText(r, tgt.x, tgt.y - 36, '🐑 HEXED!', '#c084fc', 15);
        }
      }
    }
    // Black King Bar periodic 4s CC immunity
    if (hasItem(r, 'bkb') > 0) {
      p.bkbTimer = (p.bkbTimer ?? 18.0) - dt;
      if (p.bkbTimer <= 0) {
        p.bkbTimer = 18.0;
        p.buffs.bkb = 4.0;releaseControl(p);
        addText(r, p.x, p.y - 52, '✨ BKB ACTIVE!', '#facc15', 16);
      }
    }
    // Aether Lens & Bloodstone bonus Max MP
    p.maxMp = 100 + hasItem(r, 'aether_lens') * 65 + hasItem(r, 'bloodstone') * 50 + hasItem(r, 'octarine_core') * 50 + hasItem(r, 'aghanim') * 35;
    // Refresher Orb periodic skill reset
    if (hasItem(r, 'refresher') > 0) {
      p.refresherTimer = (p.refresherTimer ?? 16) - dt;
      if (p.refresherTimer <= 0) {
        p.refresherTimer = 16;
        p.skillCds = [0, 0, 0];
        p.blinkCd = 0;
        SFX.ult();
        addParticles(r, p.x, p.y, '#4ade80', 18, 160);
        addText(r, p.x, p.y - 46, '⏳ REFRESHER!', '#4ade80', 15);
      }
    }
    // Shiva's Guard periodic frost nova
    if (hasItem(r, 'shiva_guard') > 0) {
      p.shivaTimer = (p.shivaTimer ?? 5.0) - dt;
      if (p.shivaTimer <= 0) {
        p.shivaTimer = 5.0;
        const shDmg = 34 + (eff.intel || 0) * 1.6 + (eff.elemDmg || 0);
        spawnPixelVfx(r, 'vfx_retro_ice', p.x, elevY(p.x, p.y) - 10, 260, 0.45);
        for (let ei = r.enemies.length - 1; ei >= 0; ei--) {
          const en = r.enemies[ei];
          if (Math.hypot(en.x - p.x, en.y - p.y) < 250) {
            damageEnemy(r, en, shDmg, 0, 1.5, 40, p.x, p.y, { slow: true, isSkill: true });
          }
        }
      }
    }
    const prevX = p.x, prevY = p.y;
    const prevElev = ARENA_TERRAIN.getElevation(prevX, prevY);
    const wasAirborne = (p.z || 0) > 1;
    if ((p.z || 0) > 0 || (p.vz || 0) > 0) {
      p.z = (p.z || 0) + (p.vz || 0) * dt;
      p.vz = (p.vz || 0) - 1280 * dt;
      if (p.z <= 0) {
        p.z = 0;
        p.vz = 0;
        if (wasAirborne) {
          p.squashX = 1.18; p.squashY = 0.84;
          r.spriteVfx.push({ kind: 'sprite_dust', x: p.x, y: p.y + 10, radius: 46, life: 0.26, maxLife: 0.26 });
        }
      }
    }

    const mlen = Math.hypot(mx, my);
    const moveSpd = 235 * (1 + eff.speed / 100) * ((p.z || 0) > 4 ? 1.14 : 1);
    if (mlen > 0.05 && p.stunned <= 0 && p.rooted <= 0) {
      mx /= Math.max(1, mlen);
      my /= Math.max(1, mlen);
      p.vx = mx * moveSpd;
      p.vy = my * moveSpd;
      const candX = p.x + p.vx * dt;
      const candY = p.y + p.vy * dt;
      p.x=candX;p.y=candY;

      if (Math.abs(mx) > 0.1) p.facing = mx > 0 ? 1 : -1;
      if(p.lastDir!==p.facing){p.turned=r.elapsedTime;p.lastDir=p.facing}
      p.lean += (mx * 0.08 - p.lean) * Math.min(1, dt * 14);
      p.walkPhase += dt * 12;
      if ((p.z || 0) <= 1) {
        p.dustTimer -= dt;
        if (p.dustTimer <= 0) {
          p.dustTimer = 0.32;
          r.spriteVfx.push({ kind: 'sprite_dust', x: p.x, y: p.y + 12, radius: 28, life: 0.24, maxLife: 0.24 });
        }
      }
    } else {
      p.vx = 0; p.vy = 0;
      p.lean *= Math.pow(0.01, dt);
      p.walkPhase += dt * 2.5;
    }
    ARENA_TERRAIN.resolveCollisions(p, true);

    // Squad Teammates AI (move, kite, fight, cast Dota 2 skills, revive when player stands near)
    if (r.allies && r.allies.length) {
      for (let ai = 0; ai < r.allies.length; ai++) {
        const al = r.allies[ai];
        al.flash = Math.max(0, al.flash - dt);
        if (al.downTimer > 0) {
          const distP = Math.hypot(p.x - al.x, p.y - al.y);
          al.downTimer -= dt * (distP < 85 ? 3.5 : 1.0);
          if (al.downTimer <= 0) {
            al.hp = Math.round(al.maxHp * 0.75);
            addParticles(r, al.x, al.y, '#4ade80', 14, 120);
            addText(r, al.x, al.y - 32, `💚 ${al.name} احیا شد!`, '#4ade80', 13);
          }
          continue;
        }
        // Passive ally regen
        al.hp = Math.min(al.maxHp, al.hp + dt * 2.5);
        const nearE = findNearestEnemy(r, al.x, al.y, 480);
        const rem = al.peerId && netConns[al.peerId] ? netConns[al.peerId].input : null;
        if (rem) {
          const rlen = Math.hypot(rem.mx || 0, rem.my || 0);
          if (rlen > 0.05) {
            const aspd = 235;
            al.vx = (rem.mx / Math.max(1, rlen)) * aspd;
            al.vy = (rem.my / Math.max(1, rlen)) * aspd;
            al.x += al.vx * dt; al.y += al.vy * dt;
            if (Math.abs(al.vx) > 10) al.facing = al.vx > 0 ? 1 : -1;
          } else { al.vx = 0; al.vy = 0; }
        } else {
          const angSlot = (ai / r.allies.length) * Math.PI * 2 + r.elapsedTime * 0.35;
          let tx = p.x + Math.cos(angSlot) * 115, ty = p.y + Math.sin(angSlot) * 115;
          if (nearE) {
            const dE = Math.hypot(nearE.x - al.x, nearE.y - al.y);
            const prefDist = (al.hero.id === 'sniper' || al.hero.id === 'zeus') ? 210 : 62;
            if (dE > prefDist + 20) { tx = nearE.x; ty = nearE.y; }
            else if (dE < prefDist - 35) { tx = al.x - (nearE.x - al.x); ty = al.y - (nearE.y - al.y); }
          }
          const adx = tx - al.x, ady = ty - al.y, ad = Math.hypot(adx, ady);
          if (ad > 16) {
            const aspd = 215;
            al.vx = (adx / ad) * aspd; al.vy = (ady / ad) * aspd;
            al.x += al.vx * dt; al.y += al.vy * dt;
            if (Math.abs(al.vx) > 10) al.facing = al.vx > 0 ? 1 : -1;
          } else { al.vx = 0; al.vy = 0; }
        }
        ARENA_TERRAIN.resolveCollisions(al);
        // Ally attack
        al.atkCd -= dt;
        if (nearE && al.atkCd <= 0) {
          const dE = Math.hypot(nearE.x - al.x, nearE.y - al.y);
          const aRange = (al.hero.id === 'sniper' || al.hero.id === 'zeus') ? 380 : 120;
          if (dE <= aRange) {
            al.atkCd = al.hero.id === 'sniper' ? 0.55 : 0.68; al.swingAt=r.elapsedTime;al.facing=nearE.x>al.x?1:-1;
            const aDmg = Math.round((14 + r.wave * 4.5) * (1 + (eff.dmgPct || 0) * 0.004));
            if (al.hero.id === 'sniper' || al.hero.id === 'zeus') {
              const ang = Math.atan2(nearE.y - al.y, nearE.x - al.x);
              r.projectiles.push({
                x: al.x, y: al.y, vx: Math.cos(ang) * 680, vy: Math.sin(ang) * 680,
                dmg: aDmg, crit: 12, critMul: 1.8, kb: 40, pierce: 1, life: 0.9, r: 7,
                color: al.hero.id === 'zeus' ? '#38bdf8' : '#facc15',
                spriteKey: al.hero.id === 'zeus' ? 'bullet_frost' : 'bullet_gold',
                hitIds:new Set(),trail:[]
              });
            } else {
              damageEnemy(r, nearE, aDmg, 15, 2.0, 55, al.x, al.y);
              r.slashes.push({ x: nearE.x, y: nearE.y, ang: Math.atan2(nearE.y - al.y, nearE.x - al.x), r: 58, color: al.color, life: 0.16, maxLife: 0.16 });
            }
          }
        }
        // Ally signature Dota 2 skill
        al.skillCd -= dt;
        if (nearE && al.skillCd <= 0) {
          al.skillCd = 6.5;
          const sDmg = Math.round(28 + r.wave * 8);
          if (al.hero.id === 'zeus') {
            spawnPixelVfx(r, 'vfx_thunder_strike', nearE.x, elevY(nearE.x, nearE.y) - 24, 150, 0.36);
            damageEnemy(r, nearE, sDmg * 1.3, 10, 1.8, 40, al.x, al.y);
          } else if (al.hero.id === 'axe') {
            spawnPixelVfx(r, 'vfx_explosion', al.x, elevY(al.x, al.y) - 6, 170, 0.36);
            for (const en of r.enemies) if (Math.hypot(en.x - al.x, en.y - al.y) < 165) damageEnemy(r, en, sDmg, 10, 1.8, 90, al.x, al.y);
          } else {
            spawnPixelVfx(r, 'vfx_retro_vortex', al.x, elevY(al.x, al.y) - 8, 150, 0.35);
            for (const en of r.enemies) if (Math.hypot(en.x - al.x, en.y - al.y) < 140) damageEnemy(r, en, sDmg, 20, 2.2, 60, al.x, al.y);
          }
        }
        // Enemies can hurt allies on contact
        for (let ei = 0; ei < r.enemies.length; ei++) {
          const en = r.enemies[ei];
          if (en.hp>0&&en.stun<=0&&en.kind!=='mimic'&&en.kind!=='brood'&&Math.hypot(en.x - al.x, en.y - al.y) < en.r + al.r && al.flash <= 0) {
            al.hp -= Math.max(2, Math.round(en.dmg * 0.55));
            al.flash = 0.45;
            if (al.hp <= 0) { al.hp = 0; al.downTimer = 10; addText(r, al.x, al.y - 28, `💀 ${al.name} افتاد! نزدیک شو`, '#fb7185', 13); }
            break;
          }
        }
      }
    }

    // Camera smooth follow
    r.camera.x += (p.x - r.camera.x) * Math.min(1, dt * 8);
    r.camera.y += (p.y - r.camera.y) * Math.min(1, dt * 8);
    const limitX=Math.min(ISLAND_CX,vw/camZoom*.5),limitY=Math.min(ISLAND_CY,vh/camZoom*.5);
    r.camera.x=clamp(r.camera.x,limitX,ARENA_W-limitX);r.camera.y=clamp(r.camera.y,limitY,ARENA_H-limitY);
    r.camera.shake=reduce?0:Math.max(0,r.camera.shake-dt*32);
    mouse.wx = r.camera.x - (vw / camZoom) / 2 + mouse.x / camZoom;
    mouse.wy = r.camera.y - (vh / camZoom) / 2 + mouse.y / camZoom;

    // Floating 6 Weapons AI & Firing
    const nW = r.weapons.length;
    for (let i = 0; i < nW; i++) {
      const w = r.weapons[i];
      const slotAng = (i / Math.max(1, nW)) * Math.PI * 2 + (nW === 1 ? 0 : -Math.PI / 2);
      const wx = p.x + Math.cos(slotAng) * 34;
      const wy = p.y + Math.sin(slotAng) * 30;
      w.wx = wx; w.wy = wy;
      w.recoil = Math.max(0, w.recoil - dt * 5);
      w.cdLeft = Math.max(0, w.cdLeft - dt);

      const hgMult = 1 + Math.floor(ARENA_TERRAIN.getElevation(p.x, p.y)) * 0.12;
      const rangeEff = Math.max(45, (w.range + (w.type === 'melee' ? eff.range * 0.75 : eff.range)) * hgMult);
      const manualStickAim = aimJoy.active && (Math.abs(aimJoy.dx) > 0.08 || Math.abs(aimJoy.dy) > 0.08);
      let target = null;
      if (manualStickAim) {
        w.angle = aimJoy.angle;
        mouse.wx = p.x + Math.cos(aimJoy.angle) * 230;
        mouse.wy = p.y + Math.sin(aimJoy.angle) * 230;
      } else if (autoAim) {
        target = findNearestEnemy(r, wx, wy, rangeEff + 25);
        if (!target) {
          let bestT = null, bt = rangeEff;
          for (const tr of r.trees) {
            const d = Math.hypot(tr.x - wx, tr.y - wy);
            if (d < bt) { bt = d; bestT = tr; }
          }
          target = bestT;
        }
        if (target) {
          w.angle = Math.atan2(target.y - wy, target.x - wx);
        } else {
          w.angle = p.facing > 0 ? 0 : Math.PI;
        }
      } else {
        w.angle = Math.atan2(mouse.wy - wy, mouse.wx - wx);
      }

      const canFire = (p.stunned <= 0) && (manualStickAim ? true : (autoAim ? Boolean(target) : true));
      if (canFire && w.cdLeft <= 0) {
        const asFactor = Math.max(0.25, 1 + eff.attackSpeed / 100);
        w.cdLeft = Math.max(0.11, w.cd / asFactor);
        w.recoil = 1;
        p.atkAnim = 0.26; p.atkCombo = 1 - p.atkCombo;
        if(Math.abs(p.vx)<12&&Math.cos(w.angle)*p.facing<-.2){p.facing*=-1;p.turned=r.elapsedTime}
        p.squashX = 1.12; p.squashY = 0.90;
        const tMul = TIER_MULT[w.tier] || 1;
        const statBonus = w.scale === 'melee' ? eff.meleeDmg : (w.scale === 'ranged' ? eff.rangedDmg : eff.elemDmg);
        const baseDmg = Math.max(1, w.dmg * tMul + statBonus * w.scaleMul);

        if (w.type === 'melee') {
          SFX.slash();
          w.swingDir = -(w.swingDir || 1);
          r.slashes.push({ x: wx + Math.cos(w.angle) * (rangeEff * 0.45), y: wy + Math.sin(w.angle) * (rangeEff * 0.45), r: rangeEff * 0.68, ang: w.angle, full: false, color: TIER_COLORS[w.tier], life: 0.16, maxLife: 0.16 });
          for (const e of [...r.enemies]) {
            const dist = Math.hypot(e.x - wx, e.y - wy);
            if (dist <= rangeEff + e.r) {
              const ea = Math.atan2(e.y - wy, e.x - wx);
              let diff = Math.abs(((ea - w.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
              if (diff < (w.swing === 'sweep' ? 1.28 : 0.82) || dist < 56) {
                damageEnemy(r, e, baseDmg, w.crit, w.critMul, Math.round(w.kb * 1.25), p.x, p.y, { stun: w.stun });
              }
            }
          }
          // Hit trees
          for (let ti = r.trees.length - 1; ti >= 0; ti--) {
            const tr = r.trees[ti];
            if (Math.hypot(tr.x - wx, tr.y - wy) <= rangeEff + tr.r) hitTree(r, ti, baseDmg);
          }
        } else if (w.proj === 'zap') {
          SFX.zap();
          const tHit = target || findNearestEnemy(r, wx, wy, rangeEff + 40);
          if (tHit && tHit.kind) {
            r.lightnings.push({ x1: wx, y1: wy, x2: tHit.x, y2: tHit.y, life: 0.16, color: '#c084fc' });
            damageEnemy(r, tHit, baseDmg, w.crit, w.critMul, w.kb, wx, wy);
          } else if (tHit) {
            const ti = r.trees.indexOf(tHit);
            if (ti >= 0) {
              r.lightnings.push({ x1: wx, y1: wy, x2: tHit.x, y2: tHit.y, life: 0.16, color: '#c084fc' });
              hitTree(r, ti, baseDmg);
            }
          }
        } else {
          SFX.shoot();
          const spd = w.speed || 660;
          const mx0 = wx + Math.cos(w.angle) * 18, my0 = wy + Math.sin(w.angle) * 18;
          const pCol = w.proj === 'fire' ? '#fb923c' : (w.proj === 'frost' ? '#38bdf8' : (w.proj === 'bomb' ? '#facc15' : '#fef08a'));
          addParticles(r, mx0, my0 - 8, pCol, 5, 130);
          r.slashes.push({ x: mx0, y: my0 - 6, r: 16, ang: w.angle, full: false, color: '#ffffff', life: 0.08, maxLife: 0.08 });
          r.projectiles.push({
            x: mx0, y: my0,
            vx: Math.cos(w.angle) * spd, vy: Math.sin(w.angle) * spd,
            r: w.proj === 'bomb' ? 14 : (w.proj === 'fire' || w.proj === 'frost' ? 11 : 9),
            color: pCol,
            spriteKey: w.proj === 'fire' || w.proj === 'bomb' ? 'bullet_fire' : (w.proj === 'frost' ? 'bullet_frost' : (w.scale === 'elem' ? 'bullet_green' : 'bullet_gold')),
            dmg: baseDmg, crit: w.crit, critMul: w.critMul, kb: w.kb,
            pierce: w.pierce || 0, aoe: w.aoe || 0, slow: w.slow || 0,
            hitIds: new Set(), life: rangeEff / spd + 0.24, trail: [{ x: mx0, y: my0 }]
          });
          // Medusa Passive Split Shot: fires 2 extra emerald arrows at nearby creeps!
          if (r.hero.id === 'medusa' && r.enemies.length > 1) {
            let one=Infinity,two=Infinity,three=Infinity,first,second,third;
            for(const e of r.enemies){let ds=(e.x-mx0)**2+(e.y-my0)**2;if(ds<one){three=two;third=second;two=one;second=first;one=ds;first=e}else if(ds<two){three=two;third=second;two=ds;second=e}else if(ds<three){three=ds;third=e}}
            const others=third?[second,third]:[second];
            for (const oe of others) {
              if (Math.hypot(oe.x - mx0, oe.y - my0) > rangeEff + 100) continue;
              const oa = Math.atan2(oe.y - my0, oe.x - mx0);
              r.projectiles.push({
                x: mx0, y: my0,
                vx: Math.cos(oa) * spd, vy: Math.sin(oa) * spd,
                r: 8, color: '#34d399', spriteKey: 'bullet_green',
                dmg: Math.round(baseDmg * 0.72), crit: w.crit, critMul: w.critMul, kb: Math.round(w.kb * 0.6),
                pierce: w.pierce || 0, aoe: 0, slow: w.slow || 0,
                hitIds: new Set(), life: rangeEff / spd + 0.2, trail: [{ x: mx0, y: my0 }]
              });
            }
          }
        }
      }
    }

    pace(r,dt);

    // Dota 2 Power Runes Spawner
    r.runeTimer -= dt;
    if (r.runeTimer <= 0 && r.runes.length < 2) {
      r.runeTimer = 13 + Math.random() * 5;
      const types = [
        { type: 'dd',     label: '⚡ Double Damage (2×)', color: '#38bdf8' },
        { type: 'haste',  label: '💨 Haste (+۵۵٪ سرعت)', color: '#f87171' },
        { type: 'regen',  label: '💚 Regeneration',       color: '#4ade80' },
        { type: 'arcane', label: '🔮 Arcane (-۴۰٪ CD)',   color: '#c084fc' }
      ];
      const pick = types[Math.floor(Math.random() * types.length)];
      const rpt = ARENA_TERRAIN.pickSafePoint(p.x, p.y, 260);
      r.runes.push({
        ...pick,
        short: pick.type === 'dd' ? '2×' : (pick.type === 'haste' ? '⚡' : (pick.type === 'regen' ? '💚' : '🔮')),
        x: rpt.x, y: rpt.y,
        phase: 0
      });
    }

    // Process Red X Spawn Telegraphs
    for (let i = r.spawns.length - 1; i >= 0; i--) {
      const sp = r.spawns[i];
      sp.timer -= dt;
      if (sp.timer <= 0) {
        spawnEnemyNow(r, sp.kind, sp.x, sp.y);
        r.spawns.splice(i, 1);
      }
    }

    // Update Enemies
    for (let i = r.enemies.length - 1; i >= 0; i--) {
      const e = r.enemies[i];
      if (e.hp <= 0) { r.enemies.splice(i, 1); continue; }
      e.flash = Math.max(0, e.flash - dt);
      e.slow = Math.max(0, e.slow - dt);
      e.stun = Math.max(0, e.stun - dt);if(e.petrified>0)e.petrified-=dt;if(e.veiled>0)e.veiled-=dt;
      e.phase += dt * 9;

      const dx = p.x - e.x, dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      e.facing = (p.x - e.x) >= 0 ? 1 : -1;
      e.atkAnim = Math.max(0, (e.atkAnim || 0) - dt);

      // Handle Roshan Aegis Reincarnation countdown
      if (e.reincarnating > 0) {
        e.reincarnating -= dt;
        if (e.reincarnating <= 0) {
          e.hp = Math.round(e.maxHp * 0.75);
          e.speed *= 1.18;
          e.shootCd = 1.8;
          e.slamCd = 3.2;
          r.camera.shake = 16;
          SFX.roshan();
          spawnPixelVfx(r, 'vfx_explosion', e.x, elevY(e.x, e.y) - 16, 360, 0.6);
          addText(r,e.x,e.y-102,'II  •  ENRAGED','#ffc36d',19);
          // Summon 2 elite guards
          queueSpawn(r, 'rooter', e.x - 110, e.y + 40);
          queueSpawn(r, 'stunner', e.x + 110, e.y + 40);
        }
        continue;
      }

      if (e.stun <= 0) {
        if(e.haste>0)e.haste-=dt;
        const spd=e.speed*(e.slow>0?.55:1)*(e.haste>0?1.33:1);
        if(special(r,e,dx,dy,dist,spd,dt)){
          if(e.hp<=0)continue;

        } else if (e.kind === 'healer') {
          if (dist > 310) { e.x += (dx / dist) * spd * dt; e.y += (dy / dist) * spd * dt; }
          else if (dist < 210) { e.x -= (dx / dist) * spd * 0.65 * dt; e.y -= (dy / dist) * spd * 0.65 * dt; }
          else{const drift=Math.cos(e.phase*.13)*.66;e.x+=dy/dist*spd*drift*dt;e.y-=dx/dist*spd*drift*dt}
          e.healTimer-=dt;
          if (e.healTimer <= 0) {
            e.healTimer = e.healCd;
            e.links=[];
            let healedAny = false;
            for (const al of r.enemies) {
              if (al.reincarnating<=0 && al.hp > 0 && al.hp < al.maxHp && Math.hypot(al.x - e.x, al.y - e.y) < 250) {
                al.hp = Math.min(al.maxHp, al.hp + Math.round(al.maxHp*(al.kind==='roshan'?.042:.22)));
                if(al!==e)spawnPixelVfx(r,'heal',al.x,al.y-23,88,.54);healedAny=true;
                if(al!==e&&e.links.length<(lite?2:5))e.links.push(al);
              }
            }
            if (healedAny) {
              r.slashes.push({ x: e.x, y: e.y, r: 165, ang: 0, full: true, color: '#4ade80', life: 0.35, maxLife: 0.35 });
              addText(r, e.x, e.y - 32, '💚 HEAL!', '#4ade80', 14);
            }
          }
        } else if (e.kind === 'stunner') {
          if (e.slamTimer > 0) {
            e.slamTimer -= dt;
            if (e.slamTimer <= 0) {
              r.camera.shake = Math.max(r.camera.shake, 7);
              spawnPixelVfx(r, 'vfx_retro_shatter', e.x, elevY(e.x, e.y) - 8, 175, 0.38);
              if (dist < 110 + p.r && p.buffs.bladefury <= 0) {
                hitCC(r,e.dmg*1.2,'stun',1);

              }
            }
          } else {
            e.x += (dx / dist) * spd * dt;
            e.y += (dy / dist) * spd * dt;
            e.slamCd -= dt;
            if (e.slamCd <= 0 && dist < 135) { e.slamCd = 3.6; e.slamTimer = 0.7; }
          }
        } else if (e.kind === 'blinker'||e.kind==='void_stalker') {
          e.x += (dx / dist) * spd * dt;
          e.y += (dy / dist) * spd * dt;
          e.blinkTimer -= dt;
          if (e.blinkTimer <= 0 && dist > 140 && dist < 540) {
            e.blinkTimer = e.blinkCd;
            spawnPixelVfx(r, 'vfx_retro_void', e.x, elevY(e.x, e.y) - 10, 110, 0.32);
            const bang = Math.random() * Math.PI * 2;
            e.x = p.x + Math.cos(bang) * 122;
            e.y = p.y + Math.sin(bang) * 122;
            spawnPixelVfx(r, 'vfx_retro_void', e.x, elevY(e.x, e.y) - 10, 115, 0.34);
          }
        } else if (e.kind === 'warlord') {
          // v8.4: Pure melee warlord rush (zero ranged projectile spam!)
          e.x += (dx / dist) * spd * 1.12 * dt;
          e.y += (dy / dist) * spd * 1.12 * dt;
        } else if (e.kind === 'charger') {
          if (e.chargeDash > 0) {
            e.chargeDash -= dt;
            e.x += Math.cos(e.chargeAng) * 460 * dt;
            e.y += Math.sin(e.chargeAng) * 460 * dt;
          } else if (e.chargePrep > 0) {
            e.chargePrep -= dt;
            if (e.chargePrep <= 0) e.chargeDash = 0.52;
          } else {
            e.x += (dx / dist) * spd * dt;
            e.y += (dy / dist) * spd * dt;
            e.chargeTimer -= dt;
            if (e.chargeTimer <= 0 && dist < 340) {
              e.chargeTimer = 2.8;
              e.chargePrep = 0.6;
              e.chargeAng = Math.atan2(dy, dx);
            }
          }
        } else if (e.kind === 'roshan') {
          if (e.slamTimer > 0) {
            e.slamTimer -= dt;
            if (e.slamTimer <= 0) {
              r.camera.shake = 15;
              SFX.roshan();
              addParticles(r, e.x, e.y, '#ef4444', 32, 280);
              spawnPixelVfx(r, 'vfx_explosion', e.x, elevY(e.x, e.y) - 16, 360, 0.62);
              spawnPixelVfx(r, 'vfx_retro_shatter', e.x, elevY(e.x, e.y) - 10, 310, 0.52);
              if (dist < 210 + p.r) {
                const beforeSlam=p.hp;hitCC(r,e.dmg*1.45,'stun',.85);

                // Phase 2 Roshan siphons 6% HP when he lands a slam!
                if (e.bossPhase===2&&p.hp<beforeSlam&&e.hp>0&&e.reincarnating<=0) {
                  const healAmt = Math.round(e.maxHp * 0.06);
                  e.hp = Math.min(e.maxHp, e.hp + healAmt);
                  addText(r, e.x, e.y - 48, `+${healAmt} HP`, '#4ade80', 16);
                }
              }
            }
          } else if(!channel(r,e,dist,dt,true)){
            e.x += (dx / dist) * spd * dt;
            e.y += (dy / dist) * spd * dt;
            e.slamCd -= dt;
            if (e.slamCd <= 0 && dist < 225) { e.slamCd = e.bossPhase === 2 ? 3.2 : 4.2; e.slamTimer = 1.0; }

          }
        } else {
          e.x += (dx / dist) * spd * dt;
          e.y += (dy / dist) * spd * dt;
        }
      }

      // Knockback velocity decay
      e.x += e.vx * dt; e.y += e.vy * dt;
      e.vx *= Math.pow(0.05, dt); e.vy *= Math.pow(0.05, dt);

      // Soft separation between enemies
      for (let j = i - 1; j >= Math.max(0, i - 6); j--) {
        const o = r.enemies[j];
        const sx = e.x - o.x, sy = e.y - o.y;
        const minD=e.r+o.r,sd2=sx*sx+sy*sy;
        if(sd2>.01&&sd2<minD*minD){const sd=Math.sqrt(sd2);

          const push = (minD - sd) * 0.45;
          e.x += (sx / sd) * push; e.y += (sy / sd) * push;
          o.x -= (sx / sd) * push; o.y -= (sy / sd) * push;
        }
      }

      ARENA_TERRAIN.resolveCollisions(e, true);

      // Contact damage to player
      if(e.stun<=0&&e.slamTimer<=0&&e.chargePrep<=0&&e.kind!=='mimic'&&e.kind!=='brood'&&(e.x-p.x)**2+(e.y-p.y)**2 < (e.r+p.r-3)**2) {
        if(!e.atkAnim)e.atkAnim=.24;
        hurtPlayer(r, e.dmg);
      }
    }

    // Update Player Projectiles
    for (let i = r.projectiles.length - 1; i >= 0; i--) {
      const pr = r.projectiles[i];

      pr.x += pr.vx * dt; pr.y += pr.vy * dt;
      pr.life -= dt;
      let remove = pr.life <= 0 || pr.x < ARENA_PAD || pr.x > ARENA_W - ARENA_PAD || pr.y < ARENA_PAD || pr.y > ARENA_H - ARENA_PAD;

      if (!remove) {
        for (let n=0, end=r.enemies.length;n<end;n++) {
          const e=r.enemies[n];if(!e||e.hp<=0||Math.abs(pr.x-e.x)>pr.r+e.r||Math.abs(pr.y-e.y)>pr.r+e.r||pr.hitIds.has(e))continue;
          if (Math.hypot(pr.x - e.x, pr.y - e.y) < pr.r + e.r) {
            pr.hitIds.add(e);
            if (pr.aoe > 0) {
              addParticles(r, pr.x, pr.y, pr.color, 18, 190);
              spawnPixelVfx(r, 'vfx_explosion', pr.x, elevY(pr.x, pr.y) - 8, pr.aoe * 2.1, 0.42);
              r.slashes.push({ x: pr.x, y: pr.y, r: pr.aoe, ang: 0, full: true, color: pr.color, life: 0.24, maxLife: 0.24 });
              for (const ao of [...r.enemies]) {
                if (Math.hypot(ao.x - pr.x, ao.y - pr.y) <= pr.aoe + ao.r) {
                  damageEnemy(r, ao, pr.dmg, pr.crit, pr.critMul, pr.kb, pr.x, pr.y, { slow: pr.slow });
                }
              }
              remove = true; break;
            } else {

              addParticles(r, pr.x, pr.y - 6, pr.color, 5, 110);
              damageEnemy(r, e, pr.dmg, pr.crit, pr.critMul, pr.kb, pr.x, pr.y, { slow:pr.slow,isSkill:pr.isSkill });
              if (pr.pierce > 0) pr.pierce--;
              else { remove = true; break; }
            }
          }
        }
      }
      if (!remove) {
        for (let ti = r.trees.length - 1; ti >= 0; ti--) {
          const tr = r.trees[ti];
          if (Math.hypot(pr.x - tr.x, pr.y - tr.y) < pr.r + tr.r) {
            hitTree(r, ti, pr.dmg);
            if (pr.pierce > 0) pr.pierce--;
            else { remove = true; break; }
          }
        }
      }
      if (remove) r.projectiles.splice(i, 1);
    }

    // Update Enemy Projectiles
    for (let i = r.enemyProjs.length - 1; i >= 0; i--) {
      const pr = r.enemyProjs[i];
      pr.x += pr.vx * dt; pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0 || pr.x < ARENA_PAD || pr.x > ARENA_W - ARENA_PAD || pr.y < ARENA_PAD || pr.y > ARENA_H - ARENA_PAD) {
        r.enemyProjs.splice(i, 1); continue;
      }
      if (Math.hypot(pr.x - p.x, pr.y - p.y) < pr.r + p.r - 2) {
        if (p.buffs.bladefury > 0) {
          addParticles(r, pr.x, pr.y, '#facc15', 5, 90);
        } else {
          if(pr.effect)hitCC(r,pr.dmg,pr.effect,pr.effectDur);else hurtPlayer(r,pr.dmg);

        }
        r.enemyProjs.splice(i, 1);
      }
    }

    // Pickups (v9.1): Smooth close-range proximity pull (~112px) — no pixel-hunting, no full-screen vacuum!
    r.coinStreakTimer = Math.max(0, r.coinStreakTimer - dt);
    if (r.coinStreakTimer <= 0) r.coinStreak = 0;
    const PICKUP_PULL_R=136;
    const PICKUP_COLLECT_R = p.r + 22;

    for (let i = r.drops.length - 1; i >= 0; i--) {
      const d = r.drops[i];
      if (!d || !Number.isFinite(d.x) || !Number.isFinite(d.y)) { r.drops.splice(i, 1); continue; }
      const dxp = p.x - d.x, dyp = p.y - d.y;
      const dist = Math.hypot(dxp, dyp);
      d.pullX=null;
      if (dist < PICKUP_PULL_R && dist > 1) {
        d.pullX=d.x;d.pullY=d.y;
        const pullSpd = 330 + (1 - dist / PICKUP_PULL_R) * 340;
        d.x += (dxp / dist) * pullSpd * dt;
        d.y += (dyp / dist) * pullSpd * dt;
      }
      if (dist < PICKUP_COLLECT_R) {
        if (d.type === 'gold') {
          let gain = d.val || 1;
          if (r.bagGold > 0) {
            const extra = Math.min(r.bagGold, gain);
            r.bagGold -= extra;
            gain += extra;
          }
          r.gold += gain;
          SFX.coin(r.coinStreak++);
          r.coinStreakTimer = 0.7;
        } else if (d.type === 'xp') {
          gainXP(r, d.val || 3);

          SFX.coin(Math.min(8, r.coinStreak));
        } else if (d.type === 'mana') {
          p.mp = Math.min(p.maxMp, p.mp + d.val);
          addText(r, p.x, p.y - 26, `+${d.val} MP`, '#38bdf8', 15);
          SFX.buy();
        } else if (d.type === 'tango') {
          p.hp = Math.min(eff.maxHp, p.hp + d.val);
          addText(r, p.x, p.y - 26, `+${d.val} HP`, '#4ade80', 14);
          SFX.buy();
        } else if (d.type === 'crate') {
          r.pendingCrates++;
          addText(r, p.x, p.y - 30, '📦 CRATE!', '#facc15', 16);
          SFX.merge();
        }
        r.drops.splice(i, 1);
      }
    }
    // Crash/lag guard: cap visual arrays cleanly
    if (r.particles.length > 160) r.particles.splice(0, r.particles.length - 160);
    if (r.decals.length > 100) r.decals.splice(0, r.decals.length - 100);
    if (r.texts.length > 70) r.texts.splice(0, r.texts.length - 70);
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) { p.x = ISLAND_CX; p.y = ISLAND_CY; }

    // Power Runes Pickup
    for (let i = r.runes.length - 1; i >= 0; i--) {
      const rn = r.runes[i];
      rn.phase += dt * 4;
      if (Math.hypot(p.x - rn.x, p.y - rn.y) < p.r + 22) {
        p.buffs.runeType = rn.type;
        p.buffs.runeTimer = rn.type === 'regen' ? 8 : 10;
        SFX.merge();
        addText(r, rn.x, rn.y - 24, rn.label, rn.color, 16);
        showToast(`رون فعال شد: ${rn.label}`);
        r.runes.splice(i, 1);
      }
    }

    // Visual FX decay
    for (const tr of r.trees) tr.flash = Math.max(0, tr.flash - dt);
    for (let i = r.particles.length - 1; i >= 0; i--) {
      const pt = r.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) r.particles.splice(i, 1);
    }
    for (let i = r.slashes.length - 1; i >= 0; i--) {
      r.slashes[i].life -= dt;
      if (r.slashes[i].life <= 0) r.slashes.splice(i, 1);
    }
    for (let i = r.lightnings.length - 1; i >= 0; i--) {
      r.lightnings[i].life -= dt;
      if (r.lightnings[i].life <= 0) r.lightnings.splice(i, 1);
    }
    for (let i = r.texts.length - 1; i >= 0; i--) {
      const tx = r.texts[i];
      tx.y += tx.vy * dt; tx.life -= dt;
      if (tx.life <= 0) r.texts.splice(i, 1);
    }

    // Hard anti-leak caps (all devices, tighter on mobile) so multi-hour sessions never accumulate memory or freeze
    const maxPt = lite?28:isMobile?65:120;
    const maxDec = isMobile ? 20 : 55;
    const maxTxt=lite?11:isMobile?18:32;
    const maxAft = isMobile ? 8 : 24;
    if (r.particles.length > maxPt) r.particles.splice(0, r.particles.length - maxPt);
    if (r.decals.length > maxDec) r.decals.splice(0, r.decals.length - maxDec);
    if (r.texts.length > maxTxt) r.texts.splice(0, r.texts.length - maxTxt);
    if (r.afterimages.length > maxAft) r.afterimages.splice(0, r.afterimages.length - maxAft);
    if (r.spriteVfx.length > (lite?14:32)) r.spriteVfx.splice(0, r.spriteVfx.length - (lite?14:32));
    if (r.slashes.length > 28) r.slashes.splice(0, r.slashes.length - 28);
    if (r.lightnings.length > 24) r.lightnings.splice(0, r.lightnings.length - 24);
    if (r.projectiles.length > 140) r.projectiles.splice(0, r.projectiles.length - 140);
    if(r.enemyProjs.length>36)r.enemyProjs.length=36;
    compactDrops(r);

    if (r.corpses && r.corpses.length) {
      for (let ci = r.corpses.length - 1; ci >= 0; ci--) {
        const c = r.corpses[ci];
        c.life -= dt;
        c.x += c.vx * dt; c.y += c.vy * dt;
        c.vx *= 0.88; c.vy *= 0.88;
        if (c.life <= 0) r.corpses.splice(ci, 1);
      }
    }
    // NaN safety guard on player & camera coordinates
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) { p.x = ISLAND_CX; p.y = ISLAND_CY; p.vx = 0; p.vy = 0; }
    if (!Number.isFinite(r.camera.x) || !Number.isFinite(r.camera.y)) { r.camera.x = p.x; r.camera.y = p.y; }

    // Throttle DOM HUD updates (~11 Hz) to eliminate mobile layout thrashing
    r._hudAccum = (r._hudAccum || 0) + dt;
    if (r._hudAccum >= 0.09) {
      r._hudAccum = 0;
      updateHUD(r);
    }
    r.combatStats=null;
  }

  function hitTree(r, idx, dmg) {
    const tr = r.trees[idx];
    if (!tr) return;
    tr.hp -= dmg;
    tr.flash = 0.12;
    addParticles(r, tr.x, tr.y, '#fbbf24', 5, 95);
    if (tr.hp <= 0) {
      SFX.merge();
      r.spriteVfx.push({ kind: 'sprite_explode', x: tr.x, y: tr.y, radius: 64, life: 0.34, maxLife: 0.34 });
      r.drops.push({ type: 'gold', x: tr.x - 10, y: tr.y + 6, val: 4 + r.wave, xp: 4, magnet: false });
      if (tr.chestType === 'mana') {
        r.drops.push({ type: 'mana', x: tr.x, y: tr.y - 8, val: 40, magnet: false });
        r.drops.push({ type: 'mana', x: tr.x + 12, y: tr.y, val: 25, magnet: false });
        addText(r, tr.x, tr.y - 24, '💙 صندوقچه مانا!', '#38bdf8', 15);
      } else if (tr.chestType === 'hp') {
        r.drops.push({ type: 'tango', x: tr.x, y: tr.y - 8, val: 24 + r.wave * 2, magnet: false });
        addText(r, tr.x, tr.y - 24, '💚 صندوقچه جان!', '#4ade80', 15);
      } else if (tr.chestType === 'crate') {
        r.drops.push({ type: 'crate', x: tr.x, y: tr.y - 6, magnet: false });
        addText(r, tr.x, tr.y - 24, '🎁 صندوقچه آیتم!', '#facc15', 15);
      } else {
        for (let k = 0; k < 4; k++) {
          r.drops.push({ type: 'gold', x: tr.x + (Math.random() - 0.5) * 26, y: tr.y + (Math.random() - 0.5) * 26, val: 3 + Math.floor(r.wave * 0.7), xp: 3, magnet: false });
        }
        addText(r, tr.x, tr.y - 24, '💰 گنج طلا!', '#facc15', 15);
      }
      r.trees.splice(idx, 1);
    }
  }

  const HERO_MASTERIES = {
    medusa: [
      { title: '🐍 تیربار Split Shot', desc: '+18% سرعت شلیک، +75 برد، +8 AGI (مخصوص مدوسا)', mods: { attackSpeed: 18, range: 75, agi: 8 } },
      { title: '🛡️ سپر جادویی', desc: '+14 INT، +10 دمیج جادو و -10% کولدان (مخصوص مدوسا)', mods: { intel: 14, elemDmg: 10, cdr: 10 } }
    ],
    axe: [
      { title: '🪓 پوست فولادی', desc: '+5 زره، +35 Max HP و +3 HP Regen (مخصوص آکس)', mods: { armor: 5, maxHp: 35, hpRegen: 3 } },
      { title: '🩸 خشم برسرکر', desc: '+12 دمیج سرد، +10 STR و +25 Max HP', mods: { meleeDmg: 12, str: 10, maxHp: 25 } }
    ],
    sniper: [
      { title: '🎯 دید عقاب', desc: '+90 برد شلیک، +14% سرعت شلیک (مخصوص اسنایپر)', mods: { range: 90, attackSpeed: 14 } },
      { title: '💥 گلوله هدشات', desc: '+15% کریت، +11 دمیج دوربرد و +6 AGI', mods: { crit: 15, rangedDmg: 11, agi: 6 } }
    ],
    zeus: [
      { title: '⚡ قدرت المپ', desc: '+14 INT، +16 دمیج جادو و +10% دمیج کل (مخصوص زئوس)', mods: { intel: 14, elemDmg: 16, dmgPct: 10 } },
      { title: '🔋 چشمه مانا', desc: '+10 INT، -12% کولدان اسکیل‌ها و +8% سرعت حرکت', mods: { intel: 10, cdr: 12, speed: 8 } }
    ],
    bristle: [
      { title: '🦔 تیغ‌های مرگبار', desc: '+16 دمیج جادو/تیغ، -12% کولدان و +8 STR (مخصوص بریستل‌بک)', mods: { elemDmg: 16, cdr: 12, str: 8 } },
      { title: '🛡️ پشت پولادین', desc: '+6 زره، +40 Max HP و +4 HP Regen (مخصوص بریستل‌بک)', mods: { armor: 6, maxHp: 40, hpRegen: 4 } }
    ]
  };
  const GENERAL_TALENTS = [
    { title: '🛡️ استقامت جنگی', desc: '+30 Max HP، +4 زره، +3 HP Regen', mods: { maxHp: 30, armor: 4, hpRegen: 3 } },
    { title: '⚡ چابکی نبرد', desc: '+12% سرعت حرکت، +8% Dodge، +12% سرعت حمله', mods: { speed: 12, dodge: 8, attackSpeed: 12 } },
    { title: '💙 تسلط مانا', desc: '+10 INT، -10% کولدان، +10 دمیج جادو', mods: { intel: 10, cdr: 10, elemDmg: 10 } },
    { title: '🍀 شانس و غنیمت', desc: '+18 Luck، +14 Harvesting، +10% Damage', mods: { luck: 18, harvesting: 14, dmgPct: 10 } }
  ];

  function openMidWaveTalent(r) {
    // Non-blocking Live Left-Corner Level-Up Panel (NEVER pauses the game!)
    const bar = document.getElementById('liveLevelUpBar');
    const listEl = document.getElementById('liveLvlOptions');
    if (!bar || !listEl) return;
    if (!r || r.pendingTalents <= 0 || screen !== 'WAVE') {
      bar.classList.add('hidden');
      return;
    }
    const lvEl = document.getElementById('liveLvlNum');
    const qEl = document.getElementById('liveLvlQueue');
    if (lvEl) lvEl.textContent = r.level;
    if (qEl) qEl.textContent = `×${r.pendingTalents}`;

    // If panel is already open with choices, just update the queue count without scrambling choices under the player's finger!
    if (!bar.classList.contains('hidden') && listEl.children.length > 0) return;

    listEl.innerHTML = '';
    const choices = [];

    // Choice 1: Upgrade an active Q/W/R skill (Lv.1 -> Lv.4)
    const upgradable = [0, 1, 2].filter(i => ((r.skillLevels && r.skillLevels[i]) || 1) < 4);
    if (upgradable.length > 0) {
      const si = upgradable[Math.floor(Math.random() * upgradable.length)];
      const sk = r.hero.skills[si];
      const nextLv = ((r.skillLevels && r.skillLevels[si]) || 1) + 1;
      choices.push({
        kind: 'skill',
        title: `⚡ [${sk.key}] ${sk.name} ← Lv.${nextLv}`,
        desc: '+۳۲٪ قدرت اسکیل، -۱۲٪ کولدان',
        apply: () => {
          r.skillLevels[si] = nextLv;
          const sEl = document.getElementById(`skLv_${si}`);
          if (sEl) sEl.textContent = `Lv.${nextLv}`;
          addText(r, r.player.x, r.player.y - 42, `${sk.name} Lv.${nextLv}!`, '#38bdf8', 15);
        }
      });
    }
    // Choice 2: Hero-Specific Mastery
    const hmList = HERO_MASTERIES[r.hero.id] || HERO_MASTERIES.medusa;
    const hm = hmList[Math.floor(Math.random() * hmList.length)];
    choices.push({
      kind: 'hero',
      title: `🌟 ${hm.title}`,
      desc: hm.desc,
      apply: () => {
        for (const [k, v] of Object.entries(hm.mods)) r.stats[k] = (r.stats[k] || 0) + v;
        if (hm.mods.maxHp) r.player.hp += hm.mods.maxHp;
        addText(r, r.player.x, r.player.y - 42, hm.title, '#facc15', 14);
      }
    });
    // Choice 3: General Tactical Talent
    const gt = GENERAL_TALENTS[Math.floor(Math.random() * GENERAL_TALENTS.length)];
    choices.push({
      kind: 'gen',
      title: `📘 ${gt.title}`,
      desc: gt.desc,
      apply: () => {
        for (const [k, v] of Object.entries(gt.mods)) r.stats[k] = (r.stats[k] || 0) + v;
        if (gt.mods.maxHp) r.player.hp += gt.mods.maxHp;
        addText(r, r.player.x, r.player.y - 42, gt.title, '#4ade80', 14);
      }
    });
    // Choice 4: Quick Stat Boost from LEVEL_UPGRADES
    if (typeof LEVEL_UPGRADES !== 'undefined' && LEVEL_UPGRADES.length > 0) {
      const eff = getEffectiveStats(r);
      const u = LEVEL_UPGRADES[Math.floor(Math.random() * LEVEL_UPGRADES.length)];
      const tier = rollTier(r.wave, eff.luck);
      const val = u.vals[tier - 1] !== undefined ? u.vals[tier - 1] : Math.round(u.vals[u.vals.length - 1] * 1.4);
      choices.push({
        kind: 'gen',
        title: `⬆️ +${val}${u.unit} ${u.name}`,
        desc: `ارتقای سریع (${TIER_NAMES[tier]})`,
        apply: () => {
          r.stats[u.stat] = (r.stats[u.stat] || 0) + val;
          if (u.stat === 'maxHp') r.player.hp += val;
          addText(r, r.player.x, r.player.y - 42, `+${val}${u.unit} ${u.name}`, '#4ade80', 14);
        }
      });
    }

    choices.forEach(ch => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `live-lvl-opt kind-${ch.kind}`;
      btn.innerHTML = `<div class="live-lvl-opt-title">${ch.title}</div><div class="live-lvl-opt-desc">${ch.desc}</div>`;
      const pick = (ev) => {
        if (ev) { ev.stopPropagation(); ev.preventDefault(); }
        if (!run || run.pendingTalents <= 0) return;
        initAudio(); SFX.merge();
        ch.apply();
        run.pendingTalents = Math.max(0, run.pendingTalents - 1);
        listEl.innerHTML = '';
        if (run.pendingTalents > 0 && screen === 'WAVE') {
          bar.classList.add('hidden');
          openMidWaveTalent(run);
        } else {
          bar.classList.add('hidden');
        }
        updateHUD(run);
      };
      btn.addEventListener('click', pick);

      listEl.appendChild(btn);
    });
    bar.classList.remove('hidden');if(!r.hasLeveled){bar.classList.remove('mini');r.hasLeveled=true}
  }

  function gainXP(r, amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    r.xp += amount;
    let leveled = false;
    let guard = 0;
    while (r.xp >= Math.max(10, r.xpNeeded || 18) && guard++ < 10) {
      r.xp -= r.xpNeeded;
      r.level++;
      r.xpNeeded = Math.round(18 + r.level * 12 + r.level * r.level * 1.5);
      r.pendingTalents = (r.pendingTalents || 0) + 1;
      r.stats.maxHp += 4;
      r.player.hp += 4;
      spawnPixelVfx(r,'crown',r.player.x,r.player.y-35,162,.7);addText(r,r.player.x,r.player.y-88,`LEVEL ${r.level}`,'#ffda67',19);
      SFX.merge();
      leveled = true;
    }
    if (leveled && screen === 'WAVE' && netRole !== 'guest') {
      openMidWaveTalent(r);
    }
  }

  /* ================= RENDER 16-BIT PIXEL-ART MULTI-BIOME WORLD ================= */
  function renderWorld(r) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#101626';
    ctx.fillRect(0, 0, vw, vh);

    if (!r) {
      if (pixelMapCanvas) {
        const sc = Math.max(vw / ARENA_W, vh / ARENA_H) * 1.15;
        const mw = ARENA_W * sc, mh = ARENA_H * sc;
        ctx.drawImage(pixelMapCanvas, (vw - mw) / 2, (vh - mh) / 2, mw, mh);
      }
      ctx.fillStyle = 'rgba(9, 14, 22, 0.56)';
      ctx.fillRect(0, 0, vw, vh);
      return;
    }

    const viewW = vw / camZoom;
    const viewH = vh / camZoom;
    const sx = r.camera.shake > 0.2 ? (Math.random() - 0.5) * r.camera.shake * (lite?1:1.5) : 0;
    const sy = r.camera.shake > 0.2 ? (Math.random() - 0.5) * r.camera.shake * (lite?1:1.5) : 0;
    const camX = r.camera.x - viewW / 2 + sx;
    const camY = r.camera.y - viewH / 2 + sy;
    const t = r.elapsedTime;

    ctx.save();
    if (camZoom !== 1) ctx.scale(camZoom, camZoom);
    ctx.translate(-Math.round(camX), -Math.round(camY));

    // 1. Pre-baked 4-Biome 16-Bit Pixel-Art Island Floor
    if (pixelMapCanvas) {
      const bx = clamp(Math.floor(camX), 0, ARENA_W);
      const by = clamp(Math.floor(camY), 0, ARENA_H);
      const ex = clamp(Math.ceil(camX + viewW), 0, ARENA_W);
      const ey = clamp(Math.ceil(camY + viewH), 0, ARENA_H);
      const dw = ex - bx, dh = ey - by;
      if (dw > 0 && dh > 0) ctx.drawImage(pixelMapCanvas, bx / MAP_BAKE_SCALE, by / MAP_BAKE_SCALE, dw / MAP_BAKE_SCALE, dh / MAP_BAKE_SCALE, bx, by, dw, dh);
    }
    // Ground artwork and attack forecasts. All decorative terrain is walkable.
    for(const d of r.decals){let u=(t-d.born)/5;if(u<1)stamp('stain',d.x,d.y,d.r,4,d.rot,.74*(1-u),d.r*.77)}
    for(const c of r.corpses){
      const a=c.life/c.maxLife,i=CREEPS.indexOf(c.kind);if(!sprites11.fiends||i<0)continue;
      ctx.save();ctx.translate(c.x,c.y+4);ctx.rotate((1-a)*1.76*c.facing);ctx.globalAlpha=a*.93;ctx.scale(c.facing,a);
      ctx.drawImage(sprites11.fiends,320,40*i,40,40,-c.r*1.4,-c.r*2,c.r*2.8,c.r*2.8);ctx.restore();
    }
    if(!lite){
      for(let i=0;i<14;i++){
        const px=(i*277+t*16)%1630,py=(i*631+1650-t*23%1650)%1650;
        stamp(r.map===6?'flame':'loot',px,py,16,2+Math.sin(i+t),0,.31+.18*Math.sin(i+t));
      }
    }
    for(const s of r.shrapnels)stamp('seal',s.x,s.y,s.r*2.31,t*10,0,.85);
    for(const z of r.hazards||[])stamp('danger',z.x,z.y,z.r*2.32,t*20,0,.93);
    for(const e of r.enemies)if(e.hp>0&&(e.wind>0||e.slamTimer>0||e.chargePrep>0))dangerFX(e,t);
    for(const sp of r.spawns)stamp('spawn',sp.x,sp.y,sp.kind==='roshan'?176:71,(1-sp.timer/sp.maxTimer)*9.9,0,.94);

    // 4. Soft Ground Shadows (viewport culled)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    const p = r.player;
    ctx.beginPath(); ctx.ellipse(p.x, elevY(p.x, p.y) + 13, 24, 11, 0, 0, Math.PI * 2); ctx.fill();

    for (const tr of r.trees) {
      if (tr.x < camX - 80 || tr.x > camX + viewW + 80 || tr.y < camY - 80 || tr.y > camY + viewH + 80) continue;
      ctx.beginPath(); ctx.ellipse(tr.x, elevY(tr.x, tr.y) + 11, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (const e of r.enemies) {
      if (e.x < camX - 100 || e.x > camX + viewW + 100 || e.y < camY - 100 || e.y > camY + viewH + 100) continue;
      ctx.drawImage(foot,e.x-e.r*1.14,e.y+e.r*.22,e.r*2.28,e.r*1.03);
    }

    // 5. Y-Sorted 2.5D Pixel Entity Queue (strictly viewport culled)
    const queue=r._queue||(r._queue=[]);queue.length=0;
    const pool=r._pool||(r._pool=[]);function submit(y,kind,ref){const idx=queue.length;const entry=pool[idx]||(pool[idx]={});entry.y=y;entry.kind=kind;entry.ref=ref;queue.push(entry)}

    for (const d of r.drops) {
      if (d.x >= camX - 60 && d.x <= camX + viewW + 60 && d.y >= camY - 60 && d.y <= camY + viewH + 60)
        submit(d.y,'drop',d);
    }
    for (const ru of r.runes) {
      if (ru.x >= camX - 60 && ru.x <= camX + viewW + 60 && ru.y >= camY - 60 && ru.y <= camY + viewH + 60)
        submit(ru.y,'rune',ru);
    }
    for (const tr of r.trees) {
      if (tr.x >= camX - 80 && tr.x <= camX + viewW + 80 && tr.y >= camY - 80 && tr.y <= camY + viewH + 80)
        submit(tr.y,'chest',tr);
    }
    for (const e of r.enemies) {
      if(e.hp<=0)continue;
      if (e.x >= camX - 120 && e.x <= camX + viewW + 120 && e.y >= camY - 120 && e.y <= camY + viewH + 120)
        submit(e.y,'enemy',e);
    }
    for (const a of r.afterimages) {
      if (a.x >= camX - 80 && a.x <= camX + viewW + 80 && a.y >= camY - 80 && a.y <= camY + viewH + 80)
        submit(a.y - 1,'afterimage',a);
    }
    if (r.ward) queue.push({ y: r.ward.y, kind: 'ward', ref: r.ward });
    submit(ARENA_H+90,'hero',p);
    queue.sort((a, b) => a.y - b.y);

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      if(item.kind==='drop'){

        const d = item.ref;
        const bob = Math.sin(t * 5.5 + d.x * 0.1) * 3.2;
        const dy = d.y + bob;
        ctx.save();
        // Ground contact shadow
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.ellipse(d.x, d.y + 11, d.type === 'crate' ? 16 : 11, d.type === 'crate' ? 6 : 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(d.x, dy);
        if(r.drops.length<47||d.type==='crate'||d.pullX!=null)lootGlow(d,t);
        const big=d.type==='crate',width=big?52:d.type==='gold'?26:d.type==='xp'?25:32;
        treasure(awards[d.type],0,0,width,t+d.x*.003);
        if(big)stamp('loot',-11,-15,55,t*8,0,.8);

        ctx.restore();
      } else if (item.kind === 'rune') {
        const ru = item.ref;
        const ry = ru.y - 6 + Math.sin(t * 5) * 4;
      stamp('seal',ru.x,ry,66,t*8);treasure(awards[ru.type],ru.x,ry,51,t);

      } else if (item.kind === 'chest') {
        const tr = item.ref;
        ctx.save();ctx.translate(tr.x,tr.y);
        if(!lite)halo(ctx,0,-5,40,tr.chestType==='hp'?'#3bfa93':tr.chestType==='mana'?'#5788ff':'#ffd75a');
        treasure(5,0,-6,55,t);

        if (tr.hp < tr.maxHp) {
          ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(-18, -32, 36, 4.5);
          ctx.fillStyle = tr.chestType === 'mana' ? '#38bdf8' : '#4ade80';
          ctx.fillRect(-18, -32, 36 * clamp(tr.hp / tr.maxHp, 0, 1), 4.5);
        }
        ctx.restore();
      } else if (item.kind === 'afterimage') {
        const a = item.ref;
        ctx.save(); ctx.translate(a.x, a.y - 6); ctx.scale(a.facing, 1); ctx.globalAlpha = (a.life / a.maxLife) * 0.52;
        champion(ctx,r.hero,getEquippedSkin(r.hero.id),0,-19,90,5);
        ctx.restore();
      } else if (item.kind === 'ward') {
        const w = item.ref;
        ctx.save(); ctx.translate(w.x, w.y - 8 + Math.sin(t * 4.5) * 4);
        stamp('heal',0,-12,90,t*13);
        ctx.restore();
      } else if (item.kind === 'enemy') {
        const e = item.ref;
        const rad = e.r;
        const ey = elevY(e.x, e.y);
        const variant = e.flash > 0 ? 'white' : (e.slow > 0 ? 'frost' : 'img');
        if(lite&&e.kind!=='roshan'&&e.kind!=='healer'&&!e.elite&&!e.flash&&!(e.petrified>0)&&!(e.haste>0)&&e.kind!=='shield_brute'){fastBody(e,rad,t);continue}
        ctx.save(); ctx.translate(e.x, ey);
        showBody(r,e,rad,t);

        if (e.kind !== 'roshan' && e.hp < e.maxHp) {
          const bw = Math.max(32, rad * 2.0);
          ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillRect(-bw / 2, -rad * 1.65 - 12, bw, 5.5);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(-bw / 2, -rad * 1.65 - 12, bw * clamp(e.hp / e.maxHp, 0, 1), 5.5);
        }
        ctx.restore();
      } else if (item.kind === 'hero') {
        {
          const pyE=p.y,skin=getEquippedSkin(r.hero.id),z=p.z||0;
          let f=p.atkAnim>0?10+clamp(Math.floor((.26-p.atkAnim)*23),0,5):z>2?6:Math.abs(p.vx)+Math.abs(p.vy)>15?4+Math.floor(t*13)%6:Math.floor(t*4)%4;
          stamp(skin?.price>=1800?'crown':'barrier',p.x,p.y+11,91,t*10,0,.9,38);
          if(skin?.aura){halo(ctx,p.x,p.y-21-z,65,skin.aura);stamp(skin.price>950?'crown':'gale',p.x,p.y-25-z,113,t*12,0,.8)}
          if(p.buffs.call>0)stamp('whorl',p.x,p.y-8,221,3,t*3,.59,141);
          if(hasItem(r,'radiance')&&!lite)stamp('seal',p.x,p.y,535,t*8,0,.43);
          ctx.save();ctx.translate(p.x,p.y-z);const wind=p.atkAnim>.2?-.46:Math.sin(p.atkAnim*14);
          ctx.translate(wind*6*p.facing,0);ctx.rotate(wind*.14*p.facing+p.vx*.00024);
          ctx.scale(p.facing*p.squashX*(1-.22*clamp(1-(t-(p.turned??-1))/.12,0,1)),p.squashY);
          if(p.invuln>0&&!reduce)ctx.globalAlpha=.86+.14*Math.sin(t*20);
          champion(ctx,r.hero,skin,0,-25,93,f,p.hurtFlash>.11);ctx.restore();
          if(r.allies.length||r.enemies.length>19)stamp('loot',p.x,p.y-86-z,36,1);

          // Render Squad Teammates (16-bit 4-frame Dota 2 heroes!)
          if (r.allies && r.allies.length) {
            for (const al of r.allies) {
              const aImg=sprites11.champions;
              const agY = elevY(al.x, al.y);
              ctx.save();
              ctx.fillStyle = 'rgba(10,12,18,0.4)';
              ctx.beginPath(); ctx.ellipse(al.x, agY + 11, 20, 7.5, 0, 0, Math.PI * 2); ctx.fill();
              if (al.downTimer > 0) ctx.globalAlpha = 0.42;
              if (aImg) {
                const dt=t-(al.swingAt??-1),af=al.downTimer>0?0:dt<.26?10+Math.min(5,Math.floor(dt*23)):(Math.abs(al.vx)+Math.abs(al.vy)>15?4+Math.floor(t*12)%6:Math.floor(t*4)%4);

                ctx.imageSmoothingEnabled = false;
                ctx.translate(al.x, agY);
                ctx.scale(al.facing, 1);
                champion(ctx,al.hero,getEquippedSkin(al.hero.id),0,-19,74,af,al.flash>.38);
              }
              ctx.restore();
              // Name & mini HP bar
              ctx.save();
              ctx.font = 'bold 11px Vazirmatn, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillStyle = al.color;
              ctx.fillText(al.downTimer > 0 ? `⏳ ${Math.ceil(al.downTimer)}s` : al.name, al.x, agY - 56);
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(al.x - 20, agY - 51, 40, 5);
              ctx.fillStyle = al.downTimer > 0 ? '#f87171' : '#4ade80';
              ctx.fillRect(al.x - 19, agY - 50, 38 * clamp(al.hp / Math.max(1, al.maxHp), 0, 1), 3);
              ctx.restore();
            }
          }

        }
      }
    }

    // 6. Brotato Orbiting Weapons OR Mastery Ring
    if (showOrbitWeapons) {
      for (const w of r.weapons) {
        const lung = w.recoil * 16;
        const wx = (w.wx || p.x) + Math.cos(w.angle) * lung;
        const wy = elevY(p.x, w.wy || p.y) - 10 + Math.sin(w.angle) * lung;
        ctx.save(); ctx.translate(wx, wy);
        ctx.fillStyle = 'rgba(10, 12, 18, 0.68)'; ctx.strokeStyle = TIER_COLORS[w.tier] || '#cbd5e1';
        ctx.lineWidth = w.tier >= 3 ? 2.5 : 1.8;
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawAtlasIcon(ctx, w.icon, 0, 0, 24, false, w.angle + Math.PI * 0.25);
        ctx.restore();
      }
    }
    drawCombat(r,t,camX,camY,viewW,viewH);

    // 9. Floating Numbers
    ctx.textAlign = 'center';
    for (const tx of r.texts) {
      if(tx.x<camX-90||tx.y<camY-40||tx.x>camX+viewW+90||tx.y>camY+viewH+45)continue;
      ctx.globalAlpha = clamp(tx.life / tx.maxLife, 0, 1);
      ctx.font=`900 ${Math.round(tx.size*(isMobile?1.16:1)*(tx.size>=18?1+.23*(tx.life/tx.maxLife)**5:1))}px Vazirmatn,sans-serif`;
      ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.lineWidth = 3.2;
      ctx.strokeText(tx.txt, tx.x, tx.y);
      ctx.fillStyle = tx.color; ctx.fillText(tx.txt, tx.x, tx.y);
    }
    // 9b. Tactical Manual Aim Crosshair & Sightline
    if ((!autoAim || aimJoy.active) && screen === 'WAVE') {
      const pyE = elevY(p.x, p.y) - 8;
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(p.x, pyE); ctx.lineTo(mouse.wx, mouse.wy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.translate(mouse.wx, mouse.wy);
      const pulse = 1 + Math.sin(t * 9) * 0.08;
      ctx.strokeStyle = '#090b10'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 14 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 14 * pulse, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
        ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
        ctx.stroke();
      }
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    ctx.restore();

    // 10. Screen-Space Damage Vignette
    // Live Tactical Minimap (throttled ~10 Hz to save mobile CPU/GPU)
    r._mmFrame = ((r._mmFrame || 0) + 1) % (lite?12:6);
    const mmC = document.getElementById('minimapCanvas');
    if (mmC && screen === 'WAVE' && r._mmFrame === 0) {
      const mg = mmC.getContext('2d');
      const mw = mmC.width, mh = mmC.height;
      const sc = mw / ARENA_W;
      mg.clearRect(0, 0, mw, mh);
      mg.fillStyle = '#0c273b';
      mg.fillRect(0, 0, mw, mh);
      if(pixelMapCanvas)mg.drawImage(pixelMapCanvas,0,0,mw,mh);

      // Runes
      mg.fillStyle = '#22d3ee';
      for (const rn of r.runes) mg.fillRect(rn.x * sc - 2, rn.y * sc - 2, 4, 4);
      // Enemies & Bosses
      for (const en of r.enemies) {
        mg.fillStyle = en.kind === 'roshan' ? '#facc15' : '#ef4444';
        const sz = en.kind === 'roshan' ? 5 : 2;
        mg.fillRect(en.x * sc - sz / 2, en.y * sc - sz / 2, sz, sz);
      }
      // Squad Teammates
      if (r.allies) {
        for (const al of r.allies) {
          mg.fillStyle = al.color;
          mg.beginPath(); mg.arc(al.x * sc, al.y * sc, 3.2, 0, Math.PI * 2); mg.fill();
        }
      }
      // Player dot
      mg.fillStyle = '#ffffff';
      mg.beginPath(); mg.arc(p.x * sc, p.y * sc, 3.8, 0, Math.PI * 2); mg.fill();
      mg.strokeStyle = '#facc15'; mg.lineWidth = 1.5; mg.stroke();
    }

    if (r.vignetteAlpha > 0.01) {
      const grad = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.3, vw / 2, vh / 2, Math.max(vw, vh) * 0.72);
      grad.addColorStop(0, 'rgba(220,38,38,0)'); grad.addColorStop(1, `rgba(220,38,38,${r.vignetteAlpha * 0.55})`);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, vw, vh);
    }

    // 12. Floating Mobile Dual-Stick Joysticks (Left = Move, Right = Manual Aim)
    if (screen === 'WAVE') {
      if (joy.active) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.fillStyle = 'rgba(15,23,42,0.38)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(joy.sx, joy.sy, 54, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(251,191,36,0.82)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(joy.cx, joy.cy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      if (aimJoy.active) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56,189,248,0.45)'; ctx.fillStyle = 'rgba(15,23,42,0.38)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(aimJoy.sx, aimJoy.sy, 54, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(56,189,248,0.86)'; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(aimJoy.cx, aimJoy.cy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
  }

  /* ================= HUD UPDATES ================= */
  function buildSkillBar(r) {
    const bar = document.getElementById('skillBar');
    let html = '';
    r.hero.skills.forEach((sk, i) => {
      const lv = (r.skillLevels && r.skillLevels[i]) || 1;
      html += `<button class="skill-slot" id="skBtn_${i}" title="${sk.name} (Lv.${lv}): ${sk.desc}">
        <span class="skill-lv" id="skLv_${i}">Lv.${lv}</span>
        <span class="skill-key">${sk.key}</span>
        <i class="spellArt" style="--n:${CHAMPS.indexOf(r.hero.id)*3+i}"></i>
        <span class="skill-mana">${Math.max(6,Math.round(sk.mana*.88**hasItem(r,'kaya')))}</span>
        <div class="skill-cd-overlay hidden" id="skCd_${i}"></div>
      </button>`;
    });
    html += `<button class="skill-slot" id="blinkBtn" title="Blink Dagger (Space) — 18 MP | 9.5s CD">
      <span class="skill-key">SPC</span>
      <i class="spellArt" style="--n:15"></i>
      <span class="skill-mana">${Math.max(10,Math.round(18*.88**hasItem(r,'kaya')))}</span>
      <div class="skill-cd-overlay hidden" id="blinkCd"></div>
    </button>`;
    html += `<button class="skill-slot" id="jumpBtn" title="پرش (Shift یا E)">
      <span class="skill-key">E/SHF</span>
      <i class="spellArt" style="--n:16"></i>
      <div class="skill-cd-overlay hidden" id="jumpCd"></div>
    </button>`;
    bar.innerHTML = html;
    function bindMultiTouchSkill(el, action) {
      if (!el) return;
      let lastTouchTs = 0;
      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        lastTouchTs = performance.now();
        initAudio();
        action();
      }, { passive: false });
      el.addEventListener('click', (e) => {
        if (performance.now() - lastTouchTs < 380) return;
        initAudio();
        action();
      });
    }
    r.hero.skills.forEach((_, i) => {
      bindMultiTouchSkill(document.getElementById(`skBtn_${i}`), () => useSkill(run, i));
    });
    bindMultiTouchSkill(document.getElementById('blinkBtn'), () => useBlink(run));
    bindMultiTouchSkill(document.getElementById('jumpBtn'), () => useJump(run));
  }

  function buildWeaponDock(r) {
    const dock = document.getElementById('weaponDock');
    if (!dock) return;
    let html = '';
    for (let i = 0; i < 6; i++) {
      const w = r.weapons[i];
      if (w) {
        const col = TIER_COLORS[w.tier] || '#d1d5db';
        const roman = ['', 'I', 'II', 'III', 'IV', 'V'][w.tier] || w.tier;
        html += `<div class="wd-slot" style="border-color:${col};box-shadow:0 0 8px ${col}44" title="${w.name} (${TIER_NAMES[w.tier] || ''})">
          ${iconHTML(w.icon, 30)}
          <span class="wd-tier" style="color:${col}">${roman}</span>
          <div class="wd-cd" id="wdCd_${i}" style="transform:scaleY(0)"></div>
        </div>`;
      } else {
        html += `<div class="wd-slot" style="opacity:0.28;border-style:dashed;"></div>`;
      }
    }
    dock.innerHTML = html;
  }

  function updateHUD(r) {
    const badge=document.getElementById('biomeBadge');if(badge&&r.roundName&&badge.textContent!==r.roundName){badge.textContent=r.roundName;badge.style.color='#ffe89e'}
    const eff = getEffectiveStats(r);
    const p = r.player;
    document.getElementById('hpFill').style.width = `${Math.max(0, Math.min(100, (p.hp / eff.maxHp) * 100))}%`;
    document.getElementById('hpText').textContent = `${Math.ceil(p.hp)} / ${eff.maxHp}`;
    document.getElementById('xpFill').style.width = `${Math.max(0, Math.min(100, (r.xp / r.xpNeeded) * 100))}%`;
    document.getElementById('xpText').textContent = `LV. ${r.level} (${Math.floor(r.xp)}/${r.xpNeeded})`;
    document.getElementById('mpFill').style.width = `${Math.max(0, Math.min(100, (p.mp / p.maxMp) * 100))}%`;
    document.getElementById('mpText').textContent = `${Math.floor(p.mp)} / ${p.maxMp} MP`;
    document.getElementById('goldText').textContent = r.gold;

    const bagEl = document.getElementById('bagPill');
    if (r.bagGold > 0) { bagEl.textContent = `+${r.bagGold}`; bagEl.classList.remove('hidden'); }
    else bagEl.classList.add('hidden');

    const aegisEl = document.getElementById('aegisPill');
    aegisEl.classList.toggle('hidden', !r.aegis);

    document.getElementById('waveLabel').textContent = r.mode === 'campaign'
      ? `مرحله ${r.stageNum} • موج ${r.wave}/${maxWaves}`
      : (r.endless ? `موج ${r.wave} (بی‌پایان)` : `موج ${r.wave}/${maxWaves}`);
    const wt = Math.ceil(r.waveTime);
    const timerEl = document.getElementById('waveTimer');
    timerEl.textContent = wt;
    timerEl.classList.toggle('urgent', wt <= 5);

    // Boss HP Bar
    const rosh = r.enemies.find(e => e.kind === 'roshan');
    const bossWrap = document.getElementById('bossBarWrap');
    if (rosh) {
      bossWrap.classList.add('active');
      document.getElementById('bossName').textContent=overlords[lordId(r)]+(rosh.reincarnating>0?'  •  بازگشت':rosh.bossPhase===2?'  •  خشم':'  •  فاز اول');
      document.getElementById('bossHpFill').style.width = `${Math.max(0, (rosh.hp / rosh.maxHp) * 100)}%`;
      document.getElementById('bossHpText').textContent = `${Math.ceil(rosh.hp)} / ${rosh.maxHp}`;
    } else {
      bossWrap.classList.remove('active');
    }

    // Active Rune Banner
    const rb = document.getElementById('runeBanner');
    if (p.buffs.runeType && p.buffs.runeTimer > 0) {
      const names = { dd: '⚡ Double Damage', haste: '💨 Haste', regen: '💚 Regen', arcane: '🔮 Arcane' };
      rb.textContent = `${names[p.buffs.runeType]} (${Math.ceil(p.buffs.runeTimer)}s)`;
      rb.classList.add('active');
    } else {
      rb.classList.remove('active');
    }

    // Skill Cooldowns
    r.hero.skills.forEach((sk, i) => {
      const btn = document.getElementById(`skBtn_${i}`);
      const cdEl = document.getElementById(`skCd_${i}`);
      if (!btn || !cdEl) return;
      const cd = p.skillCds[i];
      if (cd > 0.05) {
        cdEl.textContent = cd.toFixed(1);
        cdEl.classList.remove('hidden');
        btn.classList.remove('ready');
      } else {
        cdEl.classList.add('hidden');
        btn.classList.toggle('ready',p.mp>=Math.max(6,Math.round(sk.mana*.88**hasItem(r,'kaya'))));
        btn.classList.toggle('oom', p.mp < Math.max(6,Math.round(sk.mana*.88**hasItem(r,'kaya'))));
      }
    });
    const bCdEl = document.getElementById('blinkCd');
    if (bCdEl) {
      if (p.blinkCd > 0.05) { bCdEl.textContent = p.blinkCd.toFixed(1); bCdEl.classList.remove('hidden'); }
      else bCdEl.classList.add('hidden');
    }
    const jCdEl = document.getElementById('jumpCd');
    if (jCdEl) {
      if ((p.jumpCd || 0) > 0.05) { jCdEl.textContent = p.jumpCd.toFixed(1); jCdEl.classList.remove('hidden'); }
      else jCdEl.classList.add('hidden');
    }
    // Bottom-right Weapon Dock live cooldown overlays
    for (let i = 0; i < r.weapons.length; i++) {
      const el = document.getElementById(`wdCd_${i}`);
      const w = r.weapons[i];
      if (el && w) {
        const frac = clamp(w.cdLeft / Math.max(0.12, w.cd), 0, 1);
        el.style.transform = `scaleY(${frac.toFixed(2)})`;
      }
    }
  }

  /* ================= BETWEEN-WAVE FLOW (CRATES -> LEVELUP -> SHOP) ================= */
  function finishWave(r) {
    SFX.waveEnd();
    if (r.wave > bestWave) {
      bestWave = r.wave;
      try { localStorage.setItem('dotato_best_wave', String(bestWave)); } catch (_) {}
    }

    // Uncollected gold goes to Bag for next wave (Brotato mechanic!)
    let uncollected = 0;
    for (const d of r.drops) if (d.type === 'gold') uncollected += d.val;
    r.bagGold=Math.min(80,r.bagGold+Math.round((uncollected+(r.looseGold||0))*.65)); r.gold+=6+Math.min(12,2*r.wave);r.looseGold=0;

    // Harvesting payout (+5% growth per wave!)
    const eff = getEffectiveStats(r);
    const harv = Math.max(0, Math.round(eff.harvesting));
    r.lastHarvest = harv;
    if (harv > 0) {
      r.gold += harv;
      gainXP(r, Math.round(harv * 0.7));
      r.stats.harvesting = Math.round(r.stats.harvesting + Math.max(1, Math.ceil(r.stats.harvesting * 0.05)));
    }

    // Check Victory
    if (!r.endless && r.wave >= maxWaves) {
      endRun(r, true);
      return;
    }

    r.rerollCost = Math.max(2, Math.floor(r.wave * 0.8 + 1));
    r.lvlRerollCost = 2;
    proceedBetweenWaves(r);
  }

  function proceedBetweenWaves(r) {
    hideAllOverlays();
    document.getElementById('hud').classList.add('hidden');
    if (r.pendingCrates > 0) { openCrateModal(r); return; }
    if (r.pendingLevelUps > 0) { openLevelUpModal(r); return; }
    openShop(r);
  }

  let currentCrateItem = null;
  function openCrateModal(r) {
    screen = 'CRATE';
    currentCrateItem = pickRandomItem(r);
    const sellVal = Math.floor(currentCrateItem.price*.5);
    document.getElementById('crateRemaining').textContent = `${r.pendingCrates} صندوقچه باقی‌مانده`;
    document.getElementById('crateBody').innerHTML = `
      <div class="shop-card tier-${currentCrateItem.tier}" style="text-align:right;">
        <div class="card-head">
          <div class="card-icon-box">${iconHTML(currentCrateItem.icon, 36)}</div>
          <div>
            <div class="card-title" style="color:${TIER_COLORS[currentCrateItem.tier]}">${currentCrateItem.name}</div>
            <div class="card-sub">${TIER_NAMES[currentCrateItem.tier]} • آیتم Dota 2</div>
          </div>
        </div>
        <div class="card-stats"><span class="st-info">${currentCrateItem.desc}</span></div>
      </div>`;
    document.getElementById('crateRecycleBtn').textContent = `♻️ فروش (+${sellVal} طلا)`;
    document.getElementById('crateOverlay').classList.remove('hidden');
  }

  function openLevelUpModal(r) {
    screen = 'LEVELUP';
    document.getElementById('lvlUpLeft').textContent = `${r.pendingLevelUps} ارتقا باقی‌مانده`;
    document.getElementById('lvlGold').textContent = `◆ ${r.gold}`;
    const rrBtn = document.getElementById('lvlRerollBtn');
    rrBtn.textContent = `🎲 ری‌رول (${r.lvlRerollCost})`;
    rrBtn.disabled = r.gold < r.lvlRerollCost;

    const eff = getEffectiveStats(r);
    const pool = [...LEVEL_UPGRADES].sort(() => Math.random() - 0.5).slice(0, 4);
    const grid = document.getElementById('upgradeGrid');
    grid.innerHTML = '';
    pool.forEach(u => {
      const tier = rollTier(r.wave, eff.luck);
      const val = u.vals[tier - 1] !== undefined ? u.vals[tier - 1] : Math.round(u.vals[u.vals.length - 1] * 1.45);
      const div = document.createElement('div');
      div.className = `upgrade-card tier-${tier}`;
      div.style.borderTop = `5px solid ${TIER_COLORS[tier]}`;
      div.innerHTML = `
        <div class="card-icon-box">${iconHTML(u.icon, 36)}</div>
        <div style="font-weight:900;font-size:14px;color:${TIER_COLORS[tier]}">${u.name}</div>
        <div class="st-pos" style="font-size:18px;font-family:Inter,sans-serif;">+${val}${u.unit}</div>
        <div style="font-size:11px;color:#9ca3af;">${TIER_NAMES[tier]}</div>`;
      div.addEventListener('click', () => {
        initAudio(); SFX.buy();
        r.stats[u.stat] = (r.stats[u.stat] || 0) + val;
        r.pendingLevelUps--;
        proceedBetweenWaves(r);
      });
      grid.appendChild(div);
    });
    document.getElementById('levelUpOverlay').classList.remove('hidden');
  }

  function rollTier(wave, luck) {
    const l = Math.max(0, luck);
    // Wave-proportional tiers: Wave 1-4 (T1-T2), Wave 5-9 (T2-T3), Wave 10-15 (T3-T4), Wave 16+ (T4-T5 Mythic!)
    const p5 = wave >= 15 ? Math.min(0.36, (wave - 14) * 0.045 + l * 0.002) : 0;
    const p4 = wave >= 9  ? Math.min(0.42, (wave - 8) * 0.038 + l * 0.0025) : 0;
    const p3 = wave >= 4  ? Math.min(0.44, (wave - 3) * 0.045 + l * 0.003) : 0;
    const p2 = wave >= 2  ? Math.min(0.48, 0.22 + wave * 0.025 + l * 0.003) : 0.10;
    const roll = Math.random();
    if (roll < p5) return 5;
    if (roll < p5 + p4) return 4;
    if (roll < p5 + p4 + p3) return 3;
    if (roll < p5 + p4 + p3 + p2) return 2;
    return 1;
  }

  function pickRandomItem(r) {
    const eff = getEffectiveStats(r);
    const maxT = rollTier(r.wave, eff.luck);
    const cands = ITEMS.filter(it => it.tier <= maxT);
    return cands[Math.floor(Math.random() * cands.length)] || ITEMS[0];
  }

  function rollShopOffers(r, preserveLocked = true) {
    const eff = getEffectiveStats(r);
    const next = [];
    for (let i = 0; i < 4; i++) {
      const prev = r.shopOffers[i];
      if (preserveLocked && prev && prev.locked && !prev.sold) {
        next.push(prev);
        continue;
      }
      const isWeapon = i < 2 ? Math.random() < 0.72 : Math.random() < 0.35;
      if (isWeapon) {
        const w = WEAPONS[Math.floor(Math.random() * WEAPONS.length)];
        const tier = rollTier(r.wave, eff.luck);
        const price = Math.round(w.price * Math.pow(1.75, tier - 1) * (1 + (r.wave - 1) * 0.05));
        next.push({ kind: 'weapon', data: w, tier, price, locked: false, sold: false });
      } else {
        const it = pickRandomItem(r);
        const price = Math.round(it.price * (1 + (r.wave - 1) * 0.06));
        next.push({ kind: 'item', data: it, tier: it.tier, price, locked: false, sold: false });
      }
    }
    r.shopOffers = next;
  }

  function getItemPrice(r, item) {

    return item.price;
  }

  // Recursive Dota 2 Recipe Solver: matches direct components AND sub-components (e.g. Vitality Booster inside Soul Booster inside Octarine Core!)
  function getRecipePlan(r, item) {
    const fullPrice = getItemPrice(r, item);
    if (!item.recipe || !item.recipe.length) {
      return { fullPrice, netPrice: fullPrice, ownedIndices: [], tree: null, canCombine: false };
    }
    const used = new Set();
    const ownedIndices = [];
    let discount = 0;

    function resolveNode(itDef, depth) {
      if (!itDef) return null;
      if (depth > 0) {
        for (let i = 0; i < r.items.length; i++) {
          if (!used.has(i) && r.items[i] && r.items[i].id === itDef.id) {
            used.add(i);
            ownedIndices.push(i);
            discount += getItemPrice(r, itDef);
            return { def: itDef, owned: true, children: [] };
          }
        }
      }
      const children = [];
      if (itDef.recipe && itDef.recipe.length && depth < 10) {
        for (const cid of itDef.recipe) {
          const cDef = ITEMS.find(x => x.id === cid);
          if (cDef) children.push(resolveNode(cDef, depth + 1));
        }
      }
      return { def: itDef, owned: false, children };
    }

    const tree = resolveNode(item, 0);
    const netPrice = Math.max(0, fullPrice - discount);
    return { fullPrice, netPrice, ownedIndices, tree, canCombine: ownedIndices.length > 0 };
  }

  function removeItemAt(r, idx) {
    if (!r || !r.items || idx < 0 || idx >= r.items.length) return null;
    const [removed] = r.items.splice(idx, 1);
    if (removed && removed.mods) {
      for (const [k, v] of Object.entries(removed.mods)) {
        r.stats[k] = (r.stats[k] || 0) - v;
      }
    }
    const eff = getEffectiveStats(r);
    if (r.player && r.player.hp > eff.maxHp) r.player.hp = Math.max(1, eff.maxHp);
    renderHudItemsBar(r);
    return removed;
  }

  function buyDotaItem(r, item) {
    const plan = getRecipePlan(r, item);
    const resultingSlots = r.items.length - plan.ownedIndices.length + 1;
    if (resultingSlots > MAX_ITEM_SLOTS) {
      showToast('🎒 ۶ اسلات آیتم پر است! یک آیتم بفروشید یا آیتم ترکیبی بسازید.');
      return false;
    }
    if (r.gold < plan.netPrice) {
      showToast('◆ طلای کافی ندارید!');
      return false;
    }
    r.tradeUndo={items:r.items.slice(),stats:{...r.stats},gold:r.gold,hp:r.player.hp,wish:r.wish};
    if(item.id===r.wish)r.wish=null;
    r.gold -= plan.netPrice;
    const sortedIdxs = [...plan.ownedIndices].sort((a, b) => b - a);
    for (const idx of sortedIdxs) removeItemAt(r, idx);
    applyItem(r, item);
    if (plan.ownedIndices.length > 0) {
      SFX.merge();
      showToast(`⚡ ترکیب Dota 2 انجام شد: ${item.name} ساخته شد!`);
    } else {
      SFX.buy();
      showToast(`✅ ${item.name} به اسلات ${r.items.length}/6 اضافه شد!`);
    }
    r.selectedOwnedIdx = -1;
    return true;
  }

  function renderTreeBranchHTML(r, node, isSub = false) {
    const sz = isSub ? 36 : 42;
    const price=getRecipePlan(r,node.def).netPrice;
    let subHtml = '';
    if (!node.owned && node.children && node.children.length > 0) {
      subHtml = `<div class="d2-stem" style="height:8px;"></div>
        <div class="d2-branch-group" style="padding-top:8px;gap:5px;">
          ${node.children.map(ch => `<div class="d2-branch-item">${renderTreeBranchHTML(r, ch, true)}</div>`).join('')}
        </div>`;
    }
    return `
      <button type="button" class="d2-tree-node tier-${node.def.tier}${node.owned ? ' owned' : ''}" data-jump-id="${node.def.id}" title="${node.def.name}: ${node.def.desc}">
        ${node.owned ? '<span class="d2-tree-check">✓</span>' : ''}
        ${iconHTML(node.def.icon, sz)}
        <div class="d2-tree-node-name">${node.def.name}</div>
        <div class="d2-tree-node-cost">${node.owned ? 'دارید' : price + '◆'}</div>
      </button>
      ${subHtml}`;
  }

  function openShop(r) {
    screen = 'SHOP';
    joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0;
    aimJoy.active = false; aimJoy.id = null; aimJoy.dx = 0; aimJoy.dy = 0;
    const lvBar = document.getElementById('liveLevelUpBar');
    if (lvBar) lvBar.classList.add('hidden');
    r.selectedWeaponIdx = -1;
    r.selectedOwnedIdx = -1;
    r.tradeUndo=null;
    document.getElementById('shopOverlay').classList.remove('hidden');
    document.getElementById('market').classList.remove('showStats');
    r.shopCat='combo';r.shopSearch='';document.getElementById('shopSearchInput').value='';
    r.selectedShopId=r.wish||targets[r.hero.id];renderShopUI(r);

  }

  function renderShopUI(r) {
    const eff = getEffectiveStats(r);
    document.getElementById('shopTitle').textContent=`بازار • موج ${r.wave}`;
    if(r.shopWave!==r.wave){r.shopWave=r.wave;document.getElementById('toast').classList.remove('show')}
    document.getElementById('harvestNote').textContent = r.lastHarvest > 0 ? `(+${r.lastHarvest} طلا از برداشت)` : '';
    document.getElementById('shopGoldText').textContent = r.gold;
    const rrBtn = document.getElementById('shopRerollBtn');
    if (rrBtn) rrBtn.classList.add('hidden');
    document.getElementById('nextWaveBtn').textContent=`موج ${r.wave+1} ◀`;

    const activeCat = r.shopCat || 'upgrades';
    const q = (r.shopSearch || '').trim().toLowerCase();
    document.querySelectorAll('#shopFilterBar .shop-tab').forEach(tb => {
      tb.classList.toggle('active', tb.dataset.cat === activeCat);
    });

    const cardsEl = document.getElementById('shopCards');
    const inspEl = document.getElementById('shopInspector');
    const savedScroll=cardsEl.scrollTop;cardsEl.innerHTML='';

    const waveTier = Math.min(5, Math.max(1, Math.floor((r.wave + 2) / 4)));
    let catalog = [];
    if (activeCat === 'weapons') {
      catalog = WEAPONS.map(w => ({
        kind: 'weapon', id: 'w_' + w.id, data: w, tier: waveTier,
        price: Math.round(w.price * TIER_PRICE_MULT[waveTier] * (1 + (r.wave - 1) * 0.03))
      }));
    } else {
      let list = ITEMS.filter(it => {
        if (q && !(it.name.toLowerCase().includes(q) || (it.desc || '').toLowerCase().includes(q))) return false;
        if (activeCat === 'combo') return Boolean(it.synergy && it.synergy.includes(r.hero.id));
        if (activeCat === 'upgrades') return Boolean(it.recipe && it.recipe.length > 0);
        if (activeCat === 'basic') return !it.recipe || it.recipe.length === 0;
        if (activeCat === 'all') return true;
        return (it.cat || 'basic') === activeCat;
      });
      list.sort((a, b) => {
        if ((a.tier || 1) !== (b.tier || 1)) return (a.tier || 1) - (b.tier || 1);
        return a.price - b.price;
      });
      catalog = list.map(it => {
        const plan = getRecipePlan(r, it);
        return { kind: 'item', id: it.id, data: it, tier: it.tier || 1, price: plan.netPrice, plan };
      });
    }

    // Keep selectedShopId even if user jumped via tree to an item in another tab
    const selItemObj = activeCat !== 'weapons' ? ITEMS.find(x => x.id === r.selectedShopId) : null;
    if (!selItemObj && !catalog.some(c => c.id === r.selectedShopId) && catalog.length > 0) {
      r.selectedShopId = catalog[0].id;
    }

    if(!catalog.length)cardsEl.innerHTML='<div class=missing>موردی پیدا نشد</div>';
    catalog.forEach(off => {
      const cell = document.createElement('button');
      const isSelected = r.selectedShopId === off.id;
      const ownedCnt = off.kind === 'item' ? hasItem(r, off.data.id) : 0;
      const isSyn = off.kind === 'item' && off.data.synergy && off.data.synergy.includes(r.hero.id);
      const canCombine = off.kind === 'item' && off.plan && off.plan.canCombine;
      cell.setAttribute('aria-label',off.data.name);cell.className = `dota-item-cell tier-${off.tier}${isSelected ? ' selected' : ''}${canCombine ? ' can-combine' : ''}`;
      cell.title = off.data.name;
      cell.innerHTML = `
        ${isSyn?'<span class=star>✦</span>':''}
        ${ownedCnt > 0 ? `<span class="dota-cell-badge">×${ownedCnt}</span>` : (canCombine ? '<span class="dota-cell-badge" style="background:#0284c7;">⚡</span>' : '')}
        ${iconHTML(off.data.icon, 42)}
        <span class="dota-cell-price${r.gold < off.price ? ' unaffordable' : ''}">${off.price}◆</span>`;
      cell.addEventListener('click', () => {
        initAudio();
        r.selectedShopId = off.id;
        r.selectedOwnedIdx = -1;
        renderShopUI(r);
      });
      cardsEl.appendChild(cell);
    });cardsEl.scrollTop=savedScroll;

    // 2. Authentic Dota 2 Bottom Inspector + Branching Visual Build Tree
    let sel = catalog.find(c => c.id === r.selectedShopId);
    if (!sel && selItemObj) {
      const plan = getRecipePlan(r, selItemObj);
      sel = { kind: 'item', id: selItemObj.id, data: selItemObj, tier: selItemObj.tier || 1, price: plan.netPrice, plan };
    }
    if (!sel) sel = catalog[0];

    if (sel && inspEl) {
      if (sel.kind === 'weapon') {
        const w = sel.data;
        const dmg = Math.round(w.dmg * TIER_MULT[sel.tier]);
        const tagsFa = w.tags.map(t => WEAPON_SETS[t]?.fa || t).join(' • ');
        const canMergeBuy = r.weapons.length >= 6 && r.weapons.some(o => o.id === w.id && o.tier === sel.tier && o.tier < 5);
        const slotsFull = r.weapons.length >= 6 && !canMergeBuy;
        const canBuy = r.gold >= sel.price && !slotsFull;
        inspEl.innerHTML = `
          <div class="dota-insp-top">
            <div class="card-icon-box" style="width:52px;height:52px;">${iconHTML(w.icon, 40)}</div>
            <div class="dota-insp-info">
              <div class="dota-insp-name" style="color:${TIER_COLORS[sel.tier]}">${w.name} • ${TIER_NAMES[sel.tier]}</div>
              <div class="dota-insp-desc">دمیج: <b>${dmg}</b> | کول‌داون: <b>${w.cd}s</b> | برد: <b>${w.range}</b> | <span style="color:#facc15;">${tagsFa}</span></div>
            </div>
            <button id="shopBuySelectedBtn" class="b-btn ${canBuy ? 'green' : ''}" style="padding:8px 16px;font-size:13px;" ${canBuy ? '' : 'disabled'}>
              ${slotsFull ? 'ظرفیت سلاح پر' : `خرید سلاح (${sel.price} ◆)`}
            </button>
          </div>`;
        const scroll=inspEl.querySelector('.d2-tree-box');if(scroll)scroll.scrollLeft=(scroll.scrollWidth-scroll.clientWidth)/2;const bBtn = document.getElementById('shopBuySelectedBtn');
        if (bBtn) bBtn.addEventListener('click', () => {
          initAudio();
          if (r.gold < sel.price) return;
          const mergeTarget = r.weapons.find(o => o.id === w.id && o.tier === sel.tier && o.tier < 5);
          if (r.weapons.length >= 6 && !mergeTarget) return;
          r.tradeUndo=null;r.gold-=sel.price;
          if (r.weapons.length >= 6 && mergeTarget) {
            mergeTarget.tier++;
            SFX.merge();
            showToast(`⚡ ترکیب خودکار سلاح: ${mergeTarget.name} (${TIER_NAMES[mergeTarget.tier]})`);
          } else {
            r.weapons.push({ ...w, tier: sel.tier, cdLeft: 0, recoil: 0, angle: 0, swingDir: 1, uid: r.nextUid++ });
            SFX.buy();
          }
          renderShopUI(r);
        });
      } else {
        const it = sel.data;
        const plan = sel.plan;
        const resultingSlots = r.items.length - plan.ownedIndices.length + 1;
        const slotsFull = resultingSlots > MAX_ITEM_SLOTS;
        const canBuy = r.gold >= plan.netPrice && !slotsFull;
        const upgradesTo = ITEMS.filter(x => x.recipe && x.recipe.includes(it.id));

        // Build Visual Dota 2 Tree (Parents on top -> Focal Item in middle -> Branching Sub-Components below!)
        let parentsHtml = '';
        if (upgradesTo.length > 0) {
          parentsHtml = `
            <div class="d2-tree-label">مسیرهای ارتقا</div>
            <div class="d2-parent-group">
              ${upgradesTo.map(u => `
                <div class="d2-parent-item">
                  <button type="button" class="d2-tree-node tier-${u.tier}" data-jump-id="${u.id}" title="${u.name}">
                    ${iconHTML(u.icon, 32)}
                    <div class="d2-tree-node-name">${u.name}</div>
                    <div class="d2-tree-node-cost">${getRecipePlan(r, u).netPrice}◆</div>
                  </button>
                </div>`).join('')}
            </div>
            <div class="d2-stem"></div>`;
        }

        let childrenHtml = '';
        if (plan.tree && plan.tree.children && plan.tree.children.length > 0) {
          childrenHtml = `
            <div class="d2-stem"></div>
            <div class="d2-branch-group">
              ${plan.tree.children.map(ch => `<div class="d2-branch-item">${renderTreeBranchHTML(r, ch, false)}</div>`).join('')}
            </div>`;
        }

        const isOwnedSelf = hasItem(r, it.id) > 0;
        const treeSection = (upgradesTo.length > 0 || (plan.tree && plan.tree.children.length > 0)) ? `
          <div class="d2-tree-box"><div class="roots">
            ${parentsHtml}
            <div class="d2-tree-node focal${isOwnedSelf ? ' owned' : ''}" style="cursor:default;">
              ${isOwnedSelf ? '<span class="d2-tree-check">✓</span>' : ''}
              ${iconHTML(it.icon, 48)}
              <div class="d2-tree-node-name" style="color:#f5c542;font-size:10px;max-width:96px;">${it.name}</div>
              <div class="d2-tree-node-cost">${plan.netPrice}◆</div>
            </div>
            ${childrenHtml}
          </div></div>` : '';

        const btnLabel = slotsFull
          ? '۶ اسلات پر است (بفروشید)'
          : (plan.canCombine ? `ساخت ${plan.netPrice}` : `خرید ${plan.netPrice}`);

        inspEl.innerHTML = `
          <div class="dota-insp-top">
            <div>${iconHTML(it.icon, 52)}</div>
            <div class="dota-insp-info">
              <div class="dota-insp-name" style="color:${TIER_COLORS[it.tier]}">${it.name}</div>
              <div class="dota-insp-desc">${it.desc.split("(")[0]}</div>
            </div>
            <button id="shopBuySelectedBtn" class="b-btn ${canBuy ? 'green' : ''}" style="padding:8px 16px;font-size:13px;" ${canBuy ? '' : 'disabled'}>
              ${btnLabel}
            </button>
          </div>
          ${treeSection}`;

        const scroll=inspEl.querySelector('.d2-tree-box');if(scroll)scroll.scrollLeft=(scroll.scrollWidth-scroll.clientWidth)/2;const bBtn = document.getElementById('shopBuySelectedBtn');
        if (bBtn) bBtn.addEventListener('click', () => {
          initAudio();
          if (buyDotaItem(r, it)) renderShopUI(r);
        });
        inspEl.querySelectorAll('[data-jump-id]').forEach(el => {
          el.addEventListener('click', () => {
            initAudio();
            r.selectedOwnedIdx=-1;r.selectedShopId=el.getAttribute('data-jump-id');
            renderShopUI(r);
          });
        });
      }
    } else if (inspEl) {
      inspEl.innerHTML = '<div style="font-size:12px;color:#94a3b8;text-align:center;">روی یکی از آیکون‌های بالا بزنید تا درختچه ساخت و جزئیات آن نمایش داده شود.</div>';
    }

    // 3. Strict 6-Slot Owned Dota 2 Inventory Bar + Sell (50%)
    document.getElementById('itemCountText').textContent = r.items.length;
    const strip = document.getElementById('ownedItemsStrip');
    strip.innerHTML = '';
    for (let i = 0; i < MAX_ITEM_SLOTS; i++) {
      const it = r.items[i];
      const slot = document.createElement('div');
      if (it) {
        slot.className = `dota-inv-slot${r.selectedOwnedIdx === i ? ' selected' : ''}`;
        slot.style.borderColor = r.selectedOwnedIdx === i ? '#facc15' : TIER_COLORS[it.tier || 1];
        slot.title = `${it.name}: ${it.desc}`;
        slot.innerHTML = `${iconHTML(it.icon, 38)}<div class="dota-inv-slot-name">${it.name}</div>`;
        slot.addEventListener('click', () => {
          initAudio();
          r.selectedOwnedIdx = (r.selectedOwnedIdx === i) ? -1 : i;
          r.selectedShopId = it.id;
          renderShopUI(r);
        });
      } else {
        slot.className = 'dota-inv-slot empty';
        slot.textContent=i+1;
      }
      strip.appendChild(slot);
    }

    const itemActBar = document.getElementById('itemSlotActionBar');
    if (itemActBar) {
      if (r.selectedOwnedIdx >= 0 && r.items[r.selectedOwnedIdx]) {
        const it = r.items[r.selectedOwnedIdx];
        const sellVal=Math.floor(it.price*.5);
        itemActBar.classList.remove('hidden');
        itemActBar.innerHTML = `
          <div><b style="color:${TIER_COLORS[it.tier || 1]}">${it.name}</b> <span style="font-size:11px;color:#cbd5e1;">— ${it.desc}</span></div>
          <button id="sellOwnedItemBtn" class="b-btn red" style="padding:5px 12px;font-size:12px;">💰 فروش (+${sellVal} ◆)</button>`;
        document.getElementById('sellOwnedItemBtn').addEventListener('click', () => {
          initAudio(); SFX.buy();
          r.tradeUndo=null;r.gold += sellVal;
          removeItemAt(r, r.selectedOwnedIdx);
          r.selectedOwnedIdx = -1;
          showToast(`💰 ${it.name} فروخته شد (+${sellVal} طلا)`);
          renderShopUI(r);
        });
      } else {
        itemActBar.classList.add('hidden');
      }
    }

    // 4. Separate Hero Weapons Panel (completely outside the 6 Dota 2 item slots)
    document.getElementById('weaponCountText').textContent = r.weapons.length;
    const wGrid = document.getElementById('weaponsGrid');
    wGrid.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const w = r.weapons[i];
      const slot = document.createElement('div');
      if (w) {
        slot.className = `weapon-slot ${r.selectedWeaponIdx === i ? 'selected' : ''}`;
        slot.style.borderTop = `4px solid ${TIER_COLORS[w.tier]}`;
        slot.innerHTML = `
          <span class="weapon-tier-dot" style="color:${TIER_COLORS[w.tier]}">T${w.tier}</span>
          ${iconHTML(w.icon, 32)}
          <div style="font-size:9.5px;font-weight:700;text-align:center;line-height:1.1;margin-top:2px;">${w.name}</div>`;
        slot.addEventListener('click', () => {
          r.selectedWeaponIdx = (r.selectedWeaponIdx === i) ? -1 : i;
          renderShopUI(r);
        });
      } else {
        slot.className = 'weapon-slot empty';
        slot.innerHTML = `<span style="font-size:16px;color:#4b5563;">+</span>`;
      }
      wGrid.appendChild(slot);
    }

    const actBar = document.getElementById('weaponActionBar');
    if (r.selectedWeaponIdx >= 0 && r.weapons[r.selectedWeaponIdx]) {
      const w = r.weapons[r.selectedWeaponIdx];
      const matchIdx = r.weapons.findIndex((o, idx) => idx !== r.selectedWeaponIdx && o.id === w.id && o.tier === w.tier && w.tier < 5);
      const sellPrice=Math.floor(w.price*TIER_PRICE_MULT[w.tier]*.5);
      actBar.classList.remove('hidden');
      actBar.innerHTML = `
        <div><b style="color:${TIER_COLORS[w.tier]}">${w.name} (${TIER_NAMES[w.tier]})</b></div>
        <div style="display:flex;gap:6px;">
          ${matchIdx >= 0 ? `<button id="mergeWBtn" class="b-btn blue" style="padding:5px 10px;font-size:12px;">⚡ ترکیب به ${TIER_NAMES[w.tier + 1]}</button>` : ''}
          ${r.weapons.length > 1 ? `<button id="sellWBtn" class="b-btn red" style="padding:5px 10px;font-size:12px;">فروش (+${sellPrice})</button>` : '<span style="color:#9ca3af;">آخرین سلاح قابل فروش نیست</span>'}
        </div>`;
      if (matchIdx >= 0) {
        document.getElementById('mergeWBtn').addEventListener('click', () => {
          initAudio(); SFX.merge();
          w.tier++;
          r.weapons.splice(matchIdx, 1);
          r.selectedWeaponIdx = -1;
          showToast(`⚡ ${w.name} به ${TIER_NAMES[w.tier]} ارتقا یافت!`);
          renderShopUI(r);
        });
      }
      const sellBtn = document.getElementById('sellWBtn');
      if (sellBtn) {
        sellBtn.addEventListener('click', () => {
          initAudio(); SFX.buy();
          r.tradeUndo=null;r.gold += sellPrice;
          r.weapons.splice(r.selectedWeaponIdx, 1);
          r.selectedWeaponIdx = -1;
          renderShopUI(r);
        });
      }
    } else {
      actBar.classList.add('hidden');
    }

    const counts = getSetCounts(r.weapons);
    const setEl = document.getElementById('setTags');
    setEl.innerHTML = Object.entries(counts).map(([tag, cnt]) => {
      const def = WEAPON_SETS[tag];
      const active = cnt >= 2;
      return `<span class="set-pill ${active ? 'active' : ''}">${def.fa}: ${cnt}/6</span>`;
    }).join('');

    // Dota 2 Attributes + Brotato Primary Stats Sidebar
    document.getElementById('dotaAttrsRow').innerHTML = `
      <div class="dota-attr-box" style="color:#f87171;">STR ${eff.str || 0}</div>
      <div class="dota-attr-box" style="color:#4ade80;">AGI ${eff.agi || 0}</div>
      <div class="dota-attr-box" style="color:#38bdf8;">INT ${eff.intel || 0}</div>`;

    const statDefs = [
      ['جان حداکثر', eff.maxHp, 'item_heart', ''],
      ['بازسازی جان', eff.hpRegen, 'stat_regen', ''],
      ['دزدی جان', eff.lifeSteal, 'stat_lifesteal', '%'],
      ['درصد دمیج', eff.dmgPct, 'stat_dmg', '%'],
      ['دمیج سرد', eff.meleeDmg, 'stat_melee', ''],
      ['دمیج دوربرد', eff.rangedDmg, 'stat_ranged', ''],
      ['دمیج جادویی', eff.elemDmg, 'stat_elem', ''],
      ['سرعت حمله', eff.attackSpeed, 'stat_as', '%'],
      ['شانس کریت', eff.crit, 'stat_crit', '%'],
      ['برد (Range)', eff.range, 'stat_range', ''],
      ['زره (Armor)', eff.armor, 'stat_armor', ''],
      ['جاخالی', eff.dodge, 'stat_dodge', '%'],
      ['سرعت حرکت', eff.speed, 'stat_speed', '%'],
      ['شانس (Luck)', eff.luck, 'stat_luck', ''],
      ['برداشت', eff.harvesting, 'stat_harvest', '']
    ];
    document.getElementById('statsList').innerHTML = statDefs.map(([lbl, val, ic, u]) => {
      const v = Math.round(val || 0);
      const cls = v > 0 ? 'pos' : (v < 0 ? 'neg' : '');
      return `<div class="stat-line"><span class="stat-name-wrap">${iconHTML(ic, 18)}${lbl}</span><span class="stat-val ${cls}">${v}${u}</span></div>`;
    }).join('');
    bindMarket(r,sel);
  }

  function buyOffer(r, idx) {
    const off = r.shopOffers[idx];
    if (!off || off.sold || r.gold < off.price) return;
    if (off.kind === 'weapon') {
      const mergeTarget = r.weapons.find(w => w.id === off.data.id && w.tier === off.tier && w.tier < 5);
      if (r.weapons.length >= 6 && !mergeTarget) return;
      r.gold -= off.price;
      off.sold = true;
      if (r.weapons.length >= 6 && mergeTarget) {
        mergeTarget.tier++;
        SFX.merge();
        showToast(`⚡ ترکیب خودکار: ${mergeTarget.name} (${TIER_NAMES[mergeTarget.tier]})`);
      } else {
        r.weapons.push({ ...off.data, tier: off.tier, cdLeft: 0, recoil: 0, angle: 0, swingDir: 1, uid: r.nextUid++ });
        SFX.buy();
      }
    } else {
      r.gold -= off.price;
      off.sold = true;
      applyItem(r, off.data);
      SFX.buy();
    }
    renderShopUI(r);
  }

  function applyItem(r, item) {
    if (!r || !item) return false;
    if (r.items.length >= MAX_ITEM_SLOTS) return false;
    r.items.push(item);
    if (item.mods) {
      for (const [k, v] of Object.entries(item.mods)) {
        r.stats[k] = (r.stats[k] || 0) + v;
      }
    }
    renderHudItemsBar(r);
    return true;
  }

  /* ================= END SCREEN ================= */
  function endRun(r, victory) {
    if(screen==='END')return;screen = 'END';
    clearTimeout(toastTimer);document.getElementById('toast').classList.remove('show');
    hideAllOverlays();
    document.getElementById('hud').classList.add('hidden');
    let earnedCoins = 0;
    let extraNote = '';
    if (r.mode === 'campaign' && r.stageMeta) {
      const firstClear = victory && !metaState.stars[r.stageNum];
      earnedCoins = victory
        ? (r.stageMeta.reward + (firstClear ? Math.round(r.stageMeta.reward * 0.5) : 0))
        : Math.min(70,5*(r.wave-1)+Math.floor(r.kills/6));
      if (victory) {
        const eff = getEffectiveStats(r);
        const hpRatio = r.player.hp / Math.max(1, eff.maxHp);
        const stars = hpRatio >= 0.7 ? 3 : (hpRatio >= 0.35 ? 2 : 1);
        metaState.stars[r.stageNum] = Math.max(metaState.stars[r.stageNum] || 0, stars);
        if (r.stageNum >= metaState.unlockedStage && r.stageNum < 100) {
          metaState.unlockedStage = r.stageNum + 1;
          selectedCampaignStage = metaState.unlockedStage;
          activeCampaignChapter=Math.floor((selectedCampaignStage-1)/10)+1;
        }
        extraNote = `⭐ ${stars} ستاره کسب شد!` + (firstClear ? ' (پاداش اولین فتح +۵۰٪)' : '');
      }
    } else {
      earnedCoins=Math.max(0,(r.wave-1)*10+Math.min(150,Math.floor(r.kills/8))+(victory?110:0));
    }
    metaState.coins += earnedCoins;
    saveMetaState();

    document.getElementById('endTitle').textContent = victory
      ? (r.mode === 'campaign' ? `🏆 مرحله ${r.stageNum} فتح شد!` : '🏆 پیروزی در آرنای DOTATO!')
      : '💀 شکست خوردی!';
    document.getElementById('endTitle').style.color = victory ? '#4ade80' : '#f87171';
    document.getElementById('endSubtitle').textContent = victory
      ? (r.mode === 'campaign'
          ? `${r.stageMeta.title} با موفقیت کامل شد! ${extraNote}`
          : `از هر ${maxWaves} موج جان سالم به در بردی! می‌توانی بازی را در حالت بی‌پایان ادامه بدهی.`)
      : `در موج ${r.wave} سقوط کردی. بیلدت را تغییر بده و دوباره برگرد!`;
    document.getElementById('endStats').innerHTML = `
      <div>هیرو: <b>${r.hero.name} (${r.hero.en})</b></div>
      <div>حالت: <b>${r.mode === 'campaign' ? `بخش داستانی — مرحله ${r.stageNum}/100` : 'سولوی سوروایول'}</b> | سطح: <b>${r.level}</b></div>
      <div>تعداد کشته‌ها: <b>${r.kills}</b> | کل دمیج: <b>${r.totalDamage.toLocaleString()}</b></div>
      <div style="color:#fde047;font-size:15px;margin-top:4px;">🪙 پاداش سکه فروشگاه: <b>+${earnedCoins} سکه</b> (موجودی کل: ${metaState.coins.toLocaleString()})</div>`;
    const endlessBtn = document.getElementById('endlessBtn');
    if (r.mode === 'campaign' && victory && r.stageNum < 100) {
      endlessBtn.textContent = `➡️ مرحله بعدی (مرحله ${r.stageNum + 1})`;
      endlessBtn.classList.remove('hidden');
      endlessBtn.dataset.nextStage = String(r.stageNum + 1);
    } else {
      endlessBtn.textContent = '♾️ ادامه حالت بی‌پایان';
      endlessBtn.dataset.nextStage = '';
      endlessBtn.classList.toggle('hidden', !victory);
    }
    document.getElementById('endOverlay').classList.remove('hidden');
  }

  /* ================= MENU RENDERING ================= */
  function hideAllOverlays() {
    ['menuOverlay', 'crateOverlay', 'levelUpOverlay', 'shopOverlay', 'pauseOverlay', 'endOverlay', 'talentOverlay', 'liveLevelUpBar']
      .forEach(id => { const el = document.getElementById(id); if (el) el.classList.add('hidden'); });
  }
  function renderHudItemsBar(r) {
    const el = document.getElementById('hudItemsBar');
    if (!el || !r) return;
    let h = '';
    for (let i = 0; i < MAX_ITEM_SLOTS; i++) {
      const it = r.items[i];
      h += it ? `<div class="hud-item-mini" style="border-color:${TIER_COLORS[it.tier || 1]};" title="${it.name}">${iconHTML(it.icon, 28)}</div>`
              : `<div class="hud-item-mini" style="opacity:0.35;"></div>`;
    }
    el.classList.toggle('hidden',!r.items.length);el.innerHTML=h;
  }

  /* ================= v9.1 META CURRENCY, SKINS & 100-STAGE CAMPAIGN ENGINE ================= */
  const META_STORAGE_KEY = 'dotato_v91_meta_v1';
  let gameMode = 'campaign'; // 'campaign' | 'survival'
  let selectedCampaignStage = 1;
  let activeCampaignChapter = 1;
  let activeShopHeroFilter = 'all';
  let activeShopSubTab = 'skins';
  let pendingIapPack = null;

  const HERO_SKINS = {
    medusa: [
      { id: 'medusa_default', name: 'مدوسای کلاسیک', rarity: 'کلاسیک', rColor: '#94a3b8', price: 0,    filter: 'none', aura: null, badge: '' },
      { id: 'medusa_emerald', name: 'افعی زمردین',   rarity: 'کمیاب',  rColor: '#38bdf8', price: 400,  filter: 'hue-rotate(45deg) saturate(1.5) brightness(1.1)', aura: '#34d399', badge: '🐍' },
      { id: 'medusa_frost',   name: 'ملکه یخی',      rarity: 'حماسی',  rColor: '#c084fc', price: 900,  filter: 'hue-rotate(155deg) saturate(1.45) brightness(1.18)', aura: '#38bdf8', badge: '❄️' },
      { id: 'medusa_arcana',  name: 'آرکانای طلایی', rarity: 'آرکانا', rColor: '#facc15', price: 1800, filter: 'hue-rotate(-55deg) saturate(1.85) brightness(1.18)', aura: '#facc15', badge: '👑' }
    ],
    axe: [
      { id: 'axe_default', name: 'اَکس کلاسیک',     rarity: 'کلاسیک', rColor: '#94a3b8', price: 0,    filter: 'none', aura: null, badge: '' },
      { id: 'axe_crimson', name: 'جنگجوی خونین',    rarity: 'کمیاب',  rColor: '#38bdf8', price: 400,  filter: 'saturate(1.75) contrast(1.12)', aura: '#ef4444', badge: '🔥' },
      { id: 'axe_shadow',  name: 'شوالیه سایه',     rarity: 'حماسی',  rColor: '#c084fc', price: 900,  filter: 'hue-rotate(255deg) saturate(1.5) brightness(0.95)', aura: '#a855f7', badge: '💀' },
      { id: 'axe_arcana',  name: 'خشم امپراتور',    rarity: 'آرکانا', rColor: '#facc15', price: 1800, filter: 'hue-rotate(36deg) saturate(1.9) brightness(1.15)', aura: '#facc15', badge: '👑' }
    ],
    sniper: [
      { id: 'sniper_default', name: 'اسنایپر کلاسیک', rarity: 'کلاسیک', rColor: '#94a3b8', price: 0,    filter: 'none', aura: null, badge: '' },
      { id: 'sniper_cyber',   name: 'تک‌تیرانداز نئون', rarity: 'کمیاب',  rColor: '#38bdf8', price: 400,  filter: 'hue-rotate(175deg) saturate(1.6) brightness(1.1)', aura: '#22d3ee', badge: '🎯' },
      { id: 'sniper_ghost',   name: 'شکارچی شبح',     rarity: 'حماسی',  rColor: '#c084fc', price: 900,  filter: 'hue-rotate(265deg) saturate(1.45) brightness(1.08)', aura: '#c084fc', badge: '👻' },
      { id: 'sniper_arcana',  name: 'سلطان شلیک',     rarity: 'آرکانا', rColor: '#facc15', price: 1800, filter: 'hue-rotate(24deg) saturate(1.9) brightness(1.16)', aura: '#facc15', badge: '👑' }
    ],
    zeus: [
      { id: 'zeus_default', name: 'زئوس کلاسیک',   rarity: 'کلاسیک', rColor: '#94a3b8', price: 0,    filter: 'none', aura: null, badge: '' },
      { id: 'zeus_storm',   name: 'طوفان بنفش',    rarity: 'کمیاب',  rColor: '#38bdf8', price: 400,  filter: 'hue-rotate(68deg) saturate(1.65) brightness(1.1)', aura: '#c084fc', badge: '⚡' },
      { id: 'zeus_inferno', name: 'خدای آذرخش سرخ', rarity: 'حماسی',  rColor: '#c084fc', price: 900,  filter: 'hue-rotate(165deg) saturate(1.7) brightness(1.12)', aura: '#f97316', badge: '🔥' },
      { id: 'zeus_arcana',  name: 'آرکانای المپ',   rarity: 'آرکانا', rColor: '#facc15', price: 1800, filter: 'hue-rotate(-140deg) saturate(1.85) brightness(1.22)', aura: '#fde047', badge: '👑' }
    ],
    bristle: [
      { id: 'bristle_default', name: 'بریستل کلاسیک', rarity: 'کلاسیک', rColor: '#94a3b8', price: 0,    filter: 'none', aura: null, badge: '' },
      { id: 'bristle_venom',   name: 'تیغ زهرآگین',   rarity: 'کمیاب',  rColor: '#38bdf8', price: 400,  filter: 'hue-rotate(78deg) saturate(1.65) brightness(1.08)', aura: '#84cc16', badge: '🧪' },
      { id: 'bristle_mecha',   name: 'زره یخی',       rarity: 'حماسی',  rColor: '#c084fc', price: 900,  filter: 'hue-rotate(185deg) saturate(1.5) brightness(1.12)', aura: '#38bdf8', badge: '🛡️' },
      { id: 'bristle_arcana',  name: 'سلطان تیغ طلایی', rarity: 'آرکانا', rColor: '#facc15', price: 1800, filter: 'hue-rotate(-12deg) saturate(1.95) brightness(1.2)', aura: '#facc15', badge: '👑' }
    ]
  };

  const IAP_PACKS = [
    { id: 'pack_bronze', name: 'بسته برنزی',    coins: 500,   priceLabel: '۴۹,۰۰۰ تومان',  badge: '🪙', tag: 'شروع سریع' },
    { id: 'pack_silver', name: 'بسته نقره‌ای',  coins: 1500,  priceLabel: '۱۲۹,۰۰۰ تومان', badge: '💰', tag: 'محبوب‌ترین' },
    { id: 'pack_gold',   name: 'بسته طلایی',    coins: 4000,  priceLabel: '۲۹۹,۰۰۰ تومان', badge: '👑', tag: '+۳۰٪ جایزه' },
    { id: 'pack_arcana', name: 'بسته آرکانا',   coins: 10000, priceLabel: '۵۹۹,۰۰۰ تومان', badge: '💎', tag: 'بهترین ارزش' }
  ];

  const CAMPAIGN_CHAPTERS = [
    { ch: 1,  name: 'جنگل رادیانت',       icon: '🌿', pool: ['slime', 'melee', 'kobold'], brief: 'ورود به مرزهای آرام جنگل و پاکسازی کریپ‌های اولیه.' },
    { ch: 2,  name: 'رودخانه خونین',      icon: '🌊', pool: ['slime', 'melee', 'kobold', 'ranged', 'rooter'], brief: 'تیراندازها و ریشه‌بندهای رودخانه راه را بسته‌اند!' },
    { ch: 3,  name: 'مرداب سمی',          icon: '🧪', pool: ['splitter', 'venom_spider', 'rooter', 'ranged'], brief: 'موجودات عجیب مرداب: اسلایم‌های دوقلو و عنکبوت‌های سمی!' },
    { ch: 4,  name: 'قبرستان استخوانی',   icon: '💀', pool: ['shield_brute', 'healer', 'charger', 'venom_spider'], brief: 'شوالیه‌های زره‌پوش با پشتیبانی شفاگرها پیشروی می‌کنند.' },
    { ch: 5,  name: 'دژ شوالیه‌های تاریک', icon: '🏰', pool: ['blinker', 'charger', 'shield_brute', 'stunner'], brief: 'اشباح تله‌پورت‌کن از هر زاویه به سمتت هجوم می‌آورند!' },
    { ch: 6,  name: 'غار روشان',          icon: '🪨', pool: ['catapult', 'stunner', 'shield_brute', 'splitter'], brief: 'محیط سنگین و پرخطر با منجنیق‌ها و ضربات استان‌کننده.' },
    { ch: 7,  name: 'آتشفشان زیرزمین',    icon: '🌋', pool: ['lava_bomber', 'infernal', 'charger', 'blinker'], brief: 'دیوهای آتشین و بمب‌گذاران گدازه‌ای زمین را می‌لرزانند!' },
    { ch: 8,  name: 'دشت صاعقه',          icon: '⚡', pool: ['void_stalker', 'blinker', 'lava_bomber', 'healer'], brief: 'شکارچیان خلا با سرعت بالا و حملات ناگهانی ظاهر می‌شوند.' },
    { ch: 9,  name: 'ارگ سایه‌ها',        icon: '🌑', pool: ['warlord', 'infernal', 'void_stalker', 'shield_brute'], brief: 'لشکر نخبگان تاریکی برای دفاع از دروازه نهایی صف کشیده‌اند.' },
    { ch: 10, name: 'تاج‌وتخت انشنت',     icon: '👑', pool: ['warlord', 'infernal', 'void_stalker', 'lava_bomber', 'splitter'], brief: 'نبرد نهایی برای فتح تاج‌وتخت آرنا و شکست امپراتور روشان!' }
  ];

  const CAMPAIGN_STAGES = [];
  for (let s = 1; s <= 100; s++) {
    const chIdx = Math.floor((s - 1) / 10);
    const ch = CAMPAIGN_CHAPTERS[chIdx];
    const inCh = ((s - 1) % 10) + 1;
    const isBoss = (s % 5 === 0);
    const waves = s <= 10 ? (isBoss ? 4 : 3) : (s <= 50 ? (isBoss ? 5 : 4) : 5);
    const reward= Math.round(42+s*1.75+(isBoss?56:0));
    const bossTitle = s === 100 ? 'امپراتور روشان (نهایی)' : (inCh === 10 ? `ارباب ${ch.name}` : `نگهبان ${ch.name}`);
    CAMPAIGN_STAGES.push({
      num: s,
      chapter: ch.ch,
      chapterName: ch.name,
      icon: isBoss ? '👹' : ch.icon,
      title: isBoss ? `نبرد باس: ${bossTitle}` : `${ch.name} — بخش ${inCh}`,
      brief: isBoss ? `موج پایانی با حضور ${bossTitle}! آماده نبرد سنگین باش.` : ch.brief,
      waves,
      isBoss,
      bossTitle,
      reward,
      pool: ch.pool
    });
  }

  function loadMetaState() {
    const def = {
      coins: 500,
      ownedSkins: ['medusa_default', 'axe_default', 'sniper_default', 'zeus_default', 'bristle_default'],
      equippedSkins: { medusa: 'medusa_default', axe: 'axe_default', sniper: 'sniper_default', zeus: 'zeus_default', bristle: 'bristle_default' },
      unlockedStage: 1,
      stars: {}
    };
    try {
      const raw = localStorage.getItem(META_STORAGE_KEY);
      if (!raw) return def;
      const p = JSON.parse(raw);
      return {
        coins: Number.isFinite(p.coins) ? p.coins : def.coins,
        ownedSkins: Array.isArray(p.ownedSkins) ? p.ownedSkins : def.ownedSkins,
        equippedSkins: { ...def.equippedSkins, ...(p.equippedSkins || {}) },
        unlockedStage: Math.max(1, Math.min(100, Number(p.unlockedStage) || 1)),
        stars: p.stars || {}
      };
    } catch (_) { return def; }
  }
  const metaState = loadMetaState();
  selectedCampaignStage = metaState.unlockedStage;
  activeCampaignChapter = Math.floor((selectedCampaignStage - 1) / 10) + 1;

  function saveMetaState() {
    try { localStorage.setItem(META_STORAGE_KEY, JSON.stringify(metaState)); } catch (_) {}
    const cEl = document.getElementById('v91CoinCount');
    if (cEl) cEl.textContent = metaState.coins.toLocaleString();
    const pEl = document.getElementById('v91CampProgress');
    if (pEl) pEl.textContent = `🗺️ داستانی: مرحله ${metaState.unlockedStage} / ۱۰۰`;
  }

  function getEquippedSkin(heroId) {
    const list = HERO_SKINS[heroId] || [];
    const eqId = metaState.equippedSkins[heroId];
    return list.find(s => s.id === eqId) || list[0] || null;
  }

  function drawHeroSpritePreview(canvasEl, hero, skin, size = 96) {
    if (!canvasEl) return;
    canvasEl._avatar=[hero,skin];pose(canvasEl,hero,skin);

  }

  function closeAllLobbyPanels() {
    ['v91PanelHeroes', 'v91PanelCampaign', 'v91PanelShop'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
    document.querySelectorAll('.v91-nav-btn').forEach(b => b.classList.remove('active'));
    const lb = document.getElementById('navLobbyBtn');
    if (lb) lb.classList.add('active');
  }

  function openLobbyPanel(panelName) {
    closeAllLobbyPanels();
    document.querySelectorAll('.v91-nav-btn').forEach(b => b.classList.remove('active'));
    if (panelName === 'heroes') {
      document.getElementById('v91PanelHeroes').classList.remove('hidden');
      document.getElementById('navHeroesBtn').classList.add('active');
      renderHeroesPanel();
    } else if (panelName === 'campaign') {
      document.getElementById('v91PanelCampaign').classList.remove('hidden');
      document.getElementById('navCampaignBtn').classList.add('active');
      renderCampaignPanel();
    } else if (panelName === 'shop') {
      document.getElementById('v91PanelShop').classList.remove('hidden');
      document.getElementById('navShopBtn').classList.add('active');
      renderShopPanel();
    } else {
      document.getElementById('navLobbyBtn').classList.add('active');
    }
  }

  function renderSquadLobby() {
    const slotsEl = document.getElementById('squadSlots');
    const badgeEl = document.getElementById('squadDiffBadge');
    if (!slotsEl) return;
    const total = 1 + squadMembers.length;
    const mult = getSquadDiffMult();
    if (badgeEl) badgeEl.textContent = total === 1 ? '👤 تک‌نفره' : `👥 تیم ${total} نفره (${mult.toFixed(2)}×)`;
    slotsEl.innerHTML = '';

    const leadHero = HEROES.find(h => h.id === selectedHeroId) || HEROES[0];
    const leadSkin = getEquippedSkin(leadHero.id);

    // Build 4 Fortnite/Brawl Stars Podium Slots: [Mate1, LEADER (YOU), Mate2, Mate3]
    const layoutOrder = [
      { type: 'mate', idx: 0 },
      { type: 'leader' },
      { type: 'mate', idx: 1 },
      { type: 'mate', idx: 2 }
    ];

    layoutOrder.forEach(entry => {
      const card = document.createElement('div');
      if (entry.type === 'leader') {
        card.className = 'v91-slot-card leader';
        card.innerHTML = `
          <div class="v91-slot-tag"><strong>${leadHero.en}</strong><span>${leadSkin.name}</span></div>
          <canvas width="142" height="142" style="width:136px;height:136px;"></canvas>
          <div class="v91-pedestal"></div>
          <div class="v91-skin-chip">◆ ${leadHero.attr} ◆</div>`;
        card.addEventListener('click', () => { initAudio(); SFX.buy(); activeShopSubTab='skins';activeShopHeroFilter=leadHero.id;openLobbyPanel('shop'); });
        slotsEl.appendChild(card);
        drawHeroSpritePreview(card.querySelector('canvas'), leadHero, leadSkin, 132);
      } else {
        const m = squadMembers[entry.idx];
        if (m) {
          const mh = HEROES.find(h => h.id === m.heroId) || HEROES[0];
          card.className = 'v91-slot-card filled';
          card.innerHTML = `
            <button class="v91-rm-mate" title="حذف یار">×</button>
            <div class="v91-slot-tag" style="color:${SQUAD_COLORS[entry.idx + 1] || '#38bdf8'};">${mh.name.split('-')[0]}</div>
            <canvas width="104" height="104" style="width:98px;height:98px;"></canvas>
            <div class="v91-pedestal"></div>
            <div class="join">تغییر</div>`;
          card.addEventListener('click', (ev) => {
            if (ev.target.classList.contains('v91-rm-mate')) {
              squadMembers.splice(entry.idx, 1);
              renderSquadLobby();
              return;
            }
            const curIdx = HEROES.findIndex(h => h.id === m.heroId);
            m.heroId = HEROES[(curIdx + 1) % HEROES.length].id;
            initAudio(); SFX.buy();
            renderSquadLobby();
          });
          slotsEl.appendChild(card);
          drawHeroSpritePreview(card.querySelector('canvas'), mh, getEquippedSkin(mh.id), 96);
        } else {
          card.className = 'v91-slot-card empty';
          card.innerHTML = `

            <div class="v91-empty-plus">+</div>
            <div class="v91-pedestal"></div>
            <div class="join">یار ${entry.idx+2}</div>`;
          card.addEventListener('click', () => {
            initAudio(); SFX.buy();
            const pick = HEROES[(squadMembers.length + 1) % HEROES.length];
            squadMembers.push({ heroId: pick.id, name: `یار ${squadMembers.length + 2}` });
            renderSquadLobby();
          });
          slotsEl.appendChild(card);
        }
      }
    });
  }

  function renderQuickHeroesStrip() {
    const strip = document.getElementById('v91QuickHeroes');
    if (!strip) return;
    strip.innerHTML = HEROES.map(h => `
      <button class="v91-mini-hero-pill ${h.id === selectedHeroId ? 'active' : ''}" data-hid="${h.id}">
        <canvas width="60" height="60"></canvas><span>${h.name.split('-')[0]}</span>

      </button>`).join('');
    strip.querySelectorAll('.v91-mini-hero-pill').forEach(btn => {
      const h=HEROES.find(a=>a.id===btn.dataset.hid);drawHeroSpritePreview(btn.querySelector('canvas'),h,getEquippedSkin(h.id),57);
      btn.addEventListener('click', () => {
        initAudio(); SFX.buy();
        selectedHeroId = btn.dataset.hid;
        renderMenu();
      });
    });
  }

  function renderHeroesPanel() {
    const grid = document.getElementById('heroGrid');
    if (!grid) return;
    grid.innerHTML = '';
    HEROES.forEach(h => {
      const skin = getEquippedSkin(h.id);
      const card = document.createElement('div');
      card.className = `hero-card ${h.id === selectedHeroId ? 'selected' : ''}`;
      const attrCls = h.attr === 'STR' ? 'attr-str' : (h.attr === 'INT' ? 'attr-int' : 'attr-agi');
      card.innerHTML = `
        <canvas class="hero-preview-canvas" width="76" height="76"></canvas>
        <div style="font-weight:900;font-size:14px;">${h.name}</div>
        <span class="hero-attr-badge ${attrCls}">${h.attr} • ${h.en}</span>
        <div style="font-size:10px;color:#fde047;margin-top:3px;">👕 ${skin ? skin.name : 'کلاسیک'}</div>`;
      card.addEventListener('click', () => {
        initAudio(); SFX.buy();
        selectedHeroId = h.id;
        renderMenu();
        renderHeroesPanel();
      });
      grid.appendChild(card);
      drawHeroSpritePreview(card.querySelector('canvas'), h, skin, 70);
    });

    const hero = HEROES.find(h => h.id === selectedHeroId) || HEROES[0];
    const startW = WEAPONS.find(w => w.id === hero.startWeapon);
    const bar = document.getElementById('heroDetailBar');
    if (bar) {
      bar.innerHTML = `
        <div>
          <div style="font-size:15px;font-weight:900;color:#facc15;margin-bottom:6px;">${hero.name} — ویژگی‌ها</div>
          <div style="font-size:12px;line-height:1.7;">
            ${hero.traits.map((t, i) => `<div class="${i === 2 ? 'st-neg' : 'st-pos'}">• ${t}</div>`).join('')}
          </div>
          <div style="margin-top:8px;display:flex;align-items:center;gap:8px;font-size:12px;">
            <div class="card-icon-box" style="width:34px;height:34px;">${iconHTML(startW.icon, 26)}</div>
            <span>سلاح شروع: <b>${startW.name}</b></span>
          </div>
        </div>
        <div>
          <div style="font-size:14px;font-weight:900;color:#38bdf8;margin-bottom:6px;">اسکیل‌های اختصاصی Dota 2</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${hero.skills.map(sk => `
              <div style="display:flex;align-items:center;gap:8px;background:#20242e;border:2px solid #0a0b0e;border-radius:8px;padding:4px 8px;">
                <i class="spellArt previewSpell" style="--n:${CHAMPS.indexOf(hero.id)*3+hero.skills.indexOf(sk)}"></i>
                <div style="font-size:11px;line-height:1.35;">
                  <b style="color:#facc15;">[${sk.key}] ${sk.name}</b> <span style="color:#38bdf8;">(${sk.mana} MP)</span>
                  <div style="color:#d1d5db;">${sk.desc}</div>
                </div>
              </div>`).join('')}
          </div>
        </div>`;
    }
  }

  function renderCampaignPanel() {
    const tabsEl = document.getElementById('v91ChapterTabs');
    const gridEl = document.getElementById('v91StageGrid');
    if (!tabsEl || !gridEl) return;

    tabsEl.innerHTML = CAMPAIGN_CHAPTERS.map(ch => `
      <button class="v91-ch-tab ${ch.ch === activeCampaignChapter ? 'active' : ''}" data-ch="${ch.ch}">
        ${ch.icon} فصل ${ch.ch}: ${ch.name} (${(ch.ch - 1) * 10 + 1}-${ch.ch * 10})
      </button>`).join('');
    tabsEl.querySelectorAll('.v91-ch-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        initAudio(); SFX.buy();
        activeCampaignChapter = parseInt(btn.dataset.ch, 10);
        renderCampaignPanel();
      });
    });

    gridEl.style.setProperty('--hue',(activeCampaignChapter-1)*32+'deg');
    const stages = CAMPAIGN_STAGES.filter(st => st.chapter === activeCampaignChapter);
    route(stages,gridEl);

  }

  function renderShopPanel() {
    const filterEl = document.getElementById('v91ShopHeroFilter');
    const skinsGrid = document.getElementById('v91ShopSkinsGrid');
    const coinsWrap = document.getElementById('v91ShopCoinsWrap');
    const iapGrid = document.getElementById('v91IapGrid');
    if (!filterEl || !skinsGrid) return;

    document.querySelectorAll('#v91ShopSubTabs .pill-opt').forEach(b => {
      b.classList.toggle('active', b.dataset.shoptab === activeShopSubTab);
    });

    if (activeShopSubTab === 'coins') {
      filterEl.classList.add('hidden');
      skinsGrid.classList.add('hidden');
      coinsWrap.classList.remove('hidden');
      iapGrid.innerHTML = IAP_PACKS.map(pk => `
        <div class="v91-iap-card">
          <span class="v91-rarity-tag" style="background:#f59e0b;color:#090d16;">${pk.tag}</span>
          <div style="font-size:34px;line-height:1.1;">${pk.badge}</div>
          <div style="font-size:15px;font-weight:900;color:#fff;">${pk.name}</div>
          <div style="font-size:18px;font-weight:900;color:#fde047;">+${pk.coins.toLocaleString()} سکه</div>
          <button class="b-btn green" style="width:100%;margin-top:4px;" data-iap="${pk.id}">💳 ${pk.priceLabel}</button>
        </div>`).join('');
      iapGrid.querySelectorAll('[data-iap]').forEach(btn => {
        btn.addEventListener('click', () => {
          const pk = IAP_PACKS.find(x => x.id === btn.dataset.iap);
          if (!pk) return;
          pendingIapPack = pk;
          document.getElementById('v91IapModalDesc').innerHTML =
            `بسته <b>${pk.name}</b> شامل <b style="color:#fde047;">${pk.coins.toLocaleString()} سکه</b> به مبلغ <b>${pk.priceLabel}</b>.<br><span style="font-size:11px;color:#94a3b8;">(محیط تست: بدون پرداخت واقعی، سکه‌ها بلافاصله شارژ می‌شوند)</span>`;
          document.getElementById('v91IapOverlay').classList.remove('hidden');
        });
      });
      return;
    }

    filterEl.classList.remove('hidden');
    skinsGrid.classList.remove('hidden');
    coinsWrap.classList.add('hidden');

    filterEl.innerHTML = `<button class="v91-ch-tab ${activeShopHeroFilter === 'all' ? 'active' : ''}" data-hf="all">✨ همه هیروها</button>` +
      HEROES.map(h => `<button class="v91-ch-tab ${activeShopHeroFilter === h.id ? 'active' : ''}" data-hf="${h.id}">${h.name}</button>`).join('');
    filterEl.querySelectorAll('.v91-ch-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        initAudio(); SFX.buy();
        activeShopHeroFilter = btn.dataset.hf;
        renderShopPanel();
      });
    });

    skinsGrid.innerHTML = '';
    const heroList = activeShopHeroFilter === 'all' ? HEROES : HEROES.filter(h => h.id === activeShopHeroFilter);
    heroList.forEach(h => {
      const skins = HERO_SKINS[h.id] || [];
      skins.forEach(sk => {
        const owned = metaState.ownedSkins.includes(sk.id);
        const equipped = metaState.equippedSkins[h.id] === sk.id;
        const card = document.createElement('div');
        card.className = `v91-skin-card ${equipped ? 'equipped' : ''}`;
        card.style.setProperty('--rare',sk.rColor);
        const btnHtml = equipped
          ? `<button class="b-btn green" disabled style="width:100%;font-size:12px;">✅ پوشیده شده</button>`
          : (owned
              ? `<button class="b-btn blue" style="width:100%;font-size:12px;" data-equip="${h.id}|${sk.id}">👕 پوشیدن اسکین</button>`
              : `<button class="b-btn gold" style="width:100%;font-size:12px;" data-buy="${h.id}|${sk.id}">🪙 خرید (${sk.price})</button>`);
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;width:100%;align-items:center;">
            <span style="font-size:11px;color:#94a3b8;font-weight:800;">${h.name}</span>
            <span class="v91-rarity-tag" style="background:${sk.rColor};color:#090d16;">${sk.rarity}</span>
          </div>
          <canvas width="96" height="96" style="width:88px;height:88px;"></canvas>
          <div style="font-size:14px;font-weight:900;color:#fff;">${sk.name}</div>
          ${btnHtml}`;
        skinsGrid.appendChild(card);
        drawHeroSpritePreview(card.querySelector('canvas'), h, sk, 88);

        const eqBtn = card.querySelector('[data-equip]');
        if (eqBtn) {
          eqBtn.addEventListener('click', () => {
            initAudio(); SFX.merge();
            metaState.equippedSkins[h.id] = sk.id;
            selectedHeroId = h.id;
            saveMetaState();
            renderShopPanel();
            renderMenu();
            showToast(`👕 اسکین «${sk.name}» برای ${h.name} فعال شد!`);
          });
        }
        const buyBtn = card.querySelector('[data-buy]');
        if (buyBtn) {
          buyBtn.addEventListener('click', () => {
            initAudio();
            if (metaState.coins < sk.price) {
              SFX.hit();
              showToast(`🪙 سکه کافی نیست! به ${sk.price} سکه نیاز دارید — از مراحل یا بخش خرید سکه تهیه کنید.`);
              return;
            }
            metaState.coins -= sk.price;
            metaState.ownedSkins.push(sk.id);
            metaState.equippedSkins[h.id] = sk.id;
            selectedHeroId = h.id;
            saveMetaState();
            SFX.merge();
            renderShopPanel();
            renderMenu();
            showToast(`🎉 اسکین «${sk.name}» خریداری و فعال شد!`);
          });
        }
      });
    });
  }

  function updateLobbyModeUI() {
    const campBtn = document.getElementById('v91ModeCampBtn');
    const survBtn = document.getElementById('v91ModeSurvBtn');
    const survBar = document.getElementById('v91SurvivalSettings');
    const campTitle = document.getElementById('v91ModeCampTitle');
    const campSub = document.getElementById('v91ModeCampSub');
    const survSub = document.getElementById('v91ModeSurvSub');
    const banner = document.getElementById('v91LobbyBanner');
    const playBtn = document.getElementById('startRunBtn');

    const st = CAMPAIGN_STAGES[selectedCampaignStage - 1] || CAMPAIGN_STAGES[0];
    if (campBtn) campBtn.classList.toggle('active', gameMode === 'campaign');
    if (survBtn) survBtn.classList.toggle('active', gameMode === 'survival');
    if (survBar) survBar.classList.toggle('hidden', gameMode !== 'survival');
    if (campTitle) campTitle.textContent = `داستانی • مرحله ${st.num}`;
    if (campSub) campSub.textContent = `${st.waves} موج • ${st.reward} سکه`;
    if(survSub)survSub.textContent=`${document.querySelector('#modePills .active')?.dataset.waves||20} موج • Danger ${document.querySelector('#dangerPills .active')?.dataset.danger||0}`;
    if (banner) {
      banner.innerHTML = gameMode === 'campaign'
        ? `<b style="color:#e9d5ff;">🗺️ مرحله ${st.num} — ${st.title}:</b> ${st.brief} <span style="color:#fde047;">(جایزه: +${st.reward} سکه)</span>`
        : `<b style="color:#86efac;">⚔️ حالت سولوی سوروایول (Brotato):</b> ${maxWaves} موج بقا با سختی Danger ${dangerLevel} — هر موج سکه فروشگاه جمع کن!`;
    }
    if (playBtn) {
      playBtn.textContent = gameMode === 'campaign' ? `شروع مرحله ${st.num}` : `شروع بقا`;
    }
  }

  function renderMenu() {
    document.getElementById('recordBadge').textContent = `🏆 بهترین موج: ${bestWave}`;
    saveMetaState();
    renderSquadLobby();
    renderQuickHeroesStrip();
    updateLobbyModeUI();
  }

  // Wire v9.1 Lobby Navigation & Panels
  document.getElementById('navLobbyBtn').addEventListener('click', () => { initAudio(); closeAllLobbyPanels(); });
  document.getElementById('navHeroesBtn').addEventListener('click', () => { initAudio(); SFX.buy(); openLobbyPanel('heroes'); });
  document.getElementById('navCampaignBtn').addEventListener('click', () => { initAudio(); SFX.buy(); openLobbyPanel('campaign'); });
  document.getElementById('navShopBtn').addEventListener('click', () => { initAudio(); SFX.buy(); activeShopSubTab = 'skins'; openLobbyPanel('shop'); });
  document.getElementById('v91OpenCoinShopBtn').addEventListener('click', () => { initAudio(); SFX.buy(); activeShopSubTab = 'coins'; openLobbyPanel('shop'); });
  document.getElementById('closeHeroesPanelBtn').addEventListener('click', closeAllLobbyPanels);
  document.getElementById('closeCampPanelBtn').addEventListener('click', closeAllLobbyPanels);
  document.getElementById('closeShopPanelBtn').addEventListener('click', closeAllLobbyPanels);

  document.getElementById('v91UnlockAllBtn').addEventListener('click', () => {
    initAudio(); SFX.merge();
    if(!confirm('باز کردن همهٔ مراحل برای تست در همین مرورگر ذخیره می‌شود. ادامه می‌دهید؟'))return;
    metaState.unlockedStage = 100;
    saveMetaState();
    renderCampaignPanel();
    showToast('🔓 تمام ۱۰۰ مرحله برای تست سریع باز شدند!');
  });

  document.querySelectorAll('#v91ShopSubTabs .pill-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      initAudio(); SFX.buy();
      activeShopSubTab = btn.dataset.shoptab;
      renderShopPanel();
    });
  });

  document.getElementById('v91IapConfirmBtn').addEventListener('click', () => {
    if (pendingIapPack) {
      metaState.coins += pendingIapPack.coins;
      saveMetaState();
      SFX.merge();
      showToast(`💎 +${pendingIapPack.coins.toLocaleString()} سکه به حساب شما اضافه شد!`);
      pendingIapPack = null;
    }
    document.getElementById('v91IapOverlay').classList.add('hidden');
  });
  document.getElementById('v91IapCancelBtn').addEventListener('click', () => {
    pendingIapPack = null;
    document.getElementById('v91IapOverlay').classList.add('hidden');
  });

  document.getElementById('v91ModeCampBtn').addEventListener('click', () => {
    initAudio(); SFX.buy();
    if (gameMode === 'campaign') {
      openLobbyPanel('campaign');
    } else {
      gameMode = 'campaign';
      updateLobbyModeUI();
    }
  });
  document.getElementById('v91ModeSurvBtn').addEventListener('click', () => {
    initAudio(); SFX.buy();
    gameMode = 'survival';
    updateLobbyModeUI();
  });

  /* ================= INPUT LISTENERS ================= */
  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (screen === 'WAVE' && run) {
      if (e.code === 'KeyQ') { initAudio(); useSkill(run, 0); }
      else if (e.code === 'KeyW') { initAudio(); useSkill(run, 1); }
      else if (e.code === 'KeyR') { initAudio(); useSkill(run, 2); }
      else if (e.code === 'Space') { e.preventDefault(); initAudio(); useBlink(run); }
      else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') { e.preventDefault(); initAudio(); useJump(run); }
      else if (e.code === 'Escape') { togglePause(); }
    } else if (screen === 'PAUSED' && e.code === 'Escape') {
      togglePause();
    }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  canvas.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  // Dual-Stick Floating Mobile Controls: Left Half = Move, Right Half = Manual Aim (multi-touch safe)
  canvas.addEventListener('touchstart', e => {
    initAudio();
    if (screen !== 'WAVE') return;
    e.preventDefault();
    const halfW = window.innerWidth * 0.5;
    for (const t of e.changedTouches) {
      if (!joy.active && t.clientX < halfW) {
        joy.active = true; joy.id = t.identifier;
        joy.sx = t.clientX; joy.sy = t.clientY;
        joy.cx = t.clientX; joy.cy = t.clientY;
        joy.dx = 0; joy.dy = 0;
      } else if (!aimJoy.active && t.clientX >= halfW) {
        aimJoy.active = true; aimJoy.id = t.identifier;
        aimJoy.sx = t.clientX; aimJoy.sy = t.clientY;
        aimJoy.cx = t.clientX; aimJoy.cy = t.clientY;
        aimJoy.dx = 0; aimJoy.dy = 0;
      }
    }
  }, { passive: false });
  canvas.addEventListener('touchmove', e => {
    if (!joy.active && !aimJoy.active) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (joy.active && t.identifier === joy.id) {
        const dx = t.clientX - joy.sx, dy = t.clientY - joy.sy;
        const dist = Math.hypot(dx, dy);
        const maxR = 46;
        const clamped = Math.min(dist, maxR);
        const ang = Math.atan2(dy, dx);
        joy.cx = joy.sx + Math.cos(ang) * clamped;
        joy.cy = joy.sy + Math.sin(ang) * clamped;
        joy.dx = dist > 5 ? (Math.cos(ang) * clamped) / maxR : 0;
        joy.dy = dist > 5 ? (Math.sin(ang) * clamped) / maxR : 0;
      } else if (aimJoy.active && t.identifier === aimJoy.id) {
        const dx = t.clientX - aimJoy.sx, dy = t.clientY - aimJoy.sy;
        const dist = Math.hypot(dx, dy);
        const maxR = 46;
        const clamped = Math.min(dist, maxR);
        const ang = Math.atan2(dy, dx);
        aimJoy.cx = aimJoy.sx + Math.cos(ang) * clamped;
        aimJoy.cy = aimJoy.sy + Math.sin(ang) * clamped;
        if (dist > 6) {
          aimJoy.dx = (Math.cos(ang) * clamped) / maxR;
          aimJoy.dy = (Math.sin(ang) * clamped) / maxR;
          aimJoy.angle = ang;
          aimJoy.hasAimed = true;
        }
      }
    }
  }, { passive: false });
  function endJoy(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === joy.id) { joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0; }
      if (t.identifier === aimJoy.id) { aimJoy.active = false; aimJoy.id = null; aimJoy.dx = 0; aimJoy.dy = 0; }
    }
  }
  canvas.addEventListener('touchend', endJoy, { passive: true });
  canvas.addEventListener('touchcancel', endJoy, { passive: true });
  window.addEventListener('blur', () => {
    joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0;
    aimJoy.active = false; aimJoy.id = null; aimJoy.dx = 0; aimJoy.dy = 0;
  });

  /* ================= UI BUTTON WIRING ================= */
  document.querySelectorAll('#modePills .pill-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#modePills .pill-opt').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      maxWaves = parseInt(btn.dataset.waves, 10); updateLobbyModeUI();
    });
  });
  document.querySelectorAll('#dangerPills .pill-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#dangerPills .pill-opt').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      dangerLevel = parseInt(btn.dataset.danger, 10); updateLobbyModeUI();
    });
  });

  function launchCurrentModeRun() {
    initAudio();
    if (isMobile) enterFullscreenMobile();
    SFX.waveEnd();
    if (gameMode === 'campaign') {
      dangerLevel=0;
      const st=CAMPAIGN_STAGES[selectedCampaignStage-1]||CAMPAIGN_STAGES[0];maxWaves=st.waves;
      run = createRun();
      run.mode = 'campaign';
      run.stageNum = st.num;
      run.stageMeta = st;
    } else {
      dangerLevel=+(document.querySelector('#dangerPills .active')?.dataset.danger||0);const activePill=document.querySelector('#modePills .pill-opt.active');
      maxWaves = activePill ? parseInt(activePill.dataset.waves, 10) : 20;
      run = createRun();
      run.mode = 'survival';
    }
    startWave(run);
  }

  document.getElementById('startRunBtn').addEventListener('click', launchCurrentModeRun);

  function toggleMute() {
    muted = !muted;
    document.getElementById('muteBtn').textContent = muted ? '🔇' : '🔊';
    document.getElementById('menuMuteBtn').textContent = muted ? '🔇' : '🔊';
  }
  document.getElementById('muteBtn').addEventListener('click', toggleMute);
  /* ================= REAL ONLINE P2P MULTIPLAYER (PeerJS WebRTC) ================= */
  let netPeer = null;
  let netRole = 'offline'; // 'offline' | 'host' | 'guest'
  let netConns = {};       // Host: { peerId: { conn, name, heroId, input } }
  let netHostConn = null;  // Guest: connection to Host
  let netSyncTimer = 0;
  let guestSnap = null;    // Guest: latest rendered world snapshot from Host
  let guestSelfId = null;

  function setNetStatus(msg, isErr = false) {
    const el = document.getElementById('netStatusText');
    if (el) {
      el.textContent = msg;
      el.style.color = isErr ? '#fca5a5' : '#86efac';
    }
  }

  let loadingPeer=false;
  function loadPeer(ready){if(loadingPeer)return;loadingPeer=true;setNetStatus('در حال بارگیری بخش آنلاین…');const tag=document.createElement('script');tag.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';tag.onload=()=>{loadingPeer=false;if(window.Peer)ready();else tag.onerror()};tag.onerror=()=>{loadingPeer=false;tag.remove();setNetStatus('بخش آنلاین در دسترس نیست. اتصال اینترنت را بررسی کنید.',true)};document.head.appendChild(tag)}
  function startHostRoom() {
    if(typeof Peer==='undefined'){loadPeer(startHostRoom);return;}
    if (typeof Peer === 'undefined') {
      setNetStatus('⚠️ کتابخانه آنلاین در دسترس نیست (برای بازی آنلاین، فایل HTML را دانلود و در Chrome/Edge باز کنید).', true);
      return;
    }
    try {
      if (netPeer) { try { netPeer.destroy(); } catch (_) {} }
      const peerId = 'dotato-room-' + ROOM_CODE.toLowerCase();
      setNetStatus('⏳ در حال باز کردن اتاق آنلاین...');
      netPeer = new Peer(peerId, {
        config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] }
      });
      netPeer.on('open', () => {
        netRole = 'host';
        setNetStatus(`🟢 اتاق آنلاین باز شد! کد ${ROOM_CODE} را برای دوستت بفرست تا متصل شود.`);
        showToast(`🌐 اتاق ${ROOM_CODE} آنلاین شد!`);
      });
      netPeer.on('connection', conn => {
        conn.on('open', () => {
          conn.on('data', msg => handleHostData(conn, msg));
          conn.on('close', () => {
            delete netConns[conn.peer];
            squadMembers = squadMembers.filter(m => m.peerId !== conn.peer);
            renderSquadLobby();
            showToast('یک بازیکن آنلاین از اتاق خارج شد.');
          });
        });
      });
      netPeer.on('error', err => {
        setNetStatus(`⚠️ خطای اتصال آنلاین (${err.type || 'network'}). برای بازی دو سیستمه، فایل را مستقیم در مرورگر باز کنید.`, true);
      });
    } catch (e) {
      setNetStatus('⚠️ مرورگر در این حالت اجازه اتصال آنلاین نداد؛ فایل را مستقیم در Chrome باز کنید.', true);
    }
  }

  function handleHostData(conn, msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'join') {
      if (squadMembers.length >= 3) { conn.send({ type: 'full' }); return; }
      const name = String(msg.name || 'رفیق').slice(0, 14);
      const heroId = HEROES.some(h => h.id === msg.heroId) ? msg.heroId : 'axe';
      netConns[conn.peer] = { conn, name, heroId, input: { mx: 0, my: 0, jump: false, skill: -1 } };
      squadMembers = squadMembers.filter(m => m.peerId !== conn.peer);
      squadMembers.push({ heroId, name: '🟢 ' + name, peerId: conn.peer, isOnline: true });
      renderSquadLobby();
      conn.send({ type: 'joined', selfId: conn.peer, room: ROOM_CODE, squad: squadMembers });
      showToast(`🟢 ${name} به اتاق آنلاین پیوست!`);
      if (screen === 'WAVE' && run) {
        conn.send({ type: 'start', wave: run.wave, heroId: run.hero.id });
      }
    } else if (msg.type === 'input' && netConns[conn.peer]) {
      netConns[conn.peer].input = msg;
    }
  }

  function joinOnlineRoom() {
    if(typeof Peer==='undefined'){loadPeer(joinOnlineRoom);return;}
    if (typeof Peer === 'undefined') {
      setNetStatus('⚠️ کتابخانه آنلاین در دسترس نیست؛ فایل HTML را دانلود و در مرورگر باز کنید.', true);
      return;
    }
    const rawCode = (document.getElementById('joinCodeInput').value || '').trim().toUpperCase();
    const myName = (document.getElementById('joinNameInput').value || 'رفیق').trim();
    if (!rawCode) { setNetStatus('⚠️ کد اتاق دوستت را وارد کن (مثلاً DOTA-4829)', true); return; }
    try {
      if (netPeer) { try { netPeer.destroy(); } catch (_) {} }
      setNetStatus(`⏳ در حال اتصال به اتاق ${rawCode}...`);
      netPeer = new Peer(undefined, {
        config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] }
      });
      netPeer.on('open', myId => {
        guestSelfId = myId;
        const targetId = 'dotato-room-' + rawCode.toLowerCase();
        netHostConn = netPeer.connect(targetId, { reliable: false });
        netHostConn.on('open', () => {
          netRole = 'guest';
          netHostConn.send({ type: 'join', name: myName, heroId: selectedHeroId });
          setNetStatus(`🟢 متصل به اتاق ${rawCode}! منتظر شروع بازی توسط میزبان...`);
        });
        netHostConn.on('data', msg => {
          if (!msg || typeof msg !== 'object') return;
          if (msg.type === 'joined') {
            setNetStatus(`🟢 وارد اتاق ${msg.room} شدید! به محض شروع میزبان، بازی آغاز می‌شود.`);
            showToast(`🟢 به اتاق ${msg.room} وصل شدی!`);
          } else if (msg.type === 'start') {
            document.getElementById('inviteOverlay').classList.add('hidden');
            document.getElementById('menuOverlay').classList.add('hidden');
            document.getElementById('hud').classList.remove('hidden');
            if (!run) run = createRun();
            screen = 'WAVE';
            buildSkillBar(run);
            buildWeaponDock(run);
          } else if (msg.type === 'state') {
            guestSnap = msg;
            if (screen !== 'WAVE') {
              document.getElementById('inviteOverlay').classList.add('hidden');
              document.getElementById('menuOverlay').classList.add('hidden');
              document.getElementById('hud').classList.remove('hidden');
              if (!run) run = createRun();
              screen = 'WAVE';
            }
            applyGuestSnapshot(msg);
          } else if (msg.type === 'full') {
            setNetStatus('⚠️ ظرفیت این اتاق ۴ نفره تکمیل است!', true);
          }
        });
        netHostConn.on('close', () => {
          netRole = 'offline';
          setNetStatus('🔴 اتصال با میزبان قطع شد.', true);
        });
      });
      netPeer.on('error', err => {
        setNetStatus(`⚠️ اتاق پیدا نشد یا اتصال برقرار نشد (${err.type || 'error'}).`, true);
      });
    } catch (e) {
      setNetStatus('⚠️ خطا در اتصال آنلاین.', true);
    }
  }

  function broadcastHostState(r) {
    if (netRole !== 'host') return;
    const conns = Object.values(netConns);
    if (!conns.length) return;
    const p = r.player;
    const snap = {
      type: 'state',
      wave: r.wave,
      waveTime: Math.ceil(r.waveTime),
      gold: r.gold,
      kills: r.kills,
      host: { x: Math.round(p.x), y: Math.round(p.y), z: Math.round(p.z || 0), f: p.facing, hp: Math.round(p.hp), mhp: Math.round(getEffectiveStats(r).maxHp), hid: r.hero.id },
      allies: (r.allies || []).map(a => ({ id: a.peerId || '', n: a.name, hid: a.hero.id, x: Math.round(a.x), y: Math.round(a.y), f: a.facing, hp: Math.round(a.hp), mhp: Math.round(a.maxHp), dn: Math.round(a.downTimer || 0) })),
      enemies: r.enemies.slice(0, 85).map(e => [Math.round(e.x), Math.round(e.y), Math.round(e.hp), Math.round(e.maxHp), e.kind, Math.round(e.r), e.facing || 1,+e.healTimer.toFixed(2),+e.slamTimer.toFixed(2),e.bossPhase,e.reincarnating,e.wind||0,e.aim||0,e.chargeAng||0,e.chargePrep||0,e.lockX||0,e.lockY||0,e.elite?1:0]),
      map:r.map,modeName:r.roundName,stage:r.stageNum||0,
      fire:r.enemyProjs.map(a=>[a.x|0,a.y|0,a.vx|0,a.vy|0,a.r,a.effect]),hazards:r.hazards,
      projs:r.projectiles.slice(0,45).map(pr=>[pr.x|0,pr.y|0,pr.color,pr.r,pr.vx|0,pr.vy|0,pr.spriteKey])
    };
    for (const entry of conns) {
      if (entry.conn && entry.conn.open) {
        const dc = entry.conn.dataChannel;
        if (dc && dc.bufferedAmount > 65536) continue; // drop frame if peer link is congested
        try { entry.conn.send(snap); } catch (_) {}
      }
    }
  }

  function applyGuestSnapshot(snap) {
    if (!run || !snap) return;
    run.wave = snap.wave;
    run.waveTime = snap.waveTime;
    run.gold = snap.gold;
    run.kills = snap.kills;
    const me = (snap.allies || []).find(a => a.id === guestSelfId);
    if (me) {
      run.player.x = me.x; run.player.y = me.y; run.player.facing = me.f;
      run.player.hp = me.hp; run.stats.maxHp = me.mhp;
      const myH = HEROES.find(h => h.id === me.hid);
      if (myH) run.hero = myH;
      run.camera.x += (me.x - run.camera.x) * 0.25;
      run.camera.y += (me.y - run.camera.y) * 0.25;
    }
    // Map Host + other allies into run.allies for guest rendering
    const others = [{
      hero: HEROES.find(h => h.id === snap.host.hid) || HEROES[0],
      name: '👑 میزبان', color: '#facc15',
      x: snap.host.x, y: snap.host.y, vx: 0, vy: 0, facing: snap.host.f,
      hp: snap.host.hp, maxHp: snap.host.mhp, downTimer: 0
    }];
    for (const a of (snap.allies || [])) {
      if (a.id === guestSelfId) continue;
      others.push({
        hero: HEROES.find(h => h.id === a.hid) || HEROES[0],
        name: a.n, color: '#38bdf8',
        x: a.x, y: a.y, vx: 0, vy: 0, facing: a.f,
        hp: a.hp, maxHp: a.mhp, downTimer: a.dn
      });
    }
    run.allies = others;
    run.enemies = (snap.enemies || []).map(arr => ({
      x: arr[0], y: arr[1], hp: arr[2], maxHp: arr[3], kind: arr[4], r: arr[5], facing: arr[6],
      vx: 0, vy: 0, flash: 0, slow: 0, stun: 0, phase: run.elapsedTime*9, healTimer:arr[7]??1,healCd:4,slamTimer:arr[8]||0,bossPhase:arr[9]||0,reincarnating:arr[10]||0,wind:arr[11],aim:arr[12],chargeAng:arr[13],chargePrep:arr[14],lockX:arr[15],lockY:arr[16],elite:arr[17]
    }));
    run.stageNum=snap.stage;run.map=snap.map||0;mapFor(run.map);run.roundName=snap.modeName;
    run.enemyProjs=(snap.fire||[]).map(a=>({x:a[0],y:a[1],vx:a[2],vy:a[3],r:a[4],effect:a[5]}));run.hazards=snap.hazards||[];
    run.projectiles=(snap.projs||[]).map(a=>({x:a[0],y:a[1],color:a[2],r:a[3],vx:a[4],vy:a[5],spriteKey:a[6]}));
    updateHUD(run);
  }

  function sendGuestInput() {
    if (netRole !== 'guest' || !netHostConn || !netHostConn.open) return;
    let mx = 0, my = 0;
    if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) my += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
    if (joy.active) { mx += joy.dx; my += joy.dy; }
    const dc = netHostConn.dataChannel;
    if (dc && dc.bufferedAmount > 32768) return;
    try { netHostConn.send({ type: 'input', mx, my }); } catch (_) {}
  }

  document.getElementById('inviteBtn').addEventListener('click', () => {
    document.getElementById('roomCodeBox').textContent = ROOM_CODE;
    document.getElementById('inviteOverlay').classList.remove('hidden');
  });
  document.getElementById('closeInviteBtn').addEventListener('click', () => {
    document.getElementById('inviteOverlay').classList.add('hidden');
  });
  document.getElementById('hostRoomBtn').addEventListener('click', () => { initAudio(); startHostRoom(); });
  document.getElementById('joinRoomBtn').addEventListener('click', () => { initAudio(); joinOnlineRoom(); });
  document.getElementById('copyRoomBtn').addEventListener('click', () => {
    try { navigator.clipboard.writeText(ROOM_CODE); } catch (_) {
      const ta = document.createElement('textarea'); ta.value = ROOM_CODE; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    }
    showToast(`کد اتاق ${ROOM_CODE} کپی شد!`);
  });
  document.getElementById('fillSquadBtn').addEventListener('click', () => {
    const pool = ['axe', 'zeus', 'sniper', 'bristle', 'medusa'].filter(id => id !== selectedHeroId);
    while (squadMembers.length < 3) {
      squadMembers.push({ heroId: pool[squadMembers.length % pool.length], name: `یار ${squadMembers.length + 2}` });
    }
    renderSquadLobby();
    document.getElementById('inviteOverlay').classList.add('hidden');
    showToast('تیم ۴ نفره آماده نبرد شد!');
  });
  document.querySelectorAll('#shopFilterBar .shop-tab').forEach(tb => {
    tb.addEventListener('click', () => {
      if (!run) return;
      initAudio();
      run.selectedShopId=null;run.selectedOwnedIdx=-1;run.selectedWeaponIdx=-1;
      run.shopSearch='';document.getElementById('shopSearchInput').value='';
      run.shopCat=tb.dataset.cat;document.getElementById('shopCards').scrollTop=0;
      renderShopUI(run);
    });
  });
  const shopSearchEl = document.getElementById('shopSearchInput');
  if (shopSearchEl) {
    shopSearchEl.addEventListener('input', () => {
      if (!run) return;
      run.shopSearch = shopSearchEl.value;
      run.shopCat='all';run.selectedShopId=null;run.selectedOwnedIdx=-1;
      renderShopUI(run);
    });
  }
  document.getElementById('menuMuteBtn').addEventListener('click', toggleMute);

  function toggleAim() {
    autoAim = !autoAim;
    const lbl = autoAim ? '🎯 خودکار' : '🎯 دستی';
    document.getElementById('aimToggleBtn').textContent = lbl;
    document.getElementById('pauseAimBtn').textContent='نشانه‌گیری: '+(autoAim?'خودکار':'دستی');syncHudBtnLabels();
    showToast(autoAim?'نشانه‌گیری خودکار':'نشانه‌گیری دستی');
  }
  function toggleOrbitWeapons() {
    showOrbitWeapons = !showOrbitWeapons;
    document.getElementById('orbitToggleBtn').textContent = showOrbitWeapons ? '⚔️ شناور' : '✨ هاله';
    showToast(showOrbitWeapons ? '⚔️ نمایش سلاح‌های شناور Brotato فعال شد' : '✨ حالت هاله جادویی (Bladefall) فعال شد');
  }
  document.getElementById('orbitToggleBtn').addEventListener('click', toggleOrbitWeapons);
  document.getElementById('aimToggleBtn').addEventListener('click', toggleAim);
  document.getElementById('pauseAimBtn').addEventListener('click', toggleAim);

  function togglePause() {
    if (screen === 'WAVE') {
      screen = 'PAUSED';
      document.getElementById('pauseAimBtn').textContent='نشانه‌گیری: '+(autoAim?'خودکار':'دستی');
      document.getElementById('pauseOverlay').classList.remove('hidden');
    } else if (screen === 'PAUSED') {
      screen = 'WAVE';
      counterSince=0;
      document.getElementById('pauseOverlay').classList.add('hidden');
      lastTime = performance.now();
    }
  }
  document.getElementById('pauseBtn').addEventListener('click', togglePause);
  document.getElementById('resumeBtn').addEventListener('click', togglePause);
  document.getElementById('quitToMenuBtn').addEventListener('click', () => {
    screen = 'MENU'; run = null;
    document.getElementById('toast').classList.remove('show');
    hideAllOverlays();
    document.getElementById('hud').classList.add('hidden');
    renderMenu();
    document.getElementById('menuOverlay').classList.remove('hidden');
  });

  // Crate Buttons (respects strict 6-slot Dota 2 inventory!)
  document.getElementById('crateTakeBtn').addEventListener('click', () => {
    initAudio();
    if (currentCrateItem) {
      if (run.items.length >= MAX_ITEM_SLOTS) {
        const sellVal = Math.floor(currentCrateItem.price*.5);
        run.gold += sellVal;
        SFX.buy();
        showToast(`🎒 ۶ اسلات پر بود! صندوقچه به +${sellVal} طلا تبدیل شد.`);
      } else {
        applyItem(run, currentCrateItem);
        SFX.merge();
      }
    }
    run.pendingCrates--;
    proceedBetweenWaves(run);
  });
  document.getElementById('crateRecycleBtn').addEventListener('click', () => {
    initAudio(); SFX.buy();
    if (currentCrateItem) run.gold += Math.floor(currentCrateItem.price*.5);
    run.pendingCrates--;
    proceedBetweenWaves(run);
  });

  // Level-up Reroll
  document.getElementById('lvlRerollBtn').addEventListener('click', () => {
    if (!run || run.gold < run.lvlRerollCost) return;
    initAudio(); SFX.buy();
    run.gold -= run.lvlRerollCost;
    run.lvlRerollCost += 2;
    openLevelUpModal(run);
  });

  // Shop Reroll & Next Wave
  document.getElementById('shopRerollBtn').addEventListener('click', () => {
    if (!run || run.gold < run.rerollCost) return;
    initAudio(); SFX.buy();
    run.gold -= run.rerollCost;
    run.rerollCost += Math.max(1, Math.floor(run.wave * 0.5 + 1));
    rollShopOffers(run, true);
    renderShopUI(run);
  });
  document.getElementById('nextWaveBtn').addEventListener('click', () => {
    if(screen!=='SHOP'||!run)return;initAudio();
    run.wave++;
    startWave(run);
  });

  // End Screen Buttons
  document.getElementById('endlessBtn').addEventListener('click', () => {
    initAudio();
    const nxt = document.getElementById('endlessBtn').dataset.nextStage;
    if (nxt) {
      selectedCampaignStage = parseInt(nxt, 10);
      gameMode = 'campaign';
      launchCurrentModeRun();
      return;
    }
    if(run.mode==='campaign'){run.mode='survival';run.stageNum=0;run.stageMeta=null}run.endless=true;
    proceedBetweenWaves(run);
  });
  document.getElementById('restartBtn').addEventListener('click', () => {
    launchCurrentModeRun();
  });
  document.getElementById('endMenuBtn').addEventListener('click', () => {
    screen = 'MENU'; run = null;
    hideAllOverlays();
    renderMenu();
    document.getElementById('menuOverlay').classList.remove('hidden');
  });

  /* ================= CRASH-PROOF MAIN RAF LOOP (v8.3) ================= */
  const meter=document.getElementById('engineMeter'),fpsButton=document.getElementById('fpsToggle');
  let counter=0,counterSince=0;
  fpsButton.onclick=()=>{meter.hidden=!meter.hidden;fpsButton.textContent='نمایش نرخ فریم: '+(meter.hidden?'خاموش':'روشن');counterSince=0};
  const talentKey=document.getElementById('talentToggle');talentKey.onclick=()=>talentKey.parentNode.classList.toggle('mini');
  talentKey.onkeydown=e=>{if(e.key==='Enter')talentKey.click()};
  let _lastErrToast=0;
  function loop(now) {
    // Always schedule next frame FIRST so a transient exception can NEVER permanently freeze the game!
    rafId = requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    if (document.hidden) return;
    if(screen!=='WAVE'||!run){if(screen==='MENU')podium(now);return;}
    if(quality==='auto'){const prior=lite;stress=clamp(stress+(dt>.022?3:-.46),0,120);if(stress>42)lite=true;if(stress<8&&run.enemies.length<38)lite=false;if(prior!==lite)setPixelBudget();}
    if(!meter.hidden){
      if(!counterSince||dt>=.05&&now-counterSince>1100){counterSince=now;counter=0}
      else if(++counter&&now-counterSince>=700){meter.value=`${Math.round(1e3*counter/(now-counterSince))} FPS • ${lite?'LOW':quality==='high'?'HIGH':'AUTO'}`;counter=0;counterSince=now}
    }
    try {
      if (screen === 'WAVE' && run) updateWave(run, dt);
    } catch (err) {
      console.error('[DOTATO updateWave recovered]', err);
      if (now - _lastErrToast > 5000) { _lastErrToast = now; }
    }
    try {
      renderWorld(run);
    } catch (err) {
      console.error('[DOTATO renderWorld recovered]', err);
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      lastTime = performance.now();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    }
  });

  const fsBtn = document.getElementById('fsToggleBtn');
  if (fsBtn) {
    fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        const ex = document.exitFullscreen || document.webkitExitFullscreen;
        if (ex) try { ex.call(document); } catch (_) {}
      } else {
        enterFullscreenMobile();
      }
    });
  }

  const zoomBtn = document.getElementById('zoomToggleBtn');
  if (zoomBtn) {
    zoomBtn.addEventListener('click', () => {
      zoomMode = zoomMode === 'auto' ? 'far' : (zoomMode === 'far' ? 'near' : 'auto');
      updateCamZoom();
      syncHudBtnLabels();
    });
  }

  window.onload = () => {
    resize();
    if (isMobile && typeof autoAim !== 'undefined') {
      autoAim = true;
      syncHudBtnLabels();
    }
    renderMenu();
    mapFor(0);
    lastTime = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  };
})();