/* =====================================================================
   TSC GAMES · "IL PIÙ GRANDE..."  —  DATI DELLA PUNTATA
   Qui si cambiano testi, scelte e foto senza toccare il codice.

   FOTO DEI QUADRANTI  → cartella  foto/    nome file = slot  (es. foto/is_lorenzo.jpg)
   SPRITE SUL COURT    → cartella  sprite/  nome file = slot  (es. sprite/is_lorenzo.png, PNG ritagliato)
   Estensioni accettate: .jpg .jpeg .png .webp — se il file non c'è compare un segnaposto.
   Se lo sprite non c'è, sul court va la figurina con la foto del quadrante.

   volto: [x, y] in percentuale = punto della foto da tenere inquadrato.
   ===================================================================== */
window.TSC = {
  canaleLive: "theswishclub",      // canale Twitch letto dal pulsante "TSC LIVE"
  canale: "",                      // canale da collegare da solo all'apertura (oppure apri la pagina con ?canale=nomecanale)
  prefisso: "IL PIÙ GRANDE...",

  // comando in chat e posizione: !1 alto-sx · !2 alto-dx · !3 basso-dx · !4 basso-sx
  host: {
    lorenzo:  { nome: "LORENZO",  cmd: 1 },
    prof:     { nome: "IL PROF",  cmd: 2 },
    pasquale: { nome: "PASQUALE", cmd: 3 },
    editor:   { nome: "EDITOR",   cmd: 4 }
  },

  categorie: [
    /* ------------------------------------------------------------ 1 */
    {
      id: "sottovalutato", titolo: "SOTTOVALUTATO", corto: "SOTTOVALUTATO", campo: [-9, 6],
      scelte: {
        lorenzo:  { slot: "sv_lorenzo",  nome: "BEN WALLACE",    tag: "DETROIT PISTONS",
                    titolo: "MAI SCELTO, QUATTRO VOLTE DPOY",
                    riga: "4× DPOY · 18 PTS e 22 REB in Gara 5 delle Finals 2004",
                    numero: 3,  colori: ["#006BB6", "#ED174C"] },
        prof:     { slot: "sv_prof",     nome: "KYRIE IRVING",   tag: "CLEVELAND · FINALS 2016",
                    titolo: "IL TIRO DEL 2016",
                    riga: "27.1 PTS nelle Finals · 41 in Gara 5 · 26 in Gara 7",
                    numero: 2,  colori: ["#860038", "#041E42"] },
        pasquale: { slot: "sv_pasquale", nome: "TIM DUNCAN",     tag: "SAN ANTONIO SPURS",
                    titolo: "LA QUASI QUADRUPLA DOPPIA",
                    riga: "21 PTS · 20 REB · 10 AST · 8 BLK in Gara 6 Finals 2003",
                    numero: 21, colori: ["#000000", "#C4CED4"] },
        editor:   { slot: "sv_editor",   nome: "DRAYMOND GREEN", tag: "GOLDEN STATE WARRIORS",
                    titolo: "IL MOTORE DELLA DINASTIA",
                    riga: "32 PTS · 15 REB · 9 AST in Gara 7 delle Finals 2016",
                    numero: 23, colori: ["#006BB6", "#FDB927"] }
      }
    },
    /* ------------------------------------------------------------ 2 */
    {
      id: "isola", titolo: "DA SOLO SULL'ISOLA", corto: "DA SOLO SULL'ISOLA", campo: [21, 4],
      scelte: {
        lorenzo:  { slot: "is_lorenzo",  nome: "JIMMY BUTLER",   tag: "MIAMI HEAT · PLAYOFF 2023",
                    titolo: "56 PUNTI AI BUCKS",
                    riga: "56 PTS in Gara 4 · 37.6 di media contro i Bucks n.1",
                    numero: 22, colori: ["#98002E", "#000000"] },
        prof:     { slot: "is_prof",     nome: "ALLEN IVERSON",  tag: "PHILADELPHIA · FINALS 2001 VS LAKERS",
                    titolo: "IVERSON CONTRO I LAKERS",
                    riga: "35.6 PTS in 47.4 minuti nelle Finals · 48 in Gara 1",
                    numero: 3,  colori: ["#000000", "#ED174C"] },
        pasquale: { slot: "is_pasquale", nome: "JIMMY BUTLER",   tag: "MIAMI HEAT · PLAYOFF 2023",
                    titolo: "DA N.8 ALLE FINALS",
                    riga: "26.9 PTS · 6.5 REB · 5.9 AST: da n.8 alle Finals",
                    numero: 22, colori: ["#000000", "#98002E"] },
        editor:   { slot: "is_editor",   nome: "DAMIAN LILLARD", tag: "PORTLAND · PLAYOFF 2019",
                    titolo: "CIAO CIAO OKLAHOMA CITY",
                    riga: "50 PTS · 10 triple · sirena da 11 metri in Gara 5",
                    numero: 0,  colori: ["#E03A3E", "#000000"] }
      }
    },
    /* ------------------------------------------------------------ 3 */
    {
      id: "postseason", titolo: "POSTSEASON", corto: "POSTSEASON", campo: [-19, 28],
      scelte: {
        lorenzo:  { slot: "ps_lorenzo",  nome: "GIANNIS ANTETOKOUNMPO", tag: "MILWAUKEE BUCKS · 2021",
                    titolo: "50 PUNTI PER IL TITOLO",
                    riga: "35.2 PTS · 13.2 REB · 5.0 AST nelle Finals 2021",
                    numero: 34, colori: ["#00471B", "#EEE1C6"] },
        prof:     { slot: "ps_prof",     nome: "MICHAEL JORDAN", tag: "CHICAGO BULLS · 1993",
                    titolo: "41 DI MEDIA ALLE FINALS",
                    riga: "41.0 PTS nelle Finals (record) · 35.1 nei playoff",
                    numero: 23, colori: ["#CE1141", "#000000"] },
        pasquale: { slot: "ps_pasquale", nome: "STEPHEN CURRY",  tag: "GOLDEN STATE WARRIORS · 2022",
                    titolo: "43 PUNTI AL TD GARDEN",
                    riga: "31.2 PTS · 6.0 REB · 5.0 AST nelle Finals 2022",
                    numero: 30, colori: ["#1D428A", "#FFC72C"] },
        editor:   { slot: "ps_editor",   nome: "LEBRON JAMES",   tag: "CLEVELAND CAVALIERS · 2018",
                    titolo: "LEBRON CONTRO TUTTI",
                    riga: "34.0 PTS · 9.1 REB · 9.0 AST in 22 gare di playoff",
                    numero: 23, colori: ["#6F263D", "#FFB81C"] }
      }
    },
    /* ------------------------------------------------------------ 4 */
    {
      id: "mvp", titolo: "MVP", corto: "MVP", campo: [0, 32],
      scelte: {
        lorenzo:  { slot: "mvp_lorenzo",  nome: "STEPHEN CURRY",  tag: "GOLDEN STATE WARRIORS · ALL TIME",
                    titolo: "IL MIGLIOR TIRATORE DI SEMPRE",
                    // carriera, aggiornata all'11 novembre 2026: ricontrollare il giorno della diretta
                    riga: "24.8 PTS · 4.291 triple · 42.2% da tre · 4 titoli",
                    numero: 30, colori: ["#1D428A", "#FFC72C"] },
        prof:     { slot: "mvp_prof",     nome: "RUSSELL WESTBROOK", tag: "OKLAHOMA CITY THUNDER · 2016-17",
                    titolo: "42 TRIPLE DOPPIE, RECORD",
                    riga: "31.6 PTS · 10.7 REB · 10.4 AST · 42 triple doppie",
                    numero: 0,  colori: ["#007AC1", "#EF3B24"] },
        pasquale: { slot: "mvp_pasquale", nome: "NIKOLA JOKIĆ",   tag: "DENVER NUGGETS · 2024-25",
                    titolo: "TRIPLA DOPPIA DI MEDIA",
                    riga: "29.6 PTS · 12.7 REB · 10.2 AST · 34 triple doppie",
                    numero: 15, colori: ["#0E2240", "#FEC524"] },
        editor:   { slot: "mvp_editor",   nome: "STEPHEN CURRY",  tag: "GOLDEN STATE WARRIORS · 2015-16",
                    titolo: "L'UNICO MVP UNANIME",
                    riga: "30.1 PTS · 402 triple · 73-9 · 131 voti su 131",
                    // alternativa: "30.1 PTS · 50.4/45.4/90.8 al tiro · MVP unanime"
                    numero: 30, colori: ["#006BB6", "#FDB927"] }
      }
    },
    /* ------------------------------------------------------------ 5 */
    {
      id: "male", titolo: "«MI HA FATTO MALE»", corto: "MI HA FATTO MALE", campo: [9, 27.5], triste: true,
      scelte: {
        lorenzo:  { slot: "male_lorenzo",  nome: "JA MORANT",       tag: "MEMPHIS GRIZZLIES",
                    titolo: "JA, IL TALENTO SPRECATO",
                    riga: "27.4 PTS nel 2021-22 · 79 gare su 246 dal 2023 al 2026",
                    numero: 12, colori: ["#5D76A9", "#12173F"] },
        prof:     { slot: "male_prof",     nome: "VICTOR WEMBANYAMA", tag: "SAN ANTONIO · FINALS 2026",
                    titolo: "LA PALLA PERSA DI WEMBY",
                    riga: "29 PTS e 4 stoppate, poi la palla persa sul 104-104",
                    numero: 1,  colori: ["#000000", "#C4CED4"] },
        pasquale: { slot: "male_pasquale", nome: "TYRESE HALIBURTON", tag: "INDIANA · FINALS 2025",
                    titolo: "IL TENDINE IN GARA 7",
                    riga: "9 PTS in 7 minuti di Gara 7, poi il tendine d'Achille",
                    numero: 0,  colori: ["#002D62", "#FDBB30"] },
        editor:   { slot: "male_editor",   nome: "BEN SIMMONS",     tag: "PHILADELPHIA 76ERS · 2021",
                    titolo: "LA SCHIACCIATA MAI FATTA",
                    riga: "34.2% ai liberi · 3 tiri nei quarti periodi della serie",
                    numero: 25, colori: ["#006BB6", "#ED174C"] }
      }
    },
    /* ------------------------------------------------------------ 6 */
    {
      id: "coach", titolo: "COACH", corto: "COACH", campo: "panchina",
      scelte: {
        lorenzo:  { slot: "coach_lorenzo",  nome: "GREGG POPOVICH", tag: "SAN ANTONIO SPURS",
                    titolo: "1.422 VITTORIE, CINQUE ANELLI",
                    riga: "1.422 vittorie (record NBA) · 5 titoli · 3× COY",
                    numero: "", colori: ["#000000", "#C4CED4"] },
        prof:     { slot: "coach_prof",     nome: "PHIL JACKSON",   tag: "BULLS · LAKERS",
                    titolo: "UNDICI ANELLI DA COACH",
                    riga: "11 titoli · 70.4% di vittorie · 229-104 ai playoff",
                    numero: "", colori: ["#552583", "#FDB927"] },
        pasquale: { slot: "coach_pasquale", nome: "IL PROF",        tag: "THE SWISH CLUB",
                    titolo: "IL PROF IN PANCHINA",
                    riga: "La scelta di Pasquale: allena lui",
                    numero: "", colori: ["#E8781E", "#000000"], volto: [47, 30] },
        editor:   { slot: "coach_editor",   nome: "STEVE KERR",     tag: "GOLDEN STATE WARRIORS",
                    titolo: "QUATTRO TITOLI E IL 73-9",
                    riga: "4 titoli · Coach of the Year 2016 · 104-48 ai playoff",
                    numero: "", colori: ["#1D428A", "#FFC72C"] }
      }
    }
  ]
};

/* =====================================================================
   INQUADRATURE E CREDITI DELLE FOTO   (slot → impostazioni)
   volto:   [x, y] = dove si trova il VOLTO nella foto, in percentuale (0,0 = angolo in alto a sinistra).
            La pagina porta quel punto al centro della zona libera dal testo, così il volto non viene tagliato.
   vista:   quanta altezza della foto deve restare visibile (0-1). Più alto = foto più piccola e più intera.
            Default .62. Usa .35 per avvicinare (soggetto piccolo), .8 per allontanare (primo piano).
   foto:    nome esatto del file dentro foto/ (serve solo per forzarne uno: di norma basta chiamarlo come lo slot).
   credito: autore e licenza, mostrati in piccolo nell'angolo del quadrante.
   Se sostituisci una foto, aggiorna qui il suo "volto".
   ===================================================================== */
window.TSC_FOTO = {
  sv_lorenzo:     { foto: 'sv_lorenzo.jpg', volto: [21, 49], credito: 'Foto: Dave Hogg · CC BY 2.0 · Wikimedia Commons' },
  sv_prof:        { foto: 'sv_prof.jpg', volto: [59, 14], credito: 'Foto: Erik Drost · CC BY 2.0 · Wikimedia Commons' },
  sv_pasquale:    { foto: 'sv_pasquale.jpg', volto: [52, 12], credito: 'Foto: Geoff Livingston · CC BY 2.0 · Wikimedia Commons' },
  sv_editor:      { foto: 'sv_editor.jpg', volto: [28, 41], credito: 'Foto: Keith Allison · CC BY-SA 2.0 · Wikimedia Commons' },
  is_lorenzo:     { foto: 'is_lorenzo.webp', volto: [49, 25] },
  is_prof:        { foto: 'is_prof.jpg', volto: [59, 11], credito: 'Foto: Jankm · CC BY-SA 3.0 · Wikimedia Commons' },
  is_pasquale:    { foto: 'is_pasquale.png', volto: [50, 23], vista: .8 },
  is_editor:      { foto: 'is_editor.jpg', volto: [55, 38], credito: 'Foto: Frenchieinportland · CC BY-SA 4.0 · Wikimedia Commons' },
  ps_lorenzo:     { foto: 'ps_lorenzo.jpg', volto: [53, 35], vista: .35, credito: 'Foto: All-Pro Reels · CC BY-SA 2.0 · Wikimedia Commons' },
  ps_prof:        { foto: 'ps_prof.jpg', volto: [54, 20], vista: .75, credito: 'Foto: Steve Lipofsky · CC BY-SA 3.0 · Wikimedia Commons' },
  ps_pasquale:    { foto: 'ps_pasquale.jpg', volto: [50, 26], credito: 'Foto: Keith Allison · CC BY-SA 2.0 · Wikimedia Commons' },
  ps_editor:      { foto: 'ps_editor.jpg', volto: [29, 14], credito: 'Foto: Erik Drost · CC BY 2.0 · Wikimedia Commons' },
  mvp_lorenzo:    { foto: 'mvp_lorenzo.jpg', volto: [31, 30], credito: 'Foto: Keith Allison · CC BY-SA 2.0 · Wikimedia Commons' },
  mvp_prof:       { foto: 'mvp_prof.jpg', volto: [35, 24], credito: 'Foto: Keith Allison · CC BY-SA 2.0 · Wikimedia Commons' },
  mvp_pasquale:   { foto: 'mvp_pasquale.jpg', volto: [51, 33], credito: 'Foto: All-Pro Reels · CC BY-SA 2.0 · Wikimedia Commons' },
  mvp_editor:     { foto: 'mvp_editor.jpg', volto: [44, 35], credito: 'Foto: Keith Allison · CC BY-SA 2.0 · Wikimedia Commons' },
  male_lorenzo:   { foto: 'male_lorenzo.jpg', volto: [58, 30], vista: .45, credito: 'Foto: All-Pro Reels · CC BY-SA 2.0 · Wikimedia Commons' },
  male_prof:      { foto: 'male_prof.jpg', volto: [49, 28], vista: .75, credito: 'Foto: Frenchieinportland · CC BY 4.0 · Wikimedia Commons' },
  male_pasquale:  { foto: 'male_pasquale.webp', volto: [59, 57] },
  male_editor:    { foto: 'male_editor.jpg', volto: [49, 29], credito: 'Foto: All-Pro Reels · CC BY-SA 2.0 · Wikimedia Commons' },
  coach_lorenzo:  { foto: 'coach_lorenzo.jpg', volto: [46, 15], credito: 'Foto: Zereshk · CC BY-SA 3.0 · Wikimedia Commons' },
  coach_prof:     { foto: 'coach_prof.jpg', volto: [65, 24], vista: .42, credito: 'Foto: Keith Allison · CC BY-SA 2.0 · Wikimedia Commons' },
  coach_pasquale: { foto: 'coach_pasquale.webp', volto: [47, 29], vista: .78 },
  coach_editor:   { foto: 'coach_editor.jpg', volto: [25, 23], credito: 'Foto: Keith Allison · CC BY-SA 2.0 · Wikimedia Commons' }
};
