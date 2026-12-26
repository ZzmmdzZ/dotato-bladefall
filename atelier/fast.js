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
