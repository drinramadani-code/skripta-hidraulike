/* Skenat e animuara me p5.js (instance mode). */
const COL = {
  water: '#86C5EC', waterD: '#2E7FB8', hg: '#ABABAB', oil: '#F1C962', gly: '#BFE3A6', sea: '#5FA8D8',
  air: '#EEF4FA', mazut: '#C98A55', alc: '#D9C2EA', naft: '#D8B57A', benz: '#F2DE8C', wall: '#2B2B2B', red: '#9B1C1C', grey: '#8A8A8A', bg: '#FFFFFF', soft: '#F4F4F2'
};
const DENS = { water: 1000, oil: 850, gly: 1260, sea: 1025, hg: 13600, alc: 790, naft: 850, benz: 740 };

function plain(s) {
  return s.replace(/\\rho_\{?([A-Za-z]+)\}?/g, 'ρ$1').replace(/\\rho/g, 'ρ').replace(/\\gamma_\{?([A-Za-z0-9]+)\}?/g, 'γ$1')
    .replace(/\\sin\\alpha/g, 'sinα').replace(/\\alpha/g, 'α').replace(/\\pm/g, '±').replace(/\\cdot/g, '·')
    .replace(/\\,/g, ' ').replace(/\\ /g, ' ').replace(/_\{([^}]*)\}/g, '$1').replace(/_([A-Za-z0-9])/g, '$1')
    .replace(/\\text\{([^}]*)\}/g, '$1').replace(/[{}]/g, '');
}

function makeSketch(getScene) {
  return function (p) {
    let W = 600, H = 380, t = 0, parts = [], ease = {}, lastType = null, aspect = 0.62;
    const E = (k, target, sp = 0.08) => { if (ease[k] === undefined || isNaN(ease[k])) ease[k] = target; ease[k] += (target - ease[k]) * sp; return ease[k]; };

    const hostW = () => { const c = p._userNode.parentElement; const w = c ? c.clientWidth - 28 : 0; return w > 50 ? w : 600; };
    p.setup = function () {
      W = hostW(); H = Math.max(300, Math.min(520, W * 0.62));
      p.createCanvas(W, H); p.textFont('Cambria, Georgia, serif'); p.frameRate(40);
    };
    p.windowResized = function () {
      W = hostW(); H = Math.max(W < 500 ? 340 : 300, Math.min(aspect > 0.8 ? 760 : 520, W * aspect)); p.resizeCanvas(W, H);
    };
    p.reset = function () { parts = []; ease = {}; };
    p.setAspect = function (r) { aspect = r; p.windowResized(); };

    /* ---------- helpers ---------- */
    const txt = (s, x, y, sz = 13, al = p.CENTER, c = '#222', st = p.NORMAL) => { p.noStroke(); p.fill(c); p.textSize(sz * (W < 500 ? 0.95 : 1.1)); p.textStyle(st); p.textAlign(al, p.CENTER); p.text(s, x, y); };
    const arrow = (x1, y1, x2, y2, c = COL.wall, w = 2, hs = 9) => {
      p.stroke(c); p.strokeWeight(w); p.line(x1, y1, x2, y2);
      const a = Math.atan2(y2 - y1, x2 - x1); p.noStroke(); p.fill(c);
      p.triangle(x2, y2, x2 - hs * Math.cos(a - 0.4), y2 - hs * Math.sin(a - 0.4), x2 - hs * Math.cos(a + 0.4), y2 - hs * Math.sin(a + 0.4));
    };
    const dim = (x, y1, y2, lab, side = 1) => {
      p.stroke('#555'); p.strokeWeight(1); p.line(x, y1, x, y2);
      p.noStroke(); p.fill('#555'); p.triangle(x, y1, x - 4, y1 + 8, x + 4, y1 + 8); p.triangle(x, y2, x - 4, y2 - 8, x + 4, y2 - 8);
      txt(lab, x + side * 8, (y1 + y2) / 2, 12, side > 0 ? p.LEFT : p.RIGHT, '#333');
    };
    const dash = (x1, y1, x2, y2) => { p.stroke('#888'); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]); p.line(x1, y1, x2, y2); p.drawingContext.setLineDash([]); };
    const tankOutline = (x, y, w, h, closed) => { p.noFill(); p.stroke(COL.wall); p.strokeWeight(3); p.line(x, y, x, y + h); p.line(x, y + h, x + w, y + h); p.line(x + w, y + h, x + w, y); if (closed) p.line(x, y, x + w, y); };
    const ground = (x1, x2, y) => { p.stroke(COL.wall); p.strokeWeight(2); p.line(x1, y, x2, y); p.strokeWeight(1); for (let x = x1; x < x2; x += 10) p.line(x, y, x - 7, y + 7); };
    const gauge = (cx, cy, r, frac, lab) => {
      p.stroke(COL.wall); p.strokeWeight(2); p.fill(255); p.circle(cx, cy, 2 * r);
      for (let k = 0; k <= 10; k++) { const a = p.PI * 0.75 + k * p.PI * 0.15; p.strokeWeight(1); p.line(cx + 0.78 * r * Math.cos(a), cy + 0.78 * r * Math.sin(a), cx + 0.92 * r * Math.cos(a), cy + 0.92 * r * Math.sin(a)); }
      const a = p.PI * 0.75 + Math.max(0, Math.min(1, frac)) * p.PI * 1.5; p.stroke(COL.red); p.strokeWeight(2.5); p.line(cx, cy, cx + 0.7 * r * Math.cos(a), cy + 0.7 * r * Math.sin(a));
      p.noStroke(); p.fill(COL.wall); p.circle(cx, cy, 5); if (lab) txt(lab, cx, cy + r + 12, 12);
    };
    const kpa = v => (v / 1000).toFixed(1) + ' kPa';
    const pipeH = (x1, x2, yc, d, fill = COL.water) => { p.noStroke(); p.fill(fill); p.rect(x1, yc - d / 2, x2 - x1, d); p.stroke(COL.wall); p.strokeWeight(2.5); p.line(x1, yc - d / 2, x2, yc - d / 2); p.line(x1, yc + d / 2, x2, yc + d / 2); };
    const vrefOf = v => { if (ease.__vref === undefined) ease.__vref = Math.max(v, 1e-6); return ease.__vref; };
    const flowDots = (key, x1, x2, yc, d, v, vref, n = 14, col = COL.waterD) => {
      if (!parts[key]) parts[key] = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random() - 0.5 }));
      const sp = 0.002 + 0.009 * Math.min(3, v / Math.max(vref, 1e-6));
      p.noStroke(); p.fill(col);
      for (const q of parts[key]) { q.x += sp * (240 / Math.max(60, x2 - x1)); if (q.x > 1) { q.x -= 1; q.y = Math.random() - 0.5; } p.circle(x1 + q.x * (x2 - x1), yc + q.y * d * 0.75, 4); }
    };
    const panel = lines => {
      if (!lines || !lines.length) return;
      p.textSize(13 * (W < 500 ? 0.95 : 1.1)); const w = Math.max(...lines.map(l => p.textWidth(l))) + 22, h = lines.length * 20 + 12, x = W - w - 8, y = 8;
      p.stroke('#161616'); p.strokeWeight(1); p.fill('#F6F5F1'); p.rect(x, y, w, h, 0);
      lines.forEach((l, i) => txt(l, x + 11, y + 16 + i * 20, 13, p.LEFT, '#161616', i === lines.length - 1 ? p.BOLD : p.NORMAL));
    };
    const termBars = (x, y, w, h, items, title) => {
      const mx = Math.max(...items.map(i => Math.abs(i[1])), 1e-6); const zero = x + w * 0.42, sc = (w * 0.36) / mx; const rh = Math.min(34, (h - 60) / items.length);
      txt(title, x + w / 2, y + 6, 15, p.CENTER, COL.red, p.BOLD);
      p.stroke('#999'); p.strokeWeight(1); p.line(zero, y + 24, zero, y + 30 + items.length * (rh + 10));
      items.forEach((it, i) => { const yy = y + 30 + i * (rh + 10); const ww = E('tb' + i, it[1] * sc); p.noStroke(); p.fill(it[1] >= 0 ? ['#C94A4A', '#E8A33D', '#3B8BC4', '#6BAF5B'][i % 4] : '#8FA6BF');
        if (ww >= 0) p.rect(zero, yy, ww, rh); else p.rect(zero + ww, yy, -ww, rh);
        txt(it[0], zero - 8 + (ww < 0 ? ww : 0), yy + rh / 2, 13, p.RIGHT, '#222'); txt((it[1] >= 0 ? '+' : '') + it[1].toFixed(2) + ' m', zero + Math.max(ww, 0) + 6, yy + rh / 2, 13, p.LEFT, '#222', p.BOLD); });
      txt('shuma = h_p', x + w / 2, y + 30 + items.length * (rh + 10) + 14, 12, p.CENTER, '#555');
    };
    const legend = (lines, x = 12, y = 18) => { lines.forEach((l, i) => txt(l, x, y + i * 18, 13, p.LEFT, '#333')); };

    /* ---------- scenes ---------- */
    const S = {};

    S.tank = s => {
      const total = s.layers.reduce((a, l) => a + l.h, 0);
      const tw = s.sea ? W * 0.44 : W * 0.3, tx = s.sea ? W * 0.2 : W * 0.16, top = H * 0.16, bot = H * 0.88;
      const sc = (bot - top - 20) / Math.max(total, 0.1);
      let y = bot; const ys = [];
      for (let i = s.layers.length - 1; i >= 0; i--) { const L_ = s.layers[i]; const hh = E('L' + i, L_.h * sc); p.noStroke(); p.fill(COL[L_.c]); p.rect(tx, y - hh, tw, hh); ys.unshift([y - hh, y, L_]); y -= hh; }
      const surf = y;
      p.stroke(COL.waterD); p.strokeWeight(1.5); p.line(tx, surf, tx + tw, surf);
      ys.forEach(([a, b, L_]) => txt(L_.name, tx + tw / 2, (a + b) / 2, 13, p.CENTER, '#234'));
      if (s.sea) { for (let x = tx; x < tx + tw - 20; x += 30) { p.noFill(); p.stroke(COL.waterD); p.strokeWeight(1.2); p.arc(x + 15 + 6 * Math.sin(t * 2 + x), surf, 30, 8, p.PI, p.TWO_PI); } }
      else tankOutline(tx, s.closed ? top - 10 : top - 10, tw, bot - top + 10, s.closed);
      if (s.closed) { p.noStroke(); p.fill(COL.air); p.rect(tx + 2, top - 8, tw - 4, surf - top + 6); txt('Ajër / presion', tx + tw / 2, (top + surf) / 2, 12, p.CENTER, '#556'); if (s.gauge) { gauge(tx + tw * 0.25, top - 34, 16, 0.5, s.gauge); } }
      else if (!s.sea) { arrow(tx + tw / 2, top - 40, tx + tw / 2, top - 12, '#444', 1.5); txt('P_atm', tx + tw / 2, top - 50, 12); }
      // pressure arrows on right wall
      const nA = 7;
      for (let k = 1; k <= nA; k++) {
        const yy = surf + (bot - surf) * k / nA - 4; const len = 10 + 50 * k / nA;
        arrow(tx + tw + 6 + len, yy, tx + tw + 6, yy, COL.red, 1.5, 7);
      }
      if (s.piezo) {
        const px = tx + tw + 80, hp = E('pz', s.piezo * sc);
        p.noStroke(); p.fill(COL.water); p.rect(px - 5, bot - hp, 10, hp); p.rect(tx + tw, bot - 14, px - tx - tw, 10);
        p.stroke(COL.wall); p.strokeWeight(2); p.line(px - 6, bot - 14, px - 6, top - 30); p.line(px + 6, bot - 4, px + 6, top - 30); p.line(tx + tw, bot - 4, px + 6, bot - 4);
        dim(px + 22, bot - hp, bot, 'H = ' + s.piezo.toFixed(2) + ' m'); dash(tx + tw, bot - hp, px, bot - hp);
      }
      // probe
      const depthTot = total; const pd = s.probe !== undefined ? s.probe : depthTot * (0.5 + 0.5 * Math.sin(t * 0.8));
      const yp = surf + pd * sc;
      let pr = s.p0, acc = 0;
      for (const L_ of s.layers) { const dh = Math.min(Math.max(pd - acc, 0), L_.h); pr += (L_.rho || DENS[L_.c]) * 9.81 * dh; acc += L_.h; }
      p.stroke(COL.red); p.strokeWeight(1.5); p.fill(COL.red); p.circle(tx + tw * 0.62, yp, 9);
      dim(tx - 18, surf, yp, 'z = ' + pd.toFixed(2) + ' m', -1);
      // graph p(z)
      const gx = s.sea ? W * 0.7 : W * 0.66, gw = W * 0.28, gTop = surf, gBot = bot;
      p.stroke('#bbb'); p.strokeWeight(1); p.line(gx, gTop, gx, gBot); p.line(gx, gTop, gx + gw, gTop);
      txt('p (z)', gx + gw / 2, gTop - 14, 12, p.CENTER, '#555');
      let pmax = s.p0; acc = 0; for (const L_ of s.layers) pmax += (L_.rho || DENS[L_.c]) * 9.81 * L_.h;
      const pmin = s.abs ? 0 : Math.min(0, s.p0); const X = v => gx + gw * (v - pmin) / Math.max(pmax - pmin, 1);
      p.noFill(); p.stroke(COL.red); p.strokeWeight(2); p.beginShape(); let pc = s.p0, zc = 0; p.vertex(X(pc), gTop);
      for (const L_ of s.layers) { pc += (L_.rho || DENS[L_.c]) * 9.81 * L_.h; zc += L_.h; p.vertex(X(pc), gTop + zc * sc); } p.endShape();
      p.fill(COL.red); p.noStroke(); p.circle(X(pr), yp, 8);
      { const lab = kpa(pr) + (s.abs ? ' (abs)' : ''); const right = X(pr) + 8 + 110 > W; txt(lab, right ? X(pr) - 8 : X(pr) + 8, yp - 12, 13, right ? p.RIGHT : p.LEFT, COL.red, p.BOLD); }
      if (s.sea) ground(tx, tx + tw, bot + 1); else ground(tx - 20, tx + tw + 20, bot + 1);
    };

    S.utube = s => {
      const man = COL[s.man] || COL.hg, wt = 16;
      const hv = Math.abs(s.hMan || 0);
      if (s.src === 'gas') {
        const xl = W * 0.42, xr = W * 0.58, r = (xr - xl) / 2, bot = H - r - 26, top = 42;
        const dh = E('dh', Math.min(hv * 600, (bot - top) * 0.6)); const mid = (bot + top) / 2 + 30;
        const lL = mid - dh / 2, lR = mid + dh / 2; const yc = top + 46;
        // gas tank
        p.stroke(COL.wall); p.strokeWeight(3); p.fill(COL.air); p.rect(W * 0.05, top + 10, W * 0.24, 110, 6);
        txt('Gas', W * 0.17, top + 50, 16, p.CENTER, '#234', p.BOLD); txt('p_A = ?', W * 0.17, top + 76, 14, p.CENTER, '#234');
        // connector pipe + left leg (gas)
        p.noStroke(); p.fill(COL.air); p.rect(W * 0.29, yc - wt / 2, xl - W * 0.29 + wt / 2, wt); p.rect(xl - wt / 2, yc - wt / 2, wt, lL - yc + wt / 2);
        p.stroke(COL.wall); p.strokeWeight(2);
        p.line(W * 0.29, yc - wt / 2, xl + wt / 2, yc - wt / 2); p.line(W * 0.29, yc + wt / 2, xl - wt / 2, yc + wt / 2);
        p.line(xl + wt / 2, yc - wt / 2, xl + wt / 2, bot); p.line(xl - wt / 2, yc + wt / 2, xl - wt / 2, bot);
        // mercury
        p.noStroke(); p.fill(man); p.rect(xl - wt / 2, lL, wt, bot - lL); p.rect(xr - wt / 2, lR, wt, bot - lR);
        p.noFill(); p.stroke(man); p.strokeWeight(wt); p.arc((xl + xr) / 2, bot, 2 * r, 2 * r, 0, p.PI);
        p.stroke(COL.wall); p.strokeWeight(2); p.arc((xl + xr) / 2, bot, 2 * r + wt, 2 * r + wt, 0, p.PI); p.arc((xl + xr) / 2, bot, 2 * r - wt, 2 * r - wt, 0, p.PI);
        p.line(xr - wt / 2, top, xr - wt / 2, bot); p.line(xr + wt / 2, top, xr + wt / 2, bot);
        arrow(xr, top - 2, xr, top + 18, '#444', 1.5); txt('P_atm', xr - 14, top + 4, 13, p.RIGHT);
        dash(xl, lL, xr + 70, lL); dash(xr, lR, xr + 70, lR); dim(xr + 62, lL, lR, 'h = ' + (hv * 1000).toFixed(0) + ' mm');
        txt('Hg', xr + 22, bot, 13, p.LEFT);
        txt('Mërkuri ngrihet nga ana e gazit → p_A < P_atm (vakuum)', 14, H - 10, 13, p.LEFT, COL.red);
        panel(s.info);
        return;
      }
      if (s.src === 'diff') {
        const yp = 60, dp = 40, xl = W * 0.36, xr = W * 0.56, r = (xr - xl) / 2, bot = H - r - 24;
        const dh = E('dh', Math.min(hv * 500, (bot - yp) * 0.55)); const mid = (bot + yp + dp) / 2 + 20;
        const lL = mid + dh / 2, lR = mid - dh / 2;
        const pipe = (x1, x2, lab, capR) => { pipeH(x1, x2, yp, dp); p.stroke(COL.wall); p.strokeWeight(2.5); p.line(capR ? x2 : x1, yp - dp / 2, capR ? x2 : x1, yp + dp / 2); txt(lab, capR ? x1 + 16 : x2 - 16, yp - dp / 2 - 12, 15, p.CENTER, '#222', p.BOLD); };
        pipe(W * 0.02, xl + 34, 'A', true); pipe(xr - 34, W * 0.92, 'B', false);
        flowDots('a', W * 0.02, xl + 34, yp, dp, 1.5, 3); flowDots('b', xr - 34, W * 0.92, yp, dp, 1.5, 3);
        p.noStroke(); p.fill(COL.water); p.rect(xl - wt / 2, yp + dp / 2, wt, lL - yp - dp / 2); p.rect(xr - wt / 2, yp + dp / 2, wt, lR - yp - dp / 2);
        p.fill(man); p.rect(xl - wt / 2, lL, wt, bot - lL); p.rect(xr - wt / 2, lR, wt, bot - lR);
        p.noFill(); p.stroke(man); p.strokeWeight(wt); p.arc((xl + xr) / 2, bot, 2 * r, 2 * r, 0, p.PI);
        p.stroke(COL.wall); p.strokeWeight(2); p.arc((xl + xr) / 2, bot, 2 * r + wt, 2 * r + wt, 0, p.PI); p.arc((xl + xr) / 2, bot, 2 * r - wt, 2 * r - wt, 0, p.PI);
        for (const x of [xl, xr]) { p.line(x - wt / 2, yp + dp / 2, x - wt / 2, bot); p.line(x + wt / 2, yp + dp / 2, x + wt / 2, bot); }
        dash(xl, lL, xr + 70, lL); dash(xr, lR, xr + 70, lR); dim(xr + 62, lR, lL, 'Δh = ' + (hv * 1000).toFixed(0) + ' mm');
        txt(s.liqName || 'ujë', xl - 14, (yp + lL) / 2 + 20, 13, p.RIGHT, COL.waterD); txt(s.liqName || 'ujë', xr + 14, (yp + lR) / 2 + 10, 13, p.LEFT, COL.waterD);
        txt('mërkur (Hg)', xr + 22, bot, 13, p.LEFT);
        txt('p_A > p_B: mërkuri shtyhet poshtë nga ana e A', 14, H - 12, 13, p.LEFT, COL.red);
        panel(s.info);
        return;
      }
      if (s.src === 'inv') {
        const yb = H - 50, dp = 40, xl = W * 0.36, xr = W * 0.56, r = (xr - xl) / 2, top = 40 + r;
        const dh = E('dh', Math.min(hv * 300, (yb - top) * 0.5)); const mid = (yb + top) / 2 - 10;
        const lvA = mid - dh / 2, lvB = mid + dh / 2;
        const pipe = (x1, x2, lab, capR) => { pipeH(x1, x2, yb, dp); p.stroke(COL.wall); p.strokeWeight(2.5); p.line(capR ? x2 : x1, yb - dp / 2, capR ? x2 : x1, yb + dp / 2); txt(lab, capR ? x1 + 16 : x2 - 16, yb + dp / 2 + 14, 15, p.CENTER, '#222', p.BOLD); };
        pipe(W * 0.02, xl + 34, 'A', true); pipe(xr - 34, W * 0.92, 'B', false);
        flowDots('a', W * 0.02, xl + 34, yb, dp, 1.5, 3); flowDots('b', xr - 34, W * 0.92, yb, dp, 1.5, 3);
        p.noStroke(); p.fill(COL.water); p.rect(xl - wt / 2, lvA, wt, yb - dp / 2 - lvA); p.rect(xr - wt / 2, lvB, wt, yb - dp / 2 - lvB);
        p.fill(man); p.rect(xl - wt / 2, top, wt, lvA - top); p.rect(xr - wt / 2, top, wt, lvB - top);
        p.noFill(); p.stroke(man); p.strokeWeight(wt); p.arc((xl + xr) / 2, top, 2 * r, 2 * r, p.PI, p.TWO_PI);
        p.stroke(COL.wall); p.strokeWeight(2); p.arc((xl + xr) / 2, top, 2 * r + wt, 2 * r + wt, p.PI, p.TWO_PI); p.arc((xl + xr) / 2, top, 2 * r - wt, 2 * r - wt, p.PI, p.TWO_PI);
        for (const x of [xl, xr]) { p.line(x - wt / 2, top, x - wt / 2, yb - dp / 2); p.line(x + wt / 2, top, x + wt / 2, yb - dp / 2); }
        dash(xl, lvA, xr + 70, lvA); dash(xr, lvB, xr + 70, lvB); dim(xr + 62, lvA, lvB, 'Δh = ' + hv.toFixed(2) + ' m');
        txt('vaj', (xl + xr) / 2, top - 4, 13, p.CENTER, '#7a5a00', p.BOLD);
        txt(s.liqName || 'ujë', xl - 14, (lvA + yb) / 2, 13, p.RIGHT, COL.waterD); txt(s.liqName || 'ujë', xr + 14, (lvB + yb) / 2, 13, p.LEFT, COL.waterD);
        panel(s.info);
        return;
      }
      // pipe source (A) with U-tube to the atmosphere
      const r = Math.min(70, H * 0.13), cx = W * 0.42, top = H * 0.12, bot = H - r - 22, sc = (H * 0.5) / 0.6;
      const xl = cx - r, xr = cx + r; const dh = E('dh', hv * sc);
      const iface = H * 0.6, lL = iface, lR = iface - dh;
      const hs = E('hs', s.hSrc * sc); const pyC = lL - hs;
      p.stroke(COL.wall); p.strokeWeight(3); p.fill(COL.water); p.circle(xl, pyC, 60); txt('A', xl, pyC, 15, p.CENTER, '#123', p.BOLD);
      p.noStroke(); p.fill(COL.water); p.rect(xl - wt / 2, pyC + 28, wt, lL - pyC - 28);
      p.stroke(COL.wall); p.strokeWeight(2); p.line(xl - wt / 2, pyC + 29, xl - wt / 2, bot); p.line(xl + wt / 2, pyC + 29, xl + wt / 2, bot);
      dim(xl - 50, pyC, lL, 'h₁ (' + (s.liqName || 'ujë') + ')', -1); dash(xl - 55, pyC, xl, pyC);
      p.noStroke(); p.fill(man); p.rect(xl - wt / 2, lL, wt, bot - lL); p.rect(xr - wt / 2, lR, wt, bot - lR);
      p.noFill(); p.stroke(man); p.strokeWeight(wt); p.arc(cx, bot, 2 * r, 2 * r, 0, p.PI);
      p.stroke(COL.wall); p.strokeWeight(2); p.arc(cx, bot, 2 * r + wt, 2 * r + wt, 0, p.PI); p.arc(cx, bot, 2 * r - wt, 2 * r - wt, 0, p.PI);
      p.line(xr - wt / 2, top, xr - wt / 2, bot); p.line(xr + wt / 2, top, xr + wt / 2, bot);
      arrow(xr, top - 2, xr, top + 18, '#444', 1.5); txt('P_atm', xr + 14, top + 4, 13, p.LEFT);
      dash(xl, lL, xr + 60, lL); dash(xr, lR, xr + 60, lR); dim(xr + 55, lR, lL, 'h₂ (Hg)');
      txt('Hg', cx, bot + r + 8, 13);
      panel(s.info);
    };

    S.branch = s => {
      const y = H * 0.36, x0 = W * 0.03, xj = W * 0.44, x1 = W * 0.97, bot = H - 14;
      const d1 = H * 0.2, d2 = d1 * 0.6, d3 = d1 * 0.5, xk = xj + d3 / 2 + 24;
      p.noStroke(); p.fill(COL.water);
      p.rect(x0, y - d1 / 2, xk - x0, d1); p.rect(xk, y - d2 / 2, x1 - xk, d2); p.rect(xj - d3 / 2, y, d3, bot - y);
      p.noFill(); p.stroke(COL.wall); p.strokeWeight(2.5);
      p.beginShape(); p.vertex(x0, y - d1 / 2); p.vertex(xk, y - d1 / 2); p.vertex(xk, y - d2 / 2); p.vertex(x1, y - d2 / 2); p.endShape();
      p.beginShape(); p.vertex(x0, y + d1 / 2); p.vertex(xj - d3 / 2, y + d1 / 2); p.vertex(xj - d3 / 2, bot); p.endShape();
      p.beginShape(); p.vertex(xj + d3 / 2, bot); p.vertex(xj + d3 / 2, y + d1 / 2); p.vertex(xk, y + d1 / 2); p.vertex(xk, y + d2 / 2); p.vertex(x1, y + d2 / 2); p.endShape();
      const vr = vrefOf(Math.max(s.v1, s.v2, s.v3));
      flowDots('a', x0, xj - d3 / 2, y, d1, s.v1, vr, 16); flowDots('b', xk, x1, y, d2, s.v2, vr, 12);
      if (!parts.c) parts.c = Array.from({ length: 12 }, () => ({ y: Math.random(), x: Math.random() - 0.5 }));
      p.fill(COL.waterD); p.noStroke(); for (const q of parts.c) { q.y += (0.003 + 0.012 * Math.min(2, s.v3 / vr)); if (q.y > 1) q.y = 0; p.circle(xj + q.x * d3 * 0.7, y + d1 / 2 + q.y * (bot - y - d1 / 2), 4); }
      arrow(x0 + 20, y, x0 + 70, y, COL.waterD, 3); arrow(x1 - 70, y, x1 - 20, y, COL.waterD, 3); arrow(xj, bot - 60, xj, bot - 14, COL.waterD, 3);
      txt('1:  d₁ = 100 mm,  v₁ = ' + s.v1.toFixed(2) + ' m/s', (x0 + xj) / 2, y - d1 / 2 - 14, 14);
      txt('2:  d₂ = 60 mm,  v₂ = ' + s.v2.toFixed(2) + ' m/s', (xk + x1) / 2, y - d2 / 2 - 14, 14);
      txt('3:  d₃ = 50 mm', xj + d3 / 2 + 14, H * 0.72, 14, p.LEFT); txt('v₃ = ' + s.v3.toFixed(2) + ' m/s', xj + d3 / 2 + 14, H * 0.72 + 20, 14, p.LEFT, COL.red, p.BOLD);
      txt('Q₁ = Q₂ + Q₃', 14, H - 16, 15, p.LEFT, COL.red, p.BOLD);
    };

    S.pitot = s => {
      const pz = s.man === 'piezo'; const yc = pz ? H * 0.72 : H * 0.28, d = H * 0.22, x0 = W * 0.02, x1 = W * 0.98; const air = s.fluid === 'air'; const fl = air ? COL.air : COL.water;
      pipeH(x0, x1, yc, d, fl);
      flowDots('a', x0, x1, yc, d, s.v, vrefOf(s.v), 22, air ? '#6E9BC4' : COL.waterD);
      const xn = W * 0.3, xp = W * 0.46, xs = W * 0.6; const tw = 10;
      // probe: horizontal nose facing upstream + vertical stem
      p.noStroke(); p.fill(fl); p.rect(xn, yc - tw / 2, xp - xn, tw); if (!pz) p.rect(xp - tw / 2, yc - tw / 2, tw, d / 2 + tw / 2);
      p.stroke(COL.wall); p.strokeWeight(2);
      if (pz) { p.line(xn, yc + tw / 2, xp + tw / 2, yc + tw / 2); p.line(xn, yc - tw / 2, xp - tw / 2, yc - tw / 2); }
      else { p.line(xn, yc - tw / 2, xp + tw / 2, yc - tw / 2); p.line(xn, yc + tw / 2, xp - tw / 2, yc + tw / 2);
      p.line(xp + tw / 2, yc - tw / 2, xp + tw / 2, yc + d / 2); p.line(xp - tw / 2, yc + tw / 2, xp - tw / 2, yc + d / 2); }
      p.fill(COL.red); p.noStroke(); p.circle(xn, yc, 7);
      txt('2: v = 0, p_t', xn, yc - 22, 13, p.CENTER, COL.red, p.BOLD);
      const ys = pz ? yc - d / 2 : yc + d / 2; p.fill(COL.red); p.circle(xs, ys, 7); txt('1: p (statik)', xs + 12, pz ? ys + 14 : ys - 14, 13, p.LEFT, COL.red, p.BOLD);
      txt('v = ' + s.v.toFixed(2) + ' m/s', W * 0.04, pz ? yc + d / 2 + 18 : yc - d / 2 - 16, 16, p.LEFT, COL.red, p.BOLD);
      const k = s.dhScale || (s.man === 'hg' ? 3000 : s.man === 'piezo' ? 300 : 700);
      if (s.man === 'piezo') {
        const base = yc - d / 2 - 40; const dh = E('dh', Math.max(6, Math.min(s.dh * k, base - 30)));
        // static piezometer at xs, pitot leg goes up from the stem top
        p.noStroke(); p.fill(COL.water); p.rect(xs - 5, base, 10, yc - d / 2 - base); p.rect(xp - 5, base - dh, 10, yc - base + dh);
        p.stroke(COL.wall); p.strokeWeight(2); p.line(xs - 6, yc - d / 2, xs - 6, 10); p.line(xs + 6, yc - d / 2, xs + 6, 10); p.line(xp - 6, yc - tw / 2, xp - 6, 10); p.line(xp + 6, yc + tw / 2, xp + 6, 10);
        dash(xp, base - dh, xs + 80, base - dh); dash(xs, base, xs + 80, base); dim(xs + 72, base - dh, base, 'Δh = ' + s.dh.toFixed(2) + ' m = v²/2g');
        return panel(s.info);
      }
      const xl = xp, xr = xs, top = yc + d / 2, r = (xr - xl) / 2, bot = H - r - 22, wt = 12;
      const dh = E('dh', Math.max(4, Math.min(s.dh * k, (bot - top) * 0.7))); const mid = (top + bot) / 2 + 10;
      const lL = mid + dh / 2, lR = mid - dh / 2; const mc = s.man === 'hg' ? COL.hg : COL.water; const above = air ? COL.air : COL.water;
      p.noStroke(); p.fill(above); p.rect(xl - wt / 2, top, wt, lL - top); p.rect(xr - wt / 2, top, wt, lR - top);
      p.fill(mc); p.rect(xl - wt / 2, lL, wt, bot - lL); p.rect(xr - wt / 2, lR, wt, bot - lR);
      p.noFill(); p.stroke(mc); p.strokeWeight(wt); p.arc((xl + xr) / 2, bot, 2 * r, 2 * r, 0, p.PI);
      p.stroke(COL.wall); p.strokeWeight(2); p.arc((xl + xr) / 2, bot, 2 * r + wt, 2 * r + wt, 0, p.PI); p.arc((xl + xr) / 2, bot, 2 * r - wt, 2 * r - wt, 0, p.PI);
      for (const x of [xl, xr]) { p.line(x - wt / 2, top, x - wt / 2, bot); p.line(x + wt / 2, top, x + wt / 2, bot); }
      dash(xl, lL, xr + 80, lL); dash(xr, lR, xr + 80, lR); dim(xr + 72, lR, lL, 'Δh = ' + (s.dh * 1000).toFixed(0) + ' mm');
      txt(s.man === 'hg' ? 'mërkur (Hg)' : 'ujë', (xl + xr) / 2, bot + r + 10, 13);
      panel(s.info);
    };

    S.pumpAB = s => {
      const dA = 26, dB = 38, yA = H * 0.78, rise = E('rise', Math.min(H * 0.42, 24 + s.dz * 16)); const yB = yA - rise;
      const xA0 = W * 0.03, xP = W * 0.24, xR = W * 0.34, xB1 = W * 0.56;
      pipeH(xA0, xP - 18, yA, dA); pipeH(xP + 18, xR - dB / 2, yA, dA);
      p.noStroke(); p.fill(COL.water); p.rect(xR - dB / 2, yB - dB / 2, dB, yA - yB + dB / 2 + dA / 2); p.rect(xR, yB - dB / 2, xB1 - xR, dB);
      p.stroke(COL.wall); p.strokeWeight(2.5); p.line(xR - dB / 2, yA - dA / 2, xR - dB / 2, yB + dB / 2); p.line(xR + dB / 2, yA + dA / 2, xR + dB / 2, yB + dB / 2);
      p.line(xR - dB / 2, yA + dA / 2, xR + dB / 2, yA + dA / 2); p.line(xR - dB / 2, yB - dB / 2, xB1, yB - dB / 2); p.line(xR + dB / 2, yB + dB / 2, xB1, yB + dB / 2);
      p.stroke(COL.wall); p.strokeWeight(2); p.fill(255); p.circle(xP, yA, 38); p.noFill(); p.triangle(xP - 9, yA + 8, xP + 9, yA + 8, xP, yA - 10);
      txt('Pompa', xP, yA + 34, 13);
      const vr = vrefOf(s.vA); flowDots('a', xA0, xP - 18, yA, dA, s.vA, vr, 10); flowDots('b', xR, xB1, yB, dB, s.vB, vr, 10);
      gauge(W * 0.11, yA - 52, 16, s.pA / 600000); p.stroke(COL.wall); p.strokeWeight(2); p.line(W * 0.11, yA - 36, W * 0.11, yA - dA / 2);
      gauge(W * 0.48, yB - 56, 16, s.pB / 600000); p.line(W * 0.48, yB - 40, W * 0.48, yB - dB / 2);
      txt('A:  p_A = ' + (s.pA / 1000).toFixed(0) + ' kPa,  v_A = ' + s.vA.toFixed(2) + ' m/s', xA0, yA + dA / 2 + 34 + 18, 13, p.LEFT, '#222');
      txt('B:  p_B = ' + (s.pB / 1000).toFixed(0) + ' kPa', W * 0.3, yB - dB / 2 - 96, 13, p.LEFT, '#222'); txt('v_B = ' + s.vB.toFixed(2) + ' m/s', W * 0.3 + 22, yB - dB / 2 - 78, 13, p.LEFT, '#222');
      txt('d = 100 mm', (xA0 + xP) / 2, yA - dA / 2 - 10, 12, p.CENTER, '#555'); txt('d = 150 mm', (xR + xB1) / 2 + 10, yB + dB / 2 + 14, 12, p.CENTER, '#555');
      dash(xB1 - 10, yA, xB1 + 18, yA); dash(xB1 - 10, yB, xB1 + 18, yB); dim(xB1 + 12, yB, yA, 'Δz = ' + s.dz + ' m');
      termBars(W * 0.64, 30, W * 0.35, H - 60, s.bars, 'h_p = ' + s.total.toFixed(2) + ' m');
    };

    S.vventuri = s => {
      const cx = W * 0.3, yb = H - 14, yt = 14; const d1 = Math.min(70, W * 0.12), d2 = d1 * Math.min(0.7, Math.sqrt(s.v1 / s.v2));
      const ya = H * 0.62, yz = H * 0.48; // contraction between ya (bottom) and yz (top)
      p.noStroke(); p.fill(COL.water);
      p.beginShape(); p.vertex(cx - d1 / 2, yb); p.vertex(cx - d1 / 2, ya); p.vertex(cx - d2 / 2, yz); p.vertex(cx - d2 / 2, H * 0.3); p.vertex(cx - d1 / 2, H * 0.18); p.vertex(cx - d1 / 2, yt);
      p.vertex(cx + d1 / 2, yt); p.vertex(cx + d1 / 2, H * 0.18); p.vertex(cx + d2 / 2, H * 0.3); p.vertex(cx + d2 / 2, yz); p.vertex(cx + d1 / 2, ya); p.vertex(cx + d1 / 2, yb); p.endShape(p.CLOSE);
      p.noFill(); p.stroke(COL.wall); p.strokeWeight(2.5);
      for (const sg of [-1, 1]) { p.beginShape(); p.vertex(cx + sg * d1 / 2, yb); p.vertex(cx + sg * d1 / 2, ya); p.vertex(cx + sg * d2 / 2, yz); p.vertex(cx + sg * d2 / 2, H * 0.3); p.vertex(cx + sg * d1 / 2, H * 0.18); p.vertex(cx + sg * d1 / 2, yt); p.endShape(); }
      if (!parts.vv) parts.vv = Array.from({ length: 34 }, () => ({ y: Math.random(), x: Math.random() - 0.5 }));
      const vr = vrefOf(s.v2); p.noStroke(); p.fill(COL.waterD);
      for (const q of parts.vv) { const yy = yb - q.y * (yb - yt); const narrow = yy < ya && yy > H * 0.3; const w = narrow ? d2 : d1; q.y += 0.002 + 0.01 * ((narrow ? s.v2 : s.v1) / vr); if (q.y > 1) { q.y = 0; q.x = Math.random() - 0.5; } p.circle(cx + q.x * w * 0.8, yy, 4); }
      arrow(cx, yb - 6, cx, yb - 46, COL.red, 2.5);
      const y1 = (ya + yb) / 2 + 20, y2 = (yz + H * 0.3) / 2; const x1 = W * 0.7, x2 = W * 0.52;
      const lev1 = 30, lev2 = E('dh', lev1 + Math.min(s.dh * 320, H * 0.35));
      p.noStroke(); p.fill(COL.water); p.rect(cx + d1 / 2, y1 - 5, x1 - cx - d1 / 2, 10); p.rect(x1 - 5, lev1, 10, y1 - lev1 + 5);
      p.rect(cx + d2 / 2, y2 - 5, x2 - cx - d2 / 2, 10); p.rect(x2 - 5, lev2, 10, y2 - lev2 + 5);
      p.stroke(COL.wall); p.strokeWeight(2);
      p.line(cx + d1 / 2, y1 - 6, x1 - 6, y1 - 6); p.line(cx + d1 / 2, y1 + 6, x1 + 6, y1 + 6); p.line(x1 - 6, y1 - 6, x1 - 6, 8); p.line(x1 + 6, y1 + 6, x1 + 6, 8);
      p.line(cx + d2 / 2, y2 - 6, x2 - 6, y2 - 6); p.line(cx + d2 / 2, y2 + 6, x2 + 6, y2 + 6); p.line(x2 - 6, y2 - 6, x2 - 6, 8); p.line(x2 + 6, y2 + 6, x2 + 6, 8);
      dash(x2, lev1, x1 + 70, lev1); dash(x2, lev2, x1 + 70, lev2); dim(x1 + 62, lev1, lev2, 'Δh = ' + (s.dh * 100).toFixed(0) + ' cm');
      txt('1', cx - d1 / 2 - 14, y1, 15, p.CENTER, '#222', p.BOLD); txt('2', cx - d2 / 2 - 14, y2, 15, p.CENTER, '#222', p.BOLD);
      txt('v₁ = ' + s.v1.toFixed(2) + ' m/s', cx - d1 / 2 - 28, y1 + 22, 13, p.RIGHT); txt('v₂ = ' + s.v2.toFixed(2) + ' m/s', cx - d2 / 2 - 28, y2 + 22, 13, p.RIGHT, COL.red, p.BOLD);
      txt('piezometrat', (x1 + x2) / 2 + 10, H * 0.9, 12, p.CENTER, '#555');
    };

    S.inclined = s => {
      const fl = COL[s.fluid] || COL.oil;
      const tw = Math.min(W * 0.2, 150), th = Math.min(H * 0.34, 130);
      const x = W * 0.05, y = H - th - 30;
      const lev = y + th * 0.35;
      tankOutline(x, y, tw, th, true); p.noStroke(); p.fill(fl); p.rect(x + 2, lev, tw - 4, y + th - lev - 2);
      txt('p', x + tw / 2, y + 18, 15, p.CENTER, '#333', p.ITALIC);
      const a = E('a', s.a * Math.PI / 180, 0.12), ca = Math.cos(a), sa = Math.sin(a);
      const x0 = x + tw, y0 = lev;
      const maxW = W - 40 - x0, maxH = y0 - 34;
      const len = Math.min(ca > 0.01 ? maxW / ca : 1e9, sa > 0.01 ? maxH / sa : 1e9);
      const Lmax = s.Lmax || Math.max(0.3, s.L * 1.25);
      const Lp = E('L', Math.min(0.92, s.L / Lmax) * len);
      const x1 = x0 + len * ca, y1 = y0 - len * sa, xL = x0 + Lp * ca, yL = y0 - Lp * sa;
      const hpx = yL < lev ? lev - yL : 0;
      const nx = 7 * sa, ny = 7 * ca;
      p.noStroke(); p.fill(fl); p.quad(x0 - nx, y0 - ny, xL - nx, yL - ny, xL + nx, yL + ny, x0 + nx, y0 + ny);
      p.stroke(COL.wall); p.strokeWeight(2); p.line(x0 - nx, y0 - ny, x1 - nx, y1 - ny); p.line(x0 + nx, y0 + ny, x1 + nx, y1 + ny);
      dash(x - 8, lev, Math.max(xL, x0 + 110) + 30, lev);
      // L dimension, offset to the upper-left side of the tube
      const ox = -sa * 26, oy = -ca * 26;
      p.stroke('#555'); p.strokeWeight(1); p.line(x0 - nx, y0 - ny, x0 + ox * 1.15, y0 + oy * 1.15); p.line(xL - nx, yL - ny, xL + ox * 1.15, yL + oy * 1.15);
      if (Lp > 24) { arrow((x0 + xL) / 2 + ox, (y0 + yL) / 2 + oy, x0 + ox, y0 + oy, '#555', 1.2, 7); arrow((x0 + xL) / 2 + ox, (y0 + yL) / 2 + oy, xL + ox, yL + oy, '#555', 1.2, 7); }
      const steep = s.a > 55;
      const small = hpx < 34; const lx = steep ? xL + 24 : (x0 + xL) / 2 + ox * 1.9, ly = steep ? yL - (small ? 44 : 4) : (y0 + yL) / 2 + oy * 1.9;
      txt('L = ' + (s.L * 1000).toFixed(1) + ' mm', Math.max(60, lx), Math.max(14, ly), 13, steep ? p.LEFT : p.CENTER, '#222', p.BOLD);
      // vertical height h
      const hmm = s.L * 1000 * Math.sin(s.a * Math.PI / 180);
      p.stroke(COL.red); p.strokeWeight(1.5); p.drawingContext.setLineDash([5, 4]); p.line(xL, yL, xL, lev); p.drawingContext.setLineDash([]);
      txt('h = ' + hmm.toFixed(1) + ' mm', Math.min(xL + 24, W - 90), steep ? (small ? yL - 24 : Math.max(yL + 22, (yL + lev) / 2 + 10)) : (hpx > 20 ? (yL + lev) / 2 : lev - 14), 13, p.LEFT, COL.red, p.BOLD);
      // angle
      const r = 46; p.noFill(); p.stroke('#444'); p.strokeWeight(1.2); p.arc(x0, y0, 2 * r, 2 * r, -a, 0);
      if (steep) txt('α = ' + s.a.toFixed(0) + '°', x0 + r + 8, y0 - 10, 13, p.LEFT, '#222');
      else if (s.a >= 18) txt('α = ' + s.a.toFixed(0) + '°', x0 + (r + 22) * Math.cos(a / 2), y0 - (r + 22) * Math.sin(a / 2) + 2, 13, p.CENTER, '#222');
      else txt('α = ' + s.a.toFixed(1) + '°', x0 + r + 26, y0 + 16, 13, p.LEFT, '#222');
      txt('P_atm', Math.min(x1, W - 30), Math.max(12, y1 - 14), 12);
      if (s.vessel) { const h2 = s.L * 25 / 5026; const h2p = Math.max(4, h2 * 4000); dash(x + 4, lev - h2p, x + tw - 4, lev - h2p); p.stroke(COL.red); p.strokeWeight(1.2); p.line(x + 14, lev - h2p, x + 14, lev);
        txt('h₂ = ' + (h2 * 1000).toFixed(3) + ' mm (zmadhuar)', x + 4, lev + 16, 12, p.LEFT, COL.red);  }
      panel(s.info);
    };

    const IMG = {};
    S.walk = s => {
      if (s.img) {
        if (!IMG[s.img]) IMG[s.img] = p.loadImage(s.img);
        const im = IMG[s.img]; const narrow = W < 620;
        const bw_ = narrow ? W - 16 : W * 0.46, bh_ = narrow ? H * 0.46 : H - 16;
        if (im && im.width > 1) { const k = Math.min(bw_ / im.width, bh_ / im.height); p.image(im, 8 + (bw_ - im.width * k) / 2, 8 + (bh_ - im.height * k) / 2, im.width * k, im.height * k); }
        p.push(); if (narrow) p.translate(0, H * 0.48); else p.translate(W * 0.48, 0);
        const W0 = W, H0 = H; W = narrow ? W0 : W0 * 0.52; H = narrow ? H0 * 0.52 : H0;
        try { walkChart(s); } finally { W = W0; H = H0; p.pop(); }
        return;
      }
      walkChart(s);
    };
    const walkChart = s => {
      const st = s.steps; const n = st.length; const cum = []; let c = 0; st.forEach(q => { c += q[1]; cum.push(c); });
      const vals = cum.concat(s.rel ? [0] : []).concat(s.target !== undefined ? [s.target] : []);
      const vmin = Math.min(...vals), vmax = Math.max(...vals);
      const gx = W * 0.08, gw = W * 0.86, gy = H * 0.18, gh = H * 0.56;
      const span = Math.max(vmax - vmin, 1), lo = vmin - span * 0.15, hi = vmax + span * 0.1;
      const Y = v => gy + gh - gh * (v - lo) / (hi - lo);
      p.stroke('#ccc'); p.strokeWeight(1); if (s.rel) { p.line(gx, Y(0), gx + gw, Y(0)); txt('0', gx - 6, Y(0), 11, p.RIGHT, '#888'); } p.line(gx, gy + gh, gx + gw, gy + gh);
      const bw = gw / n; const k = Math.floor((t * 0.7) % (n + 1));
      for (let i = 0; i < n; i++) {
        const x = gx + i * bw + bw * 0.15, w = bw * 0.7; const v0 = i ? cum[i - 1] : 0, v1 = cum[i];
        const on = i <= k - 1 || k === n;
        p.noStroke(); p.fill(on ? (st[i][1] >= 0 ? '#C94A4A' : '#3B8BC4') : '#E5E5E5');
        if (i === 0 && !s.rel) { p.rect(x, Y(v1), w, gy + gh - Y(v1)); txt((v1 / 1000).toFixed(2), x + w / 2, Y(v1) - 10, 11, p.CENTER, '#222'); continue; }
        else p.rect(x, Math.min(Y(v0), Y(v1)), w, Math.max(2, Math.abs(Y(v0) - Y(v1))));
        if (i < n - 1) { p.stroke('#999'); p.strokeWeight(1); p.drawingContext.setLineDash([3, 3]); p.line(x + w, Y(v1), x + bw, Y(v1)); p.drawingContext.setLineDash([]); }
        txt(plain(st[i][0]), x + w / 2, gy + gh + 22, Math.max(9, Math.min(12, bw / 9)), p.CENTER, '#333');
        if (on) txt((st[i][1] >= 0 && i ? '+' : '') + (st[i][1] / 1000).toFixed(2), x + w / 2, Math.min(Y(v0), Y(v1)) - 10, 11, p.CENTER, '#222');
      }
      if (s.target !== undefined) { p.stroke(COL.red); p.strokeWeight(1.5); p.drawingContext.setLineDash([6, 4]); p.line(gx, Y(s.target), gx + gw, Y(s.target)); p.drawingContext.setLineDash([]); txt(plain(s.targetLabel || ''), gx + gw - 4, Y(s.target) - 10, 12, p.RIGHT, COL.red); }
      txt('Ecja nëpër manometër: ndryshimet e presionit (kPa)' + (s.rel ? ', në raport me pikën e parë' : ''), gx, 16, 12, p.LEFT, '#555');
      txt('Rezultati: ' + (cum[n - 1] / 1000).toFixed(3) + ' kPa', gx + gw, gy + gh + 46, 14, p.RIGHT, COL.red, p.BOLD);
    };

    S.pipe = s => {
      if (s.vertical) return S.vpipe(s);
      const secs = s.secs; const n = secs.length; const x0 = W * 0.04, x1 = W * (s.outlet ? 0.86 : 0.96), yc = H * 0.68;
      const dmax = Math.max(...secs.map(q => s.areaMode ? Math.sqrt(q.d) : q.d)); const D = q => (s.areaMode ? Math.sqrt(q.d) : q.d) / dmax * H * 0.2;
      const seg = (x1 - x0) / n; const vmax = vrefOf(Math.max(...secs.map(q => q.v)));
      const ps = secs.filter(q => q.p !== undefined).map(q => q.p); const pmin = Math.min(0, ...ps), pmax = Math.max(1, ...ps);
      for (let i = 0; i < n; i++) {
        const q = secs[i]; const a = x0 + i * seg, b = a + seg; const d = E('d' + i, D(q)); const lift = q.z ? Math.min(H * 0.12, q.z * 8) : 0;
        const tr = 22;
        if (i > 0) { const dp = E('d' + (i - 1), D(secs[i - 1])); p.noStroke(); p.fill(COL.water);
          if (s.sudden) { p.rect(a, yc - d / 2 - lift, 1, d); }
          else p.quad(a - tr, yc - dp / 2, a + tr, yc - d / 2 - lift, a + tr, yc + d / 2 - lift, a - tr, yc + dp / 2);
          p.stroke(COL.wall); p.strokeWeight(2.5);
          if (s.sudden) { p.line(a, yc - dp / 2, a, yc - d / 2); p.line(a, yc + dp / 2, a, yc + d / 2); }
          else { p.line(a - tr, yc - dp / 2, a + tr, yc - d / 2 - lift); p.line(a - tr, yc + dp / 2, a + tr, yc + d / 2 - lift); } }
        const aa = i > 0 && !s.sudden ? a + tr : a, bb = i < n - 1 && !s.sudden ? b - tr : b;
        pipeH(aa, bb, yc - lift, d); flowDots('s' + i, aa, bb, yc - lift, d, q.v, vmax);
        txt((q.lab ? q.lab + ':  ' : '') + 'v = ' + q.v.toFixed(2) + ' m/s', (a + b) / 2, yc - lift + d / 2 + 18, 13);
        if (q.z) txt('z = ' + q.z + ' m', (a + b) / 2, yc - lift + d / 2 + 34, 12, p.CENTER, '#555');
        if (s.piezo) {
          const hpz = E('pz' + i, (q.piezo || 0) * H * 0.4 + 40); const xp = (a + b) / 2; const yt = yc - lift - d / 2;
          p.noStroke(); p.fill(COL.water); p.rect(xp - 5, yt - hpz, 10, hpz); p.stroke(COL.wall); p.strokeWeight(2); p.line(xp - 6, yt, xp - 6, H * 0.04); p.line(xp + 6, yt, xp + 6, H * 0.04);
          if (i === 1) { const h0 = E('pz0', (secs[0].piezo || 0) * H * 0.4 + 40); dim(xp + 30, yc - D(secs[0]) / 2 - h0, yt - hpz, 'Δh'); dash(x0 + seg / 2, yc - D(secs[0]) / 2 - h0, xp + 30, yc - D(secs[0]) / 2 - h0); }
        } else if (!s.noPress && q.p !== undefined) {
          const hcol = 18 + (H * 0.36) * (q.p - pmin) / (pmax - pmin); const hh = E('h' + i, hcol); const xp = (a + b) / 2; const yt = yc - lift - d / 2;
          p.noStroke(); p.fill(COL.red); p.rect(xp - 7, yt - hh, 14, hh); p.stroke(COL.wall); p.strokeWeight(1); p.noFill(); p.rect(xp - 7, yt - H * 0.4 - 18, 14, H * 0.4 + 18);
          txt('p = ' + kpa(q.p), xp + 14, yt - hh, 12, p.LEFT, COL.red, p.BOLD);
        }
      }
      if (s.outlet) { const q = secs[n - 1]; const d = D(q); for (let k = 0; k < 6; k++) { const ph = (t * 2 + k / 6) % 1; p.noStroke(); p.fill(COL.waterD); p.circle(x1 + ph * (W - x1), yc + (k - 2.5) * d / 7, 4); } txt('P_atm', x1 + 25, yc - d - 6, 11); }
      if (s.sudden) { p.noFill(); p.stroke(COL.waterD); p.strokeWeight(1.2); const a = x0 + seg; for (const sg of [-1, 1]) p.arc(a + 22, yc + sg * D(secs[1]) * 0.33, 30, 22, t * 3, t * 3 + 4.5); txt('vorbulla → h_lok = ' + s.loss.toFixed(3) + ' m', a + 10, yc + D(secs[1]) / 2 + 40, 12, p.LEFT, '#444'); }
      txt(s.piezo ? 'Niveli në piezometra = lartësia e presionit p/ρg' : (s.noPress ? 'Pikat lëvizin më shpejt aty ku gypi është më i ngushtë' : 'Shtylla e kuqe tregon presionin në secilin seksion'), W * 0.04, 16, 12, p.LEFT, '#555');
    };

    S.vpipe = s => {
      const secs = s.secs; const cx = W * 0.38, yb = H * 0.92, yt = H * 0.06; const mid = (yb + yt) / 2;
      const d1 = H * 0.18, d2 = d1 * Math.sqrt(secs[1].d / secs[0].d) * Math.sqrt(secs[1].d / secs[0].d) ** 0;
      const dd2 = d1 * secs[1].d / secs[0].d;
      p.noStroke(); p.fill(COL.water); p.rect(cx - d1 / 2, mid + 20, d1, yb - mid - 20); p.quad(cx - d1 / 2, mid + 20, cx + d1 / 2, mid + 20, cx + dd2 / 2, mid - 20, cx - dd2 / 2, mid - 20); p.rect(cx - dd2 / 2, yt, dd2, mid - 20 - yt);
      p.stroke(COL.wall); p.strokeWeight(2.5);
      for (const sg of [-1, 1]) { p.line(cx + sg * d1 / 2, yb, cx + sg * d1 / 2, mid + 20); p.line(cx + sg * d1 / 2, mid + 20, cx + sg * dd2 / 2, mid - 20); p.line(cx + sg * dd2 / 2, mid - 20, cx + sg * dd2 / 2, yt); }
      if (!parts.v) parts.v = Array.from({ length: 30 }, () => ({ y: Math.random(), x: Math.random() - 0.5 }));
      p.noStroke(); p.fill(COL.waterD);
      for (const q of parts.v) { const yy = yb - q.y * (yb - yt); const w = yy > mid ? d1 : dd2; q.y += (yy > mid ? 0.004 : 0.016); if (q.y > 1) { q.y = 0; q.x = Math.random() - 0.5; } p.circle(cx + q.x * w * 0.8, yy, 4); }
      const y1 = yb - (yb - mid) * 0.45, y2 = yt + (mid - yt) * 0.45;
      for (const [y, q, sec] of [[y1, secs[0], '1'], [y2, secs[1], '2']]) { dash(cx - d1, y, cx + d1 / 2 + 20, y); txt(sec + ':  v = ' + q.v.toFixed(1) + ' m/s,  p = ' + kpa(q.p), cx + d1 / 2 + 26, y, 13, p.LEFT, COL.red, p.BOLD); }
      dim(cx - d1 - 10, y2, y1, 'z = ' + secs[1].z + ' m', -1);
    };

    S.jet = s => {
      const gy = H * 0.92;
      if (s.mode === 'orifice' || s.mode === 'pressurized') {
        const sc = (H * 0.78) / Math.max(s.h + s.y + 0.6, 1); const tx = W * 0.08, tw = W * 0.24;
        const yo = gy - s.y * sc, ys = yo - s.h * sc;
        if (s.y > 0.05) { p.fill('#ddd'); p.stroke(COL.wall); p.strokeWeight(1.5); p.rect(tx - 6, yo + 20, tw + 12, gy - yo - 20); }
        p.noStroke(); p.fill(COL.water); p.rect(tx, ys, tw, yo + 20 - ys);
        tankOutline(tx, ys - (s.mode === 'pressurized' ? 40 : 30), tw, yo + 20 - ys + (s.mode === 'pressurized' ? 40 : 30), s.mode === 'pressurized');
        if (s.mode === 'pressurized') { p.noStroke(); p.fill(COL.air); p.rect(tx + 2, ys - 38, tw - 4, 36); gauge(tx + tw * 0.3, ys - 62, 14, s.pm / 200, 'p_m = ' + s.pm + ' kPa'); }
        dim(tx - 14, ys, yo, 'h', -1); dash(tx, yo, tx + tw, yo);
        if (s.y > 0.05) dim(tx + tw + 14, yo, gy, 'y', 1);
        // trajectory
        const v = s.v; const T_ = Math.sqrt(2 * s.y / 9.81); const xEnd = v * T_;
        p.noFill(); p.stroke(COL.waterD); p.strokeWeight(5); p.drawingContext.globalAlpha = 0.45; p.beginShape();
        for (let k = 0; k <= 30; k++) { const tt = T_ * k / 30; p.vertex(tx + tw + v * tt * sc, yo + 0.5 * 9.81 * tt * tt * sc); } p.endShape(); p.drawingContext.globalAlpha = 1;
        p.noStroke(); p.fill(COL.waterD);
        for (let k = 0; k < 8; k++) { const ph = (t * 0.6 + k / 8) % 1; const tt = T_ * ph; p.circle(tx + tw + v * tt * sc, yo + 0.5 * 9.81 * tt * tt * sc, 5); }
        ground(W * 0.02, W * 0.98, gy);
        if (s.showX) { const xe = tx + tw + xEnd * sc; p.stroke('#555'); p.strokeWeight(1); p.line(tx + tw, gy + 14, xe, gy + 14); txt('x = ' + s.showX.toFixed(2) + ' m', (tx + tw + xe) / 2, gy + 24, 12); }
        txt('v = √(2gh' + (s.mode === 'pressurized' ? ' + 2p_m/ρ' : '') + ') = ' + v.toFixed(2) + ' m/s', W * 0.55, H * 0.12, 15, p.LEFT, COL.red, p.BOLD);
        return;
      }
      if (s.mode === 'fountain' || s.mode === 'syringe') {
        const cx = W * 0.42; const base = s.mode === 'syringe' ? H * 0.62 : H * 0.84; const sc = (base - H * 0.08) / Math.max(s.hm, 0.1);
        if (s.mode === 'syringe') {
          const D = 46; p.noStroke(); p.fill(COL.water); p.rect(cx - D / 2, base + 22, D, 60); p.noFill(); p.stroke('#555'); p.strokeWeight(2); p.rect(cx - D / 2, base + 22, D, 120, 3);
          const pl = base + 82 + 4 * Math.sin(t * 4); p.fill('#444'); p.noStroke(); p.rect(cx - D / 2 + 2, pl, D - 4, 10); p.fill('#bbb'); p.rect(cx - 3, pl + 10, 6, H - pl - 16);
          p.stroke('#888'); p.strokeWeight(2.5); p.line(cx, base + 22, cx, base); arrow(cx, H - 2, cx, H - 26, COL.wall, 2); txt('F = ' + s.F + ' N', cx + 14, H - 14, 12, p.LEFT);
        } else { p.fill(COL.water); p.stroke(COL.wall); p.strokeWeight(2); p.rect(cx - 70, base, 140, 24); p.rect(cx - 8, base - 26, 16, 26); }
        const top = base - s.hm * sc;
        for (let k = 0; k < 14; k++) { const ph = (t * 0.5 + k / 14) % 1; const T_ = 2 * s.v / 9.81; const tt = ph * T_; const yy = base - (s.v * tt - 0.5 * 9.81 * tt * tt) * sc; p.noStroke(); p.fill(COL.waterD); p.circle(cx + (k % 2 ? 2 : -2), yy, 5); }
        dash(cx - 120, top, cx + 30, top); dim(cx - 110, top, base, 'h = ' + s.hm.toFixed(2) + ' m', -1);
        txt('v = ' + s.v.toFixed(2) + ' m/s', W * 0.6, H * 0.45, 15, p.LEFT, COL.red, p.BOLD);
        txt('h = v²/2g', W * 0.6, H * 0.53, 13, p.LEFT, '#555');
        return;
      }
      if (s.mode === 'fountain2') {
        const cx = W * 0.3, sc = (H * 0.7) / 4; const yC = gy - 10;
        p.noStroke(); p.fill(COL.water); p.rect(cx - 14, gy - 3.6 * sc, 28, 3.6 * sc);
        p.stroke(COL.wall); p.strokeWeight(2.5); p.line(cx - 14, gy, cx - 14, gy - 3.6 * sc); p.line(cx + 14, gy, cx + 14, gy - 3.6 * sc); p.line(cx - 14, gy - 3.6 * sc, cx + 14, gy - 3.6 * sc);
        for (const [z, v, lab] of [[s.za, s.vA, 'A'], [s.zb, s.vB, 'B']]) {
          const yo = gy - z * sc; p.noStroke(); p.fill(COL.water); p.rect(cx + 14, yo - 4, 24, 8); txt(lab, cx + 44, yo - 14, 13, p.LEFT, '#222', p.BOLD);
          for (let k = 0; k < 10; k++) { const ph = (t * 0.7 + k / 10) % 1; const tt = ph * 0.9; const xx = cx + 38 + v * tt * sc * 0.25, yy = yo + 0.5 * 9.81 * tt * tt * sc * 0.25; if (yy < gy) { p.fill(COL.waterD); p.circle(xx, yy, 4); } }
          txt('v_' + lab + ' = ' + v.toFixed(2) + ' m/s', W * 0.62, yo, 13, p.LEFT, COL.red, p.BOLD);
        }
        txt('C', cx - 30, gy - 14, 13, p.CENTER, '#222', p.BOLD); ground(W * 0.02, W * 0.98, gy);
      }
    };

    S.siphon = s => {
      const sc = (H * 0.8) / (s.H + s.zb + 0.5); const lake = H * 0.08 + s.zb * sc + 10; const yB = lake - s.zb * sc, yC = lake + s.H * sc;
      const xl = W * 0.2, xr = W * 0.46;
      p.noStroke(); p.fill(COL.water); p.rect(W * 0.02, lake, xl + 40 - W * 0.02, H - lake);
      p.stroke(COL.waterD); p.strokeWeight(1.5); p.line(W * 0.02, lake, xl + 40, lake);
      p.noFill(); p.stroke(s.cav ? '#E07A7A' : COL.water); p.strokeWeight(12); p.beginShape(); p.vertex(xl, H * 0.97); p.vertex(xl, yB + 20); p.bezierVertex(xl, yB - 10, xl, yB - 10, xl + 30, yB - 10); p.vertex(xr - 30, yB - 10); p.bezierVertex(xr, yB - 10, xr, yB - 10, xr, yB + 20); p.vertex(xr, yC); p.endShape();
      const path = u => { if (u < 0.4) return [xl, H * 0.97 - (H * 0.97 - yB) * u / 0.4]; if (u < 0.55) return [xl + (xr - xl) * (u - 0.4) / 0.15, yB - 10]; return [xr, yB + (yC - yB) * (u - 0.55) / 0.45]; };
      p.noStroke(); p.fill(COL.waterD); for (let k = 0; k < 16; k++) { const [x, y] = path(((t * 0.12 * s.v) + k / 16) % 1); p.circle(x, y, 4); }
      for (let k = 0; k < 6; k++) { const ph = (t * 1.5 + k / 6) % 1; p.circle(xr + (k - 3) * 1.5, yC + ph * 40, 4); }
      txt('B', (xl + xr) / 2, yB - 28, 14, p.CENTER, '#222', p.BOLD); txt('C', xr + 14, yC, 14, p.LEFT, '#222', p.BOLD); txt('A', W * 0.05, lake + 16, 14, p.LEFT, '#222', p.BOLD);
      dash(xl, lake, W * 0.62, lake); dash((xl + xr) / 2, yB - 10, W * 0.62, yB - 10); dash(xr, yC, W * 0.62, yC);
      dim(W * 0.6, yB - 10, lake, (s.lb || 'z_B') + ' = ' + s.zb.toFixed(1) + ' m'); dim(W * 0.6, lake, yC, (s.lh || 'H') + ' = ' + s.H.toFixed(2) + ' m');
      txt('v = ' + s.v.toFixed(2) + ' m/s', W * 0.74, H * 0.3, 14, p.LEFT, '#222', p.BOLD);
      txt('P_B = ' + kpa(s.pB) + ' (abs)', W * 0.74, H * 0.38, 14, p.LEFT, s.cav ? '#C00' : COL.red, p.BOLD);
      if (s.cav) { txt('KAVITACION!', W * 0.74, H * 0.47, 15, p.LEFT, '#C00', p.BOLD); for (let k = 0; k < 6; k++) { p.noFill(); p.stroke('#fff'); p.strokeWeight(1.5); p.circle((xl + xr) / 2 + 20 * Math.sin(t * 3 + k), yB - 10 + 3 * Math.cos(t * 4 + k), 4); } }
    };

    S.venturi = s => {
      const yc = H * (s.man === 'piezo' ? 0.72 : 0.3), D1 = H * 0.2, D2 = D1 / 2; const xs = [W * 0.04, W * 0.3, W * 0.44, W * 0.54, W * 0.85, W * 0.97];
      p.noStroke(); p.fill(COL.water);
      p.beginShape(); p.vertex(xs[0], yc - D1 / 2); p.vertex(xs[1], yc - D1 / 2); p.vertex(xs[2], yc - D2 / 2); p.vertex(xs[3], yc - D2 / 2); p.vertex(xs[4], yc - D1 / 2); p.vertex(xs[5], yc - D1 / 2);
      p.vertex(xs[5], yc + D1 / 2); p.vertex(xs[4], yc + D1 / 2); p.vertex(xs[3], yc + D2 / 2); p.vertex(xs[2], yc + D2 / 2); p.vertex(xs[1], yc + D1 / 2); p.vertex(xs[0], yc + D1 / 2); p.endShape(p.CLOSE);
      p.stroke(COL.wall); p.strokeWeight(2.5); for (const sg of [-1, 1]) { p.beginShape(); p.noFill(); p.vertex(xs[0], yc + sg * D1 / 2); p.vertex(xs[1], yc + sg * D1 / 2); p.vertex(xs[2], yc + sg * D2 / 2); p.vertex(xs[3], yc + sg * D2 / 2); p.vertex(xs[4], yc + sg * D1 / 2); p.vertex(xs[5], yc + sg * D1 / 2); p.endShape(); }
      if (!parts.vt) parts.vt = Array.from({ length: 30 }, () => ({ x: Math.random(), y: Math.random() - 0.5 }));
      p.noStroke(); p.fill(COL.waterD);
      for (const q of parts.vt) { const x = xs[0] + q.x * (xs[5] - xs[0]); let w = D1; if (x > xs[1] && x < xs[2]) w = D1 + (D2 - D1) * (x - xs[1]) / (xs[2] - xs[1]); else if (x >= xs[2] && x <= xs[3]) w = D2; else if (x > xs[3] && x < xs[4]) w = D2 + (D1 - D2) * (x - xs[3]) / (xs[4] - xs[3]); q.x += 0.0025 * (D1 / w) ** 2; if (q.x > 1) { q.x = 0; q.y = Math.random() - 0.5; } p.circle(x, yc + q.y * w * 0.8, 4); }
      const x1 = (xs[0] + xs[1]) / 2, x2 = (xs[2] + xs[3]) / 2;
      txt('1', x1, yc + D1 / 2 + 16, 13, p.CENTER, '#222', p.BOLD); txt('2', x2, yc + D2 / 2 + 16, 13, p.CENTER, '#222', p.BOLD);
      txt('v₂ = ' + s.v2.toFixed(2) + ' m/s', W * 0.62, s.man === 'piezo' ? yc + D1 / 2 + 26 : yc - D1 / 2 - 14, 14, p.LEFT, COL.red, p.BOLD);
      if (s.man === 'piezo') {
        const dh = E('dh', Math.min(s.dh * 220, H * 0.45)); const b2 = yc - D2 / 2 - 30; const b1 = b2 - dh;
        p.noStroke(); p.fill(COL.water); p.rect(x1 - 5, b1, 10, yc - D1 / 2 - b1); p.rect(x2 - 5, b2, 10, yc - D2 / 2 - b2);
        p.stroke(COL.wall); p.strokeWeight(2); for (const [x, yy] of [[x1, yc - D1 / 2], [x2, yc - D2 / 2]]) { p.line(x - 6, yy, x - 6, 6); p.line(x + 6, yy, x + 6, 6); }
        dash(x1, b1, W * 0.6, b1); dash(x2, b2, W * 0.6, b2); dim(W * 0.58, b1, b2, 'Δh'); return;
      }
      const r = (x2 - x1) / 2, top1 = yc + D1 / 2, top2 = yc + D2 / 2, bot = H - r - 14, wt = 12, cx = (x1 + x2) / 2;
      const dh = E('dh', Math.min(s.dh * 600, (bot - top1) * 0.7)); const mid = (bot + top1) / 2 + 10; const lL = mid + dh / 2, lR = mid - dh / 2;
      p.noStroke(); p.fill(COL.water); p.rect(x1 - wt / 2, top1, wt, lL - top1); p.rect(x2 - wt / 2, top2, wt, lR - top2);
      p.fill(COL.hg); p.rect(x1 - wt / 2, lL, wt, bot - lL); p.rect(x2 - wt / 2, lR, wt, bot - lR);
      p.noFill(); p.stroke(COL.hg); p.strokeWeight(wt); p.arc(cx, bot, 2 * r, 2 * r, 0, p.PI);
      p.stroke(COL.wall); p.strokeWeight(2); p.arc(cx, bot, 2 * r + wt, 2 * r + wt, 0, p.PI); p.arc(cx, bot, 2 * r - wt, 2 * r - wt, 0, p.PI);
      p.line(x1 - wt / 2, top1, x1 - wt / 2, bot); p.line(x1 + wt / 2, top1, x1 + wt / 2, bot); p.line(x2 - wt / 2, top2, x2 - wt / 2, bot); p.line(x2 + wt / 2, top2, x2 + wt / 2, bot);
      dash(x1, lL, x2 + 60, lL); dash(x2, lR, x2 + 60, lR); dim(x2 + 55, lR, lL, 'Δh = ' + (s.dh * 1000).toFixed(0) + ' mm');
    };

    S.press = s => {
      const yb = H * 0.88, sx = W * 0.12, sw = Math.max(18, W * 0.1 * Math.sqrt(s.d1 / 50) * 0.8), bw = Math.min(W * 0.42, sw * s.d2 / s.d1 * 0.6 + 60), bx = W * 0.48;
      const dzp = s.dz ? Math.min(H * 0.3, s.dz * 60) : 0;
      const amp = 22; const ph = (Math.sin(t * 1.5) + 1) / 2; const ys = H * 0.3 + amp * ph - dzp * 0, yB = H * 0.42 + dzp - amp * ph * (sw / bw) ** 2;
      p.noStroke(); p.fill(COL.oil); p.rect(sx, ys + 10, sw, yb - ys - 10); p.rect(bx, yB + 14, bw, yb - yB - 14); p.rect(sx + sw, yb - 40, bx - sx - sw, 40);
      p.stroke(COL.wall); p.strokeWeight(2.5); p.noFill();
      p.line(sx, H * 0.18, sx, yb); p.line(sx, yb, bx + bw, yb); p.line(bx + bw, yb, bx + bw, H * 0.3 + dzp);
      p.line(sx + sw, H * 0.18, sx + sw, yb - 40); p.line(sx + sw, yb - 40, bx, yb - 40); p.line(bx, yb - 40, bx, H * 0.3 + dzp);
      p.fill('#666'); p.noStroke(); p.rect(sx + 2, ys, sw - 4, 10); p.rect(bx + 2, yB, bw - 4, 14);
      arrow(sx + sw / 2, ys - 50, sx + sw / 2, ys - 2, COL.red, 3, 11); txt('F₁ = ' + s.F1.toFixed(0) + ' N', sx + sw / 2, ys - 60, 13, p.CENTER, COL.red, p.BOLD);
      const fl = Math.min(90, 20 + 70 * Math.min(1, s.F2 / 20000)); arrow(bx + bw / 2, yB - 2, bx + bw / 2, yB - fl, COL.red, 4, 13); txt('F₂ = ' + (s.F2 >= 1000 ? (s.F2 / 1000).toFixed(2) + ' kN' : s.F2.toFixed(0) + ' N'), bx + bw / 2, yB - fl - 12, 14, p.CENTER, COL.red, p.BOLD);
      txt('d₁ = ' + s.d1.toFixed(0) + ' mm', sx + sw / 2, yb + 16, 12); txt('d₂ = ' + s.d2.toFixed(0) + ' mm', bx + bw / 2, yb + 16, 12);
      if (s.dz) { dash(sx + sw, ys + 10, bx - 10, ys + 10); dim(bx - 18, ys + 10, yB + 14, 'Δz', -1); }
      txt('p = F₁/A₁ njësoj kudo (Paskal)', W * 0.04, 16, 12, p.LEFT, '#555');
    };

    S.barometer = s => {
      const base = H * 0.9, sc1 = (H * 0.7) / 0.8; const hh = E('hh', s.hh * sc1);
      const cx = W * 0.25;
      p.noStroke(); p.fill(COL.hg); p.rect(cx - 90, base - 30, 180, 30); p.stroke(COL.wall); p.strokeWeight(2.5); p.noFill(); p.line(cx - 90, base - 50, cx - 90, base); p.line(cx - 90, base, cx + 90, base); p.line(cx + 90, base, cx + 90, base - 50);
      p.noStroke(); p.fill(COL.hg); p.rect(cx - 8, base - 30 - hh, 16, hh); p.stroke(COL.wall); p.strokeWeight(2); p.line(cx - 9, base - 10, cx - 9, H * 0.04); p.line(cx + 9, base - 10, cx + 9, H * 0.04); p.line(cx - 9, H * 0.04, cx + 9, H * 0.04);
      dim(cx + 40, base - 30 - hh, base - 30, 'h_Hg = ' + (s.hh * 1000).toFixed(0) + ' mm'); txt('vakuum', cx + 14, H * 0.07, 11, p.LEFT, '#666');
      const cx2 = W * 0.68, sc2 = (H * 0.7) / 11; const hw = E('hw', s.hw * sc2);
      p.noStroke(); p.fill(COL.water); p.rect(cx2 - 90, base - 30, 180, 30); p.stroke(COL.wall); p.strokeWeight(2.5); p.noFill(); p.line(cx2 - 90, base - 50, cx2 - 90, base); p.line(cx2 - 90, base, cx2 + 90, base); p.line(cx2 + 90, base, cx2 + 90, base - 50);
      p.noStroke(); p.fill(COL.water); p.rect(cx2 - 8, base - 30 - hw, 16, hw); p.stroke(COL.wall); p.strokeWeight(2); p.line(cx2 - 9, base - 10, cx2 - 9, H * 0.04); p.line(cx2 + 9, base - 10, cx2 + 9, H * 0.04);
      dim(cx2 + 40, base - 30 - hw, base - 30, 'h_u = ' + s.hw.toFixed(2) + ' m'); txt('(shkalla 1:13.6)', cx2, base + 14, 11, p.CENTER, '#666');
    };

    S.gauges = s => {
      gauge(W * 0.2, H * 0.35, Math.min(70, W * 0.11), s.pm / 400, 'Goma: ' + (s.pm / 100).toFixed(2) + ' bar (mbipresion)');
      gauge(W * 0.5, H * 0.35, Math.min(70, W * 0.11), s.pv / 100, 'Ena: ' + s.pv.toFixed(0) + ' kPa vakuum');
      const x0 = W * 0.06, x1 = W * 0.94, y = H * 0.78; const X = v => x0 + (x1 - x0) * v / 400;
      p.stroke('#444'); p.strokeWeight(2); p.line(x0, y, x1, y); for (let v = 0; v <= 400; v += 50) { p.line(X(v), y - 5, X(v), y + 5); txt(v, X(v), y + 16, 11, p.CENTER, '#666'); }
      txt('kPa (absolut)', x1, y + 32, 11, p.RIGHT, '#666');
      const mark = (v, lab, c, up) => { p.noStroke(); p.fill(c); p.circle(X(v), y, 10); txt(lab, X(v), y + (up ? -22 : 44), 12, p.CENTER, c, p.BOLD); };
      mark(0, '0', '#333', false); mark(s.pa, 'P_atm = ' + s.pa, '#2E7FB8', true); mark(s.a1, 'goma ' + s.a1.toFixed(0), COL.red, true); mark(s.a2, 'ena ' + s.a2.toFixed(0), '#7A4BC4', false);
    };

    S.system = s => {
      const gy = H * 0.9; const bx = W * 0.74, bw = W * 0.2;
      // schematic
      const lx = W * 0.04, lw = W * 0.16; const v = s.v;
      if (s.mode === 'pumpline') {
        pipeH(W * 0.04, W * 0.66, H * 0.6, 22); flowDots('p', W * 0.04, W * 0.66, H * 0.6, 22, 1, 1);
        p.stroke(COL.wall); p.strokeWeight(2); p.fill(255); p.circle(W * 0.35, H * 0.6, 40); p.noFill(); p.triangle(W * 0.35 - 10, H * 0.6 + 9, W * 0.35 + 10, H * 0.6 + 9, W * 0.35, H * 0.6 - 11);
        txt('A', W * 0.08, H * 0.5, 14, p.CENTER, '#222', p.BOLD); txt('B', W * 0.62, H * 0.5, 14, p.CENTER, '#222', p.BOLD); txt('Pompa', W * 0.35, H * 0.72, 12);
      } else {
        const lowTop = s.mode === 'gravity' || s.mode === 'turbine' ? H * 0.2 : H * 0.62; const lowLev = lowTop + 20;
        p.noStroke(); p.fill(COL.water); p.rect(lx, lowLev, lw, gy - lowLev - (s.mode === 'gravity' || s.mode === 'turbine' ? H * 0.38 : 0)); tankOutline(lx, lowTop, lw, (s.mode === 'gravity' || s.mode === 'turbine' ? H * 0.32 : gy - lowTop), false);
        txt('A', lx + lw / 2, lowTop - 10, 14, p.CENTER, '#222', p.BOLD);
        const rx = W * 0.5, rw = W * 0.16;
        if (s.mode === 'pumpfree') {
          const py = gy - 12; pipeH(lx + lw, W * 0.4, py, 12); p.stroke(COL.wall); p.strokeWeight(2); p.fill(255); p.circle(W * 0.3, py, 28); txt('P', W * 0.3, py, 12, p.CENTER, '#222', p.BOLD);
          p.noStroke(); p.fill(COL.water); p.rect(W * 0.4 - 6, H * 0.12, 12, py - H * 0.12); p.rect(W * 0.4, H * 0.12 - 6, W * 0.12, 12);
          p.stroke(COL.wall); p.strokeWeight(2.5); p.line(W * 0.4 - 6, py + 6, W * 0.4 - 6, H * 0.12 - 6); p.line(W * 0.4 + 6, py - 6, W * 0.4 + 6, H * 0.12 + 6); p.line(W * 0.4 - 6, H * 0.12 - 6, W * 0.52, H * 0.12 - 6); p.line(W * 0.4 + 6, H * 0.12 + 6, W * 0.52, H * 0.12 + 6);
          for (let k = 0; k < 8; k++) { const ph = (t + k / 8) % 1; p.noStroke(); p.fill(COL.waterD); p.circle(W * 0.52 + ph * 40, H * 0.12 + ph * ph * 50, 4); }
          txt('B', W * 0.52, H * 0.12 - 20, 14, p.CENTER, '#222', p.BOLD);
          for (let k = 0; k < 10; k++) { const ph = (t * 0.5 * Math.min(2, v / 3) + k / 10) % 1; p.noStroke(); p.fill(COL.waterD); p.circle(W * 0.4, py - ph * (py - H * 0.12), 4); }
        } else {
          const hiTop = s.mode === 'pump2' ? H * 0.12 : H * 0.62; const hiLev = hiTop + 20;
          p.noStroke(); p.fill(COL.water); p.rect(rx, hiLev, rw, (s.mode === 'pump2' ? H * 0.22 : gy - hiLev)); tankOutline(rx, hiTop, rw, s.mode === 'pump2' ? H * 0.24 : gy - hiTop, false);
          txt('B', rx + rw / 2, hiTop - 10, 14, p.CENTER, '#222', p.BOLD);
          const y1 = s.mode === 'pump2' ? gy - 12 : lowTop + H * 0.28, y2 = s.mode === 'pump2' ? hiTop + H * 0.2 : gy - 14;
          p.stroke(COL.water); p.strokeWeight(10); p.noFill(); p.beginShape(); p.vertex(lx + lw, y1); p.vertex(W * 0.4, y1); p.vertex(W * 0.4, y2); p.vertex(rx, y2); p.endShape();
          for (let k = 0; k < 14; k++) { const u = (t * 0.25 + k / 14) % 1; let x, y; if (u < 0.4) { x = lx + lw + (W * 0.4 - lx - lw) * u / 0.4; y = y1; } else if (u < 0.6) { x = W * 0.4; y = y1 + (y2 - y1) * (u - 0.4) / 0.2; } else { x = W * 0.4 + (rx - W * 0.4) * (u - 0.6) / 0.4; y = y2; } p.noStroke(); p.fill(COL.waterD); p.circle(x, y, 4); }
          if (s.mode !== 'gravity') { const cy = s.mode === 'pump2' ? y1 : (y1 + y2) / 2; p.stroke(COL.wall); p.strokeWeight(2); p.fill(255); p.circle(W * 0.4, cy, 30); txt(s.mode === 'turbine' ? 'T' : 'P', W * 0.4, cy, 13, p.CENTER, '#222', p.BOLD); }
        }
      }
      // energy bar
      const top = H * 0.1, bot = gy; const tot = Math.max(s.total, ...s.bars.map(b => Math.abs(b[1])), 0.1);
      const sc = (bot - top) / (tot * 1.15);
      txt(s.mode === 'turbine' || s.mode === 'gravity' ? 'Δz = ' + s.total.toFixed(2) + ' m' : 'h_p = ' + s.total.toFixed(2) + ' m', bx + bw / 2, top - 4, 14, p.CENTER, COL.red, p.BOLD);
      let y = bot; const cols = ['#C94A4A', '#E8A33D', '#3B8BC4', '#6BAF5B', '#8A6BC4'];
      let ly = bot + 4;
      s.bars.forEach((b, i) => { const hh = E('b' + i, b[1] * sc); p.noStroke(); p.fill(cols[i % cols.length]);
        if (hh >= 0) { p.rect(bx, y - hh, bw * 0.55, hh); y -= hh; }
        else { p.rect(bx + bw * 0.08, y, bw * 0.4, -hh); p.stroke('#fff'); p.strokeWeight(1); for (let k = 4; k < -hh; k += 6) p.line(bx + bw * 0.08, y + k, bx + bw * 0.48, y + k); y -= hh; }
        ly = Math.min(ly - 0, y + (hh >= 0 ? hh / 2 : hh / 2));
        if (hh >= 0) txt(b[0] + ' = ' + b[1].toFixed(2) + ' m', bx + bw * 0.58, Math.max(top + 8, Math.min(bot - 6, y + hh / 2)), 11, p.LEFT, '#222'); else txt(b[0] + ' = ' + b[1].toFixed(2) + ' m', bx - 12, y + hh / 2, 11, p.RIGHT, '#222'); });
      p.noFill(); p.stroke('#333'); p.strokeWeight(1); p.line(bx - 6, bot, bx - 6, bot - s.total * sc); p.line(bx - 10, bot - s.total * sc, bx + bw * 0.6, bot - s.total * sc);
    };

    S.sankey = s => {
      const x0 = W * 0.08, x1 = W * 0.92, y = H * 0.25, hmax = H * 0.5; const k = hmax / s.Pe;
      const stages = [['Elektrike P_e', s.Pe], ['Boshti P_b', s.Pb], ['Hidraulike P_h', s.Ph]]; const seg = (x1 - x0) / 3;
      stages.forEach((st, i) => { const h = E('s' + i, st[1] * k); const x = x0 + i * seg; p.noStroke(); p.fill(['#8A6BC4', '#E8A33D', '#3B8BC4'][i]); p.rect(x, y, seg * 0.55, h); txt(st[0], x + seg * 0.27, y - 14, 12, p.CENTER, '#222', p.BOLD); txt((st[1] / 1000).toFixed(2) + ' kW', x + seg * 0.27, y + h / 2, 13, p.CENTER, '#fff', p.BOLD);
        if (i < 2) { const lost = st[1] - stages[i + 1][1]; const hl = lost * k; p.fill('#ddd'); p.rect(x + seg * 0.55, y + st[1] * k - hl, seg * 0.45, hl); txt('humbje ' + (lost / 1000).toFixed(2) + ' kW', x + seg * 0.78, y + st[1] * k + 14, 11, p.CENTER, '#666'); } });
      const ph = (t * 0.3) % 1; p.fill(COL.red); p.noStroke(); p.circle(x0 + ph * (x1 - x0), y - 34, 8);
    };

    S.losspipe = s => {
      const yc = H * 0.72, d = H * 0.12; const fl = s.fluid === 'mazut' ? COL.mazut : s.fluid === 'oil' ? COL.oil : COL.water;
      pipeH(W * 0.04, W * 0.96, yc, d, fl); flowDots('a', W * 0.04, W * 0.96, yc, d, 1, 1, 18, '#555');
      const hTop = H * 0.12, drop = Math.min(H * 0.4, 30 + s.hf * 12); const yL = hTop, yR = hTop + E('drop', drop);
      p.stroke(COL.red); p.strokeWeight(2.5); p.line(W * 0.04, yL, W * 0.96, yR); txt('vija piezometrike', W * 0.5, (yL + yR) / 2 - 14, 12, p.CENTER, COL.red);
      dash(W * 0.96, yL, W * 0.8, yL); dim(W * 0.94, yL, yR, 'h_gjat = ' + s.hf.toFixed(2) + ' m', -1);
      for (const fr of [0.2, 0.5, 0.8]) { const x = W * 0.04 + fr * W * 0.92; const yy = yL + (yR - yL) * (x - W * 0.04) / (W * 0.92); p.noStroke(); p.fill(COL.water); p.rect(x - 4, yy, 8, yc - d / 2 - yy); p.stroke('#555'); p.strokeWeight(1); p.noFill(); p.rect(x - 5, hTop - 10, 10, yc - d / 2 - hTop + 10); }
      if (s.gauges) { txt('p₁ = ' + s.gauges[0].toFixed(1) + ' kPa', W * 0.08, yc + d / 2 + 20, 12, p.LEFT); txt('p₂ = ' + s.gauges[1].toFixed(1) + ' kPa', W * 0.92, yc + d / 2 + 20, 12, p.RIGHT); }
      txt('L = ' + s.L + ' m,  v = ' + s.v.toFixed(3) + ' m/s', W * 0.5, yc + d / 2 + 20, 12, p.CENTER, '#333');
    };

    S.wing = s => {
      const cx = W * 0.42, cy = H * 0.52, C = Math.min(W * 0.5, 360), al = 0.09;
      const prof = []; for (let i = 0; i <= 40; i++) { const x = (1 - Math.cos(Math.PI * i / 40)) / 2; const yt = 0.6 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4); const yc = x < 0.4 ? 0.25 * (0.8 * x - x * x) : 0.111 * (0.2 + 0.8 * x - x * x); prof.push([x, yc + yt, yc - yt]); }
      const tr = (x, y) => [cx - C / 2 + C * (x * Math.cos(al) + y * Math.sin(al)), cy - C * (-x * Math.sin(al) + y * Math.cos(al))];
      for (let k = 0; k < 4; k++) { const up = k < 2, y0 = up ? cy - 70 - 26 * k : cy + 50 + 26 * (k - 2); p.noFill(); p.stroke('#7FB2D8'); p.strokeWeight(1.2); p.beginShape(); for (let x = 0; x <= W; x += 10) { const b = Math.exp(-(((x - cx) / (C * 0.55)) ** 2)); p.vertex(x, y0 + (up ? -22 : 6) * b); } p.endShape();
        const sp = (up ? s.vs : s.vp) / 60; p.noStroke(); p.fill(COL.waterD); for (let j = 0; j < 7; j++) { const x = ((t * 80 * sp + j * W / 7) % W); const b = Math.exp(-(((x - cx) / (C * 0.55)) ** 2)); p.circle(x, y0 + (up ? -22 : 6) * b, 4); } }
      p.stroke(COL.wall); p.strokeWeight(2); p.fill('#D9DDE1'); p.beginShape(); for (const q of prof) p.vertex(...tr(q[0], q[1])); for (let i = prof.length - 1; i >= 0; i--) p.vertex(...tr(prof[i][0], prof[i][2])); p.endShape(p.CLOSE);
      const [fx0, fy0] = tr(0.35, 0.05); const kF = H * 0.3 / Math.max(s.F, s.G);
      arrow(fx0, fy0, fx0, fy0 - E('F', s.F * kF), COL.red, 3, 12); txt('F = ' + (s.F / 1000).toFixed(2) + ' kN', fx0 + 10, fy0 - s.F * kF + 10, 13, p.LEFT, COL.red, p.BOLD);
      arrow(fx0 + 40, fy0 + 10, fx0 + 40, fy0 + 10 + s.G * kF, COL.wall, 3, 12); txt('G = ' + (s.G / 1000).toFixed(2) + ' kN', fx0 + 50, fy0 + s.G * kF, 13, p.LEFT);
      legend(['v_s = ' + s.vs + ' m/s (sipër)', 'v_p = ' + s.vp + ' m/s (poshtë)', s.F > s.G ? 'F > G: aeroplani ngrihet' : 'F < G: aeroplani nuk mbahet']);
    };

    S.spray = s => {
      const bx = W * 0.5, bw = W * 0.26, by = H * 0.42, bb = H * 0.95, k = (bb - by) * 0.045;
      const ys = by + (bb - by) * 0.35, xt = bx + bw * 0.45, ytip = ys - s.h * k;
      p.noStroke(); p.fill('#E6D6F0'); p.rect(bx, ys, bw, bb - ys); p.noFill(); p.stroke(COL.wall); p.strokeWeight(2.5); p.rect(bx, by, bw, bb - by, 14, 14, 0, 0);
      p.stroke(COL.wall); p.strokeWeight(1.5); p.line(xt - 4, bb - 8, xt - 4, ytip); p.line(xt + 4, bb - 8, xt + 4, ytip);
      const col = Math.min(s.hm, s.h + 0.3), hh = E('col', col * k); p.noStroke(); p.fill('#B98FD0'); p.rect(xt - 3, ys - hh, 6, hh + (bb - 8 - ys));
      const yn = ytip - 8, pulse = 1 - 0.15 * Math.max(0, Math.sin(t * 3)) * Math.min(1, s.F);
      p.fill('#C98A55'); p.stroke(COL.wall); p.strokeWeight(2); p.ellipse(W * 0.16, yn, W * 0.16 * pulse, H * 0.2 * pulse);
      p.noStroke(); p.fill(COL.air); p.rect(W * 0.24, yn - 6, xt - 6 - W * 0.24, 12); p.stroke(COL.wall); p.strokeWeight(2); p.line(W * 0.24, yn - 6, xt - 6, yn - 6); p.line(W * 0.24, yn + 6, xt - 6, yn + 6);
      arrow(W * 0.16, yn - H * 0.2, W * 0.16, yn - H * 0.11, COL.red, 3, 10); txt('F = ' + s.F.toFixed(2) + ' N', W * 0.16, yn - H * 0.23, 13, p.CENTER, COL.red, p.BOLD);
      if (!parts.air) parts.air = Array.from({ length: 14 }, () => ({ x: Math.random(), y: Math.random() - 0.5 }));
      p.noStroke(); p.fill(COL.waterD); for (const q of parts.air) { q.x += 0.004 + s.va / 4000; if (q.x > 1) { q.x = 0; q.y = Math.random() - 0.5; } p.circle(xt + q.x * W * 0.3, yn + q.y * (8 + 30 * q.x), 3); }
      if (s.hm > s.h) { p.fill('#8E5FB0'); for (let j = 0; j < 10; j++) { const u = ((t * 0.8 + j / 10) % 1); p.circle(xt + 10 + u * W * 0.3, yn + (j % 3 - 1) * 14 * u, 3); } }
      dash(bx + bw, ys, W * 0.92, ys); dash(xt + 6, ytip, W * 0.92, ytip); dim(W * 0.9, ytip, ys, 'h = ' + s.h.toFixed(1) + ' cm', -1);
      legend(['v_a = ' + s.va.toFixed(1) + ' m/s', 'h_max = ' + s.hm.toFixed(2) + ' cm', s.hm > s.h ? 'parfumi spërkatet' : 'parfumi nuk arrin majën'], 12, H * 0.72);
    };

    S.carb = s => {
      const yc = H * 0.3, R1 = H * 0.16, R2 = R1 / Math.sqrt(s.r), x1 = W * 0.28, x2 = W * 0.4, x3 = W * 0.52, x4 = W * 0.64;
      const sm = u => 3 * u * u - 2 * u ** 3, cl = u => Math.max(0, Math.min(1, u));
      const rr = x => R1 + (R2 - R1) * (sm(cl((x - x1) / (x2 - x1))) - sm(cl((x - x3) / (x4 - x3))));
      p.noStroke(); p.fill(COL.air); p.beginShape(); for (let x = 0; x <= W; x += 5) p.vertex(x, yc - rr(x)); for (let x = W; x >= 0; x -= 5) p.vertex(x, yc + rr(x)); p.endShape(p.CLOSE);
      p.noFill(); p.stroke(COL.wall); p.strokeWeight(2.5); p.beginShape(); for (let x = 0; x <= W; x += 5) p.vertex(x, yc - rr(x)); p.endShape(); p.beginShape(); for (let x = 0; x <= W; x += 5) p.vertex(x, yc + rr(x)); p.endShape();
      if (!parts.c) parts.c = Array.from({ length: 30 }, () => ({ x: Math.random() * W, y: Math.random() - 0.5 }));
      p.noStroke(); p.fill(COL.grey); for (const q of parts.c) { q.x += (0.6 + s.v1 * 0.12) * R1 / rr(q.x) * R1 / rr(q.x); if (q.x > W) { q.x = 0; q.y = Math.random() - 0.5; } p.circle(q.x, yc + q.y * 1.6 * rr(q.x), 3.5); }
      const xm = (x2 + x3) / 2, k = H * 0.045, yt = yc + R2, yf = yt + s.h * k, cb = Math.min(H * 0.97, yf + H * 0.2);
      p.noStroke(); p.fill(COL.oil); p.rect(W * 0.32, yf, W * 0.36, cb - yf); p.noFill(); p.stroke(COL.wall); p.strokeWeight(2.5); p.rect(W * 0.32, Math.min(yf - 20, yt + 30), W * 0.36, cb - Math.min(yf - 20, yt + 30));
      p.strokeWeight(1.5); p.line(xm - 4, yt, xm - 4, cb - 6); p.line(xm + 4, yt, xm + 4, cb - 6);
      const hh = E('col', Math.min(s.hm, s.h) * k); p.noStroke(); p.fill('#E0B040'); p.rect(xm - 3, yf - hh, 6, cb - 6 - yf + hh);
      if (s.hm > s.h) { p.fill('#C9952A'); for (let j = 0; j < 8; j++) { const u = (t * 1.2 + j / 8) % 1; p.circle(xm + u * W * 0.3, yt - 4 - 18 * Math.sin(u * 3), 3); } }
      dash(xm + 6, yt, W * 0.8, yt); dash(W * 0.68, yf, W * 0.8, yf); dim(W * 0.78, yt, yf, 'h = ' + s.h.toFixed(1) + ' cm', 1);
      legend(['v₁ = ' + s.v1.toFixed(1) + ' m/s,  v₂ = ' + s.v2.toFixed(1) + ' m/s', 'h_max = ' + s.hm.toFixed(2) + ' cm', s.hm > s.h ? 'benzina thithet' : 'benzina nuk arrin fytin'], 12, H * 0.62);
    };

    S.building = s => {
      const G0 = H * 0.92, sc = (H * 0.8) / (s.z0 + 3), y = z => G0 - z * sc;
      const rx = W * 0.05, rw = W * 0.18; ground(0, W, G0);
      p.noStroke(); p.fill(COL.water); p.rect(rx, y(s.z0), rw, 2.5 * sc); p.noFill(); p.stroke(COL.wall); p.strokeWeight(2); p.rect(rx, y(s.z0 + 1.5), rw, 4 * sc);
      p.line(rx + 10, y(s.z0 - 2.5), rx + 10, G0); p.line(rx + rw - 10, y(s.z0 - 2.5), rx + rw - 10, G0);
      const bx = W * 0.6, bw = W * 0.2, xv = bx + bw * 0.25, xn = bx + bw;
      p.stroke(COL.wall); p.strokeWeight(1.2); p.noFill(); p.rect(bx, y(s.z2 + 3), bw, G0 - y(s.z2 + 3));
      const w1 = Math.max(5, s.d1 / 14), w2 = Math.max(4, s.d2 / 14), w3 = Math.max(3, s.d3 / 10);
      const xr = rx + rw / 2; p.stroke(COL.water); p.strokeWeight(w1); p.noFill(); p.line(xr, y(s.z0 - 2.5), xr, G0 - w1 / 2 - 2); p.line(xr, G0 - w1 / 2 - 2, xv, G0 - w1 / 2 - 2);
      p.strokeWeight(w2); p.line(xv, G0 - w1 / 2 - 2, xv, y(s.z2)); p.line(xv, y(s.z2), xn, y(s.z2));
      const path = [[xr, y(s.z0 - 2.5)], [xr, G0 - w1 / 2 - 2], [xv, G0 - w1 / 2 - 2], [xv, y(s.z2)], [xn, y(s.z2)]];
      const L = path.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - path[i][0], q[1] - path[i][1]), 0);
      p.noStroke(); p.fill(COL.waterD); for (let j = 0; j < 20; j++) { let u = ((t * 0.05 * s.v3 / 4 + j / 20) % 1) * L; for (let i = 1; i < path.length; i++) { const sl = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); if (u <= sl) { p.circle(path[i - 1][0] + (path[i][0] - path[i - 1][0]) * u / sl, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * u / sl, 4); break; } u -= sl; } }
      p.noFill(); p.stroke(COL.water); p.strokeWeight(w3); p.beginShape(); for (let k = 0; k < 30; k++) { const tt = k * 0.05; const xx = xn + s.v3 * tt * sc, yy = y(s.z2) + 0.5 * 9.81 * tt * tt * sc; if (yy > G0 || xx > W) break; p.vertex(xx, yy); } p.endShape();
      p.stroke(COL.red); p.strokeWeight(1.5); p.drawingContext.setLineDash([6, 5]); p.line(rx, y(s.z0), W, y(s.z0)); p.drawingContext.setLineDash([]); txt('vija energjetike', W * 0.98, y(s.z0) - 10, 11, p.RIGHT, COL.red);
      dim(rx + rw + 22, y(s.z0), G0, 'z₀ = ' + s.z0 + ' m', 1); dim(bx - 12, y(s.z2), G0, 'z₂ = ' + s.z2 + ' m', -1);
      legend(['v₃ = ' + s.v3.toFixed(2) + ' m/s', 'P₁ = ' + kpa(s.p1), 'P₂ = ' + kpa(s.p2)], W * 0.3, H * 0.12);
    };

    p.draw = function () {
      p.background(255); t += 1 / 40;
      const sc = getScene(); if (!sc) return;
      if (sc.type !== lastType) { p.reset(); lastType = sc.type; }
      const w0 = COL.water; if (sc.liq && COL[sc.liq]) COL.water = COL[sc.liq];
      try { (S[sc.type] || (() => txt('—', W / 2, H / 2)))(sc); } catch (e) { console.error(e); }
      COL.water = w0;
    };
  };
}
