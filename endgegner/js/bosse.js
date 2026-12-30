// Endgegner – die vier Gegner als SVG, selbst entworfen. laune: 0 überheblich, 1 genervt, 2 nervös, 3 Panik, 4 besiegt, 5 getroffen
(function (G) {
'use strict';
const E = G.EG = G.EG || {};
const T = '#1b2230';
const l = (d, w = 3, f = 'none', c = T) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const k = (x, y, r, f = T, z = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${z}/>`;
/* Gesicht: Mitte x,y; a = halber Augenabstand; haut = Farbe der Lider */
function gesicht(x, y, a, laune, haut, o = {}) {
  const L = x - a, R = x + a; let s = '';
  const mund = o.mund === undefined ? 17 : o.mund, my = y + mund;
  if (!o.keineAugen) {
    if (laune === 0) s += k(L, y, 5, '#fff') + k(R, y, 5, '#fff') + k(L + 1.4, y + 1, 2.9) + k(R + 1.4, y + 1, 2.9) + `<path d="M${L - 6.5} ${y - 6.5}h13v6h-13zM${R - 6.5} ${y - 6.5}h13v6h-13z" fill="${haut}"/>` + l(`M${L - 6} ${y - .5}h12M${R - 6} ${y - .5}h12`, 2.6);
    else if (laune === 1) s += k(L, y, 3.6) + k(R, y, 3.6);
    else if (laune === 2) s += k(L, y, 6.4, '#fff', `stroke="${T}" stroke-width="2"`) + k(R, y, 6.4, '#fff', `stroke="${T}" stroke-width="2"`) + k(L + 2, y + 1.4, 2.6) + k(R + 2, y + 1.4, 2.6);
    else if (laune === 3) s += k(L, y, 8, '#fff', `stroke="${T}" stroke-width="2.2"`) + k(R, y, 8, '#fff', `stroke="${T}" stroke-width="2.2"`) + k(L, y, 2) + k(R, y, 2);
    else if (laune === 4) s += l(`M${L - 4} ${y - 4}l8 8m0-8l-8 8M${R - 4} ${y - 4}l8 8m0-8l-8 8`, 3);
    else s += l(`M${L - 5} ${y - 5}l8 5l-8 5M${R + 5} ${y - 5}l-8 5l8 5`, 3);
  }
  const b = o.braue || T, bw = o.brauew || 3.2, by = y - (o.brauey || 13);
  s += laune === 0 ? l(`M${L - 6} ${by + 2}q6-3 12 0M${R - 6} ${by - 3}q6-5 12-1`, bw, 'none', b) : laune === 1 ? l(`M${L - 6} ${by - 1}l12 5M${R + 6} ${by - 1}l-12 5`, bw, 'none', b) : laune === 2 ? l(`M${L - 6} ${by + 1}l11-4M${R + 6} ${by + 1}l-11-4`, bw, 'none', b) : laune === 3 ? l(`M${L - 7} ${by - 2}l12-6M${R + 7} ${by - 2}l-12-6`, bw, 'none', b) : laune === 4 ? l(`M${L - 6} ${by + 3}l12-2M${R + 6} ${by + 3}l-12-2`, bw, 'none', b) : l(`M${L - 6} ${by - 4}l12 4M${R + 6} ${by - 4}l-12 4`, bw, 'none', b);
  if (!o.keinMund) s += laune === 0 ? l(`M${x - 8} ${my}q9 6 17-3`, 3) : laune === 1 ? l(`M${x - 8} ${my + 2}q8-4 16 0`, 3) : laune === 2 ? l(`M${x - 10} ${my}q3.3-4 6.6 0t6.6 0t6.6 0`, 2.8) : laune === 3 ? `<ellipse cx="${x}" cy="${my + 2}" rx="7" ry="8" fill="${T}"/><path d="M${x - 4.5} ${my + 6}q4.5-4 9 0q-4.5 5-9 0" fill="#e5637a"/>` : laune === 4 ? l(`M${x - 8} ${my + 2}q8-5 16 0`, 3) + `<path d="M${x + 1} ${my}q1 9 6 6q3-2 0-6z" fill="#e5637a"/>` : `<ellipse cx="${x}" cy="${my + 1}" rx="5" ry="6" fill="${T}"/>`;
  return s;
}
const tropfen = (x, y, g = 1) => `<path d="M${x} ${y}q${-5 * g} ${8 * g} 0 ${10 * g}q${5 * g} ${-2 * g} 0 ${-10 * g}z" fill="#58b7ee" stroke="#fff" stroke-width="1"/>`;
const schweiss = (la, a, b) => la === 2 ? tropfen(...a) : la === 3 ? tropfen(...a) + tropfen(...b, 1.15) : '';
const fahne = (x, y) => `<g class="fahne">${l(`M${x} ${y}V${y - 46}`, 3.4, 'none', '#8b6b43')}<path d="M${x} ${y - 46}q9-5 17 0t15 0v19q-7 4-15 0t-17 0z" fill="#fff" stroke="${T}" stroke-width="2"/></g>`;
const clip = (id, form) => `<clipPath id="bk-${id}">${form}</clipPath>`;
const FIG = {
  wipo(la) { const c = '#b8a6f7', d = '#9a84e6';
    const k0 = 'd="M60 22C90 22 101 50 104 82C106 112 92 126 60 126C28 126 14 112 16 82C19 50 30 22 60 22Z"';
    return clip('w', `<path ${k0}/>`) + `<path ${k0} fill="${c}"/><path clip-path="url(#bk-w)" d="M90 40c14 32 16 70-12 90h40V40z" fill="${d}" opacity=".5"/>`
      + k(60, 14, 12, '#5b479f') + `<path d="M24 60C22 32 42 20 60 20S98 32 96 60C90 44 76 38 60 38S30 44 24 60Z" fill="#5b479f"/>${l('M52 11q8-6 15 1', 2, 'none', '#8a76d0')}`
      + gesicht(60, 62, 14, la, c)
      + [[30, 88], [37, 93], [45, 96.5], [54, 98.5], [63, 98.5], [72, 97], [80, 93.5], [87, 88.5]].map(([x, y]) => k(x, y, 4.3, '#fff', 'stroke="#d9d0f5" stroke-width="1"')).join('')
      + (la === 4 ? fahne(100, 118) : `<g transform="translate(${la === 0 ? 0 : 1} ${la === 0 ? 0 : 6}) rotate(${la === 0 ? 14 : 28} 100 88)">${l('M104 78v14', 6, 'none', '#8b4a2b')}${k(104, 73, 6.5, '#a9623d')}<rect x="91" y="91" width="26" height="9" rx="3" fill="#d7263d"/></g>`)
      + `<g transform="rotate(-9 54 113)" opacity="${la === 4 ? .35 : 1}"><rect x="34" y="104.500" width="42" height="15" rx="3.500" fill="none" stroke="#d7263d" stroke-width="2.4"/><text x="55" y="116" text-anchor="middle" font-size="11.500" font-weight="800" letter-spacing="1" fill="#d7263d" font-family="Figtree,system-ui,sans-serif">VETO</text></g>`
      + schweiss(la, [96, 44], [22, 40]); },
  deutsch(la) { const c = '#ffa48f', d = '#ee8169'; const n = 11;
    return clip('d', '<ellipse cx="60" cy="76" rx="38" ry="50"/>') + `<ellipse cx="60" cy="76" rx="38" ry="50" fill="${c}"/><path clip-path="url(#bk-d)" d="M84 38c16 32 12 70-14 92h40V30z" fill="${d}" opacity=".5"/>`
      + `<path d="M24 60c-5-26 14-38 36-37c22-1 41 11 36 37c-4-14-10-18-16-22c-12 6-30 6-40 0c-7 4-12 10-16 22z" fill="#7a4030"/>${k(24, 60, 6, '#7a4030')}${k(96, 60, 6, '#7a4030')}${k(22, 70, 4.6, '#7a4030')}${k(98, 70, 4.6, '#7a4030')}`
      + `<g transform="rotate(${la === 4 ? 24 : 8} 92 46)">${l('M88 58L104 6', 2.4, 'none', '#6b4a2f')}<path d="M104 6c13 8 8 26-9 37c-6-13-3-29 9-37z" fill="#fff7e0" stroke="#d9c89a" stroke-width="1.6"/>${l('M96 38L103 14', 1.6, 'none', '#d9c89a')}</g>`
      + gesicht(60, 58, 13, la, c, { mund: 21 })
      + `<path d="M60 70c-5-4-12-2-15 2c-3 3-8 2-9-2c-2 8 6 12 13 9c5-1 9-4 11-7c2 3 6 6 11 7c7 3 15-1 13-9c-1 4-6 5-9 2c-3-4-10-6-15-2z" fill="#7a4030"/>`
      + [0, 10, 1, 9, 2, 8, 3, 7, 4, 6, 5].map(i => { const a = Math.PI * (i / (n - 1)); return k(60 - Math.cos(a) * 36, 96 + Math.sin(a) * 9, 8.4, '#fff', 'stroke="#ead9d2" stroke-width="1.6"'); }).join('')
      + (la === 4 ? fahne(102, 122) : '') + schweiss(la, [30, 34], [94, 32]); },
  mathe(la) { const c = '#5ecfc0', d = '#37a99a'; const brille = la < 2 || la === 5;
    return `<path d="M94 34C94 12 62 8 60 42L58 92C57 126 26 128 26 104" fill="none" stroke="${c}" stroke-width="27" stroke-linecap="round"/><ellipse cx="60" cy="72" rx="33" ry="36" fill="${c}"/>${clip('m', '<ellipse cx="60" cy="72" rx="33" ry="36"/>')}<path clip-path="url(#bk-m)" d="M80 40c14 24 8 54-14 72h40V36z" fill="${d}" opacity=".45"/>`
      + `<g transform="translate(${la === 4 ? 4 : 0} ${la === 3 ? -6 : la === 4 ? 4 : 0}) rotate(${la === 4 ? 24 : 7} 78 20)"><path d="M56 20C56 4 66-1 77 4C89-1 99 5 99 20Z" fill="#2b3550"/><path d="M56 14.500h43v6.500h-43z" fill="#ffc21a"/><ellipse cx="77.500" cy="22" rx="32" ry="5.600" fill="#222b42"/></g>`
      + gesicht(60, 66, 13, la, c, { keineAugen: brille, brauey: 14, mund: la === 2 ? 30 : 20 })
      + (brille ? `<path d="M39 60h42v5c0 8-5 11-10 11s-9-4-11-10c-2 6-6 10-11 10s-10-3-10-11z" fill="${T}"/>${l('M44 64l5 5M66 64l5 5', 2, 'none', '#7f8aa6')}${l('M39 61l-8-2M81 61l8-2', 2.4)}` : la === 2 ? `<path d="M41 75h38v3c0 5-4 8-8.500 8s-8-3-10.500-8c-2 5-5.500 8-10 8s-9-3-9-8z" fill="${T}"/>${l('M46 78l3 3M66 78l3 3', 1.800, 'none', '#7f8aa6')}` : la === 3 ? `<g transform="rotate(28 88 86)"><path d="M74 86h30v3c0 4-3 6-7 6s-6-2-8-6c-2 4-4 6-8 6s-7-2-7-6z" fill="${T}"/></g>` : '')
      + (la === 4 ? fahne(100, 120) : l('M88 82q14 2 12 14M32 84q-12 4-11-8', 4.600, 'none', d)) + schweiss(la, [30, 44], [94, 54]); },
  geschichte(la) { const c = '#e9b872', d = '#cf9a4f'; const blatt = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="3.800" transform="rotate(${r} ${x} ${y})" fill="#4f9d69"/>`;
    return clip('g', '<circle cx="60" cy="76" r="47"/>') + `<circle cx="60" cy="76" r="47" fill="${c}"/><path clip-path="url(#bk-g)" d="M88 34c16 34 8 70-20 94h44V30z" fill="${d}" opacity=".45"/>`
      + `<path d="M20 74c2 6 8 8 12 5c6-4 14-3 18 0c5 4 15 4 20 0c4-3 12-4 18 0c4 3 10 1 12-5c6 26-6 40-14 44c-2 6-10 6-13 3c-4 6-16 6-20 0c-4 5-13 3-14-3c-10-4-24-18-19-44z" fill="#fff"/>${l('M38 96q3 8 1 14M60 98q-2 9 1 16M82 96q-2 8 0 14', 2, 'none', '#e2ddd2')}`
      + gesicht(60, 58, 15, la, c, { mund: 22, braue: '#fff', brauew: 5.500, brauey: 15 })
      + `<g fill="none" stroke="#6b4a2f" stroke-width="2.600"><circle cx="45" cy="58" r="11.500"/><circle cx="75" cy="58" r="11.500"/><path d="M56.500 57q3.500-3 7 0"/></g>`
      + blatt(27, 42, -62) + blatt(31, 33, -34) + blatt(39, 28, -44) + blatt(44, 21, -14) + blatt(53, 21, -24) + blatt(93, 42, 62) + blatt(89, 33, 34) + blatt(81, 28, 44) + blatt(76, 21, 14) + blatt(67, 21, 24) + k(60, 20, 3.200, '#ffc21a')
      + (la === 4 ? fahne(104, 120) : `${l('M96 88q8 10 4 18', 1.800, 'none', '#a07a2c')}${k(98, 112, 9.500, '#ffd65c', 'stroke="#a07a2c" stroke-width="2.200"')}${l('M98 107v5l4 2', 2)}`) + schweiss(la, [102, 48], [16, 56]); }
};
/* Bild eines Gegners. o.klein: ohne Titel für Bildschirmleser */
let nr = 0; // eigene ID je Bild, sonst greift die Maske eines versteckten Bildes
E.boss = (f, laune = 0, o = {}) => `<svg class="boss ${o.kl || ''}" viewBox="-6 -10 146 144" ${o.titel ? `role="img" aria-label="${E.faecher[f].boss}"` : 'aria-hidden="true"'}><g class="koerper">${FIG[f](laune).replace(/bk-(\w)/g, `bk-$1${++nr}`)}</g></svg>`;
E.spruch = {
  wipo: [['Ich lege Veto ein. Gegen deine Pause.', 'Bilateral betrachtet: Du verlierst.', 'Ich habe schon ganze Sicherheitsräte blockiert.', 'Ohne mich geht hier gar nichts.', 'Dein Antrag ist abgelehnt.', 'Ich vertage dich auf 2031.', 'Nett. Und wo ist dein Werturteil?', 'Bei mir zählt nur Einstimmigkeit.'], ['Das war nicht abgestimmt.', 'Ich fordere eine Sondersitzung.', 'Dein Argument hatte ein Kriterium. Unerhört.', 'Das kommt ins Protokoll.', 'Wer hat dir das Hexagon erklärt?', 'Ich bitte um Ruhe im Plenum.', 'Das war ein Sachurteil. Ein gutes sogar.', 'Moment, die Mehrheit kippt.'], ['Können wir verhandeln?', 'Ich biete einen Waffenstillstand.', 'Mein Stempel klemmt.', 'Vielleicht ein Kompromiss?', 'Meine Koalition bröckelt.', 'Ich brauche Blauhelme. Viele.', 'Könnten wir das vertagen?', 'Ein Handelsabkommen gegen Gnade?'], ['Sanktionen! Irgendwer! Schnell!', 'Ich ziehe mein Veto zurück!', 'Mein letztes Vetorecht. Bitte.', 'Ich trete zurück! Fast!', 'Wo ist die UNO, wenn man sie braucht?', 'Negativer Frieden reicht mir völlig!', 'Misstrauensvotum! Gegen mich!', 'Notstand! Das ist ein Notstand!'], ['Einstimmig beschlossen: Du hast gewonnen.']],
  deutsch: [['Du hättest früher anfangen können.', 'Wäre ich du, ich gäbe auf.', 'Man sagt, ich sei unbesiegbar.', 'Hättest du doch gelesen.', 'Dein Satz sucht noch sein Verb.', 'Ich wäre beeindruckt. Wäre.', 'Kein Zitat ohne Zeilenangabe.', 'Dir fehlt die Einleitung. Und der Mut.'], ['Das wäre fast falsch gewesen.', 'Ein Beleg mit Wirkung? Frechheit.', 'Er behauptet, er habe gelernt.', 'Das saß. Stilistisch gesehen.', 'Du zitierst ja. Mit Zeile.', 'Eine Antithese? Von dir?', 'Das Komma stand richtig. Verdächtig.', 'Ich bin nicht getroffen. Ich bin berührt.'], ['Könnte ich bitte kurz nachdenken?', 'Mir fehlen die Nebensätze.', 'Ich hätte da eine Bitte.', 'Dürfte ich einen Absatz machen?', 'Meine Feder tropft.', 'Ich würde gern umblättern.', 'Mein Schnurrbart verliert die Form.', 'Könnten wir beim Konjunktiv bleiben?'], ['Meine Metaphern! Sie bröckeln!', 'Komma! Punkt! Hilfe!', 'O wäre ich doch ein Hauptsatz!', 'Ich bin nur noch eine Randnotiz!', 'Gnade! Im Imperativ!', 'Mein Schlussteil naht!', 'Streich mich nicht! Bitte!', 'Alles, nur keine Inhaltsangabe!'], ['Er gab auf. Indikativ.']],
  mathe: [['Ich kenne deinen Grenzwert, Kleiner.', 'Meine Fläche. Meine Regeln.', 'Du vergisst eh das plus C.', 'Ohne Taschenrechner wird das eng.', 'Ich bin bestimmt. Du bist unbestimmt.', 'Zeig mal deinen Rechenweg. Ich warte.', 'Ich bin stetig. Stetig überlegen.', 'Vorzeichen sind meine Spezialität.'], ['Zufall. Reine Binomialverteilung.', 'Du leitest dir da was ab.', 'Meine Steigung wird negativ.', 'Das war doch geraten. Oder?', 'Hm. Die Probe stimmt.', 'Dein Wendepunkt gefällt mir nicht.', 'Dafür gibt es höchstens Teilpunkte.', 'Moment. Das rechne ich nach.'], ['Ich nähere mich der Null.', 'Wer hat dir die Kettenregel verraten?', 'Meine Sonnenbrille rutscht.', 'Meine Fläche schrumpft.', 'Können wir runden? Zu meinen Gunsten?', 'Ich brauche kurz eine Stammfunktion.', 'Mein Hut sitzt schief. Wie mein Graph.', 'Das hatte ich anders ausgerechnet.'], ['Nicht ausklammern! Bitte!', 'Ich konvergiere!', 'Das ist mein letzter Tiefpunkt.', 'Ich gehe gegen null!', 'Klammer zu! Klammer zu!', 'Meine Obergrenze! Sie sinkt!', 'Das ist keine Lösung! Doch. Leider.', 'Ich falle monoton!'], ['Ergebnis: null. Mit Probe.']],
  geschichte: [['Ich war schon alt, als Athen jung war.', 'Wer die Vergangenheit nicht kennt, fällt bei mir durch.', 'Früher wurde noch gepaukt.', 'Zu meiner Zeit lernte man das auf Latein.', 'Erst einordnen, dann meinen.', 'Ich habe Epochen kommen und gehen sehen.', 'Dein Wissen reicht bis vorgestern.', 'Erst die Quelle, dann die Meinung.'], ['Diese Jahreszahl war ein Glückstreffer.', 'Quellenkritisch betrachtet: hm.', 'Restauration jetzt!', 'Historisch betrachtet: nicht schlecht.', 'Du kennst den Kontext? Soso.', 'Eine Zäsur. In deiner Leistung.', 'Das muss ich nachschlagen.', 'Wer hat dir das überliefert?'], ['Die Geschichte wiederholt sich. Hoffentlich.', 'Mein Bart wird grau. Grauer.', 'Können wir über 1815 reden?', 'Meine Taschenuhr läuft rückwärts.', 'Nennen wir es Kompromissfrieden.', 'Früher war ich schneller.', 'Das war vor meiner Zeit. Behaupte ich.', 'Ich bitte um etwas Restauration.'], ['Revolution! Schon wieder!', 'Ich dankte schon einmal ab!', 'Mein Lorbeer welkt!', 'Ich gehe ins Exil!', 'Das ist mein Waterloo!', 'Bringt mich ins Archiv!', 'Mein Zeitalter endet!', 'Wiener Kongress! Rettet mich!'], ['Das geht in die Geschichte ein. Glückwunsch.']]
};
})(typeof window !== 'undefined' ? window : globalThis);
