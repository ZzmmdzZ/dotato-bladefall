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
