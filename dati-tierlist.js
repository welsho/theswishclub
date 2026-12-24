/* =====================================================================================
   TSC GAMES · TIER LIST: LA RESA DEI CONTI — dati della puntata
   -------------------------------------------------------------------------------------
   Si parte dalla tier list ufficiale del 19 ottobre 2026 (live «LA TIER LIST UFFICIALE NBA 26/27»)
   e la chat rimette ogni squadra in una delle tre fasce nuove, con !3 !2 !1.

   COME SI COMPILA UNA SQUADRA
     id         sigla (è anche il nome del logo nella cartella loghi/, es. HOU → loghi/HOU.svg)
     nome       nome completo
     ottobre    fascia di ottobre: contender · pretender · outsider · mid · editor · regia
     club       come la pensava ognuno a ottobre (stesse parole di «ottobre», oppure "indeciso").
                Si vede sulla scheda: lasciare vuoto chi non si era espresso.
     ricevute   le frasi della live di ottobre (al massimo 2): { chi, testo, t }
                  chi    chi l'ha detta (vuoto = il Club)
                  testo  la frase, breve
                  t      minuto della live "1:02:06" oppure "39:32": da lì parte la clip (tasto C)
     record     come sta andando oggi, es. "12-8"
     posizione  es. "5ª a Ovest"
     nota       una riga sull'evento chiave della stagione (infortunio, trade, coach...)
                Record e posizioni: classifiche ESPN e CBS con le partite fino al 2 dicembre 2026.

   Le frasi vengono dalla trascrizione automatica di YouTube, ripulita: quelle con «verifica: true»
   hanno chi parla dedotto dal contesto. Controllatele prima della live.
   ===================================================================================== */
window.TSC_TIERLIST = {
  titolo: "TIER LIST NBA 26/27\nLA RESA DEI CONTI",          // titolo del gioco (a capo con \n)
  sottotitolo: "DA OTTOBRE A OGGI: IL CLUB RIMETTE IN FILA LE 30 SQUADRE",
  aggiornato: "2 DICEMBRE",   // fino a che giorno sono contate le partite di «record» e «posizione»: nel gioco della community compare «AL 2 DICEMBRE: 11-11»

  canaleLive: "theswishclub",                          // canale Twitch del bottone TSC LIVE
  canale: "",                                          // canale da collegare da solo all'apertura (di solito vuoto)

  durata: 60,                                          // secondi di voto per ogni squadra
  video: "https://www.youtube.com/watch?v=JGfb3fPW03A", // la live di ottobre: le clip partono dal minuto «t» delle ricevute
  titoloVideo: "LA TIER LIST UFFICIALE NBA 26/27 DI THE SWISH CLUB!",   // come si chiama la live di ottobre sulle schede e sulle clip
  clipSecondi: 45,                                    // quanto dura una clip (0 = fino alla fine del video)

  // i conduttori: i loro voti si mettono a clic dal menu della regia e contano come un voto della chat
  conduttori: ["LORENZO", "PASQUALE", "PROF"],

  // le tre fasce nuove, dall'alto in basso (il numero è il comando in chat)
  fasce: [
    { n: 3, nome: "ALMENO LORO SONO SOPRAVVISSUTI", breve: "SOPRAVVISSUTI", spiega: "HANNO RISPETTATO LE ASPETTATIVE", colore: "#3FBF5F" },
    { n: 2, nome: "CHIEDO SCUSA, È COLPA MIA",      breve: "COLPA MIA",     spiega: "LE AVEVAMO ESALTATE, POI È SUCCESSO DI TUTTO", colore: "#E8781E" },
    { n: 1, nome: "NON CI HO CAPITO NIENTE",        breve: "NON CI HO CAPITO NIENTE", spiega: "SBAGLIATE IN PIENO, IN SU O IN GIÙ", colore: "#E5383B" }
  ],

  // le fasce di ottobre, dall'alto in basso, con i colori della tier list originale
  ottobre: [
    { id: "contender", nome: "CONTENDER", colore: "#FF7F7F" },
    { id: "pretender", nome: "PRETENDER", colore: "#FFBF7F" },
    { id: "outsider",  nome: "OUTSIDER",  colore: "#FFDF7F" },
    { id: "mid",       nome: "MID3",      colore: "#FFFF7F" },
    { id: "editor",    nome: "EDITOR",    colore: "#BFFF7F" },
    { id: "regia",     nome: "REGIA",     colore: "#7FFF7F" }
  ],

  squadre: [
    // ------------------------------------------------------------------ CONTENDER
    { id: "OKC", nome: "Oklahoma City Thunder", ottobre: "contender",
      club: { LORENZO: "contender", PASQUALE: "contender", PROF: "contender" },
      ricevute: [
        { chi: "PASQUALE", testo: "Qui c'è il vincitore del titolo 26-27", t: "1:07:07", verifica: true },
        { chi: "PROF", testo: "Se ritrovano un matchup contro San Antonio partono nettamente sfavoriti", t: "1:11:51" }
      ], record: "11-11", posizione: "10ª a Ovest",
      nota: "Jalen Williams: perone rotto il 25/10, ko anche Wallace. OKC è a .500" },
    { id: "SAS", nome: "San Antonio Spurs", ottobre: "contender",
      club: { LORENZO: "contender", PASQUALE: "contender", PROF: "contender" },
      ricevute: [
        { chi: "LORENZO", testo: "Secondo me quest'anno è l'anno loro: sono i favoriti", t: "1:17:12" },
        { chi: "PASQUALE", testo: "La serie con OKC è il crocevia della stagione", t: "1:17:45", verifica: true }
      ], record: "18-5", posizione: "1ª a Ovest",
      nota: "Wemby 52 punti e 24 rimbalzi contro Dallas; striscia di 12 vittorie" },
    { id: "NYK", nome: "New York Knicks", ottobre: "contender",
      club: { LORENZO: "contender", PASQUALE: "contender", PROF: "contender" },
      ricevute: [
        { chi: "LORENZO", testo: "Campioni in carica: per forza di cose contender", t: "1:04:02" },
        { chi: "PROF", testo: "Difficilmente si ripeteranno, ma sono ancora la squadra da battere", t: "1:05:35" }
      ], record: "12-10", posizione: "6ª a Est",
      nota: "Rinnovo di Towns congelato (lui «molto deluso»); fuori dai quarti di NBA Cup" },
    { id: "PHI", nome: "Philadelphia 76ers", ottobre: "contender",
      club: { LORENZO: "contender", PASQUALE: "contender", PROF: "contender" },
      ricevute: [
        { chi: "LORENZO", testo: "Contender se Embiid rimane sano", t: "1:13:15" },
        { chi: "PROF", testo: "Sono una contender anche senza Embiid", t: "1:13:26" }
      ], record: "18-5", posizione: "1ª a Est",
      nota: "Prima a Est: LeBron e Maxey trascinano" },

    // ------------------------------------------------------------------ PRETENDER
    { id: "DEN", nome: "Denver Nuggets", ottobre: "pretender",
      club: { LORENZO: "pretender", PASQUALE: "pretender", PROF: "pretender" },
      ricevute: [
        { chi: "LORENZO", testo: "Gira tutto attorno ad Aaron Gordon", t: "27:33" },
        { chi: "PASQUALE", testo: "Si sono adagiati sugli allori: credo che pagheranno questa stagione", t: "30:22" }
      ], record: "11-9", posizione: "8ª a Ovest",
      nota: "Jokic all'efficienza più bassa da 7 anni e difesa in calo" },
    { id: "DET", nome: "Detroit Pistons", ottobre: "pretender",
      club: { LORENZO: "indeciso", PASQUALE: "outsider", PROF: "pretender" },
      ricevute: [
        { chi: "PASQUALE", testo: "Non sono abbastanza competitivi per vincere la conference", t: "32:49" },
        { chi: "PROF", testo: "Per me sono una pretender tutta la vita", t: "34:38" }
      ], record: "14-7", posizione: "2ª a Est",
      nota: "Duren rinnovato e poi ko al flessore; ai quarti di NBA Cup" },
    { id: "IND", nome: "Indiana Pacers", ottobre: "pretender",
      club: { LORENZO: "outsider", PASQUALE: "pretender", PROF: "mid" },
      ricevute: [
        { chi: "PROF", testo: "Vado più su mid perché ho paura delle condizioni di Haliburton", t: "45:05" },
        { chi: "PASQUALE", testo: "Gli va dato un credito", t: "46:10" }
      ], record: "8-14", posizione: "11ª a Est",
      nota: "Haliburton tornato dall'Achille, ma fermo dal 26/10 per il flessore" },
    { id: "MIA", nome: "Miami Heat", ottobre: "pretender",
      club: { LORENZO: "pretender", PASQUALE: "pretender", PROF: "pretender" },
      ricevute: [
        { chi: "LORENZO", testo: "Se hai Giannis, un po' pretender lo devi essere", t: "54:29" },
        { chi: "PROF", testo: "Romperanno le scatole per il titolo", t: "55:13" }
      ], record: "13-7", posizione: "3ª a Est",
      nota: "Giannis e Bam funzionano: striscia di sette vittorie" },
    { id: "TOR", nome: "Toronto Raptors", ottobre: "pretender",
      club: { LORENZO: "pretender", PASQUALE: "pretender", PROF: "pretender" },
      ricevute: [
        { chi: "LORENZO", testo: "Piccola hot take: l'arrivo di Kawhi era quello che serviva", t: "1:18:30" },
        { chi: "PROF", testo: "Kawhi andrebbe messo con l'asterisco", t: "1:19:44", verifica: true }
      ], record: "8-13", posizione: "10ª a Est",
      nota: "Kawhi fermo dal 23 ottobre per il ginocchio gonfio" },
    { id: "MIN", nome: "Minnesota Timberwolves", ottobre: "pretender",
      club: { LORENZO: "pretender", PASQUALE: "pretender", PROF: "pretender" },
      ricevute: [
        { chi: "PROF", testo: "Se trovano la quadra, quelli fanno paura", t: "59:48" },
        { chi: "PASQUALE", testo: "Ai playoff con Gobert 40 minuti non vai tanto lontano", t: "1:01:32" }
      ], record: "17-6", posizione: "4ª a Ovest",
      nota: "Edwards operato al ginocchio e Ball ko alla caviglia: la squadra regge lo stesso" },

    // ------------------------------------------------------------------ OUTSIDER
    { id: "BOS", nome: "Boston Celtics", ottobre: "outsider",
      club: { LORENZO: "outsider", PASQUALE: "outsider", PROF: "outsider" },
      ricevute: [
        { chi: "PROF", testo: "Se il sostituto di Jaylen Brown è questo Paul George, più di outsider non vanno", t: "5:40" },
        { chi: "PASQUALE", testo: "Per Giannis dai qualsiasi cosa, altrimenti ti ritrovi PG13", t: "6:10" }
      ], record: "14-8", posizione: "4ª a Est",
      nota: "Serie di sconfitte a fine novembre, Tatum in crisi al tiro" },
    { id: "CHA", nome: "Charlotte Hornets", ottobre: "outsider",
      club: { LORENZO: "outsider", PASQUALE: "outsider", PROF: "outsider" },
      ricevute: [
        { chi: "PROF", testo: "Io me l'accollo: outsider e rischiamo", t: "11:10", verifica: true },
        { chi: "LORENZO", testo: "Ha bisogno di un altro annetto per sbocciare", t: "12:14", verifica: true }
      ], record: "5-15", posizione: "14ª a Est",
      nota: "13 sconfitte in 14 partite; Knueppel di nuovo ko al flessore per un mese" },
    { id: "DAL", nome: "Dallas Mavericks", ottobre: "outsider",
      club: { LORENZO: "outsider", PASQUALE: "outsider", PROF: "outsider" },
      ricevute: [
        { chi: "LORENZO", testo: "Occhio a questi Mavs: se carburano ci fanno divertire", t: "23:26" },
        { chi: "PROF", testo: "Se Kyrie torna ai livelli delle Finals possono essere una pretender", t: "23:44" }
      ], record: "12-9", posizione: "7ª a Ovest",
      nota: "Kyrie è rientrato: con Flagg, cinque vittorie di fila" },
    { id: "CLE", nome: "Cleveland Cavaliers", ottobre: "outsider",
      club: { LORENZO: "pretender", PASQUALE: "outsider", PROF: "outsider" },
      ricevute: [
        { chi: "LORENZO", testo: "Pretender sono", t: "19:18" },
        { chi: "PASQUALE", testo: "Sono scarsi, sono troppo scarsi", t: "22:00" }
      ], record: "9-12", posizione: "8ª a Est",
      nota: "Mobley ko per l'alluce, difesa 29ª; Harden ne ha messi 51 a Indiana" },
    { id: "HOU", nome: "Houston Rockets", ottobre: "outsider",
      club: { LORENZO: "outsider", PASQUALE: "outsider", PROF: "pretender" },
      ricevute: [
        { chi: "PROF", testo: "Faccio il bastian contrario: per me sono una pretender", t: "39:32" },
        { chi: "PASQUALE", testo: "Faranno una stagione deludente", t: "41:51" }
      ], record: "17-5", posizione: "2ª a Ovest",
      nota: "Rientrato VanVleet: 10-1 in casa, migliori nel tiro da tre" },
    { id: "ORL", nome: "Orlando Magic", ottobre: "outsider",
      club: { LORENZO: "outsider", PASQUALE: "outsider", PROF: "outsider" },
      ricevute: [
        { chi: "LORENZO", testo: "Ho sempre tante aspettative sui Magic: puntualmente vengo deluso", t: "1:12:25" }
      ], record: "10-10", posizione: "7ª a Est",
      nota: "Franz Wagner esploso; sette vinte nelle ultime dieci" },
    { id: "LAL", nome: "Los Angeles Lakers", ottobre: "outsider",
      club: { LORENZO: "outsider", PASQUALE: "pretender", PROF: "outsider" },
      ricevute: [
        { chi: "LORENZO", testo: "Se Doncic li prende per mano diventano una squadra insidiosa", t: "50:49" },
        { chi: "PASQUALE", testo: "Bisogna far passare il santo e la festa", t: "51:41" }
      ], record: "17-5", posizione: "3ª a Ovest",
      nota: "Doncic da record: 45 punti, 12 rimbalzi e 11 assist a New Orleans il 2/12" },
    { id: "UTA", nome: "Utah Jazz", ottobre: "outsider",
      club: { LORENZO: "outsider", PASQUALE: "outsider", PROF: "outsider" },
      ricevute: [
        { chi: "PASQUALE", testo: "Gli Utah Jazz saranno forse gli OKC del futuro", t: "1:20:41" }
      ], record: "5-17", posizione: "14ª a Ovest",
      nota: "Il rookie Peterson va a 20 punti a sera; Markkanen e Jackson Jr. ko" },
    { id: "POR", nome: "Portland Trail Blazers", ottobre: "outsider",
      club: { LORENZO: "outsider", PASQUALE: "outsider", PROF: "outsider" },
      ricevute: [
        { chi: "LORENZO", testo: "C'è un punto interrogativo gigante: il fit di Ja Morant con Lillard", t: "1:15:51" }
      ], record: "14-7", posizione: "5ª a Ovest",
      nota: "Miglior avvio da 12 anni; Morant è rientrato e l'intesa con Lillard c'è" },
    { id: "WAS", nome: "Washington Wizards", ottobre: "outsider",
      club: { LORENZO: "outsider", PASQUALE: "outsider", PROF: "outsider" },
      ricevute: [
        { chi: "LORENZO", testo: "Non mi convince Anthony Davis dal punto di vista fisico", t: "1:20:09" },
        { chi: "PASQUALE", testo: "I Wizards sono un casino", t: "1:20:17" }
      ], record: "7-14", posizione: "12ª a Est",
      nota: "Esonerato coach Keefe; Dybantsa a 16 punti di media, Davis spesso fuori" },

    // ------------------------------------------------------------------ MID3
    { id: "PHX", nome: "Phoenix Suns", ottobre: "mid",
      club: { LORENZO: "mid", PASQUALE: "mid", PROF: "mid" },
      ricevute: [
        { chi: "LORENZO", testo: "Non li vedo una squadra che può dire realmente la sua", t: "1:15:21" }
      ], record: "10-11", posizione: "11ª a Ovest",
      nota: "Bridges spesso da centro, Booker a quota 25; tre ko di fila a fine novembre" },
    { id: "ATL", nome: "Atlanta Hawks", ottobre: "mid",
      club: { LORENZO: "outsider", PASQUALE: "mid", PROF: "mid" },
      ricevute: [
        { chi: "LORENZO", testo: "Li metterei outsider: è la mia crociata di quest'anno", t: "1:46" },
        { chi: "PASQUALE", testo: "Dort è overrated: mettiamolo in mid", t: "4:45" }
      ], record: "13-8", posizione: "5ª a Est",
      nota: "Sei vittorie di fila a fine novembre e difesa top-5; il rookie Flemings è titolare" },
    { id: "CHI", nome: "Chicago Bulls", ottobre: "mid",
      club: { LORENZO: "mid", PASQUALE: "mid", PROF: "mid" },
      ricevute: [
        { chi: "PROF", testo: "Caleb Wilson è la next big thing di Chicago dopo Derrick Rose", t: "16:56" },
        { chi: "PASQUALE", testo: "Sono in rebuilding dal '98", t: "14:26" }
      ], record: "8-12", posizione: "9ª a Est",
      nota: "Sei vinte su nove, ora in zona play-in; Giddey primo nella NBA per assist" },
    { id: "GSW", nome: "Golden State Warriors", ottobre: "mid",
      club: { LORENZO: "mid", PASQUALE: "mid", PROF: "mid" },
      ricevute: [
        { chi: "PASQUALE", testo: "Sono mid solo perché c'è Curry, altrimenti sarebbero in regia", t: "36:41" }
      ], record: "11-10", posizione: "9ª a Ovest",
      nota: "Curry fermo dall'11 novembre (obliquo); Butler atteso tra gennaio e febbraio" },

    // ------------------------------------------------------------------ EDITOR
    { id: "BKN", nome: "Brooklyn Nets", ottobre: "editor",
      club: { LORENZO: "editor", PASQUALE: "editor", PROF: "editor" },
      ricevute: [
        { chi: "", testo: "È una squadra skippabile", t: "8:38" }
      ], record: "6-15", posizione: "13ª a Est",
      nota: "Attacco in mano a Randle; il rookie Mikel Brown Jr. è titolare" },
    { id: "LAC", nome: "Los Angeles Clippers", ottobre: "editor",
      club: { LORENZO: "editor", PASQUALE: "editor", PROF: "editor" },
      ricevute: [
        { chi: "LORENZO", testo: "Se devo valutare tutto quello che è successo, so' da editor", t: "47:00" },
        { chi: "PASQUALE", testo: "Una squadra che non ha futuro per i prossimi 10 anni", t: "48:02" }
      ], record: "5-16", posizione: "13ª a Ovest",
      nota: "Sette sconfitte di fila; Ingram, arrivato per Kawhi, fatica" },
    { id: "MEM", nome: "Memphis Grizzlies", ottobre: "editor",
      club: { LORENZO: "editor", PASQUALE: "editor", PROF: "editor" },
      ricevute: [
        { chi: "", testo: "Quest'anno è un anno totalmente di transizione", t: "53:04" }
      ], record: "15-8", posizione: "6ª a Ovest",
      nota: "La squadra più migliorata della lega; il rookie Cam Boozer è subito protagonista" },
    { id: "MIL", nome: "Milwaukee Bucks", ottobre: "editor",
      club: { LORENZO: "editor", PASQUALE: "editor", PROF: "editor" },
      ricevute: [
        { chi: "LORENZO", testo: "Milwaukee quest'anno non ci darà niente", t: "57:21" }
      ], record: "5-18", posizione: "15ª a Est",
      nota: "Dopo la cessione di Giannis, 13 sconfitte di fila: ultimi a Est" },
    { id: "NOP", nome: "New Orleans Pelicans", ottobre: "editor",
      club: { LORENZO: "editor", PASQUALE: "editor", PROF: "editor" },
      ricevute: [
        { chi: "PASQUALE", testo: "Sono la squadra più inutile della storia dell'NBA", t: "1:02:06" }
      ], record: "7-16", posizione: "12ª a Ovest",
      nota: "Nei bassifondi a Ovest: 0-3 senza Zion" },

    // ------------------------------------------------------------------ REGIA
    { id: "SAC", nome: "Sacramento Kings", ottobre: "regia",
      club: { LORENZO: "regia", PASQUALE: "regia", PROF: "regia" },
      ricevute: [
        { chi: "", testo: "È l'unica che merita la regia", t: "1:16:38" }
      ], record: "2-19", posizione: "15ª a Ovest",
      nota: "Peggior record della NBA" }
  ]
};
