(function () {
  const $ = id => document.getElementById(id);
  const state = { task: null, vals: {}, scene: null };
  const CAPS = {};

  function katexIn(el) {
    if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
  }
  function tex(s, display) { try { return katex.renderToString(s, { displayMode: !!display, throwOnError: false }); } catch (e) { return s; } }

  // sidebar + cards
  function buildNav() {
    const list = $('list'); list.innerHTML = '';
    for (const [k, name] of Object.entries(TOPICS)) {
      const h = document.createElement('h4'); h.textContent = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][Object.keys(TOPICS).indexOf(k)] + '. ' + name; list.appendChild(h);
      TASKS.filter(t => t.topic === k).forEach(t => {
        const a = document.createElement('a'); a.href = '#d' + t.n; a.dataset.n = t.n;
        a.innerHTML = `Detyra ${t.n} <span>· ${t.title}</span>`; list.appendChild(a);
      });
    }
    const cards = $('cards'); cards.innerHTML = '';
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    Object.entries(TOPICS).forEach(([k, name], ti) => {
      const h = document.createElement('h3'); h.textContent = roman[ti] + '. ' + name; cards.appendChild(h);
      TASKS.filter(t => t.topic === k).forEach(t => {
      const a = document.createElement('a'); a.href = '#d' + t.n;
      const img = [7, 54].includes(t.n) ? '' : `<img loading="lazy" src="figs/d${t.n}.jpg" alt="">`;
      a.innerHTML = `${img}<b>Detyra ${t.n}</b><small>${t.title}</small>`; cards.appendChild(a);
      });
    });
    $('search').addEventListener('input', e => {
      const q = e.target.value.toLowerCase();
      list.querySelectorAll('a').forEach(a => { a.style.display = a.textContent.toLowerCase().includes(q) ? '' : 'none'; });
    });
  }

  function fmtVal(p, v) { const dec = (String(p.step).split('.')[1] || '').length; return Number(v).toFixed(dec); }

  function update() {
    const t = state.task; if (!t) return;
    const r = t.calc(state.vals);
    state.scene = r.scene;
    $('steps').innerHTML = r.steps.map(s => `<li>${tex(s, true)}</li>`).join('');
    $('res').innerHTML = r.res.map(([l, v]) => `<div>${l ? tex(l) + ' = ' : ''}${v}</div>`).join('');
  }

  function showTask(n) {
    const t = TASKS.find(x => x.n === n); if (!t) return showHome();
    state.task = t; state.vals = {}; t.params.forEach(p => state.vals[p.key] = p.v);
    $('home').hidden = true; $('task').hidden = false;
    $('badge').textContent = 'Detyra ' + n; $('title').textContent = t.title; $('topic').textContent = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][Object.keys(TOPICS).indexOf(t.topic)] + '. ' + TOPICS[t.topic];
    $('stmt').innerHTML = t.stmt; katexIn($('stmt'));
    const sl = $('sliders'); sl.innerHTML = '';
    t.params.forEach(p => {
      const d = document.createElement('div'); d.className = 'slider';
      d.innerHTML = `<label><span>${p.label}</span><b><span id="v_${p.key}">${fmtVal(p, p.v)}</span> ${p.unit}</b></label><input type="range" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.v}" aria-label="${p.label}">`;
      const inp = d.querySelector('input');
      inp.addEventListener('input', () => { state.vals[p.key] = parseFloat(inp.value); d.querySelector('#v_' + p.key).textContent = fmtVal(p, inp.value); update(); });
      sl.appendChild(d);
    });
    const hasFig = ![7, 54].includes(n);
    $('figWrap').hidden = !hasFig;
    if (hasFig) { $('fig').src = 'figs/d' + n + '.jpg'; $('figCap').textContent = 'Fig. ' + n + '. ' + t.title; }
    $('prev').href = '#d' + (n > 1 ? n - 1 : 60); $('next').href = '#d' + (n < 60 ? n + 1 : 1);
    $('pg').textContent = n + ' / 60';
    document.querySelectorAll('#list a').forEach(a => a.classList.toggle('on', +a.dataset.n === n));
    document.title = `Detyra ${n} – ${t.title} · Hidraulikë`;
    update();
    if (window.sketch && window.sketch.reset) { window.sketch.reset(); const r = state.scene && state.scene.img ? 1.05 : state.scene && state.scene.type === 'vventuri' ? 0.95 : 0.62; setTimeout(() => window.sketch.setAspect(r), 0); }
    $('side').classList.remove('open');
    window.scrollTo({ top: 0 });
  }
  function showHome() { state.task = null; state.scene = null; $('home').hidden = false; $('task').hidden = true; $('pg').textContent = ''; document.querySelectorAll('#list a').forEach(a => a.classList.remove('on')); }

  function route() { const m = location.hash.match(/^#d(\d+)$/); if (m) showTask(+m[1]); else showHome(); }

  $('reset').addEventListener('click', () => { if (state.task) showTask(state.task.n); });
  $('menuBtn').addEventListener('click', () => $('side').classList.toggle('open'));
  window.addEventListener('hashchange', route);

  buildNav();
  window.sketch = new p5(makeSketch(() => state.scene), $('canvas'));
  route();
  // expose for tests
  window.__state = state;
})();
