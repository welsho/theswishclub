/* =====================================================================================
   TSC GAMES · NBA GTA WANTED LEVEL — dati della puntata
   -------------------------------------------------------------------------------------
   COME SI COMPILA UN CASO
     video   link o ID del video YouTube. Vanno bene tutte queste forme:
               'dQw4w9WgXcQ'   'https://youtu.be/dQw4w9WgXcQ'   'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=83'
             Se è vuoto, al posto del video compare l'istantanea (o il riquadro «VIDEO DA INSERIRE»).
             Due video affiancati per lo stesso caso (un voto solo): al posto del link un elenco
               video: [ { link: '...', inizio: 0, fine: 0, etichetta: '1997' }, { link: '...', etichetta: '1998' } ]
     inizio  secondo da cui far partire il video (facoltativo; vale anche il &t=83 del link)
     fine    secondo a cui fermarlo (facoltativo)
     foto    istantanea del momento per il recap: nome del file messo nella cartella  wanted/
             (es. 'malice.jpg'). Se è vuota si usa la miniatura di YouTube del video.
     volto   [x%, y%] del punto della foto da tenere al centro quando va ritagliata (es. [50, 30]).
             La foto non viene mai alterata: se il ritaglio sarebbe troppo, resta intera con il
             riempitivo TSC ai lati.
     istantanea  in alternativa a «foto»: link o ID di un video YouTube di cui usare la miniatura (anche diverso
             da quello riprodotto). Senza «foto» e senza «istantanea» si usa la miniatura del video del caso.
     contesto  riga breve sotto il titolo (data • partita • fatto chiave).
     nozioni   3-4 fatti brevi mostrati nel «fascicolo» durante il voto: non devono anticipare la sanzione.
     sanzione  cosa successe davvero (squalifiche, multe): si rivela nel fascicolo a voto chiuso.
     corto   nome breve per la tier list.

   Contesto, nozioni e sanzioni sono stati verificati su più fonti il 25 novembre 2026 (vedi il resoconto in chat
   per i punti con fonte unica).
   ===================================================================================== */
window.TSC_WANTED = {
  titolo: "NBA GTA\nWANTED LEVEL",                 // titolo del gioco (a capo con \n)
  sottotitolo: "QUANTE STELLE SI MERITA? DECIDE LA CHAT",
  recap: "RICERCATI DEL CLUB",                     // titolo della schermata finale

  canaleLive: "theswishclub",                      // canale Twitch del bottone TSC LIVE
  canale: "",                                      // canale da collegare da solo all'apertura (di solito vuoto)

  durata: 300,                                     // secondi di voto per ogni caso (5 minuti)
  esito: "media",                                  // "media" = media dei voti arrotondata alla stella più vicina
                                                   // "moda"  = la stella più votata
  autoplay: true,                                  // true = il video parte da solo quando si apre il caso
  muto: true,                                      // true = i video partono sempre senza audio
  hubYoutube: false,                               // true SOLO se Overlay Studio permette YouTube per questo overlay

  // nome del livello per ogni numero di stelle, da 1 a 6: chi ti dà la caccia in GTA a quel livello di ricercato
  // (il gioco non dà un nome alle stelle; si possono cambiare o togliere)
  livelli: ["POLIZIA", "VOLANTI", "ELICOTTERO", "SWAT", "FBI", "ESERCITO"],

  // i conduttori: i loro voti si mettono a clic dal menu della regia (lato sinistro) e contano come un voto della chat
  conduttori: ["LORENZO", "PROF", "EDITOR", "PASQUALE"],

  casi: [
    { id: "lebron_stewart", corto: "LEBRON – STEWART",
      titolo: "LEBRON VS ISAIAH STEWART",
      contesto: "21 NOV 2021 • LAKERS @ PISTONS • LEBRON E STEWART ESPULSI",
      nozioni: [
        "3° quarto, 9:18 da giocare: LeBron colpisce Stewart al volto",
        "Stewart, sanguinante, prova più volte a raggiungere LeBron",
        "Coach Casey: circa 8 punti di sutura per Stewart",
        "Flagrant 2 a LeBron, 2 tecnici a Stewart. Lakers 121-116"
      ],
      sanzione: "NBA: 2 gare a Isaiah Stewart, 1 gara a LeBron James (prima squalifica in carriera), entrambe senza stipendio.",
      video: "https://www.youtube.com/watch?v=7fXDZ8RLB5I", inizio: 0, fine: 0, foto: "", istantanea: "oyt9Y49i2B4", volto: null },

    { id: "jordan_kerr", corto: "JORDAN – KERR",
      titolo: "JORDAN VS STEVE KERR",
      contesto: "AUTUNNO 1995 • TRAINING CAMP BULLS • OCCHIO NERO PER KERR",
      nozioni: [
        "Partitella di allenamento: Kerr marca Jordan",
        "Jordan: «Mi colpì al petto, io lo colpii all'occhio»",
        "Jordan: «Phil mi cacciò dall'allenamento»",
        "Jordan telefonò a Kerr per scusarsi entro un'ora"
      ],
      sanzione: "Nessuna sanzione, né NBA né Bulls: Jordan lasciò l'allenamento e si scusò con Kerr al telefono.",
      video: "https://www.youtube.com/watch?v=qkJOBlWvxVA", inizio: 24, fine: 82, foto: "", istantanea: "sYXgC7xkZLg", volto: null },

    { id: "knicks_nuggets", corto: "KNICKS – NUGGETS",
      titolo: "KNICKS VS NUGGETS",
      contesto: "16 DIC 2006 • MADISON SQUARE GARDEN • 10 ESPULSI",
      nozioni: [
        "A 1:15 dalla fine, Denver avanti 119-100 (finale 123-100)",
        "Fallo duro di Mardy Collins su J.R. Smith in contropiede",
        "Carmelo Anthony colpisce Collins con un pugno al volto",
        "Espulsi tutti e 10 i giocatori in campo"
      ],
      sanzione: "7 sospesi, 47 gare: Anthony 15, Smith e Robinson 10, Collins 6, Jeffries 4, James e Nenê 1. 500.000 $ a club.",
      video: "https://www.youtube.com/watch?v=QRJjB6Wls1I", inizio: 0, fine: 0, foto: "", istantanea: "bq2qf7YIWvA", volto: null },

    // Un caso solo, un voto solo, due video affiancati: 1997 e 1998.
    { id: "knicks_heat", corto: "KNICKS – HEAT",
      titolo: "KNICKS VS HEAT",
      contesto: "14 MAG 1997 E 30 APR 1998 • KNICKS-HEAT PLAYOFF • 9 SQUALIFICHE",
      nozioni: [
        "1997, gara 5: P.J. Brown solleva e ribalta Charlie Ward",
        "1997: i Knicks erano avanti 3-1, persero la serie 4-3",
        "1998, gara 4: Mourning e Johnson ai pugni a 1,4 s dalla fine",
        "Van Gundy finisce aggrappato alla gamba di Mourning"
      ],
      sanzione: "1997: Brown 2 gare; Ewing, Houston, Ward, Starks e L. Johnson 1 a testa. 1998: Mourning e Johnson 2, Mills 1.",
      video: [
        { link: "https://www.youtube.com/watch?v=AZCP5rf5kXw", inizio: 98, fine: 130, etichetta: "1997 · P.J. BROWN – WARD" },
        { link: "https://www.youtube.com/watch?v=PrbZ9GSsYxA", inizio: 5, fine: 0, etichetta: "1998 · MOURNING – L. JOHNSON" }
      ],
      foto: "", istantanea: "OUgn5FZlyUE", volto: null },

    { id: "shaq_barkley", corto: "SHAQ – BARKLEY",
      titolo: "SHAQ VS CHARLES BARKLEY",
      contesto: "10 NOV 1999 • LAKERS @ ROCKETS • SHAQ E BARKLEY ESPULSI",
      nozioni: [
        "Secondo quarto: Shaq stoppa Barkley e poi lo spinge",
        "Barkley gli tira il pallone addosso: i due finiscono a terra",
        "Entrambi espulsi. I Lakers vincono 89-88 a Houston"
      ],
      sanzione: "NBA: 1 gara di squalifica a testa, senza stipendio. Multe: 10.000 $ a O'Neal, 5.000 $ a Barkley.",
      video: "https://www.youtube.com/watch?v=6KQFxxHmVMc", inizio: 0, fine: 0, foto: "", istantanea: "6KQFxxHmVMc", volto: null },

    { id: "sprewell_carlesimo", corto: "SPREWELL – CARLESIMO",
      titolo: "SPREWELL STRANGOLA P.J. CARLESIMO",
      contesto: "1 DIC 1997 • ALLENAMENTO WARRIORS • COACH PRESO PER IL COLLO",
      nozioni: [
        "Carlesimo lo riprende su un passaggio, Sprewell reagisce",
        "Lo afferra al collo: i compagni li separano",
        "Circa 20 minuti dopo torna in palestra e lo colpisce",
        "Sprewell era stato All-Star nel 1994, 1995 e 1997"
      ],
      sanzione: "Warriors: contratto rescisso. NBA: 1 anno di stop. Arbitro: contratto ripristinato e stop ridotto a 68 gare.",
      video: "https://www.youtube.com/watch?v=kd6frG9e00A", inizio: 264, fine: 359, foto: "", istantanea: "xxur8eH25BE", volto: null },

    { id: "arenas_crittenton", corto: "ARENAS – CRITTENTON",
      titolo: "GILBERT ARENAS VS JAVARIS CRITTENTON",
      contesto: "21 DIC 2009 • SPOGLIATOIO WIZARDS • PISTOLE PER UN DEBITO DI GIOCO",
      nozioni: [
        "Lite a carte sul volo di ritorno del 19 dicembre",
        "Due giorni dopo Arenas porta 4 pistole scariche",
        "Le lascia per Crittenton con un biglietto: «PICK 1»",
        "Crittenton risponde mostrando la propria pistola"
      ],
      sanzione: "NBA: stop fino a fine stagione (Arenas 50 gare, Crittenton 38). Giudice: 30 giorni in halfway house ad Arenas.",
      video: "https://www.youtube.com/watch?v=Un0mhsaPn2g", inizio: 0, fine: 0, foto: "", istantanea: "fn_8BVU655w", volto: null },

    { id: "malice", corto: "MALICE AT THE PALACE",
      titolo: "MALICE AT THE PALACE",
      contesto: "19 NOV 2004 • PACERS @ PISTONS • RISSA TRA GIOCATORI E TIFOSI",
      nozioni: [
        "A 45,9 secondi dalla fine, Pacers avanti 97-82",
        "Fallo di Artest su Ben Wallace, che lo spinge via",
        "Un bicchiere colpisce Artest: lui sale in tribuna",
        "Partita sospesa e mai ripresa: vittoria ai Pacers"
      ],
      sanzione: "9 squalificati, 146 gare: Artest 86 (73 + 13 di playoff), S. Jackson 30, J. O'Neal 15 (da 25), Ben Wallace 6.",
      video: "https://www.youtube.com/watch?v=ONfKrtMCUXc", inizio: 40, fine: 0, foto: "", istantanea: "7X-WwDKw3oU", volto: null },

    { id: "draymond_poole", corto: "DRAYMOND – POOLE",
      titolo: "IL PUGNO DI DRAYMOND GREEN A POOLE",
      contesto: "5 OTT 2022 • ALLENAMENTO WARRIORS • PUGNO AL COMPAGNO POOLE",
      nozioni: [
        "Faccia a faccia: Poole spinge Green con due mani",
        "Green lo colpisce al volto e lo manda contro il muro",
        "Il video dell'allenamento esce su TMZ due giorni dopo",
        "Green si scusa in pubblico e si allontana dalla squadra"
      ],
      sanzione: "Nessuna squalifica: multa interna dei Warriors, cifra non nota. Green resta fuori squadra circa una settimana.",
      video: "https://www.youtube.com/watch?v=ZuZJvhPzpUA", inizio: 2, fine: 52, foto: "", istantanea: "0FCASk1tvos", volto: null },

    { id: "jordan_rules", corto: "JORDAN RULES",
      titolo: "JORDAN RULES",
      contesto: "1988-1991 • PISTONS-BULLS AI PLAYOFF • LE «JORDAN RULES»",
      nozioni: [
        "3 apr 1988: Jordan segna 59 punti contro i Pistons",
        "Daly: raddoppi continui e contatto duro a ogni entrata",
        "Detroit elimina Chicago: 1988 (4-1), 1989 (4-2), 1990 (4-3)",
        "1991: Bulls 4-0. I Pistons escono a 7,9 secondi dalla fine"
      ],
      sanzione: "Nessuna sanzione NBA: era un piano difensivo di Chuck Daly, punito solo con i falli fischiati in partita.",
      video: "https://www.youtube.com/watch?v=79AEcctiOzU", inizio: 0, fine: 0, foto: "", istantanea: "8-qB16KK-bc", volto: null },

    { id: "embiid_towns", corto: "EMBIID – TOWNS",
      titolo: "EMBIID VS TOWNS",
      contesto: "30 OTT 2019 • TIMBERWOLVES @ 76ERS • EMBIID E TOWNS ESPULSI",
      nozioni: [
        "3° quarto, 6:42 da giocare: 76ers avanti 75-55",
        "Embiid spinge Towns, che risponde con un pugno a vuoto",
        "I due finiscono a terra, Ben Simmons blocca Towns",
        "Espulsi dopo il replay. I 76ers vincono 117-95"
      ],
      sanzione: "NBA: 2 gare di squalifica a testa, senza stipendio, per Embiid e Towns.",
      video: "https://www.youtube.com/watch?v=Pr4RBjGpPhE", inizio: 55, fine: 0, foto: "", istantanea: "_uQN_IwCSlA", volto: null }
  ]
};
