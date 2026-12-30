// Endgegner – Analysis: Aufgaben mit Zufallszahlen zu den 22 Punkten der Checkliste.
// Jeder Generator gibt {t: Aufgabe, bild, f: Antwortfelder, tipp: [], weg: [], fehler: [], probe()} zurück. probe() rechnet im Test auf anderem Weg nach.
(function (G) {
'use strict';
const E = G.EG, { B, Br, val, T, D, R, K, ca, vz, kl, poly, pv, pab, pauf, m$, plot, rund, neu, bruch } = E;
const Z = (l, a, x) => ({ typ: 'z', l, a, ...x }), M = (l, a, x) => ({ typ: 'm', l, a, ...x }), F = (l, a, x) => ({ typ: 't', l, a, ...x }), W = (opt, a, l) => ({ typ: 'w', opt, a, l });
const simp = (f, a, b, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const abl = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const eq = (a, b, t = 1e-4) => Math.abs(a - b) < t * Math.max(1, Math.abs(b));
// Auswahl: erste Antwort ist richtig, wird gemischt
const wahl = E.wahl = (r, opt, l) => { const o = r.mix(opt.map((x, i) => [x, i])); return W(o.map(x => x[0]), o.findIndex(x => x[1] === 0), l); };
const pool = E.pool = (r, a) => { const q = r.w(a); return { t: q.q, bild: q.bild, f: [wahl(r, q.o)], tipp: q.tipp ? [q.tipp] : [], weg: [q.w] }; };
const setz = (k, x) => k.map((c, i) => { const e = k.length - 1 - i, w = val(c); if (!w) return ''; const a = B(isB(c) ? c : bruch(c)).abs(); return (w < 0 ? ' - ' : ' + ') + (e ? (a.p === 1 && a.q === 1 ? '' : a.tex() + ' \\cdot ') + (x < 0 || e === 1 && x < 0 ? `(${T(x)})` : T(x)) + (e > 1 ? `^{${e}}` : '') : a.tex()); }).join('').replace(/^ \+ /, '').replace(/^ - /, '-') || '0';
const isB = E.isB;
const satz = (n, k) => `$${n}(x) = ${poly(k)}$`;

/* 1 · Mittlere Änderungsrate */
neu('a1a', 'a1', 'Mittlere Änderungsrate berechnen', 1, r => {
  const a = r.nz(-2, 3), b = r.i(-4, 4), c = r.i(-5, 5), p = r.i(-2, 2), q = p + r.i(1, 4), k = [a, b, c], y1 = pv(k, p), y2 = pv(k, q), m = (y2 - y1) / (q - p);
  return { t: `Gegeben ist ${satz('f', k)}. Berechne die mittlere Änderungsrate von $f$ im Intervall $[${p};${q}]$.`, f: [Z('$m =$', m)],
    tipp: ['Mittlere Änderungsrate heißt: Steigung der Sekante durch die beiden Randpunkte.', `Formel: $m = \\frac{f(${q}) - f(${p})}{${q} - ${kl(p)}}$`],
    weg: [`$f(${p}) = ${setz(k, p)} = ${T(y1)}$`, `$f(${q}) = ${setz(k, q)} = ${T(y2)}$`, `$m = \\frac{f(${q}) - f(${p})}{${q} - ${kl(p)}} = \\frac{${T(y2)} - ${kl(y1)}}{${q - p}} = ${T(m)}$`],
    fehler: [{ a: y2 - y1, sag: 'Du hast nur die Differenz der Funktionswerte. Teile noch durch die Länge des Intervalls.' }, { a: -m, sag: 'Vorzeichen: oben und unten in derselben Reihenfolge abziehen, also beide Male „hinten minus vorne“.' }],
    probe: () => eq(simp(x => abl(z => pv(k, z), x), p, q) / (q - p), m, 1e-3) };
});
neu('a1b', 'a1', 'Mittlere Änderungsrate im Sachzusammenhang', 1, r => {
  const s = r.w([['Um {a} Uhr zeigt das Thermometer {x} °C, um {b} Uhr {y} °C. Wie stark hat sich die Temperatur im Mittel pro Stunde geändert?', '°C pro Stunde', 8, 20], ['Ein Akku hat um {a} Uhr {x} % Ladung, um {b} Uhr {y} %. Wie groß ist die mittlere Änderungsrate?', '% pro Stunde', 20, 90], ['Ein Wanderer ist um {a} Uhr auf {x} m Höhe, um {b} Uhr auf {y} m. Wie groß ist die mittlere Änderungsrate der Höhe?', 'm pro Stunde', 200, 900]]);
  const a = r.i(6, 12), d = r.i(2, 6), m = r.nz(-6, 9) * (s[2] > 100 ? 25 : s[2] > 15 ? 2 : .5), x = s[2] > 100 ? r.i(8, 16) * 50 : r.i(s[2] + 18, s[3] + 18 > 90 ? 76 : s[3] + 18), y = x + m * d; if (s[2] === 20 && (y > 100 || y < 0)) return E.gen.find(g => g.id === 'a1b').fn(r);
  return { t: s[0].replace('{a}', a).replace('{b}', a + d).replace('{x}', D(x)).replace('{y}', D(y)), f: [Z('Änderungsrate', m, { e: s[1] })],
    tipp: ['Unterschied der Werte geteilt durch die vergangene Zeit.'], weg: [`Unterschied: $${T(y)} - ${kl(x)} = ${T(y - x)}$`, `Vergangene Zeit: $${a + d} - ${a} = ${d}$ Stunden`, `$\\frac{${T(y - x)}}{${d}} = ${T(m)}$ ${s[1]}`],
    fehler: [{ a: y - x, sag: 'Das ist die gesamte Änderung. Gefragt ist die Änderung pro Stunde.' }], probe: () => eq(x + m * d, y) };
});

/* 2 · Momentane Änderungsrate */
neu('a2a', 'a2', 'Momentane Änderungsrate berechnen', 1, r => {
  const k = [r.nz(-2, 2), r.i(-4, 4), r.i(-5, 5), r.i(-6, 6)], x0 = r.nz(-3, 3), d = pab(k), m = pv(d, x0);
  return { t: `Gegeben ist ${satz('f', k)}. Berechne die momentane Änderungsrate an der Stelle $x = ${x0}$.`, f: [Z(`$f'(${x0}) =$`, m)],
    tipp: ['Momentane Änderungsrate ist die Steigung in genau einem Punkt. Dafür brauchst du die Ableitung.', `$f'(x) = ${poly(d)}$`],
    weg: [`Ableiten: $f'(x) = ${poly(d)}$`, `Einsetzen: $f'(${x0}) = ${setz(d, x0)} = ${T(m)}$`],
    fehler: [{ a: pv(k, x0), sag: 'Du hast in $f$ eingesetzt. Für die Änderungsrate musst du in $f\'$ einsetzen.' }], probe: () => eq(abl(x => pv(k, x), x0), m) };
});
neu('a2b', 'a2', 'Momentane Änderungsrate im Sachzusammenhang', 2, r => {
  const h0 = r.i(1, 12), v = r.i(2, 6) * 5; let t0; do t0 = r.i(1, 5); while (-5 * t0 * t0 + v * t0 + h0 <= 0); const m = v - 10 * t0;
  return { t: `Ein Ball wird senkrecht nach oben geworfen. Seine Höhe beträgt $h(t) = -5t^2 + ${v}t + ${h0}$ ($t$ in Sekunden, $h$ in Metern). Welche Geschwindigkeit hat er nach $${t0}$ ${t0 === 1 ? 'Sekunde' : 'Sekunden'}, und was passiert dort?`,
    f: [Z('Geschwindigkeit', m, { e: 'm/s' }), wahl(r, m > 0 ? ['Er steigt.', 'Er fällt.', 'Er ist am höchsten Punkt.'] : m < 0 ? ['Er fällt.', 'Er steigt.', 'Er ist am höchsten Punkt.'] : ['Er ist am höchsten Punkt.', 'Er steigt.', 'Er fällt.'], 'Der Ball …')],
    tipp: ['Geschwindigkeit ist die momentane Änderungsrate der Höhe, also $h\'(t)$.'], weg: [`$h'(t) = -10t + ${v}$`, `$h'(${t0}) = -10 \\cdot ${t0} + ${v} = ${T(m)}$`, m > 0 ? 'Positiv heißt: Die Höhe nimmt zu, der Ball steigt.' : m < 0 ? 'Negativ heißt: Die Höhe nimmt ab, der Ball fällt.' : 'Null heißt: waagerechte Tangente, der Ball ist am höchsten Punkt.'],
    fehler: [{ a: -5 * t0 * t0 + v * t0 + h0, sag: 'Das ist die Höhe. Gefragt ist die Geschwindigkeit, also die Ableitung.' }], probe: () => eq(abl(t => -5 * t * t + v * t + h0, t0), m) };
});

/* 3 · Ableitung = Steigung der Tangente */
neu('a3a', 'a3', 'Wo hat der Graph die Steigung m?', 2, r => {
  if (r.b(.45)) { const a = r.nz(-2, 2), x0 = r.i(-3, 4), m = r.i(-5, 5), b = m - 2 * a * x0, c = r.i(-5, 5), k = [a, b, c];
    return { t: `An welcher Stelle hat der Graph von ${satz('f', k)} die Steigung $${m}$?`, f: [Z('$x =$', x0)], tipp: ['Steigung heißt $f\'(x)$. Setze die Ableitung gleich der Steigung.'],
      weg: [`$f'(x) = ${poly(pab(k))}$`, `$${poly(pab(k))} = ${m}$`, `$${T(2 * a)}x = ${T(m - b)}$, also $x = ${T(x0)}$`], fehler: [{ a: pv(k, x0), sag: 'Das ist der y-Wert. Gefragt ist die Stelle, also $x$.' }], probe: () => eq(abl(x => pv(k, x), x0), m) }; }
  const a = r.w([1, -1, 2]), u = r.i(-3, 1), v = u + 2 * r.i(1, 2), m = r.i(-4, 6), k = [a, -3 * a * (u + v) / 2, 3 * a * u * v + m, r.i(-4, 4)], d = pab(k);
  return { t: `An welchen Stellen hat der Graph von ${satz('f', k)} die Steigung $${m}$?`, f: [M('$x$-Werte', [u, v])], tipp: ['Setze $f\'(x)$ gleich der Steigung.', 'Alles auf eine Seite bringen, dann pq-Formel.'],
    weg: [`$f'(x) = ${poly(d)}$`, `$${poly(d)} = ${m}$, also $${poly([d[0], d[1], d[2] - m])} = 0$`, `Durch $${d[0]}$ teilen: $${poly([1, -(u + v), u * v])} = 0$`, `pq-Formel: $x_1 = ${u}$, $x_2 = ${v}$`], probe: () => [u, v].every(x => eq(abl(z => pv(k, z), x), m)) };
});
neu('a3b', 'a3', 'Ableitung verstehen', 1, r => pool(r, [
  { q: 'Es gilt $f\'(3) = -2$. Was heißt das?', o: ['Bei $x = 3$ fällt der Graph mit Steigung $-2$.', 'Der Graph geht durch den Punkt $(3 \\mid -2)$.', 'Der Graph hat bei $x = 3$ einen Tiefpunkt.', 'Bei $x = -2$ hat der Graph die Steigung $3$.'], w: '$f\'(3)$ ist die Steigung der Tangente an der Stelle $x = 3$. Der Punkt $(3 \\mid -2)$ hätte mit $f(3) = -2$ zu tun.' },
  { q: 'Es gilt $f(2) = 5$ und $f\'(2) = 0$. Was ist sicher?', o: ['Im Punkt $(2 \\mid 5)$ ist die Tangente waagerecht.', 'Bei $x = 2$ liegt ein Hochpunkt.', 'Bei $x = 2$ liegt eine Nullstelle.', 'Der Graph fällt bei $x = 2$.'], w: 'Steigung 0 heißt waagerechte Tangente. Ob es ein Hochpunkt, Tiefpunkt oder Sattelpunkt ist, zeigt erst $f\'\'$ oder ein Vorzeichenwechsel.' },
  { q: 'Eine Funktion $h$ beschreibt die Höhe einer Pflanze in cm nach $t$ Wochen. Was beschreibt $h\'(4) = 1{,}5$?', o: ['Nach 4 Wochen wächst sie gerade mit 1,5 cm pro Woche.', 'Nach 4 Wochen ist sie 1,5 cm hoch.', 'In den ersten 4 Wochen ist sie 1,5 cm gewachsen.', 'Sie wächst im Mittel 1,5 cm pro Woche.'], w: 'Die Ableitung ist die momentane Änderungsrate, also das Wachstum genau zu diesem Zeitpunkt. Einheit: cm pro Woche.' },
  { q: 'Der Graph von $f$ hat bei $x = 1$ eine Tangente mit der Gleichung $y = 4x - 1$. Was weißt du?', o: ['$f(1) = 3$ und $f\'(1) = 4$', '$f(1) = 4$ und $f\'(1) = -1$', '$f(1) = -1$ und $f\'(1) = 4$', '$f(4) = 1$ und $f\'(4) = 3$'], w: 'Die Tangente berührt den Graphen: $f(1) = 4 \\cdot 1 - 1 = 3$. Ihre Steigung ist die Ableitung: $f\'(1) = 4$.' },
  { q: 'Der Graph von $f$ steigt im ganzen Intervall $[0;5]$. Was gilt für $f\'$?', o: ['$f\'(x) \\ge 0$ im Intervall', '$f\'(x)$ steigt im Intervall', '$f(x) > 0$ im Intervall', '$f\'\'(x) > 0$ im Intervall'], w: 'Steigender Graph heißt positive Steigung, also $f\'(x) \\ge 0$. $f$ selbst darf dabei negativ sein.' },
  { q: 'Was ist der Unterschied zwischen Sekante und Tangente?', o: ['Die Sekante schneidet in zwei Punkten (mittlere Rate), die Tangente berührt in einem (momentane Rate).', 'Die Tangente schneidet in zwei Punkten, die Sekante berührt in einem.', 'Beide sind dasselbe, nur mit anderem Namen.', 'Die Sekante ist immer steiler als die Tangente.'], w: 'Rücken die beiden Punkte der Sekante immer näher zusammen, wird aus ihr die Tangente. So entsteht aus der mittleren die momentane Änderungsrate.' }
]));

/* 4 · Grafisch ableiten und integrieren */
neu('a4a', 'a4', 'Welcher Graph ist die Ableitung?', 2, r => {
  const a = r.w([1, -1]) * r.w([.25, .2, .3]), u = r.w([-2, -1.5, -1]), v = u + r.w([2.5, 3, 3.5]), k = [a, -1.5 * a * (u + v), 3 * a * u * v, 0], y0 = -(pv(k, u) + pv(k, v)) / 2; k[3] = rund(y0, 1); const d = pab(k), o = { x: [-4, 4], y: [-4, 4], b: 200, h: 170, zahlen: false, sx: 1, sy: 1 };
  const g = f => plot({ ...o, kurven: [{ f, c: 2 }] });
  const opt = [g(x => pv(d, x)), g(x => -pv(d, x)), g(x => pv(d, x + 1.6)), g(x => 2 * d[0] * x * 1.2 + d[1])];
  return { t: 'Das ist der Graph von $f$. Welcher Graph gehört zu $f\'$?', bild: plot({ ...o, b: 300, h: 240, zahlen: true, kurven: [{ f: x => pv(k, x), c: 1 }], alt: 'Graph von f' }), f: [{ ...wahl(r, opt), bilder: true }],
    tipp: ['Wo $f$ einen Hoch- oder Tiefpunkt hat, hat $f\'$ eine Nullstelle.', 'Wo $f$ steigt, liegt $f\'$ über der x-Achse.'], weg: [`$f$ hat waagerechte Tangenten bei etwa $x = ${T(u, 1)}$ und $x = ${T(v, 1)}$. Dort muss $f'$ die x-Achse schneiden.`, `Dazwischen ${a > 0 ? 'fällt $f$, also liegt $f\'$ dort unter der x-Achse' : 'steigt $f$, also liegt $f\'$ dort über der x-Achse'}.`, '$f$ hat Grad 3, die Ableitung also Grad 2. Eine Gerade scheidet deshalb aus.'], probe: () => eq(pv(d, u), 0, 1e-6) && eq(pv(d, v), 0, 1e-6) };
});
neu('a4b', 'a4', 'Integral durch Kästchenzählen', 2, r => {
  const ys = [r.i(0, 3)], xs = [0]; let ok = false; while (!ok) { ys.length = xs.length = 1; ys[0] = r.i(0, 3); while (xs[xs.length - 1] < 8) { xs.push(Math.min(8, xs[xs.length - 1] + r.w([1, 2, 2, 3]))); ys.push(r.i(-3, 4)); } ok = true; for (let i = 1; i < xs.length; i++) if (ys[i] * ys[i - 1] < 0) { const n = xs[i - 1] + ys[i - 1] / (ys[i - 1] - ys[i]) * (xs[i] - xs[i - 1]); if (Math.abs(n * 2 - Math.round(n * 2)) > 1e-9) ok = false; } if (!ys.some(y => y < 0) || !ys.some(y => y > 1)) ok = false; }
  const f = x => { let i = 1; while (i < xs.length - 1 && x > xs[i]) i++; return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); };
  let pos = 0, neg = 0; for (let i = 1; i < xs.length; i++) { const dx = xs[i] - xs[i - 1], a = ys[i - 1], b = ys[i]; if (a * b >= 0) (a + b >= 0 ? pos += (a + b) / 2 * dx : neg -= (a + b) / 2 * dx); else { const n = a / (a - b) * dx; if (a > 0) { pos += a * n / 2; neg += -b * (dx - n) / 2; } else { neg += -a * n / 2; pos += b * (dx - n) / 2; } } }
  return { t: 'Bestimme $\\int_0^8 f(x)\\,dx$ mithilfe der Kästchen. Ein Kästchen hat den Flächeninhalt $1$.', bild: plot({ x: [0, 8], y: [-4, 5], b: 320, h: 230, sx: 1, sy: 1, kurven: [{ f: x => Math.max(0, f(x)), fl: [0, 8], nurFl: true, c: 1 }, { f: x => Math.min(0, f(x)), fl: [0, 8], nurFl: true, c: 3 }, { f, c: 1 }] }), f: [Z('Integral', pos - neg)],
    tipp: ['Flächen unter der x-Achse zählen beim Integral negativ.', 'Teile die Flächen in Dreiecke, Rechtecke und Trapeze.'], weg: [`Fläche über der x-Achse: $${T(pos)}$ Kästchen`, `Fläche unter der x-Achse: $${T(neg)}$ Kästchen`, `$\\int_0^8 f(x)\\,dx = ${T(pos)} - ${T(neg)} = ${T(pos - neg)}$`],
    fehler: [{ a: pos + neg, sag: 'Das ist der gesamte Flächeninhalt. Beim Integral wird der Teil unter der x-Achse abgezogen.' }], probe: () => eq(simp(f, 0, 8, 4800), pos - neg, 2e-3) };
});
neu('a4c', 'a4', 'Welcher Graph ist eine Stammfunktion?', 3, r => {
  const m = r.w([1, -1]) * r.w([.5, .75, 1]), n = r.w([-2, -1, 1, 2]), c = r.w([-1, 0, 1]), o = { x: [-4, 4], y: [-4, 4], b: 200, h: 170, zahlen: false, sx: 1, sy: 1 }, P = (s, u, w) => x => s * m / 2 * (x - u) ** 2 + w, g = f => plot({ ...o, kurven: [{ f, c: 2 }] }), w0 = -Math.sign(m) * 2 + c * .5;
  return { t: 'Das ist der Graph von $f$. Welcher Graph gehört zu einer Stammfunktion $F$ von $f$?', bild: plot({ ...o, b: 300, h: 240, zahlen: true, kurven: [{ f: x => m * (x - n), c: 1 }] }), f: [{ ...wahl(r, [g(P(1, n, w0)), g(P(-1, n, -w0)), g(P(1, -n, w0)), g(x => m * 1.6 * x + (n > 0 ? 1.5 : -1.5))]), bilder: true }],
    tipp: ['$f$ ist die Ableitung von $F$: Wo $f$ die x-Achse schneidet, hat $F$ einen Hoch- oder Tiefpunkt.'], weg: [`$f$ hat die Nullstelle $x = ${n}$. Dort hat $F$ eine waagerechte Tangente.`, `Bei $x = ${n}$ wechselt $f$ von ${m > 0 ? 'minus nach plus, also hat $F$ dort einen Tiefpunkt' : 'plus nach minus, also hat $F$ dort einen Hochpunkt'}.`, 'Wie hoch der Graph liegt, ist egal: Stammfunktionen unterscheiden sich nur um eine Konstante.'], probe: () => eq(abl(P(1, n, w0), n + 1), m) };
});

/* 5 · Geraden und Tangenten */
neu('a5a', 'a5', 'Tangentengleichung aufstellen', 2, r => {
  const k = r.b() ? [r.nz(-2, 2), r.i(-4, 4), r.i(-4, 4)] : [r.w([1, -1]), r.i(-3, 3), r.i(-3, 3), r.i(-3, 3)], x0 = r.nz(-2, 3), y = pv(k, x0), m = pv(pab(k), x0), b = y - m * x0;
  return { t: `Bestimme die Gleichung der Tangente an den Graphen von ${satz('f', k)} an der Stelle $x = ${x0}$. Schreibe sie als $y = mx + b$.`, f: [Z('$m =$', m), Z('$b =$', b)],
    tipp: ['Du brauchst die Steigung $m = f\'(' + x0 + ')$ und den Punkt $P(' + x0 + ' \\mid f(' + x0 + '))$.', 'Setze den Punkt in $y = mx + b$ ein und löse nach $b$ auf.'],
    weg: [`$f'(x) = ${poly(pab(k))}$, also $m = f'(${x0}) = ${T(m)}$`, `$f(${x0}) = ${T(y)}$, also $P(${x0} \\mid ${T(y)})$`, `$${T(y)} = ${T(m)} \\cdot ${kl(x0)} + b$, also $b = ${T(b)}$`, `Tangente: $y = ${poly([m, b])}$`],
    fehler: [{ i: 1, a: y, sag: 'Das ist der y-Wert des Punktes. $b$ bekommst du erst, wenn du ihn in $y = mx + b$ einsetzt.' }, { i: 0, a: y, sag: 'Für die Steigung musst du in $f\'$ einsetzen, nicht in $f$.' }], probe: () => { const g = x => pv(k, x); return eq(abl(g, x0), m) && eq(m * x0 + b, g(x0)); } };
});
neu('a5b', 'a5', 'Gerade durch zwei Punkte', 1, r => {
  const m = r.w([-3, -2, -1.5, -1, -.5, .5, 1, 1.5, 2, 3]), x1 = 2 * r.i(-3, 1), x2 = x1 + 2 * r.i(1, 3), b = r.i(-5, 5), y1 = m * x1 + b, y2 = m * x2 + b;
  return { t: `Eine Gerade geht durch $P(${x1} \\mid ${T(y1)})$ und $Q(${x2} \\mid ${T(y2)})$. Bestimme ihre Gleichung $y = mx + b$.`, f: [Z('$m =$', m), Z('$b =$', b)], tipp: ['$m = \\frac{y_2 - y_1}{x_2 - x_1}$', 'Danach einen Punkt einsetzen und nach $b$ auflösen.'],
    weg: [`$m = \\frac{${T(y2)} - ${kl(y1)}}{${x2} - ${kl(x1)}} = \\frac{${T(y2 - y1)}}{${x2 - x1}} = ${T(m)}$`, `$P$ einsetzen: $${T(y1)} = ${T(m)} \\cdot ${kl(x1)} + b$, also $b = ${T(b)}$`, `$y = ${poly([m, b])}$`],
    fehler: [{ i: 0, a: 1 / m, sag: 'Du hast den Bruch umgedreht: y-Unterschied oben, x-Unterschied unten.' }], probe: () => eq(m * x1 + b, y1) && eq(m * x2 + b, y2) };
});

/* 6 · Ableitungen */
neu('a6a', 'a6', 'Ganzrationale Funktion ableiten', 1, r => {
  const n = r.i(3, 4), k = [B(r.nz(-3, 3), r.w([1, 1, 2, 4, n])), ...Array.from({ length: n - 1 }, () => B(r.i(-5, 5), r.w([1, 1, 2]))), B(r.i(-6, 6))], d = pab(k), tex = poly(d);
  return { t: `Leite ab: ${satz('f', k)}`, f: [F("$f'(x) =$", d.map((c, i) => `(${c.p}/${c.q})*x^${n - 1 - i}`).join('+'), { tex })], tipp: ['Jeder Summand einzeln: Hochzahl nach vorne multiplizieren, dann Hochzahl minus 1.', 'Zahlen ohne $x$ fallen weg.'],
    weg: [...k.slice(0, -1).map((c, i) => c.p ? `$${poly(k.map((q, j) => j === i ? q : 0))}$ wird zu $${poly(d.map((q, j) => j === i ? q : 0))}$` : null).filter(Boolean), `$f'(x) = ${tex}$`], probe: () => [.7, -1.2].every(x => eq(abl(z => pv(k, z), x), pv(d, x))) };
});
neu('a6b', 'a6', 'Summe mit e-Funktion ableiten', 1, r => {
  const a = r.nz(-4, 5), b = r.nz(-3, 4), c = r.nz(-6, 6), n = r.i(2, 3), f = x => a * Math.exp(x) + b * x ** n + c * x, ex = `${a === 1 ? '' : a === -1 ? '-' : a}e^{x}`;
  return { t: `Leite ab: $f(x) = ${ex} ${vz(b).replace(/^([+-]) 1$/, '$1 ')}x^{${n}} ${vz(c).replace(/^([+-]) 1$/, '$1 ')}x$`, f: [F("$f'(x) =$", `${a}*e^x+(${b * n})*x^${n - 1}+(${c})`, { tex: `${ex} ${vz(b * n)}x${n > 2 ? '^{' + (n - 1) + '}' : ''} ${vz(c)}` })], tipp: ['$e^x$ bleibt beim Ableiten $e^x$. Der Faktor davor bleibt stehen.'],
    weg: [`$${ex}$ bleibt $${ex}$`, `$${poly([b, ...Array(n).fill(0)])}$ wird zu $${poly([b * n, ...Array(n - 1).fill(0)])}$`, `$${poly([c, 0])}$ wird zu $${c}$`, `$f'(x) = ${ex} ${vz(b * n)}x${n > 2 ? '^{2}' : ''} ${vz(c)}$`], fehler: [{ a: `${a}*x*e^(x-1)+(${b * n})*x^${n - 1}+(${c})`, sag: 'Bei $e^x$ gilt die Potenzregel nicht. Die Ableitung von $e^x$ ist wieder $e^x$.' }], probe: () => [.4, -1].every(x => eq(abl(f, x), a * Math.exp(x) + b * n * x ** (n - 1) + c)) };
});

/* 7 · Ableitungsregeln */
neu('a7a', 'a7', 'Kettenregel', 2, r => {
  if (r.b()) { const a = r.nz(-4, 5), b = r.nz(-7, 7), n = r.i(2, 5), c = r.w([1, 1, 2, 3]);
    return { t: `Leite ab: $f(x) = ${c === 1 ? '' : c}(${poly([a, b])})^{${n}}$`, f: [F("$f'(x) =$", `${c * a * n}*(${a}*x+(${b}))^${n - 1}`, { tex: `${T(c * a * n)}(${poly([a, b])})${n > 2 ? '^{' + (n - 1) + '}' : ''}` })], tipp: ['Äußere Ableitung mal innere Ableitung.', `Innere Funktion: $${poly([a, b])}$, ihre Ableitung ist $${a}$.`],
      weg: [`Innere Funktion: $u = ${poly([a, b])}$ mit $u' = ${a}$`, `Äußere Funktion: $${c === 1 ? '' : c}u^{${n}}$, abgeleitet $${c * n}u${n > 2 ? '^{' + (n - 1) + '}' : ''}$`, `$f'(x) = ${c * n}(${poly([a, b])})${n > 2 ? '^{' + (n - 1) + '}' : ''} \\cdot ${kl(a)} = ${T(c * a * n)}(${poly([a, b])})${n > 2 ? '^{' + (n - 1) + '}' : ''}$`],
      fehler: [{ a: `${c * n}*(${a}*x+(${b}))^${n - 1}`, sag: `Die innere Ableitung fehlt: noch mal $${a}$ rechnen.` }], probe: () => [.3, -1.1].every(x => eq(abl(z => c * (a * z + b) ** n, x), c * a * n * (a * x + b) ** (n - 1), 1e-3)) }; }
  const a = r.w([-3, -2, -1, -.5, .5, 2, 3]), b = r.i(-5, 5), c = r.nz(-5, 6);
  return { t: `Leite ab: $f(x) = ${c === 1 ? '' : c === -1 ? '-' : c}e^{${poly([a, b])}}$`, f: [F("$f'(x) =$", `${c * a}*e^(${a}*x+(${b}))`, { tex: `${K(c * a)}e^{${poly([a, b])}}` })], tipp: ['Der Exponent bleibt, wie er ist. Davor kommt die Ableitung des Exponenten.'],
    weg: [`Exponent: $${poly([a, b])}$, abgeleitet $${T(a)}$`, `$f'(x) = ${T(c)} \\cdot ${kl(a)} \\cdot e^{${poly([a, b])}} = ${K(c * a)}e^{${poly([a, b])}}$`], fehler: [{ a: `${c}*e^(${a}*x+(${b}))`, sag: `Die innere Ableitung fehlt: noch mal $${T(a)}$ rechnen.` }], probe: () => [.3, -.4].every(x => eq(abl(z => c * Math.exp(a * z + b), x), c * a * Math.exp(a * x + b), 1e-3)) };
});
neu('a7b', 'a7', 'Produktregel mit e-Funktion', 2, r => {
  const a = r.nz(-3, 4), b = r.i(-5, 6), k = r.w([1, 1, 2, -1, -2, .5]), g = x => (a * x + b) * Math.exp(k * x), ex = `e^{${poly([k, 0])}}`, p = [k * a, a + k * b];
  return { t: `Leite ab und fasse zusammen: $f(x) = ${b ? `(${poly([a, b])}) \\cdot ` : `${a === 1 ? '' : a === -1 ? '-' : a}x \\cdot `}${ex}$`, f: [F("$f'(x) =$", `(${p[0]}*x+(${p[1]}))*e^(${k}*x)`, { tex: `(${poly(p)})${ex}` })], tipp: ['Produktregel: $u\' \\cdot v + u \\cdot v\'$', `$u = ${poly([a, b])}$, $u' = ${a}$, $v = ${ex}$, $v' = ${K(k)}${ex}$`],
    weg: [`$u = ${poly([a, b])}$, $u' = ${a}$ und $v = ${ex}$, $v' = ${k === 1 ? '' : k === -1 ? '-' : T(k)}${ex}$`, `$f'(x) = ${a} \\cdot ${ex} + (${poly([a, b])}) \\cdot ${k === 1 ? '' : k === -1 ? '(-1) \\cdot ' : kl(k) + ' \\cdot '}${ex}$`, `$${ex}$ ausklammern: $f'(x) = (${poly(p)})${ex}$`],
    fehler: [{ a: `${a * k}*e^(${k}*x)`, sag: 'Du hast die Ableitungen einfach multipliziert. Beim Produkt gilt $u\'v + uv\'$.' }, ...(k !== 1 ? [{ a: `(${a}*x+(${a + b}))*e^(${k}*x)`, sag: `Bei $${ex}$ fehlt die innere Ableitung $${T(k)}$.` }] : [])], probe: () => [.5, -.8].every(x => eq(abl(g, x), pv(p, x) * Math.exp(k * x), 1e-3)) };
});
neu('a7c', 'a7', 'Ableiten mit Parameter', 3, r => {
  const c = r.i(1, 4), d = r.nz(-4, 4), v = r.w([0, 1, 2]), [t, l, x] = [[`${c === 1 ? '' : c}ax^{3} ${vz(d)}ax + a^{2}`, `${3 * c}*a*x^2+(${d})*a`, `${3 * c}ax^{2} ${vz(d)}a`], [`x^{3} - ${c === 1 ? '' : c}ax^{2} + ${Math.abs(d)}a`, `3*x^2-${2 * c}*a*x`, `3x^{2} - ${2 * c}ax`], [`${c === 1 ? '' : c}e^{ax} + a`, `${c}*a*e^(a*x)`, `${c === 1 ? '' : c}ae^{ax}`]][v];
  return { t: `Leite nach $x$ ab. $a$ ist ein fester Parameter: $f_a(x) = ${t.replace(/([+-]) 1a/g, '$1 a').replace(/ 1a/g, ' a')}$`, f: [F("$f_a'(x) =$", l, { vars: ['x', 'a'], tex: x.replace(/([+-]) 1a/g, '$1 a') })], tipp: ['Behandle $a$ wie eine normale Zahl.', 'Summanden, in denen kein $x$ steht, fallen weg, auch wenn ein $a$ drinsteht.'], weg: ['$a$ ist eine feste Zahl, also gelten Faktor- und Potenzregel wie gewohnt.', v === 2 ? 'Bei $e^{ax}$ ist die innere Ableitung $a$. Das einzelne $a$ fällt weg.' : `Der Summand ohne $x$ fällt weg.`, `$f_a'(x) = ${x.replace(/([+-]) 1a/g, '$1 a')}$`],
    probe: () => { const g = E.lies(t.replace(/\{|\}/g, m => m === '{' ? '(' : ')')), h = E.lies(l), a = 1.3; return eq(abl(z => g({ x: z, a }), .6), h({ x: .6, a }), 1e-3); } };
});

/* 8 · Gleichungen lösen */
neu('a8a', 'a8', 'Gleichung durch Ausklammern lösen', 1, r => {
  if (r.b()) { const a = r.nz(-3, 3), u = r.nz(-6, 6), n = r.i(2, 4), k = [a, -a * u, ...Array(n - 1).fill(0)];
    return { t: `Löse die Gleichung $${poly(k)} = 0$.`, f: [M('$x$-Werte', [0, u])], tipp: [`Klammere die höchste Potenz aus, die überall drinsteckt: $x${n > 2 ? '^{' + (n - 1) + '}' : ''}$`, 'Ein Produkt ist null, wenn einer der Faktoren null ist.'], weg: [`$x${n > 2 ? '^{' + (n - 1) + '}' : ''} \\cdot (${poly([a, -a * u])}) = 0$`, `$x = 0$ oder $${poly([a, -a * u])} = 0$`, `$x_1 = 0$, $x_2 = ${u}$`], fehler: [{ a: [u], sag: 'Die Lösung $x = 0$ fehlt. Nie durch $x$ teilen, immer ausklammern.' }], probe: () => [0, u].every(x => eq(pv(k, x), 0)) }; }
  let u = r.nz(-5, 5), v; do v = r.nz(-5, 5); while (v === u); const a = r.w([1, 1, 2, -1]), k = [a, -a * (u + v), a * u * v, 0];
  return { t: `Löse die Gleichung $${poly(k)} = 0$.`, f: [M('$x$-Werte', [0, u, v])], tipp: ['Zuerst $x$ ausklammern.', 'Dann bleibt eine quadratische Gleichung für die pq-Formel.'], weg: [`$${a === 1 ? '' : a === -1 ? '-' : a}x \\cdot (${poly([1, -(u + v), u * v])}) = 0$`, `$x_1 = 0$ oder $${poly([1, -(u + v), u * v])} = 0$`, `pq-Formel: $x_2 = ${u}$, $x_3 = ${v}$`], fehler: [{ a: [u, v], sag: 'Die Lösung $x = 0$ fehlt. Sie kommt vom ausgeklammerten $x$.' }], probe: () => [0, u, v].every(x => eq(pv(k, x), 0)) };
});
neu('a8b', 'a8', 'pq-Formel', 1, r => {
  const a = r.w([1, 1, 2, -1, 3, .5]), u = r.i(-7, 6), v = u + r.i(1, 7), k = [a, -a * (u + v), a * u * v], p = -(u + v), q = u * v, w = ((v - u) / 2) ** 2;
  return { t: `Löse die Gleichung $${poly(k)} = 0$.`, f: [M('$x$-Werte', [u, v])], tipp: [a === 1 ? 'pq-Formel: $x_{1,2} = -\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}$' : `Zuerst durch $${T(a)}$ teilen, damit vor $x^2$ eine 1 steht.`, `$p = ${p}$, $q = ${q}$`],
    weg: [...(a === 1 ? [] : [`Durch $${T(a)}$ teilen: $${poly([1, p, q])} = 0$`]), `$p = ${p}$, $q = ${q}$`, `$x_{1,2} = ${T(-p / 2)} \\pm \\sqrt{${T(p * p / 4)} ${vz(-q)}} = ${T(-p / 2)} \\pm \\sqrt{${T(w)}} = ${T(-p / 2)} \\pm ${T(Math.sqrt(w))}$`, `$x_1 = ${u}$, $x_2 = ${v}$`], fehler: [{ a: [-u, -v], sag: 'Vorzeichenfehler: In der pq-Formel steht $-\\frac{p}{2}$.' }], probe: () => [u, v].every(x => eq(pv(k, x), 0)) };
});
neu('a8c', 'a8', 'Gleichung mit e-Funktion', 3, r => {
  const k = r.w([2, 3, -1, -2, .5, 4]), c = r.i(2, 9), m = r.w([1, 2, 3]), x = Math.log(c) / k, L = `\\ln(${c})`, tx = k === -1 ? '-' + L : k === .5 ? '2' + L : k < 0 ? `-\\frac{${L}}{${-k}}` : `\\frac{${L}}{${k}}`;
  return { t: `Löse die Gleichung $${m === 1 ? '' : m}e^{${poly([k, 0])}} = ${m * c}$. Du darfst $\\ln$ stehen lassen.`, f: [Z('$x =$', x, { zeig: `$${tx} \\approx ${T(x, 3)}$` })], tipp: ['Bringe die e-Funktion allein auf eine Seite.', 'Dann auf beiden Seiten $\\ln$ anwenden: $\\ln(e^u) = u$'], weg: [...(m === 1 ? [] : [`Durch $${m}$ teilen: $e^{${poly([k, 0])}} = ${c}$`]), `$\\ln$ anwenden: $${poly([k, 0])} = \\ln(${c})$`, `$x = ${tx} \\approx ${T(x, 3)}$`], fehler: [{ a: Math.log(c), sag: `Teile noch durch $${T(k)}$.` }], probe: () => eq(m * Math.exp(k * x), m * c) };
});

/* 9 · Funktionswerte */
neu('a9a', 'a9', 'Funktionswert berechnen', 1, r => {
  const k = [B(r.nz(-3, 3), r.w([1, 2])), B(r.i(-3, 3)), B(r.i(-5, 5)), B(r.i(-7, 7))], x = r.w([-4, -3, -2, -1, 2, 3, 4]), y = pv(k, x);
  return { t: `Berechne ohne Taschenrechner $f(${x})$ für ${satz('f', k)}.`, f: [Z(`$f(${x}) =$`, y)], tipp: [x < 0 ? 'Negative Zahlen beim Einsetzen immer in Klammern.' : 'Erst die Potenzen, dann mal, dann plus und minus.', `$${kl(x)}^2 = ${x * x}$ und $${kl(x)}^3 = ${x ** 3}$`], weg: [`$f(${x}) = ${setz(k, x)}$`, `$= ${k.map((c, i) => c.mal(B(x ** (3 - i)))).filter(c => c.p).map((c, i) => i ? vz(c.v) : T(c.v)).join(' ') || '0'} = ${T(y)}$`], fehler: [{ a: pv(k, -x), sag: 'Vorzeichenfehler: Achte bei ungeraden Hochzahlen auf das Minus.' }], probe: () => eq(k.map(val).reduce((s, c, i) => s + c * x ** (3 - i), 0), y) };
});
neu('a9b', 'a9', 'Zu einem Funktionswert das x finden', 2, r => {
  const u = r.i(-5, 3), v = u + r.i(1, 6), a = r.w([1, 1, 2, -1]), c = r.nz(-6, 8), k = [a, -a * (u + v), a * u * v + c];
  return { t: `Für welche $x$ gilt $f(x) = ${c}$? Gegeben ist ${satz('f', k)}.`, f: [M('$x$-Werte', [u, v])], tipp: [`Setze den Funktionsterm gleich $${c}$ und bringe alles auf eine Seite.`], weg: [`$${poly(k)} = ${c}$`, `$${poly([k[0], k[1], k[2] - c])} = 0$`, ...(a === 1 ? [] : [`Durch $${a}$ teilen: $${poly([1, -(u + v), u * v])} = 0$`]), `pq-Formel: $x_1 = ${u}$, $x_2 = ${v}$`], fehler: [{ a: [pv(k, c)], sag: `Du hast $${c}$ für $x$ eingesetzt. Gegeben ist aber der y-Wert.` }], probe: () => [u, v].every(x => eq(pv(k, x), c)) };
});
neu('a9c', 'a9', 'Parameter aus einem Punkt bestimmen', 2, r => {
  const a = r.nz(-4, 5), c = r.i(1, 3), p = r.w([1, 2, -1, 3]), q = r.w([1, 2, 3]), y = p ** 3 * c - a * p + q * a; if (p === q) return E.gen.find(g => g.id === 'a9c').fn(r);
  return { t: `Gegeben ist die Schar $f_a(x) = ${c === 1 ? '' : c}x^{3} - ax + ${q === 1 ? '' : q}a$. Für welches $a$ geht der Graph durch $P(${p} \\mid ${y})$?`, f: [Z('$a =$', a)], tipp: [`Setze $x = ${p}$ ein und das Ergebnis gleich $${y}$.`], weg: [`$f_a(${p}) = ${c * p ** 3} ${p < 0 ? '+' : '-'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}a + ${q === 1 ? '' : q}a = ${c * p ** 3} ${vz(q - p).replace(/ 1$/, ' ')}a$`, `$${c * p ** 3} ${vz(q - p).replace(/ 1$/, ' ')}a = ${y}$`, `$${q - p === 1 ? '' : q - p === -1 ? '-' : q - p}a = ${y - c * p ** 3}$, also $a = ${a}$`], probe: () => eq(c * p ** 3 - a * p + q * a, y) };
});

/* 10 · Kurvendiskussion */
neu('a10a', 'a10', 'Nullstellen bestimmen', 1, r => {
  const v = r.i(0, 2);
  if (v === 0) { const c = r.i(1, 5), g = r.w([1, 2]), k = [g, 0, -g * c * c]; return { t: `Bestimme alle Nullstellen von $f(x) = (${poly(k)}) \\cdot e^{x}$.`, f: [M('Nullstellen', [c, -c])], tipp: ['$e^x$ ist nie null. Es reicht, die Klammer anzuschauen.'], weg: ['$e^x > 0$ für alle $x$, also muss die Klammer null sein.', `$${poly(k)} = 0$, also $x^{2} = ${c * c}$`, `$x_1 = ${c}$, $x_2 = -${c}$`], fehler: [{ a: [c], sag: `$x^2 = ${c * c}$ hat zwei Lösungen, auch die negative.` }], probe: () => eq(pv(k, c), 0) && eq(pv(k, -c), 0) }; }
  let u = r.nz(-5, 5), w; do w = r.nz(-5, 5); while (w === u); const a = r.w([1, -1, 2, .5]), k = v === 1 ? [a, -a * (u + w), a * u * w] : [a, -a * (u + w), a * u * w, 0], L = v === 1 ? [u, w] : [0, u, w];
  return { t: `Bestimme alle Nullstellen von ${satz('f', k)}.`, f: [M('Nullstellen', L)], tipp: ['$f(x) = 0$ setzen.', v === 1 ? 'pq-Formel' : 'Erst $x$ ausklammern, dann pq-Formel.'], weg: [`$${poly(k)} = 0$`, ...(v === 2 ? [`Ausklammern: $x \\cdot (${poly(k.slice(0, 3))}) = 0$, also $x_1 = 0$`] : []), `Durch $${T(a)}$ teilen: $${poly([1, -(u + w), u * w])} = 0$`, `pq-Formel: $${v === 2 ? 'x_2' : 'x_1'} = ${u}$, $${v === 2 ? 'x_3' : 'x_2'} = ${w}$`], probe: () => L.every(x => eq(pv(k, x), 0)) };
});
neu('a10b', 'a10', 'Hoch- und Tiefpunkt berechnen', 2, r => {
  const u = r.i(-3, 2), v = u + 2 * r.i(1, 2), a = r.w([1, -1, .5]), k = [a, -1.5 * a * (u + v), 3 * a * u * v, r.i(-4, 5)], d = pab(k), d2 = pab(d), xH = a > 0 ? u : v, xT = a > 0 ? v : u, yH = pv(k, xH), yT = pv(k, xT);
  return { t: `Bestimme Hochpunkt und Tiefpunkt des Graphen von ${satz('f', k)}.`, f: [Z('Hochpunkt $x =$', xH), Z('$y =$', yH), Z('Tiefpunkt $x =$', xT), Z('$y =$', yT)], tipp: ['Notwendig: $f\'(x) = 0$. Hinreichend: $f\'\'$ einsetzen.', '$f\'\'(x) < 0$ heißt Hochpunkt, $f\'\'(x) > 0$ heißt Tiefpunkt.'],
    weg: [`$f'(x) = ${poly(d)}$, $f''(x) = ${poly(d2)}$`, `$f'(x) = 0$: durch $${T(d[0])}$ teilen, $${poly([1, -(u + v), u * v])} = 0$, also $x_1 = ${u}$, $x_2 = ${v}$`, `$f''(${xH}) = ${T(pv(d2, xH))} < 0$: Hochpunkt. $f''(${xT}) = ${T(pv(d2, xT))} > 0$: Tiefpunkt.`, `$f(${xH}) = ${T(yH)}$ und $f(${xT}) = ${T(yT)}$`, `$H(${xH} \\mid ${T(yH)})$, $T(${xT} \\mid ${T(yT)})$`],
    fehler: [{ i: 0, a: xT, sag: 'Hoch- und Tiefpunkt vertauscht: $f\'\' < 0$ ist der Hochpunkt.' }, { i: 1, a: 0, sag: 'Den y-Wert mit $f$ ausrechnen, nicht mit $f\'$.' }], probe: () => { const g = x => pv(k, x); return eq(abl(g, xH), 0) && eq(abl(g, xT), 0) && g(xH) > g(xH + .1) && g(xH) > g(xH - .1) && g(xT) < g(xT + .1); } };
});
neu('a10c', 'a10', 'Wendepunkt berechnen', 2, r => {
  const a = r.w([1, -1, 2, .5]), w = r.i(-3, 3), k = [a, -3 * a * w, r.i(-6, 6), r.i(-5, 5)], d2 = pab(pab(k)), y = pv(k, w);
  return { t: `Bestimme den Wendepunkt des Graphen von ${satz('f', k)}.`, f: [Z('$x =$', w), Z('$y =$', y)], tipp: ['Notwendig: $f\'\'(x) = 0$. Hinreichend: $f\'\'\'(x) \\neq 0$.', 'Den y-Wert mit $f$ ausrechnen.'], weg: [`$f'(x) = ${poly(pab(k))}$`, `$f''(x) = ${poly(d2)}$, $f'''(x) = ${T(6 * a)}$`, `$f''(x) = 0$ ergibt $x = ${w}$`, `$f'''(${w}) = ${T(6 * a)} \\neq 0$, also Wendestelle`, `$f(${w}) = ${T(y)}$, also $W(${w} \\mid ${T(y)})$`], fehler: [{ i: 1, a: pv(pab(k), w), sag: 'Das ist die Steigung im Wendepunkt. Für den y-Wert in $f$ einsetzen.' }], probe: () => { const g = x => pv(k, x), h = .01; return Math.abs((g(w + h) - 2 * g(w) + g(w - h)) / h / h) < 1e-5 * 1e3; } };
});
neu('a10d', 'a10', 'Symmetrie erkennen', 1, r => {
  const v = r.i(0, 2), c = () => r.nz(-5, 5), k = v === 0 ? [r.nz(-3, 3), 0, c(), 0, r.i(-6, 6)] : v === 1 ? [r.nz(-3, 3), 0, c(), 0] : r.b() ? [r.nz(-3, 3), 0, c(), r.nz(-6, 6)] : [r.nz(-3, 3), c(), c(), 0, r.i(-4, 4)], o = ['achsensymmetrisch zur y-Achse', 'punktsymmetrisch zum Ursprung', 'keins von beiden'];
  return { t: `Welche Symmetrie hat der Graph von ${satz('f', k)}?`, f: [W(o, v)], tipp: ['Schau nur auf die Hochzahlen. Eine Zahl ohne $x$ zählt als $x^0$, also als gerade.'], weg: [`Hochzahlen: ${k.map((x, i) => x ? k.length - 1 - i : null).filter(x => x !== null).join(', ')}`, v === 0 ? 'Nur gerade Hochzahlen: $f(-x) = f(x)$, achsensymmetrisch zur y-Achse.' : v === 1 ? 'Nur ungerade Hochzahlen: $f(-x) = -f(x)$, punktsymmetrisch zum Ursprung.' : 'Gerade und ungerade Hochzahlen gemischt: keine dieser beiden Symmetrien.'], probe: () => { const g = x => pv(k, x), s = eq(g(1.3), g(-1.3)), p = eq(g(1.3), -g(-1.3)); return v === 0 ? s : v === 1 ? p : !s && !p; } };
});
neu('a10e', 'a10', 'Extrempunkt bei einer e-Funktion', 3, r => {
  const a = r.w([1, 2, -1, 3]), s = r.w([1, -1]), x0 = r.i(-3, 3), b = -a * x0 - s * a, k = [a, b], y = (a * x0 + b) * Math.exp(s * x0), hoch = -s * a * -1 * s < 0 ? null : null, zwei = a * s; // f'' an der Stelle hat das Vorzeichen von a*s
  const ex = s === 1 ? 'e^{x}' : 'e^{-x}', p = [s * a, a + s * b], tief = zwei > 0;
  return { t: `Der Graph von $f(x) = (${poly(k)}) \\cdot ${ex}$ hat genau einen Extrempunkt. Bestimme ihn und seine Art.`, f: [Z('$x =$', x0), Z('$y =$', y, { n: 3 }), W(['Hochpunkt', 'Tiefpunkt'], tief ? 1 : 0)], tipp: ['Produktregel, dann $' + ex + '$ ausklammern.', `$${ex}$ ist nie null, also muss die Klammer null sein.`],
    weg: [`$f'(x) = ${a} \\cdot ${ex} + (${poly(k)}) \\cdot ${s === 1 ? '' : '(-1) \\cdot '}${ex} = (${poly(p)})${ex}$`, `$${poly(p)} = 0$, also $x = ${x0}$`, `Vorzeichenwechsel von $f'$ bei $x = ${x0}$ ${tief ? 'von minus nach plus: Tiefpunkt' : 'von plus nach minus: Hochpunkt'}`, `$f(${x0}) = ${T(a * x0 + b)} \\cdot e^{${s * x0}} \\approx ${T(y, 3)}$`], probe: () => { const g = x => (a * x + b) * Math.exp(s * x); return eq(abl(g, x0), 0, 1e-3) && (tief ? g(x0) < g(x0 + .1) && g(x0) < g(x0 - .1) : g(x0) > g(x0 + .1) && g(x0) > g(x0 - .1)); } };
});
neu('a10f', 'a10', 'Wendepunkt einer Schar', 3, r => {
  const c = r.i(1, 3), q = r.i(1, 4), v = r.b(), [t, wx, wy, tx, ty, s] = v ? [`${c === 1 ? '' : c}x^{3} - ax + ${q === 1 ? '' : q}a`, '0', `${q}*a`, '0', `${q === 1 ? '' : q}a`, [`$f_a'(x) = ${3 * c}x^{2} - a$, $f_a''(x) = ${6 * c}x$`, `$${6 * c}x = 0$, also $x = 0$, egal wie groß $a$ ist`, `$f_a(0) = ${q === 1 ? '' : q}a$`]] : [`x^{3} - 3ax^{2} + ${q}`, 'a', `-2*a^3+${q}`, 'a', `-2a^{3} + ${q}`, ['$f_a\'(x) = 3x^{2} - 6ax$, $f_a\'\'(x) = 6x - 6a$', '$6x - 6a = 0$, also $x = a$', `$f_a(a) = a^{3} - 3a^{3} + ${q} = -2a^{3} + ${q}$`]];
  return { t: `Gegeben ist die Schar $f_a(x) = ${t}$. Zeige, dass jeder Graph genau einen Wendepunkt hat, und gib ihn an. Die Koordinaten dürfen von $a$ abhängen.`, f: [F('$x =$', wx, { vars: ['a'], tex: tx }), F('$y =$', wy, { vars: ['a'], tex: ty })], tipp: ['Rechne ganz normal und behandle $a$ wie eine Zahl.', '$f_a\'\'(x) = 0$ lösen, dann $f_a\'\'\' \\neq 0$ prüfen.'], weg: [...s, `$f_a'''(x) = ${v ? 6 * c : 6} \\neq 0$, also ist es immer eine Wendestelle`, `$W(${tx} \\mid ${ty})$`], probe: () => { const g = E.lies(t.replace(/\{|\}/g, m => m === '{' ? '(' : ')')), a = 1.4, x0 = E.lies(wx)({ a }), f = x => g({ x, a }), h = .01; return Math.abs((f(x0 + h) - 2 * f(x0) + f(x0 - h)) / h / h) < 1e-3 && eq(f(x0), E.lies(wy)({ a })); } };
});

/* 11 · Schnittpunkte */
neu('a11a', 'a11', 'Schnittstellen zweier Graphen', 2, r => {
  const u = r.i(-4, 2), v = u + r.i(1, 6), a = r.w([1, 1, -1, 2]), m = r.i(-3, 3), n = r.i(-4, 5), k = [a, -a * (u + v) + m, a * u * v + n];
  return { t: `Wo schneiden sich die Graphen von ${satz('f', k)} und ${satz('g', [m, n])}? Gib die $x$-Werte an.`, f: [M('$x$-Werte', [u, v])], tipp: ['$f(x) = g(x)$ setzen und alles auf eine Seite bringen.'], weg: [`$${poly(k)} = ${poly([m, n])}$`, `$${poly([a, -a * (u + v), a * u * v])} = 0$`, ...(a === 1 ? [] : [`Durch $${a}$ teilen: $${poly([1, -(u + v), u * v])} = 0$`]), `pq-Formel: $x_1 = ${u}$, $x_2 = ${v}$`, `Punkte: $(${u} \\mid ${T(m * u + n)})$ und $(${v} \\mid ${T(m * v + n)})$`], probe: () => [u, v].every(x => eq(pv(k, x), m * x + n)) };
});
/* 12 · Bedingungen deuten */
neu('a12a', 'a12', 'Bedingungen deuten', 1, r => pool(r, [
  { q: 'An einer Stelle gilt $f\'(2) = 0$ und $f\'\'(2) = -3$. Was liegt dort?', o: ['ein Hochpunkt', 'ein Tiefpunkt', 'ein Wendepunkt', 'eine Nullstelle'], w: '$f\'(2) = 0$: waagerechte Tangente. $f\'\'(2) < 0$: Rechtskurve, der Graph ist nach unten gebogen wie ein Berg. Also Hochpunkt.' },
  { q: 'An einer Stelle gilt $f\'(1) = 0$ und $f\'\'(1) = 4$. Was liegt dort?', o: ['ein Tiefpunkt', 'ein Hochpunkt', 'ein Wendepunkt', 'ein Sattelpunkt'], w: '$f\'\'(1) > 0$ heißt Linkskurve, der Graph ist nach oben gebogen wie ein Tal. Also Tiefpunkt.' },
  { q: 'Was bedeutet eine Wendestelle im Sachzusammenhang, wenn $f$ dort steigt?', o: ['Dort ist der Anstieg am stärksten (oder am schwächsten).', 'Dort ist der größte Wert erreicht.', 'Dort beginnt $f$ zu fallen.', 'Dort ist der Wert null.'], w: 'An der Wendestelle hat $f\'$ einen Extremwert. Die Steigung ist dort also am größten oder am kleinsten.' },
  { q: 'Der Graph von $f\'$ schneidet die x-Achse bei $x = 3$ von oben nach unten. Was hat $f$ bei $x = 3$?', o: ['einen Hochpunkt', 'einen Tiefpunkt', 'eine Nullstelle', 'einen Wendepunkt'], w: '$f\'$ wechselt von plus nach minus: Erst steigt $f$, dann fällt $f$. Also Hochpunkt.' },
  { q: 'Der Graph von $f\'$ hat bei $x = -1$ einen Hochpunkt. Was hat $f$ dort?', o: ['eine Wendestelle', 'einen Hochpunkt', 'einen Tiefpunkt', 'eine Nullstelle'], w: 'Ein Extrempunkt von $f\'$ ist eine Wendestelle von $f$. Dort ist $f\'\' = 0$ mit Vorzeichenwechsel.' },
  { q: '$f\'\'(x) > 0$ im ganzen Intervall. Wie sieht der Graph von $f$ dort aus?', o: ['Er macht eine Linkskurve.', 'Er macht eine Rechtskurve.', 'Er steigt.', 'Er liegt über der x-Achse.'], w: '$f\'\'$ beschreibt die Krümmung, nicht die Steigung. Positiv heißt linksgekrümmt.' },
  { q: 'Welche Bedingung reicht sicher für eine Wendestelle?', o: ['$f\'\'(x) = 0$ und $f\'\'\'(x) \\neq 0$', 'nur $f\'\'(x) = 0$', '$f\'(x) = 0$ und $f\'\'(x) \\neq 0$', '$f(x) = 0$ und $f\'(x) \\neq 0$'], w: '$f\'\'(x) = 0$ allein ist nur notwendig. Bei $f(x) = x^4$ ist $f\'\'(0) = 0$, aber dort liegt ein Tiefpunkt.' }
]));
neu('a12b', 'a12', 'Aus dem Graphen von f\' lesen', 2, r => {
  const u = r.i(-3, 0), v = u + r.i(2, 4), a = r.w([1, -1]) * (v - u > 3 ? .5 : .75), g = x => a * (x - u) * (x - v), xH = a > 0 ? u : v, xT = a > 0 ? v : u;
  return { t: 'Achtung, das ist der Graph von $f\'$, nicht von $f$. An welcher Stelle hat $f$ einen Hochpunkt, an welcher einen Tiefpunkt?', bild: plot({ x: [-4, 5], y: [-4, 4], b: 320, h: 230, sx: 1, sy: 1, kurven: [{ f: g, c: 2 }], yl: "f'" }), f: [Z('Hochpunkt bei $x =$', xH), Z('Tiefpunkt bei $x =$', xT)], tipp: ['Hoch- und Tiefpunkte von $f$ liegen an den Nullstellen von $f\'$.', 'Wechsel von plus nach minus: Hochpunkt.'],
    weg: [`Nullstellen von $f'$: $x = ${u}$ und $x = ${v}$`, `Bei $x = ${xH}$ wechselt $f'$ von plus nach minus: $f$ steigt erst und fällt dann, also Hochpunkt.`, `Bei $x = ${xT}$ wechselt $f'$ von minus nach plus, also Tiefpunkt.`], fehler: [{ i: 0, a: (u + v) / 2, sag: 'Das ist der Scheitelpunkt von $f\'$. Er zeigt die Wendestelle von $f$.' }, { i: 0, a: xT, sag: 'Vertauscht: Plus nach minus ist der Hochpunkt.' }], probe: () => g(xH - .1) > 0 && g(xH + .1) < 0 && g(xT - .1) < 0 && g(xT + .1) > 0 };
});

/* 13 · Kurvendiskussion im Sachzusammenhang */
const SACH = [['Der Wasserstand eines Flusses wird durch', 'beschrieben ($t$ in Stunden seit Mitternacht, $h$ in Zentimetern über normal)', 'cm', 'h', 'Wasserstand'], ['Die Zahl der Besucher in einem Freizeitpark wird durch', 'beschrieben ($t$ in Stunden nach Öffnung, $h$ in Hundert)', 'Hundert Besucher', 'h', 'Besucherzahl'], ['Die Höhe einer Drohne wird durch', 'beschrieben ($t$ in Minuten nach Beginn der Messung, $h$ in Metern)', 'm', 'h', 'Höhe']];
neu('a13a', 'a13', 'Größter Wert in einem Zeitraum', 3, r => {
  const s = r.w(SACH), u = r.i(1, 3), v = u + 2 * r.i(1, 2), c = r.w([1, .5, .2]), k = [c, -1.5 * c * (u + v), 3 * c * u * v, r.i(1, 9)].map(x => rund(x, 4)), g = t => pv(k, t); let e = v + r.i(1, 3); const kand = [[0, g(0)], [u, g(u)], [v, g(v)], [e, g(e)]], best = kand.reduce((a, b) => b[1] > a[1] + 1e-9 ? b : a); if (Math.abs(g(u) - g(e)) < 1e-6 || g(v) < 0) return E.gen.find(q => q.id === 'a13a').fn(r);
  return { t: `${s[0]} $h(t) = ${poly(k, 't')}$ für $0 \\le t \\le ${e}$ ${s[1]}. Wann ist die ${s[4] === 'Wasserstand' ? 'Höhe des Wasserstands' : s[4]} am größten, und wie groß ist der Wert?`.replace('die Höhe des Wasserstands am größten', 'der Wasserstand am höchsten'), f: [Z('$t =$', best[0]), Z('größter Wert', best[1], { e: s[2] })], tipp: ['Suche die Hochpunkte mit $h\'(t) = 0$.', 'Vergleiche danach mit den Rändern des Zeitraums. Das wird oft vergessen.'],
    weg: [`$h'(t) = ${poly(pab(k), 't')} = 0$ ergibt $t_1 = ${u}$, $t_2 = ${v}$`, `$h''(${u}) = ${T(pv(pab(pab(k)), u))} < 0$: Hochpunkt mit $h(${u}) = ${T(g(u))}$`, `Ränder: $h(0) = ${T(g(0))}$, $h(${e}) = ${T(g(e))}$`, best[0] === e ? `Der Randwert bei $t = ${e}$ ist größer als der Hochpunkt.` : 'Die Randwerte sind kleiner als der Hochpunkt.', `Größter Wert: $${T(best[1])}$ bei $t = ${best[0]}$`], fehler: best[0] === e ? [{ i: 0, a: u, sag: 'Das ist der Hochpunkt. Prüfe auch die Ränder: Am Ende ist der Wert noch größer.' }] : [], probe: () => { let m = -1e9, w = 0; for (let i = 0; i <= 4000; i++) { const t = e * i / 4000, y = g(t); if (y > m) { m = y; w = t; } } return eq(m, best[1], 1e-4) && Math.abs(w - best[0]) < .01; } };
});
neu('a13b', 'a13', 'Wann ist der Anstieg am stärksten?', 3, r => {
  const s = r.w(SACH), w = r.i(2, 5), c = r.w([.1, .2, .5]), m = r.w([1, 2, 3]), k = [-c, 3 * c * w, rund(m - 3 * c * w * w, 4) < 0 ? 0 : rund(m - 3 * c * w * w, 4), r.i(1, 8)].map(x => rund(x, 4)), e = 2 * w, h1 = pv(pab(k), w);
  return { t: `${s[0]} $h(t) = ${poly(k, 't')}$ für $0 \\le t \\le ${e}$ ${s[1]}. Zu welchem Zeitpunkt nimmt ${s[4] === 'Wasserstand' ? 'der Wasserstand' : 'die ' + s[4]} am stärksten zu, und wie groß ist die Änderungsrate dort?`, f: [Z('$t =$', w), Z('Änderungsrate', h1)], tipp: ['Stärkster Anstieg heißt: $h\'$ ist am größten. Das passiert an der Wendestelle.'], weg: [`$h'(t) = ${poly(pab(k), 't')}$, $h''(t) = ${poly(pab(pab(k)), 't')}$`, `$h''(t) = 0$ ergibt $t = ${w}$`, `$h'''(t) = ${T(-6 * c)} < 0$, also ist $h'$ dort maximal`, `$h'(${w}) = ${T(h1)}$`], fehler: [{ i: 1, a: pv(k, w), sag: 'Das ist der Wert $h$ selbst. Gefragt ist die Änderungsrate $h\'$.' }], probe: () => { let m = -1e9, q = 0; for (let i = 0; i <= 2000; i++) { const t = e * i / 2000, y = abl(z => pv(k, z), t); if (y > m) { m = y; q = t; } } return Math.abs(q - w) < .02 && eq(m, h1, 1e-3); } };
});

/* 14 · Steckbriefaufgaben */
neu('a14a', 'a14', 'Steckbrief: Parabel', 2, r => {
  const a = r.w([1, -1, 2, -2, .5]), u = r.nz(-3, 3), v = r.i(-4, 5), p = u + r.w([-2, 2, 1, -1]), q = a * (p - u) ** 2 + v, b = -2 * a * u, c = a * u * u + v;
  return { t: `Eine ganzrationale Funktion 2. Grades hat bei $E(${u} \\mid ${v})$ einen ${a > 0 ? 'Tiefpunkt' : 'Hochpunkt'} und geht durch $P(${p} \\mid ${T(q)})$. Bestimme $f(x) = ax^{2} + bx + c$.`, f: [Z('$a =$', a), Z('$b =$', b), Z('$c =$', c)], tipp: ['Drei Unbekannte, also drei Gleichungen: $f(' + u + ')$, $f\'(' + u + ')$ und $f(' + p + ')$.', '$f\'(x) = 2ax + b$'],
    weg: [`I. $f(${u}) = ${v}$: $${poly([u * u, u, 1].map(x => x)).replace(/x\^\{2\}/, 'a').replace(/x/, 'b').replace(/([+-]) 1$/, '$1 c')} = ${v}$`, `II. $f'(${u}) = 0$: $${2 * u}a + b = 0$`, `III. $f(${p}) = ${T(q)}$: $${[p * p, p, 1].map((x, i) => x ? (x < 0 ? '- ' : i ? '+ ' : '') + (Math.abs(x) === 1 ? '' : Math.abs(x)) + 'abc'[i] : '').filter(Boolean).join(' ')} = ${T(q)}$`, `LGS lösen: $a = ${T(a)}$, $b = ${T(b)}$, $c = ${T(c)}$`, `$f(x) = ${poly([a, b, c])}$`], probe: () => { const g = x => a * x * x + b * x + c; return eq(g(u), v) && eq(abl(g, u), 0) && eq(g(p), q); } };
});
neu('a14b', 'a14', 'Steckbrief: Grad 3 mit Wendepunkt', 3, r => {
  const u = r.w([-2, -1, 1, 2]), a = r.w([.5, 1, -1, -.5, .25, 2]), d = r.i(-3, 4), v = -2 * a * u ** 3 + d, c = -3 * a * u * u, hoch = 6 * a * u < 0;
  return { t: `Der Graph einer ganzrationalen Funktion 3. Grades hat den Wendepunkt $W(0 \\mid ${d})$ und den ${hoch ? 'Hochpunkt' : 'Tiefpunkt'} $E(${u} \\mid ${T(v)})$. Bestimme $f(x) = ax^{3} + bx^{2} + cx + d$.`, f: [Z('$a =$', a), Z('$b =$', 0), Z('$c =$', c), Z('$d =$', d)], tipp: ['Vier Bedingungen: $f(0)$, $f\'\'(0)$, $f(' + u + ')$ und $f\'(' + u + ')$.', 'Aus dem Wendepunkt folgen sofort $d$ und $b$.'],
    weg: [`$f(0) = ${d}$, also $d = ${d}$`, '$f\'\'(0) = 0$: $2b = 0$, also $b = 0$', `$f(${u}) = ${T(v)}$: $${u ** 3 === 1 ? '' : u ** 3 === -1 ? '-' : u ** 3}a ${vz(u).replace(/ 1$/, ' ')}c = ${T(v - d)}$`, `$f'(${u}) = 0$: $${3 * u * u}a + c = 0$`, `LGS lösen: $a = ${T(a)}$, $c = ${T(c)}$`, `$f(x) = ${poly([a, 0, c, d])}$`], probe: () => { const g = x => a * x ** 3 + c * x + d; return eq(g(0), d) && eq(g(u), v) && eq(abl(g, u), 0) && (hoch ? g(u) > g(u + .1) : g(u) < g(u + .1)); } };
});
neu('a14c', 'a14', 'Bedingung aus dem Text ablesen', 1, r => {
  const x = r.nz(-3, 4), y = r.i(-4, 6), m = r.nz(-4, 4);
  return pool(r, [
    { q: `„Der Graph hat bei $x = ${x}$ einen Hochpunkt mit dem y-Wert $${y}$.“ Welche Bedingungen gehören dazu?`, o: [`$f(${x}) = ${y}$ und $f'(${x}) = 0$`, `$f(${x}) = ${y}$ und $f''(${x}) = 0$`, `$f'(${x}) = ${y}$ und $f(${x}) = 0$`, `nur $f(${x}) = ${y}$`], w: 'Der Punkt liefert $f(x)$, die waagerechte Tangente liefert $f\'(x) = 0$.' },
    { q: `„Der Graph berührt die x-Achse bei $x = ${x}$.“ Welche Bedingungen gehören dazu?`, o: [`$f(${x}) = 0$ und $f'(${x}) = 0$`, `nur $f(${x}) = 0$`, `$f'(${x}) = 0$ und $f''(${x}) = 0$`, `$f(0) = ${x}$`], w: 'Berühren heißt: Der Punkt liegt auf der x-Achse und die Tangente ist dort waagerecht.' },
    { q: `„Die Tangente bei $x = ${x}$ hat die Steigung $${m}$.“ Welche Bedingung gehört dazu?`, o: [`$f'(${x}) = ${m}$`, `$f(${x}) = ${m}$`, `$f'(${m}) = ${x}$`, `$f''(${x}) = ${m}$`], w: 'Steigung der Tangente ist die Ableitung an dieser Stelle.' },
    { q: `„Der Graph hat den Wendepunkt $W(${x} \\mid ${y})$.“ Welche Bedingungen gehören dazu?`, o: [`$f(${x}) = ${y}$ und $f''(${x}) = 0$`, `$f(${x}) = ${y}$ und $f'(${x}) = 0$`, `$f''(${x}) = ${y}$`, `$f'(${x}) = ${y}$ und $f''(${x}) = 0$`], w: 'Der Punkt liefert $f(x)$, die Wendestelle liefert $f\'\'(x) = 0$.' },
    { q: '„Der Graph ist achsensymmetrisch zur y-Achse, Grad 4.“ Welcher Ansatz passt?', o: ['$f(x) = ax^{4} + bx^{2} + c$', '$f(x) = ax^{4} + bx^{3} + cx^{2}$', '$f(x) = ax^{4} + bx$', '$f(x) = ax^{3} + bx$'], w: 'Achsensymmetrisch zur y-Achse heißt: nur gerade Hochzahlen, auch $x^0$.' }]);
});

/* 15 bis 17 · Stammfunktionen */
neu('a15a', 'a15', 'Stammfunktion bilden', 1, r => {
  const n = r.i(2, 3), k = [r.nz(-6, 6), ...Array.from({ length: n - 1 }, () => r.i(-6, 6)), r.i(-5, 5)], S = pauf(k), tex = poly(S);
  return { t: `Bestimme eine Stammfunktion von ${satz('f', k)}.`, f: [F('$F(x) =$', k.map((c, i) => `(${c})*x^${n - i}`).join('+'), { stamm: true, tex })], tipp: ['Hochzahl plus 1, dann durch die neue Hochzahl teilen.', 'Eine Zahl ohne $x$ bekommt ein $x$.'], weg: [...k.map((c, i) => c ? `$${poly(k.map((q, j) => j === i ? q : 0))}$ wird zu $${poly(S.map((q, j) => j === i ? q : 0))}$` : null).filter(Boolean), `$F(x) = ${tex}$`, 'Probe: $F\'(x) = f(x)$'], fehler: [{ a: pab(k).map((c, i) => `(${c})*x^${n - 1 - i}`).join('+'), sag: 'Du hast abgeleitet. Gesucht ist die andere Richtung: Hochzahl plus 1.' }], probe: () => [.7, -1.3].every(x => eq(abl(z => pv(S, z), x), pv(k, x))) };
});
neu('a16a', 'a16', 'Ist F eine Stammfunktion von f?', 2, r => {
  const a = r.nz(-3, 4), b = r.i(-5, 5), ja = r.b(), v = r.b(); let t1, t2, w;
  if (v) { t1 = `(${poly([a, b])})e^{x}`; const g = ja ? [a, a + b] : r.w([[a, b], [a, b - a], [2 * a, b]]); t2 = `(${poly(g)})e^{x}`; w = [`Produktregel: $F'(x) = ${K(a)}e^{x} + (${poly([a, b])})e^{x} = (${poly([a, a + b])})e^{x}$`]; if (!ja && g[0] === a && g[1] === a + b) return E.gen.find(q => q.id === 'a16a').fn(r); }
  else { const c = r.i(2, 4), n = r.i(2, 3), d = r.i(-4, 4); t1 = `(${poly([c, d])})^{${n + 1}}`; const o = c * (n + 1); t2 = `${ja ? o : n + 1}(${poly([c, d])})^{${n}}`; w = [`Kettenregel: $F'(x) = ${n + 1}(${poly([c, d])})^{${n}} \\cdot ${c} = ${o}(${poly([c, d])})^{${n}}$`]; }
  return { t: `Prüfe, ob $F(x) = ${t1}$ eine Stammfunktion von $f(x) = ${t2}$ ist.`, f: [W(['Ja', 'Nein'], ja ? 0 : 1)], tipp: ['$F$ ist eine Stammfunktion von $f$, wenn $F\'(x) = f(x)$ gilt. Also $F$ ableiten.'], weg: [...w, ja ? 'Das ist genau $f(x)$, also ja.' : `Das ist nicht $f(x) = ${t2}$, also nein.`], probe: () => { const k = s => E.lies(s.replace(/\{/g, '(').replace(/\}/g, ')')), P = k(t1), Q = k(t2); const s = [.4, -.6, 1.1].every(x => eq(abl(z => P({ x: z }), x), Q({ x }), 1e-3)); return s === ja; } };
});
neu('a16b', 'a16', 'Faktor so wählen, dass F Stammfunktion ist', 2, r => {
  const k = r.w([2, 3, -1, -2, 4, .5]), a = r.nz(-5, 6), c = rund(a * k, 4);
  return { t: `Für welche Zahl $a$ ist $F(x) = a \\cdot e^{${poly([k, 0])}}$ eine Stammfunktion von $f(x) = ${c === 1 ? '' : c === -1 ? '-' : T(c)}e^{${poly([k, 0])}}$?`, f: [Z('$a =$', a)], tipp: ['Leite $F$ ab und vergleiche mit $f$.'], weg: [`$F'(x) = ${K(k)}a \\cdot e^{${poly([k, 0])}}$`, `$${K(k)}a = ${T(c)}$, also $a = ${a}$`], fehler: [{ a: c * k, sag: 'Beim Aufleiten wird durch die innere Ableitung geteilt, nicht multipliziert.' }], probe: () => eq(a * k, c) };
});
neu('a17a', 'a17', 'Stammfunktion mit linearer innerer Funktion', 2, r => {
  const c = r.w([1, 1, 2, 3, 6]), a = r.w([2, 3, -1, -2, 4, 5]), b = r.nz(-7, 7);
  if (r.b()) { const n = r.i(2, 4), q = B(c, a * (n + 1)); return { t: `Bestimme eine Stammfunktion von $f(x) = ${c === 1 ? '' : c}(${poly([a, b])})^{${n}}$.`, f: [F('$F(x) =$', `${c}*(${a}*x+(${b}))^${n}`, { stamm: true, tex: `${K(q)}(${poly([a, b])})^{${n + 1}}` })], tipp: ['Erst normal aufleiten: Hochzahl plus 1, durch die neue Hochzahl teilen.', `Dann zusätzlich durch die innere Ableitung $${a}$ teilen.`], weg: [`Hochzahl plus 1: $(${poly([a, b])})^{${n + 1}}$, durch $${n + 1}$ teilen`, `Durch die innere Ableitung $${a}$ teilen`, `$F(x) = \\frac{${c}}{${kl(a)} \\cdot ${n + 1}}(${poly([a, b])})^{${n + 1}} = ${K(q)}(${poly([a, b])})^{${n + 1}}$`], fehler: [{ a: `${c}/${n + 1}*(${a}*x+(${b}))^${n + 1}`, sag: `Teile noch durch die innere Ableitung $${a}$.` }, { a: `${c * n * a}*(${a}*x+(${b}))^${n - 1}`, sag: 'Du hast abgeleitet. Gesucht ist die andere Richtung.' }], probe: () => [.3, -.9].every(x => eq(abl(z => q.v * (a * z + b) ** (n + 1), x), c * (a * x + b) ** n, 1e-3)) }; }
  const k = r.w([2, 3, -1, -2, .5, 4, -.5]), q = B(bruch(c)).durch(bruch(k)), ex = `e^{${poly([k, b])}}`;
  return { t: `Bestimme eine Stammfunktion von $f(x) = ${c === 1 ? '' : c}${ex}$.`, f: [F('$F(x) =$', `${c}*e^(${k}*x+(${b}))`, { stamm: true, tex: `${K(q)}${ex}` })], tipp: ['Die e-Funktion bleibt stehen. Davor kommt ein Faktor.', `Durch die innere Ableitung $${T(k)}$ teilen.`], weg: [`$${ex}$ bleibt, Vorfaktor durch $${T(k)}$ teilen`, `$F(x) = \\frac{${c}}{${T(k)}}${ex} = ${K(q)}${ex}$`, 'Probe: Ableiten bringt die innere Ableitung zurück.'], fehler: [{ a: `${c * k}*e^(${k}*x+(${b}))`, sag: 'Beim Aufleiten durch die innere Ableitung teilen, nicht mit ihr multiplizieren.' }, { a: `${c}*e^(${k}*x+(${b}))`, sag: `Teile noch durch die innere Ableitung $${T(k)}$.` }], probe: () => [.2, -.3].every(x => eq(abl(z => q.v * Math.exp(k * z + b), x), c * Math.exp(k * x + b), 1e-3)) };
});

/* 18 bis 20 · Integrale und Flächen */
neu('a18a', 'a18', 'Bestimmtes Integral', 1, r => {
  const k = [3 * r.nz(-2, 2), 2 * r.i(-3, 3), r.i(-4, 5)], a = r.i(-2, 1), b = a + r.i(1, 3), S = pauf(k), w = pv(S, b) - pv(S, a);
  return { t: `Berechne $\\int_{${a}}^{${b}} (${poly(k)})\\,dx$.`, f: [Z('Integral', w)], tipp: ['Stammfunktion bilden, dann obere Grenze minus untere Grenze.', `$F(x) = ${poly(S)}$`], weg: [`$F(x) = ${poly(S)}$`, `$F(${b}) = ${T(pv(S, b))}$, $F(${a}) = ${T(pv(S, a))}$`, `$F(${b}) - F(${a}) = ${T(pv(S, b))} - ${kl(pv(S, a))} = ${T(w)}$`], fehler: [{ a: pv(S, b) + pv(S, a), sag: 'Obere Grenze minus untere Grenze, nicht plus.' }, { a: -w, sag: 'Reihenfolge: erst die obere Grenze, dann die untere abziehen.' }], probe: () => eq(simp(x => pv(k, x), a, b), w) };
});
neu('a18b', 'a18', 'Integral mit e-Funktion', 2, r => {
  const k = r.w([2, -1, .5, 1, -.5]), c = r.w([1, 2, 3, 4]), b = r.w([1, 2, 3]), w = c / k * (Math.exp(k * b) - 1), q = B(bruch(c)).durch(bruch(k));
  return { t: `Berechne $\\int_{0}^{${b}} ${c === 1 ? '' : c}e^{${poly([k, 0])}}\\,dx$. Runde auf zwei Nachkommastellen.`, f: [Z('Integral', w)], tipp: ['Stammfunktion: durch die innere Ableitung teilen.', '$e^0 = 1$, nicht 0.'], weg: [`$F(x) = ${K(q)}e^{${poly([k, 0])}}$`, `$F(${b}) = ${T(q)} \\cdot e^{${T(k * b)}} \\approx ${T(q.v * Math.exp(k * b), 3)}$, $F(0) = ${T(q)}$`, `Integral: $\\approx ${T(w, 2)}$`], fehler: [{ a: q.v * Math.exp(k * b), sag: 'Die untere Grenze fehlt: $e^0 = 1$, also $F(0)$ noch abziehen.' }], probe: () => eq(simp(x => c * Math.exp(k * x), 0, b), w) };
});
neu('a18c', 'a18', 'Parameter aus einem Integral bestimmen', 3, r => {
  const b = r.w([2, 3, 4]), a = r.i(1, 6), q = r.w([1, 2, 3]); const s = b ** 4 / 4, w = s - a * b * b / 2 + q * a * b, kf = -b * b / 2 + q * b; if (!kf) return E.gen.find(g => g.id === 'a18c').fn(r);
  return { t: `Gegeben ist die Schar $f_a(x) = x^{3} - ax + ${q === 1 ? '' : q}a$. Für welches $a$ gilt $\\int_0^{${b}} f_a(x)\\,dx = ${T(w)}$?`, f: [Z('$a =$', a)], tipp: ['Integriere ganz normal und behandle $a$ wie eine Zahl.', 'Am Ende steht eine Gleichung, in der nur noch $a$ vorkommt.'], weg: [`$F_a(x) = \\frac{1}{4}x^{4} - \\frac{1}{2}ax^{2} + ${q === 1 ? '' : q}ax$`, `$F_a(${b}) - F_a(0) = ${T(s)} - ${T(b * b / 2)}a + ${q * b}a = ${T(s)} ${vz(kf)}a$`, `$${T(s)} ${vz(kf)}a = ${T(w)}$, also $a = ${a}$`], probe: () => eq(simp(x => x ** 3 - a * x + q * a, 0, b), w) };
});
neu('a19a', 'a19', 'Fläche zwischen Graph und x-Achse', 2, r => {
  const u = r.i(-3, 1), v = u + r.i(2, 4), a = r.w([1, -1, 2, .5]), k = [a, -a * (u + v), a * u * v], w = Math.abs(a) * (v - u) ** 3 / 6, S = pauf(k), I = pv(S, v) - pv(S, u);
  return { t: `Der Graph von ${satz('f', k)} schließt mit der x-Achse eine Fläche ein. Berechne ihren Inhalt.`, bild: plot({ x: [Math.min(u - 1.5, -.5), Math.max(v + 1.5, .5)], y: a > 0 ? [-Math.abs(a) * (v - u) ** 2 / 4 - 1, 3] : [-3, Math.abs(a) * (v - u) ** 2 / 4 + 1], b: 300, h: 190, kurven: [{ f: x => pv(k, x), c: 1, fl: [u, v] }], zahlen: false }), f: [Z('$A =$', w, { e: 'FE' })], tipp: ['Zuerst die Nullstellen bestimmen. Sie sind die Grenzen.', 'Liegt die Fläche unter der x-Achse, ist das Integral negativ. Nimm den Betrag.'], weg: [`Nullstellen: $${poly(k)} = 0$ ergibt $x_1 = ${u}$, $x_2 = ${v}$`, `$F(x) = ${poly(S)}$`, `$\\int_{${u}}^{${v}} f(x)\\,dx = ${T(I, 3)}$`, `$A = |${T(I, 3)}| ${ca(w)}$ FE`], fehler: [{ a: -w, sag: 'Ein Flächeninhalt ist nie negativ. Nimm den Betrag.' }], probe: () => eq(Math.abs(simp(x => pv(k, x), u, v)), w) };
});
neu('a19b', 'a19', 'Fläche mit Vorzeichenwechsel', 3, r => {
  const n = r.w([1, 2, 3]), a = r.w([1, -1, .5, 2]), g = r.b(); // f = a x (x-n)(x+n) symmetrisch oder x²-Variante
  if (g) { const k = [a, 0, -a * n * n, 0], w = Math.abs(a) * n ** 4 / 2, S = pauf(k); return { t: `Der Graph von ${satz('f', k)} schließt mit der x-Achse zwei Flächenstücke ein. Berechne den gesamten Flächeninhalt.`, f: [Z('$A =$', w, { e: 'FE' })], tipp: ['Nullstellen bestimmen und von Nullstelle zu Nullstelle integrieren.', 'Beträge der einzelnen Integrale addieren.'], weg: [`Nullstellen: $x_1 = -${n}$, $x_2 = 0$, $x_3 = ${n}$`, `$F(x) = ${poly(S)}$`, `$\\int_{-${n}}^{0} f(x)\\,dx = ${T(-pv(S, -n), 3)}$, $\\int_{0}^{${n}} f(x)\\,dx = ${T(pv(S, n), 3)}$`, `$A = ${T(Math.abs(pv(S, n)), 3)} + ${T(Math.abs(pv(S, n)), 3)} = ${T(w)}$ FE`], fehler: [{ a: 0, sag: 'Du hast in einem Stück integriert. Dabei heben sich die Flächen über und unter der x-Achse auf.' }], probe: () => eq(simp(x => Math.abs(pv(k, x)), -n, 0) + simp(x => Math.abs(pv(k, x)), 0, n), w) }; }
  const p = r.i(1, 2), q = p + r.i(1, 3), k = [3 * r.w([1, 2]), 0], kk = [k[0], -k[0] * p], S = pauf(kk), I1 = pv(S, p), I2 = pv(S, q) - pv(S, p), w = Math.abs(I1) + Math.abs(I2);
  return { t: `Berechne den Flächeninhalt, den der Graph von ${satz('f', kk)} und die x-Achse im Intervall $[0;${q}]$ einschließen.`, f: [Z('$A =$', w, { e: 'FE' })], tipp: ['Liegt im Intervall eine Nullstelle? Dann dort aufteilen.'], weg: [`Nullstelle: $x = ${p}$, sie liegt im Intervall`, `$F(x) = ${poly(S)}$`, `$\\int_0^{${p}} f(x)\\,dx = ${T(I1)}$, $\\int_{${p}}^{${q}} f(x)\\,dx = ${T(I2)}$`, `$A = ${T(Math.abs(I1))} + ${T(Math.abs(I2))} = ${T(w)}$ FE`], fehler: [{ a: I1 + I2, sag: 'Teile an der Nullstelle auf. Sonst zieht das Integral die Fläche unter der x-Achse ab.' }], probe: () => eq(simp(x => Math.abs(pv(kk, x)), 0, p) + simp(x => Math.abs(pv(kk, x)), p, q), w) };
});
neu('a20a', 'a20', 'Fläche zwischen zwei Graphen', 3, r => {
  const u = r.i(-3, 1), v = u + r.i(2, 4), a = r.w([1, -1]), m = r.i(-2, 2), n = r.i(-2, 4), k = [a, -a * (u + v) + m, a * u * v + n], d = [a, -a * (u + v), a * u * v], w = (v - u) ** 3 / 6, S = pauf(d), I = pv(S, v) - pv(S, u);
  return { t: `Berechne den Inhalt der Fläche, die die Graphen von ${satz('f', k)} und ${satz('g', [m, n])} einschließen.`, f: [Z('$A =$', w, { e: 'FE' })], tipp: ['Grenzen sind die Schnittstellen: $f(x) = g(x)$.', 'Integriere die Differenz $f(x) - g(x)$ und nimm den Betrag.'], weg: [`$f(x) = g(x)$: $${poly(d)} = 0$, also $x_1 = ${u}$, $x_2 = ${v}$`, `Differenz: $d(x) = f(x) - g(x) = ${poly(d)}$, Stammfunktion $D(x) = ${poly(S)}$`, `$\\int_{${u}}^{${v}} d(x)\\,dx = ${T(I, 3)}$`, `$A = |${T(I, 3)}| ${ca(w)}$ FE`], fehler: [{ a: -w, sag: 'Fläche ist nie negativ: Betrag nehmen.' }], probe: () => eq(Math.abs(simp(x => pv(k, x) - m * x - n, u, v)), w) };
});

/* 21 · Integrale im Sachzusammenhang */
neu('a21a', 'a21', 'Weg aus der Geschwindigkeit', 2, r => {
  const a = r.i(1, 3), b = r.i(2, 8), T1 = r.i(2, 6), w = a * T1 * T1 / 2 * 2 / 2 + b * T1, k = [a, b], s = a * T1 ** 2 / 2 + b * T1;
  return { t: `Ein Auto beschleunigt. Seine Geschwindigkeit ist $v(t) = ${poly(k, 't')}$ ($t$ in Sekunden, $v$ in Metern pro Sekunde). Welche Strecke legt es in den ersten $${T1}$ Sekunden zurück?`, f: [Z('Strecke', s, { e: 'm' })], tipp: ['Die Strecke ist die Fläche unter der Geschwindigkeitskurve, also das Integral.'], weg: [`$s = \\int_0^{${T1}} (${poly(k, 't')})\\,dt$`, `Stammfunktion: $${poly(pauf(k), 't')}$`, `$s = ${T(s)}$ m`], fehler: [{ a: pv(k, T1), sag: 'Das ist die Geschwindigkeit am Ende. Für die Strecke musst du integrieren.' }, { a: pv(k, T1) * T1, sag: 'So rechnet man nur bei gleichbleibender Geschwindigkeit. Hier ändert sie sich, also Integral.' }], probe: () => eq(simp(t => a * t + b, 0, T1), s) };
});
neu('a21b', 'a21', 'Bestand aus der Zuflussrate', 3, r => {
  const e = r.i(2, 4), n = 2 * e, c = r.w([1, 2, 3]), k = [-c, c * n], B0 = r.i(2, 12) * 10, t = r.b() ? n : e, S = pauf(k), I = pv(S, t);
  return { t: `In einem Wasserbecken sind anfangs $${B0}$ m³ Wasser. Die Zuflussrate beträgt $z(t) = ${poly(k, 't')}$ ($t$ in Stunden, $z$ in m³ pro Stunde). Bei negativen Werten fließt Wasser ab. Wie viel Wasser ist nach $${t}$ Stunden im Becken?`, f: [Z('Wassermenge', B0 + I, { e: 'm³' })], tipp: ['Bestand am Ende = Anfangsbestand + Integral über die Rate.'], weg: [`Zugeflossen: $\\int_0^{${t}} z(t)\\,dt$ mit Stammfunktion $${poly(S, 't')}$`, `$= ${T(I, 3)}$ m³`, `Bestand: $${B0} ${vz(rund(I, 3))} ${ca(B0 + I)}$ m³`], fehler: [{ a: I, sag: 'Das ist nur die zugeflossene Menge. Der Anfangsbestand kommt dazu.' }, { a: B0 + pv(k, t), sag: 'Du hast die Rate addiert. Du brauchst das Integral über die Rate.' }], probe: () => eq(B0 + simp(x => pv(k, x), 0, t), B0 + I) };
});
neu('a21c', 'a21', 'Wann ist am meisten im Becken?', 3, r => {
  const u = r.i(2, 6), c = r.w([1, 2, 3, 4]), e = u + r.i(1, 4), k = [-c, c * u], B0 = r.i(3, 15) * 10, M1 = B0 + c * u * u / 2;
  return { t: `Ein Speicher enthält anfangs $${B0}$ Liter. Die Änderungsrate ist $r(t) = ${poly(k, 't')}$ für $0 \\le t \\le ${e}$ ($t$ in Stunden, $r$ in Litern pro Stunde). Wann ist am meisten im Speicher, und wie viel ist es dann?`, f: [Z('$t =$', u), Z('Menge', M1, { e: 'Liter' })], tipp: ['Solange die Rate positiv ist, wird es mehr. Der höchste Stand ist erreicht, wenn die Rate von plus nach minus wechselt.'], weg: [`$r(t) = 0$ ergibt $t = ${u}$. Davor ist $r$ positiv, danach negativ.`, `Bis dahin kommen $\\int_0^{${u}} (${poly(k, 't')})\\,dt = ${T(c * u * u / 2)}$ Liter dazu.`, `$${B0} + ${T(c * u * u / 2)} = ${T(M1)}$ Liter`], fehler: [{ i: 0, a: 0, sag: 'Bei $t = 0$ ist nur die Rate am größten, nicht der Bestand.' }, { i: 0, a: e, sag: 'Am Ende fließt schon länger etwas ab. Gesucht ist die Nullstelle der Rate.' }], probe: () => { let m = -1, q = 0, s = B0; for (let i = 0; i < 4000; i++) { const t = e * i / 4000; if (s > m) { m = s; q = t; } s += pv(k, t + e / 8000) * e / 4000; } return Math.abs(q - u) < .01 && eq(m, M1, 1e-3); } };
});
/* 22 · Mittelwert */
neu('a22a', 'a22', 'Mittelwert einer Funktion', 2, r => {
  const a = r.i(0, 2), b = a + r.i(2, 4), k = [3 * r.w([1, 1, 2, -1]), 2 * r.i(-3, 3), r.i(1, 12)], S = pauf(k), I = pv(S, b) - pv(S, a), w = I / (b - a), s = r.b();
  return { t: s ? `Der Wasserstand in einem Becken wird durch $h(t) = ${poly(k, 't')}$ beschrieben ($t$ in Stunden, $h$ in Zentimetern über der Messmarke). Berechne den mittleren Wasserstand im Zeitraum $[${a};${b}]$.` : `Berechne den Mittelwert der Funktion ${satz('f', k)} im Intervall $[${a};${b}]$.`, f: [Z('Mittelwert', w, s ? { e: 'cm' } : {})], tipp: ['$\\overline{m} = \\frac{1}{b - a} \\int_a^b f(x)\\,dx$'], weg: [`Integral: $\\int_{${a}}^{${b}} f = ${T(I)}$ (Stammfunktion $${poly(S, s ? 't' : 'x')}$)`, `Durch die Länge $${b - a}$ teilen: $${T(I)} : ${b - a} ${ca(w)}$`], fehler: [{ a: I, sag: `Teile das Integral noch durch die Länge des Intervalls, also durch $${b - a}$.` }, { a: (pv(k, a) + pv(k, b)) / 2, sag: 'Das ist nur der Mittelwert der beiden Randwerte. Du brauchst das Integral.' }], probe: () => { let q = 0; for (let i = 0; i < 20000; i++) q += pv(k, a + (b - a) * (i + .5) / 20000); return eq(q / 20000, w, 1e-3); } };
});
})(typeof window !== 'undefined' ? window : globalThis);
