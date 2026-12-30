// Endgegner – Lernlogik: Aufgabenliste aller Fächer, Sterne, Lebenspunkte, Rundenplan, Fahrplan. Läuft auch in Node.
(function (G) {
'use strict';
const E = G.EG = G.EG || {};
const TAG = 864e5;
/* Tage als Zahl. Lerntag beginnt um 4 Uhr, damit eine späte Runde noch zum Abend zählt. */
E.tagVon = s => { const [j, m, t] = s.split('-').map(Number); return Math.floor(Date.UTC(j, m - 1, t) / TAG); };
E.tagHeute = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / TAG);
E.lerntag = (d = new Date()) => E.tagHeute(new Date(d.getTime() - 4 * 36e5));
E.datumAus = t => new Date(t * TAG);
E.schreibTag = (t, o) => E.datumAus(t).toLocaleDateString('de-DE', { timeZone: 'UTC', ...(o || { weekday: 'short', day: 'numeric', month: 'long' }) });

E.faecher = {
  wipo: { name: 'WiPo', boss: 'Baronin Veto', farbe: '#b8a6f7', tag: '2027-03-24', art: 'schriftlich' },
  deutsch: { name: 'Deutsch', boss: 'Graf Konjunktiv', farbe: '#ffa48f', tag: '2027-04-27', art: 'schriftlich' },
  mathe: { name: 'Mathe', boss: 'Don Integral', farbe: '#5ecfc0', tag: '2027-05-05', art: 'schriftlich' },
  geschichte: { name: 'Geschichte', boss: 'Professor Damals', farbe: '#e9b872', tag: '2027-06-14', bis: '2027-06-25', art: 'mündlich' }
};
const F = E.fach = Object.keys(E.faecher);
E.pruefTag = f => E.tagVon((E.termine || {})[f] || E.faecher[f].tag);
E.tageBis = (f, heute = E.tagHeute()) => E.pruefTag(f) - heute;

/* ---------- Aufgabenliste ---------- */
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const nr = th => +th.slice(1);
const MB = [
  ['a', 7, 'Änderungsrate und Ableitung'], ['a', 9, 'Gleichungen und Funktionswerte'], ['a', 14, 'Kurven untersuchen'], ['a', 18, 'Stammfunktion und Integral'], ['a', 22, 'Flächen und Bestände'],
  ['g', 7, 'Punkte und Vektoren'], ['g', 14, 'Geraden und Gleichungssysteme'], ['g', 21, 'Winkel und Längen'], ['g', 30, 'Ebenen'], ['g', 38, 'Figuren und Körper'],
  ['s', 4, 'Baum und Vierfeldertafel'], ['s', 9, 'Zufallsgröße und Erwartungswert'], ['s', 15, 'Binomialverteilung'], ['s', 20, 'Weitere Verteilungen']];
const matheBereich = th => MB.find(([g, bis]) => g === th[0] && nr(th) <= bis)[2];
const MG = { a: 'Analysis', g: 'Geometrie', s: 'Stochastik' };
/* Gruppen der Wissenskarten: [bis Karte Nr., Gruppenname] */
const KG = {
  wipo: [[11, 'Wirtschaft'], [20, 'Europäische Union'], [99, 'Frieden und Sicherheit']],
  deutsch: [[5, 'Methoden'], [8, 'Liebeslyrik'], [12, 'Der zerbrochne Krug'], [18, 'Faust'], [33, 'Sprache, Politik, Medien'], [99, 'Heimsuchung']],
  geschichte: [[8, 'Aufklärung und Revolution'], [14, 'Nation und Reich'], [27, 'Weimar und Nationalsozialismus'], [99, 'Methoden']]
};
/* Reihenfolge, in der neue Themen drankommen. Faust steht hinten, weil er 2027 nicht zu den Themenkorridoren gehört. */
const FOLGE = {
  wipo: ['Frieden und Sicherheit', 'Wirtschaft', 'Europäische Union'],
  deutsch: ['Methoden', 'Heimsuchung', 'Sprache, Politik, Medien', 'Liebeslyrik', 'Der zerbrochne Krug', 'Faust'],
  geschichte: ['Weimar und Nationalsozialismus', 'Aufklärung und Revolution', 'Nation und Reich', 'Methoden']
};
/* ---------- Wichtigkeit fürs Abi: 0 aus, 1 weniger, 2 normal, 3 wichtig. Dazu „gerade im Unterricht“. Beides stellt die Person pro Thema um. ---------- */
const STD = { 'deutsch|Methoden': 3, 'deutsch|Heimsuchung': 3, 'deutsch|Sprache, Politik, Medien': 3, 'deutsch|Liebeslyrik': 3, 'deutsch|Stilmittel': 3, 'deutsch|Faust': 1, 'wipo|Frieden und Sicherheit': 3,
  'mathe|Analysis|Kurven untersuchen': 3, 'mathe|Analysis|Flächen und Bestände': 3, 'mathe|Geometrie|Ebenen': 3, 'mathe|Stochastik|Binomialverteilung': 3 }, STD_S = { s9a: 1 };
E.wichtig = {}; E.dran = {}; E.klausur = {}; E.themen = {};
E.STUFEN = ['Aus', 'Weniger', 'Normal', 'Wichtig']; E.NEU = 'Aus dem Unterricht';
E.stufe = (f, g, b) => (b ? E.wichtig[`${f}|${g}|${b}`] : null) ?? E.wichtig[`${f}|${g}`] ?? (b ? STD[`${f}|${g}|${b}`] : null) ?? STD[`${f}|${g}`] ?? 2;
/* Was gerade im Unterricht dran ist: zuerst zählt, was die Person einstellt. Sonst gelten neue eigene Themen vier Wochen lang als aktuell.
   Ohne eigene neue Themen gilt bis zum Halbjahreswechsel der Stand aus dem Schulordner von Ende Dezember 2026. */
E.DRAN0 = { 'wipo|Frieden und Sicherheit': true, 'deutsch|Heimsuchung': true, 'mathe|Analysis|Kurven untersuchen': true, 'geschichte|Weimar und Nationalsozialismus|Machtübernahme und Gleichschaltung (1933/34)': true, 'geschichte|Weimar und Nationalsozialismus|Verfolgung und Alltag im NS-Staat (1933–1936)': true, 'geschichte|Weimar und Nationalsozialismus|Aufrüstung und Außenpolitik (1933–1936)': true };
const DRAN0_BIS = Date.UTC(2027, 1, 1), FRISCH = 28 * 864e5; let neuZ = {}, frischF = {};
E.themaName = t => String(t || 'Neues Thema').replace(/[<>&|]/g, ' ').trim() || 'Neues Thema';
E.istDran = (f, g, b) => {
  const k = `${f}|${g}`, kb = `${k}|${b}`, e = (b ? E.dran[kb] : null) ?? E.dran[k]; if (e !== null && e !== undefined) return !!e;
  if (g === E.NEU) return b ? Date.now() - (neuZ[kb] || 0) < FRISCH : !!frischF[f];
  return !frischF[f] && Date.now() < DRAN0_BIS && !!((b ? E.DRAN0[kb] : null) ?? E.DRAN0[k]);
};
const stufeF = s => { // Stufe einer Aufgabe: zählt das Thema (tg); ist die Übungsform (g) selbst abgewertet, gilt der kleinere Wert
  const x = E.wichtig[`${s.f}|${s.tg}|${s.b}`] ?? E.wichtig[`${s.f}|${s.tg}`] ?? STD_S[s.id] ?? E.stufe(s.f, s.tg, s.b); if (s.tg === s.g) return x;
  const form = E.stufe(s.f, s.g, s.b); return form < 2 ? Math.min(form, x) : x;
};
const dranF = s => E.istDran(s.f, s.tg, s.b) || (s.tg !== s.g && E.istDran(s.f, s.g, s.b));
const stS = s => s.wi, drS = s => s.dr; // vorberechnet in E.neuOrdnen
const WF = [0, .4, 1, 1.5]; E.stufeVon = stS; E.dranVon = drS;
/* Warum ein Thema so eingestuft ist */
E.warum = { 'deutsch|Heimsuchung': 'Festes Thema fürs Abi 2027: „Ein Ort und seine Geschichte“.', 'deutsch|Der zerbrochne Krug': 'Festes Thema fürs Abi 2027: „Recht und Gerechtigkeit“. Du kannst in der Prüfung aber auch eine andere Aufgabe wählen.', 'deutsch|Sprache, Politik, Medien': 'Festes Thema fürs Abi 2027: Sprache in politisch-gesellschaftlichen Zusammenhängen.', 'deutsch|Liebeslyrik': 'Gedichte sind ein festes Thema fürs Abi 2027.', 'deutsch|Faust': 'Gehört 2027 nicht zu den festen Themen. Kommt deshalb erst dran, wenn alles andere durch ist.', 'deutsch|Methoden': 'Brauchst du in jeder Aufgabe.', 'wipo|Frieden und Sicherheit': 'Schwerpunkt der 13. Klasse. Die Prüfung darf aber nicht nur aus der 13. kommen.', 'wipo|Wirtschaft': 'Aus der 12. Klasse. Etwas davon oder aus der EU kommt vermutlich dran, weil die Prüfung nicht nur aus der 13. sein darf.', 'wipo|Europäische Union': 'Aus der 12. Klasse. Etwas davon oder aus der Wirtschaft kommt vermutlich dran, weil die Prüfung nicht nur aus der 13. sein darf.', 'mathe|Stochastik': 'Die allgemeine Standardabweichung zählt weniger, der Rest ist normal.' };
E.wasKommt = {
  wipo: { kurz: 'Alles seit der 12. kann drankommen', text: 'Die Aufgaben stellt deine Lehrkraft selbst, die Schulaufsicht genehmigt sie. Sie dürfen nicht nur aus der 13. Klasse stammen, ein Schwerpunkt ist erlaubt. Und sie dürfen keine Klausur wiederholen, die ihr schon geschrieben habt.', frage: 'Welche Schwerpunkte hat die Prüfung, und welche Themen aus der 12. sollen wir auf jeden Fall können?' },
  deutsch: { kurz: 'Vier feste Themen', text: 'Die Aufgaben kommen vom Land. Für 2027 stehen vier Themen fest: Sprache in Politik und Gesellschaft, „Heimsuchung“, „Der zerbrochne Krug“ und Gedichte. „Faust“ gehört nicht dazu.', frage: 'Wie viele Aufgaben bekommen wir zur Auswahl, und worauf sollen wir uns konzentrieren?' },
  mathe: { kurz: 'Nur die drei Listen', text: 'Die Aufgaben kommen vom Land. Hier drin ist genau das, was auf den drei Listen aus dem Unterricht steht. Nicht dabei sind zum Beispiel Hypothesentests, Normalverteilung, Sigma-Regeln, Rotationskörper und Spiegelungen.', frage: 'Gelten die drei Listen auch für die echte Prüfung, oder kommt noch etwas dazu?' },
  geschichte: { kurz: 'Alles seit der 12. kann drankommen', text: 'Du bekommst zwei Aufgaben. Sie dürfen nicht nur aus einem Halbjahr stammen, sonst ist alles offen, auch das, was ihr in 13.2 noch macht.', frage: 'Welche Halbjahre und Themen sind Schwerpunkte für die mündliche Prüfung?' }
};
const THEMA = { wipo: { 'Frieden und Sicherheit': 'Frieden und Sicherheit', 'Internationale Organisationen': 'Frieden und Sicherheit', Wirtschaftspolitik: 'Wirtschaft', 'Europäische Union': 'Europäische Union' }, deutsch: { Heimsuchung: 'Heimsuchung', Gedicht: 'Liebeslyrik', Epochen: 'Liebeslyrik', Sachtext: 'Methoden', Erörterung: 'Methoden', Material: 'Methoden', Operatoren: 'Methoden', 'Der zerbrochne Krug': 'Der zerbrochne Krug', 'Politische Sprache': 'Sprache, Politik, Medien', Argumentation: 'Sprache, Politik, Medien' }, geschichte: { '12.1': 'Aufklärung und Revolution', '12.2': 'Nation und Reich', '13.1': 'Weimar und Nationalsozialismus' } };
const zeitThema = i => i < 3 ? '12.1' : i < 5 ? '12.2' : i < 8 ? '13.1' : '';
E.zeitBereiche = [['Antike bis Aufklärung', 0, 10], ['Französische Revolution', 10, 18], ['Napoleon', 18, 25], ['Restauration und 1848', 25, 32], ['Bismarck', 32, 39], ['Erster Weltkrieg und Weimar', 39, 53], ['Der Weg in die Diktatur', 53, 62], ['1936 bis 1939', 62, 68], ['Nach 1945', 68, 75], ['Quer durch alles', 0, 75]];
E.artName = { mathe: 'Rechnen', karte: 'Wissen', zu: 'Zuordnen', mini: 'Kurz schreiben', stil: 'Stilmittel', spr: 'Sprachrichtigkeit', zeit: 'Zeitleiste', verb: 'Zusammenhänge', kurz: 'Kurzvortrag' };
E.skills = null;
E.bauSkills = function () {
  const S = { wipo: [], deutsch: [], mathe: [], geschichte: [] };
  for (const g of E.gen || []) S.mathe.push({ id: g.id, art: 'mathe', t: g.titel, stufe: g.stufe, g: MG[g.thema[0]], b: matheBereich(g.thema), sek: [0, 75, 150, 240][g.stufe], gew: 2, gen: g });
  for (const f of ['wipo', 'deutsch', 'geschichte']) (E.karten?.[f] || []).forEach((t, i) => {
    const g = KG[f].find(([b]) => i + 1 <= b)[1];
    for (const [q, a] of t.k) S[f].push({ id: f[0] + 'k' + hash(q), art: 'karte', t: q, a, g, b: t.t, sek: 25, gew: 1 });
  });
  const W = E.wipo, D = E.deutsch, H = E.geschichte;
  for (const z of W?.zu || []) S.wipo.push({ id: z.id, art: 'zu', t: z.t, g: 'Zuordnen', b: 'Zuordnen', sek: 70, gew: 2, d: z });
  for (const m of W?.mini || []) S.wipo.push({ id: m.id, art: 'mini', t: m.t, g: 'Kurz schreiben', b: 'Kurz schreiben', sek: m.min * 60 + 45, gew: 3, d: m });
  if (D?.stil) {
    const je = {}; for (const s of D.stil) (je[s.m] = je[s.m] || []).push(s);
    for (const m in je) S.deutsch.push({ id: 'dst' + hash(m), art: 'stil', t: m, g: 'Stilmittel', b: 'Stilmittel', sek: 20, gew: 1, d: je[m] });
    D.spr.forEach(r => S.deutsch.push({ id: 'dr' + hash((r.s || r.t) + (r.o || r.a || [])), art: 'spr', t: (r.s || r.t).replace('(,)', ''), g: 'Sprachrichtigkeit', b: r.art === 'komma' ? 'Kommas' : /das|dass/i.test((r.o || [])[0] || '') && r.o.length < 4 && /___/.test(r.t) && r.o.some(o => /dass/i.test(o)) ? 'das oder dass' : r.art === 'frei' ? 'Konjunktiv' : 'Rechtschreibung und Ausdruck', sek: r.art === 'komma' ? 25 : 18, gew: .6, d: r }));
    for (const z of D.zu) S.deutsch.push({ id: z.id, art: 'zu', t: z.t, g: 'Zuordnen', b: 'Zuordnen', sek: 70, gew: 2, d: z });
    for (const m of D.mini) S.deutsch.push({ id: m.id, art: 'mini', t: m.t, g: 'Kurz schreiben', b: 'Kurz schreiben', sek: m.min * 60 + 45, gew: 3, d: m });
  }
  if (H) {
    E.zeitBereiche.forEach(([n, a, b], i) => S.geschichte.push({ id: 'gz' + i, art: 'zeit', t: n, g: 'Zeitleiste', b: 'Zeitleiste', sek: 60, gew: 2, d: [a, b] }));
    for (const v of H.verb) S.geschichte.push({ id: 'g' + v.id, art: 'verb', t: v.a + ' und ' + v.b, g: 'Zusammenhänge', b: 'Zusammenhänge', sek: 60, gew: 2, d: v });
    for (const k of H.kurz) S.geschichte.push({ id: 'g' + k.id, art: 'kurz', t: k.t, g: 'Kurzvorträge', b: 'Kurzvorträge', sek: 200, gew: 2.5, d: k });
  }
  /* Themen aus dem Unterricht, die Claude oder die Person später ergänzt hat */
  neuZ = {}; frischF = {};
  for (const id of Object.keys(E.themen).sort((a, b) => (E.themen[b]?.z || 0) - (E.themen[a]?.z || 0))) {
    const x = E.themen[id]; if (!x || !S[x.f] || !Array.isArray(x.k)) continue; const b = E.themaName(x.titel), k = `${x.f}|${E.NEU}|${b}`;
    neuZ[k] = Math.max(neuZ[k] || 0, x.z || 0); if (Date.now() - (x.z || 0) < FRISCH) frischF[x.f] = true;
    for (const p of x.k) if (Array.isArray(p) && p[0] && p[1]) S[x.f].push({ id: 't' + hash(id + p[0]), art: 'karte', t: E.kiZeile(p[0]), a: E.kiZeile(p[1]), g: E.NEU, b, sek: 25, gew: 1, thema: id });
  }
  const vorher = E.skill || {}; E.skills = S; E.skill = {};
  for (const f of F) S[f].forEach((s, i) => { s.f = f; E.skill[s.id] = s; const th = s.art === 'kurz' ? s.d.hj : s.art === 'zeit' ? zeitThema(+s.id.slice(2)) : s.d?.th; s.tg = (s.art === 'zu' || s.art === 'mini' || s.art === 'kurz' || s.art === 'zeit') && THEMA[f]?.[th] || s.g; });
  for (const id in vorher) if (!E.skill[id]) E.skill[id] = vorher[id]; // eine laufende Runde darf ein gelöschtes Thema noch zu Ende spielen
  E.neuOrdnen(); return S;
};
E.neuOrdnen = () => { for (const f of F) { for (const s of E.skills[f]) { s.wi = stufeF(s); s.dr = dranF(s); } neuFolge(f, E.skills[f]); } };
/* Reihenfolge für Neues: zuerst was gerade im Unterricht dran ist, dann abwechselnd aus den Gruppen (Wichtiges doppelt so oft), Unwichtiges ganz am Ende. Mathe: erst leichte Aufgaben aus allen drei Gebieten. */
function neuFolge(f, liste) {
  let n = 0; const setz = l => { for (const s of l) s.neu = n++; };
  liste.forEach(s => delete s.neu);
  if (f === 'mathe') {
    setz(liste.filter(s => s.g === E.NEU));
    for (const st of [1, 2, 3]) { const g = ['Analysis', 'Geometrie', 'Stochastik'].map(x => liste.filter(s => s.g === x && s.stufe === st && stS(s) > 1).sort((a, b) => (drS(b) - drS(a)) || (stS(b) - stS(a)))); while (g.some(x => x.length)) for (const x of g) setz(x.splice(0, x === g[0] ? 2 : 1)); }
    return setz(liste.filter(s => s.neu === undefined));
  }
  const bl = l => { const o = []; for (const s of l) { const b = o.find(x => x[0].b === s.b && x[0].g === s.g); b ? b.push(s) : o.push([s]); } return o; }, karten = liste.filter(s => s.art === 'karte');
  bl(karten.filter(s => drS(s) && s.g === E.NEU)).forEach(setz); bl(karten.filter(s => drS(s) && s.neu === undefined)).forEach(setz);
  const gr = FOLGE[f].map(g => bl(karten.filter(s => s.g === g && s.neu === undefined && stS(s) > 1)).map(b => b));
  while (gr.some(g => g.length)) for (const g of gr) for (const b of g.splice(0, g.length && stS(g[0][0]) > 2 ? 2 : 1)) setz(b);
  setz(karten.filter(s => s.neu === undefined));
  const rest = liste.filter(s => s.art !== 'karte'); setz(rest.filter(drS)); setz(rest.filter(s => s.neu === undefined && stS(s) > 1)); setz(rest.filter(s => s.neu === undefined));
}

/* ---------- Sterne: [Sterne, letzter Erfolg, wieder fällig, wackelt, Versuche, richtig] ---------- */
E.buche = function (alt, e, h, pt) {
  let [s, z, f, w, n, r] = alt || [0, 0, 0, 0, 0, 0]; n++;
  if (e === 2) {
    r++; const d = h - z;
    if (w && s) { w = 0; f = h + 1; }
    else if (s === 0) { s = 1; w = 0; f = h + 1; }
    else if (s === 1 && d >= 1) { s = 2; f = h + 3; }
    else if (s === 2 && d >= 3) { s = 3; f = h + 10; }
    else if (s >= 3 && d >= 10) { s = 4; f = h + 30; }
    else f = Math.max(f, h + 1);
    z = h;
  } else if (e === 1) f = h + 1;
  else { w = 1; f = h; }
  if (pt && h < pt - 2 && f > pt - 2) f = pt - 2;   // vor der Prüfung noch einmal
  return [s, z, f, w, n, r];
};
const WERT = [0, .4, .6, .8, 1];
const PWERT = p => p >= 13 ? 1 : p >= 10 ? .85 : p >= 7 ? .65 : p >= 5 ? .5 : p >= 1 ? .3 : .15;
const PGEW = 8, SIEG = .8;   // ab 80 % des Möglichen ist der Gegner besiegt
/* Probeprüfungen, die zählen: id -> Fach */
E.pruefSets = function (f) {
  if (f === 'mathe') return [['m-ganz', 'Ganzes Probeabi'], ['m-hmf', 'Ohne Hilfsmittel'], ['m-a', 'Analysis'], ['m-g', 'Geometrie'], ['m-s', 'Stochastik']].map(([id, titel]) => ({ id, titel }));
  return (E[f]?.pruef || []).map(p => ({ id: p.id, titel: p.titel }));
};
E.besteProbe = (pruef, id) => { let b = null; for (const k in pruef || {}) { const p = pruef[k]; if (p && p.set === id && !p.offen && (b === null || p.p > b)) b = p.p; } return b; };
E.hp = function (f, stand, pruef) {
  let ist = 0, max = 0; const st = stand[f] || {};
  for (const s of E.skills[f]) { const w = s.gew * WF[stS(s)]; max += w; const a = st[s.id]; if (a) ist += w * WERT[a[0]] * (a[3] ? .85 : 1); }
  for (const p of E.pruefSets(f)) { max += PGEW; const b = E.besteProbe(pruef, p.id); if (b !== null) ist += PGEW * PWERT(b); }
  return Math.max(0, Math.round((1 - ist / (max * SIEG)) * 1000) / 10);
};
E.launeVon = hp => hp > 80 ? 0 : hp > 52 ? 1 : hp > 25 ? 2 : hp > 0 ? 3 : 4;
E.fortschritt = (liste, st) => { let i = 0, m = 0; for (const s of liste) { m += s.gew; const a = (st || {})[s.id]; if (a) i += s.gew * WERT[a[0]] * (a[3] ? .85 : 1); } return m ? i / m : 0; };

/* ---------- Tempo: Wie lange braucht die Person wirklich? Faktor je Aufgabenart, lernt aus jeder Antwort dazu. ---------- */
const TEMPO0 = { mathe: 1.3, karte: 1.1 };
E.tempo = {};
E.sekVon = s => s.sek * (E.tempo[s.art] || TEMPO0[s.art] || 1);
E.lernTempo = (s, minuten) => { const x = Math.max(.4, Math.min(3, minuten * 60 / s.sek)), alt = E.tempo[s.art] || TEMPO0[s.art] || 1; E.tempo[s.art] = Math.round((alt * .88 + x * .12) * 100) / 100; };

/* ---------- Runde planen ---------- */
E.anteile = function (stand, pruef, heute) {
  const g = {}; let s = 0;
  for (const f of F) { const d = E.tageBis(f, heute), k = E.klausur[f] ? E.tagVon(E.klausur[f]) - heute : -1; g[f] = d <= 0 ? 0 : (1 / (d + 12) + (k >= 0 && k <= 24 ? .6 / (k + 10) : 0)) * (.65 + .7 * E.hp(f, stand, pruef) / 100); s += g[f]; }
  if (!s) for (const f of F) { g[f] = .25; s = 1; }
  for (const f of F) g[f] /= s;
  return g;
};
const REZ = { wipo: { karte: .5, zu: .15, mini: .35 }, deutsch: { karte: .27, stil: .18, spr: .2, zu: .1, mini: .25 }, geschichte: { karte: .4, zeit: .13, verb: .12, kurz: .35 }, mathe: { mathe: 1, karte: .12 } };
const FORM = { zu: 'Zuordnen', mini: 'Kurz schreiben', stil: 'Stilmittel', spr: 'Sprachrichtigkeit', zeit: 'Zeitleiste', verb: 'Zusammenhänge', kurz: 'Kurzvorträge' };
function fuelle(f, sek, st, h, rng, nehme) {
  const rez = { ...REZ[f] }; for (const a in rez) if (FORM[a]) rez[a] *= [0, .35, 1, 1.2][E.stufe(f, FORM[a])]; const raus = []; let rest = sek, faellig = 0; const ben = {}, drin = new Set();
  const nurKurz = sek < 420; if (nurKurz) { delete rez.mini; delete rez.kurz; }
  const lang = { mini: 0, kurz: 0 }; const summe = Object.values(rez).reduce((a, b) => a + b, 0);
  const wahl = (art, nur) => {
    const L = E.skills[f].filter(s => s.art === art && !drin.has(s.id) && stS(s) > 0 && (nur !== 'dran' || drS(s)) && (nur !== 'sonst' || (!drS(s) && stS(s) > 1)) && (!nehme || nehme(s))); let da = null, dw = -1e9, ne = null, dn = 1e9, sp = null, ds = 1e9;
    for (const s of L) { const a = st[s.id];
      if (!a) { if (s.neu < dn) { dn = s.neu; ne = s; } }
      else if (a[2] <= h) { const w = (a[3] ? 50 : 0) + (h - a[2]) / (1 + a[0] * 2) + rng.n() + [-99, -25, 0, 2][stS(s)]; if (w > dw) { dw = w; da = s; } }
      else if (a[2] - h + rng.n() < ds) { ds = a[2] - h + rng.n(); sp = s; } }
    if (da && ne && faellig > .65 * (raus.length + 1)) return ne;
    return da || ne || (raus.length < 3 ? sp : null);
  };
  for (let i = 0; i < 200; i++) {
    const arten = Object.keys(rez).filter(a => !(a in lang) || lang[a] < (sek > 1500 ? 2 : 1)).sort((a, b) => (rez[b] / summe * sek - (ben[b] || 0)) - (rez[a] / summe * sek - (ben[a] || 0)));
    /* Etwa die Hälfte der Runde gehört dem, was gerade im Unterricht dran ist */
    const passt = s => s && E.sekVon(s) <= rest * 1.12 + 8, zuWenig = raus.filter(drS).length < .5 * (raus.length + 1);
    let n = null; for (const nur of zuWenig ? ['dran', ''] : ['sonst', '']) { for (const a of arten) { const s = wahl(a, nur); if (passt(s)) { n = s; break; } } if (n) break; }
    if (!n) break;
    drin.add(n.id); raus.push(n); ben[n.art] = (ben[n.art] || 0) + E.sekVon(n); rest -= E.sekVon(n); if (n.art in lang) lang[n.art]++; if (st[n.id]) faellig++;
    if (rest < 14) break;
  }
  /* Reihenfolge: mit etwas Leichtem anfangen, Schreiben und Sprechen zum Schluss, sonst gemischt, Karten eines Themas zusammen */
  const l = raus.filter(s => s.art in lang), k = raus.filter(s => !(s.art in lang)); const bl = []; for (const s of k) { const b = s.art === 'karte' && bl.find(x => x[0].b === s.b && x[0].art === 'karte' && x.length < 4); b ? b.push(s) : bl.push([s]); }
  const gem = f === 'mathe' ? k.slice().sort((a, b) => (a.stufe - b.stufe) || (rng.n() - .5)) : rng.mix(bl).flat();
  return gem.concat(l);
}
/* min: Minuten; nur: ein Fach; zuletzt: {fach: Minuten der letzten 14 Tage} */
E.planeRunde = function ({ min, nur, stand, pruef, zuletzt = {}, heute = E.tagHeute(), lerntag = E.lerntag(), seed = 1 }) {
  const rng = E.rng(seed); let teile;
  if (nur) teile = [[nur, 1]];
  else {
    const g = E.anteile(stand, pruef, heute), T = F.reduce((a, f) => a + (zuletzt[f] || 0), 0);
    const r = F.filter(f => g[f] > 0).sort((a, b) => (g[b] * (T + min) - (zuletzt[b] || 0)) - (g[a] * (T + min) - (zuletzt[a] || 0)));
    const sp = min <= 12 ? [1] : min <= 30 ? [.6, .4] : [.45, .3, .25];
    teile = r.slice(0, sp.length).map((f, i) => [f, sp[i]]); const s = teile.reduce((a, t) => a + t[1], 0); teile.forEach(t => t[1] /= s);
  }
  const kampf = teile.map(([f, a]) => ({ f, l: fuelle(f, min * 60 * a, stand[f] || {}, lerntag, rng) })).filter(k => k.l.length);
  return kampf;
};

/* ---------- Fahrplan: Vorschläge für Generalproben, samstags. Vergangene Vorschläge rutschen einfach weiter. ---------- */
E.fahrplan = function (pruef, heute = E.tagHeute()) {
  const vor = { wipo: [60, 32, 11], deutsch: [59, 31, 10], mathe: [60, 32, 11], geschichte: [30, 16, 5] }, raus = [], belegt = new Set();
  for (const f of F) { const pt = E.pruefTag(f); if (pt <= heute) continue;
    const fertig = Object.values(pruef || {}).filter(p => p && p.f === f && !p.offen && (f !== 'mathe' || p.set === 'm-ganz')).length;
    vor[f].slice(Math.min(fertig, 3)).forEach(v => { let t = pt - v; while (new Date(t * TAG).getUTCDay() !== 6) t--; while (t < heute || belegt.has(t)) t += 7; if (t < pt - 2) { belegt.add(t); raus.push({ f, tag: t }); } }); }
  return raus.sort((a, b) => a.tag - b.tag);
};

/* ---------- Abiturpunkte (OAPVO SH, ab 2027 zählen die zwei Fächer auf erhöhtem Niveau in Block I doppelt) ---------- */
E.abi = {
  blockI: P => Math.min(600, Math.round(P * 40 / 44)),
  note: E1 => E1 < 300 ? null : Math.max(1, Math.floor((17 / 3 - E1 / 180) * 10 + 1e-9) / 10),
  bestanden(b1, vier) { const b2 = vier.reduce((a, b) => a + b, 0) * 5; return { b2, ges: b1 + b2, ok: b1 >= 200 && b2 >= 100 && vier.filter(p => p >= 5).length >= 2 }; },
  punkteFuer: note => { for (let e = 300; e <= 900; e++) if (E.abi.note(e) <= note + 1e-9) return e; return 900; }
};
})(typeof window !== 'undefined' ? window : globalThis);
