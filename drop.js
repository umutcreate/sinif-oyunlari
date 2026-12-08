(() => {
 const root=document.getElementById('dropRoot');let game=null,raf=null,clock=null,version=0,bookPack=null;
 const drafts=Array.from({length:4},(_,i)=>({name:['Yıldırımlar','Dalgalar','Alevler','Orman'][i],skin:['cosmic','tide','sunset','mint'][i]}));
 const ui=window.GameUI.create(root,'Doğru cevap +10 bilgi puanı ve bir top hakkı verir. 1–10 arasından atış seç. Top ilk temasta camı kırıp seker; son düştüğü bölmenin bonusunu kazanırsın. Top stilleri yalnızca görünümdür.');ui.onStop=()=>setup();
 const e=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const btn=(text,fn,cls='drop-btn')=>{const n=e('button',text,cls);n.type='button';n.onclick=fn;return n;};
 const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 function cancel(){version++;cancelAnimationFrame(raf);clearInterval(clock);}
 function intro(){cancel();ui.leave();game=null;root.className='drop-home';root.replaceChildren();const top=e('div',undefined,'drop-promo');top.append(e('span','YENİ • TAKIM OYUNU','drop-kicker'),e('h2','Drop & Score'),e('p','Soruyu çöz. Topu bırak. Şansını puana dönüştür.'),btn('Oyun masasına geç',setup));const art=e('div','●','drop-promo-ball');art.setAttribute('aria-hidden','true');top.append(art);root.append(top);}
 function setup(){cancel();ui.leave();root.className='drop-stage';root.replaceChildren();root.append(e('span','CLASSROOM EDITION','drop-kicker'),e('h2','Drop & Score','drop-logo'),e('p','Doğru cevap +10 bilgi puanı kazandırır. Topun düştüğü bölme ek bonus verir.','drop-subtitle'));
 const form=e('div',undefined,'drop-settings');const packLabel=e('label','Hazır oyun');const pack=e('select');window.dropPacks.forEach((p,i)=>{const o=e('option',p.icon+' '+p.title+' · A2');o.value=i;pack.append(o);});if(bookPack){const o=e('option',bookPack.title);o.value='book';pack.append(o);pack.value='book';}packLabel.append(pack);
 const teamLabel=e('label','Takım sayısı');const count=e('select');[2,3,4].forEach(i=>{const o=e('option',i+' takım');o.value=i;count.append(o);});teamLabel.append(count);
 const roundsLabel=e('label','Her takıma soru');const rounds=e('select');[3,4,6,8].forEach(i=>{const o=e('option',i+' soru');o.value=i;rounds.append(o);});rounds.value='4';roundsLabel.append(rounds);
 const timeLabel=e('label','Soru süresi');const time=e('select');[0,20,30,45].forEach(i=>{const o=e('option',i?i+' saniye':'Süre yok');o.value=i;time.append(o);});timeLabel.append(time);
 const names=e('div',undefined,'drop-name-grid');
 function teamFields(){names.replaceChildren();for(let i=0;i<Number(count.value);i++){
  const card=e('div',undefined,'drop-team-setup'),label=e('label','Takım '+(i+1)),input=e('input');input.value=drafts[i].name;input.maxLength=24;input.oninput=()=>drafts[i].name=input.value;label.append(input);
  const palette=e('div',undefined,'drop-skin-palette');palette.hidden=true;palette.id='dropPalette'+i;palette.setAttribute('role','group');palette.setAttribute('aria-label','Takım '+(i+1)+' top stilleri');
  const trigger=btn('',()=>{palette.hidden=!palette.hidden;trigger.setAttribute('aria-expanded',String(!palette.hidden));},'drop-ball-trigger');trigger.setAttribute('aria-controls',palette.id);trigger.setAttribute('aria-expanded','false');
  function preview(){trigger.replaceChildren(ballBadge(drafts[i].skin),e('span',window.DropArt.skin(drafts[i].skin).name+' · Topu değiştir'),e('span','⌄'));}
  window.DropArt.skins.forEach(s=>{const choice=btn('',()=>{drafts[i].skin=s.id;preview();palette.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skin===s.id)));palette.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.focus?.();},'drop-skin-choice');choice.dataset.skin=s.id;choice.setAttribute('aria-label',s.name);choice.setAttribute('aria-pressed',String(drafts[i].skin===s.id));choice.append(ballBadge(s.id),e('span',s.name));palette.append(choice);});
  preview();card.append(label,trigger,palette);names.append(card);
 }}count.onchange=teamFields;teamFields();
 form.append(packLabel,teamLabel,roundsLabel,timeLabel);root.append(form,e('h3','Takımlar ve topları','drop-setup-title'),e('p','Topuna dokun, stilini seç. Bütün toplar aynı fizik kurallarıyla oynar.','drop-note'),names,e('p','Doğru +10 bilgi puanı. Kırılan camdan sonraki son iniş +10, +20 veya +30 bonus verir. Sorular biterse tekrar kullanılır.','drop-note'),btn('Macerayı başlat',()=>{const teams=[...names.querySelectorAll('input')].map((n,i)=>({name:n.value.trim()||'Takım '+(i+1),skin:drafts[i].skin,score:0}));const questions=mix((pack.value==='book'?bookPack:window.dropPacks[pack.value]).questions);if(!questions.length)return;game={teams,questions,turn:0,round:0,total:Number(rounds.value)*teams.length,time:Number(time.value),phase:'question',status:'',history:[]};ui.enter();question();}));}
 function ballBadge(id){const s=window.DropArt.skin(id),badge=e('span',s.mark,'drop-marble skin-'+s.id);badge.setAttribute('aria-hidden','true');return badge;}
 function shell(){root.replaceChildren();root.className='drop-stage';ui.toolbar('Drop & Score','Tur '+(game.round+1)+' / '+game.total,setup);
 const scores=e('div',undefined,'drop-teams');game.teams.forEach((t,i)=>{const card=e('div',undefined,'drop-team drop-color-'+i+(game.turn===i?' active':''));card.append(ballBadge(t.skin),e('small',game.turn===i?'SIRA SİZDE':'TAKIM'),e('strong',t.name),e('b',t.score));scores.append(card);});root.append(scores);}
 function question(){cancel();game.phase='question';game.answered=false;game.turn=game.round%game.teams.length;shell();const q=game.questions[game.round%game.questions.length];const panel=e('div',undefined,'drop-card');panel.append(e('span','TUR '+(game.round+1)+' / '+game.total,'drop-kicker'));if(q.context)panel.append(e('p',q.context,'arc-context'));panel.append(e('h3',q.question));const opts=e('div',undefined,'drop-answers');const feedback=e('p','','drop-feedback');feedback.setAttribute('role','status');let remaining=game.time;const timer=e('div',remaining?remaining+' sn':'Düşün, tartış, cevapla.','drop-clock');
 function answer(o){if(ui.paused||game.answered)return;game.answered=true;game.phase='answered';clearInterval(clock);opts.querySelectorAll('button').forEach(b=>{b.disabled=true;if(b.dataset.id===q.correct_answer)b.classList.add('correct');else if(o&&b.dataset.id===o.id)b.classList.add('incorrect');});const correct=o?.id===q.correct_answer;game.history.push({team:game.teams[game.turn].name,question:q.question,answer:q.options.find(x=>x.id===q.correct_answer).text,correct,points:correct?10:0});if(correct){game.teams[game.turn].score+=10;updateScores();}feedback.textContent=correct?'Doğru! +10 bilgi puanı ve bir top hakkı kazandınız.':(o?'Bu kez olmadı. ':'Süre doldu. ')+'Doğru cevap: '+q.options.find(x=>x.id===q.correct_answer).text;if(q.explanation)feedback.textContent+=' '+q.explanation;panel.append(btn(correct?'Topunu düşür':'Sıradaki takım',correct?board:advance));try{playSound(correct?'correct':'wrong');}catch{}}
 mix(q.options).forEach(o=>{const b=btn(o.text,()=>answer(o),'drop-answer');b.dataset.id=o.id;opts.append(b);});panel.append(timer,opts,feedback);root.append(panel);if(remaining)clock=setInterval(()=>{if(ui.paused)return;remaining--;timer.textContent=remaining+' sn';if(remaining<=0)answer(null);},1000);}
 function updateScores(){root.querySelectorAll('.drop-team').forEach((card,i)=>{card.querySelector('b').textContent=String(game.teams[i].score);});}
 function advance(){if(!game||!['answered','result'].includes(game.phase))return;game.phase='advancing';cancel();game.round++;if(game.round>=game.total)finish();else question();}
 function board(){
  if(game.phase!=='answered')return;cancel();game.phase='aim';shell();root.className='drop-stage drop-playing';
  const P=window.DropPhysics,A=window.DropArt,team=game.teams[game.turn],slots=mix([30,20,10]);
  const layout=e('div',undefined,'drop-board-layout'),cabinet=e('div',undefined,'drop-cabinet');
  const top=e('div',undefined,'drop-cabinet-heading');top.append(e('span','DROP / SCORE','drop-machine-name'),e('span','ATIŞ NOKTANI SEÇ','drop-machine-caption'));cabinet.append(top);
  const lanes=e('div',undefined,'drop-lanes');lanes.setAttribute('role','group');lanes.setAttribute('aria-label','1 ile 10 arasında top bırakma noktası');
  const panel=e('div',undefined,'drop-board-wrap'),canvas=e('canvas');canvas.width=P.WIDTH;canvas.height=P.HEIGHT;canvas.setAttribute('aria-label','Çiviler, kırılabilir camlar ve üç bonus bölmesinden oluşan oyun tahtası');panel.append(canvas);cabinet.append(lanes,panel);
  const side=e('aside',undefined,'drop-side'),turn=e('div',undefined,'drop-turn-card');turn.append(ballBadge(team.skin),e('small','TOP HAKKI SİZİN'),e('h3',team.name),e('p','Bir numara seç. Camı kır. Sekişi izle.'));
  const scores=root.querySelector('.drop-teams');scores.remove();side.append(turn,scores);
  let lane=5,state=P.create(lane),particles=[],trail=[],completed=false;
  const ctx=canvas.getContext('2d'),hint=e('p','5 numaralı atış noktası seçili.','drop-launch-hint');hint.setAttribute('role','status');
  const result=e('p','','drop-drop-result');result.setAttribute('role','status');
  const drop=btn('Topu bırak',()=>{
   if(ui.paused||game.phase!=='aim')return;game.phase='falling';drop.disabled=true;
   lanes.querySelectorAll('button').forEach(b=>b.disabled=true);hint.textContent='Top hareket ediyor…';animate();
  });
  for(let n=1;n<=10;n++){
   const b=btn(String(n),()=>{if(ui.paused||game.phase!=='aim')return;lane=n;state=P.create(lane);lanes.querySelectorAll('button').forEach(k=>k.setAttribute('aria-pressed',String(k.textContent===String(n))));hint.textContent=n+' numaralı atış noktası seçili.';draw();},'drop-lane');
   b.setAttribute('aria-label',n+' numaralı atış noktası');b.setAttribute('aria-pressed',String(n===lane));lanes.append(b);
  }
  const rules=e('div',undefined,'drop-board-rules');rules.append(e('strong','Önce kırılır. Sonra karar değişebilir.'),e('p','Her sağlam cam ilk temasta kırılır ve topu yukarı sektirir. Bonus, top son kez aşağı indiğinde yazılır.'));
  side.append(hint,drop,result,rules);layout.append(cabinet,side);root.append(layout);draw();
  function draw(){A.board(ctx,state,team.skin,slots,particles,trail);}
  function animate(){
   const token=version;let last=performance.now();
   function frame(now){
    if(token!==version)return;
    if(ui.paused){last=now;raf=requestAnimationFrame(frame);return;}
    const dt=Math.max(0,Math.min((now-last)/1000,.05));last=now;
    const events=P.tick(state,dt);
    trail.push({x:state.ball.x,y:state.ball.y});if(trail.length>12)trail.shift();
    particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.life-=dt*1.8;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;p.spin+=dt*7;});
    for(const event of events){
     if(event.type==='break'){
      hint.textContent='Cam kırıldı! Top sekti; son inişi bekleyin.';
      for(let i=0;i<22;i++)particles.push({x:event.x,y:event.y,vx:(Math.random()-.5)*340,vy:-60-Math.random()*240,life:1,spin:Math.random()*6,slot:event.slot});
     }
    }
    draw();
    if(state.settled){
     if(completed)return;completed=true;const points=slots[state.slot];game.phase='result';team.score+=points;
     const row=game.history[game.history.length-1];row.points+=points;row.bonus=points;row.lane=lane;row.brokenSlots=[...state.breaks];
     updateScores();result.textContent='+'+points+' puan!';hint.textContent='Son iniş tamamlandı · '+state.breaks.length+' cam kırıldı.';
     canvas.setAttribute('aria-label','Atış tamamlandı. '+lane+' numaradan bırakılan top '+points+' bonus puan kazandırdı.');
     side.append(btn('Sıradaki tur',advance));try{playSound('correct');}catch{}return;
    }
    raf=requestAnimationFrame(frame);
   }
   raf=requestAnimationFrame(frame);
  }
 }
 function finish(){cancel();game.phase='finished';shell();const best=Math.max(...game.teams.map(t=>t.score)),winners=game.teams.filter(t=>t.score===best);const card=e('div',undefined,'drop-finish');card.append(e('span','🏆','drop-cup'),e('h2',winners.length>1?'Birlikte zirvedesiniz!':winners[0].name+' kazandı!'),e('p',winners.map(t=>t.name).join(' & ')+' · '+best+' puan'),btn('Yeniden oyna',setup));root.append(card);ui.summary(game.history);try{if(window.confetti)confetti({particleCount:120,spread:80});}catch{}}
 window.addEventListener('curriculum:drop',event=>{bookPack=event.detail;setup();});
 window.addEventListener('dashboard:drop',event=>{bookPack=event.detail;setup();});
 intro();
 window.classroomEngines=window.classroomEngines||{};
 window.classroomEngines.drop={version:1,prepare(test){
  if(!window.DropPhysics||!window.DropArt)throw Error('Top oyununun görsel veya fizik dosyası eksik. Güncel yayın paketinin tamamını yükleyip Ctrl + F5 ile yenileyin.');
  const validated=validateJson({test});
  if(!validated.questions.every(q=>q.type==='multiple_choice'&&Array.isArray(q.options)))throw Error('Drop & Score için çoktan seçmeli sorular seçin.');
  bookPack=validated;setup();
  if(!root.querySelector('.drop-settings'))throw Error('Oyun ayarları hazırlanamadı.');
 }};
})();
