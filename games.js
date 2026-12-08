/* Classroom arcade: local team scores, independent of scored exam sessions. */
(() => {
const root = document.getElementById('arcadeRoot');
const modes = [
 ['boxes','🎁','Gizemli Kutular','Bir kutu seç. Soruyu çöz. Sürprizi keşfet.','violet'],
 ['treasure','🧭','Hazine Avı','Doğru cevaplarla haritada ilerle.','teal'],
 ['detective','🔎','Kelime Dedektifi','İpuçlarını aç, cevabı erkenden bul.','amber'],
 ['sprint','⚡','Süreye Karşı','60 saniyede takımının rekorunu kır.','pink'],
 ['risk','🎲','Risk mi, Garanti mi?','Puanını seç, kararının arkasında dur.','blue']
];
const packs = ['tema-2-kelime-testi.json','tema-2-gramer-testi.json','tema-2-karisik-test.json','tema-2-kelime-testi-2.json','tema-2-kelime-testi-3.json'];
let state = null, timer = null, pack = null, selection = 'boxes', loading = false;
const ui=window.GameUI.create(root,'Doğru cevaplar puan kazandırır. Takımlar sırayla oynar.');
const rules={boxes:'Doğru +10. Sürprizler: +20 bonus, ekstra tur veya sıranı koruyan kalkan.',treasure:'Güvenli yol: doğru +1 adım. Kestirme: daha zor soru, doğru +2 adım, yanlış −1 adım. Beş adıma ulaşan kazanır.',detective:'İpucusuz 30, bir ipucuyla 20, iki ipucuyla 10 puan.',sprint:'Her takım aynı soru sırasıyla 60 saniye yarışır. Doğru +10 puan. Duraklatma süreyi dondurur.',risk:'Garanti en kolay kalan soru: +10/0. Risk en zor kalan soru: +30/−15. Farklı zorluklar yoksa risk kapanır.'};
ui.onStop=()=>home();
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const button = (text, fn, cls='arc-btn') => { const b=el('button',text,cls); b.type='button'; b.onclick=()=>{if(!ui.paused)return fn();}; return b; };
const shuffle = arr => { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
function stopTimer(){clearInterval(timer);timer=null;}
function home(){stopTimer();ui.leave();state=null;root.replaceChildren();
 const header=el('div',undefined,'arc-intro');header.append(el('span','CLASSROOM ARCADE','arc-eyebrow'),el('h2','Bir test, beş farklı macera.'),el('p','Takımını kur. Oyununu seç. Birlikte kazan.'));root.append(header);
 const cards=el('div',undefined,'arc-modes');
 modes.forEach(([id,icon,title,desc,color])=>{const b=button('',()=>{selection=id;home();},'arc-mode '+color+(selection===id?' chosen':'')); b.setAttribute('aria-pressed',String(selection===id)); b.append(el('span',icon,'arc-icon'),el('strong',title),el('span',desc));cards.append(b);});root.append(cards);
 const setup=el('div',undefined,'arc-setup');const label=el('label','Oyun içeriği');const select=el('select');packs.forEach((p,i)=>{const o=el('option',p.replace('tema-2-','').replace('.json','').replaceAll('-',' '));o.value=i;select.append(o);});label.append(select);
 if(pack){const chosenOption=el('option',pack.title);chosenOption.value='selected-pack';select.append(chosenOption);select.value='selected-pack';}
 const teamLabel=el('label','Takımlar (virgülle ayır)');const names=el('input');names.value='Mor Takım, Turkuaz Takım';teamLabel.append(names);
 const fileLabel=el('label','Kendi JSON testini yükle');const file=el('input');file.type='file';file.accept='.json,application/json';fileLabel.append(file);
 const status=el('p',pack?'Yüklenen içerik: '+pack.title:'Hazır test seçebilir veya kendi dosyanı yükleyebilirsin.','arc-status');status.setAttribute('role','status');
 file.onchange=async()=>{try{const obj=JSON.parse(await file.files[0].text());pack=validateJson(obj);status.textContent='Hazır: '+pack.title+' · '+pack.questions.length+' soru';}catch(e){pack=null;status.textContent='Dosya yüklenemedi: '+e.message;}};
 const retainedPack=pack;
 select.onchange=()=>{pack=select.value==='selected-pack'?retainedPack:null;status.textContent=pack?'Yüklenen içerik: '+pack.title:'Hazır test seçildi.';};
 const surprise=el('input');surprise.type='checkbox';surprise.checked=true;const surpriseLabel=el('label',undefined,'arc-check');surpriseLabel.hidden=selection!=='boxes';surpriseLabel.append(surprise,el('span','Kutularda sürpriz puanlar'));
 const start=button('Oyunu başlat',async()=>{if(loading)return;const teams=names.value.split(',').map(n=>n.trim()).filter(Boolean);if(teams.length<2||teams.length>6){status.textContent='2–6 takım adı girin.';return;}loading=true;start.disabled=true;try{let chosen=pack;if(!chosen){const filename=packs[Number(select.value)];const embedded=window.arcadeBuiltins?.[filename];if(embedded)chosen=validateJson(embedded);else{const response=await fetch(filename);if(!response.ok)throw Error('Test yüklenemedi; JSON dosyasını seçerek deneyin.');chosen=validateJson(await response.json());}}if(!chosen.questions.length)throw Error('En az bir soru gerekli.');launch(chosen,teams,surprise.checked);}catch(e){status.textContent=e.message;}finally{loading=false;start.disabled=false;}},'arc-btn arc-primary');
 const help=el('details',undefined,'game-rules');help.append(el('summary','Nasıl oynanır?'),el('p',rules[selection]));setup.append(label,teamLabel,fileLabel,surpriseLabel,help,status,start);root.append(setup);
}
function launch(test,names,surprises){stopTimer();ui.enter();state={mode:selection,title:test.title,teams:names.map(name=>({name,score:0,steps:0,shield:false})),turn:0,questions:shuffle(test.questions),used:new Set(),active:null,revealed:false,locked:false,hints:0,risk:10,surprises,seconds:60,rounds:0,history:[],route:'safe',extraTurn:false};board();}
function shell(){root.replaceChildren();ui.toolbar(modes.find(m=>m[0]===state.mode)[1]+' '+modes.find(m=>m[0]===state.mode)[2],state.title+' · Tur '+(state.rounds+1),home);root.querySelectorAll('.game-control')[2].onclick=()=>{ui.pause(true);ui.overlay.querySelector('p').textContent=rules[state.mode];};
 const scores=el('div',undefined,'arc-scores');state.teams.forEach((t,i)=>{const card=el('div',undefined,'arc-team team-'+i+(state.turn===i?' current':''));card.append(el('small',state.turn===i?'SIRA BU TAKIMDA':'TAKIM'),el('strong',t.name),el('b',t.score+' puan'));const controls=el('div',undefined,'arc-score-controls');controls.append(button('−10',()=>{t.score-=10;board();},'arc-mini'),button('+10',()=>{t.score+=10;board();},'arc-mini'));card.append(controls);scores.append(card);});root.append(scores);const live=el('p','','arc-status');live.id='arcNotice';live.setAttribute('role','status');root.append(live);}
function notice(text){const n=document.getElementById('arcNotice');if(n)n.textContent=text;}
function pickQuestion(hard=false){return state.questions.map((q,i)=>({q,i})).filter(x=>!state.used.has(x.i)).sort((a,b)=>hard?window.GameUI.difficulty(b.q)-window.GameUI.difficulty(a.q):window.GameUI.difficulty(a.q)-window.GameUI.difficulty(b.q))[0]?.i??-1;}
function updateScores(){root.querySelectorAll('.arc-team').forEach((card,i)=>{card.querySelector('b').textContent=state.teams[i].score+' puan';card.querySelector('.shield-tag')?.remove();if(state.teams[i].shield)card.append(el('small','🛡 Kalkan hazır','shield-tag'));});}
function board(){state.active=null;shell();if(state.mode==='sprint')root.querySelectorAll('.arc-mini').forEach(b=>b.disabled=true);if((state.mode!=='sprint'&&state.rounds>=state.questions.length) || (state.mode==='sprint'&&state.turn>=state.teams.length)){finish();return;}
 if(state.mode==='treasure'){const map=el('div',undefined,'arc-map');state.teams.forEach((t,i)=>{const track=el('div',undefined,'arc-track');track.append(el('strong',t.name));for(let k=0;k<6;k++)track.append(el('span',k===Math.min(t.steps,5)?['🚀','⛵','🦊','🐬','🐯','🦉'][i]:k===5?'🏆':'•',k<=t.steps?'passed':''));map.append(track);});root.append(map);}
 if(state.mode==='boxes'){root.append(el('p','Bir kutu seç. Her kutunun içinde bir soru var.','arc-instruction'));const grid=el('div',undefined,'arc-boxes');state.questions.forEach((q,i)=>{const b=button(state.used.has(i)?'✓':String(i+1),()=>openQuestion(i),'arc-box');b.disabled=state.used.has(i);grid.append(b);});root.append(grid);}
 else if(state.mode==='risk'){root.append(el('h3','Sorunun zorluğuyla birlikte puanını seç.'));const levels=state.questions.filter((q,i)=>!state.used.has(i)).map(q=>window.GameUI.difficulty(q)),low=Math.min(...levels),high=Math.max(...levels);const choices=el('div',undefined,'arc-risk');[[10,'🛡','Garanti','Doğru +10 · Yanlış 0'],[30,'🔥','Risk','Doğru +30 · Yanlış −15']].forEach(([points,icon,title,desc])=>{const b=button('',()=>{state.risk=points;openQuestion(pickQuestion(points===30));},'arc-risk-card');b.disabled=points===30&&low===high;b.append(el('span',icon),el('strong',title),el('small',desc+' · '+['','Kolay','Orta','Zor'][points===30?high:low]));choices.append(b);});root.append(choices);if(low===high)root.append(el('p','Kalan sorular aynı zorlukta; risk kapalı.','arc-status'));}
 else if(state.mode==='sprint'){root.append(el('h3',state.teams[state.turn].name+' hazır mı?'),el('p','60 saniye boyunca cevaplayın. Her doğru +10 puan. Her takım aynı sorularla yarışır.'));root.append(button('60 saniyeyi başlat',()=>{state.used.clear();state.seconds=60;openQuestion(nextIndex());timer=setInterval(()=>{if(ui.paused)return;state.seconds--;const clock=document.getElementById('arcClock');if(clock)clock.textContent=state.seconds+' sn';if(state.seconds<=0){stopTimer();state.turn++;state.active=null;if(state.turn>=state.teams.length){shell();finish();}else board();}},250*4);},'arc-btn arc-primary'));}
 else if(state.mode==='treasure'){const paths=el('div',undefined,'game-route');[['safe','Güvenli yol','Doğru +1 adım · Yanlış 0'],['shortcut','Kestirme','Daha zor soru · Doğru +2 adım · Yanlış −1 adım']].forEach(([route,title,desc])=>{const card=button('',()=>{state.route=route;openQuestion(pickQuestion(route==='shortcut'));},'arc-risk-card');card.append(el('strong',title),el('small',desc));paths.append(card);});root.append(paths);}
 else root.append(el('h3','İpuçlarını takip et. Cevabı bul.'),button('Soruyu aç',()=>openQuestion(nextIndex()),'arc-btn arc-primary'));
}
function nextIndex(){return state.questions.findIndex((_,i)=>!state.used.has(i));}
function openQuestion(i){if(i<0){if(state.mode==='sprint'){stopTimer();state.turn++;state.used.clear();if(state.turn>=state.teams.length){shell();finish();}else board();}else finish();return;}state.active=i;state.revealed=false;state.locked=false;state.hints=0;questionView();}
function questionView(){shell();root.querySelectorAll('.arc-score-controls button').forEach(b=>b.disabled=true);const q=state.questions[state.active];const panel=el('div',undefined,'arc-question');panel.append(el('span',state.mode==='sprint'?state.seconds+' sn':'SORU '+(state.rounds+1),'arc-question-meta'));if(state.mode==='sprint')panel.firstChild.id='arcClock';
 if(q.context)panel.append(el('p',q.context,'arc-context'));panel.append(el('h3',q.question));
 const detective=state.mode==='detective';const answer=Array.isArray(q.correct_answer)?q.correct_answer[0]:q.correct_answer;
 if(detective){const hints=el('div',undefined,'arc-hints');const value=el('p','Kazanılacak puan: 30');hints.append(value);const hintButton=button('İpucu aç',()=>{if(state.hints>=2||state.locked)return;state.hints++;value.textContent='Kazanılacak puan: '+Math.max(10,30-state.hints*10);if(q.hints?.[state.hints-1]){hints.append(el('p',q.hints[state.hints-1]));}else if(q.type==='multiple_choice'){const wrong=[...panel.querySelectorAll('.arc-answer')].filter(b=>b.dataset.answer!==String(q.correct_answer)&&!b.disabled);if(wrong.length>1)wrong[wrong.length-1].disabled=true;hints.append(el('p','Bir yanlış seçenek elendi.'));}else if(typeof answer==='string'){hints.append(el('p',state.hints===1?'Cevap '+answer.length+' karakter.':'İlk harf: '+answer[0]));}else{hints.append(el('p','İpucu: Metindeki ifadeyle cümledeki bilgiyi karşılaştırın.'));}if(state.hints===2)hintButton.disabled=true;},'arc-btn');panel.append(hints,hintButton);}
 if(q.type==='multiple_choice'||q.type==='true_false'){const options=q.type==='true_false'?[{id:true,text:'True'},{id:false,text:'False'}]:q.options;const choices=el('div',undefined,'arc-options');options.forEach((o,j)=>{const b=button(o.text,()=>resolve(o.id===q.correct_answer),'arc-answer answer-'+j);b.dataset.answer=String(o.id);choices.append(b);});panel.append(choices);}
 else {panel.append(el('p','Takım cevabını söylesin; öğretmen cevap anahtarını kontrol etsin.'));panel.append(button('Cevabı göster',()=>{if(state.revealed)return;state.revealed=true;panel.append(el('p',formatAnswer(q.correct_answer),'arc-solution'),button('Doğru',()=>resolve(true),'arc-btn arc-primary'),button('Yanlış / Pas',()=>resolve(false),'arc-btn'));},'arc-btn'));}
 panel.append(button('Pas',()=>resolve(false),'arc-btn arc-small'));root.append(panel);}
function resolve(correct){if(!state||state.locked)return;state.locked=true;const team=state.teams[state.turn];let points=correct?(state.mode==='risk'?state.risk:state.mode==='detective'?Math.max(10,30-state.hints*10):10):(state.mode==='risk'&&state.risk===30?-15:0);let event='';
 state.extraTurn=false;
 if(correct&&state.mode==='boxes'&&state.surprises&&Math.random()<.3){const surprise=Math.floor(Math.random()*3);if(surprise===0){points+=20;event=' 🎁 +20 bonus!';}else if(surprise===1){team.shield=true;event=' 🛡 Kalkan: sonraki yanlış cevapta bir tur daha sizin.';}else{state.extraTurn=true;event=' ✨ Ekstra tur kazandınız!';}}
 if(!correct&&state.mode==='boxes'&&team.shield){team.shield=false;state.extraTurn=true;event=' 🛡 Kalkan kullanıldı; bir tur daha sizin.';}
 team.score+=points;if(state.mode==='treasure')team.steps=Math.max(0,Math.min(5,team.steps+(correct?(state.route==='shortcut'?2:1):state.route==='shortcut'?-1:0)));state.used.add(state.active);if(state.mode!=='sprint')state.rounds++;updateScores();
 state.history.push({team:team.name,question:currentQuestionText(),answer:answerText(),correct,points});
 const q=state.questions[state.active];const panel=root.querySelector('.arc-question');panel.querySelectorAll('button').forEach(b=>b.disabled=true);const solution=q.type==='multiple_choice'?(q.options.find(o=>o.id===q.correct_answer)?.text||q.correct_answer):formatAnswer(q.correct_answer);panel.append(el('p',(correct?'Doğru! ':'Bu kez olmadı. ')+(points>0?'+':'')+points+' puan.'+event,'arc-result'),el('p','Cevap: '+solution+' · '+(q.explanation||''),'arc-solution'));
 try{playSound(correct?'correct':'wrong');}catch{}
 let advanced=false;panel.append(button('Devam et',()=>{if(advanced)return;advanced=true;if(state.mode==='sprint'){openQuestion(nextIndex());return;}if(state.mode==='treasure'&&team.steps>=5){shell();finish(state.turn);return;}if(!state.extraTurn)state.turn=(state.turn+1)%state.teams.length;board();},'arc-btn arc-primary'));
}
function currentQuestionText(){return state.questions[state.active].question;}
function answerText(){const q=state.questions[state.active];return q.type==='multiple_choice'?(q.options.find(o=>o.id===q.correct_answer)?.text||q.correct_answer):formatAnswer(q.correct_answer);}
function finish(winner){stopTimer();const ordered=[...state.teams].sort((a,b)=>b.score-a.score);const winners=winner===undefined?ordered.filter(t=>t.score===ordered[0].score):[state.teams[winner]];const end=el('div',undefined,'arc-finish');end.append(el('span','🏆','arc-trophy'),el('h2',winners.length>1?'Berabere!':winners[0].name+' kazandı!'),el('p',winners.map(t=>t.name).join(' & ')+' · '+winners[0].score+' puan'),button('Yeni oyun',home,'arc-btn arc-primary'));root.append(end);ui.summary(state.history);}
window.addEventListener('curriculum:arcade',event=>{pack=event.detail;home();});
window.addEventListener('dashboard:arcade',event=>{selection=event.detail.mode;pack=event.detail.pack;home();});
home();
window.classroomEngines=window.classroomEngines||{};
window.classroomEngines.arcade={version:1,prepare(test,mode){
 if(!modes.some(m=>m[0]===mode))throw Error('Geçersiz oyun seçimi.');
 const validated=validateJson({test});
 selection=mode;pack=validated;home();
 if(!root.querySelector('.arc-setup'))throw Error('Oyun ayarları hazırlanamadı.');
}};
})();
