// Endgegner – Speicher. Alles liegt sofort im Browser und, wenn die Seite in Claude läuft, zusätzlich privat pro Person in der Datenbank.
// Basis: data/users/<id>  einst · stand-<fach> {s:{aufgabe:[Sterne, letzter Erfolg, fällig, wackelt, Versuche, richtig]}} · runden {r:{zeit:{...}}}
//        data/users/<id>/lists/pruefungen/<id>   Ergebnisse von Probeprüfungen, „offen“ = angefangen
//        data/users/<id>/lists/eigene/<id>       von Claude erzeugte Prüfungen
//        data/users/<id>/lists/themen/<id>       neue Themen aus dem Unterricht {f, titel, k:[[Frage, Antwort]], achtung:[Text], am}
// einst.zs merkt je Feld, wann es zuletzt geändert wurde. weg merkt Gelöschtes, damit es nicht von einem anderen Gerät zurückkommt.
(function (G) {
'use strict';
const E = G.EG = G.EG || {}, KEY = 'endgegner-1';
const leer = () => ({ einst: { z: 0 }, stand: { wipo: {}, deutsch: {}, mathe: {}, geschichte: {} }, runden: {}, pruef: {}, eigene: {}, themen: {}, weg: {} });
const S = E.sp = { d: leer(), art: 'laden', versatz: 0, jetzt: () => Date.now() + S.versatz, neu: () => {}, id: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8) };
let db = null, basis = '', uhr = 0; const da = {}, bereit = {}, warte = {}, laeuft = {}, zeit = {};

/* ---------- Browser ---------- */
function lokalLaden() { try { const t = localStorage.getItem(KEY); if (t) uebernimm(JSON.parse(t)); } catch (e) { /* kein Speicher: nur diese Sitzung */ } }
function lokal() { clearTimeout(uhr); uhr = setTimeout(jetztLokal, 250); E.ab?.bald(); }
function jetztLokal() { try { localStorage.setItem(KEY, JSON.stringify(S.d)); S.lokalOk = true; } catch (e) { S.lokalOk = false; } }
function uebernimm(x) {
  const n = leer(); if (!obj(x)) x = {};
  for (const k in x.einst || {}) { const v = k === 'z' ? (Number.isFinite(x.einst.z) ? x.einst.z : 0) : k === 'zs' ? nur(x.einst.zs, Number.isFinite) : gut('einst', x.einst[k], k); if (v !== undefined) n.einst[k] = v; }
  for (const f of FACH) n.stand[f] = nur(x.stand?.[f], gutStand) || {};
  for (const art of ['runden', 'pruef', 'eigene', 'themen']) for (const k in obj(x[art]) ? x[art] : {}) { const v = gut(art, x[art][k]); if (v) n[art][k] = v; }
  n.weg = nur(x.weg, Number.isFinite) || {}; S.d = n;
}
const gutStand = a => Array.isArray(a) && a.length === 6 && a.every(Number.isFinite);
/* Alles, was von außen kommt (Browser, Datenbank, anderes Gerät, Sicherung), geht hier durch. Unlesbares ergibt undefined und wird übergangen, damit ein kaputter Eintrag nie die App lahmlegt. Gutes bleibt genau, wie es ist, sonst wären zwei Geräte nie gleich. */
const FACH = ['wipo', 'deutsch', 'mathe', 'geschichte'], obj = x => !!x && typeof x === 'object' && !Array.isArray(x), txt = x => typeof x === 'string' && x.trim() !== '', TAG = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const nur = (x, ja) => { if (!obj(x)) return undefined; if (Object.keys(x).every(k => ja(x[k], k))) return x; const o = {}; for (const k in x) if (ja(x[k], k)) o[k] = x[k]; return o; };
const EINST = {
  min: v => [10, 25, 50].includes(v) ? v : undefined, hell: v => ['', 'light', 'dark'].includes(v) ? v : undefined, ordner: v => v === '' || (typeof v === 'string' && /^https:\/\//.test(v)) ? v : undefined, konnektor: v => typeof v === 'boolean' ? v : undefined,
  termine: v => nur(v, (x, f) => FACH.includes(f) && TAG.test(x)), klausur: v => nur(v, (x, f) => FACH.includes(f) && (x === '' || TAG.test(x))), wichtig: v => nur(v, x => x === null || [0, 1, 2, 3].includes(x)), dran: v => nur(v, x => x === null || typeof x === 'boolean'), tempo: v => nur(v, x => Number.isFinite(x) && x > 0),
  abi: v => { const z = (x, a, b) => typeof x === 'number' && x >= a && x <= b, gutPr = p => obj(p) && Object.entries(p).every(([f, x]) => FACH.includes(f) && z(x, 0, 15)), o = nur(v, (x, k) => k === 'art' ? ['schnitt', 'genau'].includes(x) : k === 'schnitt' ? z(x, 0, 15) : k === 's8' ? x === '' || z(x, 0, 120) : k === 's28' ? x === '' || z(x, 0, 420) : k === 'pr' ? obj(x) : true); return o && o.pr && !gutPr(o.pr) ? { ...o, pr: nur(o.pr, (x, f) => FACH.includes(f) && z(x, 0, 15)) } : o; },
};
/* Feld für Feld prüfen: [Prüfung, Ersatz]. WEG heißt, ohne dieses Feld ist der ganze Eintrag unbrauchbar, undefined heißt, das Feld darf fehlen. */
const WEG = {}, zahl = Number.isFinite, str = x => typeof x === 'string', liste = ja => x => Array.isArray(x) && x.every(ja), buch = ja => x => obj(x) && Object.values(x).every(ja), eins = (...l) => x => l.includes(x), ab = (n, m = 1e4) => x => zahl(x) && x >= n && x <= m, ms = ab(0, 1e14), ja = x => typeof x === 'boolean';
const form = (v, regeln) => { let o = v; for (const k in regeln) { const [ok, sonst] = regeln[k]; if (v[k] === undefined ? sonst === undefined : ok(v[k])) continue; if (sonst === WEG) return undefined; if (o === v) o = { ...v }; if (sonst === undefined) delete o[k]; else o[k] = sonst; } return o; };
const PRUEF = {
  alle: { t: [ab(0, 1e6), WEG], set: [txt, WEG], max: [ab(1), WEG], titel: [txt, 'Prüfung'] }, offen: { min: [ab(0), 0], ab: [ms, WEG], pz: [ms, 0], pa: [ms, 0] }, fertig: { p: [x => Number.isInteger(x) && x >= 0 && x <= 15, WEG], be: [ab(0), WEG], dauer: [ab(0), undefined] },
  schrift: { teile: [x => liste(eins('a1', 'a2', 'a3'))(x) && x.length > 0, undefined], texte: [buch(str), {}], pk: [buch(liste(ab(0))), undefined], kom: [buch(str), undefined], rueck: [x => obj(x) && str(x.sprache) && liste(str)(x.naechstes), undefined], phase: [eins('aus'), undefined] },
  mathe: { seed: [zahl, undefined], antw: [buch(liste(x => x === null || str(x) || zahl(x) || liste(y => y === null || str(y))(x))), undefined], wahl: [buch(eins(0, 1, 2, 3, 4)), undefined], pk: [buch(ab(0)), undefined], phase: [eins('aus'), undefined] },
  geschichte: { texte: [buch(str), {}], art: [eins('fest', 'ki'), 'fest'], fr: [liste(eins(0, 1, 2)), undefined], vl: [liste(x => obj(x) && str(x.t) && eins('p', 'k')(x.w)), undefined], h1: [liste(ja), undefined], h2: [liste(ja), undefined], urteil: [x => obj(x) && str(x.gut) && str(x.tipp) && liste(str)(x.fehler) && (x.punkte === undefined || PRUEF.fertig.p[0](x.punkte)), undefined] }, 
  // Läuft die Prüfung noch, muss mehr da sein als bei einem fertigen Ergebnis
  laeuft: { geschichte: { phase: [eins('vor', 'rede', 'ge', 'aus'), 'rede'] }, mathe: { set: [eins('m-ganz', 'm-hmf', 'm-a', 'm-g', 'm-s'), WEG], seed: [zahl, WEG] }, schrift: { teile: [x => Array.isArray(x) && x.length > 0, WEG] } },
};
const gutPruef = v => { for (const r of [PRUEF.alle, v.offen ? PRUEF.offen : PRUEF.fertig, PRUEF[v.f] || PRUEF.schrift, v.offen ? PRUEF.laeuft[v.f] || PRUEF.laeuft.schrift : {}]) { v = form(v, r); if (!v) return undefined; } return v; };
/* Prüfung, die Claude geschrieben hat: in die erwartete Form bringen, auch wenn einzelne Teile anders geliefert wurden */
function gutEigen(v) {
  const s = x => str(x) ? x : zahl(x) ? String(x) : '', feld = x => Array.isArray(x) ? x : txt(x) ? [x] : [], punkt = e => Array.isArray(e) ? e : obj(e) ? [e.t ?? e.text ?? e.punkt, e.be ?? e.punkte] : [e], be = x => Math.max(1, Math.min(100, Math.round(+x) || 5));
  const { f } = v, o = { ...v, titel: s(v.titel) }; if (!txt(o.titel)) return undefined;
  if (f === 'geschichte') { const eh = a => feld(a.eh).map(e => s(punkt(e)[0])).filter(txt); o.a1 = { t: s(v.a1.t), q: s(v.a1.q), html: s(v.a1.html), eh: eh(v.a1), ml: s(v.a1.ml) }; o.a2 = { t: s(v.a2.t), eh: eh(v.a2), ml: s(v.a2.ml) }; o.fragen = feld(v.fragen).map(x => obj(x) ? [x.frage ?? x.q, x.antwort ?? x.a] : Array.isArray(x) ? x : []).map(x => [s(x[0]), s(x[1])]).filter(x => txt(x[0])); return txt(o.a1.t) && txt(o.a2.t) && o.a1.eh.length && o.a2.eh.length && o.fragen.length ? o : undefined; }
  for (const k of f === 'wipo' ? ['a1', 'a2', 'a3'] : ['a1', 'a2']) { const a = obj(v[k]) ? v[k] : {}; o[k] = { t: s(a.t), eh: feld(a.eh).map(punkt).map(e => [s(e[0]), be(e[1])]).filter(e => txt(e[0])), ml: s(a.ml) }; if (!txt(o[k].t) || !o[k].eh.length) return undefined; }
  if (f !== 'wipo') delete o.a3; o.thema = s(v.thema);
  o.mat = feld(v.mat).filter(obj).map((m, i) => { const z = { nr: s(m.nr) || `M ${i + 1}`, titel: s(m.titel), q: s(m.q) }, tab = (Array.isArray(m.tabelle) ? m.tabelle : []).filter(Array.isArray).map(r => r.map(s)); if (txt(m.text)) z.text = m.text; if (tab.length) z.tabelle = tab; return z; }).filter(m => m.text || m.tabelle);
  return o;
}
const wieVorher = (v, n) => n && JSON.stringify(n) === JSON.stringify(v) ? v : n;
const gut = S.gut = function (art, v, k) {
  if (art === 'einst') return v === undefined ? undefined : EINST[k] ? EINST[k](v) : v;
  if (!obj(v)) return undefined;
  if (art === 'runden') { if (!ab(0, 1e6)(v.t)) return undefined; const m = nur(v.m, ab(0)); return m === v.m ? v : { ...v, m: m || {} }; }
  if (!FACH.includes(v.f)) return undefined;
  if (art === 'pruef') return gutPruef(v);
  if (art === 'eigene') return v.f !== 'mathe' && obj(v.a1) && obj(v.a2) ? wieVorher(v, gutEigen(v)) : undefined;
  if (art === 'themen') { const l = (Array.isArray(v.k) ? v.k : []).map(x => Array.isArray(x) ? x : obj(x) ? [x.frage ?? x.q, x.antwort ?? x.a] : []).filter(x => txt(x[0]) && txt(x[1])).map(x => [x[0], x[1]]); if (!txt(v.titel) || !l.length) return undefined; const a = v.achtung === undefined || (Array.isArray(v.achtung) && v.achtung.every(txt)), kOk = Array.isArray(v.k) && l.length === v.k.length && v.k.every(x => Array.isArray(x) && x.length === 2); return a && kOk ? v : { ...v, k: kOk ? v.k : l, ...(a ? {} : { achtung: (Array.isArray(v.achtung) ? v.achtung : []).filter(txt) }) }; }
  return v;
};
/* Wann wurde ein Feld der Einstellungen zuletzt geändert? */
const wann = (e, k) => (e.zs && e.zs[k]) || e.z || 0;
/* Einstellungen feldweise zusammenführen: Das jüngere Feld gewinnt. Gibt zurück, was hier jünger ist. */
function mischeEinst(d) {
  const e = S.d.einst, zs = { ...(e.zs || {}) }, hier = {}; let neu = false; const ohneZs = (d.z || 0) > Math.max(0, ...Object.values(d.zs || {}).filter(Number.isFinite)); // z ohne zs: von Hand oder von Claude geändert
  for (const k of new Set([...Object.keys(d), ...Object.keys(e)])) { if (k === 'z' || k === 'zs') continue; const wert = k in d ? gut('einst', d[k], k) : undefined, da = wert !== undefined, w = da ? wann(d, k) : 0, h = k in e ? wann(e, k) : 0, gleich = da && JSON.stringify(wert) === JSON.stringify(e[k]);
    if (gleich) { if (w > h) zs[k] = w; continue; }
    if (da && (w > h || (ohneZs && d.z > h))) { e[k] = kopie(wert); zs[k] = w > h ? w : d.z; neu = true; } else if (k in e && h > w) hier[k] = e[k]; }
  e.zs = zs; e.z = Math.max(e.z || 0, d.z || 0); return { neu, hier };
}

/* ---------- Datenbank ---------- */
const mische = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? mische(a[k], b[k]) : b[k]; return a; };
const kopie = x => JSON.parse(JSON.stringify(x));
const gruppe = p => p.includes('/lists/pruefungen/') ? 'pruef' : p.includes('/lists/eigene/') ? 'eigene' : p.includes('/lists/themen/') ? 'themen' : 'basis';
function voll(p) {
  const n = p.slice(basis.length + 1);
  if (n === 'einst') return kopie(S.d.einst);
  if (n === 'runden') return { r: kopie(S.d.runden) };
  if (n.startsWith('stand-')) return { s: kopie(S.d.stand[n.slice(6)]) };
  const [, art, id] = n.split('/'); return kopie(S.d[art === 'pruefungen' ? 'pruef' : art][id] || {});
}
function schreibe(p, patch) { if (!db) return; warte[p] = patch === null ? null : warte[p] ? mische(warte[p], kopie(patch)) : kopie(patch); clearTimeout(zeit[p]); zeit[p] = setTimeout(() => sende(p), 900); }
async function sende(p, versuch = 0) {
  if (!db || laeuft[p] || !(p in warte) || !bereit[gruppe(p)]) return;
  const d = warte[p]; delete warte[p]; laeuft[p] = true; let nochmal = 0;
  try {
    if (d === null) { await db.doc(p).delete(); da[p] = false; }
    else if (da[p]) await db.doc(p).update(d);
    else { await db.doc(p).set(voll(p)); da[p] = true; }
    S.fehler = '';
  } catch (e) {
    const c = e && e.code;
    if (c === 'invalid_argument' && d && da[p]) { da[p] = false; warte[p] = d; nochmal = 300; }
    else if (['quota_exceeded', 'revoked', 'not_granted', 'capability_disabled', 'invalid_argument'].includes(c)) { S.fehler = c; S.art = 'lokal'; S.neu('art'); }
    else if (versuch < 6) { warte[p] = d === null || !warte[p] ? (p in warte ? warte[p] : d) : mische(kopie(d), warte[p]); nochmal = 4000 * (versuch + 1) + Math.random() * 1500; }
  }
  laeuft[p] = false;
  if (p in warte) setTimeout(() => sende(p, nochmal ? versuch + 1 : 0), nochmal || 200);
}
function ausBasis(snap) {
  const fest = !snap.metadata.fromCache; let geaendert = false; const gesehen = {};
  for (const doc of snap.docs) {
    const d = doc.data() || {}, n = doc.id; gesehen[n] = 1; if (fest) da[basis + '/' + n] = true;
    if (n === 'einst') { const x = mischeEinst(d); if (x.neu) geaendert = true; if (fest && Object.keys(x.hier).length) schreibe(basis + '/einst', { ...x.hier, z: S.d.einst.z, zs: S.d.einst.zs }); }
    else if (n === 'runden') { const hier = {}; for (const k in S.d.runden) if (!(d.r || {})[k]) hier[k] = S.d.runden[k]; for (const k in d.r || {}) { const v = S.d.runden[k] ? null : gut('runden', d.r[k]); if (v) { S.d.runden[k] = kopie(v); geaendert = true; } } if (fest && Object.keys(hier).length) schreibe(basis + '/runden', { r: hier }); }
    else if (n.startsWith('stand-') && S.d.stand[n.slice(6)]) {
      const l = S.d.stand[n.slice(6)], r = d.s || {}, hoch = {};
      for (const k in r) if (gutStand(r[k]) && (!l[k] || S.ver(l[k]) < S.ver(r[k]))) { l[k] = r[k].slice(); geaendert = true; }
      if (fest) { for (const k in l) if (!gutStand(r[k]) || S.ver(r[k]) < S.ver(l[k])) hoch[k] = l[k]; if (Object.keys(hoch).length && !(basis + '/' + n in warte)) schreibe(basis + '/' + n, { s: hoch }); }
    }
  }
  if (fest && !bereit.basis) {
    bereit.basis = true;
    if (!gesehen.einst && S.d.einst.z) schreibe(basis + '/einst', S.d.einst);
    if (!gesehen.runden && Object.keys(S.d.runden).length) schreibe(basis + '/runden', { r: S.d.runden });
    for (const f in S.d.stand) if (!gesehen['stand-' + f] && Object.keys(S.d.stand[f]).length) schreibe(basis + '/stand-' + f, { s: S.d.stand[f] });
    for (const p in warte) sende(p);
  }
  if (geaendert) { lokal(); S.neu('daten'); }
}
function ausListe(art, name) {
  return snap => {
    const fest = !snap.metadata.fromCache, L = S.d[art]; let geaendert = false; const gesehen = {};
    for (const doc of snap.docs) { const d = doc.data() || {}; gesehen[doc.id] = 1; if (fest) da[`${basis}/lists/${name}/${doc.id}`] = true; if (`${basis}/lists/${name}/${doc.id}` in warte) continue; if ((S.d.weg[`${art}/${doc.id}`] || 0) >= (d.z || 1)) { if (fest) schreibe(`${basis}/lists/${name}/${doc.id}`, null); continue; } const v = gut(art, d); if (v && (!L[doc.id] || (d.z || 0) > (L[doc.id].z || 0))) { L[doc.id] = kopie(v); geaendert = true; } }
    if (fest) {
      for (const k in L) if (!gesehen[k]) { if (bereit[art]) { if (!(`${basis}/lists/${name}/${k}` in warte) && !laeuft[`${basis}/lists/${name}/${k}`]) { delete L[k]; S.d.weg[`${art}/${k}`] = S.jetzt(); geaendert = true; } } else schreibe(`${basis}/lists/${name}/${k}`, L[k]); }
      if (!bereit[art]) { bereit[art] = true; for (const p in warte) sende(p); }
    }
    if (geaendert) { lokal(); S.neu('daten'); }
  };
}
S.start = async function () {
  lokalLaden(); S.neu('daten');
  const c = G.claude; if (!c || !c.use) { S.art = 'lokal'; S.neu('art'); return; }
  try {
    const [d, u] = await Promise.all([c.use('db'), c.use('user')]); const id = u ? await u.id().catch(() => null) : null;
    if (!d || !id) { S.art = 'lokal'; S.neu('art'); return; }
    db = d; basis = 'data/users/' + id; const weg = () => { S.art = 'lokal'; S.neu('art'); };
    db.collection(basis).onSnapshot(s => { ausBasis(s); if (!s.metadata.fromCache && S.art !== 'db') { S.art = 'db'; S.neu('art'); } }, weg);
    db.collection(basis + '/lists/pruefungen').onSnapshot(ausListe('pruef', 'pruefungen'), weg);
    db.collection(basis + '/lists/eigene').onSnapshot(ausListe('eigene', 'eigene'), weg);
    db.collection(basis + '/lists/themen').onSnapshot(ausListe('themen', 'themen'), weg);
    setTimeout(() => { if (S.art === 'laden') { S.art = 'langsam'; S.neu('art'); } }, 10000);
  } catch (e) { S.art = 'lokal'; S.neu('art'); }
};

/* ---------- Ändern ---------- */
S.setze = patch => { const t = S.jetzt(), e = S.d.einst; Object.assign(e, patch, { z: t }); e.zs = { ...(e.zs || {}) }; for (const k in patch) e.zs[k] = t; lokal(); schreibe(basis + '/einst', { ...patch, z: t, zs: e.zs }); };
S.stand = (f, id, wert) => { S.d.stand[f][id] = wert; lokal(); schreibe(basis + '/stand-' + f, { s: { [id]: wert } }); };
S.runde = r => { const id = S.id(); S.d.runden[id] = r; lokal(); schreibe(basis + '/runden', { r: { [id]: r } }); };
const LISTE = { pruef: 'pruefungen', eigene: 'eigene', themen: 'themen' };
const setzListe = (art, id, p) => { delete S.d.weg[`${art}/${id}`]; S.d[art][id] = { ...p, z: S.jetzt() }; lokal(); schreibe(`${basis}/lists/${LISTE[art]}/${id}`, S.d[art][id]); };
const wegListe = (art, id) => { delete S.d[art][id]; S.d.weg[`${art}/${id}`] = S.jetzt(); lokal(); schreibe(`${basis}/lists/${LISTE[art]}/${id}`, null); };
S.pruef = (id, p) => setzListe('pruef', id, p); S.pruefWeg = id => wegListe('pruef', id);
S.eigen = (id, p) => { const v = gut('eigene', p); if (v) setzListe('eigene', id, v); return !!v; }; S.eigenWeg = id => wegListe('eigene', id);
S.thema = (id, p) => setzListe('themen', id, p); S.themaWeg = id => wegListe('themen', id);

/* ---------- Für den Abgleich: alles als [Schlüssel, Version, Wert] ---------- */
S.ver = a => a[4] * 1e5 + Math.max(0, a[1]); // mehr Versuche gewinnen, bei Gleichstand der spätere Erfolg
S.eintraege = function () {
  const o = new Map(), d = S.d, e = d.einst;
  for (const k in e) if (k !== 'z' && k !== 'zs' && wann(e, k)) o.set('einst/' + k, [wann(e, k), e[k]]);
  for (const f in d.stand) for (const k in d.stand[f]) o.set(`stand/${f}/${k}`, [S.ver(d.stand[f][k]), d.stand[f][k]]);
  for (const k in d.runden) o.set('runden/' + k, [1, d.runden[k]]);
  for (const art in LISTE) for (const k in d[art]) if (d[art][k]) o.set(`${art}/${k}`, [d[art][k].z || 1, d[art][k]]);
  for (const k in d.weg) if (!o.has(k) || o.get(k)[0] < d.weg[k]) o.set(k, [d.weg[k], null]);
  return o;
};
/* Einträge von einem anderen Gerät übernehmen. Gibt zurück, ob sich etwas geändert hat. */
S.einspielen = function (liste) {
  const d = S.d; let neu = false; const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b), einst = {};
  for (const [k, ver, roh] of liste) {
    const t = String(k).split('/'), art = t[0], id = t.slice(1).join('/'), v = roh === null || art === 'stand' ? roh : gut(art, roh, id); if (v === undefined || !Number.isFinite(ver)) continue;
    if (art === 'einst') { if (v === null || id === 'z' || id === 'zs' || id === 'konnektor' || (id in d.einst && wann(d.einst, id) > ver)) continue; if (!gleich(d.einst[id], v)) { d.einst[id] = v; neu = true; } d.einst.zs = { ...(d.einst.zs || {}), [id]: ver }; d.einst.z = Math.max(d.einst.z || 0, ver); einst[id] = v; }
    else if (art === 'stand') { const l = d.stand[t[1]], a = l?.[t[2]]; if (!l || !gutStand(v) || (a && S.ver(a) > ver) || gleich(a, v)) continue; l[t[2]] = v; neu = true; schreibe(`${basis}/stand-${t[1]}`, { s: { [t[2]]: v } }); }
    else if (art === 'runden') { if (d.runden[id] || !v) continue; d.runden[id] = v; neu = true; schreibe(basis + '/runden', { r: { [id]: v } }); }
    else if (LISTE[art]) {
      const a = d[art][id], pfad = `${basis}/lists/${LISTE[art]}/${id}`;
      if (v === null) { if (a && (a.z || 1) > ver) continue; if (a) { delete d[art][id]; neu = true; schreibe(pfad, null); } d.weg[k] = Math.max(d.weg[k] || 0, ver); }
      else if (!(a && (a.z || 1) > ver) && !((d.weg[k] || 0) >= ver) && !gleich(a, v)) { d[art][id] = v; delete d.weg[k]; neu = true; schreibe(pfad, v); }
    }
  }
  if (Object.keys(einst).length) schreibe(basis + '/einst', { ...einst, z: d.einst.z, zs: d.einst.zs });
  if (neu) { lokal(); S.neu('daten'); } return neu;
};
/* Zweites Fenster im selben Browser: dessen Änderungen übernehmen statt sie zu überschreiben */
G.addEventListener?.('storage', e => { if (e.key !== KEY || !e.newValue) return; try { const x = JSON.parse(e.newValue), hier = S.d; uebernimm(x); const l = [...S.eintraege()].map(([k, [ver, v]]) => [k, ver, v]); S.d = hier; S.einspielen(l); } catch (f) { /* unlesbar */ } });
/* Minuten je Fach in den letzten 14 Tagen */
S.zuletzt = (tage = 14) => { const ab = E.lerntag() - tage, o = {}; for (const k in S.d.runden) { const r = S.d.runden[k]; if (r.t > ab) for (const f in r.m || {}) o[f] = (o[f] || 0) + r.m[f]; } return o; };

/* ---------- Sicherung ---------- */
S.raus = () => JSON.stringify({ endgegner: 1, am: new Date().toISOString(), ...S.d });
S.rein = text => {
  const x = JSON.parse(text); if (!x || !x.endgegner || !x.stand) throw new Error('Das ist keine Sicherung von Endgegner.');
  for (const f in S.d.stand) for (const k in x.stand[f] || {}) { const a = x.stand[f][k], b = S.d.stand[f][k]; if (gutStand(a) && (!b || S.ver(b) < S.ver(a))) S.stand(f, k, a); }
  for (const k in x.runden || {}) { const v = S.d.runden[k] ? null : gut('runden', x.runden[k]); if (v) { S.d.runden[k] = v; schreibe(basis + '/runden', { r: { [k]: v } }); } }
  for (const [art, setz] of [['pruef', S.pruef], ['eigene', S.eigen], ['themen', S.thema]]) for (const k in x[art] || {}) { const v = S.d[art][k] ? null : gut(art, x[art][k]); if (v) setz(k, v); }
  if ((x.einst?.z || 0) > (S.d.einst.z || 0)) { const r = {}; for (const k in x.einst) if (k !== 'z' && k !== 'zs') { const v = gut('einst', x.einst[k], k); if (v !== undefined) r[k] = v; } S.setze(r); }
  lokal();
};
G.addEventListener?.('pagehide', () => { clearTimeout(uhr); jetztLokal(); for (const p in warte) sende(p); });
})(typeof window !== 'undefined' ? window : globalThis);
