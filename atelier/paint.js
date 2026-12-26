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
