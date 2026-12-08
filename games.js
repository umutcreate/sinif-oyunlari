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
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const button = (text, fn, cls='arc-btn') => { const b=el('button',text,cls); b.type='button'; b.onclick=fn; return b; };
const shuffle = arr => { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
function stopTimer(){clearInterval(timer);timer=null;}
function home(){stopTimer();state=null;root.replaceChildren();
 const header=el('div',undefined,'arc-intro');header.append(el('span','CLASSROOM ARCADE','arc-eyebrow'),el('h2','Bir test, beş farklı macera.'),el('p','Takımını kur. Oyununu seç. Birlikte kazan.'));root.append(header);
 const cards=el('div',undefined,'arc-modes');
 modes.forEach(([id,icon,title,desc,color])=>{const b=button('',()=>{selection=id;home();},'arc-mode '+color+(selection===id?' chosen':'')); b.setAttribute('aria-pressed',String(selection===id)); b.append(el('span',icon,'arc-icon'),el('strong',title),el('span',desc));cards.append(b);});root.append(cards);
 const setup=el('div',undefined,'arc-setup');const label=el('label','Oyun içeriği');const select=el('select');packs.forEach((p,i)=>{const o=el('option',p.replace('tema-2-','').replace('.json','').replaceAll('-',' '));o.value=i;select.append(o);});label.append(select);
 const teamLabel=el('label','Takımlar (virgülle ayır)');const names=el('input');names.value='Mor Takım, Turkuaz Takım';teamLabel.append(names);
 const fileLabel=el('label','Kendi JSON testini yükle');const file=el('input');file.type='file';file.accept='.json,application/json';fileLabel.append(file);
 const status=el('p',pack?'Yüklenen içerik: '+pack.title:'Hazır test seçebilir veya kendi dosyanı yükleyebilirsin.','arc-status');status.setAttribute('role','status');
 file.onchange=async()=>{try{const obj=JSON.parse(await file.files[0].text());pack=validateJson(obj);status.textContent='Hazır: '+pack.title+' · '+pack.questions.length+' soru';}catch(e){pack=null;status.textContent='Dosya yüklenemedi: '+e.message;}};
 select.onchange=()=>{pack=null;status.textContent='Hazır test seçildi.';};
 const surprise=el('input');surprise.type='checkbox';surprise.checked=true;const surpriseLabel=el('label',undefined,'arc-check');surpriseLabel.append(surprise,el('span','Kutularda sürpriz puanlar'));
 const start=button('Oyunu başlat',async()=>{if(loading)return;const teams=names.value.split(',').map(n=>n.trim()).filter(Boolean);if(teams.length<2||teams.length>6){status.textContent='2–6 takım adı girin.';return;}loading=true;start.disabled=true;try{let chosen=pack;if(!chosen){const response=await fetch(packs[Number(select.value)]);if(!response.ok)throw Error('Test yüklenemedi; JSON dosyasını seçerek deneyin.');chosen=validateJson(await response.json());}launch(chosen,teams,surprise.checked);}catch(e){status.textContent=e.message;}finally{loading=false;start.disabled=false;}},'arc-btn arc-primary');
 setup.append(label,teamLabel,fileLabel,surpriseLabel,status,start);root.append(setup);
}
function launch(test,names,surprises){stopTimer();state={mode:selection,title:test.title,teams:names.map(name=>({name,score:0,steps:0})),turn:0,questions:shuffle(test.questions),used:new Set(),active:null,revealed:false,locked:false,hints:0,risk:10,surprises,seconds:60,rounds:0};board();}
function shell(){root.replaceChildren();const top=el('div',undefined,'arc-toolbar');top.append(el('span',modes.find(m=>m[0]===state.mode)[1]+' '+modes.find(m=>m[0]===state.mode)[2],'arc-title'),button('Tam ekran',async()=>{try{if(document.fullscreenElement===root)await document.exitFullscreen();else await root.requestFullscreen();}catch{notice('Tarayıcı tam ekrana izin vermedi.');}},'arc-btn arc-small'),button('Oyundan çık',()=>{if(confirm('Oyun bitsin mi?')){if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});home();}},'arc-btn arc-small'));root.append(top);
 const scores=el('div',undefined,'arc-scores');state.teams.forEach((t,i)=>{const card=el('div',undefined,'arc-team team-'+i+(state.turn===i?' current':''));card.append(el('small',state.turn===i?'SIRA BU TAKIMDA':'TAKIM'),el('strong',t.name),el('b',t.score+' puan'));const controls=el('div',undefined,'arc-score-controls');controls.append(button('−10',()=>{t.score-=10;board();},'arc-mini'),button('+10',()=>{t.score+=10;board();},'arc-mini'));card.append(controls);scores.append(card);});root.append(scores);const live=el('p','','arc-status');live.id='arcNotice';live.setAttribute('role','status');root.append(live);}
function notice(text){const n=document.getElementById('arcNotice');if(n)n.textContent=text;}
function board(){state.active=null;shell();if(state.rounds>=state.questions.length || (state.mode==='sprint'&&state.turn>=state.teams.length)){finish();return;}
 if(state.mode==='treasure'){const map=el('div',undefined,'arc-map');state.teams.forEach((t,i)=>{const track=el('div',undefined,'arc-track');track.append(el('strong',t.name));for(let k=0;k<6;k++)track.append(el('span',k===Math.min(t.steps,5)?['🚀','⛵','🦊','🐬','🐯','🦉'][i]:k===5?'🏆':'•',k<=t.steps?'passed':''));map.append(track);});root.append(map);}
 if(state.mode==='boxes'){root.append(el('p','Bir kutu seç. Her kutunun içinde bir soru var.','arc-instruction'));const grid=el('div',undefined,'arc-boxes');state.questions.forEach((q,i)=>{const b=button(state.used.has(i)?'✓':String(i+1),()=>openQuestion(i),'arc-box');b.disabled=state.used.has(i);grid.append(b);});root.append(grid);}
 else if(state.mode==='risk'){root.append(el('h3','Bu tur ne kadar risk alacaksınız?'));const choices=el('div',undefined,'arc-risk');[[10,'🛡','Garanti','Doğru +10 · Yanlış 0'],[30,'🔥','Risk','Doğru +30 · Yanlış −15']].forEach(([points,icon,title,desc])=>{const b=button('',()=>{state.risk=points;openQuestion(nextIndex());},'arc-risk-card');b.append(el('span',icon),el('strong',title),el('small',desc));choices.append(b);});root.append(choices);}
 else if(state.mode==='sprint'){root.append(el('h3',state.teams[state.turn].name+' hazır mı?'),el('p','60 saniye boyunca cevaplayın. Her doğru +10 puan. Her takım aynı sorularla yarışır.'));root.append(button('60 saniyeyi başlat',()=>{state.used.clear();state.seconds=60;openQuestion(nextIndex());timer=setInterval(()=>{state.seconds--;const clock=document.getElementById('arcClock');if(clock)clock.textContent=state.seconds+' sn';if(state.seconds<=0){stopTimer();state.turn++;state.active=null;if(state.turn>=state.teams.length){shell();finish();}else board();}},250*4);},'arc-btn arc-primary'));}
 else root.append(el('h3',state.mode==='detective'?'İpuçlarını takip et. Cevabı bul.':'Hazineye bir adım daha yaklaş.'),button('Soruyu aç',()=>openQuestion(nextIndex()),'arc-btn arc-primary'));
}
function nextIndex(){return state.questions.findIndex((_,i)=>!state.used.has(i));}
function openQuestion(i){if(i<0){if(state.mode==='sprint'){stopTimer();state.turn++;state.used.clear();if(state.turn>=state.teams.length){shell();finish();}else board();}else finish();return;}state.active=i;state.revealed=false;state.locked=false;state.hints=0;questionView();}
function questionView(){shell();root.querySelectorAll('.arc-score-controls button').forEach(b=>b.disabled=true);const q=state.questions[state.active];const panel=el('div',undefined,'arc-question');panel.append(el('span',state.mode==='sprint'?state.seconds+' sn':'SORU '+(state.rounds+1),'arc-question-meta'));if(state.mode==='sprint')panel.firstChild.id='arcClock';
 if(q.context)panel.append(el('p',q.context,'arc-context'));panel.append(el('h3',q.question));
 const detective=state.mode==='detective';const answer=Array.isArray(q.correct_answer)?q.correct_answer[0]:q.correct_answer;
 if(detective){const hints=el('div',undefined,'arc-hints');hints.append(el('p','İpucu açıldıkça kazanılacak puan azalır: '+Math.max(10,30-state.hints*10)));panel.append(hints,button('İpucu aç',()=>{if(state.hints>=2)return;state.hints++;const options=q.options;hints.append(el('p',state.hints===1?(options?'Cevap '+options.length+' seçenekten biri.':typeof answer==='string'?'Cevap '+answer.length+' karakterden oluşuyor.':'Bu soru doğru / yanlış sorusu.'):(options?'İpucu: '+(q.explanation||'Sorudaki durumu dikkatle değerlendirin.') :typeof answer==='string'?'İlk harf: '+answer[0]:(q.explanation||'Metindeki bilgiyi kontrol edin.'))));},'arc-btn'));}
 if(q.type==='multiple_choice'||q.type==='true_false'){const options=q.type==='true_false'?[{id:true,text:'True'},{id:false,text:'False'}]:q.options;const choices=el('div',undefined,'arc-options');options.forEach((o,j)=>choices.append(button(o.text,()=>resolve(o.id===q.correct_answer),'arc-answer answer-'+j)));panel.append(choices);}
 else {panel.append(el('p','Takım cevabını söylesin; öğretmen cevap anahtarını kontrol etsin.'));panel.append(button('Cevabı göster',()=>{if(state.revealed)return;state.revealed=true;panel.append(el('p',formatAnswer(q.correct_answer),'arc-solution'),button('Doğru',()=>resolve(true),'arc-btn arc-primary'),button('Yanlış / Pas',()=>resolve(false),'arc-btn'));},'arc-btn'));}
 panel.append(button('Pas',()=>resolve(false),'arc-btn arc-small'));root.append(panel);}
function resolve(correct){if(!state||state.locked)return;state.locked=true;const team=state.teams[state.turn];let points=correct?(state.mode==='risk'?state.risk:state.mode==='detective'?Math.max(10,30-state.hints*10):10):(state.mode==='risk'&&state.risk===30?-15:0);let event='';
 if(correct&&state.mode==='boxes'&&state.surprises&&Math.random()<.3){points+=20;event=' 🎁 Sürpriz: +20 bonus!';}
 team.score+=points;if(correct&&state.mode==='treasure')team.steps++;state.used.add(state.active);if(state.mode!=='sprint')state.rounds++;
 const q=state.questions[state.active];const panel=root.querySelector('.arc-question');panel.querySelectorAll('button').forEach(b=>b.disabled=true);const solution=q.type==='multiple_choice'?(q.options.find(o=>o.id===q.correct_answer)?.text||q.correct_answer):formatAnswer(q.correct_answer);panel.append(el('p',(correct?'Doğru! ':'Bu kez olmadı. ')+(points>0?'+':'')+points+' puan.'+event,'arc-result'),el('p','Cevap: '+solution+' · '+(q.explanation||''),'arc-solution'));
 try{playSound(correct?'correct':'wrong');}catch{}
 panel.append(button('Devam et',()=>{if(state.mode==='sprint'){openQuestion(nextIndex());return;}if(state.mode==='treasure'&&team.steps>=5){shell();finish();return;}state.turn=(state.turn+1)%state.teams.length;board();},'arc-btn arc-primary'));
}
function finish(){stopTimer();const ordered=[...state.teams].sort((a,b)=>b.score-a.score);const winners=ordered.filter(t=>t.score===ordered[0].score);const end=el('div',undefined,'arc-finish');end.append(el('span','🏆','arc-trophy'),el('h2',winners.length>1?'Berabere!':winners[0].name+' kazandı!'),el('p',winners.map(t=>t.name).join(' & ')+' · '+ordered[0].score+' puan'),button('Yeni oyun',home,'arc-btn arc-primary'));root.append(end);}
home();
})();
