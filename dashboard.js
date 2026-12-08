/* One content selection, six games, one setup screen. */
(() => {
  const root = document.getElementById('dashboardRoot');
  if (!root) return;
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const button = (text, action, cls = 'dash-button') => {
    const node = make('button', text, cls);
    node.type = 'button'; node.onclick = action; return node;
  };
  const modes = [
    ['boxes', '🎁', 'Gizemli Kutular', 'Kutuyu aç, soruyu çöz, sürprizi keşfet.', 'Sürpriz & strateji'],
    ['treasure', '🧭', 'Hazine Avı', 'Doğru cevaplarla bitişe ilk ulaşan siz olun.', 'Takım yarışı'],
    ['detective', '🔎', 'Kelime Dedektifi', 'Az ipucu kullan, daha çok puan kazan.', 'İpucu & keşif'],
    ['sprint', '⚡', 'Süreye Karşı', '60 saniyede kaç doğru cevap verebilirsiniz?', 'Hızlı tur'],
    ['risk', '🎲', 'Risk mi, Garanti mi?', 'Sorunun zorluğunu ve kazanacağın puanı seç.', 'Risk & karar'],
    ['drop', '🏀', 'Drop & Score', 'Soruyu çöz, topu bırak, bonus puan topla.', 'Bilgi & şans']
  ];
  const builtins = Object.entries(window.arcadeBuiltins || {}).map(([id, value]) => ({ id, test: value.test || value }));
  (window.dropPacks || []).forEach((test, i) => builtins.push({ id: 'a2-' + i, test }));
  let step = 1, source = 'book', chosen = 'boxes', ready = builtins[0]?.test || null, pack = null;
  function go(next) {
    step = next; render();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    root.querySelector('h2')?.focus({ preventScroll: true });
  }
  function render() {
    document.body.dataset.dashboardStep = String(step);
    document.body.dataset.dashboardSource = source;
    document.body.dataset.dashboardGame = chosen;
    root.replaceChildren();
    const progress = make('nav', undefined, 'dash-steps');
    progress.setAttribute('aria-label', 'Oyun hazırlama adımları');
    ['İçerik seç', 'Oyun seç', 'Takımları hazırla'].forEach((label, index) => {
      const b = button('', () => go(index + 1), 'dash-step' + (step === index + 1 ? ' current' : '') + (step > index + 1 ? ' complete' : ''));
      b.disabled = index + 1 > step;
      if (index + 1 === step) b.setAttribute('aria-current', 'step');
      b.append(make('span', step > index + 1 ? '✓' : String(index + 1)), make('strong', label));
      progress.append(b);
    });
    root.append(progress);
    if (step === 1) {
      const header = make('div', undefined, 'dash-heading');
      const title = make('h2', 'Dersi oyuna dönüştür.'); title.tabIndex = -1;
      header.append(make('span', 'SINIF OYUNLARI', 'dash-eyebrow'), title, make('p', 'İçeriğini seç. Gerisini adım adım birlikte hazırlayalım.'));
      const tabs = make('div', undefined, 'dash-sources');
      [['book', 'Ders kitabından'], ['ready', 'Hazır test / JSON'], ['class', 'Sınıfa atanmış test']].forEach(([id, label]) => {
        const b = button(label, () => { source = id; render(); }, source === id ? 'dash-source selected' : 'dash-source');
        b.setAttribute('aria-pressed', String(source === id)); tabs.append(b);
      });
      root.append(header, tabs);
      if (source === 'ready') readyForm();
      if (source !== 'class') {
        // Place the action after the book selector, without moving its DOM/state.
        const actions = document.getElementById('dashboardContinue');
        actions.replaceChildren(button('Devam et · Oyun seç →', () => {
          const selected = source === 'book' ? window.Curriculum.getPack() : ready;
          if (!selected?.questions?.length) {
            actions.querySelector('p').textContent = 'Bu seçimde soru yok. Sayfa aralığını genişletin veya başka bir içerik seçin.';
            return;
          }
          pack = selected; go(2);
        }, 'dash-button dash-primary'), make('p', '', 'dash-error'));
        actions.querySelector('p').setAttribute('role', 'status');
      }
    } else {
      const header = make('div', undefined, 'dash-heading');
      const title = make('h2', step === 2 ? 'Nasıl oynayalım?' : 'Son bir adım. Hazır mısınız?'); title.tabIndex = -1;
      header.append(make('span', 'ADIM ' + step + ' / 3', 'dash-eyebrow'), title,
        make('p', step === 2 ? 'Aynı sorular, altı farklı oyun. Sınıfınıza uygun olanı seçin.' : 'Takımları düzenleyin ve oyunu başlatın.'));
      const summary = make('div', undefined, 'dash-recap');
      summary.append(make('span', pack.title), make('strong', pack.questions.length + ' soru'), button('İçeriği değiştir', () => go(1), 'dash-text'));
      root.append(header, summary);
      if (step === 2) {
        const grid = make('div', undefined, 'dash-games');
        const dropCompatible = pack.questions.every(q => q.type === 'multiple_choice' && Array.isArray(q.options));
        if (chosen === 'drop' && !dropCompatible) chosen = 'boxes';
        modes.forEach(([id, icon, title, description, tag]) => {
          const card = button('', () => { chosen = id; render(); }, 'dash-game' + (chosen === id ? ' selected' : ''));
          card.setAttribute('aria-pressed', String(chosen === id));
          if (id === 'drop' && !dropCompatible) {
            card.disabled = true;
            description = 'Bu oyun çoktan seçmeli sorular kullanır. Bu test için diğer oyunlardan birini seçin.';
          }
          card.append(make('span', icon, 'dash-game-icon ' + id), make('small', tag), make('strong', title), make('p', description), make('span', chosen === id ? '✓ Seçildi' : 'Seç', 'dash-game-choice'));
          grid.append(card);
        });
        const actions = make('div', undefined, 'dash-actions');
        actions.append(button('← Geri', () => go(1)), button('Devam et · Takımları hazırla →', () => {
          const engine = window.classroomEngines?.[chosen === 'drop' ? 'drop' : 'arcade'];
          const error = root.querySelector('.dash-launch-error');
          error.textContent = '';
          try {
            if (engine?.version !== 1 || typeof engine.prepare !== 'function') {
              throw Error('Oyun dosyaları eksik veya farklı sürümde. Sayfayı Ctrl + F5 ile yenileyin. Devam ederse güncel yayın paketinin tamamını yükleyin. SQL işlemi gerekmez.');
            }
            engine.prepare(pack, chosen);
            go(3);
          } catch (failure) {
            error.textContent = 'Oyun açılamadı: ' + failure.message;
            error.scrollIntoView({block: 'nearest'});
          }
        }, 'dash-button dash-primary'));
        const error = make('p', '', 'dash-error dash-launch-error');
        error.setAttribute('role', 'alert');
        root.append(grid, actions, error);
      } else root.append(button('← Başka bir oyun seç', () => go(2), 'dash-text'), make('h3', modes.find(m => m[0] === chosen)[2], 'dash-chosen-title'));
    }
  }
  function readyForm() {
    const card = make('div', undefined, 'dash-ready');
    const label = make('label', 'Hazır içerik'); const select = make('select');
    builtins.forEach(({ id, test }) => { const option = make('option', test.title); option.value = id; select.append(option); });
    const selected = builtins.find(item => item.test === ready);
    if (ready && !selected) { const option = make('option', ready.title); option.value = 'uploaded'; select.append(option); }
    select.value = selected?.id || 'uploaded';
    const status = make('p', ready ? ready.questions.length + ' soru hazır' : 'Bir içerik seçin.', 'dash-ready-status'); status.setAttribute('role', 'status');
    select.onchange = () => { ready = builtins.find(item => item.id === select.value)?.test || ready; status.textContent = ready.questions.length + ' soru hazır'; };
    label.append(select);
    const details = make('details'); details.append(make('summary', 'Kendi JSON dosyamı kullanacağım'));
    const fileLabel = make('label', 'JSON test dosyası'); const file = make('input'); file.type = 'file'; file.accept = '.json,application/json';
    file.onchange = async () => {
      if (!file.files?.[0]) return;
      try { const test = validateJson(JSON.parse(await file.files[0].text())); ready = test; render(); }
      catch (error) { status.textContent = 'Dosya yüklenemedi: ' + error.message; }
    };
    fileLabel.append(file); details.append(fileLabel); card.append(label, status, details); root.append(card);
  }
  const actions = make('div', undefined, 'dash-continue'); actions.id = 'dashboardContinue';
  document.getElementById('curriculumRoot').after(actions);
  render();
})();
