/* Të dhënat dhe llogaritjet për 60 detyrat.
   Çdo detyrë: parametrat (rrëshqitësit), calc(p) -> {res, steps, scene}. */
const g = 9.81, PI = Math.PI;
const RW = 1000, RHG = 13600;

function fx(x, n = 2) {
  if (!isFinite(x)) return '—';
  const s = Math.abs(x).toFixed(n);
  let [ip, dp] = s.split('.');
  if (ip.length > 4) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return (x < 0 ? '-' : '') + ip + (dp ? '.' + dp : '');
}
const L = String.raw;
const area = d => PI * d * d / 4;

const TOPICS = {
  hs: 'Hidrostatika',
  mn: 'Manometrat',
  pr: 'Presa hidraulike',
  fl: 'Kontinuiteti dhe Bernuli',
  jt: 'Rrjedhja nga enët dhe rrymat',
  pt: 'Tubi Pitot dhe Venturi',
  ls: 'Humbjet, pompat dhe turbinat'
};

const TASKS = [];
function T(n, o) { o.n = n; TASKS.push(o); }
const P = (key, label, unit, v, min, max, step) => ({ key, label, unit, v, min, max, step });

T(1, { topic: 'hs', title: 'Rezervari i hapur me ujë',
  stmt: L`Një rezervar i hapur është i mbushur me ujë deri në lartësinë $h$. Të caktohet shtypja hidrostatike në fund të rezervarit ($P_{atm} = 101\,325\ Pa$).`,
  params: [P('h', 'h', 'm', 3.8, 0.5, 10, 0.1)],
  calc: p => { const Pa = 101325 + RW * g * p.h; return {
    res: [[L`P_a`, fx(Pa / 1000, 1) + ' kPa']],
    steps: [L`P_a = P_{atm} + \rho g h`, L`P_a = 101\,325 + 1000\cdot 9.81\cdot ${fx(p.h,1)} = ${fx(Pa,0)}\ Pa`],
    scene: { type: 'tank', layers: [{ h: p.h, c: 'water', name: 'Ujë' }], closed: false, p0: 101325, abs: true } }; } });

T(2, { topic: 'hs', title: 'Rezervari i mbyllur me ujë',
  stmt: L`Rezervari i mbyllur ka ujë deri në lartësinë $h$; mbi sipërfaqe presioni është $P_{enë}$. Të caktohet shtypja në fund.`,
  params: [P('h', 'h', 'm', 2, 0.2, 8, 0.1), P('pe', 'P_enë', 'kPa', 50, 0, 300, 1)],
  calc: p => { const Pa = p.pe * 1000 + RW * g * p.h; return {
    res: [[L`P_a`, fx(Pa / 1000, 2) + ' kPa']],
    steps: [L`P_a = P_{enë} + \rho_u g h`, L`P_a = ${fx(p.pe*1000,0)} + 1000\cdot 9.81\cdot ${fx(p.h,1)} = ${fx(Pa,0)}\ Pa`],
    scene: { type: 'tank', layers: [{ h: p.h, c: 'water', name: 'Ujë' }], closed: true, p0: p.pe * 1000, gauge: fx(p.pe, 0) + ' kPa' } }; } });

T(3, { topic: 'hs', title: 'Vaj mbi ujë',
  stmt: L`Rezervari i hapur ka vaj ($\rho_v$) me trashësi $h_1$ mbi ujë me trashësi $h_2$. Mbipresioni dhe presioni absolut në fund?`,
  params: [P('h1', 'h₁ (vaj)', 'm', 0.8, 0, 3, 0.05), P('h2', 'h₂ (ujë)', 'm', 1.5, 0.1, 4, 0.05), P('rv', 'ρ_v', 'kg/m³', 850, 600, 990, 5)],
  calc: p => { const pm = p.rv * g * p.h1 + RW * g * p.h2; return {
    res: [[L`P_m`, fx(pm / 1000, 2) + ' kPa'], [L`P_{abs}`, fx((101325 + pm) / 1000, 2) + ' kPa']],
    steps: [L`P_m = \rho_v g h_1 + \rho_u g h_2 = ${fx(p.rv*g*p.h1,1)} + ${fx(RW*g*p.h2,1)} = ${fx(pm,1)}\ Pa`, L`P_{abs} = 101\,325 + P_m = ${fx(101325+pm,1)}\ Pa`],
    scene: { type: 'tank', layers: [{ h: p.h1, c: 'oil', name: 'Vaj', rho: p.rv }, { h: p.h2, c: 'water', name: 'Ujë' }], closed: false, p0: 0 } }; } });

T(4, { topic: 'hs', title: 'Glicerinë nën presion',
  stmt: L`Rezervari i mbyllur ka glicerinë ($\rho = 1260$) deri në $h$; manometri në kapak tregon $p_m$. Presioni në fund?`,
  params: [P('h', 'h', 'm', 1.2, 0.1, 4, 0.05), P('pm', 'p_m', 'bar', 0.4, 0, 2, 0.05)],
  calc: p => { const Pa = p.pm * 1e5 + 1260 * g * p.h; return {
    res: [[L`P_a`, fx(Pa / 1000, 2) + ' kPa (mbipr.)'], [L`P_{abs}`, fx((Pa + 101325) / 1000, 2) + ' kPa']],
    steps: [L`P_a = p_m + \rho g h = ${fx(p.pm*1e5,0)} + ${fx(1260*g*p.h,1)} = ${fx(Pa,1)}\ Pa`],
    scene: { type: 'tank', layers: [{ h: p.h, c: 'gly', name: 'Glicerinë' }], closed: true, p0: p.pm * 1e5, gauge: fx(p.pm, 2) + ' bar' } }; } });

T(5, { topic: 'hs', title: 'Thellësia në det',
  stmt: L`Në cilën thellësi nën sipërfaqen e detit ($\rho = 1025$) presioni absolut arrin vlerën $P_{abs}$?`,
  params: [P('pa', 'P_abs', 'bar', 3, 1.1, 10, 0.1)],
  calc: p => { const h = (p.pa * 1e5 - 101325) / (1025 * g); return {
    res: [[L`h`, fx(h, 2) + ' m']],
    steps: [L`h = \frac{P_{abs} - P_{atm}}{\rho g} = \frac{${fx(p.pa*1e5,0)} - 101\,325}{1025\cdot 9.81} = ${fx(h,2)}\ m`],
    scene: { type: 'tank', layers: [{ h: Math.max(h * 1.25, 2), c: 'sea', name: 'Ujë deti' }], closed: false, sea: true, probe: h, p0: 101325, abs: true } }; } });

T(6, { topic: 'hs', title: 'Barometri',
  stmt: L`Sa është lartësia e shtyllës së mërkurit (dhe e ujit) në barometër për presionin atmosferik $P_{atm}$?`,
  params: [P('pa', 'P_atm', 'kPa', 101.325, 70, 105, 0.05)],
  calc: p => { const hh = p.pa * 1000 / (RHG * g), hw = p.pa * 1000 / (RW * g); return {
    res: [[L`h_{Hg}`, fx(hh * 1000, 0) + ' mm'], [L`h_u`, fx(hw, 2) + ' m']],
    steps: [L`h = \frac{P_{atm}}{\rho g}`, L`h_{Hg} = \frac{${fx(p.pa*1000,0)}}{13\,600\cdot 9.81} = ${fx(hh,4)}\ m,\quad h_u = ${fx(hw,2)}\ m`],
    scene: { type: 'barometer', hh, hw } }; } });

T(7, { topic: 'hs', title: 'Presioni absolut dhe manometrik',
  stmt: L`Në vendin ku $P_{atm}$ është dhënë, manometri i gomës tregon $p_m$ dhe vakuummetri i enës $p_v$. Presionet absolute?`,
  params: [P('pa', 'P_atm', 'kPa', 92, 70, 105, 0.5), P('pm', 'p_m (gomë)', 'bar', 2.2, 0, 4, 0.05), P('pv', 'p_v (enë)', 'kPa', 35, 0, 90, 1)],
  calc: p => { const a1 = p.pa + p.pm * 100, a2 = p.pa - p.pv; return {
    res: [[L`P_{abs,gomë}`, fx(a1, 1) + ' kPa'], [L`P_{abs,enë}`, fx(a2, 1) + ' kPa']],
    steps: [L`P_{abs} = P_{atm} + p_m = ${fx(p.pa,1)} + ${fx(p.pm*100,1)} = ${fx(a1,1)}\ kPa`, L`P_{abs} = P_{atm} - p_v = ${fx(p.pa,1)} - ${fx(p.pv,1)} = ${fx(a2,1)}\ kPa`],
    scene: { type: 'gauges', pa: p.pa, a1, a2, pm: p.pm * 100, pv: p.pv } }; } });

T(8, { topic: 'hs', title: 'Rezervari me piezometër',
  stmt: L`Rezervari i mbyllur ka vaj ($\rho_v = 880\ kg/m^3$) deri në $h$; piezometri në fund tregon nivelin $H$. Mbipresioni i ajrit?`,
  params: [P('h', 'h', 'm', 1.8, 0.2, 4, 0.05), P('H', 'H', 'm', 2.6, 0.2, 8, 0.05)],
  calc: p => { const pm = 880 * g * (p.H - p.h); return {
    res: [[L`p_m`, fx(pm / 1000, 2) + ' kPa']],
    steps: [L`p_m + \rho_v g h = \rho_v g H \Rightarrow p_m = \rho_v g (H - h) = 880\cdot 9.81\cdot ${fx(p.H-p.h,2)} = ${fx(pm,1)}\ Pa`],
    scene: { type: 'tank', layers: [{ h: p.h, c: 'oil', rho: 880, name: 'Vaj' }], closed: true, p0: pm, piezo: p.H } }; } });

T(9, { topic: 'mn', title: 'Manometri me mërkur te pika A',
  stmt: L`Përcaktoni presionin në A, kur $P_{atm} = 101.5\ kPa$, $\rho_u = 1000$ dhe $\rho_{Hg} = 13\,600\ kg/m^3$.`,
  params: [P('h1', 'h₁ (Hg)', 'cm', 35, 5, 60, 1), P('h2', 'h₂ (ujë)', 'cm', 12, 2, 40, 1)],
  calc: p => { const h1 = p.h1 / 100, h2 = p.h2 / 100, PA = 101500 - RW * g * h2 + RHG * g * h1; return {
    res: [[L`P_A`, fx(PA / 1000, 2) + ' kPa']],
    steps: [L`P_A + \rho_u g h_2 - \rho_{Hg} g h_1 = P_{atm}`, L`P_A = 101\,500 - ${fx(RW*g*h2,1)} + ${fx(RHG*g*h1,1)} = ${fx(PA,1)}\ Pa`],
    scene: { type: 'utube', src: 'pipe', hSrc: h2, hMan: h1, man: 'hg', srcFluid: 'water', info: ['P_A = ' + fx(PA / 1000, 2) + ' kPa'] } }; } });

T(10, { topic: 'mn', title: 'Manometri me gyp të pjerrët (alkool)',
  stmt: L`Ajri në rezervuar është i lidhur me manometër me gyp të pjerrët me alkool ($\rho = 850\ kg/m^3$). Të llogaritet mbipresioni për leximin $L$ dhe këndin $\alpha$.`,
  params: [P('L', 'L', 'mm', 120, 20, 300, 1), P('a', 'α', '°', 30, 5, 90, 1)],
  calc: p => { const h = p.L / 1000 * Math.sin(p.a * PI / 180), Pm = 850 * g * h; return {
    res: [[L`P_m`, fx(Pm, 2) + ' Pa'], [L`h = L\sin\alpha`, fx(h * 1000, 1) + ' mm']],
    steps: [L`P_m = \rho_{al}\, g\, L\sin\alpha`, L`P_m = 850\cdot 9.81\cdot ${fx(p.L/1000,3)}\cdot\sin ${p.a}° = ${fx(Pm,2)}\ Pa`],
    scene: { type: 'inclined', L: p.L / 1000, a: p.a, fluid: 'oil', Lmax: 0.3, info: ['ρ = 850 kg/m³ (alkool)', 'h = L·sinα = ' + fx(h * 1000, 1) + ' mm', 'P_m = ' + fx(Pm, 1) + ' Pa'] } }; } });

T(11, { topic: 'mn', title: 'Manometri me tre fluide (gazi)',
  stmt: L`Të caktohet presioni i gazit në anën e majtë, kur në skajin e djathtë vepron $P_{atm} = 101\,325\ Pa$ ($\rho_{Hg} = 13\,600$, $\rho_{vaj} = 900$, $\rho_u = 1000\ kg/m^3$).`,
  params: [P('h1', 'h₁ (ujë)', 'mm', 15, 0, 60, 1), P('h2', 'h₂ (vaj)', 'mm', 25, 0, 80, 1), P('h3', 'h₃ (Hg)', 'mm', 20, 0, 80, 1)],
  calc: p => { const s = [['P_1 = P_{atm}', 101325], ['-\\rho_{Hg} g h_3', -RHG * g * p.h3 / 1000], ['+\\rho_{vaj} g h_2', 900 * g * p.h2 / 1000], ['-\\rho_u g h_1', -RW * g * p.h1 / 1000]];
    const P4 = s.reduce((a, b) => a + b[1], 0); return {
    res: [[L`P_{gas}`, fx(P4 / 1000, 3) + ' kPa']],
    steps: [L`P_{gas} = P_{atm} - \rho_{Hg} g h_3 + \rho_{vaj} g h_2 - \rho_u g h_1`, L`P_{gas} = 101\,325 - ${fx(-s[1][1],2)} + ${fx(s[2][1],3)} - ${fx(-s[3][1],2)} = ${fx(P4,3)}\ Pa`],
    scene: { type: 'walk', img: 'figs/d11.jpg', steps: s, unit: 'kPa' } }; } });

T(12, { topic: 'mn', title: 'Manometri diferencial me tre fluide',
  stmt: L`Të gjendet dallimi i presionit $P_A - P_B$ ($\rho_u = 1000$, $\rho_{Hg} = 13\,600$, $\rho_{alk} = 800\ kg/m^3$).`,
  params: [P('h1', 'h₁', 'mm', 900, 300, 1200, 10), P('h2', 'h₂', 'mm', 400, 100, 800, 10), P('h3', 'h₃', 'mm', 350, 100, 800, 10), P('h4', 'h₄', 'mm', 750, 300, 1200, 10)],
  calc: p => { const s = [['P_B', 0], ['+\\rho_u g h_4', RW * g * p.h4 / 1000], ['-\\rho_{Hg} g h_3', -RHG * g * p.h3 / 1000], ['\\pm 0\\ (alk)', 0], ['+\\rho_{Hg} g h_2', RHG * g * p.h2 / 1000], ['-\\rho_u g h_1', -RW * g * p.h1 / 1000]];
    const d = s.reduce((a, b) => a + b[1], 0); return {
    res: [[L`\Delta P = P_A - P_B`, fx(d, 1) + ' Pa']],
    steps: [L`P_A - P_B = \rho_u g h_4 - \rho_{Hg} g h_3 + \rho_{Hg} g h_2 - \rho_u g h_1`, L`= ${fx(s[1][1],1)} - ${fx(-s[2][1],1)} + ${fx(s[4][1],1)} - ${fx(-s[5][1],1)} = ${fx(d,1)}\ Pa`],
    scene: { type: 'walk', img: 'figs/d12.jpg', steps: s, unit: 'kPa', rel: true } }; } });

T(13, { topic: 'mn', title: 'Rezervuari me dy dhoma',
  stmt: L`Mbi fluidet vepron $P_v$ (majtas) dhe $P_m$ (djathtas). Me $\rho_1 = 1000$, $\rho_2 = 820$, $\rho_3 = 870$, $\rho_{Hg} = 13\,600$; $h_1 = 0.8$, $h_2 = 0.6$, $h_3 = 1.1$, $h = 0.5\ m$, të gjendet $L$.`,
  params: [P('pv', 'P_v', 'bar', 0.15, 0, 0.5, 0.01), P('pm', 'P_m', 'bar', 0.25, 0.05, 0.6, 0.01), P('a', 'α', '°', 60, 20, 90, 1)],
  calc: p => { const pv = p.pv * 1e5, pm = p.pm * 1e5, sa = Math.sin(p.a * PI / 180);
    const C = pv + RW * g * 0.8 + 820 * g * 1.1 - 870 * g * 1.6 - pm; const Ls = -C / ((RHG - 820) * g); const Lm = Ls / sa;
    const s = [['P_v', pv], ['+\\rho_1 g h_1', RW * g * 0.8], ['+\\rho_2 g (h_2+h-L\\sin\\alpha)', 820 * g * (1.1 - Ls)], ['+\\rho_{Hg} g L\\sin\\alpha', RHG * g * Ls], ['-\\rho_3 g (h+h_3)', -870 * g * 1.6]]; return {
    res: [[L`L`, fx(Lm * 1000, 1) + ' mm']],
    steps: [L`L\sin\alpha\,(\rho_{Hg} - \rho_2) g = P_m - P_v - \rho_1 g h_1 - \rho_2 g (h_2+h) + \rho_3 g (h+h_3)`, L`L = \frac{${fx(-C,1)}}{\sin ${p.a}°\cdot ${fx((RHG-820)*g,1)}} = ${fx(Lm,4)}\ m`],
    scene: { type: 'walk', img: 'figs/d13.jpg', steps: s, unit: 'kPa', target: pm, targetLabel: 'P_m' } }; } });

T(14, { topic: 'mn', title: 'Manometri me gyp të pjerrët dhe enë',
  stmt: L`Manometri ka seksionin e gypit $A_1 = 25\ mm^2$ dhe të enës $A_2 = 5026\ mm^2$; gypi mbyll këndin $\alpha$ me horizontalen. Për presionin $P_m$ fluidi zhvendoset $L$. a) Dendësia e fluidit? b) Zhvendosja kur $\alpha = 14°30'$?`,
  params: [P('pm', 'P_m', 'Pa', 191.3, 20, 600, 0.1), P('L', 'L', 'mm', 48, 10, 150, 1), P('a', 'α', '°', 30, 5, 90, 0.5)],
  calc: p => { const k = 25 / 5026, sa = Math.sin(p.a * PI / 180), h1 = p.L / 1000 * sa, h2 = p.L / 1000 * k, rho = p.pm / (g * (h1 + h2));
    const Lb = p.pm / (rho * g * (Math.sin(14.5 * PI / 180) + k)); return {
    res: [[L`\rho`, fx(rho, 1) + ' kg/m³'], [L`L_{14.5°}`, fx(Lb * 1000, 1) + ' mm']],
    steps: [L`h_1 = L\sin\alpha = ${fx(h1*1000,3)}\ mm,\quad h_2 = \frac{A_1}{A_2}L = ${fx(h2*1000,3)}\ mm`, L`\rho = \frac{P_m}{g\,(h_1 + h_2)} = \frac{${fx(p.pm,1)}}{9.81\cdot ${fx(h1+h2,6)}} = ${fx(rho,1)}\ kg/m^3`, L`L_{14.5°} = \frac{P_m}{\rho g\left(\sin 14.5° + \frac{A_1}{A_2}\right)} = ${fx(Lb,4)}\ m`],
    scene: { type: 'inclined', L: p.L / 1000, a: p.a, fluid: 'oil', vessel: true, Lmax: 0.15, info: ['h₁ = L·sinα = ' + fx(h1 * 1000, 2) + ' mm', 'h₂ = L·A₁/A₂ = ' + fx(h2 * 1000, 3) + ' mm', 'ρ = ' + fx(rho, 1) + ' kg/m³'] } }; } });

T(15, { topic: 'mn', title: 'Manometri i pjerrët ndërmjet A dhe B',
  stmt: L`Përcaktoni ndryshimin e presionit ndërmjet A dhe B për $\rho_1$ dhe $\rho_2$ (gypi i pjerrët $L = 0.15\ m$, $\alpha = 60°$).`,
  params: [P('r1', 'ρ₁', 'kg/m³', 1150, 800, 1500, 10), P('r2', 'ρ₂', 'kg/m³', 13500, 8000, 14000, 100), P('a', 'α', '°', 60, 20, 90, 1)],
  calc: p => { const hv = 0.15 * Math.sin(p.a * PI / 180) - 0.04; const s = [['P_A', 0], ['+\\rho_1 g\\,0.06', p.r1 * g * 0.06], ['+\\rho_2 g (L\\sin\\alpha - 0.04)', p.r2 * g * hv], ['-\\rho_1 g\\,0.07', -p.r1 * g * 0.07]];
    const d = s.reduce((a, b) => a + b[1], 0); return {
    res: [[L`P_B - P_A`, fx(d / 1000, 2) + ' kPa']],
    steps: [L`P_B - P_A = \rho_1 g\,0.06 + \rho_2 g\,(0.15\sin\alpha - 0.04) - \rho_1 g\,0.07`, L`= ${fx(s[1][1],1)} + ${fx(s[2][1],1)} - ${fx(-s[3][1],1)} = ${fx(d,1)}\ Pa`],
    scene: { type: 'walk', img: 'figs/d16.jpg', steps: s, unit: 'kPa', rel: true } }; } });

T(16, { topic: 'mn', title: 'Manometri ndërmjet sferave A dhe B',
  stmt: L`Të caktohet lartësia $H$ nëse $P_B - P_A$ është dhënë ($\gamma_u = 9810$, $\gamma_1 = 8113$, $\gamma_{Hg} = 133\,416\ N/m^3$; dimensionet në cm).`,
  params: [P('dp', 'P_B − P_A', 'kPa', 97.4, 70, 200, 0.1)],
  calc: p => { const H = (p.dp * 1000 - 66663) / 123606; const s = [['P_A', 0], ['-\\gamma_u H', -9810 * H], ['-\\gamma_1\\cdot 0.17', -1379], ['+\\gamma_{Hg}(0.51 + H)', 133416 * (0.51 + H)]]; return {
    res: [[L`H`, fx(H, 3) + ' m']],
    steps: [L`P_A - \gamma_u H - \gamma_1\cdot 0.17 + \gamma_{Hg}(0.34 + 0.17 + H) = P_B`, L`123\,606\, H + 66\,663 = ${fx(p.dp*1000,0)} \Rightarrow H = ${fx(H,3)}\ m`],
    scene: { type: 'walk', img: 'figs/d17.jpg', steps: s, unit: 'kPa', rel: true } }; } });

T(17, { topic: 'mn', title: 'Manometri U te tubacioni A',
  stmt: L`Manometri me mërkur është i lidhur poshtë tubacionit A me naftë ($\rho_n = 850\ kg/m^3$); skaji tjetër është i hapur ($P_{atm} = 101.3\ kPa$). Presioni në A?`,
  params: [P('h1', 'h₁ (naftë)', 'm', 0.2, 0.05, 0.6, 0.01), P('h2', 'h₂ (Hg)', 'm', 0.45, 0.05, 0.8, 0.01)],
  calc: p => { const PA = 101300 - 850 * g * p.h1 + RHG * g * p.h2; return {
    res: [[L`P_A`, fx(PA / 1000, 2) + ' kPa'], [L`P_{A,m}`, fx((PA - 101300) / 1000, 2) + ' kPa']],
    steps: [L`P_A = P_{atm} - \rho_n g h_1 + \rho_{Hg} g h_2`, L`P_A = 101\,300 - ${fx(850*g*p.h1,1)} + ${fx(RHG*g*p.h2,1)} = ${fx(PA,1)}\ Pa`],
    scene: { type: 'utube', src: 'pipe', hSrc: p.h1, hMan: p.h2, man: 'hg', srcFluid: 'naft', liq: 'naft', liqName: 'naftë', info: ['P_A = ' + fx(PA / 1000, 2) + ' kPa'] } }; } });

T(18, { topic: 'mn', title: 'Gazi nën vakuum',
  stmt: L`Mërkuri në degën nga ana e enës me gaz është $h$ më lart se në degën e hapur. Presioni i gazit dhe vakuumi?`,
  params: [P('h', 'h', 'mm', 180, 5, 500, 5)],
  calc: p => { const vac = RHG * g * p.h / 1000; return {
    res: [[L`P_A`, fx((101325 - vac) / 1000, 2) + ' kPa'], [L`P_v`, fx(vac / 1000, 2) + ' kPa']],
    steps: [L`P_A = P_{atm} - \rho_{Hg} g h = 101\,325 - ${fx(vac,1)} = ${fx(101325-vac,1)}\ Pa`],
    scene: { type: 'utube', src: 'gas', hMan: -p.h / 1000, man: 'hg', info: ['P_v = ρ_Hg·g·h = ' + fx(vac / 1000, 2) + ' kPa', 'p_A = ' + fx((101325 - vac) / 1000, 2) + ' kPa'] } }; } });

T(19, { topic: 'mn', title: 'Gypi i pjerrët me vaj',
  stmt: L`Manometri me gyp të pjerrët me vaj ($\rho = 800$). Mbipresioni për leximin $L$ dhe këndin $\alpha$?`,
  params: [P('L', 'L', 'mm', 150, 20, 300, 1), P('a', 'α', '°', 20, 5, 90, 1)],
  calc: p => { const h = p.L / 1000 * Math.sin(p.a * PI / 180), Pm = 800 * g * h; return {
    res: [[L`P_m`, fx(Pm, 1) + ' Pa'], [L`h_{vert}`, fx(h * 1000, 1) + ' mm']],
    steps: [L`h = L\sin\alpha = ${fx(h,4)}\ m`, L`P_m = \rho g h = 800\cdot 9.81\cdot ${fx(h,4)} = ${fx(Pm,1)}\ Pa`],
    scene: { type: 'inclined', L: p.L / 1000, a: p.a, fluid: 'oil', Lmax: 0.3, info: ['ρ = 800 kg/m³ (vaj)', 'h = L·sinα = ' + fx(h * 1000, 1) + ' mm', 'P_m = ' + fx(Pm, 1) + ' Pa'] } }; } });

T(20, { topic: 'mn', title: 'Gypi i pjerrët me alkool',
  stmt: L`Sa është leximi $L$ në manometrin me alkool ($\rho_{al} = 790\ kg/m^3$) me këndin $\alpha$ kur mbipresioni është $P_m$?`,
  params: [P('pm', 'P_m', 'Pa', 250, 20, 1000, 5), P('a', 'α', '°', 10, 3, 90, 1)],
  calc: p => { const Lm = p.pm / (790 * g * Math.sin(p.a * PI / 180)); return {
    res: [[L`L`, fx(Lm * 1000, 1) + ' mm'], [L`h_{vert}`, fx(p.pm / (790 * g) * 1000, 1) + ' mm']],
    steps: [L`L = \frac{P_m}{\rho g\sin\alpha} = \frac{${fx(p.pm,0)}}{790\cdot 9.81\cdot\sin ${p.a}°} = ${fx(Lm,4)}\ m`],
    scene: { type: 'inclined', L: Lm, a: p.a, fluid: 'alc', Lmax: Math.max(0.3, Lm * 1.15), info: ['P_m = ' + fx(p.pm, 0) + ' Pa (alkool)', 'h = ' + fx(p.pm / (790 * g) * 1000, 1) + ' mm', 'L = ' + fx(Lm * 1000, 1) + ' mm'] } }; } });

T(21, { topic: 'mn', title: 'Manometri diferencial me mërkur',
  stmt: L`Dy tubacione me glicerinë ($\rho_{gl} = 1260\ kg/m^3$) A dhe B janë lidhur me manometër me mërkur me diferencë $\Delta h$. Sa është $P_A - P_B$?`,
  params: [P('dh', 'Δh', 'mm', 250, 0, 600, 5)],
  calc: p => { const d = (RHG - 1260) * g * p.dh / 1000; return {
    res: [[L`P_A - P_B`, fx(d / 1000, 2) + ' kPa']],
    steps: [L`P_A - P_B = (\rho_{Hg} - \rho_{gl}) g\Delta h = 12\,340\cdot 9.81\cdot ${fx(p.dh/1000,3)} = ${fx(d,1)}\ Pa`],
    scene: { type: 'utube', src: 'diff', hMan: p.dh / 1000, man: 'hg', liq: 'gly', liqName: 'glicerinë', info: ['(ρ_Hg − ρ_gl)·g·Δh', 'P_A − P_B = ' + fx(d / 1000, 2) + ' kPa'] } }; } });

T(22, { topic: 'mn', title: 'Manometri U i përmbysur me vaj',
  stmt: L`Tubacionet A dhe B me ujë janë lidhur me manometër U të përmbysur me vaj ($\rho_v$). Niveli në degën A është $\Delta h$ më lart. $P_A - P_B$?`,
  params: [P('dh', 'Δh', 'm', 0.3, 0, 0.6, 0.01), P('rv', 'ρ_v', 'kg/m³', 800, 600, 990, 5)],
  calc: p => { const d = (RW - p.rv) * g * p.dh; return {
    res: [[L`P_A - P_B`, fx(d, 1) + ' Pa']],
    steps: [L`P_A - P_B = (\rho_u - \rho_v) g\Delta h = ${fx(RW-p.rv,0)}\cdot 9.81\cdot ${fx(p.dh,2)} = ${fx(d,1)}\ Pa`],
    scene: { type: 'utube', src: 'inv', hMan: p.dh, man: 'oil', info: ['ρ_v = ' + fx(p.rv, 0) + ' kg/m³', 'P_A − P_B = ' + fx(d, 1) + ' Pa'] } }; } });

T(23, { topic: 'pr', title: 'Presa hidraulike',
  stmt: L`Presa hidraulike ka pistonin e vogël $d_1$ me forcë $F_1$ dhe pistonin e madh $d_2$. Të gjendet $F_2$.`,
  params: [P('F1', 'F₁', 'N', 200, 10, 1000, 10), P('d1', 'd₁', 'mm', 50, 10, 100, 1), P('d2', 'd₂', 'mm', 200, 60, 400, 5)],
  calc: p => { const F2 = p.F1 * (p.d2 / p.d1) ** 2; return {
    res: [[L`F_2`, fx(F2, 0) + ' N']],
    steps: [L`\frac{F_1}{A_1} = \frac{F_2}{A_2} \Rightarrow F_2 = F_1\left(\frac{d_2}{d_1}\right)^2`, L`F_2 = ${fx(p.F1,0)}\cdot\left(\frac{${p.d2}}{${p.d1}}\right)^2 = ${fx(F2,0)}\ N`],
    scene: { type: 'press', d1: p.d1, d2: p.d2, F1: p.F1, F2 } }; } });

T(24, { topic: 'pr', title: 'Presa: gjetja e d₂',
  stmt: L`Me forcën $F_1$ në pistonin $d_1$ duhet të ngrihet ngarkesa $F_2$. Sa duhet të jetë $d_2$?`,
  params: [P('F1', 'F₁', 'N', 150, 20, 500, 5), P('d1', 'd₁', 'mm', 30, 10, 80, 1), P('F2', 'F₂', 'kN', 12, 1, 50, 0.5)],
  calc: p => { const d2 = p.d1 * Math.sqrt(p.F2 * 1000 / p.F1); return {
    res: [[L`d_2`, fx(d2, 1) + ' mm']],
    steps: [L`d_2 = d_1\sqrt{\frac{F_2}{F_1}} = ${p.d1}\sqrt{\frac{${fx(p.F2*1000,0)}}{${p.F1}}} = ${fx(d2,1)}\ mm`],
    scene: { type: 'press', d1: p.d1, d2, F1: p.F1, F2: p.F2 * 1000 } }; } });

T(25, { topic: 'pr', title: 'Presa me pistonët në lartësi të ndryshme',
  stmt: L`Pistoni i madh ($d_2 = 250\ mm$) është $\Delta z$ më poshtë se pistoni i vogël ($d_1 = 40\ mm$). Vaji $\rho = 900$. Forca $F_2$?`,
  params: [P('F1', 'F₁', 'N', 100, 10, 500, 5), P('dz', 'Δz', 'm', 1.5, 0, 5, 0.1)],
  calc: p => { const p1 = p.F1 / area(0.04), p2 = p1 + 900 * g * p.dz, F2 = p2 * area(0.25); return {
    res: [[L`F_2`, fx(F2 / 1000, 2) + ' kN']],
    steps: [L`p_1 = \frac{F_1}{A_1} = ${fx(p1,1)}\ Pa`, L`p_2 = p_1 + \rho g\Delta z = ${fx(p2,1)}\ Pa`, L`F_2 = p_2 A_2 = ${fx(F2,0)}\ N`],
    scene: { type: 'press', d1: 40, d2: 250, F1: p.F1, F2, dz: p.dz } }; } });

T(26, { topic: 'fl', title: 'Gypi me ngushtim dhe ngritje',
  stmt: L`Uji me presion $P_A$ dhe shpejtësi $v_A$ kalon në A ($D$). Gjeni shpejtësinë dhe presionin në B (ngritur $z_B$) dhe C ($d$), pa humbje.`,
  params: [P('pa', 'P_A', 'kPa', 350, 150, 600, 5), P('va', 'v_A', 'm/s', 5, 1, 8, 0.1), P('D', 'D', 'mm', 150, 80, 250, 5), P('d', 'd', 'mm', 100, 50, 150, 5), P('zb', 'z_B', 'm', 3, 0, 10, 0.5)],
  calc: p => { const vB = p.va * (p.D / p.d) ** 2, hA = p.pa * 1000 / (RW * g) + p.va ** 2 / (2 * g);
    const PB = RW * g * (hA - vB ** 2 / (2 * g) - p.zb), PC = RW * g * (hA - vB ** 2 / (2 * g)); return {
    res: [[L`v_B = v_C`, fx(vB, 2) + ' m/s'], [L`P_B`, fx(PB / 1000, 1) + ' kPa'], [L`P_C`, fx(PC / 1000, 1) + ' kPa']],
    steps: [L`v_B = \left(\frac{D}{d}\right)^2 v_A = ${fx(vB,2)}\ m/s`, L`P_B = \rho g\left(\frac{P_A}{\rho g} + \frac{v_A^2}{2g} - \frac{v_B^2}{2g} - z_B\right) = ${fx(PB,0)}\ Pa`, L`P_C = P_B + \rho g z_B = ${fx(PC,0)}\ Pa`],
    scene: { type: 'pipe', secs: [{ d: p.D, v: p.va, p: p.pa * 1000, lab: 'A' }, { d: p.d, v: vB, p: PC, lab: 'C' }, { d: p.d, v: vB, p: PB, lab: 'B', z: p.zb }] } }; } });

T(27, { topic: 'fl', title: 'Gypi me grykë dalëse',
  stmt: L`Uji rrjedh nga gypi $\phi 30$ me prurje $\dot Q$ dhe del nga vrima $\phi 10$. Gjeni $v_A$, $P_A$ dhe forcën $F_A$.`,
  params: [P('Q', 'Q', 'l/s', 2, 0.2, 4, 0.1), P('dA', 'd_A', 'mm', 30, 15, 60, 1), P('dB', 'd_B', 'mm', 10, 5, 25, 1)],
  calc: p => { const Q = p.Q / 1000, AA = area(p.dA / 1000), vA = Q / AA, vB = Q / area(p.dB / 1000), PA = 500 * (vB ** 2 - vA ** 2); return {
    res: [[L`v_A`, fx(vA, 2) + ' m/s'], [L`P_A`, fx(PA / 1000, 1) + ' kPa'], [L`F_A`, fx(PA * AA, 1) + ' N']],
    steps: [L`v_A = \frac{\dot Q}{A_A} = ${fx(vA,3)}\ m/s,\quad v_B = ${fx(vB,2)}\ m/s`, L`P_A = \frac{\rho}{2}(v_B^2 - v_A^2) = ${fx(PA,0)}\ Pa`, L`F_A = P_A A_A = ${fx(PA*AA,2)}\ N`],
    scene: { type: 'pipe', secs: [{ d: p.dA, v: vA, p: PA, lab: 'A' }, { d: p.dB, v: vB, p: 0, lab: 'B' }], outlet: true } }; } });

T(28, { topic: 'fl', title: 'Gypi me ngushtim (kontinuiteti)',
  stmt: L`Uji rrjedh nga $d_1$ me $v_1$ në $d_2$. Gjeni $v_2$, prurjen vëllimore dhe masore.`,
  params: [P('d1', 'd₁', 'mm', 120, 40, 200, 5), P('d2', 'd₂', 'mm', 60, 20, 150, 5), P('v1', 'v₁', 'm/s', 1.5, 0.2, 5, 0.1)],
  calc: p => { const Q = area(p.d1 / 1000) * p.v1, v2 = p.v1 * (p.d1 / p.d2) ** 2; return {
    res: [[L`v_2`, fx(v2, 2) + ' m/s'], [L`\dot Q`, fx(Q * 1000, 2) + ' l/s'], [L`\dot m`, fx(Q * 1000, 2) + ' kg/s']],
    steps: [L`\dot Q = A_1 v_1 = ${fx(Q,5)}\ m^3/s`, L`v_2 = v_1\left(\frac{d_1}{d_2}\right)^2 = ${fx(v2,2)}\ m/s`, L`\dot m = \rho\dot Q = ${fx(Q*1000,2)}\ kg/s`],
    scene: { type: 'pipe', secs: [{ d: p.d1, v: p.v1, lab: '1' }, { d: p.d2, v: v2, lab: '2' }], noPress: true } }; } });

T(29, { topic: 'fl', title: 'Degëzimi i gypit',
  stmt: L`Gypi kryesor ($d_1 = 100\ mm$) me $\dot Q_1$ ndahet në degën 2 ($d_2 = 60\ mm$, $v_2$) dhe degën 3 ($d_3 = 50\ mm$). Shpejtësitë $v_1$ dhe $v_3$?`,
  params: [P('Q1', 'Q₁', 'l/s', 30, 15, 50, 1), P('v2', 'v₂', 'm/s', 4, 0.5, 8, 0.1)],
  calc: p => { const Q1 = p.Q1 / 1000, Q2 = area(0.06) * p.v2, Q3 = Q1 - Q2, v1 = Q1 / area(0.1), v3 = Q3 / area(0.05); return {
    res: [[L`v_1`, fx(v1, 2) + ' m/s'], [L`v_3`, fx(v3, 2) + ' m/s']],
    steps: [L`\dot Q_2 = A_2 v_2 = ${fx(Q2,5)}\ m^3/s`, L`\dot Q_3 = \dot Q_1 - \dot Q_2 = ${fx(Q3,5)}\ m^3/s`, L`v_3 = \frac{\dot Q_3}{A_3} = ${fx(v3,2)}\ m/s`],
    scene: { type: 'branch', v1, v2: p.v2, v3 } }; } });

T(30, { topic: 'fl', title: 'Gypi horizontal: rënia e presionit',
  stmt: L`Nëpër gypin horizontal rrjedh benzinë ($\rho_b = 740\ kg/m^3$); gypi ngushtohet nga $d_1$ në $d_2$. Në 1: $p_1$ dhe $v_1$. Sa është $p_2$?`,
  params: [P('d1', 'd₁', 'mm', 80, 40, 150, 5), P('d2', 'd₂', 'mm', 40, 20, 120, 5), P('v1', 'v₁', 'm/s', 2, 0.5, 4, 0.1), P('p1', 'p₁', 'kPa', 200, 50, 400, 5)],
  calc: p => { const v2 = p.v1 * (p.d1 / p.d2) ** 2, p2 = p.p1 * 1000 + 370 * (p.v1 ** 2 - v2 ** 2); return {
    res: [[L`v_2`, fx(v2, 2) + ' m/s'], [L`p_2`, fx(p2 / 1000, 1) + ' kPa']],
    steps: [L`v_2 = v_1\left(\frac{d_1}{d_2}\right)^2 = ${fx(v2,2)}\ m/s`, L`p_2 = p_1 + \frac{\rho}{2}(v_1^2 - v_2^2) = ${fx(p2,0)}\ Pa`],
    scene: { type: 'pipe', liq: 'benz', secs: [{ d: p.d1, v: p.v1, p: p.p1 * 1000, lab: '1' }, { d: p.d2, v: v2, p: p2, lab: '2' }] } }; } });

T(31, { topic: 'fl', title: 'Gypi vertikal me ngushtim',
  stmt: L`Uji ngjitet nëpër gyp vertikal: në 1 ($d_1 = 100\ mm$) $p_1$ dhe $v_1$; seksioni 2 ($d_2 = 50\ mm$) është $z$ më lart. $p_2$?`,
  params: [P('v1', 'v₁', 'm/s', 3, 0.5, 4, 0.1), P('p1', 'p₁', 'kPa', 250, 100, 500, 5), P('z', 'z', 'm', 4, 0, 10, 0.5)],
  calc: p => { const v2 = p.v1 * 4, p2 = p.p1 * 1000 + 500 * (p.v1 ** 2 - v2 ** 2) - RW * g * p.z; return {
    res: [[L`v_2`, fx(v2, 1) + ' m/s'], [L`p_2`, fx(p2 / 1000, 1) + ' kPa']],
    steps: [L`v_2 = 4 v_1 = ${fx(v2,1)}\ m/s`, L`p_2 = p_1 + \frac{\rho}{2}(v_1^2 - v_2^2) - \rho g z = ${fx(p2,0)}\ Pa`],
    scene: { type: 'pipe', vertical: true, secs: [{ d: 100, v: p.v1, p: p.p1 * 1000, lab: '1' }, { d: 50, v: v2, p: p2, lab: '2', z: p.z }] } }; } });

T(32, { topic: 'fl', title: 'Gryka horizontale',
  stmt: L`Gryka ka hyrjen $A_1 = 600\ mm^2$ dhe daljen $A_2 = 200\ mm^2$. Prurja kur presioni i hyrjes është $p_1$ (mm H₂O)?`,
  params: [P('h', 'p₁', 'mm H₂O', 40.788, 5, 200, 0.5)],
  calc: p => { const hh = p.h / 1000, v2 = Math.sqrt(9 / 8 * 2 * g * hh), Q = 200e-6 * v2; return {
    res: [[L`v_2`, fx(v2, 3) + ' m/s'], [L`\dot Q`, fx(Q * 1000, 3) + ' l/s']],
    steps: [L`p_1 = \rho g h = ${fx(RW*g*hh,1)}\ Pa,\quad v_1 = v_2/3`, L`\frac{p_1}{\rho g} = \frac{v_2^2}{2g}\left(1 - \frac{1}{9}\right) \Rightarrow v_2 = ${fx(v2,3)}\ m/s`, L`\dot Q = A_2 v_2 = ${fx(Q*1e4,3)}\cdot 10^{-4}\ m^3/s`],
    scene: { type: 'pipe', secs: [{ d: 600, v: v2 / 3, p: RW * g * hh, lab: '1' }, { d: 200, v: v2, p: 0, lab: '2' }], outlet: true, areaMode: true } }; } });

T(33, { topic: 'fl', title: 'Gryka e zorrës së zjarrfikësve',
  stmt: L`Zorra $d_1 = 65\ mm$ me grykë $d_2 = 25\ mm$, prurja $\dot Q$. Mbipresioni para grykës dhe lartësia e rrymës vertikale?`,
  params: [P('Q', 'Q', 'l/s', 10, 1, 20, 0.5)],
  calc: p => { const Q = p.Q / 1000, v1 = Q / area(0.065), v2 = Q / area(0.025), p1 = 500 * (v2 ** 2 - v1 ** 2); return {
    res: [[L`p_1`, fx(p1 / 1000, 1) + ' kPa'], [L`h`, fx(v2 ** 2 / (2 * g), 1) + ' m']],
    steps: [L`v_1 = ${fx(v1,3)}\ m/s,\quad v_2 = ${fx(v2,2)}\ m/s`, L`p_1 = \frac{\rho}{2}(v_2^2 - v_1^2) = ${fx(p1,0)}\ Pa`, L`h = \frac{v_2^2}{2g} = ${fx(v2**2/(2*g),2)}\ m`],
    scene: { type: 'pipe', secs: [{ d: 65, v: v1, p: p1, lab: '1' }, { d: 25, v: v2, p: 0, lab: '2' }], outlet: true } }; } });

T(34, { topic: 'fl', title: 'Krahu i aeroplanit',
  stmt: L`Aeroplani me masë $m = 1100\ kg$ ka krahë me sipërfaqe $A_k$. Ajri rrjedh mbi krah me $v_s$ dhe nën krah me $v_p$. Të caktohet forca ngritëse dhe të krahasohet me peshën ($\rho_a = 1.225$ në nivelin e detit, $0.909\ kg/m^3$ në 3000 m).`,
  params: [P('vs', 'v_s', 'm/s', 62, 20, 100, 1), P('vp', 'v_p', 'm/s', 52, 10, 95, 1), P('A', 'A_k', 'm²', 16.2, 8, 30, 0.1), P('rho', 'ρ_a', 'kg/m³', 1.225, 0.4, 1.3, 0.001)],
  calc: p => { const dp = 0.5 * p.rho * (p.vs * p.vs - p.vp * p.vp), F = dp * p.A, G = 1100 * g; return {
    res: [[L`\Delta P`, fx(dp, 1) + ' Pa'], [L`F`, fx(F / 1000, 2) + ' kN'], [L`G`, fx(G / 1000, 2) + ' kN']],
    steps: [L`\Delta P = \frac{1}{2}\rho_a\left(v_s^2 - v_p^2\right) = \frac{1}{2}\cdot ${fx(p.rho,3)}\cdot\left(${fx(p.vs,0)}^2 - ${fx(p.vp,0)}^2\right) = ${fx(dp,2)}\ Pa`,
            L`F = \Delta P\cdot A_k = ${fx(dp,2)}\cdot ${fx(p.A,1)} = ${fx(F,1)}\ N`, L`G = m g = 1100\cdot 9.81 = ${fx(G,0)}\ N \;\Rightarrow\; ${F > G ? 'F > G' : 'F < G'}`],
    scene: { type: 'wing', vs: p.vs, vp: p.vp, F, G } }; } });


T(35, { topic: 'fl', title: 'Spërkatësi i parfumit',
  stmt: L`Gishti shtyp pompën e gomës me forcë $F$ mbi $A = 10\ cm^2$. Rryma e ajrit kalon mbi majën e gypit, $h$ mbi sipërfaqen e parfumit ($\rho_a = 1.2\ kg/m^3$). A spërkatet parfumi?`,
  params: [P('F', 'F', 'N', 0.8, 0.1, 2, 0.02), P('h', 'h', 'cm', 7, 3, 15, 0.1), P('rho', 'ρ_l', 'kg/m³', 850, 700, 1000, 5)],
  calc: p => { const pb = p.F / 0.001, va = Math.sqrt(2 * pb / 1.2), dp = 0.5 * 1.2 * va * va, hm = dp / (p.rho * g), Fmin = p.rho * g * p.h / 100 * 0.001; return {
    res: [[L`v_a`, fx(va, 2) + ' m/s'], [L`h_{max}`, fx(hm * 100, 2) + ' cm'], [L`F_{min}`, fx(Fmin, 3) + ' N']],
    steps: [L`p_b = \frac{F}{A} = \frac{${fx(p.F,2)}}{10^{-3}} = ${fx(pb,0)}\ Pa`, L`v_a = \sqrt{\frac{2 p_b}{\rho_a}} = ${fx(va,2)}\ m/s`, L`\Delta p = \frac{1}{2}\rho_a v_a^2 = ${fx(dp,0)}\ Pa`,
            L`h_{max} = \frac{\Delta p}{\rho_l g} = ${fx(hm*100,2)}\ cm\ ${hm * 100 > p.h ? '> h \\Rightarrow \\text{spërkatet}' : '< h \\Rightarrow \\text{nuk spërkatet}'}`, L`F_{min} = \rho_l g h A = ${fx(Fmin,3)}\ N`],
    scene: { type: 'spray', F: p.F, va, h: p.h, hm: hm * 100 } }; } });


T(36, { topic: 'jt', title: 'Sifoni nga liqeni',
  stmt: L`Sifoni me diametër $\phi 50$ merr ujë nga liqeni. Të gjenden $v_C$ dhe $P_B$ (pika B është $z_B$ mbi liqen, dalja C është $H$ nën liqen).`,
  params: [P('H', 'H = z_A − z_C', 'm', 6, 1, 10, 0.1), P('zb', 'z_B', 'm', 2, 0, 8, 0.1)],
  calc: p => { const v = Math.sqrt(2 * g * p.H), PB = 101325 - RW * v * v / 2 - RW * g * p.zb; return {
    res: [[L`v_C`, fx(v, 2) + ' m/s'], [L`P_B`, fx(PB / 1000, 1) + ' kPa (abs)']],
    steps: [L`v_C = \sqrt{2 g H} = \sqrt{2\cdot 9.81\cdot ${fx(p.H,1)}} = ${fx(v,2)}\ m/s`, L`P_B = P_{atm} - \frac{\rho v^2}{2} - \rho g z_B = ${fx(PB,0)}\ Pa`],
    scene: { type: 'siphon', H: p.H, zb: p.zb, v, pB: PB } }; } });

T(37, { topic: 'jt', title: 'Rrjedhja nga vrima (Torriçeli)',
  stmt: L`Nga rezervari i hapur uji del nëpër vrimën $d$, që është $h$ nën sipërfaqe. Shpejtësia dhe prurja?`,
  params: [P('h', 'h', 'm', 3.2, 0.2, 8, 0.1), P('d', 'd', 'mm', 25, 5, 60, 1)],
  calc: p => { const v = Math.sqrt(2 * g * p.h), Q = area(p.d / 1000) * v; return {
    res: [[L`v`, fx(v, 2) + ' m/s'], [L`\dot Q`, fx(Q * 1000, 2) + ' l/s']],
    steps: [L`v = \sqrt{2 g h} = \sqrt{2\cdot 9.81\cdot ${fx(p.h,1)}} = ${fx(v,3)}\ m/s`, L`\dot Q = \frac{\pi d^2}{4} v = ${fx(Q,5)}\ m^3/s`],
    scene: { type: 'jet', mode: 'orifice', h: p.h, v, y: 1.0 } }; } });

T(38, { topic: 'jt', title: 'Rrjedhja nga rezervari nën presion',
  stmt: L`Mbi vaj ($\rho_v = 900\ kg/m^3$) ajri ka mbipresion $p_m$; vaji del nga vrima $d = 20\ mm$, $h$ nën sipërfaqe. $v$ dhe $\dot Q$?`,
  params: [P('pm', 'p_m', 'kPa', 50, 0, 200, 1), P('h', 'h', 'm', 1.5, 0.1, 5, 0.1)],
  calc: p => { const v = Math.sqrt(2 * (p.pm * 1000 / 900 + g * p.h)), Q = area(0.02) * v; return {
    res: [[L`v`, fx(v, 2) + ' m/s'], [L`\dot Q`, fx(Q * 1000, 2) + ' l/s']],
    steps: [L`v = \sqrt{2\left(\frac{p_m}{\rho} + g h\right)} = \sqrt{2\,(${fx(p.pm*1000/900,2)} + ${fx(g*p.h,3)})} = ${fx(v,3)}\ m/s`, L`\dot Q = ${fx(Q,6)}\ m^3/s`],
    scene: { type: 'jet', liq: 'oil', mode: 'pressurized', h: p.h, v, pm: p.pm, y: 1.0 } }; } });

T(39, { topic: 'jt', title: 'Sifoni dhe kavitacioni',
  stmt: L`Sifoni $d = 40\ mm$: B është $z_B$ mbi liqen, C është $H$ nën liqen. $v$, $P_B$ dhe $z_{B,max}$ ($p_{av} = 2.34\ kPa$)?`,
  params: [P('H', 'H', 'm', 4.5, 0.5, 9, 0.1), P('zb', 'z_B', 'm', 1.5, 0, 9, 0.1)],
  calc: p => { const v = Math.sqrt(2 * g * p.H), PB = 101325 - 500 * v * v - RW * g * p.zb, zmax = (101325 - 2340 - 500 * v * v) / (RW * g); return {
    res: [[L`v`, fx(v, 2) + ' m/s'], [L`P_B`, fx(PB / 1000, 1) + ' kPa'], [L`z_{B,max}`, fx(zmax, 2) + ' m']],
    steps: [L`v = \sqrt{2 g H} = ${fx(v,3)}\ m/s`, L`P_B = P_{atm} - \frac{\rho v^2}{2} - \rho g z_B = ${fx(PB,0)}\ Pa`, L`z_{B,max} = \frac{P_{atm} - p_{av} - \rho v^2/2}{\rho g} = ${fx(zmax,2)}\ m`],
    scene: { type: 'siphon', H: p.H, zb: p.zb, v, pB: PB, cav: PB < 2340 } }; } });

T(40, { topic: 'jt', title: 'Shiringa',
  stmt: L`Shiringa vertikale: cilindri $D = 20\ mm$, gjilpëra 50 mm me dalje $0.6\ mm$; në piston vepron forca $F$. Shpejtësia dhe $h_{max}$?`,
  params: [P('F', 'F', 'N', 25, 1, 80, 1)],
  calc: p => { const p1 = p.F / area(0.02), v = Math.sqrt(Math.max(0, 2 * (p1 / RW - g * 0.05))), hm = p1 / (RW * g); return {
    res: [[L`v`, fx(v, 2) + ' m/s'], [L`h_{max}`, fx(hm, 2) + ' m']],
    steps: [L`p_1 = \frac{F}{A} = ${fx(p1,1)}\ Pa`, L`v = \sqrt{2\left(\frac{p_1}{\rho} - g L_g\right)} = ${fx(v,2)}\ m/s`, L`h_{max} = L_g + \frac{v^2}{2g} = \frac{p_1}{\rho g} = ${fx(hm,2)}\ m`],
    scene: { type: 'jet', mode: 'syringe', v, hm, F: p.F } }; } });

T(41, { topic: 'jt', title: 'Shatërvani vertikal',
  stmt: L`Shatërvani nxjerr rrymë vertikale nga gryka $d$ me prurje $\dot Q$. Deri ku ngrihet rryma?`,
  params: [P('Q', 'Q', 'l/s', 1.2, 0.1, 4, 0.05), P('d', 'd', 'mm', 15, 5, 40, 1)],
  calc: p => { const v = p.Q / 1000 / area(p.d / 1000), h = v * v / (2 * g); return {
    res: [[L`v`, fx(v, 2) + ' m/s'], [L`h`, fx(h, 2) + ' m']],
    steps: [L`v = \frac{\dot Q}{A} = ${fx(v,3)}\ m/s`, L`h = \frac{v^2}{2g} = ${fx(h,3)}\ m`],
    scene: { type: 'jet', mode: 'fountain', v, hm: h } }; } });

T(42, { topic: 'jt', title: 'Rryma horizontale deri në tokë',
  stmt: L`Vrima është $h$ nën sipërfaqe dhe $y$ mbi tokë. Ku bie rryma?`,
  params: [P('h', 'h', 'm', 2, 0.1, 5, 0.1), P('y', 'y', 'm', 1.2, 0.1, 4, 0.1)],
  calc: p => { const v = Math.sqrt(2 * g * p.h), t = Math.sqrt(2 * p.y / g), x = v * t; return {
    res: [[L`v`, fx(v, 2) + ' m/s'], [L`x`, fx(x, 2) + ' m']],
    steps: [L`v = \sqrt{2 g h} = ${fx(v,3)}\ m/s`, L`t = \sqrt{\frac{2y}{g}} = ${fx(t,4)}\ s`, L`x = v t = 2\sqrt{h y} = ${fx(x,3)}\ m`],
    scene: { type: 'jet', mode: 'orifice', h: p.h, v, y: p.y, showX: x } }; } });

T(43, { topic: 'jt', title: 'Sifoni nga ena e hapur',
  stmt: L`Sifoni me $D = 10\ mm$ zbraz ujë nga një enë e hapur. Dalja C është $h$ nën sipërfaqen A, kurse pika më e lartë B është $d$ mbi sipërfaqe. Të caktohen $v_C$, $\dot{Q}$, $P_B$ dhe $d_{max}$.`,
  params: [P('h', 'h', 'm', 1.5, 0.2, 5, 0.05), P('d', 'd', 'm', 1.2, 0.2, 10, 0.1)],
  calc: p => { const v = Math.sqrt(2 * g * p.h), Q = area(0.01) * v, PB = 101325 - RW * g * (p.h + p.d), dm = 101325 / (RW * g) - p.h; return {
    res: [[L`v_C`, fx(v, 2) + ' m/s'], [L`\dot{Q}`, fx(Q * 1000, 3) + ' l/s'], [L`P_B`, fx(PB / 1000, 2) + ' kPa (abs)'], [L`d_{max}`, fx(dm, 2) + ' m']],
    steps: [L`v_C = \sqrt{2 g h} = \sqrt{2\cdot 9.81\cdot ${fx(p.h,2)}} = ${fx(v,3)}\ m/s`, L`\dot{Q} = \frac{\pi D^2}{4} v_C = ${fx(Q*1000,3)}\ l/s`,
            L`P_B = P_{atm} - \rho g (h + d) = ${fx(PB,0)}\ Pa`, L`d_{max} = \frac{P_{atm}}{\rho g} - h = ${fx(dm,2)}\ m`],
    scene: { type: 'siphon', H: p.h, zb: p.d, v, pB: PB, cav: PB < 2340, lh: 'h', lb: 'd' } }; } });


T(44, { topic: 'jt', title: 'Rezervuari që furnizon ndërtesën',
  stmt: L`Rezervuari i hapur ka nivelin $z_0$ mbi tokë. Uji zbret me gypin $d_1$ (seksioni 1, në tokë), ngjitet në ndërtesë me gyp $d_2$ dhe del nga gryka $d_3$ në lartësinë $z_2 = z_3$. Humbjet neglizhohen.`,
  params: [P('z0', 'z₀', 'm', 25, 12, 40, 0.5), P('z2', 'z₂ = z₃', 'm', 10, 2, 24, 0.5), P('d1', 'd₁', 'mm', 150, 80, 250, 5), P('d2', 'd₂', 'mm', 100, 50, 200, 5), P('d3', 'd₃', 'mm', 40, 15, 100, 1)],
  calc: p => { const z2 = Math.min(p.z2, p.z0 - 0.5), v3 = Math.sqrt(2 * g * (p.z0 - z2)), Q = area(p.d3 / 1000) * v3, v1 = Q / area(p.d1 / 1000), v2 = Q / area(p.d2 / 1000);
    const p1 = RW * g * p.z0 - RW * v1 * v1 / 2, p2 = RW * g * (p.z0 - z2) - RW * v2 * v2 / 2; return {
    res: [[L`v_3`, fx(v3, 2) + ' m/s'], [L`\dot{Q}`, fx(Q * 1000, 1) + ' l/s'], [L`P_1`, fx(p1 / 1000, 1) + ' kPa'], [L`P_2`, fx(p2 / 1000, 1) + ' kPa']],
    steps: [L`v_3 = \sqrt{2 g (z_0 - z_3)} = ${fx(v3,2)}\ m/s`, L`\dot{Q} = A_3 v_3 = ${fx(Q*1000,2)}\ l/s,\quad v_1 = ${fx(v1,3)},\ v_2 = ${fx(v2,3)}\ m/s`,
            L`P_1 = \rho g z_0 - \frac{\rho v_1^2}{2} = ${fx(p1,0)}\ Pa`, L`P_2 = \rho g (z_0 - z_2) - \frac{\rho v_2^2}{2} = ${fx(p2,0)}\ Pa`],
    scene: { type: 'building', z0: p.z0, z2, v3, p1, p2, d1: p.d1, d2: p.d2, d3: p.d3 } }; } });


T(45, { topic: 'pt', title: 'Ujëmatësi Venturi me mërkur',
  stmt: L`Venturi $d_1 = 100\ mm$, $d_2 = 50\ mm$; nëpër të rrjedh vaj ($\rho_v = 860\ kg/m^3$); manometri me mërkur tregon $\Delta h$. Prurja e vajit?`,
  params: [P('dh', 'Δh', 'mm', 120, 5, 400, 5)],
  calc: p => { const dp = (RHG - 860) * g * p.dh / 1000, v2 = Math.sqrt(2 * dp / (860 * (1 - 0.0625))), Q = area(0.05) * v2; return {
    res: [[L`v_2`, fx(v2, 2) + ' m/s'], [L`\dot Q`, fx(Q * 1000, 2) + ' l/s']],
    steps: [L`p_1 - p_2 = (\rho_{Hg} - \rho_v) g\Delta h = ${fx(dp,1)}\ Pa`, L`v_2 = \sqrt{\frac{2(p_1 - p_2)}{\rho\,[1 - (d_2/d_1)^4]}} = ${fx(v2,3)}\ m/s`, L`\dot Q = A_2 v_2 = ${fx(Q,5)}\ m^3/s`],
    scene: { type: 'venturi', liq: 'oil', man: 'hg', dh: p.dh / 1000, v2 } }; } });

T(46, { topic: 'pt', title: 'Venturi me piezometra',
  stmt: L`Venturi horizontal $d_1 = 150\ mm$, $d_2 = 75\ mm$; diferenca e niveleve në piezometra $\Delta h$. Prurja?`,
  params: [P('dh', 'Δh', 'm', 0.35, 0.02, 1.5, 0.01)],
  calc: p => { const v2 = Math.sqrt(2 * g * p.dh / 0.9375), Q = area(0.075) * v2; return {
    res: [[L`v_2`, fx(v2, 3) + ' m/s'], [L`\dot Q`, fx(Q * 1000, 2) + ' l/s']],
    steps: [L`\Delta h = \frac{v_2^2}{2g}\left[1 - \left(\frac{d_2}{d_1}\right)^4\right] = \frac{v_2^2}{2g}\cdot 0.9375`, L`v_2 = ${fx(v2,3)}\ m/s,\quad \dot Q = ${fx(Q,5)}\ m^3/s`],
    scene: { type: 'venturi', man: 'piezo', dh: p.dh, v2 } }; } });

T(47, { topic: 'pt', title: 'Piezometri dhe tubi Pitot në ujë',
  stmt: L`Niveli në tubin Pitot është $\Delta h$ më lart se në piezometër. Shpejtësia e ujit?`,
  params: [P('dh', 'Δh', 'm', 0.25, 0.01, 1.5, 0.01)],
  calc: p => { const v = Math.sqrt(2 * g * p.dh); return {
    res: [[L`v`, fx(v, 2) + ' m/s']],
    steps: [L`\frac{v^2}{2g} = \Delta h \Rightarrow v = \sqrt{2 g\Delta h} = \sqrt{2\cdot 9.81\cdot ${fx(p.dh,2)}} = ${fx(v,3)}\ m/s`],
    scene: { type: 'pitot', fluid: 'water', man: 'piezo', dh: p.dh, v, info: ['Δh = v²/2g', 'v = ' + fx(v, 2) + ' m/s'] } }; } });

T(48, { topic: 'pt', title: 'Sonda Pitot-statike në ajër',
  stmt: L`Sonda Pitot-statike me manometër me ujë tregon $\Delta h$. Shpejtësia e ajrit ($1.2\ kg/m^3$)?`,
  params: [P('dh', 'Δh', 'mm', 45, 1, 200, 1)],
  calc: p => { const dp = (RW - 1.2) * g * p.dh / 1000, v = Math.sqrt(2 * dp / 1.2); return {
    res: [[L`v`, fx(v, 1) + ' m/s'], ['', fx(v * 3.6, 0) + ' km/h']],
    steps: [L`p_t - p = (\rho_u - \rho_a) g\Delta h = ${fx(dp,2)}\ Pa`, L`v = \sqrt{\frac{2(p_t - p)}{\rho_a}} = ${fx(v,2)}\ m/s`],
    scene: { type: 'pitot', fluid: 'air', man: 'water', dh: p.dh / 1000, v, dhScale: 1500, info: ['Δp = ' + fx(dp, 1) + ' Pa', 'v = ' + fx(v, 1) + ' m/s (' + fx(v * 3.6, 0) + ' km/h)'] } }; } });

T(49, { topic: 'pt', title: 'Karburatori',
  stmt: L`Ajri hyn në karburator me $v_1$ dhe kalon nëpër fytin me prerje $A_1/A_2$ herë më të vogël. Benzina ($\rho_b = 740\ kg/m^3$) është $h$ nën fyt; $\rho_a = 1.2\ kg/m^3$. A thithet benzina?`,
  params: [P('v1', 'v₁', 'm/s', 10, 1, 25, 0.5), P('r', 'A₁/A₂', '', 2.5, 1.2, 4, 0.1), P('h', 'h', 'cm', 4, 1, 8, 0.1)],
  calc: p => { const v2 = p.v1 * p.r, dp = 0.6 * (v2 * v2 - p.v1 * p.v1), hm = dp / (740 * g), vmin = Math.sqrt(2 * 740 * g * p.h / 100 / (1.2 * (p.r * p.r - 1))); return {
    res: [[L`v_2`, fx(v2, 1) + ' m/s'], [L`\Delta p`, fx(dp, 0) + ' Pa'], [L`h_{max}`, fx(hm * 100, 2) + ' cm'], [L`v_{1,min}`, fx(vmin, 2) + ' m/s']],
    steps: [L`v_2 = v_1\frac{A_1}{A_2} = ${fx(v2,1)}\ m/s`, L`\Delta p = \frac{1}{2}\rho_a\left(v_2^2 - v_1^2\right) = ${fx(dp,0)}\ Pa`,
            L`h_{max} = \frac{\Delta p}{\rho_b g} = ${fx(hm*100,2)}\ cm\ ${hm * 100 > p.h ? '> h' : '< h'}`, L`v_{1,min} = \sqrt{\frac{2\rho_b g h}{\rho_a\left[(A_1/A_2)^2 - 1\right]}} = ${fx(vmin,2)}\ m/s`],
    scene: { type: 'carb', v1: p.v1, v2, r: p.r, h: p.h, hm: hm * 100 } }; } });

T(50, { topic: 'ls', title: 'Pompa ndërmjet A dhe B',
  stmt: L`Përcaktoni fuqinë e pompës që e shtyn ujin nga A ($d_A = 100\ mm$) në B ($d_B = 150\ mm$), pa humbje.`,
  params: [P('va', 'v_A', 'm/s', 6, 1, 10, 0.1), P('pa', 'P_A', 'kPa', 175, 50, 400, 5), P('pb', 'P_B', 'kPa', 350, 100, 600, 5), P('dz', 'z_B − z_A', 'm', 3, 0, 15, 0.5)],
  calc: p => { const Q = area(0.1) * p.va, vB = p.va * (100 / 150) ** 2;
    const hp = (p.pb - p.pa) * 1000 / (RW * g) + (vB ** 2 - p.va ** 2) / (2 * g) + p.dz, Pw = RW * g * Q * hp; return {
    res: [[L`h_p`, fx(hp, 2) + ' m'], [L`P`, fx(Pw / 1000, 2) + ' kW']],
    steps: [L`\dot Q = A_A v_A = ${fx(Q,4)}\ m^3/s,\quad v_B = ${fx(vB,2)}\ m/s`, L`h_p = \frac{P_B - P_A}{\rho g} + \frac{v_B^2 - v_A^2}{2g} + \Delta z = ${fx(hp,2)}\ m`, L`P = \rho g \dot Q h_p = ${fx(Pw,0)}\ W`],
    scene: { type: 'pumpAB', pA: p.pa * 1000, pB: p.pb * 1000, vA: p.va, vB, dz: p.dz, bars: [['(p_B−p_A)/ρg', (p.pb - p.pa) * 1000 / (RW * g)], ['z_B − z_A', p.dz], ['(v_B²−v_A²)/2g', (vB ** 2 - p.va ** 2) / (2 * g)]], total: hp } }; } });

T(51, { topic: 'ls', title: 'Transferimi me pompë nga A në C',
  stmt: L`Pompa transferon ujin; niveli në A është $h$, dalja B është 10 m mbi bazë. Tubi: $D = 6\ cm$, $L = 10\ m$, $\zeta = 0.6$, $\lambda = 0.004$. Të caktohet fuqia.`,
  params: [P('v', 'v', 'm/s', 12, 1, 15, 0.5), P('h', 'h (niveli A)', 'm', 1.8, 0.2, 8, 0.1), P('lam', 'λ', '', 0.004, 0.002, 0.05, 0.001)],
  calc: p => { const vh = p.v ** 2 / (2 * g), ht = vh * (0.6 + p.lam * 10 / 0.06), dz = 10 - p.h, hp = dz + vh + ht, Q = area(0.06) * p.v, Pw = RW * g * Q * hp; return {
    res: [[L`h_p`, fx(hp, 2) + ' m'], [L`P`, fx(Pw / 1000, 2) + ' kW']],
    steps: [L`h_t = \frac{v^2}{2g}\left(\zeta + \lambda\frac{L}{D}\right) = ${fx(ht,2)}\ m`, L`h_p = (10 - h) + \frac{v^2}{2g} + h_t = ${fx(dz,1)} + ${fx(vh,2)} + ${fx(ht,2)} = ${fx(hp,2)}\ m`, L`P = \rho g \dot Q h_p = ${fx(Pw,0)}\ W`],
    scene: { type: 'system', mode: 'pumpfree', bars: [['Δz', dz], ['v²/2g', vh], ['h_t', ht]], total: hp, v: p.v } }; } });

T(52, { topic: 'ls', title: 'Rrjedhja me gravitet ndërmjet dy rezervarëve',
  stmt: L`Dy rezervarë me diferencë nivelesh $\Delta z$, gypi $L = 40\ m$, $d = 50\ mm$, $\lambda$, $\Sigma\zeta = 1.5$. Shpejtësia dhe prurja?`,
  params: [P('dz', 'Δz', 'm', 6, 0.5, 20, 0.5), P('lam', 'λ', '', 0.025, 0.01, 0.06, 0.001)],
  calc: p => { const k = p.lam * 40 / 0.05 + 1.5, v = Math.sqrt(2 * g * p.dz / k), Q = area(0.05) * v, vh = v * v / (2 * g); return {
    res: [[L`v`, fx(v, 2) + ' m/s'], [L`\dot Q`, fx(Q * 1000, 2) + ' l/s']],
    steps: [L`\Delta z = \left(\lambda\frac{L}{d} + \Sigma\zeta\right)\frac{v^2}{2g} = ${fx(k,1)}\cdot\frac{v^2}{2g}`, L`v = \sqrt{\frac{2 g\Delta z}{${fx(k,1)}}} = ${fx(v,3)}\ m/s,\quad \dot Q = ${fx(Q,6)}\ m^3/s`],
    scene: { type: 'system', mode: 'gravity', bars: [['h_gjat', p.lam * 800 * vh], ['h_lok', 1.5 * vh]], total: p.dz, v } }; } });

T(53, { topic: 'ls', title: 'Pompa me dalje të lirë',
  stmt: L`Pompa e ngre ujin $\Delta z$ deri te dalja e lirë B. $d = 50\ mm$, $L = 30\ m$, $v$, $\lambda = 0.02$, $\Sigma\zeta = 2$. $h_p$ dhe $P$?`,
  params: [P('dz', 'Δz', 'm', 12, 1, 40, 0.5), P('v', 'v', 'm/s', 3, 0.5, 6, 0.1)],
  calc: p => { const vh = p.v ** 2 / (2 * g), hf = 0.02 * 600 * vh, hl = 2 * vh, hp = p.dz + vh + hf + hl, Q = area(0.05) * p.v, Pw = RW * g * Q * hp; return {
    res: [[L`h_p`, fx(hp, 2) + ' m'], [L`P`, fx(Pw / 1000, 2) + ' kW']],
    steps: [L`h_p = \Delta z + \frac{v^2}{2g} + h_{gjat} + h_{lok} = ${fx(p.dz,1)} + ${fx(vh,3)} + ${fx(hf,3)} + ${fx(hl,3)}`, L`h_p = ${fx(hp,2)}\ m,\quad P = \rho g\dot Q h_p = ${fx(Pw,0)}\ W`],
    scene: { type: 'system', mode: 'pumpfree', bars: [['Δz', p.dz], ['v²/2g', vh], ['h_gjat', hf], ['h_lok', hl]], total: hp, v: p.v } }; } });

T(54, { topic: 'ls', title: 'Rendimenti i pompës dhe motorit',
  stmt: L`Pompa jep $\dot Q$ me $h_p$; rendimentet $\eta_p$ dhe $\eta_m$. Fuqia hidraulike, në bosht dhe elektrike?`,
  params: [P('Q', 'Q', 'l/s', 20, 1, 100, 1), P('hp', 'h_p', 'm', 35, 5, 100, 1), P('ep', 'η_p', '', 0.72, 0.3, 0.95, 0.01), P('em', 'η_m', '', 0.9, 0.5, 0.99, 0.01)],
  calc: p => { const Ph = RW * g * p.Q / 1000 * p.hp, Pb = Ph / p.ep, Pe = Pb / p.em; return {
    res: [[L`P_h`, fx(Ph / 1000, 2) + ' kW'], [L`P_b`, fx(Pb / 1000, 2) + ' kW'], [L`P_e`, fx(Pe / 1000, 2) + ' kW']],
    steps: [L`P_h = \rho g\dot Q h_p = ${fx(Ph,0)}\ W`, L`P_b = \frac{P_h}{\eta_p} = ${fx(Pb,0)}\ W,\quad P_e = \frac{P_b}{\eta_m} = ${fx(Pe,0)}\ W`],
    scene: { type: 'sankey', Pe, Pb, Ph } }; } });

T(55, { topic: 'ls', title: 'Tubacioni i mazutit',
  stmt: L`Mazut ($\rho = 970$, $\nu = 1.5\cdot 10^{-4}\ m^2/s$) me prurje në peshë $q_g$ rrjedh nëpër tubin $l = 800\ m$, $d = 200\ mm$. Humbjet dhe pjerrësia hidraulike?`,
  params: [P('qg', 'q_g', 'N/s', 190, 20, 800, 5), P('nu', 'ν', '10⁻⁴ m²/s', 1.5, 0.2, 5, 0.1)],
  calc: p => { const Q = p.qg / (970 * g), v = Q / area(0.2), Re = v * 0.2 / (p.nu * 1e-4), lam = Re < 2320 ? 64 / Re : 0.3164 / Math.pow(Re, 0.25), hf = lam * 4000 * v * v / (2 * g); return {
    res: [[L`Re`, fx(Re, 0) + (Re < 2320 ? ' (laminare)' : ' (turbulente)')], [L`h_{gjat}`, fx(hf, 2) + ' m'], [L`i`, fx(hf / 800, 4)]],
    steps: [L`\dot Q = \frac{q_g}{\rho g} = ${fx(Q,5)}\ m^3/s,\quad v = ${fx(v,3)}\ m/s`, L`Re = \frac{v d}{\nu} = ${fx(Re,0)},\quad \lambda = ${Re < 2320 ? '64/Re' : '0.3164/Re^{0.25}'} = ${fx(lam,4)}`, L`h_{gjat} = \lambda\frac{l}{d}\frac{v^2}{2g} = ${fx(hf,2)}\ m,\quad i = \frac{h_{gjat}}{l} = ${fx(hf/800,4)}`],
    scene: { type: 'losspipe', hf, L: 800, v, fluid: 'mazut' } }; } });

T(56, { topic: 'ls', title: 'Rrjedhja laminare e vajit',
  stmt: L`Vaji ($\rho = 880$, $\nu = 10^{-4}$) rrjedh në gypin $d = 40\ mm$ me $\dot Q$. Rënia e presionit në $L = 25\ m$?`,
  params: [P('Q', 'Q', 'l/s', 0.8, 0.1, 3, 0.05)],
  calc: p => { const v = p.Q / 1000 / area(0.04), Re = v * 0.04 / 1e-4, lam = 64 / Re, hf = lam * 625 * v * v / (2 * g), dp = 880 * g * hf; return {
    res: [[L`Re`, fx(Re, 0)], [L`p_1 - p_2`, fx(dp / 1000, 2) + ' kPa']],
    steps: [L`v = ${fx(v,4)}\ m/s,\quad Re = ${fx(Re,1)},\quad \lambda = ${fx(lam,4)}`, L`h_{gjat} = \lambda\frac{L}{d}\frac{v^2}{2g} = ${fx(hf,3)}\ m`, L`\Delta p = \rho g h_{gjat} = ${fx(dp,0)}\ Pa`],
    scene: { type: 'losspipe', hf, L: 25, v, fluid: 'oil', gauges: [dp / 1000, 0] } }; } });

T(57, { topic: 'ls', title: 'Turbina ndërmjet dy rezervarëve',
  stmt: L`Uji bie $\Delta z$ përmes turbinës ($\eta_t = 0.88$). Tubi $L = 200\ m$, $d = 0.3\ m$, $\lambda = 0.018$, $\Sigma\zeta = 2.5$. Fuqia e turbinës?`,
  params: [P('dz', 'Δz', 'm', 40, 10, 120, 1), P('Q', 'Q', 'm³/s', 0.25, 0.05, 0.6, 0.01)],
  calc: p => { const v = p.Q / area(0.3), vh = v * v / (2 * g), hf = 0.018 * 200 / 0.3 * vh, hl = 2.5 * vh, ht = p.dz - hf - hl, Pt = 0.88 * RW * g * p.Q * ht; return {
    res: [[L`h_t`, fx(ht, 2) + ' m'], [L`P_t`, fx(Pt / 1000, 1) + ' kW']],
    steps: [L`v = ${fx(v,3)}\ m/s,\quad h_{gjat} = ${fx(hf,3)}\ m,\quad h_{lok} = ${fx(hl,3)}\ m`, L`h_t = \Delta z - h_{gjat} - h_{lok} = ${fx(ht,2)}\ m`, L`P_t = \eta_t\,\rho g\dot Q h_t = ${fx(Pt,0)}\ W`],
    scene: { type: 'system', mode: 'turbine', bars: [['h_t', ht], ['h_gjat', hf], ['h_lok', hl]], total: p.dz, v } }; } });

T(58, { topic: 'ls', title: 'Gjetja e λ nga matjet',
  stmt: L`Nëpër gypin horizontal $d = 80\ mm$ rrjedh naftë ($\rho_n = 850\ kg/m^3$), $\dot Q = 12\ l/s$; dy manometra në largësi 50 m tregojnë $p_1$ dhe $p_2$. Koeficienti $\lambda$?`,
  params: [P('p1', 'p₁', 'kPa', 320, 100, 500, 1), P('p2', 'p₂', 'kPa', 275, 50, 495, 1)],
  calc: p => { const v = 0.012 / area(0.08), hf = (p.p1 - p.p2) * 1000 / (850 * g), lam = hf * 0.08 / 50 * 2 * g / (v * v); return {
    res: [[L`h_{gjat}`, fx(hf, 3) + ' m'], [L`\lambda`, fx(lam, 4)]],
    steps: [L`h_{gjat} = \frac{p_1 - p_2}{\rho g} = ${fx(hf,3)}\ m,\quad v = ${fx(v,3)}\ m/s`, L`\lambda = \frac{h_{gjat}\, d\, 2g}{L v^2} = ${fx(lam,4)}`],
    scene: { type: 'losspipe', hf, L: 50, v, fluid: 'naft', liq: 'naft', gauges: [p.p1, p.p2] } }; } });

T(59, { topic: 'ls', title: 'Zgjerimi i menjëhershëm',
  stmt: L`Vaji ($\rho_v = 870\ kg/m^3$) me prurje $\dot Q$ kalon nga $d_1 = 50\ mm$ në $d_2 = 100\ mm$. Humbja (Borda–Karnoi) dhe $p_2 - p_1$?`,
  params: [P('Q', 'Q', 'l/s', 8, 1, 20, 0.5)],
  calc: p => { const Q = p.Q / 1000, v1 = Q / area(0.05), v2 = Q / area(0.1), hl = (v1 - v2) ** 2 / (2 * g), dp = 435 * (v1 ** 2 - v2 ** 2) - 870 * g * hl; return {
    res: [[L`h_{lok}`, fx(hl, 3) + ' m'], [L`p_2 - p_1`, fx(dp / 1000, 2) + ' kPa']],
    steps: [L`v_1 = ${fx(v1,3)},\quad v_2 = ${fx(v2,3)}\ m/s`, L`h_{lok} = \frac{(v_1 - v_2)^2}{2g} = ${fx(hl,4)}\ m`, L`p_2 - p_1 = \frac{\rho}{2}(v_1^2 - v_2^2) - \rho g h_{lok} = ${fx(dp,0)}\ Pa`],
    scene: { type: 'pipe', liq: 'oil', secs: [{ d: 50, v: v1, p: 0, lab: '1' }, { d: 100, v: v2, p: dp, lab: '2' }], sudden: true, loss: hl } }; } });

T(60, { topic: 'ls', title: 'Sistemi pompë–tubacion',
  stmt: L`Pompa dërgon ujin nga A në B ($\Delta z$ më lart). $L = 120\ m$, $d = 80\ mm$, $\lambda = 0.02$, $\Sigma\zeta = 4.5$, $\eta = 0.75$. $h_p$ dhe fuqitë?`,
  params: [P('dz', 'Δz', 'm', 25, 2, 60, 1), P('Q', 'Q', 'l/s', 12, 2, 30, 0.5)],
  calc: p => { const v = p.Q / 1000 / area(0.08), vh = v * v / (2 * g), hf = 0.02 * 1500 * vh, hl = 4.5 * vh, hp = p.dz + hf + hl, Ph = RW * g * p.Q / 1000 * hp; return {
    res: [[L`h_p`, fx(hp, 2) + ' m'], [L`P_h`, fx(Ph / 1000, 2) + ' kW'], [L`P_b`, fx(Ph / 750, 2) + ' kW']],
    steps: [L`v = ${fx(v,3)}\ m/s,\quad h_{gjat} = ${fx(hf,3)}\ m,\quad h_{lok} = ${fx(hl,3)}\ m`, L`h_p = \Delta z + h_{gjat} + h_{lok} = ${fx(hp,2)}\ m`, L`P_h = \rho g\dot Q h_p = ${fx(Ph,0)}\ W,\quad P_b = \frac{P_h}{\eta} = ${fx(Ph/0.75,0)}\ W`],
    scene: { type: 'system', mode: 'pump2', bars: [['Δz', p.dz], ['h_gjat', hf], ['h_lok', hl]], total: hp, v } }; } });

TASKS.sort((a, b) => a.n - b.n);
if (typeof module !== 'undefined') module.exports = { TASKS, TOPICS, fx };

