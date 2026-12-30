// Endgegner – Welche Studiengänge und Wege gab es zuletzt mit welchem Schnitt? n: letzte Zusage nach Note (0 = ohne NC), Stand Dezember 2026.
(function (G) {
const E = G.EG = G.EG || {};
const U = 'Uni Hamburg, Winter 2026/27', H = 'HAW Hamburg, Hauptverfahren 2025, laut Studis Online ohne Gewähr', K = 'Uni Kiel, Winter 2026/27', KH = 'HAW Kiel, laut Studis Online ohne Gewähr';
E.tueren = [
  { t: 'Betriebswirtschaftslehre', w: K, n: 0, z: 'Ohne NC, Start im Sommer oder Winter' }, { t: 'Wirtschaftsinformatik', w: K, n: 0, z: 'Ohne NC' }, { t: 'Informatik', w: K, n: 0, z: 'Ohne NC, Einschreibung zuletzt bis 30. September' },
  { t: 'Betriebswirtschaftslehre', w: KH, n: 0, z: 'Zuletzt bekamen alle einen Platz' }, { t: 'Wirtschaftsinformatik', w: KH, n: 0, z: 'Zuletzt bekamen alle einen Platz' },
  { t: 'Mathematik und Wirtschaftsmathematik', w: U, n: 0 },
  { t: 'Informatik', w: U, n: 2.8 }, { t: 'Software-System-Entwicklung', w: U, n: 2.8 }, { t: 'Sozialökonomie', w: U, n: 2.7 }, { t: 'Volkswirtschaftslehre', w: U, n: 2.5 },
  { t: 'Mensch-Computer-Interaktion', w: U, n: 2.2 }, { t: 'Wirtschaftsinformatik', w: U, n: 2.1 }, { t: 'Wirtschaftsingenieurwesen', w: U, n: 2.1 }, { t: 'Betriebswirtschaftslehre', w: U, n: 2.0 },
  { t: 'Informatik Technischer Systeme', w: H, n: 0, z: 'Zuletzt alle zugelassen, Start im Sommersemester' }, { t: 'Angewandte Informatik', w: H, n: 2.5 }, { t: 'Logistik/Technische BWL', w: H, n: 2.5 }, { t: 'Medieninformatik', w: H, n: 2.4 }, { t: 'Marketing/Technische BWL', w: H, n: 2.2 }, { t: 'Wirtschaftsinformatik', w: H, n: 2.2 }, { t: 'International Business', w: H, n: 2.1 }
];
/* Ohne festen Schnitt */
E.wege = [
  { t: 'Studienintegrierende Ausbildung an der BHH Hamburg', d: 'Abitur und ein Vertrag mit einem Betrieb, keine Note vorgeschrieben. In 8 Semestern Ausbildung und Bachelor, zum Beispiel als Fachinformatiker für Daten- und Prozessanalyse.' },
  { t: 'Duales Studium an der Nordakademie', d: 'Abitur oder Fachhochschulreife, Online-Auswahltest und ein Vertrag mit einem Unternehmen. Bewerbungen für 2027 laufen schon.' }
];
})(typeof window !== 'undefined' ? window : globalThis);
