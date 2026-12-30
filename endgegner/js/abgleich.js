// Endgegner – gleicher Stand auf allen Geräten.
// Die Offline-App und die Datei am PC reden direkt mit dem Dienst (dienst/worker.js), zugelassen durch einen Code, der einmal pro Gerät eingegeben wird.
// Die Seite in Claude darf keine fremden Adressen aufrufen und nimmt deshalb den Konnektor „Endgegner“ (derselbe Dienst, /mcp/<Code>).
// Ohne Netz passiert nichts. Sobald wieder Netz da ist, wandern alle Änderungen in beide Richtungen.
(function (G) {
'use strict';
const E = G.EG, S = E.sp, KEY = 'endgegner-abgleich', NAME = 'Endgegner', DIENST = E.dienst = 'https://endgegner.erst-du.workers.dev';
const A = E.ab = { lage: 'aus', wenn: [], claude: false, bald: () => {} };
let m = { code: '', ep: '', rev: 0, bekannt: {}, zuletzt: 0, versatz: 0 }, lauf = null, nochmal = false, uhr = 0, takt = 0, fehler = 0, mcp = null;
const laden = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && typeof x === 'object') m = { ...m, ...x, bekannt: x.bekannt && typeof x.bekannt === 'object' ? x.bekannt : {} }; } catch (e) { /* kein Speicher */ } S.versatz = Number.isFinite(m.versatz) ? m.versatz : 0; };
const merken = () => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* nur diese Sitzung */ } };
const lage = l => { if (A.lage === l) return; A.lage = l; A.wenn.forEach(f => f()); };
const nurCode = A.nurCode = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
A.schoen = () => (m.code.match(/.{1,4}/g) || []).join('-');
A.verbunden = () => A.claude ? !!(mcp && S.d.einst.konnektor) : !!m.code && A.lage !== 'code'; // ein abgelehnter Code zählt nicht, dann erscheint das Eingabefeld wieder
A.zuletzt = () => m.zuletzt;
/* Was weiß der Dienst noch nicht? */
const offen = () => { const l = []; for (const [k, [ver, v]] of S.eintraege()) if (ver > (m.bekannt[k] || 0) && k !== 'einst/konnektor') l.push([k, Math.floor(ver), v]); return l; };
A.offen = () => offen().length;

async function ruf(koerper, warte = 20000) {
  if (A.claude) {
    const r = await mcp.callTool(NAME, 'abgleich', koerper, { cache: false }); let x = r.payload; if (typeof x === 'string') x = JSON.parse(x); if (!x || !Array.isArray(x.neu)) throw { code: 'antwort' }; return x;
  }
  const c = new AbortController(), t = setTimeout(() => c.abort(), warte);
  try {
    const r = await fetch(DIENST + '/abgleich', { method: 'POST', headers: { Authorization: 'Bearer ' + m.code, 'Content-Type': 'application/json' }, body: JSON.stringify(koerper), cache: 'no-store', signal: c.signal });
    if (r.status === 401) throw { code: 'code' }; if (!r.ok) throw { code: 'dienst' }; const x = await r.json(); if (!x || !Array.isArray(x.neu)) throw { code: 'antwort' }; return x;
  } finally { clearTimeout(t); }
}
/* Ein ganzer Abgleich: schicken und holen, in Stücken, bis auf beiden Seiten nichts mehr fehlt */
A.jetzt = function () {
  if (!A.verbunden()) return Promise.resolve(false); if (lauf) { nochmal = true; return lauf; } if (!A.claude && navigator.onLine === false) { lage('offline'); return Promise.resolve(false); }
  lauf = (async () => { let gut; do { nochmal = false; gut = await einmal(); } while (gut && nochmal); return gut; })().finally(() => { lauf = null; }); return lauf;
};
async function einmal() {
  clearTimeout(uhr); if (A.lage !== 'ok') lage('laeuft'); let gut = false;
  try {
    for (let runde = 0; runde < 80; runde++) {
      const l = offen(), stueck = []; let gross = 0; for (const x of l) { const g = JSON.stringify(x).length; if (stueck.length && (stueck.length >= 300 || gross + g > 160000)) break; stueck.push(x); gross += g; }
      const ab = Date.now(), x = await ruf({ ep: m.ep, seit: m.rev, neu: stueck }), mitte = (ab + Date.now()) / 2;
      if (x.ep !== m.ep) { m.ep = x.ep; m.bekannt = {}; } // erster Kontakt, oder der Dienst hat neu angefangen: alles noch einmal anbieten
      for (const y of stueck) m.bekannt[y[0]] = y[1];
      if (Number.isFinite(x.zeit)) { const v = Math.round(x.zeit - mitte); S.versatz = m.versatz = Math.abs(v) > 20000 ? v : 0; } // nur wenn die Uhr des Geräts wirklich falsch geht
      for (const y of x.neu) m.bekannt[y[0]] = y[1]; m.rev = x.rev; S.einspielen(x.neu); merken();
      if (!x.mehr && !offen().length) break;
    }
    m.zuletzt = Date.now(); merken(); fehler = 0; gut = true; lage('ok');
  } catch (e) {
    const c = e?.code; fehler++;
    if (c === 'code') { lage('code'); E.zeig?.(true); } else if (['server_not_connected', 'server_not_found', 'needs_reauth', 'selection_required', 'not_in_manifest', 'blocked_by_policy', 'approval_required', 'consent_required', 'not_granted', 'user_changed', 'capability_disabled', 'capability_removed'].includes(c)) lage('konnektor'); else lage(!A.claude && (navigator.onLine === false || e?.name === 'TypeError' || e?.name === 'AbortError') ? 'offline' : 'fehler');
    if (!A.claude && c !== 'code') { clearTimeout(uhr); uhr = setTimeout(A.jetzt, Math.min(6e5, 8000 * 2 ** Math.min(fehler, 6))); }
  }
  return gut;
}
A.bald = (ms = 2500) => { if (!A.verbunden() || A.lage === 'code' || A.lage === 'konnektor') return; clearTimeout(uhr); uhr = setTimeout(() => { if (offen().length || !['ok', 'laeuft'].includes(A.lage)) A.jetzt(); }, ms); };
/* Beim Weggehen schnell noch abschicken. Die Antwort braucht es nicht, beim nächsten Mal wird ohnehin verglichen. */
const letzter = () => { if (A.claude || !m.code || navigator.onLine === false) return; const l = offen().slice(0, 300); if (!l.length) return; const b = JSON.stringify({ ep: m.ep, seit: m.rev, neu: l }); if (b.length < 60000) fetch(DIENST + '/abgleich', { method: 'POST', keepalive: true, headers: { Authorization: 'Bearer ' + m.code, 'Content-Type': 'application/json' }, body: b }).catch(() => {}); };

/* Code eingeben, Gerät verbinden oder trennen */
A.verbinde = async code => {
  if (A.claude) { if (!mcp) return false; S.d.einst.konnektor || S.setze({ konnektor: true }); A.lage = 'aus'; m.ep = ''; m.rev = 0; m.bekannt = {}; const g = await A.jetzt(); if (!g) S.setze({ konnektor: false }); return g; }
  const c = nurCode(code); if (c.length < 12) return false; const alt = m; if (c !== m.code) m = { code: c, ep: '', rev: 0, bekannt: {}, zuletzt: 0, versatz: 0 }; merken(); A.lage = 'aus'; const g = await A.jetzt();
  if (!g && A.lage === 'code' && alt !== m) { m = alt; merken(); } return g; // vertippt: nicht merken
};
A.trenne = () => { m = { code: '', ep: '', rev: 0, bekannt: {}, zuletzt: 0, versatz: 0, weg: m.code }; merken(); clearTimeout(uhr); lage('aus'); };
A.link = () => location.origin.startsWith('http') && !A.claude ? location.origin + location.pathname + '#k=' + m.code : 'https://finnb941.github.io/until-i-win/endgegner/#k=' + m.code;
A.text = () => {
  const z = m.zuletzt ? (Date.now() - m.zuletzt) / 6e4 : -1, vor = z < 0 ? '' : z < 2 ? 'gerade eben' : z < 90 ? `vor ${Math.round(z)} Minuten` : z < 36 * 60 ? `vor ${Math.round(z / 60)} Stunden` : `vor ${Math.round(z / 1440)} Tagen`, n = A.offen();
  return { ok: `Auf dem gleichen Stand wie deine anderen Geräte, abgeglichen ${vor}.`, laeuft: 'Gleicht gerade ab …', offline: `Kein Netz. ${n ? 'Dein Fortschritt ist hier gespeichert und wandert weiter, sobald du online bist.' : 'Es fehlt nichts.'}${vor ? ` Zuletzt abgeglichen ${vor}.` : ''}`, code: 'Der Code stimmt nicht. Gib ihn noch einmal ein.', konnektor: 'Der Konnektor „Endgegner“ antwortet nicht. Schau in Claude unter Konnektoren nach.', fehler: `Der Abgleich klappt gerade nicht. Es wird von selbst weiter versucht.${vor ? ` Zuletzt ${vor}.` : ''}` }[A.lage] || '';
};
/* Der Code steckt im Link. In Safari bleibt er in der Adresse, damit das Symbol auf dem Home-Bildschirm ihn mitnimmt (dort hat die App einen eigenen Speicher). */
const lies = () => {
  const k = /^#k=([A-Za-z0-9-]{12,60})$/.exec(location.hash), c = k && nurCode(k[1]); if (!c) return false;
  if (navigator.standalone || G.matchMedia?.('(display-mode: standalone)').matches) history.replaceState(null, '', location.pathname);
  if (c === m.code || c === m.weg) return false; m = { code: c, ep: '', rev: 0, bekannt: {}, zuletzt: 0, versatz: 0 }; merken(); A.lage = 'aus'; return true;
};
/* Vor dem ersten Zeichnen, sonst sieht ein verbundenes Gerät kurz wie ein neues aus */
E.abVor = () => { laden(); A.claude = !!G.claude?.use; if (!A.claude) lies(); };
E.abStart = async function () {
  if (A.claude) { mcp = await G.claude.use('mcp').catch(() => null); A.kann = !!mcp; if (!mcp) return; A.wenn.forEach(f => f()); }
  else G.addEventListener('hashchange', () => { if (lies()) { E.zeig(true); A.jetzt(); } });
  const los = A.wach = () => { if (A.verbunden() && !['code', 'konnektor'].includes(A.lage)) A.jetzt(); }; los();
  G.addEventListener('online', los); G.addEventListener('offline', () => A.verbunden() && !A.claude && lage('offline'));
  document.addEventListener('visibilitychange', () => document.hidden ? letzter() : los()); G.addEventListener('pagehide', letzter);
  clearInterval(takt); takt = setInterval(() => { if (!document.hidden && A.lage !== 'fehler') los(); }, A.claude ? 120000 : 45000);
};
})(window);
