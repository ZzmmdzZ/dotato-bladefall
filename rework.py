from pathlib import Path
import re, json
site=Path('site'); ten=Path('ten'); a=Path('atelier')
lines=(ten/'game.js').read_text().split('\n')
h=(ten/'index.html').read_text().replace('Moonforge 10','Emberwild 11')
def L(n):return lines[n-1]
def sub(x,y,t=''):
 for i in range(x-1,y):lines[i]=''
 lines[x-1]=t
def set1(n,t):sub(n,n,t)
def edit(n,x,y):
 assert x in L(n),n
 set1(n,L(n).replace(x,y))
def read(f):return (a/f).read_text()
sub(13,29,read('paint.js')+'\n'+read('fight.js'))
sub(32,44,'')
for i in range(43,52):
 if 'function lootGlow' in L(i):st=i
 if 'function bolt' in L(i):sub(i,i)
sub(399,403);sub(405,423)
# Keep only assets still in use, including the handoff bosses and in-game gear.
def getjson(n):return json.loads(L(n)[L(n).index('{'):L(n).rindex('}')+1])
old={**getjson(425),**getjson(426)}
sub(425,426,'  const PIXEL_ASSETS = '+json.dumps({k:v for k,v in old.items() if k.startswith(('boss_','dota_item','chest'))})+';')
sub(448,461,'        loaded++;');set1(463,'          if(mapId<0)mapFor(0);');sub(478,496,'');sub(509,517,'');set1(623,'  const MAP_BAKE_SCALE = 3;');sub(739,810);sub(895,1100)
sub(1280,1509);edit(560,'clamp(Math.min(vw/1080,vh/660),vw<vh?.59:.5,.89)','clamp(Math.min(vw/920,vh/542),vw<vh?.72:.59,.98)')
set1(1545,'    r.player.ccGrace=0; r.eliteSent=false;')
set1(1579,"    r.bossHere=(r.mode!=='campaign'&&w%5===0)||!!isCampBossWave;wavePlan(r);\n    if (r.bossHere) {")
set1(1584,"      showToast(`${r.stageMeta.title}  •  ${r.roundName}`);")
set1(1615,"    if(kind==='roshan'||r.spawns.length+r.enemies.length<84)r.spawns.push({kind,x:clamp(x,119,1513),y:clamp(y,119,1513),timer:.87,maxTimer:.87});")
set1(1622,'    const campHpMul=campStage?.8+campStage*.021:1;');set1(1623,'    const campDmgMul=campStage?.83+campStage*.011:1;')
set1(1648,"""      wisp:{r:18,hp:17,speed:152,dmg:8,color:'#6efaff',gold:3,xp:3},
      brood:{r:24,hp:53,speed:0,dmg:5,color:'#eb69cf',gold:6,xp:6},
      mimic:{r:23,hp:54,speed:137,dmg:0,color:'#ffdc72',gold:13,xp:7},
      herald:{r:25,hp:56,speed:93,dmg:12,color:'#fb4343',gold:6,xp:6},
"""+L(1648))
set1(1651,'');set1(1653,"""    const elite=r.roundType===5&&!r.eliteSent&&kind!=='roshan'&&!r.bossHere;
    if(elite)r.eliteSent=true;
    const finalHp=Math.round(d.hp*(kind==='roshan'?dMul:hpScale)*(elite?2.15:1));""")
edit(1655,'kind, biome','kind, elite, biome');edit(1655,'r: d.r','r: d.r*(elite?1.34:1)');edit(1658,'d.dmg * dmgScale','d.dmg*dmgScale/Math.sqrt(getSquadDiffMult())*(elite?1.19:1)');edit(1659,'gold: d.gold','gold: Math.max(1,Math.round(d.gold*(elite?2.5:r.roundType===1||r.roundType===6?.76:1)))')
edit(1719,'vfx_retro_shatter','crit');set1(1754,'');sub(1786,1798,'    death(r,e);');sub(1802,1803,"    const count=e.kind==='roshan'?5:1,valEach=e.gold/count;")
sub(1824,1831,"    if(e.kind==='infernal')r.hazards.push({x:e.x,y:e.y,r:116,left:.77,damage:e.dmg*1.15});")
set1(1894,'      releaseControl(p);');set1(1919,'    p.invuln=Math.max(p.invuln,.34);');edit(1931,'p.invuln = 2.0;','p.invuln = 2.0; releaseControl(p);') if 'p.invuln = 2.0;' in L(1931) else None
edit(2066,'vfx_holy_pillar','eye');edit(2066,'- 14, 240, 0.55','- 80, 250, 0.66');edit(2077,'vfx_retro_vortex','vine');edit(2060,'vfx_retro_vortex','vine');edit(2110,'vfx_retro_vortex','crown');edit(2116,'vfx_retro_shatter','whorl');edit(2128,'vfx_retro_shatter','crit');edit(2158,'vfx_explosion','shot');edit(2005,'vfx_retro_ice','void')
sub(2287,2294,'    tickControl(p,dt);');edit(2401,'p.stunned = 0; p.rooted = 0;','releaseControl(p);')
sub(2771,2798,'    pace(r,dt);');sub(2864,2868,"""        if(e.haste>0)e.haste-=dt;
        const spd=e.speed*(e.slow>0?.55:1)*(e.haste>0?1.33:1);
        if(special(r,e,dx,dy,dist,spd,dt)){
          if(e.hp<=0)continue;""")
set1(2872,"""          else{const drift=Math.cos(e.phase*.13)*.66;e.x+=dy/dist*spd*drift*dt;e.y-=dx/dist*spd*drift*dt}
          e.healTimer-=dt;""");edit(2878,'if (al.hp > 0','if (al.reincarnating<=0 && al.hp > 0') if 'if (al.hp > 0' in L(2878) else None
sub(2896,2900,"                hitCC(r,e.dmg*1.2,'stun',1);");edit(2910,"e.kind === 'blinker'","e.kind === 'blinker'||e.kind==='void_stalker'") if "e.kind === 'blinker'" in L(2910) else None
sub(2953,2957,"                hitCC(r,e.dmg*1.45,'stun',.85);");set1(2966,'          } else if(!channel(r,e,dist,dt,true)){');edit(2999,'if (Math.hypot',"if(e.stun<=0&&e.kind!=='mimic'&&e.kind!=='brood'&&Math.hypot")
sub(3008,3009);sub(3064,3077,"          if(pr.effect)hitCC(r,pr.dmg,pr.effect,pr.effectDur);else hurtPlayer(r,pr.dmg);")
set1(3114,'');set1(3430,L(3430));sub(3445,3546,"""    // Ground artwork and attack forecasts. All decorative terrain is walkable.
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
    for(const e of r.enemies)if(e.wind>0||e.slamTimer>0||e.chargePrep>0)dangerFX(e,t);
    for(const sp of r.spawns)stamp('spawn',sp.x,sp.y,sp.kind==='roshan'?176:71,(1-sp.timer/sp.maxTimer)*9.9,0,.94);
""")
set1(3723,"        champion(ctx,r.hero,getEquippedSkin(r.hero.id),0,-19,90,5);");sub(3736,3812,'        showBody(r,e,rad,t);')
sub(3821,3893,"""          const pyE=p.y,skin=getEquippedSkin(r.hero.id),z=p.z||0;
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
          if(r.allies.length)stamp('loot',p.x,p.y-86-z,36,1);
""")
set1(3897,'              const aImg=sprites11.champions;');set1(3909,'                champion(ctx,al.hero,getEquippedSkin(al.hero.id),0,-19,74,af?4+af:0);');sub(3925,3963,'');sub(3981,4111,'    }\n    drawCombat(r,t,camX,camY,viewW,viewH);');sub(4172,4184,'      if(pixelMapCanvas)mg.drawImage(pixelMapCanvas,0,0,mw,mh);')
set1(4343,"    const badge=document.getElementById('biomeBadge');if(badge&&r.roundName&&badge.textContent!==r.roundName){badge.textContent=r.roundName;badge.style.color='#ffe89e'}")
sub(5271,5301,'    canvasEl._avatar=[hero,skin];pose(canvasEl,hero,skin);');edit(6243,"if(screen!=='WAVE'||!run)return;","if(screen!=='WAVE'||!run){if(screen==='MENU')podium(now);return;}")
exec(read("trade.py"))
s='\n'.join(lines);s=re.sub(r'\n{3,}','\n\n',s)
s=s.replace("} else if (e.kind === 'blinker') {","} else if (e.kind === 'blinker'||e.kind==='void_stalker') {")
(site/'game.js').write_text(s);(site/'index.html').write_text(h)
