h=h[:h.index('<div id="shopOverlay"')]+read('vault.html')+'\n'+h[h.index('<div id="pauseOverlay"'):]
h=h.replace('</head>','<link rel="stylesheet" href="./ember.css"></head>')
set1(319,read('trade.js'))
set1(1149,'      gold: 14,');set1(4439,"    r.bagGold=Math.min(80,r.bagGold+Math.round(uncollected*.65)); r.gold+=6+Math.min(12,2*r.wave);")
set1(4572,'');set1(4573,'    return item.price;');edit(4599,'depth < 2','depth < 10') if 'depth < 2' in L(4599) else None
for n in range(4589,4607):set1(n,L(n).replace('depth < 2','depth < 10'))
set1(4638,"""    r.tradeUndo={items:r.items.slice(),stats:{...r.stats},gold:r.gold,hp:r.player.hp,wish:r.wish};
    if(item.id===r.wish)r.wish=null;
    r.gold -= plan.netPrice;""")
set1(4655,'    const price=getRecipePlan(r,node.def).netPrice;')
sub(4681,4684,"""    r.tradeUndo=null;
    document.getElementById('shopOverlay').classList.remove('hidden');
    document.getElementById('market').classList.remove('showStats');
    r.shopCat='combo';r.shopSearch='';document.getElementById('shopSearchInput').value='';
    r.selectedShopId=r.wish||targets[r.hero.id];renderShopUI(r);""")
set1(4689,"    document.getElementById('shopTitle').textContent=`بازار • موج ${r.wave}`;")
set1(4694,"    document.getElementById('nextWaveBtn').textContent=`موج ${r.wave+1} ◀`;")
set1(4704,"    const savedScroll=cardsEl.scrollTop;cardsEl.innerHTML='';")
set1(4738,"    if(!catalog.length)cardsEl.innerHTML='<div class=missing>موردی پیدا نشد</div>';")
edit(4740,"'div'","'button'");set1(4748,"        ${isSyn?'<span class=star>✦</span>':''}")
set1(4759,"    });cardsEl.scrollTop=savedScroll;");set1(4794,"          r.tradeUndo=null;r.gold-=sel.price;")
set1(4817,'            <div class="d2-tree-label">مسیرهای ارتقا</div>');edit(4819,'.slice(0, 6)','');set1(4855,'          : (plan.canCombine ? `ساخت • ${plan.netPrice}` : `خرید • ${plan.netPrice}`);');set1(4861,'              <div class="dota-insp-name" style="color:${TIER_COLORS[it.tier]}">${it.name}</div>');set1(4878,"            r.selectedOwnedIdx=-1;r.selectedShopId=el.getAttribute('data-jump-id');")
set1(4907,"        slot.textContent=i+1;");set1(4916,'        const sellVal=Math.floor(it.price*.5);');edit(4923,'r.gold +=','r.tradeUndo=null;r.gold +=');edit(4985,'r.gold +=','r.tradeUndo=null;r.gold +=');set1(5031,'    bindMarket(r,sel);\n  }')
set1(5082,'        : Math.min(70,5*(r.wave-1)+Math.floor(r.kills/6));');set1(5095,'      earnedCoins=Math.max(0,(r.wave-1)*10+Math.min(150,Math.floor(r.kills/8))+(victory?110:0));');set1(5211,'    const reward= Math.round(42+s*1.75+(isBoss?56:0));') if 'const reward' in L(5211) else None
for n in range(5208,5217):
 if 'const reward' in L(n):set1(n,'    const reward= Math.round(42+s*1.75+(isBoss?56:0));')
set1(6113,"""      run.selectedShopId=null;run.selectedOwnedIdx=-1;run.selectedWeaponIdx=-1;
      run.shopSearch='';document.getElementById('shopSearchInput').value='';
      run.shopCat=tb.dataset.cat;document.getElementById('shopCards').scrollTop=0;""")
set1(6122,"      run.shopCat='all';run.selectedShopId=null;run.selectedOwnedIdx=-1;")
for n in [4474,6169,6183]:set1(n,L(n).replace('Math.max(8, Math.round(currentCrateItem.price * 0.6))','Math.floor(currentCrateItem.price*.5)'))
set1(6207,"    if(screen!=='SHOP'||!run)return;initAudio();")
set1(206,L(206)+'\n  const TIER_PRICE_MULT={1:1,2:1.75,3:2.9,4:4.8,5:7.6};')
set1(4781,'              <div class="dota-insp-name" style="color:${TIER_COLORS[sel.tier]}">${w.name} • ${TIER_NAMES[sel.tier]}</div>')
set1(4963,'      const sellPrice=Math.floor(w.price*TIER_PRICE_MULT[w.tier]*.5);')
edit(4745,'cell.className',"cell.setAttribute('aria-label',off.data.name);cell.className")
set1(4689,L(4689)+"\n    if(r.shopWave!==r.wave){r.shopWave=r.wave;document.getElementById('toast').classList.remove('show')}")
set1(4855,"          : (plan.canCombine ? `ساخت ${plan.netPrice}` : `خرید ${plan.netPrice}`);")
set1(4862,'              <div class="dota-insp-desc">${it.desc.split("(")[0]}</div>')
set1(5178,L(5178))
sub(30,31);set1(425,'  const PIXEL_ASSETS = '+json.dumps({k:v for k,v in old.items() if k.startswith(('dota_item','chest'))})+';')
set1(4374,"      document.getElementById('bossName').textContent=overlords[lordId(r)]+(rosh.reincarnating>0?'  •  بازگشت':rosh.bossPhase===2?'  •  خشم':'  •  فاز اول');")
set1(1582,"      showToast(`باس • ${overlords[lordId(r)]}`);")
set1(4281,'        <i class="spellArt" style="--n:${CHAMPS.indexOf(r.hero.id)*3+i}"></i>')
set1(4288,'      <i class="spellArt" style="--n:15"></i>');set1(4294,'      <i class="spellArt" style="--n:16"></i>')
set1(5471,'                <i class="spellArt previewSpell" style="--n:${CHAMPS.indexOf(hero.id)*3+hero.skills.indexOf(sk)}"></i>') if 'iconHTML' in L(5471) else None
edit(57,'${s.waves} موج','${s.waves} موج • ${patternNames[(s.num-1+(s.chapter-1)*7)%10]}')
set1(55, L(55)+"\n    el.querySelector('.trail').style.setProperty('--place','url('+(artURLs['grove'+(stages[0].chapter-1)]||('./grove'+(stages[0].chapter-1)+'.webp'))+')');")
set1(47,"    if(d.pullX!=null)stamp(d.type==='xp'?'venom':'gold',0,0,62,t*17,Math.atan2(d.y-d.pullY,d.x-d.pullX),.79,38);")
set1(1585,L(1585)+"\n    if(!r.bossHere&&w>1)showToast(`موج ${w} • ${r.roundName}`);")
set1(1696,L(1696));edit(1697,'itemMul *','itemMul *') if False else None
for n in range(1689,1702):
 if 'let dmg =' in L(n):set1(n,"    if(e.kind==='shield_brute'&&e.hp>e.maxHp*.62&&!opts.isSkill)itemMul*=.72;\n"+L(n))
edit(2280,'return','return') if False else None
edit(2917,'* 95','* 122');edit(2918,'* 95','* 122')
set1(2971,'');set1(3250,L(3250));set1(3086,'    const PICKUP_PULL_R=136;')
set1(2647,"""    const limitX=Math.min(ISLAND_CX,vw/camZoom*.5),limitY=Math.min(ISLAND_CY,vh/camZoom*.5);
    r.camera.x=clamp(r.camera.x,limitX,ARENA_W-limitX);r.camera.y=clamp(r.camera.y,limitY,ARENA_H-limitY);
    r.camera.shake=reduce?0:Math.max(0,r.camera.shake-dt*32);""")
set1(2295,L(2295));set1(2694,L(2694)+"\n        if(Math.abs(p.vx)<12&&Math.cos(w.angle)*p.facing<-.2){p.facing*=-1;p.turned=r.elapsedTime}")
set1(2035,L(2035));set1(2046,'    p.atkAnim=.26;')
set1(2285,L(2285));set1(3150,L(3150));set1(3186,"    if(r.enemyProjs.length>36)r.enemyProjs.length=36;")
set1(3196,L(3196)+"""
    if(r.drops.length>118){
      for(let i=0;i<r.drops.length&&r.drops.length>108;){const d=r.drops[i];if(d.type==='crate'){i++;continue}
        if(d.type==='xp')gainXP(r,d.val||3);else if(d.type==='gold')r.bagGold+=d.val||1;r.drops.splice(i,1)}
    }""")
# Extra fidelity of the guest renderer, within the existing host-authoritative transport
edit(6020,'e.bossPhase,e.reincarnating','e.bossPhase,e.reincarnating,e.wind||0,e.aim||0,e.chargeAng||0,e.chargePrep||0,e.lockX||0,e.lockY||0,e.elite?1:0')
set1(6021,"""      map:r.map,modeName:r.roundName,stage:r.stageNum||0,
      fire:r.enemyProjs.map(a=>[a.x|0,a.y|0,a.vx|0,a.vy|0,a.r,a.effect]),hazards:r.hazards,
      projs:r.projectiles.slice(0,45).map(pr=>[pr.x|0,pr.y|0,pr.color,pr.r,pr.vx|0,pr.vy|0,pr.spriteKey])""")
set1(6066,L(6066)+',wind:arr[11],aim:arr[12],chargeAng:arr[13],chargePrep:arr[14],lockX:arr[15],lockY:arr[16],elite:arr[17]')
set1(6068,"""    run.stageNum=snap.stage;run.map=snap.map||0;mapFor(run.map);run.roundName=snap.modeName;
    run.enemyProjs=(snap.fire||[]).map(a=>({x:a[0],y:a[1],vx:a[2],vy:a[3],r:a[4],effect:a[5]}));run.hazards=snap.hazards||[];
    run.projectiles=(snap.projs||[]).map(a=>({x:a[0],y:a[1],color:a[2],r:a[3],vx:a[4],vy:a[5],spriteKey:a[6]}));""")
set1(6183,L(6183))
sub(94,100);sub(3629,3686,"""        if(r.drops.length<47||d.type==='crate'||d.pullX!=null)lootGlow(d,t);
        const big=d.type==='crate',width=big?52:d.type==='gold'?26:d.type==='xp'?25:32;
        treasure(awards[d.type],0,0,width,t+d.x*.003);
        if(big)stamp('loot',-11,-15,55,t*8,0,.8);""")
sub(3691,3702,"      stamp('seal',ru.x,ry,66,t*8);treasure(awards[ru.type],ru.x,ry,51,t);")
sub(3705,3713,"""        ctx.save();ctx.translate(tr.x,tr.y);
        if(!lite)halo(ctx,0,-5,40,tr.chestType==='hp'?'#3bfa93':tr.chestType==='mana'?'#5788ff':'#ffd75a');
        treasure(5,0,-6,55,t);""")
sub(3187,3196,'    compactDrops(r);');edit(1969,'function useBlink','function useBlink');sub(1994,1999)
set1(3532,L(3532));set1(3589,'      if(e.hp<=0)continue;\n'+L(3589)) if 'if (e.x' in L(3589) else None
set1(1171,L(1171));set1(1167,L(1167)+'\n      allies:[],corpses:[],hazards:[],map:0,')
set1(1277,"    toastTimer=setTimeout(()=>el.classList.remove('show'),screen==='WAVE'?1120:1680);")
set1(1547,L(1547)+"\n    document.getElementById('liveLevelUpBar').classList.add('hidden');document.getElementById('liveLvlOptions').replaceChildren();")
set1(1674,"    const life=size>=18?.60:.53;r.texts.push({x,y,vy:-52,txt,color,size,life,maxLife:life});")
set1(1678,"    count=Math.min(Math.ceil(count*(lite?.42:.8)),(lite?28:72)-r.particles.length);\n"+L(1678))
set1(1719,L(1719)+"\n    else if(!opts.noProcs&&e.hp>0&&r.spriteVfx.length<12)spawnPixelVfx(r,'spark',e.x,e.y-17,68,.16);")
edit(2880,'healedAny = true;',"if(al!==e)spawnPixelVfx(r,'heal',al.x,al.y-23,88,.54);healedAny=true;")
edit(1758,'e.y - e.r - 4','e.y - e.r*1.86 - 6');edit(1756,'e.y - e.r - 6','e.y - e.r*1.89 - 8')
set1(4115,L(4115)+"\n      if(tx.x<camX-90||tx.y<camY-40||tx.x>camX+viewW+90||tx.y>camY+viewH+45)continue;")
set1(4117,"      ctx.font=`900 ${Math.round(tx.size*(isMobile?1.16:1)*(tx.size>=18?1+.23*(tx.life/tx.maxLife)**5:1))}px Vazirmatn,sans-serif`;")
set1(2260,L(2260)+'\n    r.combatStats=eff;');set1(3215,L(3215)+'\n    r.combatStats=null;');set1(2278,'      r.combatStats=null;finishWave(r);')
for n in [1687,1780,1859]:
 if 'getEffectiveStats(r)' in L(n):edit(n,'getEffectiveStats(r)','r.combatStats||getEffectiveStats(r)')
edit(599,'dpr','dpr') if False else None
edit(1545,'r.eliteSent=false;',"r.eliteSent=false;r.combatStats=null;")
set1(1272,L(1272));set1(5700,L(5700));edit(3410,"'#0c273b'","'#101626'")
edit(4403,'p.mp >= sk.mana',"p.mp >= Math.max(6,Math.round(sk.mana*.88**hasItem(r,'kaya')))") if 'p.mp >= sk.mana' in L(4403) else None
for n in (4402,4403,4404,4405,4282):
 if 'sk.mana' in L(n):edit(n,'sk.mana',"Math.max(6,Math.round(sk.mana*.88**hasItem(r,'kaya')))")
set1(3146,L(3146));set1(1103,"""    const cap=lite?14:32;
    if(r.spriteVfx.length>=cap){
      const j=r.spriteVfx.findIndex(o=>o.radius<120||o.life<.085);
      if(j>=0)r.spriteVfx.splice(j,1);else if(size<180)return;else r.spriteVfx.shift();
    }
    r.spriteVfx.push({kind:'pixel_vfx',key,x,y,radius:size,life:dur,maxLife:dur,rot});""")
# Stable active capacity for low frame rates
set1(2201,'        if(r.lightnings.length<(lite?8:17))'+L(2201).strip())
set1(2179,L(2179));set1(2190,L(2190));set1(2999,L(2999).replace('e.stun<=0',"e.stun<=0&&e.slamTimer<=0&&e.chargePrep<=0"))
# Color-coded level burst
set1(3397,"      spawnPixelVfx(r,'crown',r.player.x,r.player.y-35,162,.7);addText(r,r.player.x,r.player.y-88,`LEVEL ${r.level}`,'#ffda67',19);")
set1(3379,'');set1(2280,L(2280));set1(1271,L(1271))
set1(130,L(130).replace("url('${ATLAS_URL}')",'var(--equipment)'));set1(72,L(72)+"\n  document.documentElement.style.setProperty('--equipment',`url(\"${ATLAS_URL}\")`);")
set1(4352,L(4352));edit(258,'','') if False else None
# Dedicated mobile status controls
h=h.replace('<div class="live-lvl-hdr">','<div class="live-lvl-hdr" role="button" tabindex="0" id="talentToggle" aria-label="باز و بسته کردن ارتقا">').replace('<div id="liveLvlOptions"','<div id="liveLvlOptions"').replace('id="jumpCd"','id="jumpCd"')
h=h.replace('<button id="resumeBtn"','<button id="fpsToggle" class="b-btn">نمایش نرخ فریم: خاموش</button><button id="resumeBtn"').replace('<div id="hud" class="hidden">','<div id="hud" class="hidden"><output hidden id="engineMeter"></output>')
set1(1615,L(1615));set1(3282,L(3282));set1(3289,L(3289));set1(3382,"    bar.classList.remove('hidden');if(!r.hasLeveled){bar.classList.remove('mini');r.hasLeveled=true}")
set1(3375,L(3375));set1(3396,L(3396));set1(3567,L(3567))
set1(6236,"""  const meter=document.getElementById('engineMeter'),fpsButton=document.getElementById('fpsToggle');
  let counter=0,counterSince=0;
  fpsButton.onclick=()=>{meter.hidden=!meter.hidden;fpsButton.textContent='نمایش نرخ فریم: '+(meter.hidden?'خاموش':'روشن');counterSince=0};
  const talentKey=document.getElementById('talentToggle');talentKey.onclick=()=>talentKey.parentNode.classList.toggle('mini');
  talentKey.onkeydown=e=>{if(e.key==='Enter')talentKey.click()};
  let _lastErrToast=0;""")
set1(6244,L(6244)+"""
    if(!meter.hidden){
      if(!counterSince||dt>=.05&&now-counterSince>1100){counterSince=now;counter=0}
      else if(++counter&&now-counterSince>=700){meter.value=`${Math.round(1e3*counter/(now-counterSince))} FPS • ${lite?'LOW':quality==='high'?'HIGH':'AUTO'}`;counter=0;counterSince=now}
    }""")
set1(6149,L(6149)+"\n      counterSince=0;")
set1(6291,L(6291)+'\n    mapFor(0);');set1(5844,"      dangerLevel=0;");set1(5845,'      const st=CAMPAIGN_STAGES[selectedCampaignStage-1]||CAMPAIGN_STAGES[0];maxWaves=st.waves;');set1(5851,"      dangerLevel=+(document.querySelector('#dangerPills .active')?.dataset.danger||0);const activePill=document.querySelector('#modePills .pill-opt.active');")
set1(1993,L(1993));set1(1673,L(1673));edit(1674,'size>=18?.60:.53','size>=18?.63:.48');set1(1771,"        showToast(`${overlords[lordId(r)]} • فاز دوم`);");set1(2855,"          addText(r,e.x,e.y-102,'II  •  ENRAGED','#ffc36d',19);");set1(1849,L(1849));set1(1770,'        e.wind=0;');set1(1766,L(1766)+"\n        e.shootTimer=1.6;");set1(1567,"    r.player.maxMp=100+hasItem(r,'aether_lens')*65+hasItem(r,'bloodstone')*50+hasItem(r,'octarine_core')*50+hasItem(r,'aghanim')*40;r.player.mp=r.player.maxMp;")
sub(646,733);sub(814,820,'    getElevation(){return 0},');sub(825,878);sub(4213,4249);sub(3552,3555);sub(3568,3575);sub(3602,3618,"      if(item.kind==='drop'){")
set1(4,'  // Emberwild 11 / Mobile renderer');edit(5,'strips=new Map(), ','');set1(198, L(198));set1(1223,L(1223))
set1(1985,L(1985));set1(1948,L(1948));set1(2042,L(2042));set1(2034,L(2034));set1(1981,L(1981));set1(1256,L(1256))
for row in range(2067,2077):
 if 'STONE GAZE!' in L(row):set1(row,'')
set1(3216,L(3216));set1(1535,L(1535));set1(4292,L(4292).replace('پرش بین ارتفاع‌ها','پرش'))
# Less ink and a higher contrast target in melee
set1(2333,L(2333));set1(3109,L(3109));set1(3387,L(3387));set1(3397,L(3397));set1(2490,L(2490));set1(1966,L(1966))
# Release pass: skill interactions, prevention of repeated crowd control and wave carryover
sub(51,59,read('routes.js'))
set1(4403,"        btn.classList.toggle('ready',p.mp>=Math.max(6,Math.round(sk.mana*.88**hasItem(r,'kaya'))));")
edit(1567,"'aghanim')*40","'aghanim')*35")
set1(1545,L(1545)+"\n    Object.assign(r.player,{z:0,vz:0,sphereCd:0,jumpCd:0,hurtFlash:0,atkAnim:0,vx:0,vy:0});r.hitStop=0;r.camera.shake=0;")
edit(1738,'Math.random() < 0.18','Math.random()*100<Math.min(60,eff.chainProc)')
edit(358,'chainProc: 1','chainProc: 18')
edit(1713,'dmg * 0.12','Math.min(e.hp,dmg)*.12')
edit(1718,'+= dmg','+= Math.min(dmg,Math.max(0,e.hp+dmg))')
edit(1738,'!opts.noChain','!opts.noChain&&!opts.noProcs')
set1(2116,L(2116).replace("'whorl'","'cleave'"));edit(2077,"'vine'","'salts'")
for n in (2120,2133):edit(n,'p.x, p.y);','p.x,p.y,{isSkill:true});')
for n in (2181,2193,2204):
 if 'noChain: true' in L(n):edit(n,'noChain: true','noChain:true,isSkill:true')
edit(2383,'slow: true','slow:true,isSkill:true');edit(2162,'crit: 60','isSkill:true,crit:60');edit(3032,'slow: pr.slow','slow:pr.slow,isSkill:pr.isSkill')
edit(1969,'useBlink(r)','useBlink(r,free=false)');edit(1971,'p.blinkCd > 0','(!free&&p.blinkCd>0)');edit(1974,'= Math.max','= free?0:Math.max');edit(2003,'p.blinkCd =','if(!free)p.blinkCd =');set1(2186,'      useBlink(r,true);');set1(2187,'');set1(2029,L(2029)+"\n    if(sk.id==='jump'&&p.rooted>0)return;")
set1(4289,"      <span class=\"skill-mana\">${Math.max(10,Math.round(18*.88**hasItem(r,'kaya')))}</span>")
set1(2424,"        let tgt=null; for(const foe of r.enemies)if(foe.hp>0&&!(foe.reincarnating>0)&&(!tgt||foe.hp>tgt.hp)&&Math.hypot(foe.x-p.x,foe.y-p.y)<480)tgt=foe;")
set1(1852,"      showToast(`${overlords[lordId(r)]} شکست خورد • جان دوباره گرفتی`);")
set1(2953,"                const beforeSlam=p.hp;hitCC(r,e.dmg*1.45,'stun',.85);")
edit(2959,'e.bossPhase === 2','e.bossPhase===2&&p.hp<beforeSlam&&e.hp>0&&e.reincarnating<=0')
edit(2879,'al.maxHp * 0.22',"al.maxHp*(al.kind==='roshan'?.042:.22)")
sub(2508,2527,'      p.x=candX;p.y=candY;')
sub(2987,2989,"""        const minD=e.r+o.r,sd2=sx*sx+sy*sy;
        if(sd2>.01&&sd2<minD*minD){const sd=Math.sqrt(sd2);""")
set1(2999,L(2999).replace('Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r - 3','(e.x-p.x)**2+(e.y-p.y)**2 < (e.r+p.r-3)**2'))
set1(3176,'    const maxTxt=lite?11:isMobile?18:32;')
set1(1674,L(1674).replace('const life',"if(lite&&r.texts.length>10&&size<16)return;const life"))
set1(2450,L(2450)+'releaseControl(p);')
set1(2598,L(2598)+' al.swingAt=r.elapsedTime;al.facing=nearE.x>al.x?1:-1;')
sub(3904,3905,"""                const dt=t-(al.swingAt??-1),af=al.downTimer>0?0:dt<.26?10+Math.min(5,Math.floor(dt*23)):(Math.abs(al.vx)+Math.abs(al.vy)>15?4+Math.floor(t*12)%6:Math.floor(t*4)%4);""")
set1(3909,"                champion(ctx,al.hero,getEquippedSkin(al.hero.id),0,-19,74,af,al.flash>.38);")
edit(2634,'if (Math.hypot',"if (en.hp>0&&en.stun<=0&&en.kind!=='mimic'&&en.kind!=='brood'&&Math.hypot")
set1(1858,"    if(screen!=='WAVE'||p.hp<=0||p.invuln>0||p.buffs.omni>0)return;")
set1(5665,"    if(survSub)survSub.textContent=`${document.querySelector('#modePills .active')?.dataset.waves||20} موج • Danger ${document.querySelector('#dangerPills .active')?.dataset.danger||0}`;")
set1(5090,L(5090)+'\n          activeCampaignChapter=Math.floor((selectedCampaignStage-1)/10)+1;')
set1(6146,L(6146)+"\n      document.getElementById('pauseAimBtn').textContent='نشانه‌گیری: '+(autoAim?'خودکار':'دستی');")
set1(6132,"    document.getElementById('pauseAimBtn').textContent='نشانه‌گیری: '+(autoAim?'خودکار':'دستی');syncHudBtnLabels();")
set1(6133,"    showToast(autoAim?'نشانه‌گیری خودکار':'نشانه‌گیری دستی');")
# Atlas coordinates normalized to avoid clipping when cards shrink
set1(111,'        return `<span class="d2-icon" style="width:${w}px;height:${h}px;background-image:var(--icons);background-size:1000% 800%;background-position:${dp[0]*100/9}% ${dp[1]*100/7}%"></span>`;')
set1(114,'');sub(115,123)
sub(425,472,"  let pixelMapCanvas=null;")
sub(473,541)
for n in range(1104,1112):
 if 'const sprites =' in L(n) or 'loadPixelAssets()' in L(n):set1(n,'')
sub(398,424)
for n in range(3724,3736):
 if 'sprites.drawFrame' in L(n):set1(n,"        stamp('heal',0,-12,90,t*13);")
edit(3030,'vfx_impact','spark');set1(3030,'')
set1(3426,L(3426).replace('r.camera.shake * 2','r.camera.shake * (lite?1:1.5)'));set1(3427,L(3427).replace('r.camera.shake * 2','r.camera.shake * (lite?1:1.5)'))
set1(546,L(546)+'\n'+read('fast.js'))
sub(604,606,'    setPixelBudget();')
edit(6244,"if(quality==='auto'){","if(quality==='auto'){const prior=lite;")
edit(6244,'if(stress<8)lite=false;',"if(stress<8&&run.enemies.length<38)lite=false;if(prior!==lite)setPixelBudget();")
edit(6244,'dt>.023?2:-.55','dt>.022?3:-.46');edit(6244,'stress>64','stress>42')
set1(3562,"      ctx.drawImage(foot,e.x-e.r*1.14,e.y+e.r*.22,e.r*2.28,e.r*1.03);")
# Keep the controlled character visible even inside a horde
set1(3597,"    submit(ARENA_H+90,'hero',p);")
set1(3734,L(3734)+"\n        if(lite&&e.kind!=='roshan'&&e.kind!=='healer'&&!e.elite&&!e.flash&&!(e.petrified>0)&&!(e.haste>0)&&e.kind!=='shield_brute'){fastBody(e,rad,t);continue}")
set1(3895,L(3895));set1(3821,L(3821).replace('if(r.allies.length)stamp',"if(r.allies.length||r.enemies.length>19)stamp"))
set1(5073,L(5073)+"\n    clearTimeout(toastTimer);document.getElementById('toast').classList.remove('show');")
set1(6157,L(6157)+"\n    document.getElementById('toast').classList.remove('show');")
set1(5107,'          : `از هر ${maxWaves} موج جان سالم به در بردی! می‌توانی بازی را در حالت بی‌پایان ادامه بدهی.`)')
# The timed-wave win condition remains unchanged; no false boss kill message.
set1(5082,L(5082));set1(6222,"    if(run.mode==='campaign'){run.mode='survival';run.stageNum=0;run.stageMeta=null}run.endless=true;")
edit(5073,"screen = 'END'", "if(screen==='END')return;screen = 'END'")
set1(4439,L(4439).replace('r.bagGold+Math.round(uncollected*.65)','r.bagGold+Math.round((uncollected+(r.looseGold||0))*.65)')+"r.looseGold=0;")
set1(1802,"    const count=e.kind==='roshan'?5:1,valEach=Math.floor(e.gold/count);")
set1(1809,'          val:valEach+(i===0?e.gold-valEach*count:0)')
set1(3445,L(3445).replace('for(const e of r.enemies)if(e.wind>0||e.slamTimer>0||e.chargePrep>0)dangerFX(e,t);','for(const e of r.enemies)if(e.hp>0&&(e.wind>0||e.slamTimer>0||e.chargePrep>0))dangerFX(e,t);'))
