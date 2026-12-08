/* Original glass marbles, shared between team previews and the canvas board. */
(() => {
  const skins=[
    {id:'cosmic',name:'Galaksi',base:'#8858ed',light:'#d9c6ff',mark:'✦'},
    {id:'tide',name:'Okyanus',base:'#0aabb7',light:'#a6fff0',mark:'≈'},
    {id:'sunset',name:'Gün Batımı',base:'#ff794d',light:'#ffe9a4',mark:'☀'},
    {id:'hearts',name:'Kalpler',base:'#e75896',light:'#ffd9e8',mark:'♥'},
    {id:'mint',name:'Nane',base:'#44b987',light:'#dcffb9',mark:'✿'},
    {id:'bolt',name:'Şimşek',base:'#4c63d9',light:'#cedfff',mark:'ϟ'},
    {id:'candy',name:'Şeker',base:'#c75be0',light:'#ffe5fc',mark:'●'},
    {id:'solar',name:'Altın',base:'#eeb735',light:'#fff6bc',mark:'★'}
  ];
  const skin=id=>skins.find(s=>s.id===id)||skins[0];
  function marble(ctx,x,y,r,id,angle=0){
    const s=skin(id);ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    const fill=ctx.createRadialGradient(-r*.4,-r*.45,r*.06,0,0,r);
    fill.addColorStop(0,s.light);fill.addColorStop(.6,s.base);fill.addColorStop(1,'#243568');
    ctx.fillStyle=fill;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#16284e';ctx.lineWidth=r*.09;ctx.stroke();
    ctx.fillStyle=s.light;ctx.globalAlpha=.8;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='900 '+(r*1.05)+'px system-ui';ctx.fillText(s.mark,r*.15,r*.15);
    ctx.globalAlpha=.7;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-r*.35,-r*.48,r*.35,r*.17,-.5,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function board(ctx,state,skinId,slots,particles=[],trail=[]){
    const P=window.DropPhysics;
    ctx.clearRect(0,0,P.WIDTH,P.HEIGHT);
    const bg=ctx.createLinearGradient(0,0,600,650);bg.addColorStop(0,'#123f8a');bg.addColorStop(.48,'#086aab');bg.addColorStop(1,'#123668');
    ctx.fillStyle=bg;ctx.fillRect(0,0,600,760);
    ctx.fillStyle='#ffffff0c';for(let y=10;y<620;y+=18)for(let x=10;x<600;x+=18){ctx.beginPath();ctx.arc(x,y,1.3,0,Math.PI*2);ctx.fill();}
    ctx.strokeStyle='#76e5ff28';ctx.lineWidth=2;ctx.strokeRect(12,10,576,607);
    for(const y of [250,425])for(const side of [0,1]){
      ctx.fillStyle='#42c7ff30';ctx.beginPath();ctx.moveTo(side?600:0,y-48);ctx.lineTo(side?574:26,y);ctx.lineTo(side?600:0,y+48);ctx.closePath();ctx.fill();
    }
    // The chosen lane has a quiet guide above the first peg row.
    if(state.age===0){ctx.strokeStyle='#ffde8a65';ctx.setLineDash([5,8]);ctx.beginPath();ctx.moveTo(state.ball.x,75);ctx.lineTo(state.ball.x,125);ctx.stroke();ctx.setLineDash([]);}
    for(const p of P.pegs){ctx.shadowColor='#061b49';ctx.shadowBlur=0;ctx.shadowOffsetY=4;ctx.fillStyle='#193b70';ctx.beginPath();ctx.arc(p.x,p.y,9,0,Math.PI*2);ctx.fill();ctx.shadowOffsetY=0;ctx.fillStyle='#8de4ef';ctx.beginPath();ctx.arc(p.x-2,p.y-3,6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e4ffff';ctx.beginPath();ctx.arc(p.x-3,p.y-5,2,0,Math.PI*2);ctx.fill();}
    const colors=['#19b7b8','#f3b84f','#b475ed'];
    for(let i=0;i<3;i++){
      const x=i*200;ctx.fillStyle=colors[i]+'26';ctx.fillRect(x+3,626,194,72);
      ctx.fillStyle=colors[i];ctx.fillRect(x+3,699,194,61);
      ctx.fillStyle='#112b50';ctx.font='900 36px Nunito, system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('+'+slots[i],x+100,730);
      if(!state.broken[i]){
        ctx.fillStyle=colors[i];ctx.fillRect(x+4,621,192,12);ctx.fillStyle='#ffffff90';ctx.fillRect(x+4,621,192,3);
        ctx.strokeStyle='#ffffff50';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+85,621);ctx.lineTo(x+98,627);ctx.lineTo(x+89,633);ctx.stroke();
      }else{ctx.strokeStyle=colors[i];ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+3,625);ctx.lineTo(x+17,634);ctx.lineTo(x+24,626);ctx.moveTo(x+176,626);ctx.lineTo(x+186,634);ctx.lineTo(x+197,625);ctx.stroke();}
    }
    trail.forEach((p,i)=>{ctx.globalAlpha=(i/trail.length)*.17;ctx.fillStyle=skin(skinId).light;ctx.beginPath();ctx.arc(p.x,p.y,6+i*.4,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
    for(const p of particles){ctx.save();ctx.globalAlpha=Math.max(0,p.life);ctx.translate(p.x,p.y);ctx.rotate(p.spin);ctx.fillStyle=colors[p.slot];ctx.fillRect(-4,-3,8,6);ctx.restore();}
    marble(ctx,state.ball.x,state.ball.y,P.RADIUS,skinId,state.ball.angle);
  }
  window.DropArt={skins,skin,marble,board};
})();
