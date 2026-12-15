/* =====================================================================================
   TSC GAMES · NPC O STAR? — dati della puntata
   -------------------------------------------------------------------------------------
   COME SI COMPILA UN GIOCATORE
     id       nome breve senza spazi (serve al salvataggio: non cambiarlo a partita iniziata)
     nome     nome completo, come compare in grande sotto la foto
     corto    nome breve per la classifica finale (es. 'KAT', 'NAW')
     squadra  squadra della stagione 2026-27
     riga     riga di contesto sotto il nome (squadra • ruolo • fatto chiave della stagione)
     foto     nome del file messo nella cartella  npc/  (es. 'flagg.jpg'). Se manca, compare un segnaposto.
     volto    [x%, y%] del punto della foto da tenere al centro (il volto), es. [50, 30].
              La foto non viene mai alterata: solo ritaglio e zoom. Se il ritaglio sarebbe troppo,
              la foto resta intera e lo spazio vuoto si riempie con mascotte e linee del pallone sfocate.
     vista    (facoltativo) quanta foto deve restare visibile per riempire il riquadro grande (default .78)
     stats    statistiche della stagione: elenco di [etichetta, valore], al massimo 5 (es. ['PUNTI', '24,1'])
     nozioni  4 fatti brevi mostrati nel fascicolo durante il voto

   COME SI DECIDE STAR O NPC: IL RISULTATO COMPLESSIVO
     complessivo = % STAR della chat × (1 − pesoClub) + % STAR del club × pesoClub
     La % del club si conta sui conduttori che hanno votato (3 STAR su 4 = 75%). Con pesoClub 0.5 il club pesa
     quanto tutta la chat: chat 40% STAR + club 3 su 4 STAR = 40 × 0,5 + 75 × 0,5 = 57,5% → STAR.
     Se nessun conduttore ha votato conta solo la chat; se la chat non ha voti conta solo il club.
     STAR sopra il 50%, NPC sotto; al 50% esatto il giocatore resta IN BILICO finché la regia non corregge
     dalla classifica. La correzione della regia vince sempre.

   Squadre, righe, statistiche e nozioni vengono da npc/ricerca.json (Basketball-Reference al 25 novembre 2026,
   partite fino al 24/11); il volto da npc/crediti.json. I punti dubbi sono nel campo «dubbi» di ricerca.json:
   da ricontrollare prima della diretta (es. se Ja Morant è rientrato dall'infortunio).
   Se una voce si scrive «DA COMPILARE», nel gioco compare evidenziata come segnaposto.
   ===================================================================================== */
window.TSC_NPC = {
  titolo: "NPC\nO STAR?",                          // titolo del gioco (a capo con \n)
  sottotitolo: "STAGIONE 2026-27 · COMPARSA O PROTAGONISTA? DECIDE LA CHAT",
  stagione: "2026-27",
  recap: "IL CAST DELLA STAGIONE",                 // titolo della classifica

  canaleLive: "theswishclub",                      // canale Twitch del bottone TSC LIVE
  canale: "",                                      // canale da collegare da solo all'apertura (di solito vuoto)

  durata: 120,                                     // secondi di voto per ogni giocatore
  pesoClub: 0.5,                                   // quanto pesa il voto dei conduttori nel RISULTATO COMPLESSIVO (0 = niente, 1 = tutto):
                                                   // complessivo = % STAR chat × (1 − pesoClub) + % STAR club × pesoClub
  vistaMini: .6,                                   // come «vista», ma per le miniature della classifica

  tema: "",                                        // foglio di stile in più con colori e posizioni (es. "npc-tema-b.css"):
                                                   // si carica dopo npc-o-star.css e ne sovrascrive le regole

  // i conduttori: il loro voto si mette dal menu della regia (o con i tasti 1-4) ed entra nel risultato complessivo
  // con il peso pesoClub (vedi sopra)
  conduttori: ["LORENZO", "PROF", "EDITOR", "PASQUALE"],

  // battute delle comparse: quando il verdetto è NPC ne compare una nel fumetto (sempre la stessa per lo stesso giocatore)
  frasiNpc: ["BELLA GIORNATA, EH?", "HO PERSO L'AUTOBUS.", "IO NON HO VISTO NIENTE.", "OGGI C'È TRAFFICO.", "MI SERVE UN PASSAGGIO."],

  giocatori: [
    { id: "dybantsa", nome: "AJ DYBANTSA", corto: "DYBANTSA", squadra: "WASHINGTON WIZARDS",
      riga: "WASHINGTON WIZARDS • #4 • ROOKIE, 1ª SCELTA 2026",
      foto: "dybantsa.jpg", volto: [61, 24],
      stats: [["PUNTI", "16,7"], ["RIMBALZI", "7,2"], ["ASSIST", "3,1"], ["AL TIRO", "42,0%"], ["PARTITE", "15"]],
      nozioni: [
        "Prima scelta assoluta al Draft 2026",
        "Saltate le prime 4 partite per una distorsione alla caviglia",
        "Titolare in tutte le 15 gare giocate, 34,4 minuti a sera",
        "Da tre tira col 24,6%. Massimo stagionale: 23 punti"
      ] },

    { id: "flagg", nome: "COOPER FLAGG", corto: "FLAGG", squadra: "DALLAS MAVERICKS",
      riga: "DALLAS MAVERICKS • #32 • 2° ANNO",
      foto: "flagg.jpg", volto: [46, 18],
      stats: [["PUNTI", "24,3"], ["RIMBALZI", "6,3"], ["ASSIST", "6,7"], ["AL TIRO", "47,8%"], ["PARTITE", "17"]],
      nozioni: [
        "Rookie of the Year della stagione 2025-26",
        "43 punti contro Indiana il 9 novembre",
        "Assist saliti da 4,5 a 6,7 a partita rispetto al 2025-26",
        "Da tre tira col 32,1%. Dallas è 8ª a Ovest (11-7)"
      ] },

    { id: "towns", nome: "KARL-ANTHONY TOWNS", corto: "KAT", squadra: "NEW YORK KNICKS",
      riga: "NEW YORK KNICKS • #32 • 3° ANNO A NEW YORK",
      foto: "towns.jpg", volto: [56, 18],
      stats: [["PUNTI", "21,8"], ["RIMBALZI", "13,9"], ["ASSIST", "4,0"], ["AL TIRO", "54,3%"], ["PARTITE", "16"]],
      nozioni: [
        "Campione NBA 2026 con i Knicks (4-1 sugli Spurs)",
        "Primo in NBA per rimbalzi: 13,9 a partita",
        "32 punti e 20 rimbalzi a Minnesota il 19 novembre",
        "Da tre: 41,5%, contro il 36,8% del 2025-26"
      ] },

    { id: "thompson", nome: "KLAY THOMPSON", corto: "KLAY", squadra: "MIAMI HEAT",
      riga: "MIAMI HEAT • #11 • 1° ANNO A MIAMI",
      foto: "thompson.jpg", volto: [36, 44],
      stats: [["PUNTI", "14,9"], ["RIMBALZI", "1,7"], ["ASSIST", "2,1"], ["AL TIRO", "44,2%"], ["PARTITE", "15"]],
      nozioni: [
        "Arrivato ad agosto dopo il buyout con Dallas",
        "Titolare in tutte le 15 gare; a Dallas 8 volte su 69",
        "30 punti e 8 triple contro i Clippers",
        "Biennale con Miami da circa 11,5 milioni di dollari"
      ] },

    { id: "embiid", nome: "JOEL EMBIID", corto: "EMBIID", squadra: "PHILADELPHIA 76ERS",
      riga: "PHILADELPHIA 76ERS • #21 • 13ª STAGIONE A PHILLY",
      foto: "embiid.jpg", volto: [56, 33],
      stats: [["PUNTI", "20,4"], ["RIMBALZI", "8,9"], ["ASSIST", "4,1"], ["AL TIRO", "40,0%"], ["PARTITE", "14"]],
      nozioni: [
        "Sixers primi a Est con 14 vinte e 4 perse",
        "Dal campo 40,0%, da tre 14,3%",
        "Nel 2025-26: 26,9 punti in 38 gare; ora 20,4",
        "Terzo realizzatore dei Sixers, dietro Maxey e Jaylen Brown"
      ] },

    { id: "ball", nome: "LAMELO BALL", corto: "LAMELO", squadra: "MINNESOTA TIMBERWOLVES",
      riga: "MINNESOTA TIMBERWOLVES • #1 • 1° ANNO A MINNESOTA",
      foto: "ball.jpg", volto: [17, 19],
      stats: [["PUNTI", "17,2"], ["RIMBALZI", "4,2"], ["ASSIST", "5,6"], ["AL TIRO", "40,8%"], ["PARTITE", "18"]],
      nozioni: [
        "Scambiato a giugno da Charlotte per Naz Reid e scelte",
        "Wolves terzi a Ovest (13-5) accanto ad Anthony Edwards",
        "Punti da 20,1 a 17,2; assist da 7,1 a 5,6",
        "In campo in tutte le 18 partite, sempre titolare"
      ] },

    { id: "davis", nome: "ANTHONY DAVIS", corto: "AD", squadra: "WASHINGTON WIZARDS",
      riga: "WASHINGTON WIZARDS • #23 • 15ª STAGIONE NBA",
      foto: "davis.jpg", volto: [46, 52],
      stats: [["PUNTI", "25,6"], ["RIMBALZI", "10,1"], ["ASSIST", "2,0"], ["AL TIRO", "53,5%"], ["PARTITE", "17"]],
      nozioni: [
        "9° realizzatore della NBA: 25,6 punti a partita",
        "44 punti e 13 rimbalzi a Detroit il 9 novembre (persa)",
        "Arrivato a Washington da Dallas a febbraio 2026",
        "Nel 2025-26 ha giocato solo 20 partite"
      ] },

    { id: "peterson", nome: "DARRYN PETERSON", corto: "PETERSON", squadra: "UTAH JAZZ",
      riga: "UTAH JAZZ • #22 • ROOKIE, 2ª SCELTA 2026",
      foto: "", volto: null,            // FOTO MANCANTE: metti npc/peterson.jpg e scrivi qui foto: "peterson.jpg" e il volto
      stats: [["PUNTI", "15,9"], ["RIMBALZI", "4,5"], ["ASSIST", "4,0"], ["AL TIRO", "40,1%"], ["PARTITE", "19"]],
      nozioni: [
        "Seconda scelta assoluta al Draft 2026, da Kansas",
        "Record personale: 28 punti contro Houston il 13 novembre",
        "Utah è 3-16, penultima a Ovest",
        "Dal campo 40,1%, da tre 31,0%"
      ] },

    { id: "morant", nome: "JA MORANT", corto: "JA", squadra: "PORTLAND TRAIL BLAZERS",
      riga: "PORTLAND TRAIL BLAZERS • #1 • 1° ANNO A PORTLAND",
      foto: "morant.jpg", volto: [45, 17],
      stats: [["PUNTI", "15,8"], ["RIMBALZI", "2,5"], ["ASSIST", "5,5"], ["AL TIRO", "54,2%"], ["PARTITE", "4"]],
      nozioni: [
        "Ceduto da Memphis a Portland a giugno 2026",
        "Fermo dal 29/10: stiramento di 2° grado al femorale",
        "Giocate 4 partite su 17. Portland è 6ª a Ovest (11-6)",
        "Nel 2025-26 ha giocato 20 partite con Memphis"
      ] },

    { id: "alexander_walker", nome: "NICKEIL ALEXANDER-WALKER", corto: "NAW", squadra: "ATLANTA HAWKS",
      riga: "ATLANTA HAWKS • #7 • 2° ANNO AD ATLANTA",
      foto: "alexander_walker.jpg", volto: [24, 24],
      stats: [["PUNTI", "21,3"], ["RIMBALZI", "3,5"], ["ASSIST", "2,9"], ["AL TIRO", "41,4%"], ["PARTITE", "17"]],
      nozioni: [
        "Most Improved Player della stagione 2025-26",
        "Miglior realizzatore degli Hawks: 21,3 punti a partita",
        "Dal campo 41,4%, contro il 45,9% della scorsa stagione",
        "Massimi stagionali: 34 punti e 9 triple in una gara"
      ] },

    { id: "adebayo", nome: "BAM ADEBAYO", corto: "BAM", squadra: "MIAMI HEAT",
      riga: "MIAMI HEAT • #13 • 10° ANNO A MIAMI",
      foto: "adebayo.jpg", volto: [47, 11],
      stats: [["PUNTI", "19,2"], ["RIMBALZI", "8,2"], ["ASSIST", "3,7"], ["AL TIRO", "53,6%"], ["PARTITE", "16"]],
      nozioni: [
        "Da quest'anno gioca accanto a Giannis Antetokounmpo",
        "37 punti contro Cleveland il 13 novembre, come Giannis",
        "Tripla doppia (24+15+12) contro OKC il 22 novembre",
        "Rimbalzi da 10,0 a 8,2; al tiro dal 44,2% al 53,6%"
      ] }
  ]
};
