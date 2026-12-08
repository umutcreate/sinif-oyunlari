/* Shared classroom controls. No server writes; focus affects presentation only. */
(() => {
const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,fn)=>{const b=make('button',text,'game-control');b.type='button';b.onclick=fn;return b;};
window.GameUI={
 difficulty(q){const n=Number(q.difficulty);return [1,2,3].includes(n)?n:({vocabulary:1,grammar:2,reading:3}[q.category])||2;},
 create(root,rules){
  const ui={paused:false,active:false,overlay:null};
  ui.enter=()=>{window.dispatchEvent(new CustomEvent('classroom:stop',{detail:root.id}));ui.active=true;document.body.dataset.gameFocus=root.id;root.scrollIntoView({block:'start'});};
  ui.leave=()=>{ui.active=false;ui.paused=false;ui.overlay?.remove();ui.overlay=null;if(document.body.dataset.gameFocus===root.id)delete document.body.dataset.gameFocus;};
  ui.pause=(value=!ui.paused)=>{if(!ui.active)return;ui.paused=value;ui.overlay?.remove();ui.overlay=null;if(value){const veil=make('div',undefined,'game-overlay');const card=make('div',undefined,'game-overlay-card');card.append(make('span','Ⅱ','game-pause-icon'),make('h2','Oyun duraklatıldı'),make('p','Takımınızla konuşmak için zamanınız var.'),button('Devam et',()=>ui.pause(false)));veil.append(card);root.append(veil);ui.overlay=veil;}};
  ui.toolbar=(title,meta,onExit)=>{const bar=make('div',undefined,'game-toolbar');const label=make('div');label.append(make('strong',title),make('small',meta));bar.append(label,button('Duraklat',()=>ui.pause()),button(window.gameSoundMuted?'Ses: kapalı':'Ses: açık',()=>{window.gameSoundMuted=!window.gameSoundMuted;sound.textContent=window.gameSoundMuted?'Ses: kapalı':'Ses: açık';}),button('Kurallar',()=>{ui.pause(true);const p=ui.overlay.querySelector('p');p.textContent=rules;}),button('Tam ekran',async()=>{try{if(document.fullscreenElement===root)await document.exitFullscreen();else await root.requestFullscreen();}catch{const alert=make('p','Tam ekran açılamadı. Tarayıcı izinlerini kontrol edin.','game-alert');alert.setAttribute('role','alert');root.append(alert);}}),button('Oyundan çık',()=>{if(confirm('Oyunu bitirip ayarlara dönmek istiyor musunuz?')){if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});ui.leave();onExit();}}));const sound=bar.querySelectorAll('button')[1];root.append(bar);};
  ui.summary=(history)=>{const details=make('details',undefined,'game-review');details.append(make('summary','Tur özeti · '+history.filter(r=>r.correct).length+' / '+history.length+' doğru'));history.forEach(r=>{const item=make('article');item.append(make('strong',(r.correct?'✓ ':'✗ ')+r.team),make('p',r.question),make('small','Cevap: '+r.answer+' · '+(r.points>0?'+':'')+r.points+' puan'));details.append(item);});root.append(details);};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&ui.active)ui.pause(true);});
  window.addEventListener('classroom:stop',event=>{if(event.detail!==root.id&&ui.active){ui.leave();ui.onStop?.();}});
  return ui;
 }
};
})();
