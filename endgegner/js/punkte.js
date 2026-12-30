// Endgegner – Punkterechner nach der Oberstufenverordnung Schleswig-Holstein und „Welche Türen gehen auf?“
(function (G) {
'use strict';
const E = G.EG, S = E.sp, $ = E.$, $$ = E.$$, k1 = x => E.komma(x, 1);
const stand = () => { const a = S.d.einst.abi || {}; return { art: a.art || 'schnitt', schnitt: a.schnitt ?? 7, s8: a.s8 ?? '', s28: a.s28 ?? '', pr: { wipo: 7, deutsch: 7, mathe: 7, geschichte: 7, ...(a.pr || {}) } }; };
const blockI = a => a.art === 'genau' && a.s8 !== '' && a.s28 !== '' ? E.abi.blockI(2 * +a.s8 + +a.s28) : Math.round(a.schnitt * 40);
E.punkteSeite = function (kopf) {
  const a = stand(); kopf('Dein Abi-Schnitt', 'Schieb die Punkte hin und her und sieh, was es bringt.');
  $('#innen').innerHTML = `<div class="zwei"><section><div id="ergeb"></div><div class="sk" id="skala" style="margin:26px 0 30px"></div>
    <h2 style="margin-bottom:6px">Die vier Prüfungen</h2><p class="mut">Jeder Punkt zählt fünffach.</p>${E.fach.map(f => `<div class="regler" style="--c:${E.faecher[f].farbe}">${E.kreis(f)}<label for="r-${f}">${E.faecher[f].name}</label><output id="o-${f}">${a.pr[f]}</output><input type="range" id="r-${f}" min="0" max="15" step="1" value="${a.pr[f]}"></div>`).join('')}</section>
    <section><h2 style="margin-bottom:6px">Deine Halbjahre</h2><p class="mut" style="margin-bottom:12px">36 Ergebnisse aus der Oberstufe zählen. WiPo und Deutsch zählen dabei doppelt.</p>
    <div class="chips" role="group"><button data-art="schnitt" style="background:var(--soft)">Durchschnitt schätzen</button><button data-art="genau" style="background:var(--soft)">Genau eintragen</button></div><div id="b1" style="margin-top:12px"></div>
    <h2 style="margin:28px 0 10px">Wo lohnt es sich?</h2><table class="tabz" id="hebel"></table></section></div>
    <section><h2 style="margin-bottom:6px">Welche Türen gehen auf?</h2><p class="mut" style="margin-bottom:14px">Mit diesem Schnitt kam man zuletzt über die Note rein. Nächstes Jahr kann es anders aussehen, das hängt davon ab, wer sich bewirbt.</p><ul class="tuer" id="tueren"></ul>
    <h3 style="margin:26px 0 10px">Wege ohne festen Schnitt</h3><ul class="tuer">${E.wege.map(w => `<li class="auf"><b style="font-weight:600">${w.t}</b><small style="grid-column:1/-1">${w.d}</small></li>`).join('')}</ul></section>
    <section><p class="mut">Rechenweg: Block I sind die 36 Halbjahresergebnisse, umgerechnet auf höchstens 600 Punkte (mindestens 200 nötig, mindestens 29 davon mit 5 Punkten oder mehr, keins mit 0). Block II sind die vier Prüfungen mal fünf, höchstens 300 (mindestens 100 nötig, mindestens zwei Prüfungen mit 5 Punkten oder mehr). Schnitt = 17/3 − Punkte/180, auf eine Stelle abgeschnitten. Grundlage: Oberstufenverordnung Schleswig-Holstein, Stand Dezember 2026. Ohne Gewähr, frag im Zweifel deine Oberstufenleitung.</p></section>`;
  const merk = () => S.setze({ abi: a });
  const b1 = () => { $$('[data-art]').forEach(b => { const an = b.dataset.art === a.art; b.setAttribute('aria-pressed', an); b.style.background = an ? 'var(--ink)' : 'var(--soft)'; b.style.color = an ? 'var(--bg)' : ''; });
    $('#b1').innerHTML = a.art === 'schnitt' ? `<div class="regler" style="grid-template-columns:minmax(0,1fr) 60px"><label for="hs">Durchschnitt in Punkten</label><output id="ohs" style="grid-column:2">${k1(a.schnitt)}</output><input type="range" id="hs" min="4" max="15" step="0.1" value="${a.schnitt}"></div>` : `<label class="zeile"><span>Summe der 8 Ergebnisse in WiPo und Deutsch<br><span class="mut">höchstens 120</span></span><input type="number" inputmode="numeric" min="0" max="120" id="s8" value="${a.s8}" style="width:92px"></label><label class="zeile" style="margin-top:8px"><span>Summe der 28 anderen Ergebnisse<br><span class="mut">höchstens 420</span></span><input type="number" inputmode="numeric" min="0" max="420" id="s28" value="${a.s28}" style="width:92px"></label>`;
    const h = $('#hs'); if (h) { h.oninput = () => { a.schnitt = +h.value; $('#ohs').textContent = k1(a.schnitt); rechne(); }; h.onchange = merk; } for (const [i, m] of [['s8', 120], ['s28', 420]]) { const e = $('#' + i); if (e) e.oninput = () => { a[i] = e.value === '' ? '' : Math.max(0, Math.min(m, Math.round(+e.value))); rechne(); merk(); }; } };
  $$('[data-art]').forEach(b => b.onclick = () => { a.art = b.dataset.art; b1(); rechne(); merk(); });
  E.fach.forEach(f => { const r = $('#r-' + f); r.oninput = () => { a.pr[f] = +r.value; $('#o-' + f).textContent = r.value; rechne(); }; r.onchange = merk; });
  function rechne() {
    const b = blockI(a), v = E.fach.map(f => a.pr[f]), r = E.abi.bestanden(b, v), n = E.abi.note(r.ges); const warn = b < 200 ? 'Aus den Halbjahren fehlen noch Punkte für die Zulassung (200 sind nötig).' : r.b2 < 100 ? 'In den Prüfungen brauchst du zusammen mindestens 20 Punkte.' : v.filter(x => x >= 5).length < 2 ? 'Mindestens zwei Prüfungen brauchen 5 Punkte oder mehr.' : '';
    const naechste = n && n > 1 ? E.abi.punkteFuer(Math.round((n - .1) * 10) / 10) : 0;
    $('#ergeb').innerHTML = `<p class="note">${r.ok && n ? k1(n) : '–'}</p><p style="font-weight:600;margin-top:6px">${r.ges} von 900 Punkten <span class="mut">(${b} aus den Halbjahren, ${r.b2} aus den Prüfungen)</span></p>${warn ? `<p class="hin" style="margin-top:10px">${warn}</p>` : naechste ? `<p style="margin-top:4px">Noch ${naechste - r.ges} ${naechste - r.ges === 1 ? 'Punkt' : 'Punkte'} bis ${k1(n - .1)}.</p>` : ''}`;
    const x = e => (e - 300) / 6; $('#skala').innerHTML = `<div class="st0"><i style="width:${Math.max(0, Math.min(100, x(r.ges)))}%"></i></div>${[4, 3.5, 3, 2.5, 2, 1.5, 1].map(q => `<em style="left:${Math.min(98, Math.max(2, x(E.abi.punkteFuer(q))))}%">${k1(q)}</em>`).join('')}`;
    const mit = d => { const g = r.ges + d; return `${k1(E.abi.note(Math.min(900, g)) || 4)}`; };
    $('#hebel').innerHTML = [['1 Punkt mehr in jeder der vier Prüfungen', 20], ['3 Punkte mehr in jeder der vier Prüfungen', 60], ['1 Punkt mehr in WiPo und Deutsch in 13.2', 4], ['1 Punkt mehr in allen neun eingebrachten Kursen in 13.2', 10]].map(([t, d]) => `<tr><td>${t}<br><span class="mut">etwa ${d} Punkte mehr</span></td><td>${r.ok && n ? `${k1(n)} → ${mit(d)}` : r.ges + d >= 300 ? mit(d) : '–'}</td></tr>`).join('');
    $('#tueren').innerHTML = E.tueren.slice().sort((p, q) => (q.n || 9) - (p.n || 9)).map(t => { const o = !t.n || (r.ok && n && n <= t.n); return `<li class="${o ? 'auf' : ''}"><b style="font-weight:600">${t.t}</b><small>${t.w}${t.z ? `. ${t.z}` : ''}</small><strong>${t.n ? k1(t.n) : 'frei'}</strong></li>`; }).join('');
  }
  b1(); rechne();
};
})(window);
