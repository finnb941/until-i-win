// Endgegner – eine Runde: Aufgaben zeigen, prüfen, erklären, Treffer buchen.
(function (G) {
'use strict';
const E = G.EG, S = E.sp, D = document, $ = E.$, $$ = E.$$, ic = E.ic, tex = E.tex, esc = E.esc, KEY = 'endgegner-runde';
let R = null, zeitAb = 0, aufr = [];
const spiel = $('#spiel'), neuSeed = () => Math.floor(Math.random() * 1e9);
const merk = () => { try { R ? localStorage.setItem(KEY, JSON.stringify(R)) : localStorage.removeItem(KEY); } catch (e) { /* nur diese Sitzung */ } };
E.rundeGib = () => R && !spiel.hidden && !R.fertig ? R : null;
E.rundeHol = r => { if (r && r.l && !r.fertig) { R = r; E.rundeWeiter(); } };
function holen() { if (R) return R; try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.l && !x.fertig && x.i < x.l.length && x.l.every(a => E.skill[a.id])) return R = x; } catch (e) { /* keine offene Runde */ } return null; }
E.rundeOffen = () => { const r = holen(); return r && !r.fertig && r.i > 0 && r.i < r.l.length ? { f: E.skill[r.l[r.i].id].f, i: r.i, n: r.l.length } : null; };
E.rundeWeg = () => { R = null; merk(); E.papierWeg('r-'); };
/* kampf: [{f, l:[skill]}] */
E.rundeStart = function (kampf, o = {}) {
  const l = kampf.flatMap(k => k.l.map(s => ({ id: s.id, s: neuSeed() }))); if (!l.length) return E.sag('Hier ist gerade nichts zu tun.');
  const hp = {}; E.fach.forEach(f => hp[f] = E.hpVon(f)); R = { l, i: 0, log: [], hp, m: {}, endlos: o.endlos || '', t: Date.now(), n0: l.length, gelesen: o.gelesen ? Object.fromEntries(l.map(a => [leseMerk(E.skill[a.id]), 1])) : {} }; merk(); E.auf(); zeig();
};
E.rundeWeiter = () => { if (holen()) { E.auf(); zeig(); } };
E.ueben = function ([f, art, name, gruppe], gelesen) {
  if (art === 'e' || art === 'i') return E.rundeStart([{ f, l: [E.skill[name]] }], { endlos: art === 'e' ? name : '' });
  const h = E.lerntag(), st = S.d.stand[f], l = E.skills[f].filter(s => art === 'g' ? s.g === name : s.b === name && s.g === gruppe), w = s => { const a = st[s.id]; return !a ? 1 : a[3] ? 3 : a[2] <= h ? 2 : -a[0]; };
  E.rundeStart([{ f, l: l.map(s => [w(s) + Math.random() * .5, s]).sort((a, b) => b[0] - a[0]).slice(0, f === 'mathe' ? 6 : 12).map(x => x[1]) }], { gelesen });
};

/* ---------- Rahmen ---------- */
/* Leiste mit den Knöpfen: immer unten, immer an derselben Stelle. Nach jedem Wechsel ruht sie kurz, damit ein Doppeltipp nichts Falsches trifft. */
let frei = 0, papier = null; E.ruhe = 260;
const tat = html => { const t = $('#tat'); t.innerHTML = html; frei = performance.now() + E.ruhe; const h = $('[data-haupt]', t); if (h && !matchMedia('(pointer:coarse)').matches) h.focus({ preventScroll: true }); return t; };
const fuss = (text, f) => { const t = tat(`<button class="pri breit" data-haupt>${text}</button>`); $('[data-haupt]', t).onclick = f; };
/* Sichtbar machen, was gerade dazugekommen ist, ohne dass die Leiste es verdeckt */
const zeigHer = el => { const r = el.getBoundingClientRect(), t = $('#tat').getBoundingClientRect(); if (r.bottom > t.top) G.scrollBy({ top: Math.min(r.bottom - t.top + 12, r.top - 90), behavior: 'smooth' }); };
function band(F, s) {
  const alt = $('.band', spiel); if (alt?.dataset.f === s.f) return alt; const la = E.laune(s.f);
  spiel.className = 'kampf'; spiel.innerHTML = `<div class="band" data-f="${s.f}" style="--c:${F.farbe}"><div class="bandi"><div class="bandz"><button class="rund" data-x aria-label="Runde verlassen">${ic('zu')}</button><div class="gang" role="progressbar" aria-valuemin="0" aria-label="Fortschritt"><i></i></div><span id="wo" style="font-weight:600;font-size:15px"></span></div>
  <div class="arena" id="arena"><div><p class="blase">${E.zufallsSpruch(s.f, la)}</p><b>${F.boss}</b><div class="hp"><i style="width:${E.hpVon(s.f)}%"></i></div></div>${E.boss(s.f, la)}</div></div></div>
  <div class="spielf" style="--c:${F.farbe}"><div id="feld"></div><div id="tat" class="tat"></div></div>`;
  $('[data-x]', spiel).onclick = raus; $('#tat').addEventListener('click', e => { if (performance.now() < frei) { e.stopPropagation(); e.preventDefault(); } }, true); E.leiste(); return $('.band', spiel);
}
/* Neues Thema: erst lesen, dann abfragen. Bei Mathe erst ein vorgerechnetes Beispiel. */
const block = s => E.skills[s.f].filter(x => x.art === 'karte' && x.g === s.g && x.b === s.b), ungesehen = s => s.art === 'karte' ? block(s).every(x => !S.d.stand[s.f][x.id]) : s.art === 'mathe' && !S.d.stand.mathe[s.id];
const leseMerk = s => s.art === 'karte' ? `${s.f}|${s.g}|${s.b}` : s.id;
E.lernzettel = (l, achtung) => `<div class="lz">${l.map(x => `<div><h3>${x.t}</h3><p>${x.a}</p></div>`).join('')}${achtung?.length ? `<div class="tippb"><b>Achtung, in deiner Mitschrift stand es anders:</b><ul>${achtung.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}</div>`;
function lesen(el, s) {
  const weiter = () => { (R.gelesen = R.gelesen || {})[leseMerk(s)] = 1; merk(); zeig(); };
  if (s.art === 'mathe') { const g = s.gen.fn(E.rng(4711)); el.innerHTML = `<h2>${s.t}</h2><p class="mut">So eine Aufgabe hattest du hier noch nicht. Schau dir erst an, wie sie geht.</p><div class="karte auf bsp">${tex(g.t)}${g.bild || ''}</div><div><h3 style="margin-bottom:10px">So geht’s</h3>${wegListe(g.weg)}</div><p class="auf"><b>Ergebnis:</b> ${g.f.map(x => `${x.l ? tex(x.l) + ' ' : ''}${tex(E.zeigLoesung(x))}`).join('; ')}</p>`; return fuss('Jetzt du', weiter); }
  const alle = block(s), l = alle.length > 6 ? alle.filter(x => R.l.some(a => a.id === x.id)) : alle, x = s.thema && S.d.themen[s.thema], ord = S.d.einst.ordner;
  el.innerHTML = `<h2>${s.b}</h2><p class="mut">Neues Thema. Lies es einmal in Ruhe, danach kommen die Fragen dazu.</p>${E.lernzettel(l, x?.achtung)}${ord ? `<a class="sec" style="text-decoration:none;justify-self:start" href="${esc(ord)}" target="_blank" rel="noopener">Mehr dazu im Schulordner</a>` : ''}`; fuss('Fragen starten', weiter);
}
function zeig() {
  aufr.forEach(f => f?.()); aufr = []; papier = null; E.still();
  if (R.i >= R.l.length) return ende();
  const a = R.l[R.i], s = E.skill[a.id], F = E.faecher[s.f], b = band(F, s), g = $('.gang', b), liest = E.lesen !== false && ungesehen(s) && !R.gelesen?.[leseMerk(s)];
  $('.gang i', b).style.width = (R.endlos ? 0 : R.i / R.l.length * 100) + '%'; g.setAttribute('aria-valuemax', R.l.length); g.setAttribute('aria-valuenow', R.i); $('#wo').textContent = R.endlos ? R.i + 1 : `${R.i + 1}/${R.l.length}`; $('.hp i', b).style.width = E.hpVon(s.f) + '%';
  E.papierNur('r-', `r-${a.id}-${a.s}`); zeitAb = Date.now(); const feld = $('#feld'); feld.className = ''; $('#tat').innerHTML = '';
  feld.innerHTML = `<div class="was"><span>${liest ? s.art === 'mathe' ? 'Beispiel' : 'Lesen' : E.artName[s.art]}</span>${s.art === 'zeit' ? `<span>${s.t}</span>` : liest && s.art === 'karte' ? `<span>${s.g}</span>` : s.b.slice(0, 9) !== E.artName[s.art].slice(0, 9) ? `<span>${s.b}</span>` : ''}${a.w ? '<span>zweite Chance</span>' : ''}</div><div id="kern" style="display:grid;gap:18px"></div><div id="nach" style="display:grid;gap:16px" hidden></div>`;
  G.scrollTo(0, 0); liest ? lesen($('#kern'), s) : ART[s.art]($('#kern'), s, a);
}
/* Tasten am PC: Ziffern wählen, Leertaste oder Enter macht weiter */
D.addEventListener('keydown', e => {
  if (spiel.hidden || !$('#tat') || $('#blatt').open || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.matches('input,textarea,select,[contenteditable]')) return;
  if (/^[1-9]$/.test(e.key)) { const u = $$('#tat [data-u]'), l = u.length ? u : $$('.opts button:not(:disabled),.folge button', $('#kern')), k = l[+e.key - 1]; if (k) { e.preventDefault(); k.click(); } }
  else if ((e.key === 'Enter' || e.key === ' ') && !e.target.matches('button,a,summary')) { const h = $('#tat [data-haupt]:not(:disabled)'); if (h) { e.preventDefault(); h.click(); } }
});
async function raus() {
  const n = R.log.length; if (!n) { R = null; merk(); return E.zu(); }
  if (R.endlos || R.l.length - R.i <= 1) { R.l.length = R.i; return ende(); }
  buchZeit(); merk(); E.zu(); E.sag('Runde gemerkt. Du kannst jederzeit weiterkämpfen.');
}
const zeitVon = s => Math.min((Date.now() - zeitAb) / 6e4, Math.max(1.5, s.sek / 60 * 3));
let letzteZeit = 0; const buchZeit = () => { letzteZeit = 0; };
/* e: 2 sicher, 1 mit Hilfe, 0 daneben. was: Text für „Erklär’s mir“ */
function fertig(e, was, kopf, o = {}) {
  const a = R.l[R.i], s = E.skill[a.id], vor = E.hpVon(s.f), alt = S.d.stand[s.f][s.id];
  const neu = E.buche(alt, e, E.lerntag(), E.pruefTag(s.f)); S.stand(s.f, s.id, neu); const auf = neu[0] > (alt ? alt[0] : 0); R.log.push([s.id, e, auf ? 1 : 0]); const zv = zeitVon(s); R.m[s.f] = (R.m[s.f] || 0) + zv; if (!a.w) E.lernTempo(s, zv);
  if (e === 0 && !a.w && !R.endlos) R.l.splice(Math.min(R.l.length, R.i + 5), 0, { id: a.id, s: neuSeed(), w: 1 });
  if (R.endlos) R.l.push({ id: a.id, s: neuSeed() });
  R.i++; merk(); const nachher = E.hpVon(s.f), ar = $('#arena');
  if (ar) { $('.boss', ar).outerHTML = E.boss(s.f, e ? 5 : 0); $('.hp i', ar).style.width = nachher + '%'; $('.blase', ar)?.remove(); setTimeout(() => { const x = $('#arena .boss'); if (x && $('#arena') === ar) x.outerHTML = E.boss(s.f, E.launeVon(nachher)); }, 900); }
  if (o.gleich) return zeig(); // gewusst: kein Extratipp nötig
  const n = $('#nach'), ord = S.d.einst.ordner;
  n.innerHTML = `${kopf || ''}${auf ? `<p style="display:flex;align-items:center;gap:10px;font-weight:600">${E.sterne(neu)} ${['', 'Erster Stern.', 'Zweiter Stern.', 'Dritter Stern. Das sitzt.', 'Vier Sterne. Das kannst du.'][neu[0]]}</p>` : ''}${was && E.ki.an || e === 0 && ord && s.f !== 'mathe' ? `<div class="akt">${was && E.ki.an ? `<button class="sec wachs" data-k>${ic('funke')}Erklär’s mir</button>` : ''}${e === 0 && ord && s.f !== 'mathe' ? `<a class="sec wachs" style="text-decoration:none" href="${esc(ord)}" target="_blank" rel="noopener">Im Schulordner nachlesen</a>` : ''}</div>` : ''}<div id="ki" hidden></div>`;
  n.hidden = false; fuss(R.i >= R.l.length ? 'Fertig' : 'Weiter', zeig); const k = $('[data-k]', n); if (k) k.onclick = () => { k.remove(); E.ki.erklaer($('#ki'), typeof was === 'function' ? was() : was); };
  zeigHer(n);
}
const boxe = (art, titel, text = '') => `<div class="fb ${art}" role="status"><h3>${titel}</h3>${text ? `<p>${text}</p>` : ''}</div>`;
const LOB = ['Treffer!', 'Sitzt.', 'Genau.', 'Volltreffer!', 'Richtig.', 'Sauber.', 'Stimmt.', 'So geht das.', 'Passt.'], lob = () => LOB[Math.floor(Math.random() * LOB.length)];

/* ---------- Eingabefelder für Mathe ---------- */
E.felder = function (el, f, name = 'x', o = {}) {
  el.insertAdjacentHTML('beforeend', `<div class="felder">${f.map((x, i) => {
    const id = `${name}-${i}`, lab = x.l ? tex(x.l) : '';
    if (x.typ === 'w') return `<div class="fbox" data-i="${i}">${lab ? `<p class="lab" style="font-weight:600">${lab}</p>` : ''}<div class="opts${x.bilder ? ' bild' : x.opt.every(t => t.replace(/\\[a-z]+|[{}$^_]/gi, '').length < 16) && x.opt.length <= 4 ? ' zwei' : ''}" role="group">${x.opt.map((t, j) => `<button type="button" data-w="${j}" aria-pressed="false">${x.bilder ? t : `<span>${tex(t)}</span>`}</button>`).join('')}</div><p class="fh" hidden></p></div>`;
    if (x.typ === 'v') { const n = x.a.length, w = x.waag || x.dual, ein = Array.from({ length: n }, (_, j) => `<input class="ein" id="${id}${j ? '-' + j : ''}" data-j="${j}" inputmode="decimal" autocomplete="off" autocapitalize="off" aria-label="${x.lab ? x.lab[j].replace(/[$_{}]/g, '') : `${j + 1}. Koordinate`}">`); return `<div class="fbox" data-i="${i}"><div class="fz"><label for="${id}">${x.lab ? '' : lab}</label>${x.lab ? `<span class="fz">${ein.map((t, j) => `<span class="vk" style="font-size:18px">${tex(x.lab[j])}&nbsp;${t}</span>`).join('')}</span>` : w ? `<span class="vk">(${ein.join('|')})</span>` : `<span class="vk hoch"><span class="sp">${ein.join('')}</span></span>`}</div><p class="fh" hidden></p></div>`; }
    const lang = x.typ === 't' || x.typ === 'm';
    return `<div class="fbox" data-i="${i}"><div class="fz"><label for="${id}">${lab || 'Antwort'}</label><input class="ein${lang ? ' lang' : ''}" id="${id}" inputmode="${x.typ === 't' ? 'text' : 'decimal'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${x.typ === 'm' ? 'placeholder="mehrere mit ; trennen"' : ''}>${x.e ? `<span>${x.e}</span>` : ''}</div><p class="fh" hidden></p></div>`;
  }).join('')}</div>`);
  const w = el.lastElementChild;
  $$('.fbox', w).forEach((b, i) => {
    const x = f[i]; $$('[data-w]', b).forEach(k => k.onclick = () => { $$('[data-w]', b).forEach(y => y.setAttribute('aria-pressed', y === k)); o.aend?.(); if (f.length === 1 && o.sofort) o.sofort(); });
    const T = x.typ === 't' ? ['x', ...(x.vars || []).filter(v => v !== 'x'), '^', '(', ')', 'e^(', '√(', 'ln(', '/', '−', '+', '·'] : x.typ === 'w' ? [] : [...(x.typ === 'm' ? [';'] : []), '−', '/', '√(', 'e^('];
    if (T.length) { const z = D.createElement('div'); z.className = 'tasten'; z.hidden = true; z.innerHTML = T.map(t => `<button type="button" tabindex="-1" data-t="${t}">${t.replace('(', t.length > 1 ? '' : '(')}</button>`).join('') + (x.typ === 'm' ? '<button type="button" tabindex="-1" data-t="keine">keine</button>' : ''); b.append(z);
      let akt = null; $$('input', b).forEach(e => { e.onfocus = () => { akt = e; $$('.tasten', w).forEach(t => t.hidden = t !== z); }; e.oninput = () => { e.classList.remove('ja', 'nein'); o.aend?.(); }; });
      z.addEventListener('pointerdown', ev => { const k = ev.target.closest('button'); if (k) ev.preventDefault(); });
      z.addEventListener('click', ev => { const k = ev.target.closest('button'); if (!k || !akt) return; const t = k.dataset.t; akt.focus({ preventScroll: true }); if (t === 'keine') akt.value = 'keine'; else { const a = akt.selectionStart ?? akt.value.length, e = akt.selectionEnd ?? a; akt.setRangeText(t, a, e, 'end'); } akt.dispatchEvent(new Event('input')); }); }
  });
  return {
    wert: i => { const b = $$('.fbox', w)[i], x = f[i]; if (x.typ === 'w') { const k = $('[aria-pressed=true]', b); return k ? +k.dataset.w : null; } const v = $$('input', b).map(e => e.value.trim()); return x.typ === 'v' ? v : v[0]; },
    setz: (i, v) => { const b = $$('.fbox', w)[i], x = f[i]; if (v === null || v === undefined) return; if (x.typ === 'w') $(`[data-w="${v}"]`, b)?.setAttribute('aria-pressed', 'true'); else $$('input', b).forEach((e, j) => { e.value = x.typ === 'v' ? v[j] || '' : v; }); },
    box: i => $$('.fbox', w)[i],
    marke: (i, ok, text) => { const b = $$('.fbox', w)[i], h = $('.fh', b), x = f[i]; if (x.typ === 'w') { const g = $('[aria-pressed=true]', b); if (g) g.classList.add(ok ? 'ja' : 'nein'); } else $$('input', b).forEach(e => { e.classList.toggle('ja', ok === true); e.classList.toggle('nein', ok === false); }); h.hidden = !text; h.className = 'fh ' + (ok ? 'ja' : ok === false ? 'nein' : ''); h.innerHTML = text || ''; },
    fest: () => { $$('input,.opts button', w).forEach(e => e.disabled = true); $$('.tasten', w).forEach(t => t.hidden = true); }, el: w
  };
};
/* Ein Feld prüfen: {ok, hinweis} oder {unlesbar} */
E.pruefFeld = function (x, w, fehler = [], i = 0) {
  if (w === null || w === undefined || w === '' || (Array.isArray(w) && w.some(v => v === ''))) return { leer: true };
  let ok; try { ok = E.pruef(x, w); } catch (e) { return { unlesbar: e.message }; }
  if (ok) return { ok };
  for (const f of fehler) if ((f.i || 0) === i) { try { if (E.pruef({ ...x, a: f.a, stamm: false, check: undefined, viel: false }, w)) return { ok: false, sag: f.sag }; } catch (e) { /* Vergleich nicht möglich */ } }
  if (x.typ === 't' && x.stamm) { try { if (E.pruef({ ...x, stamm: false }, w)) return { ok: false, sag: 'Das ist die Funktion selbst. Gesucht ist die Stammfunktion.' }; } catch (e) { /* egal */ } }
  if (x.typ === 'z') { try { const y = E.liesZahl(w), a = E.val(x.a); if (Math.abs(a) > 1e-9 && E.nah(-y, a, x.tol)) return { ok: false, sag: 'Fast: Der Betrag stimmt, aber das Vorzeichen nicht.' }; } catch (e) { /* egal */ } }
  return { ok: false };
};
const wegListe = w => `<ol class="weg">${w.map(x => `<li><span>${tex(x)}</span></li>`).join('')}</ol>`; E.wegListe = wegListe;

const ART = {
  mathe(el, s, a) {
    const g = s.gen.fn(E.rng(a.s)), nurWahl = g.f.every(x => x.typ === 'w'); let versuche = 0, tipps = 0, durch = false;
    const einTipp = nurWahl && g.f.length === 1;
    el.innerHTML = `<div class="mkopf"><h2>${s.t}</h2><button class="rund stiftk" data-pap aria-pressed="false" aria-label="Schmierblatt">${ic('stift')}</button></div><div class="auf">${tex(g.t)}${g.bild || ''}</div><div id="blattp"></div>`;
    const F = E.felder(el, g.f, 'm', { sofort: () => pruefe() });
    el.insertAdjacentHTML('beforeend', `<div id="mt" style="display:grid;gap:10px"></div><div id="mf"></div><div class="akt" id="mk">${einTipp ? '' : '<button class="pri wachs breit" data-p>Prüfen</button>'}${g.tipp?.length ? '<button class="sec wachs breit" data-t>Tipp</button>' : ''}</div>`);
    const mf = $('#mf', el), mk = $('#mk', el), mt = $('#mt', el);
    const was = () => `Aufgabe: ${s.t}. ${E.ki.nackt(g.t)}\nRichtige Lösung: ${g.f.map(x => `${x.l || ''} ${E.ki.nackt(E.zeigLoesung(x))}`).join('; ')}\nRechenweg: ${g.weg.map(E.ki.nackt).join(' / ')}\nEingabe des Schülers: ${g.f.map((x, i) => x.typ === 'w' ? E.ki.nackt(x.opt[F.wert(i)] || 'nichts') : JSON.stringify(F.wert(i))).join('; ')}`;
    const schluss = (e, kopf) => { durch = true; F.fest(); mk.remove(); mf.remove(); fertig(e, was, `${kopf}<div>${e === 2 ? `<details class="mehr"><summary>${ic('weiter')}Rechenweg ansehen</summary>${wegListe(g.weg)}</details>` : `<h3 style="margin-bottom:10px">So geht’s</h3>${wegListe(g.weg)}`}</div>`); };
    const loesung = () => { D.activeElement?.blur?.(); g.f.forEach((x, i) => { const r = E.pruefFeld(x, F.wert(i)); if (!r.ok) { if (x.typ === 'w') $$('[data-w]', F.box(i))[x.a].classList.add('ja'); F.marke(i, false, x.typ === 'w' ? '' : `Richtig: ${tex(E.zeigLoesung(x))}`); } }); schluss(0, boxe('mist', 'Kommt noch mal dran', 'Lies dir den Weg in Ruhe durch. Gleich kommt eine ähnliche Aufgabe mit anderen Zahlen.')); };
    function pruefe() {
      if (durch) return; const r = g.f.map((x, i) => E.pruefFeld(x, F.wert(i), g.fehler, i)); let halt = false;
      r.forEach((y, i) => { if (y.leer) { halt = true; F.marke(i, null, g.f[i].typ === 'w' ? 'Wähle etwas aus.' : 'Hier fehlt noch etwas.'); } else if (y.unlesbar) { halt = true; F.marke(i, null, esc(y.unlesbar)); } });
      if (halt) return; versuche++; let alle = r.every(y => y.ok), zus = '';
      if (alle && g.zusatz) { const z = g.zusatz(g.f.map((x, i) => x.typ === 'v' ? F.wert(i).map(E.liesZahl) : F.wert(i))); if (z !== true) { alle = false; zus = z; } }
      r.forEach((y, i) => F.marke(i, y.ok, y.ok ? '' : y.sag ? tex(y.sag) : ''));
      if (alle) D.activeElement?.blur?.(); if (alle) return schluss(versuche === 1 && !tipps ? 2 : 1, boxe('gut', lob(), versuche > 1 || tipps ? 'Mit Hilfe zählt es noch nicht als sicher. Morgen kommt so eine Aufgabe wieder.' : ''));
      if (nurWahl) return loesung();
      if (versuche >= 3) return loesung();
      const gut = r.filter(y => y.ok).length; mf.innerHTML = boxe('halb', gut ? 'Teilweise richtig' : 'Noch nicht', zus ? tex(zus) : r.some(y => y.sag) ? 'Schau auf den Hinweis am Feld und versuch es noch mal.' : 'Rechne noch mal nach oder hol dir einen Tipp.');
      if (!$('[data-l]', mk)) { mk.insertAdjacentHTML('beforeend', '<button class="sec wachs breit" data-l>Lösung</button>'); $('[data-l]', mk).onclick = loesung; } $('[data-p]', mk).textContent = 'Noch mal prüfen';
    }
    const pk = $('[data-pap]', el), blattAn = an => { pk.setAttribute('aria-pressed', an); $('#feld').classList.toggle('mitblatt', an); if (an && !papier) { papier = E.papier($('#blattp', el), { platz: `r-${a.id}-${a.s}`, hoehe: innerWidth >= 900 ? Math.max(360, innerHeight - 330) : 340, pruef: was }); aufr.push(() => papier?.weg()); } else if (!an && papier) { papier.weg(); papier = null; $('#blattp', el).innerHTML = ''; } };
    pk.onclick = () => { const an = pk.getAttribute('aria-pressed') !== 'true'; E.papierSetz(an); blattAn(an); }; if (E.papierAn()) blattAn(true);
    const pr = $('[data-p]', mk); if (pr) pr.onclick = pruefe; el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); const l = $$('input:not(:disabled)', F.el), i = l.indexOf(e.target), n = l.slice(i + 1).find(x => !x.value); n ? n.focus() : pruefe(); } });
    const t = $('[data-t]', mk); if (t) t.onclick = () => { mt.insertAdjacentHTML('beforeend', `<div class="tippb">${tex(g.tipp[tipps++])}</div>`); if (tipps >= g.tipp.length) t.remove(); else t.textContent = 'Noch ein Tipp'; };
  },
  karte(el, s) { frageKarte(el, `<div class="karte"><h3>${s.t}</h3></div>`, s.a, `Frage: ${E.ki.nackt(s.t)}\nRichtige Antwort: ${E.ki.nackt(s.a)}\nThema: ${s.b}`); },
  verb(el, s) { const v = s.d; frageKarte(el, `<p class="auf">Wie hängt das zusammen? Sag es laut in zwei Sätzen.</p><div class="verb"><h3>${v.a}</h3><b aria-hidden="true" style="font-size:22px">↕</b><h3>${v.b}</h3></div>`, v.w, `Wie hängen „${v.a}“ und „${v.b}“ zusammen? Richtige Antwort: ${v.w}`); },
  stil(el, s, a) {
    const r = E.rng(a.s), M = E.deutsch.mittel, x = r.w(s.d), nah = E.deutsch.nah[s.t], ok = Object.keys(M).filter(m => m !== s.t && !nah.includes(m)), gl = r.mix(ok.filter(m => M[m][0] === M[s.t][0])), an = r.mix(ok.filter(m => M[m][0] !== M[s.t][0])), opt = r.mix([s.t, ...gl.slice(0, 2), ...an].slice(0, 4));
    el.innerHTML = `<p class="auf">Welches Stilmittel steckt darin?</p><div class="karte"><h3 style="font-weight:500">${x.b}</h3></div>`;
    waehlen(el, opt, opt.indexOf(s.t), (e, i) => fertig(e, `Welches Stilmittel steckt in „${x.b}“? Richtig: ${s.t} (${M[s.t][1]}). Wirkung: ${x.w}${e ? '' : ` Der Schüler hat „${opt[i]}“ gewählt (${M[opt[i]][1]}).`}`, `${boxe(e ? 'gut' : 'mist', e ? lob() : `Richtig ist: ${s.t}`, `<b>${s.t}:</b> ${M[s.t][1]}.${e ? '' : ` Du hattest <b>${opt[i]}</b>: ${M[opt[i]][1]}.`}`)}<div class="antw"><b>Wirkung hier:</b> ${x.w}</div>`));
  },
  spr(el, s, a) {
    const d = s.d, r = E.rng(a.s);
    if (d.art === 'komma') {
      const w = d.s.split(' '), ziel = w.map(x => x.endsWith('(,)') ? 2 : x.endsWith(',') ? 1 : 0), rein = w.map(x => x.replace(/\(,\)$|,$/, ''));
      el.innerHTML = `<p class="auf">Setz die fehlenden Kommas. Tippe dafür zwischen die Wörter. Manchmal fehlt keins.</p><p class="satz">${rein.map((x, i) => `<span style="white-space:nowrap">${esc(x)}${i < rein.length - 1 ? `<button class="lk" data-i="${i}" aria-pressed="false" aria-label="Komma nach ${esc(x)}"></button>` : ''}</span>`).join('')}</p>`;
      $$('.lk', el).forEach(k => k.onclick = () => { const an = k.getAttribute('aria-pressed') !== 'true'; k.setAttribute('aria-pressed', an); k.textContent = an ? ',' : ''; });
      fuss('Prüfen', () => { let f = 0; $$('.lk', el).forEach(k => { const i = +k.dataset.i, an = k.getAttribute('aria-pressed') === 'true', z = ziel[i]; k.disabled = true; if (z === 1 && !an) { f++; k.textContent = ','; k.setAttribute('aria-pressed', 'true'); k.classList.add('nein'); } else if (!z && an) { f++; k.classList.add('nein'); k.style.textDecoration = 'line-through'; } else if (an) k.classList.add('ja'); }); const richtig = d.s.replace('(,)', ''); fertig(f ? 0 : 2, `Kommasetzung im Satz: „${richtig}“ Regel: ${d.r}`, boxe(f ? 'mist' : 'gut', f ? 'Nicht ganz' : lob(), d.r)); });
    } else if (d.art === 'wahl') {
      const opt = r.mix(d.o.map((_, i) => i)); el.innerHTML = `<div class="karte"><h3 style="font-weight:500">${d.t.replace(/___/g, '<span style="letter-spacing:-1px">_____</span>')}</h3></div>`;
      waehlen(el, opt.map(i => d.o[i]), opt.indexOf(d.a), (e, i) => fertig(e, `${d.t} Richtig: ${d.o[d.a]}. Regel: ${d.r}`, boxe(e ? 'gut' : 'mist', e ? lob() : `Richtig ist: ${d.o[d.a]}`, d.r)));
    } else {
      el.innerHTML = `<p class="auf">Setz in die indirekte Rede. Welches Wort fehlt?</p><div class="karte" style="font-size:18px">${d.t.replace(/ Indirekt: /, '<br><br>Indirekt: ')}</div><input class="ein lang" style="width:100%" aria-label="Fehlendes Wort" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><div class="akt"><button class="pri breit" data-p>Prüfen</button></div>`;
      const i = $('input', el), los = () => { const v = i.value.trim().toLowerCase().replace(/[.!]$/, ''); if (!v) return i.focus(); const ok = d.a.includes(v); i.disabled = true; i.classList.add(ok ? 'ja' : 'nein'); $('[data-p]', el).parentNode.remove(); fertig(ok ? 2 : 0, `${d.t} Richtig: ${d.a[0]}. ${d.r} Der Schüler schrieb „${v}“.`, boxe(ok ? 'gut' : 'mist', ok ? lob() : `Richtig ist „${d.a[0]}“`, d.r)); };
      $('[data-p]', el).onclick = los; i.onkeydown = e => { if (e.key === 'Enter') los(); };
    }
  },
  zu(el, s, a) {
    const d = s.d, l = E.rng(a.s).mix(d.i), gew = l.map(() => null); el.innerHTML = `<h2>${d.t}</h2><ul class="zu">${l.map((x, i) => `<li data-i="${i}"><p>${x[0]}</p><div class="chips">${d.g.map((g, j) => `<button data-g="${j}">${g}</button>`).join('')}</div><p class="mut" hidden>${x[2]}</p></li>`).join('')}</ul>`;
    $$('.zu>li', el).forEach(li => $$('[data-g]', li).forEach(k => k.onclick = () => { const i = +li.dataset.i, g = +k.dataset.g; gew[i] = g === l[i][1]; $$('[data-g]', li).forEach(b => { b.disabled = true; const j = +b.dataset.g; b.className = j === l[i][1] ? 'ja' : j === g ? 'nein' : 'aus'; }); $('.mut', li).hidden = false;
      if (gew.every(x => x !== null)) { const n = gew.filter(Boolean).length, q = n / l.length; fertig(q >= .85 ? 2 : q >= .6 ? 1 : 0, `Zuordnungsaufgabe „${d.t}“. Falsch zugeordnet: ${l.filter((_, i) => !gew[i]).map(x => `„${x[0]}“ gehört zu ${d.g[x[1]]} (${x[2]})`).join('; ') || 'nichts'}`, boxe(q >= .85 ? 'gut' : q >= .6 ? 'halb' : 'mist', `${n} von ${l.length} richtig`, q >= .85 ? '' : 'Die Erklärungen stehen unter jeder Aussage.')); } }));
  },
  zeit(el, s, a) {
    const r = E.rng(a.s), alle = E.geschichte.zeit.slice(...s.d), l = r.p(alle, 5), soll = l.slice().sort((x, y) => x.j - y.j); let folge = [];
    el.innerHTML = `<h2>Was war zuerst?</h2><p class="auf">Tippe die Ereignisse in der richtigen Reihenfolge an.</p><div class="folge">${l.map((x, i) => `<button data-i="${i}" aria-pressed="false"><em></em><span>${x.t}</span></button>`).join('')}</div>`; let pk = null;
    const m = () => { $$('.folge button', el).forEach(b => { const n = folge.indexOf(+b.dataset.i); b.setAttribute('aria-pressed', n >= 0); $('em', b).textContent = n >= 0 ? n + 1 : ''; }); if (pk) pk.disabled = folge.length < l.length; };
    $$('.folge button', el).forEach(b => b.onclick = () => { const i = +b.dataset.i, n = folge.indexOf(i); n >= 0 ? folge.splice(n, 1) : folge.push(i); if (folge.length === l.length - 1) folge.push(l.findIndex((_, j) => !folge.includes(j))); m(); });
    fuss('Prüfen', () => { const ok = soll.map((x, i) => l[folge[i]] === x), n = ok.filter(Boolean).length, rang = folge.map(i => soll.indexOf(l[i])), paare = rang.reduce((q, x, i) => q + rang.slice(i + 1).filter(y => y > x).length, 0); $('.folge', el).innerHTML = soll.map((x, i) => `<div class="${ok[i] ? 'ja' : 'nein'}"><em>${i + 1}</em><span><b>${x.d}</b><br>${x.t}</span></div>`).join(''); fertig(n === 5 ? 2 : paare >= 8 ? 1 : 0, `Reihenfolge: ${soll.map(x => `${x.d}: ${x.t}`).join('; ')}. Hilf mir, mir diese Abfolge zu merken, indem du erklärst, wie eins zum anderen führt.`, boxe(n === 5 ? 'gut' : paare >= 8 ? 'halb' : 'mist', n === 5 ? lob() : paare >= 8 ? 'Fast' : 'Nicht ganz', n === 5 ? '' : `${n} von 5 am richtigen Platz. So ist es richtig.`)); }); pk = $('#tat [data-haupt]'); pk.disabled = true;
  },
  mini(el, s) {
    const d = s.d; el.innerHTML = `<div class="karte" style="font-size:18px"><h3>${d.t}</h3><p class="mut" style="margin-top:8px">Richtwert: ${d.min} Minuten</p></div><div><textarea aria-label="Deine Antwort" placeholder="Schreib hier oder auf Papier."></textarea></div>`;
    const tl = tat(`<button class="pri wachs breit" data-haupt data-p>Fertig</button>${E.ki.diktat ? `<button class="sec rund gr" data-m aria-label="Diktieren">${ic('mikro')}</button>` : ''}`), t = $('textarea', el), m = $('[data-m]', tl); if (m) aufr.push(E.mikro(m, t));
    $('[data-p]', tl).onclick = () => { const text = t.value.trim(); t.blur(); t.readOnly = true; checkliste(el, d.krit, d.ml, 'Vergleich mit der Musterlösung. Was hast du drin?', q => fertig(q >= .75 ? 2 : q >= .5 ? 1 : 0, null, boxe(q >= .75 ? 'gut' : q >= .5 ? 'halb' : 'mist', q >= .75 ? lob() : q >= .5 ? 'Gute Hälfte' : 'Kommt noch mal dran', q >= .75 ? '' : 'Schreib den Satz einmal mit den fehlenden Punkten neu, dann bleibt er hängen.')), text.length > 14 && E.ki.an ? async (box, setz) => { const r = await E.ki.miniPruef(d, text, E.faecher[s.f].name); setz((r.krit || []).map(Boolean)); box.innerHTML = `<div class="ki"><p><b>Das klappt:</b> ${esc(r.gut)}</p><p><b>Besser:</b> ${esc(r.besser)}</p>${r.version ? `<p><b>So klingt dein Text besser:</b> ${esc(r.version)}</p>` : ''}<p class="mut">Rückmeldung von Claude, kann Fehler enthalten.</p></div>`; } : null); };
  },
  kurz(el, s) {
    const d = s.d, dauer = 120; let ab = 0, u = 0; const um = 2 * Math.PI * 54;
    el.innerHTML = `<div class="karte"><h3>${d.t}</h3><p style="font-size:17px;margin-top:8px">Sprich zwei Minuten frei darüber, laut und in ganzen Sätzen. Erst einordnen, dann zwei bis drei Punkte, dann ein Urteil.</p></div><div class="uhrg"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="var(--soft)" stroke-width="10"/><circle id="ur" cx="60" cy="60" r="54" fill="none" stroke="var(--c)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${um}" stroke-dashoffset="0"/></svg><b id="uz">2:00</b></div><div id="dik" hidden><textarea aria-label="Mitschrift" placeholder="Hier erscheint, was du sagst." style="min-height:110px"></textarea></div>`;
    const tl = tat(`<button class="pri wachs breit" data-haupt data-p>Los</button>${E.ki.diktat ? `<button class="sec rund gr" data-m aria-label="Mitschreiben lassen">${ic('mikro')}</button>` : ''}`), p = $('[data-p]', tl), t = $('textarea', el), m = $('[data-m]', tl); if (m) { aufr.push(E.mikro(m, t)); m.addEventListener('click', () => { $('#dik').hidden = false; if (!ab) p.click(); }); }
    aufr.push(() => clearInterval(u));
    const tick = () => { const r = dauer - (Date.now() - ab) / 1000, x = Math.max(0, Math.ceil(r)); $('#uz').textContent = `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; $('#ur').style.strokeDashoffset = um * (1 - Math.max(0, r) / dauer); if (r <= 0) { clearInterval(u); $('#uz').textContent = 'Zeit!'; } };
    p.onclick = () => { if (!ab) { ab = Date.now(); u = setInterval(tick, 250); tick(); p.textContent = 'Fertig gesprochen'; return; } clearInterval(u); if (m?.getAttribute('aria-pressed') === 'true') m.click(); const text = t.value.toLowerCase(); $('.uhrg', el).remove(); const da = d.s.map(k => k.toLowerCase().replace(/[„“,.]/g, '').split(/\s+/).filter(w => w.length > 4 || /\d{4}/.test(w)).some(w => text.includes(w.slice(0, 7)))); checkliste(el, d.s, '', 'Was kam in deinem Vortrag vor?', q => fertig(q >= .75 ? 2 : q >= .4 ? 1 : 0, `Kurzvortrag im Fach Geschichte zum Thema „${d.t}“. Diese Stichworte gehören hinein: ${d.s.join(', ')}. Erkläre das Thema so, wie man es in zwei Minuten mündlich gut vortragen würde.`, boxe(q >= .75 ? 'gut' : q >= .4 ? 'halb' : 'mist', q >= .75 ? 'Runder Vortrag' : q >= .4 ? 'Das Gerüst steht' : 'Kommt noch mal dran', q >= .75 ? '' : 'Merk dir die fehlenden Stichworte als kleine Geschichte in dieser Reihenfolge.')), null, text ? da : null); };
  }
};
function frageKarte(el, kopf, antw, was) {
  el.innerHTML = kopf; let offen = false; const karte = $('.karte,.verb', el);
  const auf = () => {
    if (offen) return; offen = true; karte.style.cursor = ''; el.insertAdjacentHTML('beforeend', `<div class="antw">${antw}</div>`);
    const t = tat('<div class="urteil" role="group" aria-label="Wie gut wusstest du es?"><button class="u0" data-u="0">Nicht gewusst</button><button class="u1" data-u="1">Zum Teil</button><button class="u2" data-u="2">Gewusst</button></div>');
    $$('[data-u]', t).forEach(b => b.onclick = () => { const e = +b.dataset.u; e === 2 ? fertig(2, was, '', { gleich: true }) : fertig(e, was, boxe(e ? 'halb' : 'mist', e ? 'Halb zählt noch nicht' : 'Kommt gleich noch mal', e ? 'Morgen kommt die Frage wieder.' : 'Sag die Antwort jetzt einmal laut in eigenen Worten.')); });
    zeigHer($('.antw', el));
  };
  karte.style.cursor = 'pointer'; karte.onclick = auf; fuss('Antwort zeigen', auf);
}
function waehlen(el, opt, a, danach) {
  el.insertAdjacentHTML('beforeend', `<div class="opts${opt.every(o => o.length < 20) && opt.length < 5 ? ' zwei' : ''}">${opt.map((o, i) => `<button data-o="${i}"><span>${o}</span></button>`).join('')}</div>`);
  $$('[data-o]', el).forEach(b => b.onclick = () => { const i = +b.dataset.o; $$('[data-o]', el).forEach((x, j) => { x.disabled = true; x.style.opacity = j === a || j === i ? 1 : .45; if (j === a) x.classList.add('ja'); else if (j === i) x.classList.add('nein'); }); danach(i === a ? 2 : 0, i); });
}
/* Kriterien abhaken; ki: Funktion, die Claude fragt */
function checkliste(el, krit, ml, frage, danach, ki, vor) {
  const an = vor || krit.map(() => false); el.insertAdjacentHTML('beforeend', `${ml ? `<div class="antw"><b>Musterlösung</b><br>${ml}</div>` : ''}${ki ? `<div><button class="sec" data-k>${ic('funke')}Von Claude prüfen lassen</button><div data-kb style="margin-top:10px"></div></div>` : ''}<div><h3 style="margin-bottom:10px">${frage}</h3><div class="krit">${krit.map((k, i) => `<button data-i="${i}" aria-pressed="${an[i]}"><span class="ring">${ic('haken')}</span><span>${k}</span></button>`).join('')}</div></div>`);
  const m = () => $$('.krit button', el).forEach((b, i) => b.setAttribute('aria-pressed', !!an[i])); $$('.krit button', el).forEach((b, i) => b.onclick = () => { an[i] = !an[i]; m(); });
  const k = $('[data-k]', el); if (k) k.onclick = async () => { const box = $('[data-kb]', el); k.disabled = true; box.innerHTML = '<p class="mut">Claude liest …</p>'; try { await ki(box, l => { l.slice(0, krit.length).forEach((x, i) => an[i] = x); m(); }); k.remove(); } catch (e) { box.innerHTML = `<p class="mut">${E.ki.text(e)}</p>`; k.disabled = false; } };
  fuss('Übernehmen', () => { $$('.krit button', el).forEach(b => b.disabled = true); k?.parentNode.isConnected && k.remove(); danach(an.filter(Boolean).length / krit.length); });
}
E.boxe = boxe;

/* ---------- Ende ---------- */
function ende() {
  aufr.forEach(f => f?.()); aufr = []; const r = R; r.fertig = true; R = null; merk(); E.papierWeg('r-'); const n = r.log.length; if (!n) return E.zu();
  const m = {}; for (const f in r.m) m[f] = Math.round(r.m[f] * 10) / 10; S.runde({ t: E.lerntag(), m, n, ok: r.log.filter(x => x[1] === 2).length }); S.setze({ tempo: { ...E.tempo } });
  const fs = E.fach.filter(f => f in r.m), treffer = r.log.filter(x => x[1] === 2).length, min = Object.values(m).reduce((a, b) => a + b, 0), h = fs[0], q = treffer / n, bes = fs.filter(f => E.hpVon(f) <= 0 && r.hp[f] > 0);
  const st = r.log.filter(x => x[2]).length; spiel.className = 'kampf';
  E.leiste(); spiel.innerHTML = `<div class="band" style="--c:${E.faecher[h].farbe};padding-bottom:64px"><div class="bandi" style="display:grid;justify-items:center;text-align:center;gap:6px;padding-top:18px"><div style="width:170px">${E.boss(h, bes.length ? 4 : q > .7 ? Math.min(3, E.laune(h) + 1) : E.laune(h))}</div><h1>${bes.length ? `${E.faecher[bes[0]].boss} ist besiegt!` : q > .8 ? 'Starke Runde' : q > .5 ? 'Gute Runde' : 'Zäher Gegner'}</h1><p style="font-weight:500">${treffer} von ${n} sicher, ${Math.round(min) <= 1 ? 'eine Minute' : `${Math.round(min)} Minuten`}${st ? `, ${st === 1 ? 'ein neuer Stern' : `${st} neue Sterne`}` : ''}</p></div></div>
  <div class="spielf"><div id="feld"><ul class="liste">${fs.map(f => { const v = r.hp[f], j = E.hpVon(f); return `<li><div class="z" style="--c:${E.faecher[f].farbe}">${E.kreis(f)}<span><b>${E.faecher[f].boss}</b><span class="hp" style="display:block;margin:6px 0 4px"><i style="width:${v}%" data-j="${j}"></i></span><small>${E.komma(v)} % auf ${E.komma(j)} %${v - j > .05 ? `, minus ${E.komma(v - j)}` : ''}</small></span></div></li>`; }).join('')}</ul>
  ${r.log.some(x => x[1] === 0) ? `<div><h3 style="margin-bottom:8px">Das kommt morgen wieder</h3><ul class="liste">${[...new Set(r.log.filter(x => x[1] === 0).map(x => x[0]))].slice(0, 6).map(id => `<li style="padding:9px 0;line-height:1.35">${E.skill[id].art === 'karte' || E.skill[id].art === 'mini' ? E.skill[id].t : `${E.artName[E.skill[id].art]}: ${E.skill[id].t}`}</li>`).join('')}</ul></div>` : ''}
</div><div id="tat" class="tat"><button class="sec wachs breit" data-n>Noch 10 Minuten</button><button class="pri wachs breit" data-haupt data-f>Fertig</button></div></div>`;
  if (!matchMedia('(pointer:coarse)').matches) $('[data-f]', spiel).focus({ preventScroll: true });
  G.scrollTo(0, 0); setTimeout(() => $$('.hp i[data-j]', spiel).forEach(i => i.style.width = i.dataset.j + '%'), 350);
  $('[data-f]', spiel).onclick = E.zu; $('[data-n]', spiel).onclick = () => E.rundeStart(E.planeRunde({ min: 10, stand: S.d.stand, pruef: S.d.pruef, zuletzt: S.zuletzt(), seed: Date.now() }));
}
})(window);
