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
