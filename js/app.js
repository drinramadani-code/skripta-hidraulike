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
        a.innerHTML = `Detyra ${t.n} <i class="st">${stars(t.n)}</i> <span>· ${t.title}</span>`; list.appendChild(a);
      });
      const u = document.createElement('a'); u.href = '#ushtrime-' + k; u.className = 'ush-link'; u.innerHTML = 'Ushtrime <span>· me përgjigje</span>'; list.appendChild(u);
    }
    const tv = document.createElement('a'); tv.href = '#provo'; tv.className = 'ush-link'; tv.innerHTML = 'Testo veten <span>· detyrë e rastësishme</span>'; list.insertBefore(tv, list.firstChild);
    const h8 = document.createElement('h4'); h8.textContent = 'VIII. Jeta e përditshme'; list.appendChild(h8);
    const j = document.createElement('a'); j.href = '#jeta'; j.innerHTML = 'Hidraulika <span>· në jetën e përditshme</span>'; list.appendChild(j);
    const cards = $('cards'); cards.innerHTML = '';
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    Object.entries(TOPICS).forEach(([k, name], ti) => {
      const h = document.createElement('h3'); h.textContent = roman[ti] + '. ' + name; cards.appendChild(h);
      TASKS.filter(t => t.topic === k).forEach(t => {
      const a = document.createElement('a'); a.href = '#d' + t.n;
      const img = [7, 54].includes(t.n) ? '' : `<img loading="lazy" src="figs/d${t.n}.jpg" alt="">`;
      a.innerHTML = `${img}<b>Detyra ${t.n} <i class="st">${stars(t.n)}</i></b><small>${t.title}</small>`; cards.appendChild(a);
      });
    });
    $('search').addEventListener('input', e => {
      const q = e.target.value.toLowerCase();
      list.querySelectorAll('a').forEach(a => { a.style.display = a.textContent.toLowerCase().includes(q) ? '' : 'none'; });
    });
  }

  function stars(n) { const k = (EXTRA.DIFF[n] || 1); return '★'.repeat(k) + '☆'.repeat(3 - k); }
  function num(s) { const m = String(s).replace(/\\,/g, '').replace(/\s/g, '').match(/-?\d+(\.\d+)?(e-?\d+)?/i); return m ? parseFloat(m[0]) : NaN; }
  function unitOf(s) { return String(s).replace(/\\,/g, '').replace(/^\s*-?[\d.]+(e-?\d+)?\s*/i, ''); }
  function close(a, b) { return isFinite(a) && isFinite(b) && Math.abs(a - b) <= Math.max(0.02 * Math.abs(b), 1e-9); }
  function pages(show) { ['home', 'task', 'ush', 'jeta'].forEach(id => { $(id).hidden = id !== show; }); }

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
    pages('task'); quizOff();
    $('badge').innerHTML = 'Detyra ' + n + ' <i class="st">' + stars(n) + '</i>'; $('title').textContent = t.title; $('topic').textContent = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][Object.keys(TOPICS).indexOf(t.topic)] + '. ' + TOPICS[t.topic];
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
    if (quiz.pending) { quiz.pending = false; quizOn(); }
    if (window.sketch && window.sketch.reset) { window.sketch.reset(); const r = state.scene && state.scene.img ? 1.05 : state.scene && state.scene.type === 'vventuri' ? 0.95 : 0.62; setTimeout(() => window.sketch.setAspect(r), 0); }
    $('side').classList.remove('open');
    window.scrollTo({ top: 0 });
  }
  function showHome() { state.task = null; state.scene = null; pages('home'); $('pg').textContent = ''; document.querySelectorAll('#list a').forEach(a => a.classList.remove('on')); }

  /* ---------- Provo vetë: random data, answer inputs, check ---------- */
  const quiz = { on: false, res: null, pending: false };
  function randomTask() { let n; do { n = 1 + Math.floor(Math.random() * TASKS.length); } while (state.task && n === state.task.n && TASKS.length > 1); return n; }
  function goRandom() { quiz.pending = true; const n = randomTask(); if (location.hash === '#d' + n) { showTask(n); } else location.hash = '#d' + n; }
  function snap(p, x) { const k = Math.round((x - p.min) / p.step); return Math.min(p.max, Math.max(p.min, +(p.min + k * p.step).toFixed(6))); }
  function randomVals(t) {
    for (let tries = 0; tries < 40; tries++) {
      const v = {};
      t.params.forEach(p => { const lo = Math.max(p.min, p.v * 0.5), hi = Math.min(p.max, p.v * 1.5); v[p.key] = snap(p, lo + Math.random() * (hi - lo)); });
      try { const r = t.calc(v); if (r.res.every(([, s]) => isFinite(num(s)))) return v; } catch (e) { }
    }
    const v = {}; t.params.forEach(p => v[p.key] = p.v); return v;
  }
  function setSliders() {
    state.task.params.forEach(p => { const box = $('sliders'); const inp = [...box.querySelectorAll('input')][state.task.params.indexOf(p)]; inp.value = state.vals[p.key]; $('v_' + p.key).textContent = fmtVal(p, state.vals[p.key]); });
  }
  function quizNew() {
    const t = state.task; state.vals = randomVals(t); setSliders(); update();
    quiz.res = t.calc(state.vals).res;
    $('quizIn').innerHTML = quiz.res.map(([l, s], i) => `<label class="qrow"><span>${l ? tex(l) : 'Rezultati'} =</span><input type="text" inputmode="decimal" id="qa${i}" autocomplete="off"> <span>${unitOf(s)}</span> <b id="qm${i}"></b></label>`).join('');
    $('quizMsg').textContent = '';
  }
  function quizOn() { quiz.on = true; $('quiz').hidden = false; $('solCard').hidden = true; document.querySelector('.canvas-card').hidden = true; $('sliders').classList.add('locked'); $('quizBtn').textContent = 'Mbyll provën'; quizNew(); }
  function quizOff() { quiz.on = false; $('quiz').hidden = true; $('solCard').hidden = false; const c = document.querySelector('.canvas-card'); if (c) c.hidden = false; $('sliders').classList.remove('locked'); $('quizBtn').textContent = 'Provo vetë'; }
  $('quizBtn').addEventListener('click', () => quiz.on ? quizOff() : quizOn());
  $('quizNew').addEventListener('click', quizNew);
  $('quizRand').addEventListener('click', goRandom);
  $('ushRand').addEventListener('click', () => {
    const all = [...document.querySelectorAll('#ushList .ush')]; all.forEach(x => x.classList.remove('pick'));
    const d = all[Math.floor(Math.random() * all.length)]; d.classList.add('pick'); d.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('quizShow').addEventListener('click', () => { $('solCard').hidden = false; $('solCard').scrollIntoView({ behavior: 'smooth' }); });
  $('quizCheck').addEventListener('click', () => {
    let ok = 0;
    quiz.res.forEach(([, s], i) => { const g = num($('qa' + i).value.replace(',', '.')), good = close(g, num(s)); if (good) ok++; $('qm' + i).textContent = good ? '✓' : '✗'; $('qm' + i).className = good ? 'ok' : 'no'; });
    $('quizMsg').textContent = ok === quiz.res.length ? 'Saktë! Provo me vlera të reja.' : ok + ' nga ' + quiz.res.length + ' të sakta. Kontrollo njësitë dhe llogaritjen.';
  });

  /* ---------- Ushtrime ---------- */
  function showUsh(key) {
    state.task = null; state.scene = null; pages('ush');
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'], keys = Object.keys(TOPICS);
    let html = '';
    keys.forEach((k, i) => {
      html += `<h3 id="uh-${k}" class="ush-h">${roman[i]}. ${TOPICS[k]}</h3>`;
      EXTRA.USH.filter(u => u.key === k).forEach(u => {
        html += `<div class="ush" data-id="${u.id}"><p><b>${u.id}</b> ${u.stmt}</p><img class="ush-fig" loading="lazy" src="figs/u/${u.id.replace(/\./g, '_')}.jpg" alt="Figura për ${u.id}">` + u.ans.map((a, j) => `<label class="qrow"><span>${tex(a[0])} =</span><input type="text" inputmode="decimal" autocomplete="off"> <span>${a[2]}</span> <b></b></label>`).join('') +
          `<div class="btns"><button class="btn uc">Kontrollo</button> <button class="btn us">Shfaq përgjigjen</button></div><p class="ans" hidden>${u.ans.map(a => tex(a[0] + ' \\approx ' + Number(a[1]).toFixed(a[3]) + (a[2] ? '\\ ' + a[2] : ''))).join(', &nbsp; ')}</p></div>`;
      });
    });
    $('ushList').innerHTML = html; katexIn($('ushList'));
    $('ushList').querySelectorAll('.ush').forEach(div => {
      const u = EXTRA.USH.find(x => x.id === div.dataset.id);
      div.querySelector('.uc').addEventListener('click', () => div.querySelectorAll('.qrow').forEach((row, j) => { const g = num(row.querySelector('input').value.replace(',', '.')), good = close(g, u.ans[j][1]); const b = row.querySelector('b'); b.textContent = good ? '✓' : '✗'; b.className = good ? 'ok' : 'no'; }));
      div.querySelector('.us').addEventListener('click', () => { div.querySelector('.ans').hidden = false; });
    });
    $('pg').textContent = 'Ushtrime';
    document.querySelectorAll('#list a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#ushtrime-' + key));
    document.title = 'Ushtrime · Hidraulikë'; $('side').classList.remove('open');
    const tgt = key && document.getElementById('uh-' + key); if (tgt) tgt.scrollIntoView(); else window.scrollTo({ top: 0 });
  }

  /* ---------- VIII. Jeta e përditshme ---------- */
  function showJeta() {
    state.task = null; state.scene = null; pages('jeta');
    const J = EXTRA.JETA;
    let html = `<p class="stmt">${J.intro}</p>`;
    J.sec.forEach(s => { html += `<h3 class="ush-h">${s.t}</h3>` + s.p.map(x => `<p class="stmt">${x}</p>`).join('') + `<p class="cap">Lidhja me detyrat: ${s.tasks.replace(/(\d+)/g, '<a href="#d$1">$1</a>')}.</p>`; });
    html += '<h3 class="ush-h">Ku e takon hidraulikën secili drejtim</h3>' + J.dep.map(([n, t]) => `<p class="stmt"><b>${n}:</b> ${t}</p>`).join('');
    $('jetaBody').innerHTML = html; katexIn($('jetaBody'));
    $('pg').textContent = 'VIII'; document.title = 'Hidraulika në jetën e përditshme'; $('side').classList.remove('open');
    document.querySelectorAll('#list a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#jeta'));
    window.scrollTo({ top: 0 });
  }

  function route() {
    const h = location.hash, m = h.match(/^#d(\d+)$/), u = h.match(/^#ushtrime(?:-([a-z]+))?$/);
    if (h === '#provo') { goRandom(); return; }
    if (m) showTask(+m[1]); else if (u) showUsh(u[1]); else if (h === '#jeta') showJeta(); else showHome();
  }

  $('reset').addEventListener('click', () => { if (state.task) showTask(state.task.n); });
  $('menuBtn').addEventListener('click', () => $('side').classList.toggle('open'));
  window.addEventListener('hashchange', route);

  buildNav();
  window.sketch = new p5(makeSketch(() => state.scene), $('canvas'));
  route();
  // expose for tests
  window.__state = state;
})();
