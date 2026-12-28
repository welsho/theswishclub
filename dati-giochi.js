/* =====================================================================================
   TSC GAMES · I GIOCHI DEL CLUB PER LA COMMUNITY — elenco e video
   -------------------------------------------------------------------------------------
   pagina   la pagina del gioco per la community (senza regia)
   video    indirizzo YouTube della puntata in cui il club ha giocato in live: compare a fine partita
            («GUARDA LA PUNTATA»). Vuoto = il pulsante non c'è.
   grande   true = tasto largo quanto tutta la riga, scuro con le scritte verdi («etichetta» è la targhetta sopra il
            nome, «mascotte» il disegno sul tasto). Serve per distinguere il mini gioco dai giochi delle live.
   live     true se abbiamo i risultati della live (in risultati/live/): a fine partita c'è il confronto
            con la chat e con il club. Senza, il confronto è con il club (dove si sa) e con la community.
   I voti di chi gioca sul sito vanno allo stesso Modulo Google del quintetto (dati-quintetto.js, voto):
   finché non è collegato, la classifica della community non compare.
   ===================================================================================== */
window.TSC_GIOCHI = {
  tscfufu:     { nome: "TSCFUFU", riga: "Tutti i tornei uno contro uno: il quintetto all time ruolo per ruolo, e non solo", pagina: "gioca.html", video: "https://www.youtube.com/watch?v=Q_Cw0zy4dyY" },
  ilpiugrande: { nome: "IL PIÙ GRANDE...", riga: "Sei categorie, quattro giocatori proposti dal club: scegli il tuo", pagina: "gioca-il-piu-grande.html", video: "", live: true },
  tier2627:    { nome: "TIER LIST NBA STAGIONE 26/27", riga: "Le 30 squadre NBA nelle sei fasce del club, da Contender a Regia: fai la tua e confrontala con quella di ottobre", pagina: "gioca-tier-2627.html", video: "https://www.youtube.com/watch?v=JGfb3fPW03A" },
  tierlist:    { nome: "LA RESA DEI CONTI: GIUDICA IL CLUB", riga: "A ottobre il club ha fatto la sua tier list: squadra per squadra, decidi tu se ci aveva visto giusto", pagina: "gioca-tierlist.html", video: "https://www.youtube.com/watch?v=JGfb3fPW03A", live: true },
  npc:         { nome: "NPC O STAR?", riga: "Stagione da protagonista o da comparsa? Decidi giocatore per giocatore", pagina: "gioca-npc-o-star.html", video: "" },
  wanted:      { nome: "NBA GTA WANTED LEVEL", riga: "Guarda il caso, dai da 1 a 6 stelle, poi scopri la sanzione vera", pagina: "gioca-wanted-level.html", video: "" },
  quizlive:    { nome: "CHI È IL VERO KING?", riga: "Il Club si mette alla prova, la chat giudica: rispondi tu e guarda dove saresti arrivato, oppure sfida gli amici sullo stesso schermo", pagina: "gioca-quiz-live.html", video: "", live: true },
  // il mini gioco non è un gioco delle live: sta in fondo, su un tasto largo e scuro con la mascotte che tira
  canestro:    { nome: "48 SECONDI: TIRA A CANESTRO", riga: "Più punti che puoi in 48 secondi, poi la serie di canestri più lunga: entra in classifica con la tua sigla", pagina: "gioca-canestro.html", video: "", grande: true, etichetta: "MINI GIOCO", mascotte: "assets/mascotte-tiro-rilascio.svg" }
};
