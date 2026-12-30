// Endgegner – Kern: Zufall, Zahlen und Terme schreiben, Antworten prüfen, Graphen zeichnen.
// Läuft im Browser und in Node (für die Tests).
(function (G) {
'use strict';
const EG = G.EG = G.EG || {};

/* ---------- Zufall ---------- */
EG.rng = function (seed) {
  let s = seed >>> 0;
  const n = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const r = {
    n,
    i: (a, b) => a + Math.floor(n() * (b - a + 1)),                       // ganze Zahl von a bis b
    nz: (a, b) => { let x; do x = r.i(a, b); while (!x); return x; },      // wie i, aber nie 0
    w: a => a[Math.floor(n() * a.length)],                                 // eins auswählen
    b: (p = .5) => n() < p,
    mix: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(n() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    p: (a, k) => r.mix(a).slice(0, k)
  };
  return r;
};

/* ---------- Brüche ---------- */
const ggt = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
class Br {
  constructor(p, q = 1) { if (q < 0) { p = -p; q = -q; } const g = ggt(p, q); this.p = p / g; this.q = q / g; }
  get v() { return this.p / this.q; }
  plus(o) { o = B(o); return new Br(this.p * o.q + o.p * this.q, this.q * o.q); }
  minus(o) { o = B(o); return new Br(this.p * o.q - o.p * this.q, this.q * o.q); }
  mal(o) { o = B(o); return new Br(this.p * o.p, this.q * o.q); }
  durch(o) { o = B(o); return new Br(this.p * o.q, this.q * o.p); }
  neg() { return new Br(-this.p, this.q); }
  abs() { return new Br(Math.abs(this.p), this.q); }
  tex() { return this.q === 1 ? String(this.p) : (this.p < 0 ? '-' : '') + `\\frac{${Math.abs(this.p)}}{${this.q}}`; }
}
const B = (p, q) => p instanceof Br ? (q === undefined ? p : p.durch(q)) : new Br(p, q === undefined ? 1 : q);
const val = c => c instanceof Br ? c.v : c;
const isB = c => c instanceof Br;

/* ---------- Schreiben (TeX, deutsches Komma) ---------- */
const rund = (x, n = 2) => { const f = 10 ** n; return Math.round((x + Math.sign(x) * 1e-10) * f) / f; };
const T = (x, n = 4) => { if (isB(x)) return x.tex(); if (Object.is(x, -0)) x = 0; return String(rund(x, n)).replace('.', '{,}'); };
const D = (x, n = 2) => String(rund(isB(x) ? x.v : x, n)).replace('.', ',').replace('-', '−'); // fürs normale Schreiben
const R = (x, n = 2) => rund(x, n).toFixed(n).replace('.', '{,}');                             // feste Nachkommastellen
const ca = (x, n = 2) => Math.abs(rund(x, n) - x) < 1e-9 ? '= ' + T(x, n) : '\\approx ' + T(x, n);
const vz = x => val(x) < 0 ? '- ' + T(isB(x) ? x.abs() : -x) : '+ ' + T(x);                      // "+ 3" oder "- 3"
const K = x => { const w = isB(x) ? x.v : x; return w === 1 ? '' : w === -1 ? '-' : T(x); };                       // Vorfaktor: 1 und -1 nicht hinschreiben
const kl = x => val(x) < 0 ? `(${T(x)})` : T(x);                                                // negative Zahl in Klammern
function poly(k, v = 'x') {
  const n = k.length - 1; let s = '';
  k.forEach((c, i) => {
    const w = val(c), e = n - i; if (Math.abs(w) < 1e-12) return;
    const a = isB(c) ? c.abs() : Math.abs(c), eins = Math.abs(Math.abs(w) - 1) < 1e-12 && e > 0;
    s += (s ? (w < 0 ? ' - ' : ' + ') : (w < 0 ? '-' : '')) + (eins ? '' : T(a)) + (e === 0 ? '' : e === 1 ? v : `${v}^{${e}}`);
  });
  return s || '0';
}
const pv = (k, x) => k.reduce((s, c) => s * x + val(c), 0);                                      // Polynom auswerten
const pab = k => k.slice(0, -1).map((c, i) => { const e = k.length - 1 - i; return isB(c) ? c.mal(e) : c * e; }); // ableiten
const pauf = k => [...k.map((c, i) => { const e = k.length - i; return B(isB(c) ? c : bruch(c), 1).durch(e); }), B(0)]; // aufleiten
function bruch(x) { if (isB(x)) return x; for (const q of [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 25, 40, 50, 60, 100, 120, 1000]) { const p = x * q; if (Math.abs(p - Math.round(p)) < 1e-9) return new Br(Math.round(p), q); } return new Br(Math.round(x * 1e6), 1e6); }
const vek = (a, ...n) => `\\begin{pmatrix}${a.map(x => T(x)).join('\\\\')}\\end{pmatrix}`;
const pkt = (n, a) => `${n}(${a.map(x => T(x)).join(' \\mid ')})`;
const m$ = s => '$' + s + '$';

/* ---------- Vektoren ---------- */
const V = {
  minus: (a, b) => a.map((x, i) => x - b[i]), plus: (a, b) => a.map((x, i) => x + b[i]), mal: (k, a) => a.map(x => k * x),
  dot: (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), len: a => Math.sqrt(a.reduce((s, x) => s + x * x, 0)),
  kreuz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  kurz: a => { const n = a.filter(Boolean), g = n.length ? n.reduce((s, x) => ggt(s, x)) : 1; return a.map(x => x / Math.abs(g) + 0); },
  viel: (a, b) => { const c = V.kreuz(a, b), l = V.len(a) * V.len(b); return l > 1e-9 && V.len(c) < 1e-6 * Math.max(1, l); }, // Vielfache voneinander
  det: (a, b, c) => V.dot(a, V.kreuz(b, c))
};
const grad = x => x * 180 / Math.PI;

/* ---------- Term-Leser für Eingaben ---------- */
function lies(text) {
  let s = String(text).trim().replace(/[−–—]/g, '-').replace(/[·×∙]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4')
    .replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/(\d),(?=\d)/g, '$1.').replace(/\s+/g, '').replace(/:/g, '/').replace(/\[/g, '(').replace(/\]/g, ')').replace(/\\cdot/g, '*');
  s = s.replace(/[A-Z]/g, c => c.toLowerCase());
  let i = 0; const vars = new Set();
  const err = m => { throw new Error(m || 'Diesen Term verstehe ich nicht.'); };
  function sum() { let f = prod(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], a = f, b = prod(); f = o === '+' ? v => a(v) + b(v) : v => a(v) - b(v); } return f; }
  function start() { return i < s.length && /[a-z0-9.(]/.test(s[i]); }
  function prod() {
    let f = un();
    for (;;) {
      if (s[i] === '*') { i++; const a = f, b = un(); f = v => a(v) * b(v); }
      else if (s[i] === '/') { i++; const a = f, b = un(); f = v => a(v) / b(v); }
      else if (start()) { const a = f, b = pot(); f = v => a(v) * b(v); }
      else return f;
    }
  }
  function un() { if (s[i] === '-') { i++; const a = un(); return v => -a(v); } if (s[i] === '+') { i++; return un(); } return pot(); }
  function pot() {
    const istE = s[i] === 'e' && s.substr(i, 3) !== 'exp'; let a = atom();
    if (s[i] === '^') {
      i++; let b;
      if (istE && s[i] !== '(') { let neg = false; if (s[i] === '-') { neg = true; i++; } let c = atom(); while (start()) { const x = c, y = atom(); c = v => x(v) * y(v); } b = neg ? v => -c(v) : c; } // e^2x meint e^(2x)
      else if (s[i] === '-') { i++; const c = pot(); b = v => -c(v); }
      else b = pot();
      const x = a; a = v => Math.pow(x(v), b(v));
    }
    return a;
  }
  function atom() {
    const c = s[i];
    if (c === '(') { i++; const f = sum(); if (s[i] !== ')') err('Da fehlt eine Klammer.'); i++; if (s[i] === '%') { i++; return v => f(v) / 100; } return f; }
    const z = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (z) { i += z[0].length; let w = parseFloat(z[0]); if (s[i] === '%') { i++; w /= 100; } return () => w; }
    for (const [n, fn] of [['sqrt', Math.sqrt], ['wurzel', Math.sqrt], ['ln', Math.log], ['exp', Math.exp], ['sin', Math.sin], ['cos', Math.cos]])
      if (s.startsWith(n, i)) { i += n.length; const f = s[i] === '(' ? atom() : pot(); return v => fn(f(v)); }
    if (s.startsWith('pi', i)) { i += 2; return () => Math.PI; }
    if (c === 'e') { i++; return () => Math.E; }
    if (c && /[a-z]/.test(c)) { i++; vars.add(c); return v => v[c] === undefined ? NaN : v[c]; }
    err(c === undefined ? 'Da fehlt noch etwas.' : undefined);
  }
  if (!s) err('Noch nichts eingetragen.');
  const f = sum(); if (i < s.length) err();
  f.vars = vars; return f;
}
const ohneName = t => String(t).replace(/^\s*[a-zA-Z]'{0,2}[₁₂0-9]?\s*(\([a-z]\))?\s*=\s*/, '');       // "f'(x) = 3x" -> "3x"
const liesZahl = t => { const f = lies(ohneName(t).replace(/\s*(°|grad|m²|cm²|m³|cm³|€|euro|be|fe|ve|le)\s*$/i, '')); if (f.vars.size) throw new Error('Hier soll eine Zahl stehen.'); const w = f({}); if (!isFinite(w)) throw new Error('Das ergibt keine Zahl.'); return w; };
const nah = (x, a, tol) => Math.abs(x - a) <= (tol === undefined ? .006 + .0012 * Math.abs(a) : tol);
const PUNKTE = [.37, 1.13, -.71, 1.9, 2.6, -1.43, .83, 3.1, -2.2];
function gleichTerm(f, g, vars) {
  let ok = 0;
  for (let k = 0; k < PUNKTE.length; k++) {
    const v = {}; vars.forEach((n, j) => v[n] = PUNKTE[(k + 2 * j) % PUNKTE.length] + .1 * j);
    const x = f(v), y = g(v); if (!isFinite(y)) continue;
    if (!isFinite(x) || Math.abs(x - y) > 1e-6 * Math.max(1, Math.abs(y))) return false; ok++;
  }
  return ok >= 3;
}
/* Ein Antwortfeld prüfen. Gibt true/false zurück oder wirft einen Fehler mit Hinweis, wenn die Eingabe unlesbar ist. */
function pruef(f, e) {
  switch (f.typ) {
    case 'w': return e === f.a;
    case 'z': { const x = liesZahl(e), a = val(f.a); if (f.proz) return nah(x, a, f.tol === undefined ? .0006 : f.tol) || nah(x / 100, a, f.tol === undefined ? .0006 : f.tol); return nah(x, a, f.tol); }
    case 'm': {
      const t = String(e).trim(); if (!t) throw new Error('Noch nichts eingetragen.');
      if (/^(keine?|leer|∅|\{\s*\}|nicht lösbar|unlösbar)/i.test(t)) return f.a.length === 0;
      const x = t.replace(/[{}]/g, '').split(/\s*(?:;|\bund\b|\boder\b|\|)\s*/i).filter(Boolean).map(s => liesZahl(s.replace(/^\s*x\s*_?\s*[₁₂₃0-9]?\s*=/i, '')));
      const rest = f.a.map(val); for (const y of x) { const j = rest.findIndex(a => nah(y, a, f.tol)); if (j < 0) { if (f.a.some(a => nah(y, val(a), f.tol))) continue; return false; } rest.splice(j, 1); }
      return rest.length === 0;
    }
    case 'v': {
      const x = e.map(liesZahl); if (f.check) return !!f.check(x); const a = f.a.map(val);
      if (f.viel) { if (x.every(y => Math.abs(y) < 1e-9)) return false; if (a.length === 3) return V.viel(x, a); const i = a.findIndex(y => Math.abs(y) > 1e-9), k = x[i] / a[i]; return Math.abs(k) > 1e-9 && x.every((y, j) => Math.abs(y - k * a[j]) < 1e-6 * Math.max(1, Math.abs(k * a[j]))); }
      return x.every((y, i) => nah(y, a[i], f.tol));
    }
    case 't': {
      const g = lies(ohneName(e).replace(/\+\s*c\s*$/i, '')), vars = f.vars || ['x'];
      for (const v of g.vars) if (!vars.includes(v)) throw new Error(`Der Buchstabe „${v}“ kommt hier nicht vor.`);
      if (f.stamm) { const h = 1e-5, d = v => (g({ ...v, x: v.x + h }) - g({ ...v, x: v.x - h })) / (2 * h), ziel = lies(f.a); let ok = 0; for (const x of PUNKTE) { const v = { x }; vars.forEach((n, j) => { if (n !== 'x') v[n] = 1.3 + j; }); const y = ziel(v), z = d(v); if (!isFinite(y)) continue; if (!isFinite(z) || Math.abs(y - z) > 2e-4 * Math.max(1, Math.abs(y))) return false; ok++; } return ok >= 3; }
      return gleichTerm(g, lies(f.a), vars);
    }
  }
  throw new Error('Unbekanntes Feld');
}
/* So sieht die richtige Antwort aus (HTML mit $TeX$). */
function zeigLoesung(f) {
  if (f.zeig) return f.zeig;
  switch (f.typ) {
    case 'w': return f.opt[f.a];
    case 'z': return m$((f.proz ? T(val(f.a), 4) + ' = ' + T(val(f.a) * 100, 2) + '\\,\\%' : (isB(f.a) && f.a.q !== 1 ? f.a.tex() + (Math.abs(rund(f.a.v, 2) - f.a.v) < 1e-9 ? ' = ' : ' \\approx ') + T(f.a.v, 2) : T(f.a, f.n === undefined ? 2 : f.n))) + (f.e ? `\\text{ ${f.e.replace('%', '\\%')}}` : ''));
    case 'm': return f.a.length ? f.a.map(x => m$(T(x, 3))).join(' und ') : 'keine Lösung';
    case 'v': return f.dual ? f.dual : m$(vek(f.a.map(x => rund(val(x), 3))));
    case 't': return m$(f.tex || f.a);
  }
}

/* ---------- Graphen ---------- */
// plot({x:[von,bis], y:[von,bis], kurven:[{f, c, fl:[a,b]}], punkte:[{x,y,t}], b, h, gitter})
function plot(o) {
  const b = o.b || 320, h = o.h || 220, [x0, x1] = o.x, [y0, y1] = o.y, X = x => (x - x0) / (x1 - x0) * b, Y = y => h - (y - y0) / (y1 - y0) * h, id = 'c' + Math.abs((x0 * 31 + y1 * 17 + (o.id || 0)) * 1000 | 0) + (plot.n = (plot.n || 0) + 1);
  const st = (d) => { const s = d / 8, p = 10 ** Math.floor(Math.log10(s)), q = s / p; return (q > 5 ? 10 : q > 2 ? 5 : q > 1 ? 2 : 1) * p; }, sx = o.sx || st(x1 - x0), sy = o.sy || st(y1 - y0);
  let s = `<svg class="graph" viewBox="-6 -6 ${b + 12} ${h + 12}" role="img" aria-label="${o.alt || 'Graph'}"><defs><clipPath id="${id}"><rect width="${b}" height="${h}"/></clipPath></defs>`;
  const f1 = v => D(v, 2);
  for (let x = Math.ceil(x0 / sx - 1e-9) * sx; x <= x1 + 1e-9; x += sx) s += `<path class="git" d="M${X(x)} 0V${h}"/>`;
  for (let y = Math.ceil(y0 / sy - 1e-9) * sy; y <= y1 + 1e-9; y += sy) s += `<path class="git" d="M0 ${Y(y)}H${b}"/>`;
  const ax = Math.max(0, Math.min(b, X(0))), ay = Math.max(0, Math.min(h, Y(0)));
  s += `<g clip-path="url(#${id})">`;
  for (const k of o.kurven || []) if (k.fl) { const [a, c] = k.fl, g = k.g || (() => 0); let p = '', q = ''; for (let i = 0; i <= 80; i++) { const x = a + (c - a) * i / 80; p += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(k.f(x)).toFixed(1); q = 'L' + X(x).toFixed(1) + ' ' + Y(g(x)).toFixed(1) + q; } s += `<path class="fl f${k.c || 1}" d="${p}${q}Z"/>`; }
  s += `</g><path class="ax" d="M0 ${ay}H${b}M${ax} 0V${h}"/>`;
  if (o.zahlen !== false) {
    for (let x = Math.ceil(x0 / sx - 1e-9) * sx; x <= x1 + 1e-9; x += sx) if (Math.abs(x) > 1e-9 && X(x) > 6 && X(x) < b - 6) s += `<text x="${X(x)}" y="${Math.min(h - 3, ay + 13)}" text-anchor="middle">${f1(x)}</text>`;
    for (let y = Math.ceil(y0 / sy - 1e-9) * sy; y <= y1 + 1e-9; y += sy) if (Math.abs(y) > 1e-9 && Y(y) > 8 && Y(y) < h - 4) s += `<text x="${ax > 26 ? ax - 4 : ax + 4}" y="${Y(y) + 4}" text-anchor="${ax > 26 ? 'end' : 'start'}">${f1(y)}</text>`;
  }
  s += `<g clip-path="url(#${id})">`;
  for (const k of o.kurven || []) { if (k.nurFl) continue; let p = '', an = false; const a = k.von === undefined ? x0 : k.von, c = k.bis === undefined ? x1 : k.bis; for (let i = 0; i <= 160; i++) { const x = a + (c - a) * i / 160, y = k.f(x); if (!isFinite(y) || Math.abs(Y(y)) > 4000) { an = false; continue; } p += (an ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); an = true; } s += `<path class="ku k${k.c || 1}${k.str ? ' str' : ''}" d="${p}"/>`; }
  s += '</g>';
  for (const p of o.punkte || []) s += `<circle class="pu" cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5"/>` + (p.t ? `<text class="pt" x="${X(p.x) + (p.dx === undefined ? 8 : p.dx)}" y="${Y(p.y) + (p.dy === undefined ? -8 : p.dy)}">${p.t}</text>` : '');
  if (o.xl) s += `<text class="al" x="${b}" y="${Math.max(12, ay - 6)}" text-anchor="end">${o.xl}</text>`;
  if (o.yl) s += `<text class="al" x="${ax + 6}" y="11">${o.yl}</text>`;
  return s + '</svg>';
}
// Balken einer Verteilung
function balken(werte, o = {}) {
  const b = o.b || 320, h = o.h || 170, m = Math.max(...werte.map(w => w.y)), n = werte.length, w = b / n; let s = `<svg class="graph" viewBox="-30 -8 ${b + 36} ${h + 30}" role="img" aria-label="${o.alt || 'Histogramm'}">`;
  for (const t of [.25, .5, .75, 1]) { const y = h - t * h; s += `<path class="git" d="M0 ${y}H${b}"/><text x="-4" y="${y + 4}" text-anchor="end">${D(m * t, 2)}</text>`; }
  werte.forEach((v, i) => { const y = v.y / m * h; s += `<rect class="ba${v.an ? ' an' : ''}" x="${i * w + 1}" y="${h - y}" width="${Math.max(1, w - 2)}" height="${y}" rx="${Math.min(3, w / 4)}"/>` + (n <= 14 || i % Math.ceil(n / 12) === 0 ? `<text x="${i * w + w / 2}" y="${h + 14}" text-anchor="middle">${v.x}</text>` : ''); });
  return s + `<path class="ax" d="M0 ${h}H${b}"/></svg>`;
}

/* ---------- Wahrscheinlichkeiten ---------- */
const lnf = [0]; const lf = n => { for (let i = lnf.length; i <= n; i++) lnf[i] = lnf[i - 1] + Math.log(i); return lnf[n]; };
const nk = (n, k) => k < 0 || k > n ? 0 : Math.round(Math.exp(lf(n) - lf(k) - lf(n - k)));
const bin = (n, p, k) => k < 0 || k > n ? 0 : Math.exp(lf(n) - lf(k) - lf(n - k) + (k ? k * Math.log(p) : 0) + (n - k ? (n - k) * Math.log(1 - p) : 0));
const binS = (n, p, k) => { let s = 0; for (let i = 0; i <= k; i++) s += bin(n, p, i); return Math.min(1, s); };
const hyp = (N, K, n, k) => k < 0 || k > K || n - k > N - K || n - k < 0 ? 0 : Math.exp(lf(K) - lf(k) - lf(K - k) + lf(N - K) - lf(n - k) - lf(N - K - n + k) - lf(N) + lf(n) + lf(N - n));

/* Fremden Text (von Claude oder aus der Datenbank) entschärfen: nur fett, Zeilenumbruch und $Formel$ bleiben. */
EG.esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
EG.kiZeile = a => String(a ?? '').split(/(\$[^$\n]+\$)/).map((x, i) => i % 2 ? (EG.tex ? EG.tex(x) : EG.esc(x)) : EG.esc(x).replace(/^#+\s*/gm, '').replace(/^\s*[-*]\s+/gm, '• ').replace(/\n/g, '<br>')).join('').replace(/\*\*([^*<>]+)\*\*/g, '<b>$1</b>');
Object.assign(EG, { ggt, Br, B, val, isB, bruch, rund, T, D, R, K, ca, vz, kl, poly, pv, pab, pauf, vek, pkt, m$, V, grad, lies, liesZahl, nah, pruef, zeigLoesung, plot, balken, nk, bin, binS, hyp });
EG.gen = EG.gen || [];                                  // hier tragen sich alle Aufgaben-Generatoren ein
EG.neu = (id, thema, titel, stufe, fn, extra) => EG.gen.push({ id, thema, titel, stufe, fn, ...extra });
})(typeof window !== 'undefined' ? window : globalThis);
