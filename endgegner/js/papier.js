// Endgegner – Schmierblatt: mit dem Pencil (oder Finger, Maus) rechnen, direkt bei der Aufgabe.
// Striche liegen als Zahlenlisten [x, y, Druck, x, y, Druck, …] vor, damit Zurück, Radieren, Drehen und Hell/Dunkel ohne Qualitätsverlust gehen.
// Sobald einmal ein Stift benutzt wurde, zeichnet nur noch der Stift. Finger und Handballen schieben dann die Seite.
(function (G) {
'use strict';
const E = G.EG, D = document, $ = E.$, ic = E.ic, KEY = 'endgegner-papier';
const lies = (k, x) => { try { return JSON.parse(localStorage.getItem(k)) ?? x; } catch (e) { return x; } }, schreib = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* voll oder gesperrt: nur diese Sitzung */ } };
let stift = !!lies(KEY + '-stift', false); const iosTouch = typeof Touch !== 'undefined' && 'touchType' in Touch.prototype;
const RAND = 70, MEHR = 220, HOCH = 2600;
/* Soll das Blatt von selbst offen sein? Auf dem iPad ja, auf Handy und PC erst auf Wunsch. Die eigene Wahl zählt. */
E.papierAn = () => lies(KEY + '-an', G.matchMedia('(any-pointer:coarse)').matches && Math.min(innerWidth, innerHeight) >= 700);
E.papierSetz = an => schreib(KEY + '-an', an);
E.papierWeg = platz => { for (const k of Object.keys(lies(KEY, {}))) if (!platz || k.startsWith(platz)) { const a = lies(KEY, {}); delete a[k]; schreib(KEY, Object.keys(a).length ? a : null); } };

E.papierNur = (art, platz) => { for (const k of Object.keys(lies(KEY, {}))) if (k.startsWith(art) && k !== platz) E.papierWeg(k); };
/* platz: unter welchem Namen die Striche liegen. hoehe: Starthöhe. pruef: () => Text zur Aufgabe, dann kann Claude mitlesen. */
E.papier = function (el, { platz, hoehe = 320, pruef = null } = {}) {
  let striche = lies(KEY, {})[platz] || [], verlauf = [], jetzt = null, zeiger = null, gummi = false, wisch = false, b = 0, h = hoehe, uhr = 0, weg = false;
  if (!Array.isArray(striche)) striche = []; striche = striche.filter(s => Array.isArray(s) && s.length >= 3);
  el.insertAdjacentHTML('beforeend', `<div class="papier"><div class="papk" role="toolbar" aria-label="Schmierblatt"><button data-gu aria-pressed="false" aria-label="Radierer">${ic('gummi')}</button><button data-zr aria-label="Zurück" disabled>${ic('undo')}</button><button data-le aria-label="Blatt leeren" disabled>${ic('eimer')}</button><span></span><button class="sec" data-cl hidden>${ic('funke')}Fehler suchen</button></div><canvas aria-label="Schmierblatt zum Rechnen" role="img"></canvas></div><div data-pk hidden></div>`);
  const w = $('.papier', el), c = $('canvas', w), x = c.getContext('2d', { desynchronized: true }), kb = $('[data-pk]', el), bGu = $('[data-gu]', w), bZr = $('[data-zr]', w), bLe = $('[data-le]', w), bCl = $('[data-cl]', w);
  const modus = () => { c.style.touchAction = stift && iosTouch ? 'pan-y pinch-zoom' : 'none'; };
  const tinte = () => getComputedStyle(w).color, dicke = p => 1.5 + (p || .5) * 1.7;
  const linie = (z, s, i) => { // Stück von Punkt i-1 nach i
    z.beginPath(); z.lineWidth = dicke(s[i * 3 + 2]); const a = i * 3; if (i < 1) { z.moveTo(s[0], s[1]); z.lineTo(s[0] + .1, s[1]); } else if (i < 2) { z.moveTo(s[a - 3], s[a - 2]); z.lineTo((s[a - 3] + s[a]) / 2, (s[a - 2] + s[a + 1]) / 2); }
    else { z.moveTo((s[a - 6] + s[a - 3]) / 2, (s[a - 5] + s[a - 2]) / 2); z.quadraticCurveTo(s[a - 3], s[a - 2], (s[a - 3] + s[a]) / 2, (s[a - 2] + s[a + 1]) / 2); } z.stroke();
  };
  const ganz = (z, s) => { const n = s.length / 3; for (let i = 0; i < n; i++) linie(z, s, i); if (n > 1) { const a = s.length; z.beginPath(); z.moveTo((s[a - 6] + s[a - 3]) / 2, (s[a - 5] + s[a - 2]) / 2); z.lineTo(s[a - 3], s[a - 2]); z.stroke(); } };
  const art = z => { z.lineCap = z.lineJoin = 'round'; };
  function neu() { // Größe anpassen und alles neu zeichnen
    if (weg) return; b = c.clientWidth; if (!b) return; const tief = striche.reduce((m, s) => { for (let i = 1; i < s.length; i += 3) if (s[i] > m) m = s[i]; return m; }, 0); h = Math.min(HOCH, Math.max(h, hoehe, tief + RAND)); c.style.height = h + 'px';
    const f = Math.min(G.devicePixelRatio || 1, Math.sqrt(12e6 / (b * h)), 3); c.width = Math.round(b * f); c.height = Math.round(h * f); x.setTransform(f, 0, 0, f, 0, 0); art(x); x.strokeStyle = tinte(); striche.forEach(s => ganz(x, s));
  }
  const knoepfe = () => { bZr.disabled = !verlauf.length; bLe.disabled = !striche.length; bCl.hidden = !(pruef && striche.length && (E.ki.bilder || teilbar())); };
  const merk = () => { clearTimeout(uhr); uhr = setTimeout(sichern, 700); }; const sichern = () => { if (weg || !platz) return; const a = lies(KEY, {}); if (striche.length) a[platz] = striche; else delete a[platz]; schreib(KEY, Object.keys(a).length ? a : null); };
  const wo = e => { const r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 10) / 10, Math.round((e.clientY - r.top) * 10) / 10]; };
  function radiere(e) { const [px, py] = wo(e), raus = []; striche = striche.filter((s, i) => { for (let k = 0; k < s.length; k += 3) { const dx = s[k] - px, dy = s[k + 1] - py; if (dx * dx + dy * dy < 200) { raus.push([i, s]); return false; } } return true; }); if (raus.length) { jetzt.push(...raus.map(r => r[1])); neu(); } }
  const zeichnet = e => e.pointerType !== 'touch' || !stift;
  c.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button) return; if (e.pointerType === 'pen' && !stift) { stift = true; schreib(KEY + '-stift', true); modus(); } if (zeiger !== null) { if (e.pointerType === 'pen' && jetzt && !wisch) { jetzt = null; neu(); } else return; } if (!zeichnet(e)) return;
    e.preventDefault(); zeiger = e.pointerId; try { c.setPointerCapture(zeiger); } catch (f) { /* schon weg */ } if (D.activeElement?.matches?.('input,textarea')) D.activeElement.blur(); // Tastatur zu, wenn man zum Stift greift
    wisch = gummi || e.buttons === 32; if (wisch) { jetzt = []; radiere(e); } else { jetzt = [...wo(e), Math.round((e.pressure || .5) * 100) / 100]; linie(x, jetzt, 0); }
  });
  c.addEventListener('pointermove', e => {
    if (e.pointerId !== zeiger || !jetzt) return; if (wisch) return radiere(e);
    const l = e.getCoalescedEvents?.() || []; for (const y of l.length ? l : [e]) { const [px, py] = wo(y), n = jetzt.length; if (Math.abs(px - jetzt[n - 3]) + Math.abs(py - jetzt[n - 2]) < 1.2) continue; jetzt.push(px, py, Math.round((y.pressure || .5) * 100) / 100); linie(x, jetzt, jetzt.length / 3 - 1); }
  });
  const ende = e => {
    if (e.pointerId !== zeiger) return; zeiger = null; const s = jetzt; jetzt = null; if (!s) return;
    if (wisch) { if (s.length) { verlauf.push({ minus: s }); merk(); } knoepfe(); return; }
    if (e.type === 'pointercancel' && s.length < 12) return neu(); // war wohl ein Wischen
    striche.push(s); verlauf.push({ plus: s }); if (verlauf.length > 200) verlauf.shift(); let tief = 0; for (let i = 1; i < s.length; i += 3) tief = Math.max(tief, s[i]); if (tief > h - RAND && h < HOCH) { h += MEHR; neu(); } else ganz(x, s); merk(); knoepfe();
  };
  c.addEventListener('pointerup', ende); c.addEventListener('pointercancel', ende); c.addEventListener('contextmenu', e => e.preventDefault());
  /* Safari: Der Stift soll zeichnen, nicht scrollen. Der Finger darf scrollen. */
  c.addEventListener('touchstart', e => { if ([...e.changedTouches].some(t => t.touchType === 'stylus')) e.preventDefault(); }, { passive: false });
  c.addEventListener('touchmove', e => { if ([...e.changedTouches].some(t => t.touchType === 'stylus')) e.preventDefault(); }, { passive: false });
  bGu.onclick = () => { gummi = !gummi; bGu.setAttribute('aria-pressed', gummi); };
  bZr.onclick = () => { const v = verlauf.pop(); if (!v) return; if (v.plus) striche = striche.filter(s => s !== v.plus); else striche = striche.concat(v.minus); neu(); merk(); knoepfe(); };
  bLe.onclick = () => { if (!striche.length) return; verlauf.push({ minus: striche }); striche = []; h = hoehe; gummi = false; bGu.setAttribute('aria-pressed', false); neu(); merk(); knoepfe(); };
  /* Bild für Claude: schwarz auf weiß, nur der beschriebene Teil */
  const bild = () => { let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (const s of striche) for (let i = 0; i < s.length; i += 3) { x0 = Math.min(x0, s[i]); x1 = Math.max(x1, s[i]); y0 = Math.min(y0, s[i + 1]); y1 = Math.max(y1, s[i + 1]); } x0 -= 24; y0 -= 24; x1 += 24; y1 += 24; const f = Math.min(2, 1800 / Math.max(x1 - x0, y1 - y0)), k = D.createElement('canvas'); k.width = Math.round((x1 - x0) * f); k.height = Math.round((y1 - y0) * f); const z = k.getContext('2d'); z.fillStyle = '#fff'; z.fillRect(0, 0, k.width, k.height); z.setTransform(f, 0, 0, f, -x0 * f, -y0 * f); art(z); z.strokeStyle = '#111'; striche.forEach(s => ganz(z, s)); return new Promise(r => k.toBlob(y => r(y && new File([y], 'rechnung.jpg', { type: 'image/jpeg' })), 'image/jpeg', .9)); };
  bCl.onclick = async () => {
    if (!striche.length) return; bCl.disabled = true; const f = await bild();
    if (E.ki.bilder) await E.ki.rechnung(kb, pruef(), f); else try { await navigator.share({ files: [f], text: `Such den Fehler in meiner Rechnung. Sag mir nur, wo er liegt und wie ich weiterkomme.\n\n${pruef()}` }); } catch (e) { /* abgebrochen */ }
    bCl.disabled = false;
  };
  const ro = new ResizeObserver(() => { if (c.clientWidth && c.clientWidth !== b) neu(); }); ro.observe(c);
  const hell = G.matchMedia('(prefers-color-scheme:dark)'); hell.addEventListener?.('change', neu); modus(); neu(); knoepfe();
  return { weg: () => { clearTimeout(uhr); sichern(); weg = true; ro.disconnect(); hell.removeEventListener?.('change', neu); }, leer: () => !striche.length, bild, striche: () => striche, vergiss: () => { weg = true; clearTimeout(uhr); E.papierWeg(platz); }, el: w };
};
/* Offline-App auf dem iPad: Bild über „Teilen“ an die Claude-App geben */
const teilbar = () => { try { return !E.ab?.claude && navigator.onLine !== false && !!navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] }); } catch (e) { return false; } };
})(window);
