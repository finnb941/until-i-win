// Endgegner – alles, was Claude, Vorlesen und Diktieren betrifft. Fehlt etwas (zum Beispiel offline), bleiben die Knöpfe einfach weg.
(function (G) {
'use strict';
const E = G.EG, K = E.ki = { an: false, bilder: false, vorlesen: false, diktat: false, wenn: [] };
let sample = null, tts = null, dikt = null;
const melde = () => K.wenn.forEach(f => f());
E.kiStart = async function () {
  if ('speechSynthesis' in G) { K.vorlesen = true; }
  const c = G.claude; if (!c?.use) return;
  c.use('sample').then(async s => { if (!s) return; sample = s; K.an = true; const l = await s.limits?.().catch(() => null); K.bilder = !!l?.images; K.maxBilder = l?.images?.maxCount || 0; K.bildArten = (l?.images?.mediaTypes || ['image/jpeg', 'image/png']).join(','); melde(); }).catch(() => {});
  c.use('tts').then(t => { if (t) { tts = t; K.vorlesen = true; melde(); } }).catch(() => {});
  c.use('dictation').then(d => { if (d) { dikt = d; K.diktat = true; melde(); } }).catch(() => {});
};
const WEG = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
K.text = e => ({ rate_limited: 'Gerade zu viele Anfragen oder dein Limit ist erreicht. Probier es später noch mal.', session_expired: 'Du musst dich in Claude neu anmelden.', image_rejected: 'Mit einem der Fotos stimmt etwas nicht. Nimm JPG oder PNG.', images_unavailable: 'Fotos gehen hier nicht. Tipp den Text ein.', refused: 'Darauf antwortet Claude nicht.', invalid_json: 'Die Antwort kam unvollständig an. Versuch es noch mal.', empty_completion: 'Es kam keine Antwort. Versuch es noch mal.', prompt_too_large: 'Der Text ist zu lang.' }[e?.code] || (WEG.includes(e?.code) ? 'Claude ist hier nicht freigegeben.' : 'Das hat nicht geklappt. Versuch es gleich noch mal.'));
const fang = e => { if (WEG.includes(e?.code)) { K.an = false; sample = null; melde(); } if (e?.code === 'images_unavailable') { K.bilder = false; melde(); } throw e; };
K.frag = (p, o = {}) => sample ? sample(p, o).catch(fang) : Promise.reject({ code: 'not_granted' });
K.json = (p, o = {}) => sample ? sample.json(p, o).catch(fang) : Promise.reject({ code: 'not_granted' });

const TON = 'Du bist ein geduldiger Nachhilfelehrer für das Abitur in Schleswig-Holstein. Du duzt, schreibst einfaches Deutsch in kurzen Sätzen, ohne Überschriften, ohne Aufzählungszeichen und ohne Emojis. Formeln schreibst du als $…$ in LaTeX mit deutschem Komma ({,}).';
const nackt = K.nackt = h => String(h || '').replace(/<svg[\s\S]*?<\/svg>/g, '[Bild]').replace(/<br\s*\/?>/g, '\n').replace(/<\/(p|li|tr|h3|div)>/g, '\n').replace(/<\/t[dh]>/g, ' | ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
/* Erklärung zu einer Aufgabe, erscheint nach und nach in el */
K.erklaer = (el, was) => antworte(el, `${TON}\n\nErkläre diese Aufgabe so, dass sie beim nächsten Mal klappt. Höchstens 140 Wörter. Erst die Idee, dann ein kleines eigenes Beispiel. Wenn eine falsche Antwort angegeben ist, sag genau, wo der Denkfehler liegt.\n\n${was}`);
/* Rechnung vom Schmierblatt ansehen und die erste falsche Stelle finden */
K.rechnung = (el, was, bild) => antworte(el, `${TON}\n\nAuf dem Bild steht die handschriftliche Rechnung eines Schülers zu der Aufgabe unten. Lies sie genau. Finde die ERSTE Stelle, an der etwas nicht stimmt. Sag, in welcher Zeile sie steht, was dort steht und was der Denkfehler ist. Gib dann einen Hinweis, wie es ab dort weitergeht, aber verrate das Endergebnis nicht. Ist alles richtig bis dahin, sag das und nenne den nächsten Schritt. Was du nicht lesen kannst, sagst du offen. Höchstens 90 Wörter.\n\n${was}`, { images: [bild], cache: false });
async function antworte(el, frage, o = {}) {
  const ctl = new AbortController(); el.hidden = false; el.innerHTML = '<div class="ki"><p class="mut" data-w>Claude denkt nach …</p><div data-t></div><button class="sec" data-stopp>Stopp</button></div>';
  const t = E.$('[data-t]', el), w = E.$('[data-w]', el), s = E.$('[data-stopp]', el); s.onclick = () => ctl.abort();
  try {
    const r = await K.frag(frage, { ...o, signal: ctl.signal, onText: ({ text }) => { w.hidden = true; t.innerHTML = E.kiText(text); } });
    w.hidden = true; t.innerHTML = E.kiText(r.text);
  } catch (e) { w.hidden = e?.code === 'cancelled'; w.textContent = K.text(e); if (e?.text) t.innerHTML = E.kiText(e.text); }
  s.remove();
}
/* Kurze Schreibaufgabe prüfen */
K.miniPruef = (d, text, fach) => K.json(`${TON}\n\nBewerte die Antwort eines Schülers (${fach}, 13. Klasse) auf eine kurze Übungsaufgabe. Sei ehrlich und streng, aber freundlich. Lobe nichts, was nicht da ist.\n\nAufgabe: ${nackt(d.t)}\nKriterien:\n${d.krit.map((k, i) => `${i + 1}. ${k}`).join('\n')}\nMusterlösung (nur zur Orientierung, andere Lösungen sind auch richtig): ${nackt(d.ml)}\n\nAntwort des Schülers:\n"""${text.slice(0, 6000)}"""\n\nAntworte nur mit JSON: {"krit":[true oder false je Kriterium, ${d.krit.length} Stück],"gut":"ein Satz: was schon klappt","besser":"ein bis zwei Sätze: das Wichtigste, das fehlt oder falsch ist, auch Sprachfehler","version":"die Antwort des Schülers verbessert, so nah an seinem Text wie möglich"}`, { cache: false });
/* Ganze Prüfung korrigieren, Text oder Fotos der Handschrift */
K.korrigier = (p, teile, texte, bilder, fach) => K.json(`Du korrigierst eine Übungsklausur für das Abitur (${fach}, 13. Klasse, Schleswig-Holstein) wie eine erfahrene, faire Lehrkraft. ${bilder.length ? `Die Antworten stehen handschriftlich auf ${bilder.length} Fotos in der richtigen Reihenfolge. Lies sie genau. Was du nicht lesen kannst, sagst du und bewertest es nicht.` : ''}\nVergib Punkte nur für das, was wirklich dasteht. Ein anderer Weg oder ein anderes Ergebnis ist gleich viel wert, wenn es gut begründet ist.\n\n${(p.mat || []).map(m => `Material ${m.nr}: ${m.titel}. ${nackt(m.q)}\n${nackt(m.html)}`).join('\n\n').slice(0, 14000)}\n\n${teile.map(([k, a]) => `AUFGABE ${k}: ${nackt(a.t)}\nErwartungshorizont (Punkt und höchste Punktzahl):\n${a.eh.map((e, i) => `${i + 1}. ${e[0]} (${e[1]})`).join('\n')}\n${bilder.length ? '' : `Antwort des Schülers:\n"""${(texte[k] || '(keine Antwort)').slice(0, 16000)}"""`}`).join('\n\n')}\n\nAntworte nur mit JSON: {"aufgaben":[${teile.map(([k, a]) => `{"punkte":[${a.eh.length} ganze Zahlen, je Punkt des Erwartungshorizonts zu Aufgabe ${k}],"kommentar":"zwei bis drei Sätze, duzend, mit einer konkreten Stelle"}`).join(',')}],"sprache":"ein bis zwei Sätze zu Ausdruck, Rechtschreibung, Zitieren","naechstes":["drei konkrete Dinge, die am meisten Punkte bringen"]}`, { modelTier: 'complex', cache: false, ...(bilder.length ? { images: bilder } : {}) });
/* Mündliche Prüfung: Claude fragt nach */
const regeln = s => `Du spielst den Prüfer in einer mündlichen Übungsprüfung im Fach Geschichte (Abitur, grundlegendes Niveau, Schleswig-Holstein). Du bist freundlich, genau und stellst immer nur EINE Frage in höchstens zwei Sätzen. Du siezt. Du greifst auf, was der Prüfling gesagt hat: Wenn etwas falsch oder ungenau war, fragst du genau dort nach, ohne die Lösung zu verraten. Geh nach und nach von Aufgabe 1 zu Aufgabe 2 und zu Verbindungen und Urteilen. Keine Bewertung zwischendurch, keine Emojis.\n\nAufgabe 1: ${nackt(s.a1.t)}\nQuelle: ${nackt(s.a1.q)}\n${nackt(s.a1.html)}\nErwartet: ${s.a1.eh.join('; ')}\nAufgabe 2: ${nackt(s.a2.t)}\nErwartet: ${s.a2.eh.join('; ')}\nMögliche Nachfragen: ${s.fragen.map(f => f[0]).join(' ')}`;
K.prueferFrage = (s, verlauf, signal, onText) => K.frag([{ role: 'user', content: regeln(s) }, ...verlauf.map(v => ({ role: v.w === 'p' ? 'assistant' : 'user', content: v.t }))].concat(verlauf.length && verlauf[verlauf.length - 1].w === 'p' ? [{ role: 'user', content: '(Der Prüfling schweigt.)' }] : []), { cache: false, signal, onText });
K.prueferUrteil = (s, verlauf) => K.json([{ role: 'user', content: `${regeln(s)}\n\nDie Prüfung ist vorbei. Hier ist der Verlauf:\n${verlauf.map(v => (v.w === 'p' ? 'PRÜFER: ' : 'PRÜFLING: ') + v.t).join('\n').slice(0, 24000)}\n\nBewerte jetzt ehrlich wie eine Lehrkraft. Antworte nur mit JSON: {"punkte":Notenpunkte 0 bis 15,"gut":"ein bis zwei Sätze","fehler":["falsche oder fehlende Fakten, je ein Satz mit der richtigen Information, höchstens vier"],"tipp":"ein konkreter Tipp für das nächste Mal"}. Duze im Feedback.` }], { modelTier: 'complex', cache: false });
/* Neue Prüfung zu einem Wunschthema */
K.neuePruefung = (f, thema) => K.json(f === 'geschichte'
  ? `Erstelle eine mündliche Übungsprüfung Geschichte (Abitur Schleswig-Holstein, grundlegendes Niveau) zum Wunsch: "${thema.slice(0, 200)}". Zwei Aufgaben aus verschiedenen Epochen (vor 1914 und Weimar oder Nationalsozialismus). Aufgabe 1 hat eine kurze Quelle. Nutze nur eine echte, sicher überlieferte, gemeinfreie Quelle mit genauer Angabe. Wenn du dir beim Wortlaut nicht ganz sicher bist, gib den Inhalt in eigenen Worten wieder und schreibe das dazu. NS-Texte nur sehr kurz und kritisch eingeordnet.\nNur JSON: {"titel":"","a1":{"t":"Aufgabe mit Operator","q":"Quellenangabe","html":"Quellentext als reiner Text","eh":["5 Erwartungen"],"ml":"Musterantwort, 110 bis 150 Wörter, gesprochenes Deutsch"},"a2":{"t":"","eh":["5"],"ml":""},"fragen":[["Nachfrage","Musterantwort in ein bis zwei Sätzen"], insgesamt 6]}`
  : f === 'wipo'
    ? `Erstelle eine Übungsklausur WiPo (Abitur Schleswig-Holstein, erhöhtes Niveau) zum Thema: "${thema.slice(0, 200)}". Aufgabe 1: Vorwissen ohne Material (30 BE). Aufgabe 2: Analyse der Materialien (40 BE). Aufgabe 3: Beurteilen mit Sachurteil und Werturteil (30 BE). Material: M1 ein selbst geschriebener Kommentar (180 bis 260 Wörter) mit klarer These, Gegenargument und sprachlichen Mitteln, Autor und Zeitung erfunden. M2 eine kleine Tabelle oder ein zweiter kurzer Text. Zahlen nur, wenn du sicher bist, sonst als erfundenes Beispiel kennzeichnen.\nNur JSON: {"titel":"","thema":"","mat":[{"nr":"M1","titel":"","q":"Quellenangabe","text":"Absätze durch Leerzeile getrennt"},{"nr":"M2","titel":"","q":"","text":"","tabelle":[["Kopf","Kopf"],["Zelle","Zelle"]]}],"a1":{"t":"","eh":[["Erwartung",Punkte], Summe 30],"ml":"Musterlösung 150 bis 200 Wörter"},"a2":{"t":"","eh":[Summe 40],"ml":"180 bis 240 Wörter"},"a3":{"t":"","eh":[Summe 30],"ml":"160 bis 220 Wörter"}}`
    : `Erstelle eine Übungsklausur Deutsch (Abitur Schleswig-Holstein, erhöhtes Niveau): Sachtext analysieren und erörtern, Thema: "${thema.slice(0, 200)}". Schreibe dafür selbst einen Kommentar (230 bis 300 Wörter) mit klarer These, Zugeständnis und mindestens sechs sprachlichen Mitteln, Autor und Zeitung erfunden.\nNur JSON: {"titel":"","thema":"","mat":[{"nr":"Text","titel":"","q":"Quellenangabe","text":"Absätze durch Leerzeile getrennt"}],"a1":{"t":"Analyse-Aufgabe","eh":[["Erwartung",Punkte], Summe 40],"ml":"Musterlösung 180 bis 240 Wörter"},"a2":{"t":"Erörterungs-Aufgabe","eh":[Summe 60],"ml":"200 bis 260 Wörter"}}`, { modelTier: 'complex', cache: false });

/* Lernkarten aus einer Mitschrift, Text oder Fotos */
K.karten = (fach, titel, text, bilder) => K.json(`Du machst aus Unterrichtsmaterial Lernkarten für einen Abiturienten (${fach}, 13. Klasse, Schleswig-Holstein). ${titel ? `Thema: ${titel.slice(0, 150)}. ` : ''}${bilder.length ? `Das Material steht auf ${bilder.length === 1 ? "einem Foto" : bilder.length + " Fotos"} (Arbeitsblätter oder Handschrift). ` : ''}${text ? `Text:\n"""${text.slice(0, 40000)}"""\n` : ''}\nWichtig: Handschriftliche Mitschriften können Fehler enthalten. Prüfe jede Aussage. Stimmt etwas nicht, schreib auf die Karte die richtige Fassung und nenne die Korrektur unter "achtung". Was du nicht lesen kannst oder nicht sicher weißt, lässt du weg und erwähnst es dort. Gedruckter Text auf Arbeitsblättern gilt als richtig.\n\nSchreib 6 bis 14 Karten, die zusammen alles Wichtige abdecken: erst Begriffe und Daten, dann Ursachen, Folgen, Zusammenhänge, am Ende ein bis zwei Urteilsfragen. Fragen kurz und eindeutig, Antworten ein bis drei einfache Sätze. Formeln als $…$ in LaTeX.\n\nNur JSON: {"titel":"kurzer Name des Themas","karten":[["Frage","Antwort"]],"achtung":["Korrektur oder Hinweis, höchstens fünf"]}`, { modelTier: 'complex', cache: false, ...(bilder.length ? { images: bilder } : {}) });

/* ---------- Vorlesen und Diktieren ---------- */
E.sprich = text => {
  if (tts) return tts.speak(text.slice(0, 1900), { language: 'de', voice: 'rounded' }).catch(e => { if (e?.code === 'not_granted') { tts = null; K.vorlesen = 'speechSynthesis' in G; melde(); } });
  if (!('speechSynthesis' in G)) return Promise.resolve();
  return new Promise(r => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; const v = speechSynthesis.getVoices().find(x => x.lang?.startsWith('de')); if (v) u.voice = v; u.onend = u.onerror = () => r(); speechSynthesis.speak(u); });
};
E.still = () => { try { tts?.stop(); G.speechSynthesis?.cancel(); } catch (e) { /* war schon still */ } };
/* Mikrofonknopf für ein Textfeld */
E.mikro = (knopf, feld) => {
  let an = false, vor = '', ab = [];
  const setz = x => { an = x; knopf.setAttribute('aria-pressed', x); knopf.style.background = x ? 'var(--sun)' : ''; knopf.style.color = x ? 'var(--dunkel)' : ''; };
  knopf.onclick = () => {
    if (an) { dikt?.stop().catch(() => {}); return; }
    E.still(); vor = feld.value ? feld.value.replace(/\s*$/, ' ') : ''; const p = dikt.start();
    ab.forEach(f => f?.()); ab = [dikt.onPartial(({ text }) => { feld.value = vor + text; }), dikt.onFinal(({ text }) => { vor += text.trim() + ' '; feld.value = vor; feld.dispatchEvent(new Event('input', { bubbles: true })); }), dikt.onState(({ state }) => { if (!knopf.isConnected) return; setz(state === 'listening'); })];
    p.then(() => setz(true)).catch(e => { setz(false); if (e?.code === 'not_granted') { K.diktat = false; knopf.hidden = true; } });
  };
  return () => { if (an) dikt?.stop().catch(() => {}); ab.forEach(f => f?.()); };
};
})(window);
