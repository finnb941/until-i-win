// Endgegner – Oberfläche: Heute, Gegner, Generalprobe, Punkte, Einstellungen.
(function (G) {
'use strict';
const E = G.EG, S = E.sp, D = document;
const $ = E.$ = (s, w = D) => w.querySelector(s), $$ = E.$$ = (s, w = D) => [...w.querySelectorAll(s)];
const esc = E.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = E.ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
/* $...$ wird zur Formel */
E.tex = s => String(s ?? '').replace(/\$([^$]+)\$/g, (_, t) => { try { const h = katex.renderToString(t, { throwOnError: false, strict: false, trust: false, output: 'html' }); return t.replace(/\\[a-z]+|[{}]/gi, '').length < 24 ? `<span class="fest">${h}</span>` : h; } catch (e) { return esc(t); } });
/* Text von Claude: erst entschärfen, dann nur Absätze, fett und Formeln zulassen */
E.kiText = t => String(t || '').split(/\n{2,}/).map(a => `<p>${E.kiZeile(a)}</p>`).join('');
const komma = (x, n = 1) => Number(x).toFixed(n).replace('.', ',');
E.komma = komma;
const ui = E.ui = { tab: 'heute', fach: null, seg: 'wipo', auf: {} };
E.min = () => S.d.einst.min || 25;
E.laune = f => E.launeVon(E.hpVon(f));
E.hpVon = f => E.hp(f, S.d.stand, S.d.pruef);
const spruch = (f, la) => { const l = E.spruch[f][la]; return l[(E.lerntag() + f.length) % l.length]; };
const schon = {}; E.zufallsSpruch = (f, la) => { const l = E.spruch[f][la], w = l.filter(x => !(schon[f] || []).includes(x)), x = (w.length ? w : l)[Math.floor(Math.random() * (w.length || l.length))]; schon[f] = [...(schon[f] || []), x].slice(-5); return x; };
E.sag = (t, ms = 2600) => { const h = $('#hinweis'); h.textContent = t; h.classList.add('an'); clearTimeout(E.sag.u); E.sag.u = setTimeout(() => h.classList.remove('an'), ms); };
const tageText = d => d > 1 ? `noch ${d} Tage` : d === 1 ? 'morgen' : d === 0 ? 'heute' : 'vorbei';

/* ---------- Blatt (Dialog) ---------- */
E.blatt = (titel, html, danach) => { const b = $('#blatt'); b.innerHTML = `<div class="dlg"><div class="dlgk"><h2>${titel}</h2><button class="rund" data-zu aria-label="Schließen">${ic('zu')}</button></div>${html}</div>`; if (!b.open) b.showModal(); b.scrollTop = 0; $('[data-zu]', b).onclick = () => b.close(); danach?.(b); return b; };
/* Einmal melden, wenn das Blatt wirklich zu ist. Ein verspätetes Ereignis vom vorigen Blatt zählt nicht. */
E.beimZu = f => { const b = $('#blatt'), h = () => { if (b.open) return; b.removeEventListener('close', h); f(); }; b.addEventListener('close', h); };
E.blattZu = () => $('#blatt').open && $('#blatt').close();
$('#blatt').addEventListener('click', e => { if (e.target.id === 'blatt') e.target.close(); });
E.frage = (titel, text, ja, nein = 'Abbrechen') => new Promise(r => { let ok = false; const b = E.blatt(titel, `<p>${text}</p><div class="akt"><button class="sec wachs" data-n>${nein}</button><button class="pri wachs" data-j>${ja}</button></div>`); $('[data-j]', b).onclick = () => { ok = true; b.close(); }; $('[data-n]', b).onclick = () => b.close(); E.beimZu(() => r(ok)); });

/* ---------- Kopf ---------- */
const himmel = () => { const h = new Date().getHours(); D.documentElement.dataset.sky = h >= 5 && h < 9 ? 'morgen' : h >= 9 && h < 17 ? 'tag' : h >= 17 && h < 21 ? 'abend' : 'nacht'; };
function landschaft(weit) {
  const nacht = D.documentElement.dataset.sky === 'nacht', abend = D.documentElement.dataset.sky === 'abend';
  const sonne = nacht ? '<circle cx="872" cy="-8" r="20" fill="#f6efcf"/><circle cx="881" cy="-13" r="17.500" fill="var(--sky)"/>' + [[90, 20], [210, 52], [330, 14], [470, 44], [620, 12], [700, 60], [905, 70], [960, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.200" fill="#fff" opacity=".8"/>`).join('') : `<circle cx="872" cy="${abend ? 40 : -4}" r="25" fill="#ffd84d"/>`;
  return `<svg class="land" viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120C120 60 240 74 360 112S610 40 760 84S930 70 1000 58V250H0Z" fill="var(--h3)"/><path d="M0 156C160 98 280 140 430 148S720 92 1000 132V250H0Z" fill="var(--h1)"/>${weit ? '<path d="M610 118C560 126 470 128 440 142C390 166 640 160 700 182C760 206 560 214 470 250H820C880 214 900 190 800 168C720 152 560 152 580 138C592 130 630 126 640 118Z" fill="var(--weg)"/>' : ''}<path d="M0 206C200 158 420 222 620 214S880 196 1000 206V250H0Z" fill="var(--h2)" opacity="${weit ? .55 : 1}"/></svg>${weit ? `<svg class="land" style="height:330px" viewBox="0 -80 1000 330" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">${sonne}</svg>` : ''}`;
}
function kopfHeute() {
  const reihe = E.fach.filter(f => E.tageBis(f) >= 0), k = $('#kopf'); k.className = 'weit'; k.style.cssText = '';
  const n = reihe[0], d = n ? E.tageBis(n) : 0;
  const pos = [[60, 9, 38, 170], [21, 29, 24, 110], [46, 40, 17, 78], [4, 38, 13, 60]];
  k.innerHTML = landschaft(true) + `<div class="figs">${reihe.map((f, i) => `<button data-fach="${f}" aria-label="${E.faecher[f].boss}, ${E.faecher[f].name}" style="left:${pos[i][0]}%;bottom:${pos[i][1]}%;width:clamp(${pos[i][3] * .8}px,${pos[i][2]}%,${pos[i][3]}px);z-index:${9 - i}">${E.boss(f, E.laune(f))}</button>`).reverse().join('')}</div>`
    + `<div class="oben"><div>${n ? `<h1>${d === 0 ? 'Heute!' : d === 1 ? 'Morgen!' : `Noch ${d} Tage`}</h1><p>bis ${E.faecher[n].boss}. ${E.faecher[n].name}, ${E.schreibTag(E.pruefTag(n), { weekday: 'long', day: 'numeric', month: 'long' }).replace('. ', '.&nbsp;')}</p>` : '<h1>Geschafft.</h1><p>Alle vier Prüfungen liegen hinter dir.</p>'}</div><button class="rund" data-a="einst" aria-label="Einstellungen">${ic('regler')}</button></div>`;
}
function kopfKlein(titel, text) { const k = $('#kopf'); k.className = 'klein'; k.style.cssText = ''; k.innerHTML = landschaft(false).replace('class="land"', 'class="land" style="height:120px"') + `<div class="oben"><div><h1>${titel}</h1><p>${text}</p></div><button class="rund" data-a="einst" aria-label="Einstellungen">${ic('regler')}</button></div>`; }

/* ---------- Heute ---------- */
const da = f => E.skills[f].map(s => S.d.stand[f][s.id]).filter(Boolean), gesehen = f => da(f).length, sitzt = f => da(f).filter(a => a[0] >= 3 && !a[3]).length;
const kreis = (f, la) => `<span class="kl" style="--c:${E.faecher[f].farbe}">${E.boss(f, la === undefined ? E.laune(f) : la)}</span>`;
E.kreis = kreis;
function heute() {
  kopfHeute(); const min = E.min(), T = E.lerntag();
  const heuteMin = Object.values(S.d.runden).filter(r => r.t === T).reduce((a, r) => a + Object.values(r.m || {}).reduce((x, y) => x + y, 0), 0);
  const plan = E.vorschau = E.planeRunde({ min, stand: S.d.stand, pruef: S.d.pruef, zuletzt: S.zuletzt(), seed: T * 7 + min });
  const offenR = E.rundeOffen?.(), offenP = Object.entries(S.d.pruef).find(([, p]) => p.offen);
  const h = offenR ? offenR.f : plan[0]?.f || 'wipo', anz = plan.reduce((a, k) => a + k.l.length, 0), andere = plan.slice(1).map(k => E.faecher[k.f].boss);
  const dl = dranListe(), kl = E.fach.filter(f => E.klausur[f] && E.tagVon(E.klausur[f]) >= E.tagHeute()).map(f => ({ f, tag: E.tagVon(E.klausur[f]), art: 'k' }));
  const vor = E.fahrplan(S.d.pruef).slice(0, 3).map(x => ({ ...x, art: 'g' })), pt = E.fach.filter(f => E.tageBis(f) >= 0).map(f => ({ f, tag: E.pruefTag(f), art: 'p' })), liste = vor.concat(pt.slice(0, 2), kl).sort((a, b) => a.tag - b.tag).slice(0, 3);
  $('#innen').innerHTML = `${einrichten()}
  ${S.lokalOk === false && S.art !== 'db' ? '<p class="tippb">Dieses Gerät speichert gerade nichts, vielleicht ist der private Modus an. Dein Fortschritt geht beim Schließen verloren.</p>' : ''}
  ${offenP ? `<button class="held" data-pweiter="${esc(offenP[0])}" style="--c:${E.faecher[offenP[1].f].farbe};text-align:start"><div class="txt" style="min-height:0"><h2>Deine Generalprobe läuft noch</h2><p>${esc(offenP[1].titel)}. Tippe hier, um weiterzumachen.</p></div>${E.boss(offenP[1].f, 0)}</button>` : ''}
  <section class="held" style="--c:${E.faecher[h].farbe}">
    <div class="txt"><h2>${offenR ? 'Der Kampf läuft noch' : `Runde gegen ${E.faecher[h].boss}`}</h2><p>${offenR ? `Aufgabe ${offenR.i + 1} von ${offenR.n}` : `${anz} kurze Aufgaben${andere.length ? `, danach ${andere.join(' und ')}` : ''}`}</p><span class="hp" role="img" aria-label="${komma(E.hpVon(h))} Prozent Lebenspunkte"><i style="width:${E.hpVon(h)}%"></i></span></div>${E.boss(h, E.laune(h))}
    ${offenR ? `<div class="akt"><button class="pri wachs breit" data-a="weiter">Weiterkämpfen</button><button class="sec" style="border-radius:28px;min-height:56px" data-a="verwerfen">Neue Runde</button></div>`
      : `<div class="zeiten" role="group" aria-label="Wie lange?">${[10, 25, 50].map(m => `<button data-min="${m}" aria-pressed="${m === min}">${m} Min.</button>`).join('')}</div><button class="pri breit" data-a="los">Los</button>`}
  </section>
  ${heuteMin >= 1 ? `<p class="mut" style="margin-top:-18px">Heute schon ${Math.round(heuteMin)} ${Math.round(heuteMin) === 1 ? 'Minute' : 'Minuten'} gekämpft.${heuteMin >= 25 ? ' Das reicht für heute. Mehr geht, muss aber nicht.' : ''}</p>` : ''}
  <section><div class="kopfz"><h2>Gerade im Unterricht</h2></div>${dl.length ? '' : '<p class="mut" style="margin:-4px 0 10px">Stell hier ein, was ihr gerade macht. Diese Themen kommen dann öfter dran.</p>'}<div class="chips dranc">${dl.map(x => `<button data-th="${esc(x.k)}" style="--c:${E.faecher[x.f].farbe}">${esc(nb(x.t.replace(/\s*\([^)]*\)$/, '')))}</button>`).join('')}<button data-a="dran" class="plus">${ic('plus')}${dl.length ? 'Ändern' : 'Thema einstellen'}</button></div></section>
  ${liste.length ? `<section><div class="kopfz"><h2>Als Nächstes</h2><button class="link" data-a="klausur">Klausur eintragen</button></div><ul class="liste">${liste.map(x => `<li><button class="z" ${x.art === 'g' ? `data-probe="${x.f}"` : `data-fach="${x.f}"`} style="--c:${E.faecher[x.f].farbe}"><span class="dat${x.art === 'g' ? '' : ' ernst'}"><b>${E.datumAus(x.tag).getUTCDate()}</b><small>${E.schreibTag(x.tag, { month: 'short' }).replace('.', '')}</small></span><span><b>${x.art === 'p' ? `Prüfung ${E.faecher[x.f].name}` : x.art === 'k' ? `Klausur ${E.faecher[x.f].name}` : `Generalprobe ${E.faecher[x.f].name}`}</b><small>${x.art === 'k' ? tageText(x.tag - E.tagHeute()) : x.art === 'p' ? E.faecher[x.f].art + (E.faecher[x.f].bis ? ', irgendwann bis 25. Juni' : '') : 'Vorschlag für einen Samstag'}</small></span>${kreis(x.f)}</button></li>`).join('')}</ul></section>` : ''}`;
  const e = $('#einr'); if (e) { verbinden(e); $('[data-weg]', e).onclick = () => { legWeg($('[data-weg]', e).dataset.weg); E.zeig(); }; }
}

/* ---------- Gegner ---------- */
function gegner() {
  kopfKlein('Deine Gegner', 'Jede sichere Antwort kostet sie Lebenspunkte. Bei null hissen sie die weiße Fahne.');
  $('#innen').innerHTML = `<ul class="liste">${E.fach.map(f => { const hp = E.hpVon(f), d = E.tageBis(f); return `<li><button class="z" data-fach="${f}" style="--c:${E.faecher[f].farbe};min-height:104px"><span style="width:92px;flex:none">${E.boss(f, E.launeVon(hp))}</span><span><b style="font:600 22px/1.15 Gabarito,sans-serif">${E.faecher[f].boss}</b><small>${E.faecher[f].name} ${E.faecher[f].art}, ${tageText(d)}</small><span class="hp" style="display:block;margin:8px 0 5px"><i style="width:${hp}%"></i></span><small>${komma(hp, hp % 1 ? 1 : 0)} % übrig. ${gesehen(f)} von ${E.skills[f].length} Aufgaben gesehen, ${sitzt(f)} sitzen.</small></span><span class="pfeil">${ic('weiter')}</span></button></li>`; }).join('')}</ul>`;
}
const sterne = a => `<span class="st${a && a[3] ? ' wa' : ''}" role="img" aria-label="${a ? a[0] : 0} von 4 Sternen${a && a[3] ? ', wackelt' : ''}">${[1, 2, 3, 4].map(i => `<i class="${a && a[0] >= i ? 'an' : ''}"></i>`).join('')}</span>`;
E.sterne = sterne;
function fachSeite(f) {
  const F = E.faecher[f], hp = E.hpVon(f), la = E.launeVon(hp), k = $('#kopf'), d = E.tageBis(f); k.className = 'fachk'; k.style.cssText = `--c:${F.farbe}`;
  k.innerHTML = `<div class="oben"><div><button class="rund zur" data-a="zurueck" aria-label="Zurück">${ic('zurueck')}</button></div></div><div class="fachz"><div><h1>${F.boss}</h1><p>${F.name} ${F.art}, ${F.bis && !S.d.einst.termine?.[f] ? 'ab ' : ''}${E.schreibTag(E.pruefTag(f), { day: 'numeric', month: 'long' }).replace('. ', '.&nbsp;')}, ${tageText(d).replace(/ /g, '&nbsp;')}</p><div class="hp"><i style="width:${hp}%"></i></div><p style="font-size:15px">${komma(hp, hp % 1 ? 1 : 0)} % Lebenspunkte</p><p class="blase">${spruch(f, la)}</p></div>${E.boss(f, la)}</div>`;
  const st = S.d.stand[f], gr = []; for (const s of E.skills[f]) { let g = gr.find(x => x.n === s.g); if (!g) gr.push(g = { n: s.g, l: [], b: [] }); g.l.push(s); let b = g.b.find(x => x.n === s.b); if (!b) g.b.push(b = { n: s.b, l: [] }); b.l.push(s); }
  gr.sort((a, b) => b.b.some(x => E.istDran(f, b.n, x.n)) - a.b.some(x => E.istDran(f, a.n, x.n))); // was gerade im Unterricht dran ist, steht oben
  const min = E.min();
  $('#innen').innerHTML = `<section style="--c:${F.farbe}"><div class="zeiten hell" role="group" aria-label="Wie lange?" style="margin-bottom:10px">${[10, 25, 50].map(m => `<button data-min="${m}" aria-pressed="${m === min}">${m} Min.</button>`).join('')}</div><div class="akt"><button class="pri wachs breit" data-kampf="${f}">Kämpfen</button><button class="sec wachs breit" data-probe="${f}">Generalprobe</button></div></section>
  <details class="was2"><summary><span><b>Was kommt dran?</b><small>${E.wasKommt[f].kurz}</small></span>${ic('weiter')}</summary><div><p>${E.wasKommt[f].text}</p><p style="margin-top:10px"><b>Frag deine Lehrkraft:</b> „${E.wasKommt[f].frage}“ Danach stellst du die Themen hier über ${ic('regler')} ein.</p></div></details>
  <section style="--c:${F.farbe}"><div class="kopfz"><h2>Themen</h2><span class="mut">${gesehen(f)} von ${E.skills[f].length} gesehen</span></div>${gr.map(g => { const p = Math.round(E.fortschritt(g.l, st) * 100), einzeln = g.b.length === 1; return `<details class="grp" data-g="${esc(g.n)}" ${ui.auf[f + g.n] ? 'open' : ''}><summary><span><b>${g.n}</b>${marken(f, g.n, '', g.b.some(b => E.istDran(f, g.n, b.n)))}<span class="bal" style="display:block"><i style="width:${p}%"></i></span></span><span class="mut">${p} %</span>${ic('weiter')}</summary><ul class="ber"><li><button class="einst" data-th="${esc(f + '|' + g.n)}"><span>${E.STUFEN[E.stufe(f, g.n)]} fürs Abi${E.istDran(f, g.n) ? ', gerade im Unterricht' : ''}</span>${ic('regler')}</button></li>${(einzeln && g.l.length <= 24 && g.l[0].art !== 'karte' && g.l[0].art !== 'spr' ? g.l : g.b).map(b => b.l ? `<li class="${f === 'mathe' ? 'kopfl' : ''}"><button data-th="${esc(f + '|' + g.n + '|' + b.n)}"><span>${nb(b.n)}${marken(f, g.n, b.n)}<span class="bal" style="display:block"><i style="width:${Math.round(E.fortschritt(b.l, st) * 100)}%"></i></span></span>${ic('weiter')}</button></li>${f === 'mathe' && g.n !== E.NEU ? b.l.map(s => `<li class="unter"><button data-ueb="${f}|e|${s.id}"><span>${s.t}<br>${sterne(st[s.id])}</span>${ic('los')}</button></li>`).join('') : ''}` : `<li><button data-ueb="${f}|i|${b.id}"><span>${b.art === 'verb' || b.art === 'mini' ? kuerz(b.t) : b.t}<br>${sterne(st[b.id])}</span>${ic('los')}</button></li>`).join('')}</ul></details>`; }).join('')}
  <div class="akt" style="margin-top:16px"><button class="sec wachs" data-neuth="${f}">${ic('plus')}Neues Thema aus dem Unterricht</button></div><p class="mut" style="margin-top:14px">Sterne: einmal richtig, an einem anderen Tag wieder, nach drei Tagen, nach zehn Tagen. Leere Ringe wackeln.</p></section>`;
  $$('details.grp').forEach(x => x.addEventListener('toggle', () => { ui.auf[f + x.dataset.g] = x.open; }));
}
/* Kleine Marken: im Unterricht, wichtig, weniger, aus */
const marken = (f, g, b, kind) => { const st = E.stufe(f, g, b), wieGruppe = b && st === E.stufe(f, g), d = kind || (E.istDran(f, g, b) && !(b && E.istDran(f, g))), t = `${d ? '<span class="marke dran">im Unterricht</span>' : ''}${st === 2 || wieGruppe ? '' : `<span class="marke s${st}">${E.STUFEN[st].toLowerCase()}</span>`}`; return t && `<span class="marken">${t}</span>`; };
/* Jahreszahlen wie 1933–1936 nicht umbrechen */
const nb = t => String(t).replace(/(\d)–(\d)/g, '$1–\u2060$2');
/* Thema einstellen: gerade im Unterricht? Wie wichtig? */
function themaBlatt(k) {
  const [f, g, b] = k.split('|'), eigen = g === E.NEU && b ? Object.entries(S.d.themen).find(([, x]) => x && x.f === f && E.themaName(x.titel) === b) : null, warum = E.warum[b ? `${f}|${g}|${b}` : `${f}|${g}`] || E.warum[`${f}|${g}`];
  const kart = E.skills[f].filter(s => s.art === 'karte' && s.g === g && (!b || s.b === b)), bl0 = [...new Set(kart.map(s => s.b))];
  E.blatt(b || g, `<p class="mut">${E.faecher[f].name}${b ? `, ${g}` : ''}</p>${warum ? `<p>${warum}</p>` : ''}
  <div class="akt">${kart.length ? '<button class="sec wachs" data-lesen>Durchlesen</button>' : ''}<button class="pri wachs" data-jetzt>Üben</button></div>
  <button class="schalt" data-dran aria-pressed="false"><span><b>Gerade im Unterricht</b><small>Bekommt in jeder Runde etwa die Hälfte der Zeit.</small></span><i></i></button>
  <div><h3 style="margin-bottom:8px">Wie wichtig fürs Abi?</h3><div class="opts" data-st>${[[3, 'Wichtig', 'Kommt sicher oder sehr wahrscheinlich dran.'], [2, 'Normal', 'Kann drankommen.'], [1, 'Weniger', 'Kommt erst, wenn der Rest durch ist.'], [0, 'Aus', 'Kommt nicht dran. Taucht in Runden nie auf.']].map(([n, t, d]) => `<button data-n="${n}"><span><b style="font-weight:600;display:block">${t}</b><small class="mut">${d}</small></span></button>`).join('')}</div></div>
  ${eigen ? `<button class="sec" data-loesch style="color:var(--mist)">Thema löschen</button>` : ''}`, bl => {
    const m = () => { const d = E.istDran(f, g, b), st = E.stufe(f, g, b); $('[data-dran]', bl).setAttribute('aria-pressed', d); $$('[data-st] button', bl).forEach(x => x.setAttribute('aria-pressed', +x.dataset.n === st)); };
    const setz = (art, wert) => { const alt = { ...(S.d.einst[art] || {}) }; if (!b) for (const x in alt) if (x.startsWith(k + '|')) alt[x] = null; alt[k] = wert; S.setze({ [art]: alt }); einstellen(); m(); };
    m(); $('[data-dran]', bl).onclick = () => setz('dran', !E.istDran(f, g, b)); $$('[data-st] button', bl).forEach(x => x.onclick = () => setz('wichtig', +x.dataset.n)); $('[data-jetzt]', bl).onclick = () => { bl.close(); E.ueben(b ? [f, 'b', b, g] : [f, 'g', g]); }; E.beimZu(() => E.zeig());
    const le = $('[data-lesen]', bl); if (le) le.onclick = () => { const x = eigen?.[1]; E.blatt(b || g, `<div style="--c:${E.faecher[f].farbe};display:grid;gap:26px">${bl0.map(n => `${b ? '' : `<h3 style="margin-bottom:-12px">${nb(n)}</h3>`}${E.lernzettel(kart.filter(s => s.b === n), x?.achtung)}`).join('')}</div><button class="pri breit" data-jetzt>Jetzt üben</button>`, z => { $('[data-jetzt]', z).onclick = () => { z.close(); E.ueben(b ? [f, 'b', b, g] : [f, 'g', g], true); }; }); };
    const l = $('[data-loesch]', bl); if (l) l.onclick = async () => { if (!await E.frage('Thema löschen?', `„${esc(b)}“ und seine ${eigen[1].k.length} Karten verschwinden. Das lässt sich nicht rückgängig machen.`, 'Löschen')) return; S.themaWeg(eigen[0]); einstellen(true); E.zeig(); };
  });
}
/* Welche Themen laufen gerade im Unterricht? */
const dranListe = () => {
  const o = [], dran = { ...E.DRAN0, ...(S.d.einst.dran || {}) };
  for (const k in dran) { const [f, g, b] = k.split('|'); if (!E.istDran(f, g, b) || (b && dran[`${f}|${g}`])) continue; if (E.skills[f]?.some(s => s.g === g && (!b || s.b === b))) o.push({ k, f, t: b || g }); }
  for (const id in S.d.themen) { const x = S.d.themen[id]; if (!x || !E.skills[x.f]) continue; const t = E.themaName(x.titel), k = `${x.f}|${E.NEU}|${t}`; if (E.istDran(x.f, E.NEU, t) && !o.some(y => y.k === k)) o.push({ k, f: x.f, t }); }
  return o;
};
function dranBlatt(f = 'wipo') {
  const gr = {}; for (const s of E.skills[f]) if (s.art === 'karte' || s.art === 'mathe') (gr[s.g] = gr[s.g] || new Set()).add(s.b);
  const reihe = Object.keys(gr).reverse().sort((a, b) => (a === 'Methoden') - (b === 'Methoden') || (b === E.NEU) - (a === E.NEU)); if (f === 'mathe') reihe.reverse(); // Neuestes zuerst
  E.blatt('Gerade im Unterricht', `<div class="chips" role="group" aria-label="Fach">${E.fach.map(x => `<button data-f="${x}" aria-pressed="${x === f}" style="${x === f ? 'background:var(--ink);color:var(--bg)' : 'background:var(--soft)'}">${E.faecher[x].name}</button>`).join('')}</div><p class="mut">Tippe an, was ihr gerade macht. Diese Themen bekommen in jeder Runde etwa die Hälfte der Zeit.</p><button class="sec" data-neu>${ic('plus')}Fehlt? Neues Thema anlegen</button>${reihe.map(g => `<div><h3 style="margin-bottom:8px">${g}</h3><div class="krit">${[...gr[g]].map(b => `<button data-k="${esc(`${f}|${g}|${b}`)}" aria-pressed="${E.istDran(f, g, b)}"><span class="ring">${ic('haken')}</span><span>${nb(b)}</span></button>`).join('')}</div></div>`).join('')}<button class="pri breit" data-fertig>Fertig</button>`, bl => {
    $$('[data-f]', bl).forEach(x => x.onclick = () => dranBlatt(x.dataset.f)); $('[data-neu]', bl).onclick = () => neuesThema(f); $('[data-fertig]', bl).onclick = () => bl.close();
    $$('[data-k]', bl).forEach(x => x.onclick = () => { const an = x.getAttribute('aria-pressed') !== 'true'; S.setze({ dran: { ...(S.d.einst.dran || {}), [x.dataset.k]: an } }); einstellen(); x.setAttribute('aria-pressed', an); });
    E.beimZu(() => E.zeig());
  });
}
/* Neues Thema: Claude macht aus Text oder Fotos Karten, oder man schreibt sie selbst */
function neuesThema(f) {
  let bilder = [], karten = [], achtung = [];
  E.blatt('Neues Thema', `<div class="chips" role="group" aria-label="Fach">${E.fach.map(x => `<button data-f="${x}">${E.faecher[x].name}</button>`).join('')}</div><label><span class="mut">Name des Themas</span><input class="ein lang" style="width:100%;margin-top:4px" data-titel maxlength="80" placeholder="zum Beispiel: Zweiter Weltkrieg"></label>
  <label><span class="mut">${E.ki.an ? 'Mitschrift oder Text vom Arbeitsblatt' : 'Karten, eine pro Zeile'}</span><textarea data-text style="margin-top:4px;min-height:130px" placeholder="${E.ki.an ? 'Text einfügen, oder unten Fotos auswählen.' : 'Frage = Antwort'}"></textarea></label><input type="file" accept="image/*" multiple hidden data-bild><p class="mut" data-bt hidden></p>
  <div class="akt">${E.ki.an ? `${E.ki.bilder ? `<button class="sec wachs" data-foto>${ic('foto')}Fotos auswählen</button>` : ''}<button class="pri wachs" data-ki>${ic('funke')}Karten machen lassen</button>` : '<button class="pri wachs" data-selbst>Karten übernehmen</button>'}</div>${E.ki.an ? '' : '<p class="mut">Wenn du Endgegner in Claude öffnest, macht Claude die Karten aus deiner Mitschrift oder aus Fotos.</p>'}<div data-aus style="display:grid;gap:12px"></div>`, bl => {
    const m = () => $$('[data-f]', bl).forEach(x => { const j = x.dataset.f === f; x.setAttribute('aria-pressed', j); x.style.background = j ? 'var(--ink)' : 'var(--soft)'; x.style.color = j ? 'var(--bg)' : ''; }); m(); $$('[data-f]', bl).forEach(x => x.onclick = () => { f = x.dataset.f; m(); }); E.beimZu(() => E.zeig());
    const T = $('[data-titel]', bl), X = $('[data-text]', bl), A = $('[data-aus]', bl), fi = $('[data-bild]', bl), foto = $('[data-foto]', bl), ki = $('[data-ki]', bl), selbst = $('[data-selbst]', bl);
    const speichern = () => { const t = (T.value.trim() || 'Neues Thema').slice(0, 80); S.thema('n' + S.id(), { f, titel: t, k: karten, achtung, am: new Date().toISOString().slice(0, 10) }); einstellen(true); ui.tab = 'gegner'; ui.fach = f; ui.auf[f + E.NEU] = true; bl.close(); E.sag('Gespeichert. Kommt ab der nächsten Runde dran.'); };
    const zeigK = () => {
      A.innerHTML = `<h3>${karten.length} ${karten.length === 1 ? 'Karte' : 'Karten'}</h3>${achtung.length ? `<ul class="krit">${achtung.map(x => `<li class="tippb">${esc(x)}</li>`).join('')}</ul>` : ''}<ul class="liste">${karten.map((k, i) => `<li class="kartz"><span><b>${E.kiZeile(k[0])}</b><span class="mut">${E.kiZeile(k[1])}</span></span><button class="rund" data-w="${i}" aria-label="Karte weglassen">${ic('zu')}</button></li>`).join('')}</ul><button class="pri breit" data-ok ${karten.length ? '' : 'disabled'}>Thema speichern</button>`;
      $$('[data-w]', A).forEach(b => b.onclick = () => { karten.splice(+b.dataset.w, 1); zeigK(); }); $('[data-ok]', A).onclick = speichern;
    };
    if (foto) { foto.onclick = () => fi.click(); fi.onchange = () => { bilder = [...fi.files].slice(0, E.ki.maxBilder || 5); const p = $('[data-bt]', bl); p.hidden = !bilder.length; p.textContent = `${bilder.length} ${bilder.length === 1 ? 'Foto' : 'Fotos'} ausgewählt${fi.files.length > bilder.length ? `, mehr als ${bilder.length} gehen nicht auf einmal` : ''}.`; }; }
    if (ki) ki.onclick = async () => {
      if (X.value.trim().length < 20 && !bilder.length) return E.sag('Füg Text ein oder wähl Fotos aus.');
      ki.disabled = true; ki.textContent = 'Claude liest …'; A.innerHTML = '';
      try {
        const x = await E.ki.karten(E.faecher[f].name, T.value.trim(), X.value.trim(), bilder);
        karten = (Array.isArray(x?.karten) ? x.karten : []).filter(k => Array.isArray(k) && k[0] && k[1]).slice(0, 24).map(k => [String(k[0]).slice(0, 400), String(k[1]).slice(0, 1200)]); if (!karten.length) throw { code: 'invalid_json' };
        achtung = (Array.isArray(x.achtung) ? x.achtung : []).filter(Boolean).slice(0, 6).map(y => String(y).slice(0, 400)); if (!T.value.trim()) T.value = String(x.titel || '').slice(0, 80); zeigK(); A.scrollIntoView({ block: 'start', behavior: 'smooth' });
      } catch (e) { A.innerHTML = `<p class="mut">${E.ki.text(e)}</p>`; }
      ki.disabled = false; ki.innerHTML = `${ic('funke')}Noch mal`;
    };
    if (selbst) selbst.onclick = () => { karten = X.value.split('\n').map(z => { let i = 0, formel = false; for (; i < z.length && (formel || z[i] !== '='); i++) if (z[i] === '$') formel = !formel; return i > 0 && i < z.length ? [z.slice(0, i).trim(), z.slice(i + 1).trim()] : ['', '']; }).filter(z => z[0] && z[1]).slice(0, 60); if (!karten.length) return E.sag('Schreib pro Zeile: Frage = Antwort'); zeigK(); };
  });
}
const kuerz = t => { const s = t.replace(/<[^>]+>/g, ''); return s.length > 74 ? s.slice(0, 70).replace(/\s+\S*$/, '') + ' …' : s; };

/* ---------- Gleicher Stand auf allen Geräten ---------- */
const PWA = D.documentElement.dataset.app === 'pwa', IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), IPAD = IOS && !/iPhone|iPod/.test(navigator.userAgent), INSTALLIERT = navigator.standalone || G.matchMedia('(display-mode: standalone)').matches;
const weggelegt = n => { try { return localStorage.getItem('endgegner-weg-' + n) === '1'; } catch (e) { return false; } }, legWeg = n => { try { localStorage.setItem('endgegner-weg-' + n, '1'); } catch (e) { /* dann eben jedes Mal */ } };
const codeFeld = `<div class="akt"><input class="ein lang" data-code aria-label="Code" placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="40"><button class="pri wachs" data-verb>Verbinden</button></div>`;
const homeKarte = () => PWA && IOS && !INSTALLIERT && E.ab.verbunden() && !weggelegt('home');
/* Solange die Anleitung für den Home-Bildschirm zu sehen ist, steht der Code in der Adresse: Das Symbol dort hat einen eigenen Speicher und nimmt ihn so mit. Sonst kommt er heraus, damit ihn kein geteilter Link verrät. */
function adresse() { if (!PWA || location.hash === '#los') return; const soll = homeKarte() ? E.ab.hash() : ''; if (soll ? location.hash !== soll : location.hash.startsWith('#k=')) history.replaceState(null, '', location.pathname + location.search + soll); }
/* Beim ersten Mal in der Offline-App: Code eingeben oder auf den Home-Bildschirm legen. Danach ist die Karte weg. */
const einrichten = () => !PWA ? '' : !E.ab.verbunden() && !weggelegt('code') ? `<section class="setk hink" id="einr"><button class="rund" data-weg="code" aria-label="Ausblenden">${ic('zu')}</button><h2>Gleicher Stand auf allen Geräten</h2><p>Gib einmal deinen Code ein. Er steht in deinem Vault bei Endgegner.</p>${codeFeld}</section>` : homeKarte() ? `<section class="setk hink" id="einr"><button class="rund" data-weg="home" aria-label="Ausblenden">${ic('zu')}</button><h2>Auf den Home-Bildschirm</h2><p>Tippe ${IPAD ? 'oben rechts auf Teilen' : 'unten auf Teilen, manchmal hinter den drei Punkten,'} und dann auf „Zu Home-Bildschirm hinzufügen“. „Als Web-App öffnen“ muss an sein. Danach startest du Endgegner mit einem Tipp, auch ohne Netz.</p></section>` : '';
const verbinden = w => { const i = $('[data-code]', w), b = $('[data-verb]', w); if (!b) return; const los = async () => { if (E.ab.nurCode(i.value).length < 12) { i.focus(); return E.sag('Der Code hat 16 Zeichen.'); } b.disabled = true; const ok = await E.ab.verbinde(i.value); b.disabled = false; E.sag(ok ? 'Verbunden. Dein Stand ist da.' : E.ab.lage === 'code' ? 'Der Code stimmt nicht.' : 'Gerade kein Netz. Sobald du online bist, geht es von selbst weiter.', 4200); if (ok || E.ab.lage !== 'code') { E.blattZu(); E.zeig(); } }; b.onclick = los; i.onkeydown = e => { if (e.key === 'Enter') los(); }; };
const abTeil = () => E.ab.claude ? `<section data-ab ${E.ab.kann ? '' : 'hidden'}><h3>Offline-App</h3><p class="mut" data-abt style="margin:4px 0 10px"></p><button class="sec breit" data-abk></button></section>`
  : `<section data-ab><h3>Abgleich</h3><p class="mut" data-abt style="margin:4px 0 10px"></p>${E.ab.verbunden() ? `<button class="sec breit" data-abk>Jetzt abgleichen</button><details class="mehr" style="margin-top:6px"><summary>${ic('weiter')}Weiteres Gerät verbinden</summary><p style="margin:4px 0 10px">Öffne dort Endgegner und gib diesen Code ein:<br><b style="font:600 22px/1.6 Gabarito,sans-serif;letter-spacing:.04em">${E.ab.schoen()}</b></p><div class="akt"><button class="sec wachs" data-abl>Link kopieren</button><button class="sec wachs" data-abw>Dieses Gerät trennen</button></div></details>` : codeFeld}</section>`;
function abBinden(b) {
  const t = $('[data-abt]', b), k = $('[data-abk]', b), A = E.ab; if (!t) return;
  const m = () => { t.textContent = A.verbunden() ? A.text() : A.claude ? 'Endgegner gibt es auch als App, die ohne Netz läuft. Damit beide denselben Stand haben, brauchst du in Claude einmal den Konnektor „Endgegner“. Wie das geht, steht in deinem Vault.' : 'Mit deinem Code haben alle Geräte denselben Stand. Ohne Netz merkt sich jedes Gerät deinen Fortschritt und holt den Rest später nach.'; if (k && A.claude) k.textContent = A.verbunden() ? 'Jetzt abgleichen' : 'Verbinden'; }; m(); A.wenn.push(m); E.beimZu(() => { const i = A.wenn.indexOf(m); if (i >= 0) A.wenn.splice(i, 1); });
  if (k) k.onclick = async () => { k.disabled = true; const war = A.verbunden(), ok = war ? await A.jetzt() : await A.verbinde(); k.disabled = false; m(); if (!ok) E.sag(A.text() || 'Das hat gerade nicht geklappt.', 4200); else if (!war) E.sag('Verbunden.'); };
  verbinden(b); const l = $('[data-abl]', b); if (l) l.onclick = () => navigator.clipboard.writeText(A.link()).then(() => E.sag('Link kopiert. Öffne ihn auf dem anderen Gerät.'), () => E.sag('Kopieren ging nicht. Tipp den Code ab.'));
  const w = $('[data-abw]', b); if (w) w.onclick = async () => { if (!await E.frage('Gerät trennen?', 'Dein Stand bleibt auf diesem Gerät, wird aber nicht mehr abgeglichen.', 'Trennen')) return; A.trenne(); E.zeig(); };
}

/* ---------- Einstellungen ---------- */
E.einstellungen = () => E.blatt('Einstellungen', `${abTeil()}
  <section><h3>Prüfungstermine</h3><p class="mut" style="margin:4px 0 6px">Offizielle Termine für Schleswig-Holstein, Stand Juli 2025. Trag deinen genauen Tag für Geschichte ein, sobald du ihn kennst.</p>${E.fach.map(f => `<label class="zeile"><span>${E.faecher[f].name}</span><input type="date" data-t="${f}" value="${S.d.einst.termine?.[f] || E.faecher[f].tag}"></label>`).join('')}</section>
  <section id="klausuren"><h3>Nächste Klausuren</h3><p class="mut" style="margin:4px 0 6px">Je näher eine Klausur rückt, desto öfter kommt das Fach in den Runden dran.</p>${E.fach.map(f => `<label class="zeile"><span>${E.faecher[f].name}</span><input type="date" data-kl="${f}" value="${E.klausur[f] || ''}"></label>`).join('')}</section>
  <section><h3>Schulordner</h3><label class="zeile" style="display:grid;gap:4px;padding-top:6px"><span class="mut">Link zu deinem Schulordner. Er erscheint nach falschen Antworten.</span><input type="url" inputmode="url" data-o placeholder="https://" value="${esc(S.d.einst.ordner || '')}"></label></section>
  <section><h3>Aussehen</h3><div class="chips" style="margin-top:8px" role="group">${[['', 'Wie das Gerät'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([w, n]) => `<button data-hell="${w}" style="background:var(--soft)" aria-pressed="${(S.d.einst.hell || '') === w}">${n}</button>`).join('')}</div></section>
  <section><h3>Sicherung</h3><p class="mut" style="margin:4px 0 10px">${S.art === 'db' ? 'Dein Stand liegt privat in deinem Claude-Konto.' : S.art === 'laden' || S.art === 'langsam' ? 'Verbindung zum Speicher wird aufgebaut.' : E.ab.verbunden() ? 'Brauchst du nur, wenn du ganz sicher gehen willst.' : 'Dein Stand liegt nur auf diesem Gerät. Mit einer Sicherung nimmst du ihn mit.'}</p><div class="akt"><button class="sec wachs" data-raus>Sicherung speichern</button><button class="sec wachs" data-rein>Sicherung laden</button></div><input type="file" accept=".json,application/json" hidden data-datei></section>
  <section data-app hidden><h3>Als App auf diesem Computer</h3><p class="mut" style="margin:4px 0 10px">Endgegner bekommt dann ein eigenes Fenster und ein eigenes Symbol.</p><button class="sec breit" data-inst></button></section>
  <p class="mut" style="font-size:14px">Formeln: KaTeX. Schriften: Figtree und Gabarito. Die Lizenztexte liegen in LIZENZEN.txt.</p>`, b => {
  abBinden(b);
  $$('[data-t]', b).forEach(i => i.onchange = () => { if (!i.value) return; const t = { ...(S.d.einst.termine || {}), [i.dataset.t]: i.value }; S.setze({ termine: t }); E.termine = t; E.zeig(); });
  $$('[data-kl]', b).forEach(i => i.onchange = () => { S.setze({ klausur: { ...(S.d.einst.klausur || {}), [i.dataset.kl]: i.value } }); einstellen(); E.zeig(); });
  $('[data-o]', b).onchange = e => { const v = e.target.value.trim(); if (v && !/^https:\/\//.test(v)) return E.sag('Der Link muss mit https:// anfangen.'); S.setze({ ordner: v }); E.sag('Gespeichert.'); };
  $$('[data-hell]', b).forEach(k => { const m = () => $$('[data-hell]', b).forEach(x => { const an = (S.d.einst.hell || '') === x.dataset.hell; x.setAttribute('aria-pressed', an); x.style.background = an ? 'var(--ink)' : 'var(--soft)'; x.style.color = an ? 'var(--bg)' : ''; }); m(); k.onclick = () => { S.setze({ hell: k.dataset.hell }); hell(); m(); }; });
  const zeigApp = z => { const k = $('[data-inst]', b), offen = z === 'installed' && pc.install.open; if (!k || !(offen || z === 'available')) return; $('[data-app]', b).hidden = false; k.textContent = offen ? 'App öffnen' : 'Als App installieren'; k.onclick = () => pc.install[offen ? 'open' : 'request']().then(n => { if (n === 'installed') zeigApp(n); else if (n === 'failed' || n === 'unavailable') E.sag('Das hat gerade nicht geklappt.'); }, () => E.sag('Das hat gerade nicht geklappt.')); };
  if (pc?.install && !pc.app) pc.install.state().then(zeigApp, () => {});
  $('[data-raus]', b).onclick = () => E.datei('Endgegner-Sicherung.json', S.raus());
  const f = $('[data-datei]', b); $('[data-rein]', b).onclick = () => f.click();
  f.onchange = async () => { try { S.rein(await f.files[0].text()); E.sag('Sicherung geladen.'); b.close(); E.zeig(); } catch (e) { E.sag(e.message?.startsWith('Das ist') ? e.message : 'Die Datei konnte ich nicht lesen.'); } };
});
const vorgabe = D.documentElement.dataset.theme || '';
const hell = () => { const h = S.d.einst.hell || vorgabe; h ? D.documentElement.dataset.theme = h : delete D.documentElement.dataset.theme; E.leiste(); };
E.datei = async (name, text) => {
  const d = G.claude?.use ? await G.claude.use('downloads').catch(() => null) : null;
  if (d) { try { await d.save({ filename: name, data: text }); } catch (e) { if (e?.code !== 'cancelled' && e?.code !== 'declined') E.sag('Speichern ging nicht.'); } return; }
  if (G.claude?.use) { E.blatt('Sicherung kopieren', `<p>Hier lässt sich keine Datei speichern. Kopiere den Text und heb ihn in einer Notiz auf.</p><textarea readonly>${esc(text)}</textarea>`, b => { const t = $('textarea', b); t.onfocus = () => t.select(); }); return; }
  const a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};

/* ---------- Navigation ---------- */
const TABS = [['heute', 'Heute'], ['gegner', 'Gegner'], ['probe', 'Probe'], ['punkte', 'Punkte']];
let spaeter = false; $('#innen').addEventListener('focusout', () => setTimeout(() => { if (spaeter) { spaeter = false; E.zeig(); } }, 50));
/* Statusleiste in der Farbe der Seite (nur in der Offline-App) */
const leisteM = $('meta[name=theme-color]'), pixel = leisteM && D.createElement('canvas').getContext('2d', { willReadFrequently: true });
E.leiste = () => { if (!leisteM || !pixel) return; requestAnimationFrame(() => { const e = $('#spiel').hidden ? $('#kopf') : $('.band,.uhrz', $('#spiel')); if (!e) return; pixel.fillStyle = getComputedStyle(e).backgroundColor; pixel.fillRect(0, 0, 1, 1); const [r, g, b] = pixel.getImageData(0, 0, 1, 1).data; leisteM.content = '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join(''); }); };
E.zeig = function (ruhig) {
  if (!$('#spiel').hidden) return; if (ruhig === true && $('#innen').contains(D.activeElement) && D.activeElement.matches('input,textarea,select')) { spaeter = true; return; }
  himmel(); $('#nav').innerHTML = TABS.map(([t, n]) => `<button data-tab="${t}" ${ui.tab === t ? 'aria-current="page"' : ''}>${ic(t)}${n}</button>`).join('');
  if (ui.tab === 'gegner') ui.fach ? fachSeite(ui.fach) : gegner(); else if (ui.tab === 'probe') E.probeSeite(kopfKlein); else if (ui.tab === 'punkte') E.punkteSeite(kopfKlein); else heute();
  E.leiste(); adresse();
};
E.geh = (tab, fach = null) => { ui.tab = tab; ui.fach = fach; E.zeig(); G.scrollTo(0, 0); };
/* Vollbild für Runde und Probe */
E.auf = () => { $('#app').hidden = $('#nav').hidden = true; $('#spiel').hidden = false; G.scrollTo(0, 0); };
E.zu = () => { $('#spiel').hidden = true; $('#spiel').innerHTML = ''; $('#app').hidden = $('#nav').hidden = false; E.zeig(); G.scrollTo(0, 0); };
D.addEventListener('click', e => {
  const b = e.target.closest('button,[data-a]'); if (!b || b.closest('#spiel,#blatt')) return; const d = b.dataset;
  if (d.tab) return E.geh(d.tab);
  if (d.min) { S.setze({ min: +d.min }); return E.zeig(); }
  if (d.kampf) return E.rundeStart(E.planeRunde({ min: E.min(), nur: d.kampf, stand: S.d.stand, pruef: S.d.pruef, seed: Date.now() }));
  if (d.probe) { ui.seg = d.probe; return E.geh('probe'); }
  if (d.pweiter) return E.probeWeiter(d.pweiter);
  if (d.ueb) return E.ueben(d.ueb.split('|'));
  if (d.th) return themaBlatt(d.th); if (d.neuth) return neuesThema(d.neuth);
  if (d.fach) return E.geh('gegner', d.fach);
  if (d.a === 'los') return E.rundeStart(E.vorschau); if (d.a === 'weiter') return E.rundeWeiter(); if (d.a === 'verwerfen') { E.rundeWeg(); return E.zeig(); }
  if (d.a === 'zurueck') return E.geh('gegner'); if (d.a === 'einst') return E.einstellungen(); if (d.a === 'dran') return dranBlatt(); if (d.a === 'klausur') { E.einstellungen(); $('#klausuren').scrollIntoView({ block: 'start' }); return; }
});

/* Gespeicherte Einstellungen in die Lernlogik übernehmen; neu bauen nur, wenn sich eigene Themen geändert haben */
let themenStand = '{}';
function einstellen(bauen) {
  const d = S.d.einst; E.termine = d.termine; E.tempo = { ...(d.tempo || {}) }; E.wichtig = d.wichtig || {}; E.dran = d.dran || {}; E.klausur = {};
  for (const f in d.klausur || {}) if (/^\d{4}-\d\d-\d\d$/.test(d.klausur[f])) E.klausur[f] = d.klausur[f];
  const t = JSON.stringify(S.d.themen); if (bauen || t !== themenStand) { themenStand = t; E.themen = S.d.themen; E.bauSkills(); } else E.neuOrdnen();
}
/* Desktop-App von Claude: im eigenen Fenster das Symbol setzen, sonst in den Einstellungen das Installieren anbieten */
let pc = null;
async function desktopStart() {
  pc = G.claude?.use ? await G.claude.use('desktop').catch(() => null) : null; if (!pc?.app?.dock) return;
  const b = new Image(); b.onload = () => { const c = D.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(b, 0, 0, 256, 256); pc.app.dock.setIcon(c.toDataURL('image/png')).catch(() => {}); }; b.src = 'icon-256.png';
}
/* ---------- Start ---------- */
E.start = function () {
  E.abVor(); E.bauSkills(); let steht = false;
  S.neu = was => { einstellen(); hell(); if (steht) E.zeig(true); if (E.ab.claude && !E.ab.zuletzt()) E.ab.wach?.(); };
  // „Üben“ im Widget führt mit #los direkt in die Runde (oder in die angefangene). Ein Gerät ohne Code fragt erst nach dem Code.
  const sofort = () => { if (location.hash !== '#los') return; history.replaceState(null, '', location.pathname + location.search); if (!$('#spiel').hidden) return; E.blattZu(); if (ui.tab !== 'heute') E.geh('heute'); if ((PWA && !E.ab.verbunden() && !weggelegt('code')) || Object.values(S.d.pruef).some(p => p.offen)) return; E.rundeOffen?.() ? E.rundeWeiter() : E.rundeStart(E.vorschau); };
  const los = vor => { if (vor && vor.ui) Object.assign(ui, vor.ui); S.start(); steht = true; E.zeig(); if (vor && vor.runde) E.rundeHol?.(vor.runde); else sofort(); G.addEventListener('hashchange', sofort); };
  const hot = G.claude?.hot; hot?.snapshot?.(() => ({ ui: { tab: ui.tab, fach: ui.fach, seg: ui.seg }, runde: E.rundeGib?.() }));
  hot?.ready ? hot.ready(los) : los(hot?.data ?? {});
  E.kiStart?.(); E.abStart(); desktopStart();
  let tag = E.tagHeute(); D.addEventListener('visibilitychange', () => { if (!D.hidden && E.tagHeute() !== tag) { tag = E.tagHeute(); E.zeig(); } });
};
})(window);
