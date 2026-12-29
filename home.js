/* THE SWISH CLUB · HOME DEL SITO PUBBLICO (home.html)
   - il mini gioco «tira a canestro»: la mascotte ha la palla in mano; la si prende, si tira indietro e si lascia
     (mouse, dito o tastiera). Niente elastico. Due aiuti per mirare: l'anello della potenza attorno alla palla, dal verde
     al rosso, e una scia corta di cinque palle trasparenti che mostra solo la prima metà del volo (mai tutto l'arco);
   - la mascotte ha cinque posizioni fisse: parte dalla più vicina, a ogni canestro arretra di una, dopo un errore torna
     alla prima (POSTO_DOPO_ERRORE). Solo retina vale sempre 3 punti, ogni altro canestro 2 (nessun bonus per la serie);
   - si gioca 48 secondi; chi batte il proprio record sul dispositivo lo firma con una sigla di tre caratteri, poi si continua
     per la serie di canestri più lunga: due classifiche pubbliche (classifica-comune.js, pagina classifica.html).
     Vedi «I 48 SECONDI» più sotto;
   - a ogni canestro una curiosità sul club, con il link alla pagina giusta;
   - il riquadro del video nasce solo quando si arriva al quintetto, così non copre il gioco.
   Il quintetto lo disegna quintetto.js, come nella pagina del club. Nessuna libreria. I suoni di palla, ferro,
   tabellone e retina li fa home-suoni.js (se manca si gioca in silenzio); la mascotte sono i tre disegni assets/mascotte-tiro-*.svg.

   COSA SI CAMBIA DI SOLITO: l'elenco FATTI qui sotto, e MASCOTTE (subito dopo) se cambiano i disegni della mascotte.
   Tutto il resto legge i dati da dati-quintetto.js. */
(() => {
  'use strict';

  /* =====================================================================================
     FATTI: le curiosità «fisse» su The Swish Club (escono a ogni canestro, insieme a quelle sul quintetto).
       testo   la frase, in maiuscolo, corta (deve stare in tre righe sul telefono)
       azione  la scritta del pulsantino in basso a destra
       social  il nome di un social di dati-quintetto.js (YOUTUBE, TWITCH, INSTAGRAM...): il link si prende da lì.
               Se quel social non ha l'indirizzo, la curiosità non esce.
       url     in alternativa a «social», un indirizzo completo (solo siti verificati) oppure un punto della home (es. #chi-siamo)
     Le curiosità sulle live (voti del club in finale, scelte contro la chat) e sull'ultima puntata in studio NON sono qui:
     si calcolano da sole dai risultati (risultati/tscfufu-*.js) e da dati-puntate.js, più sotto in VOCI.
     ===================================================================================== */
  const FATTI = [
    { testo: 'LORENZO, PASQUALE DA BITONTO, IVAN «IL PROF» E PIER «LO STATISTA»: IL CLUB È QUESTO.', azione: 'CHI SIAMO', url: '#chi-siamo' },
    { testo: "NOT YOUR DAD'S BASKETBALL. MADE FOR GENZ.", azione: 'SEGUI SU INSTAGRAM', social: 'INSTAGRAM' },
    { testo: 'IN LIVE SU TWITCH OGNI LUNEDÌ E GIOVEDÌ.', azione: 'SEGUI SU TWITCH', social: 'TWITCH' },
    { testo: 'THE SWISH CLUB È UN EVOX ORIGINAL.', azione: 'SCOPRI EVOX', url: 'https://www.evox.gg/it' },
    { testo: 'MEDIA PARTNER DI THE SWISH CLUB: PICK-ROLL.', azione: 'VAI A PICK-ROLL', url: 'https://www.pick-roll.com/' }
  ];

  /* =====================================================================================
     MASCOTTE: tutti i numeri dei disegni della mascotte che tira (assets/mascotte-tiro-*.svg), copiati da
     assets/mascotte-tiro.json. Se l'illustratore cambia i disegni basta aggiornare QUESTI numeri: altezza della palla,
     margini, ombra, misura dello sprite e mira di partenza si ricalcolano da soli. I tre disegni hanno le stesse misure.
     La mascotte guarda a destra, verso il canestro: mai specchiarla (la S si leggerebbe al contrario).
     ===================================================================================== */
  const MASCOTTE = {
    FILE: 'assets/mascotte-tiro-', POSE: ['pronta', 'rilascio', 'esulta'],   // FILE + posa + '.svg'
    W: 631, H: 797,                          // viewBox dei disegni
    PALLA_X: 460, PALLA_Y: 112, PALLA_R: 106,// ancora della palla: centro e raggio, nelle unità del viewBox
    PIEDI_Y: 796, PIEDI_X: 190,              // linea d'appoggio dei piedi e loro centro (per l'ombra a terra)
    T_RILASCIO: .30,                         // secondi: per almeno questo tempo dopo il tiro resta il disegno «rilascio» (poi fino all'esito)
    T_ESULTA: .70                            // secondi di «esulta» dopo un canestro, prima della palla nuova
  };

  const T = window.TSCQ || null, Q = (T && T.Q) || {};
  const $ = s => document.querySelector(s);
  const gioco = $('#gioco'), campo = $('#campo'), presa = $('#presa'), invito = $('#invito'), muto = $('#muto');
  const cur = $('#curiosita'), statoSr = $('#stato');
  const orologio = $('#orologio'), secondiEl = $('#secondi'), rigioca = $('#rigioca'), linkClassifica = $('#classifica'), top5 = $('#top5'), dlg = $('#tempo');
  const ARANCIO = '#E8781E', BEIGE = '#D4C0A6', LIME = '#B5F23D', FONT = '"SportHeadline",Impact,"Arial Narrow",sans-serif';
  const TAU = Math.PI * 2, lim = (v, a, b) => Math.min(b, Math.max(a, v));

  /* =====================================================================================
     CURIOSITÀ
     I link alle pagine del sito non sono scritti qui: si leggono dai cinque pulsanti del menu, in ordine
     (club, community, TSCFUFU, tabelloni, giochi), perché nel sito pubblico le pagine cambiano nome.
     Testo e link si calcolano al momento del canestro, con i dati che ci sono in quel momento:
     finché il quintetto non è caricato esce la frase di riserva. I nomi si scrivono sempre con textContent.
     ===================================================================================== */
  const M = [...document.querySelectorAll('#menu .nav a')].map(a => a.getAttribute('href') || '');
  const prova = (f, riserva) => { try { const v = f(); return v == null ? riserva : v; } catch (e) { return riserva; } };
  const ruoli = () => Q.ruoli || [];
  const urlSocial = nome => ((Q.social || []).find(s => s.nome === nome && s.url) || {}).url || '';
  const CASA = prova(() => document.querySelector('a.h-logo').getAttribute('href'), '') || '';   // nella pagina del solo gioco i punti della home (#chi-siamo) passano da qui
  const DEI = { play: 'DEI PLAYMAKER', guardia: 'DELLE GUARDIE', alapiccola: 'DELLE ALI PICCOLE', alagrande: 'DELLE ALI GRANDI', centro: 'DEI CENTRI', sesto: 'DEL SESTO UOMO', allenatore: 'DEGLI ALLENATORI' };
  const liveDi = id => prova(() => { if (!T.sceltaTsc(id)) return null; const r = T.risultato(id); return r && r.sfide && r.sfide.length ? r : null; }, null);
  const cortoDi = (id, pid) => prova(() => { const p = T.giocatore(id, pid); return String(p.corto || p.nome || '').toUpperCase(); }, '');
  const elenco = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' E ' + a[a.length - 1];
  const DALLE_LIVE = id => [
    () => {
      const r = liveDi(id); if (!r) return null;
      const f = r.sfide.reduce((a, b) => (b.r > a.r ? b : a)), perso = f.v === f.a ? f.b : f.a, nome = cortoDi(id, perso), voti = f.club || {};
      if (!nome || !Object.keys(voti).length) return null;
      const contro = Object.keys(voti).filter(k => voti[k] === perso);
      return { testo: !contro.length ? `FINALE ${DEI[id]}: NESSUNO DEL CLUB HA VOTATO ${nome}.` : contro.length === 1 ? `FINALE ${DEI[id]}: ${contro[0]} È L'UNICO DEL CLUB AD AVER VOTATO ${nome}.` : `FINALE ${DEI[id]}: ${elenco(contro)} HANNO VOTATO ${nome}.`, azione: 'I TABELLONI', href: M[3] };
    },
    () => {
      const r = liveDi(id); if (!r) return null;
      const n = r.sfide.filter(s => s.chat && s.chat[0] !== s.chat[1] && (s.chat[0] > s.chat[1] ? s.a : s.b) !== s.v).length;
      return n ? { testo: `TSCFUFU ${DEI[id]}: ${n === 1 ? 'IN 1 SFIDA' : 'IN ' + n + ' SFIDE'} SU ${r.sfide.length} IL CLUB HA SCELTO IL CONTRARIO DELLA CHAT.`, azione: 'I TABELLONI', href: M[3] } : null;
    }
  ];
  const VOCI = [
    // 1 · il miglior playmaker scelto dal club: si dice chi ha perso la finale, non chi ha vinto
    () => {
      const perdente = prova(() => {
        if (!T.sceltaTsc('play')) return '';
        const r = T.risultato('play'), p = r && r.finalista ? T.giocatore('play', r.finalista) : null;
        return p ? String(p.corto || p.nome || '') : '';
      }, '');
      return { testo: perdente ? `IL CLUB HA SCELTO IL MIGLIOR PLAYMAKER DI SEMPRE: IN FINALE HA BATTUTO ${perdente.toUpperCase()}. CHI È?` : 'IL CLUB SCEGLIE IL QUINTETTO MIGLIORE DI SEMPRE, UN RUOLO ALLA VOLTA.', azione: 'SCOPRI IL QUINTETTO', href: M[0] };
    },
    // 2 · club e community hanno scelto lo stesso playmaker? (senza fare nomi)
    () => {
      const uguali = prova(() => { const a = T.sceltaTsc('play'), b = T.sceltaCommunity('play'); return a && b && a.p && b.p ? a.p.id === b.p.id : null; }, null);
      return { testo: uguali === null ? 'ANCHE LA COMMUNITY HA IL SUO QUINTETTO ALL TIME: LO DECIDONO I VOSTRI VOTI.' : uguali ? "CLUB E COMMUNITY SONO D'ACCORDO SUL MIGLIOR PLAYMAKER. SCOPRI CHI È." : "CLUB E COMMUNITY NON SONO D'ACCORDO SUL MIGLIOR PLAYMAKER. TU DA CHE PARTE STAI?", azione: 'IL QUINTETTO DELLA COMMUNITY', href: M[1] };
    },
    // 3 · il primo ruolo con il voto ancora aperto
    () => {
      const v = prova(() => { for (const r of ruoli()) { const s = T.statoVoto(r.id); if (s && s.aperto && r.nome) return { nome: String(r.nome).toUpperCase(), quando: s.quando || '' }; } return null; }, null);
      return { testo: !v ? 'TSCFUFU: UNO CONTRO UNO A ELIMINAZIONE, NE RESTA UNO SOLO.' : v.quando ? `IL VOTO PER ${v.nome} È APERTO FINO AL ${v.quando}: DI' LA TUA.` : `IL VOTO PER ${v.nome} È APERTO: DI' LA TUA.`, azione: 'GIOCA IL TSCFUFU', href: M[2] };
    },
    // 4 · quanti ruoli del quintetto del club sono già decisi (non esce se sono zero o tutti)
    () => {
      const tot = ruoli().length, n = prova(() => ruoli().filter(r => T.sceltaTsc(r.id)).length, 0);
      if (!n || n >= tot) return null;
      return { testo: `QUINTETTO ALL TIME DEL CLUB: ${n === 1 ? `1 RUOLO SU ${tot} GIÀ DECISO` : `${n} RUOLI SU ${tot} GIÀ DECISI`}. GLI ALTRI ARRIVANO IN LIVE.`, azione: 'GUARDA IL QUINTETTO', href: M[0] };
    },
    // 5 e 6 · tabelloni e giochi
    () => ({ testo: 'OGNI TSCFUFU HA IL SUO TABELLONE: TUTTE LE SFIDE, DAL PRIMO TURNO ALLA FINALE.', azione: 'I TABELLONI', href: M[3] }),
    () => ({ testo: 'I GIOCHI DELLE LIVE SI FANNO ANCHE DA CASA: TIER LIST, NPC O STAR, WANTED LEVEL.', azione: 'I GIOCHI', href: M[4] }),
    // 7-12 · i fatti dell'elenco in cima
    ...FATTI.map(f => () => ({ testo: f.testo, azione: f.azione, href: f.url ? (f.url.charAt(0) === '#' && !document.querySelector(f.url) ? CASA + f.url : f.url) : urlSocial(f.social) })),
    // l'ultima puntata in studio con ospite (dati-puntate.js)
    () => { const P = window.TSC_PUNTATE || [], u = P[P.length - 1]; return u ? { testo: `PUNTATA ${u.n} IN STUDIO: OSPITE ${String(u.ospite).toUpperCase()}. LE TROVI TUTTE, DALLA 0.`, azione: 'GUARDA LE PUNTATE', href: 'puntate.html' } : null; },
    // dalle live, per ogni ruolo già giocato: chi del club ha votato lo sconfitto in finale, e quante volte il club ha scelto il contrario della chat
    ...ruoli().flatMap(r => DEI[r.id] ? DALLE_LIVE(r.id) : [])
  ];
  const PRIME = [0, 6, 2];                                 // le prime tre: playmaker del club, il podcast, il voto aperto
  const FINALE = { testo: 'LE HAI VISTE TUTTE: ORA SCEGLI DOVE ANDARE.', azione: 'VAI AL MENU', href: '#menu' };
  const mescola = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let coda = null, viste = 0;
  // la prossima curiosità: nessuna ripetizione nel giro; finito il giro la scheda finale, poi si rimescola
  function prossimaCuriosita() {
    if (!coda) coda = PRIME.filter(i => i < VOCI.length).concat(mescola(VOCI.map((_, i) => i).filter(i => !PRIME.includes(i))));
    while (coda.length) {
      const v = prova(VOCI[coda.shift()], null);
      if (v && v.testo && v.href) { viste++; return v; }  // senza link (social non compilato) si salta
    }
    coda = mescola(VOCI.map((_, i) => i));
    if (viste) { viste = 0; return FINALE; }
    return null;
  }
  function adattaScheda() {                                // il testo più lungo deve starci tutto: se serve si rimpicciolisce
    if (!cur || !cur.classList.contains('piena')) return;
    const t = cur.querySelector('.c-testo'); t.style.fontSize = '';
    for (let f = parseFloat(getComputedStyle(t).fontSize); f > 11 && cur.scrollHeight > cur.clientHeight + 1; ) t.style.fontSize = (f -= 1) + 'px';
  }
  function mostraCuriosita(v) {
    if (!cur) return;
    cur.querySelector('.c-testo').textContent = v.testo;
    cur.querySelector('.c-azione').textContent = v.azione;
    cur.setAttribute('href', v.href);
    if (/^https?:/i.test(v.href)) { cur.target = '_blank'; cur.rel = 'noopener'; }
    else { cur.removeAttribute('target'); cur.removeAttribute('rel'); }
    cur.classList.remove('vuota', 'entra'); cur.classList.add('piena');
    adattaScheda();
    void cur.offsetWidth; cur.classList.add('entra');      // piccolo ingresso (con «meno movimento» il CSS lo spegne)
  }
  let timerSr = 0;
  function annuncia(testo) {                               // l'unica zona letta dai lettori di schermo
    if (!statoSr) return;
    clearTimeout(timerSr); statoSr.textContent = ''; timerSr = setTimeout(() => { statoSr.textContent = testo; }, 60);
  }

  /* =====================================================================================
     VIDEO: l'ultima puntata TSCFUFU (dati-quintetto.js, youtube.pagine.club). Sul computer gira da subito sulla splash, piccola in
     basso a sinistra (home.css), e continua quando si scende al quintetto. Su telefono e tablet il riquadro è la striscia da aprire
     e finché si vede il gioco resta nascosto. Nella pagina del solo gioco (gioca-canestro.html) è sempre la striscia.
     ===================================================================================== */
  const sezQuintetto = $('#quintetto');
  if (gioco) document.body.classList.add('gioco-vista');   // la pagina si apre sul gioco: il video nasce già al suo posto
  if (T && T.video) { try { T.video('club', sezQuintetto && innerWidth >= 900 ? { etichetta: "ULTIMO VIDEO" } : { chiuso: true }); } catch (e) {} }

  if (!gioco || !campo || !presa || !campo.getContext) return;
  let ctx = campo.getContext('2d');                      // «let»: la scia della mira disegna per un attimo su una tela a parte

  /* =====================================================================================
     FISICA
     Unità «u»: vedi misura(). Posizioni in u, altezze dal pavimento verso l'alto, velocità in u al secondo.
     Passo fisso di 1/240 di secondo: la palla più veloce si sposta di circa 0,01u per passo, molto meno dello
     spessore di tabellone e ferro più il raggio: non può attraversarli.
     ===================================================================================== */
  /* FISICA-INIZIO (questo blocco non tocca la pagina: lo prova anche uno script con node) */
  const F = {
    R: .056,                       // raggio della palla (un po' abbondante: palla e mascotte si leggono bene anche sul telefono)
    PAV: .05,                      // il pavimento sta a 0,05u dal fondo del campo
    G: 2.2,                        // gravità
    V0: .8, V1: 2.1,               // velocità del tiro con l'anello vuoto e con l'anello pieno: in mezzo cresce in linea retta
    POT_MIN: .15,                  // sotto questa potenza (0-1) il tiro si annulla
    DT: 1 / 240,                   // passo della fisica
    TAB_X: .07, TAB_SP: .02, TAB_Y0: .50, TAB_Y1: .86,   // tabellone: faccia a 0,07u dal bordo destro, spessore, da-a in altezza
    FERRO_Y: .55, FERRO_DIETRO: .08, FERRO_RW: .135, PUNTA: .010,   // ferro: altezza, punta dietro (vicino al tabellone) dal bordo destro, semiapertura di partenza (larga: perdona), raggio delle punte
    STRINGE: .07, STRETTE_MAX: 5,      // ogni 2 canestri di fila il ferro si stringe del 7% della larghezza di partenza, al massimo STRETTE_MAX volte (a 5 resta largo 1,57 palle: si segna ancora da ogni posizione)
    POSTI: 5, D_VICINA: .50, D_LONTANA: 1.00,   // le posizioni della mascotte: quante, e la distanza della palla dal centro del ferro alla prima (la più vicina) e all'ultima
    E_FERRO: .50, E_FERRO_FACILE: .35,   // rimbalzo sul ferro (più morbido fino al primo canestro)
    E_TAB: .55, E_TERRA: .45, ATTR_TERRA: .8
  };
  // altezza della palla in mano alla mascotte: dai piedi (a terra) all'ancora della palla, in raggi di palla
  F.MANI = (MASCOTTE.PIEDI_Y - MASCOTTE.PALLA_Y) / MASCOTTE.PALLA_R * F.R;
  // la palla non sta mai più a sinistra di così: tutta la mascotte resta dentro il campo
  F.MARGINE_SX = MASCOTTE.PALLA_X / MASCOTTE.PALLA_R * F.R + .02;
  const U_FERRO = 1, U_TAB = 2, U_TERRA = 4, U_DENTRO = 8, U_SOTTO = 16;   // cosa è successo in un passo
  // semiapertura del ferro al livello di difficoltà «stretta» (0 = larghezza piena; può avere i decimali durante l'animazione)
  const semiFerro = stretta => F.FERRO_RW * (1 - F.STRINGE * Math.min(F.STRETTE_MAX, Math.max(0, stretta)));
  // dove stanno canestro e tabellone in un campo largo xR, con il ferro di semiapertura rw. Il ferro si stringe verso il
  // tabellone: la punta dietro (p2) resta ferma, quella davanti (p1) arretra. cx0 = centro del ferro a larghezza piena:
  // da lì si misura la distanza della mascotte, che così non cambia quando il ferro si stringe
  const geometria = (xR, rw = F.FERRO_RW) => ({ xR, rw, p2: xR - F.FERRO_DIETRO, p1: xR - F.FERRO_DIETRO - 2 * rw, cx: xR - F.FERRO_DIETRO - rw, cx0: xR - F.FERRO_DIETRO - F.FERRO_RW, tx: xR - F.TAB_X });
  // POSIZIONI: distanza della palla dal centro del ferro alla posizione n (1 = la più vicina ... F.POSTI = la più lontana),
  // a passi uguali. Su un campo stretto l'ultima si accorcia quanto serve perché la mascotte resti dentro: restano cinque posti diversi
  const distanzaPosto = (g, n) => {
    const lontana = Math.max(F.D_VICINA, Math.min(F.D_LONTANA, g.cx0 - F.MARGINE_SX));
    return F.D_VICINA + (lontana - F.D_VICINA) * (Math.min(F.POSTI, Math.max(1, n)) - 1) / (F.POSTI - 1);
  };
  /* SCIA DELLA MIRA: dove sarebbe la palla in n istanti a distanza uguale, solo nella PRIMA METÀ del volo. Il volo qui finisce
     quando la palla arriverebbe all'altezza del centro del ferro in orizzontale, oppure a terra, oppure fuori dal campo a sinistra
     (quello che viene prima), senza contare gli urti. L'ultimo punto sta quindi a metà strada: suggerisce, non risolve.
     (x0, y0) = la palla in mano, (vx, vy) = la velocità del tiro */
  function puntiScia(g, x0, y0, vx, vy, n) {
    let fine = (vy + Math.sqrt(vy * vy + 2 * F.G * Math.max(0, y0 - F.R))) / F.G;      // quando toccherebbe terra
    if (vx > 1e-6) fine = Math.min(fine, (g.cx - x0) / vx);                             // quando arriverebbe sopra (o sotto) il ferro
    else if (vx < -1e-6) fine = Math.min(fine, (x0 + F.R) / -vx);                       // quando uscirebbe a sinistra
    const out = [];
    for (let k = 1; k <= n; k++) { const q = fine / 2 * k / n; out.push({ x: x0 + vx * q, y: y0 + vy * q - F.G * q * q / 2 }); }
    return out;
  }
  // velocità del tiro per una potenza da 0 a 1
  const velocitaTiro = p => F.V0 + (F.V1 - F.V0) * Math.min(1, Math.max(0, p));
  // urto con una punta del ferro (un cerchio): la palla viene riportata fuori e rimbalza.
  // Risponde -1 se non la tocca, altrimenti la velocità con cui ci è arrivata contro (0 se la sfiora soltanto)
  function urtaPunta(s, cx, cy, e, urti) {
    const dx = s.x - cx, dy = s.y - cy, d2 = dx * dx + dy * dy, rr = F.R + F.PUNTA;
    if (d2 >= rr * rr || d2 === 0) return -1;
    const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vn = s.vx * nx + s.vy * ny;
    s.x = cx + nx * rr; s.y = cy + ny * rr;
    if (vn >= 0) return 0;
    s.vx -= (1 + e) * vn * nx; s.vy -= (1 + e) * vn * ny;
    if (urti && -vn > urti.ferro) { urti.ferro = -vn; urti.nx = nx; urti.ny = ny; }
    return -vn;
  }
  // un passo della palla s = {x, y, vx, vy}. In «urti» (facoltativo) scrive con che velocità ha colpito ferro, tabellone
  // e pavimento (la parte della velocità perpendicolare alla superficie: serve al volume dei suoni) e da che lato (nx, ny)
  function passo(s, g, eFerro, urti) {
    const x0 = s.x, y0 = s.y; let m = 0;
    if (urti) urti.ferro = urti.tab = urti.terra = 0;
    s.vy -= F.G * F.DT; s.x += s.vx * F.DT; s.y += s.vy * F.DT;
    // ferro: le due punte, davanti e dietro
    if (urtaPunta(s, g.p1, F.FERRO_Y, eFerro, urti) >= 0) m |= U_FERRO;
    if (urtaPunta(s, g.p2, F.FERRO_Y, eFerro, urti) >= 0) m |= U_FERRO;
    // tabellone: un rettangolo; conta il punto del rettangolo più vicino al centro della palla
    const qx = Math.min(g.tx + F.TAB_SP, Math.max(g.tx, s.x)), qy = Math.min(F.TAB_Y1, Math.max(F.TAB_Y0, s.y));
    const dx = s.x - qx, dy = s.y - qy, d2 = dx * dx + dy * dy;
    if (d2 < F.R * F.R) {
      let nx, ny;
      if (d2 > 0) { const d = Math.sqrt(d2); nx = dx / d; ny = dy / d; s.x = qx + nx * F.R; s.y = qy + ny * F.R; }
      else { nx = s.x - g.tx < F.TAB_SP / 2 ? -1 : 1; ny = 0; s.x = nx < 0 ? g.tx - F.R : g.tx + F.TAB_SP + F.R; }   // centro dentro il tabellone: fuori dal lato più vicino
      const vn = s.vx * nx + s.vy * ny;
      if (vn < 0) {
        s.vx -= (1 + F.E_TAB) * vn * nx; s.vy -= (1 + F.E_TAB) * vn * ny;
        if (urti) { urti.tab = -vn; urti.nx = nx; urti.ny = ny; }
      }
      m |= U_TAB;
    }
    // pavimento
    if (s.y < F.R) {
      s.y = F.R;
      if (s.vy < 0) {
        if (urti) { urti.terra = -s.vy; urti.nx = 0; urti.ny = 1; }
        s.vy = -s.vy * F.E_TERRA; s.vx *= F.ATTR_TERRA; if (s.vy < .08) s.vy = 0;
      }
      m |= U_TERRA;
    }
    // piano del ferro: il centro lo attraversa tra le due punte? dall'alto è canestro, dal basso no
    if ((y0 > F.FERRO_Y) !== (s.y > F.FERRO_Y)) {
      const xc = x0 + (s.x - x0) * (y0 - F.FERRO_Y) / (y0 - s.y);
      if (xc > g.p1 && xc < g.p2) m |= s.y < y0 ? U_DENTRO : U_SOTTO;
    }
    return m;
  }
  // esito di un tiro senza disegnarlo, con le stesse regole del gioco: 0 fuori, 1 canestro toccando ferro o tabellone, 2 solo retina.
  // d = distanza dal centro del ferro a larghezza piena, gradi = angolo del tiro, pot = potenza 0-1
  function esitoTiro(g, d, gradi, pot, eFerro) {
    const a = gradi * Math.PI / 180, v = velocitaTiro(pot), s = { x: g.cx0 - d, y: F.MANI, vx: Math.cos(a) * v, vy: Math.sin(a) * v };
    let toccato = false, sotto = false;
    for (let i = Math.round(4 / F.DT); i > 0; i--) {
      const m = passo(s, g, eFerro);
      if (m & (U_FERRO | U_TAB)) toccato = true;
      if (m & U_SOTTO) sotto = true;
      if ((m & U_DENTRO) && !sotto) return toccato ? 1 : 2;
      if ((m & U_TERRA) || s.x < -F.R || s.x > g.xR + F.R) return 0;
    }
    return 0;
  }
  // la potenza «facile» per un angolo: il centro della fascia più larga di tiri da solo retina (se non c'è, di canestri).
  // Serve alla mira di partenza della tastiera: calcolata qui resta giusta anche se cambiano mascotte o canestro
  function potenzaFacile(g, d, gradi, eFerro) {
    for (const minimo of [2, 1]) {
      let lungo = 0, centro = 0, da = 0, n = 0;
      for (let i = Math.ceil(F.POT_MIN * 100); i <= 101; i++) {
        if (i <= 100 && esitoTiro(g, d, gradi, i / 100, eFerro) >= minimo) { if (!n++) da = i; }
        else { if (n > lungo) { lungo = n; centro = (da + i - 1) / 200; } n = 0; }
      }
      if (lungo >= 3) return Math.round(centro * 100) / 100;
    }
    return .5;
  }
  /* FISICA-FINE */

  /* =====================================================================================
     STATO DEL GIOCO      pronto → mira → volo → (canestro | errore) → pronto
     «pausa» = palla in mano ma non si può prendere: è aperto il pannello di fine tempo
     ===================================================================================== */
  /* POSIZIONI DELLA MASCOTTE (le distanze sono in F: POSTI, D_VICINA, D_LONTANA). Si parte sempre dalla posizione 1, la più vicina;
     dopo ogni canestro una posizione più lontano, fino all'ultima, dove si resta finché la serie continua.
     POSTO_DOPO_ERRORE dice dove si va dopo un errore:  'prima' = si torna alla posizione 1;  'vicina' = una posizione più vicino. */
  const POSTO_DOPO_ERRORE = 'prima';
  const ANGOLO_TASTIERA = 60;                // mira da tastiera di partenza: questo angolo, con la potenza che dalla posizione 1 fa solo retina (potenzaFacile)
  const SCIA = 5, SCIA_VICINA = .55, SCIA_LONTANA = .12;   // la scia della mira: quante palle trasparenti, e quanto si vedono la prima e l'ultima
  const CHIAVE = 'tsc_home_record';
  const mqRidotto = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let RIDOTTO = !!(mqRidotto && mqRidotto.matches);        // «meno movimento»: restano mira, volo e canestro
  let W = 0, H = 0, u = 1, dpr = 1, geo = geometria(1.3), tiroPx = 110, alto = 56;
  let stato = 'pronto', posto = 1;                         // posto: la posizione della mascotte, da 1 a F.POSTI
  const riposo = { x: 0, y: F.MANI }, palla = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, giro: 0 };
  const tiro = { x: 0, y: 0 };                             // la trazione: direzione del tiro, lunga da 0 a 1 (= la potenza)
  const urti = { ferro: 0, tab: 0, terra: 0, nx: 0, ny: 0 };
  let puntatore = null, inizioX = 0, inizioY = 0;          // il dito o il mouse che sta tirando, e dove ha preso la palla
  let miraTastiera = false, angolo = ANGOLO_TASTIERA, potenza = .5, potenzaPronta = false;   // mira da tastiera: gradi e potenza (0-1)
  let punti = 0, serie = 0, canestri = 0;
  let toccoFerro = false, toccoTab = false, daSotto = false, discesa = '', tVolo = 0, attesa = 0;
  let rete = 0, reteV = 0, tAnim = 0, accumulo = 0, scritta = null;
  let posa = 'pronta', scorri = 0, scorriDa = 0;           // disegno della mascotte; scivolata verso il posto nuovo
  let stretta = 0, strettaDa = 0, strettaT = 0, avviso = null;   // quante volte è stretto il ferro adesso, da quanto partiva l'animazione, tempo che le resta; scritta «più stretto»
  let lampo = 0, onda = 0, botta = 0, bottaK = 0, bottaA = 0;   // retina lime, anello d'urto, palla schiacciata dall'urto
  const particelle = [];
  let presaFatta = false, invitoVisibile = true, timerInvito = 0;
  let inVista = !('IntersectionObserver' in window), raf = 0, prec = 0;
  const T_SCORRI = .28, T_LAMPO = .35, T_BOTTA = .14, T_STRETTA = .5;

  // record: il massimo dei punti, salvato sul dispositivo (se il browser lo blocca si gioca lo stesso)
  let record = 0;
  try { record = Math.max(0, parseInt(localStorage.getItem(CHIAVE), 10) || 0); } catch (e) {}
  const recordAllArrivo = record; let recordDetto = false;
  const salvaRecord = () => { try { localStorage.setItem(CHIAVE, String(record)); } catch (e) {} };
  const numeri = document.querySelectorAll('#punti b');    // nell'ordine: punti, serie, record, serie migliore
  function aggiornaPunti() {                               // il numero che cambia fa un piccolo salto (home.css)
    [punti, serie, record, serieRecord].forEach((v, i) => {
      const b = numeri[i]; if (!b || b.textContent === String(v)) return;
      b.textContent = v;
      const p = b.parentNode; p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop');
    });
  }

  /* ----------------------------------------------------------------- suoni (home-suoni.js): se manca si gioca in silenzio */
  function suona(nome, valore) {
    const s = window.TSCSuoni;
    if (s && typeof s[nome] === 'function') { try { return s[nome](valore); } catch (e) {} }
  }
  const forza = v => Math.min(1, Math.abs(v) / F.V1);      // volume di un urto: velocità contro la superficie su velocità massima del tiro
  function mostraMuto() {
    if (!muto) return;
    const zitto = !!suona('muto');
    muto.setAttribute('aria-pressed', zitto ? 'false' : 'true');
    muto.setAttribute('aria-label', zitto ? 'Audio spento' : 'Audio attivo');
    muto.classList.toggle('spento', zitto);
  }
  if (muto) {
    if (!window.TSCSuoni) muto.hidden = true;
    else {
      mostraMuto();
      muto.addEventListener('click', () => {
        suona('sblocca');
        const zitto = suona('muto', !suona('muto'));
        mostraMuto();
        if (!zitto) suona('rimbalzo', .5);                 // un colpo di palla: «l'audio è acceso»
      });
    }
  }

  /* ----------------------------------------------------------------- mascotte: i tre disegni, già pronti alla misura giusta */
  const fogli = {};
  MASCOTTE.POSE.forEach(nome => {
    const f = fogli[nome] = { img: new Image(), ok: false, tela: null }, file = MASCOTTE.FILE + nome + '.svg';
    f.img.onload = () => {
      if (f.img.naturalWidth) { f.ok = true; preparaFoglio(f); sveglia(); return; }
      // un SVG senza width e height in qualche browser non ha misure e non si può stampare: lo si rilegge e gliele si aggiunge
      if (f.riprovato || !window.fetch || !window.URL || !URL.createObjectURL) return;
      f.riprovato = true;
      fetch(file).then(x => x.text()).then(t => {
        f.img.src = URL.createObjectURL(new Blob([t.replace(/<svg\b(?![^>]*\swidth=)/, '<svg width="' + MASCOTTE.W + '" height="' + MASCOTTE.H + '"')], { type: 'image/svg+xml' }));
      }).catch(() => {});
    };
    f.img.onerror = () => { f.ok = false; };               // senza disegno si gioca lo stesso: restano palla e anello
    f.img.src = file;
  });
  // il disegno (vettoriale) si stampa una volta sola su una tela fuori schermo, alla misura di adesso: poi si copia e basta
  function preparaFoglio(f) {
    if (!f.ok || !W) return;
    const k = F.R * u / MASCOTTE.PALLA_R * dpr, w = Math.max(1, Math.round(MASCOTTE.W * k)), h = Math.max(1, Math.round(MASCOTTE.H * k));
    try {
      const t = f.tela || document.createElement('canvas');
      t.width = w; t.height = h;
      t.getContext('2d').drawImage(f.img, 0, 0, w, h);
      f.tela = t;
    } catch (e) { f.tela = null; }
  }

  const X = x => x * u, Y = y => H - (F.PAV + y) * u;      // da u a pixel del campo (ancorato in basso)
  const eFerro = () => canestri ? F.E_FERRO : F.E_FERRO_FACILE;
  const nonSiVede = () => !inVista || document.hidden;      // gioco fuori dallo schermo o scheda in secondo piano: l'orologio è fermo e non si tira
  const fuocoVisibile = () => { try { return presa.matches(':focus-visible'); } catch (e) { return document.activeElement === presa; } };
  function cambiaStato(s) {                                // 'pausa' compresa: la presa resta ferma
    stato = s;
    presa.classList.toggle('ferma', s !== 'pronto' && s !== 'mira');   // fuori da pronto e mira la presa non prende i tocchi
    gioco.classList.toggle('mira', s === 'mira');
  }

  // la mascotte con la palla in mano: piedi sempre a terra, cambia solo la distanza dal canestro.
  // Mai oltre il margine sinistro, così testa e coda restano dentro (distanzaPosto: su un campo stretto le posizioni si avvicinano)
  function mettiPalla() {
    riposo.x = geo.cx0 - distanzaPosto(geo, posto); riposo.y = F.MANI;
    palla.x = riposo.x; palla.y = riposo.y; palla.vx = palla.vy = 0; palla.rot = 0; palla.giro = 0;
    presa.style.left = X(riposo.x) + 'px'; presa.style.top = Y(riposo.y) + 'px';   // la presa segue la palla
  }
  // il ferro alla larghezza di adesso (durante l'animazione a metà strada tra il livello di prima e quello nuovo)
  function ferroOra() {
    const f = strettaT / T_STRETTA, k = 1 - f * f * (3 - 2 * f);       // da 0 a 1, con partenza e arrivo dolci
    geo = geometria(W ? W / u : 1.3, semiFerro(strettaDa + (stretta - strettaDa) * k));
  }
  // la mira di partenza della tastiera: l'angolo di sempre e la potenza che dalla posizione 1 fa solo retina, con il ferro largo.
  // Si rimette solo quando si riparte dalla posizione 1 per forza (arrivo, nuovi 48 secondi, inizio della serie libera):
  // alle altre posizioni la mira resta quella lasciata da chi gioca, che la sposta con le frecce (altrimenti basterebbe premere Invio)
  function miraFacile() {
    const g = geometria(W ? W / u : 1.3);
    angolo = ANGOLO_TASTIERA; potenza = potenzaFacile(g, distanzaPosto(g, 1), angolo, eFerro());
  }

  /* ----------------------------------------------------------------- mira e tiro
     Nessun elastico. Aiutano l'anello della potenza attorno alla palla e la scia corta della prima metà del volo (disegnaScia). */
  function nascondiInvito() {
    presaFatta = true; clearTimeout(timerInvito);
    if (invitoVisibile) { invitoVisibile = false; if (invito) invito.hidden = true; }
  }
  // l'invito ricompare dopo 6 secondi fermi, finché non è arrivato il primo canestro
  function programmaInvito() {
    clearTimeout(timerInvito);
    if (canestri || !presaFatta) return;
    timerInvito = setTimeout(() => { if (!canestri && stato === 'pronto') { invitoVisibile = true; if (invito) invito.hidden = false; sveglia(); } }, 6000);
  }
  function miraDaTastiera() {
    if ((stato !== 'pronto' && stato !== 'mira') || nonSiVede()) return;
    const a = angolo * Math.PI / 180;
    miraTastiera = true; scorri = 0; tiro.x = Math.cos(a) * potenza; tiro.y = Math.sin(a) * potenza;
    cambiaStato('mira'); sveglia();
  }
  function annullaMira() {                                 // nessun tiro e nessun errore: la palla resta in mano
    if (puntatore !== null) { const p = puntatore; puntatore = null; try { presa.releasePointerCapture(p); } catch (e) {} }
    miraTastiera = false; tiro.x = tiro.y = 0;
    if (stato === 'mira') cambiaStato('pronto');
    programmaInvito(); sveglia();
  }
  function tira() {
    const len = Math.hypot(tiro.x, tiro.y), pot = Math.min(1, len);
    if (stato !== 'mira' || pot < F.POT_MIN || (fase === '48' && scaduto)) return annullaMira();   // a tempo scaduto non parte più nessun tiro (nella serie libera sì)
    if (fase === '48' && !partito) partito = true;                     // l'orologio dei 48 secondi parte al primo tiro lasciato
    const v = velocitaTiro(pot);
    palla.x = riposo.x; palla.y = riposo.y; palla.vx = tiro.x / len * v; palla.vy = tiro.y / len * v;
    palla.rot = 0; palla.giro = palla.vx < 0 ? 7 : -7;                 // la palla lascia la mano girando all'indietro
    toccoFerro = toccoTab = daSotto = false; discesa = ''; tVolo = 0; accumulo = 0; botta = 0;
    miraTastiera = false; tiro.x = tiro.y = 0; posa = 'rilascio'; scorri = 0;
    if (strettaT > 0) { strettaT = 0; ferroOra(); }                    // il ferro non cambia mai con la palla in volo: se si stava stringendo, finisce subito
    suona('tiro', pot);
    nascondiInvito(); cambiaStato('volo'); sveglia();
  }

  // trascinamento: la trazione è «dove ho preso la palla» meno «dove sono ora», così non conta il punto esatto in cui la si prende.
  // Il tiro parte dalla parte opposta; la potenza è la lunghezza del trascinamento (tiroPx pixel = anello pieno).
  presa.addEventListener('pointerdown', e => {
    if (e.button !== 0 || puntatore !== null || nonSiVede() || (stato !== 'pronto' && !(stato === 'mira' && miraTastiera))) return;
    suona('sblocca');                                      // l'audio può partire solo da un gesto vero
    puntatore = e.pointerId; inizioX = e.clientX; inizioY = e.clientY;
    try { presa.setPointerCapture(e.pointerId); } catch (x) {}         // il trascinamento continua anche fuori dal riquadro
    miraTastiera = false; tiro.x = tiro.y = 0; scorri = 0;
    nascondiInvito(); cambiaStato('mira'); sveglia();
  });
  presa.addEventListener('pointermove', e => {
    if (e.pointerId !== puntatore || stato !== 'mira') return;
    let tx = (inizioX - e.clientX) / tiroPx, ty = (e.clientY - inizioY) / tiroPx;   // sullo schermo le y scendono, nel campo salgono
    const len = Math.hypot(tx, ty);
    if (len > 1) { tx /= len; ty /= len; }
    tiro.x = tx; tiro.y = ty;
    sveglia();
  });
  presa.addEventListener('pointerup', e => {
    if (e.pointerId !== puntatore) return;
    puntatore = null; try { presa.releasePointerCapture(e.pointerId); } catch (x) {}
    tira();
    presa.blur();                                          // così le frecce tornano a scorrere la pagina
  });
  presa.addEventListener('pointercancel', e => { if (e.pointerId === puntatore) annullaMira(); });
  presa.addEventListener('lostpointercapture', e => { if (e.pointerId === puntatore) annullaMira(); });   // presa persa senza rilascio
  presa.addEventListener('contextmenu', e => e.preventDefault());
  // tastiera, solo con il fuoco visibile sulla palla: frecce su/giù angolo, destra/sinistra potenza, Invio o Spazio tira
  presa.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (stato === 'mira') annullaMira(); presa.blur(); return; }
    if (!fuocoVisibile() || puntatore !== null || nonSiVede()) return;
    if (e.key === 'Enter' || e.key === ' ') { suona('sblocca'); return; }   // il tiro arriva subito dopo, come clic
    if (e.key === 'ArrowUp') angolo = Math.min(86, angolo + 2);
    else if (e.key === 'ArrowDown') angolo = Math.max(10, angolo - 2);
    else if (e.key === 'ArrowRight') potenza = Math.min(1, +(potenza + .02).toFixed(2));
    else if (e.key === 'ArrowLeft') potenza = Math.max(.2, +(potenza - .02).toFixed(2));
    else return;
    e.preventDefault();                                    // solo i tasti usati: gli altri restano alla pagina
    suona('sblocca'); nascondiInvito();
    if (stato === 'pronto' || stato === 'mira') { miraDaTastiera(); annuncia(`Angolo ${angolo} gradi, potenza ${Math.round(potenza * 100)} per cento.`); }
  });
  presa.addEventListener('click', e => {                   // Invio e Spazio arrivano come clic «senza mouse» (detail 0)
    if (e.detail !== 0 || puntatore !== null || nonSiVede()) return;
    suona('sblocca');
    if (stato === 'pronto') miraDaTastiera();
    if (stato === 'mira') tira();
  });
  presa.addEventListener('focus', () => { if (stato === 'pronto' && fuocoVisibile()) miraDaTastiera(); });
  presa.addEventListener('blur', () => { if (miraTastiera) annullaMira(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && stato === 'mira' && !miraTastiera) annullaMira(); });

  /* =====================================================================================
     I 48 SECONDI, LA SIGLA E LA SERIE
     fase '48'     si gioca a tempo. L'orologio parte al primo tiro lasciato; allo zero non parte più nessun tiro, ma la palla
                   già in volo vale ancora (canestro sulla sirena);
     fase 'tempo'  pannello di fine tempo aperto: il punteggio e la sigla di tre caratteri per la classifica, oppure «SALTA»;
     fase 'serie'  si continua senza orologio per la serie di canestri più lunga. Con la sigla appena confermata la serie va da
                   sola nella seconda classifica ogni volta che finisce ed è la migliore inviata da questo dispositivo.
     Ogni ingresso nella pagina riparte dai 48 secondi. Lettura, controlli e invio delle classifiche: classifica-comune.js
     (se quel file manca si gioca lo stesso, senza sigla). Il punteggio massimo possibile in 48 secondi è scritto lì (TIPI):
     se qui cambiano DURATA, i punti di un canestro o i tempi della mascotte, quel numero va ricalcolato.
     ===================================================================================== */
  const DURATA = 48, ULTIMI = 5;                           // secondi di gioco; negli ultimi ULTIMI l'orologio diventa arancio e batte
  const GUARDIA = 600;                                     // millisecondi: appena aperto, il pannello ignora Invio, clic ed Esc (chi stava tirando non conferma per sbaglio)
  const C = window.TSCClassifica || null;
  const CHIAVE_SERIE = 'tsc_home_serie';                   // la serie più lunga fatta su questo dispositivo (come CHIAVE per i punti)
  const INVITO_48 = invito ? invito.textContent : '';
  let fase = '48', partito = false, scaduto = false, resto = DURATA, secondiMostrati = -1;
  /* CHI FIRMA. In classifica va solo chi batte il proprio record su questo dispositivo, qualunque sigla abbia usato:
       punti    il record è quello della targhetta RECORD (CHIAVE): a tempo scaduto la sigla si chiede solo se i punti superano
                il record com'era all'inizio del giro (recordInizio);
       serie    serieRecord, salvato con CHIAVE_SERIE: una serie si invia solo se lo supera (e lo diventa).
     firma dice con che sigla si invia in questa visita:
       'mai'  nessuna sigla chiesta finora: vale quella già salvata sul dispositivo; se non c'è, alla prima serie record la si chiede
       'si'   sigla confermata in questa visita (siglaVisita)
       'no'   pannello della sigla saltato: fino a una nuova conferma non si invia niente */
  let serieRecord = 0, serieGiro = 0;                      // la serie più lunga del dispositivo, e la più lunga dall'ultima partenza dei 48 secondi
  try { serieRecord = Math.max(0, parseInt(localStorage.getItem(CHIAVE_SERIE), 10) || 0); } catch (e) {}
  const salvaSerie = () => { try { localStorage.setItem(CHIAVE_SERIE, String(serieRecord)); } catch (e) {} };
  let firma = 'mai', siglaVisita = '';
  let serieDaFirmare = 0, chiediSigla = false;             // una serie record non ancora inviata (0 = nessuna); e se va chiesta la sigla con la palla nuova
  let pannello = '48', segna48 = false;                    // quale pannello è aperto ('48' fine tempo, 'serie' sigla per la serie record); e se firma i punti
  let attesa48 = null;                                     // { s, v }: l'invito dice «punti segnati» e aspetta di sapere se l'invio è partito
  const sospesi = [];                                      // invii non partiti (rete): si riprovano più tardi
  let recordInizio = record, chiede = false, tAperto = 0;
  const targa = nome => document.querySelector('#punti .p-' + nome);

  // i secondi che restano, interi: 48 alla partenza, 1 durante l'ultimo secondo, 0 a tempo scaduto
  function mostraOrologio() {
    const s = Math.max(0, Math.ceil(resto - 1e-6)), cambia = secondiMostrati >= 0 && s !== secondiMostrati;
    if (s === secondiMostrati) return;
    secondiMostrati = s;
    if (secondiEl) secondiEl.textContent = s;
    const urgente = partito && s <= ULTIMI;
    if (partito && cambia && s === 10) annuncia('Mancano 10 secondi.');
    gioco.classList.toggle('urgente', urgente);
    if (!orologio) return;
    orologio.classList.toggle('urgente', urgente);
    if (urgente && cambia) {                               // il numero batte a ogni secondo (con «meno movimento» cambia solo colore)
      orologio.classList.remove('batte'); void orologio.offsetWidth; orologio.classList.add('batte');
      if (s > 0) suona('tic');
    }
  }
  // quello che si vede in alto: orologio e PUNTI, SERIE, RECORD nei 48 secondi; dopo, «RIGIOCA» e SERIE, SERIE MIGLIORE
  function mostraFase() {
    const libera = fase === 'serie', nascondi = (e, si) => { if (e) e.hidden = si; };
    nascondi(orologio, libera); nascondi(rigioca, !libera);
    nascondi(targa('punti'), libera); nascondi(targa('record'), libera); nascondi(targa('migliore'), !libera);
    if (libera) gioco.classList.remove('urgente');
    misuraAlto();
  }
  // fin dove arrivano targhette e pulsanti in alto: sotto ci stanno l'invito (--alto, home.css) e le parole del tiro
  function misuraAlto() {
    const sotto = e => e && !e.hidden ? e.offsetTop + e.offsetHeight : 0;
    alto = Math.max(sotto(document.getElementById('punti')), sotto(muto)) + 6;
    gioco.style.setProperty('--alto', alto + 4 + 'px');
  }
  function scriviInvito(testo) {
    clearTimeout(timerInvito); presaFatta = false; invitoVisibile = true;
    if (invito) { invito.textContent = testo; invito.hidden = false; }
  }

  /* ----------------------------------------------------------------- invio alle classifiche
     «IN CLASSIFICA!» si dice solo quando l'invio è partito davvero: poi(esito) arriva a quel punto ('inviato', 'errore'...).
     Un invio non partito resta in «sospesi» e si riprova (riprova) quando finisce una serie, rigiocando, lasciando la pagina;
     classifica-comune.js lo tiene anche sul dispositivo e lo rimanda alla prossima lettura del foglio. */
  function invia(tipo, s, v, poi) {
    C.invia(tipo, s, v).then(e => {
      const i = sospesi.findIndex(x => x.tipo === tipo && x.s === s && x.v === v);
      if (e === 'errore') { if (i < 0) sospesi.push({ tipo, s, v, poi }); } else if (i >= 0) sospesi.splice(i, 1);
      if (poi) poi(e);
    }, () => {});
  }
  function riprova() { if (C) sospesi.slice().forEach(x => invia(x.tipo, x.s, x.v, x.poi)); }
  // la sigla con cui si può inviare adesso senza chiedere niente ('' = nessuna)
  const siglaPronta = () => !C ? '' : firma === 'si' ? siglaVisita : firma === 'mai' ? C.sigla() : '';
  // la serie record da firmare, se c'è: parte con la sigla pronta. Risponde vero se invece la sigla va chiesta
  function firmaSerie() {
    if (!C || !serieDaFirmare) return false;
    if (firma === 'no') { serieDaFirmare = 0; return false; }          // sigla saltata: quella serie non si invia
    const s = siglaPronta(), v = Math.min(serieDaFirmare, C.TIPI.serie.max);
    if (!s) return true;
    serieDaFirmare = 0;
    invia('serie', s, v, e => {
      if (e !== 'inviato') return;
      avviso = { testo: 'SERIE DI ' + v + ' IN CLASSIFICA!', t: 0, vita: 2 };
      if (fase === 'serie') annuncia(`Serie di ${v} segnata in classifica.`);
      sveglia();
    });
    return false;
  }
  // cosa dire della serie quando si gioca senza orologio: in classifica va solo quella che supera la migliore del dispositivo
  function invitoSerie() {
    if (!C) return 'ORA LA SERIE PIÙ LUNGA: QUANTI CANESTRI DI FILA FAI?';
    if (firma === 'no') return 'SERIE FUORI CLASSIFICA: PER FIRMARE SERVE UN NUOVO RECORD NEI 48 SECONDI.';
    return serieRecord > 0 ? `ORA LA SERIE: VA IN CLASSIFICA SOLO SE SUPERA LA TUA MIGLIORE (${serieRecord}).` : 'ORA LA SERIE PIÙ LUNGA: LA TUA MIGLIORE VA IN CLASSIFICA.';
  }
  // l'invio dei punti è finito ('inviato' oppure 'errore'): l'invito di fine pannello, se si vede ancora, dice com'è andata.
  // Dopo un invio non riuscito si riprova (riprova): quando parte, lo dice la scritta piccola sotto il canestro
  function esito48(s, v, esito) {
    const a = attesa48;
    if (!a || a.s !== s || a.v !== v) return;
    if (fase === 'tempo') { a.esito = esito; return; }     // il pannello si sta ancora chiudendo: lo riprende finePannello
    if (fase !== 'serie' || (esito !== 'inviato' && esito !== 'errore')) { attesa48 = null; return; }
    const ok = esito === 'inviato', dopo = !!a.fallito;
    if (ok) attesa48 = null; else if (dopo) return; else a.fallito = true;
    const testo = (ok ? `${s}: ${v} ${v === 1 ? 'PUNTO' : 'PUNTI'} IN CLASSIFICA! ` : 'INVIO NON RIUSCITO: RIPROVO DA SOLO. ') + invitoSerie();
    if (invito && invitoVisibile && !dopo) invito.textContent = testo;
    else if (ok) avviso = { testo: `${s}: ${v} IN CLASSIFICA!`, t: 0, vita: 2 };
    annuncia(dopo ? `${s}: ${v} ${v === 1 ? 'punto' : 'punti'} in classifica.` : testo);
    sveglia();
  }

  /* ----------------------------------------------------------------- pannello di fine tempo: punteggio e sigla
     Tre caselle, ognuna una lettera o una cifra, come nei cabinati. Tastiera: su e giù cambiano il carattere, sinistra e destra
     spostano, una lettera o una cifra si scrive e passa alla casella dopo, Invio conferma, Esc salta. Dito: le frecce sopra e sotto. */
  const CARATTERI = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const caselle = [], soste = [];                          // le tre caselle { el, i }; e come fermare le frecce tenute premute
  const elErrore = $('#t-errore'), btnSegna = $('#t-segna'), btnAncora = $('#t-ancora'), btnSalta = $('#t-salta');
  const nativo = !!(dlg && typeof dlg.showModal === 'function');   // senza <dialog> (browser vecchi) il pannello si apre lo stesso, come riquadro semplice
  function scriviCasella(n, i) {
    const c = caselle[n], tot = CARATTERI.length; if (!c) return;
    c.i = ((i % tot) + tot) % tot;
    c.el.textContent = CARATTERI[c.i]; c.el.setAttribute('aria-valuenow', c.i + 1); c.el.setAttribute('aria-valuetext', CARATTERI[c.i]);
    if (elErrore) elErrore.textContent = '';
  }
  const siglaScritta = () => caselle.map(c => CARATTERI[c.i]).join('');
  // freccia tenuta premuta: un passo subito, poi di seguito
  function ripeti(b, fai) {
    let t1 = 0, t2 = 0;
    const basta = () => { clearTimeout(t1); clearInterval(t2); t1 = t2 = 0; b.classList.remove('premuto'); };
    soste.push(basta);
    b.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); basta(); b.classList.add('premuto'); fai(); t1 = setTimeout(() => { t2 = setInterval(fai, 95); }, 380); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, basta));
    b.addEventListener('mousedown', e => e.preventDefault());          // il fuoco resta sulla casella, non passa alla freccia
    b.addEventListener('click', e => { if (e.detail === 0) fai(); });  // clic «senza puntatore» (lettori di schermo)
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  function tastoCasella(e, n) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, su = k.length === 1 ? k.toUpperCase() : '';
    if (k === 'ArrowUp') scriviCasella(n, caselle[n].i + 1);
    else if (k === 'ArrowDown') scriviCasella(n, caselle[n].i - 1);
    else if (k === 'ArrowRight') caselle[Math.min(caselle.length - 1, n + 1)].el.focus();
    else if (k === 'ArrowLeft' || k === 'Backspace') caselle[Math.max(0, n - 1)].el.focus();
    else if (k === 'Enter') { if (!e.repeat) conferma(); }
    else if (su && CARATTERI.includes(su)) { scriviCasella(n, CARATTERI.indexOf(su)); if (n < caselle.length - 1) caselle[n + 1].el.focus(); }
    else if (k !== ' ') return;                            // lo spazio non fa niente (e non fa scorrere la pagina)
    e.preventDefault();
  }
  (function creaCaselle() {
    const box = $('#t-caselle'); if (!box) return;
    const freccia = giu => '<svg viewBox="0 0 22 13" aria-hidden="true" focusable="false"><path d="' + (giu ? 'M1 1h20L11 12z' : 'M1 12h20L11 1z') + '"/></svg>';
    ['Primo', 'Secondo', 'Terzo'].forEach((nome, n) => {
      const c = document.createElement('div'), el = document.createElement('div');
      const frecce = [1, -1].map(verso => {
        const b = document.createElement('button');
        b.type = 'button'; b.tabIndex = -1; b.innerHTML = freccia(verso < 0);
        b.setAttribute('aria-label', nome + ' carattere: ' + (verso > 0 ? 'successivo' : 'precedente'));
        ripeti(b, () => { scriviCasella(n, caselle[n].i + verso); el.focus(); });
        return b;
      });
      c.className = 't-casella'; el.className = 't-lettera'; el.tabIndex = 0;
      el.setAttribute('role', 'spinbutton'); el.setAttribute('aria-label', nome + ' carattere della sigla');
      el.setAttribute('aria-valuemin', 1); el.setAttribute('aria-valuemax', CARATTERI.length);
      el.addEventListener('keydown', e => tastoCasella(e, n));
      c.append(frecce[0], el, frecce[1]); box.appendChild(c);
      caselle.push({ el, i: 0 });
      scriviCasella(n, 0);
    });
  })();
  // il pannello sta sopra il riquadro del gioco (al centro dello schermo se il gioco non si vede), sempre tutto dentro lo schermo
  function mettiPannello() {
    if (!dlg || !dlg.hasAttribute('open')) return;
    const r = gioco.getBoundingClientRect(), w = dlg.offsetWidth, h = dlg.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const siVede = r.bottom > 60 && r.top < vh - 60;
    dlg.style.left = lim((siVede ? r.left + r.width / 2 : vw / 2) - w / 2, 8, Math.max(8, vw - w - 8)) + 'px';
    dlg.style.top = lim((siVede ? r.top + r.height / 2 : vh / 2) - h / 2, 8, Math.max(8, vh - h - 8)) + 'px';
  }
  function chiudiPannello(esito) {                         // 'segna', 'ancora' oppure 'salta'
    if (!dlg || !dlg.hasAttribute('open')) return;
    if (nativo) dlg.close(esito); else { dlg.removeAttribute('open'); finePannello(esito); }
  }
  const troppoPresto = () => performance.now() - tAperto < GUARDIA;
  function conferma() {
    if (!dlg || !dlg.hasAttribute('open') || fase !== 'tempo' || !chiede || troppoPresto()) return;
    const s = siglaScritta();
    if (C.controllaSigla(s) !== 'ok') {                    // sigla vietata: si chiede di cambiarla, senza dire altro
      if (elErrore) elErrore.textContent = "SCEGLI UN'ALTRA SIGLA";
      caselle[0].el.focus(); return;
    }
    C.salvaSigla(s); siglaVisita = s; firma = 'si';
    if (segna48) { const v = punti; attesa48 = { s, v }; invia('48', s, v, e => esito48(s, v, e)); }
    firmaSerie();                                          // con la stessa sigla parte anche la serie record, se c'è
    chiudiPannello('segna');
  }
  // il pannello: titolo, numero grande, riga sotto, e (se «chiede») le tre caselle della sigla
  function mostraPannello(x) {
    fase = 'tempo'; attesa = 0; cambiaStato('pausa');
    clearTimeout(timerInvito); chiudiTop5();
    const scrivi = (id, testo) => { const e = document.getElementById(id); if (e) e.textContent = testo; };
    scrivi('t-titolo', x.titolo); scrivi('t-punti', x.numero); scrivi('t-unita', x.unita); scrivi('t-nota', x.nota);
    if (elErrore) elErrore.textContent = '';
    const nome = $('#t-nome');
    if (nome) nome.hidden = !chiede;
    if (btnSegna) { btnSegna.hidden = !chiede; btnSegna.textContent = segna48 ? 'SEGNA IL PUNTEGGIO' : 'SEGNA LA SERIE'; }
    if (btnAncora) btnAncora.hidden = chiede || pannello !== '48';
    if (btnSalta) btnSalta.textContent = chiede ? 'SALTA' : 'GIOCA PER LA SERIE PIÙ LUNGA';
    if (chiede) { const s = C.sigla() || 'AAA'; caselle.forEach((c, n) => scriviCasella(n, Math.max(0, CARATTERI.indexOf(s[n])))); }   // l'ultima sigla usata su questo dispositivo
    annuncia(x.annuncio + (chiede ? ' Scegli la sigla di tre caratteri per la classifica.' : ''));
    sveglia();
    if (!dlg || !caselle.length) return finePannello('salta');         // pagina senza pannello: si va avanti senza
    try { if (nativo) { dlg.returnValue = ''; dlg.showModal(); } else dlg.setAttribute('open', ''); }
    catch (e) { return finePannello('salta'); }
    tAperto = performance.now(); mettiPannello();
    const primo = chiede ? caselle[0].el : btnAncora && !btnAncora.hidden ? btnAncora : btnSalta;
    if (primo) primo.focus();
  }
  /* fine dei 48 secondi. La sigla si chiede solo a chi ha battuto il proprio record del dispositivo (o a chi, senza una sigla
     salvata, ha appena fatto la serie più lunga del dispositivo); altrimenti il pannello dice che il record resta e si va avanti */
  function apriTempo() {
    pannello = '48';
    segna48 = !!C && punti > recordInizio && !!C.valoreValido('48', punti);
    const serveSigla = !!C && serieDaFirmare > 0 && firma === 'mai' && !C.sigla();
    chiede = segna48 || serveSigla;
    if (!chiede) firmaSerie();                             // la serie record fatta nei 48 secondi parte con la sigla pronta
    const pezzi = segna48 ? ['NUOVO RECORD!', serieGiro >= 2 ? 'SERIE: ' + serieGiro : '']
      : [punti ? '' : 'NESSUN CANESTRO', recordInizio > 0 ? 'IL TUO RECORD RESTA ' + recordInizio : punti ? '' : 'RIPROVA!', serveSigla ? 'NUOVA SERIE MIGLIORE: ' + serieDaFirmare : ''];
    const dice = segna48 ? ' Nuovo record!' : recordInizio > 0 ? ` Il tuo record resta ${recordInizio}.` : '';
    mostraPannello({ titolo: 'TEMPO!', numero: punti, unita: punti === 1 ? 'PUNTO' : 'PUNTI', nota: pezzi.filter(Boolean).join(' · '),
      annuncio: `Tempo scaduto. Hai fatto ${punti} ${punti === 1 ? 'punto' : 'punti'}.` + dice + (serveSigla ? ` Nuova serie migliore: ${serieDaFirmare} di fila.` : '') });
  }
  // nella serie libera: una serie record su un dispositivo senza sigla. La si chiede qui, una volta
  function apriSerie() {
    pannello = 'serie'; segna48 = false; chiede = true;
    const n = serieDaFirmare;
    mostraPannello({ titolo: 'SERIE RECORD!', numero: n, unita: 'CANESTRI DI FILA', nota: 'LA TUA SERIE PIÙ LUNGA', annuncio: `Nuova serie migliore: ${n} canestri di fila.` });
  }
  function finePannello(esito) {
    soste.forEach(f => f());
    if (fase !== 'tempo') return;
    const fine48 = pannello === '48';
    if (fine48 && esito === 'ancora') return ricomincia(false);
    const segnato = chiede && esito === 'segna' && firma === 'si';
    if (chiede && !segnato) { firma = 'no'; siglaVisita = ''; serieDaFirmare = 0; attesa48 = null; }   // «SALTA», Esc o il gesto «indietro»: non si invia niente
    fase = 'serie';
    if (fine48) {                                          // finiti i 48 secondi: serie da zero, posizione 1, canestro di nuovo largo
      serie = 0; posto = 1;
      if (stretta) { strettaDa = stretta; stretta = 0; strettaT = RIDOTTO ? 0 : T_STRETTA; ferroOra(); }
      miraFacile();
    }
    mostraFase(); aggiornaPunti();
    // i punti appena firmati: che sono «in classifica» lo dice esito48, a invio partito
    const testo = (segnato && segna48 ? `${siglaVisita}: ${punti} ${punti === 1 ? 'PUNTO' : 'PUNTI'}! ` : '') + invitoSerie();
    scriviInvito(testo); annuncia(testo);
    cambiaStato('pronto'); mettiPalla();
    if (fuocoVisibile()) miraDaTastiera();
    sveglia();
    if (attesa48 && attesa48.esito) { const a = attesa48, e = a.esito; a.esito = ''; esito48(a.s, a.v, e); }   // l'invio era finito prima della chiusura del pannello
  }
  // si riparte dai 48 secondi: «visita» vero = nuovo ingresso nella pagina (si dimentica anche la sigla confermata)
  function ricomincia(visita) {
    if (visita) { firma = 'mai'; siglaVisita = ''; serieDaFirmare = 0; }
    attesa48 = null; chiediSigla = false;
    if (stato === 'mira') annullaMira();
    fase = '48'; partito = scaduto = false; resto = DURATA; secondiMostrati = -1;
    if (dlg && dlg.hasAttribute('open')) chiudiPannello('');           // pannello rimasto aperto (ritorno con «indietro»): si chiude senza effetti
    punti = serie = canestri = serieGiro = 0; recordInizio = record;
    posto = 1; strettaDa = stretta = 0; strettaT = 0; ferroOra(); miraFacile();
    scritta = avviso = null; particelle.length = 0; lampo = onda = botta = scorri = 0; attesa = 0; posa = 'pronta';
    mostraOrologio(); mostraFase(); aggiornaPunti(); scriviInvito(INVITO_48);
    cambiaStato('pronto'); mettiPalla();
    if (fuocoVisibile()) miraDaTastiera();
    sveglia();
  }
  function tempoScaduto() {
    suona('sirena');
    if (stato === 'mira') annullaMira();                   // chi stava mirando non tira più
    if (stato === 'pronto') apriTempo();                   // con la palla in volo il pannello aspetta che finisca (prossimaPalla)
  }
  if (dlg) {
    dlg.addEventListener('cancel', e => { if (troppoPresto()) e.preventDefault(); });   // Esc o «indietro» nel primo attimo: il pannello resta
    dlg.addEventListener('close', () => { const v = dlg.returnValue; dlg.returnValue = ''; finePannello(v); });   // anche Esc e il gesto «indietro» del telefono: valgono «SALTA»
    dlg.addEventListener('keydown', e => {                 // solo senza <dialog> vero: Esc e Tab li gestisce la pagina
      if (nativo) return;
      if (e.key === 'Escape') { if (!troppoPresto()) chiudiPannello('salta'); return; }
      if (e.key !== 'Tab') return;
      const f = [...dlg.querySelectorAll('.t-lettera,.t-azioni button')].filter(x => x.offsetParent), i = f.indexOf(document.activeElement);
      e.preventDefault(); if (f.length) f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    });
    if (btnSegna) btnSegna.addEventListener('click', conferma);
    if (btnAncora) btnAncora.addEventListener('click', () => { if (!troppoPresto()) chiudiPannello('ancora'); });
    if (btnSalta) btnSalta.addEventListener('click', () => { if (!troppoPresto()) chiudiPannello('salta'); });
    const btnChiudi = $('#t-chiudi');                      // la X in alto: chiude e si gioca per la serie, come SALTA
    if (btnChiudi) btnChiudi.addEventListener('click', () => { if (!troppoPresto()) chiudiPannello('salta'); });
    addEventListener('scroll', mettiPannello, { passive: true });
    addEventListener('resize', mettiPannello);
  }
  if (rigioca) rigioca.addEventListener('click', () => {
    if (fase !== 'serie') return;
    let tastiera = false; try { tastiera = rigioca.matches(':focus-visible'); } catch (e) {}
    firmaSerie(); riprova();                               // la serie in corso, se è da classifica, si invia prima di ripartire
    ricomincia(false);
    if (tastiera) presa.focus();                           // il pulsante sparisce: chi gioca da tastiera si ritrova sulla palla
  });

  /* ----------------------------------------------------------------- «CLASSIFICA»: il pulsante porta a classifica.html;
     con il mouse sopra o con il fuoco della tastiera mostra i primi 5 dei 48 secondi (letti solo la prima volta che serve).
     Sul telefono non c'è «mouse sopra»: il tocco apre subito la pagina. */
  let top5Aperto = false, timerTop5 = 0, giroTop5 = 0, sopraLink = false, sopraTop5 = false;
  const CARICO = 'CARICO…';
  // il lettore di schermo legge l'anteprima insieme al pulsante solo quando dentro ci sono le righe, non mentre carica
  function descriviTop5(si) { if (!linkClassifica) return; if (si) linkClassifica.setAttribute('aria-describedby', 'top5'); else linkClassifica.removeAttribute('aria-describedby'); }
  function statoTop5(box, testo) {
    const p = document.createElement('p'); p.className = 't5-stato'; p.textContent = testo;
    box.textContent = ''; box.appendChild(p);
  }
  // le due classifiche, i primi 5 di ognuna: il foglio si legge una volta sola per tutte e due
  function riempiTop5() {
    const tipi = ['48', 'serie'], box = tipi.map(x => $('#top5-' + x)), giro = ++giroTop5; if (!C || box.some(b => !b)) return;
    if (!box.some(b => b.querySelector('ol'))) { box.forEach(b => statoTop5(b, CARICO)); descriviTop5(false); }
    Promise.all(tipi.map(x => C.leggi(x, 5))).then(r => {
      if (giro !== giroTop5) return;
      r.forEach((x, n) => {
        if (!x.righe.length) return statoTop5(box[n], x.ok ? 'ANCORA NESSUNO: SEGNA TU IL PRIMO' : 'ORA NON SI LEGGE: RIPROVA TRA POCO');
        const ol = document.createElement('ol');
        x.righe.forEach(q => {
          const li = document.createElement('li'); if (q.mio) li.className = 'mio';
          [q.pos + '.', q.sigla, q.valore].forEach(v => { const s = document.createElement('span'); s.textContent = v; li.appendChild(s); });
          ol.appendChild(li);
        });
        box[n].textContent = ''; box[n].appendChild(ol);
      });
      descriviTop5(true);
    }).catch(() => {});
  }
  function apriTop5() {
    clearTimeout(timerTop5);
    if (top5Aperto || !top5 || !C || fase === 'tempo') return;
    top5Aperto = true; top5.hidden = false; riempiTop5();
  }
  function chiudiTop5() { clearTimeout(timerTop5); if (top5Aperto) { top5Aperto = false; if (top5) top5.hidden = true; } }
  if (linkClassifica && top5) {
    const fuoco = () => { try { return linkClassifica.matches(':focus-visible'); } catch (e) { return false; } };
    // uscendo si aspetta un attimo: così il mouse può passare dal pulsante all'anteprima senza che si chiuda
    const esce = () => { clearTimeout(timerTop5); timerTop5 = setTimeout(() => { if (!sopraLink && !sopraTop5 && !fuoco()) chiudiTop5(); }, 200); };
    linkClassifica.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { sopraLink = true; apriTop5(); } });
    linkClassifica.addEventListener('pointerleave', () => { sopraLink = false; esce(); });
    top5.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { sopraTop5 = true; clearTimeout(timerTop5); } });
    top5.addEventListener('pointerleave', () => { sopraTop5 = false; esce(); });
    linkClassifica.addEventListener('focus', () => { if (fuoco()) apriTop5(); });
    linkClassifica.addEventListener('blur', esce);
    linkClassifica.addEventListener('click', chiudiTop5);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') chiudiTop5(); });
    addEventListener('pageshow', () => { sopraLink = sopraTop5 = false; chiudiTop5(); });
  }

  /* ----------------------------------------------------------------- canestro, errore, palla nuova */
  function festa(swish) {                                  // coriandoli nei colori del club; con lo swish anche le stelle lime
    if (RIDOTTO) return;
    for (let i = 0, n = swish ? 20 : 14; i < n; i++) {
      const a = Math.PI * (.12 + .76 * Math.random()), v = .45 + Math.random() * .9, stella = swish && i % 3 === 0;
      particelle.push({ x: geo.cx + (Math.random() - .5) * geo.rw, y: F.FERRO_Y + .03, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, vita: .5 + Math.random() * .4,
        colore: stella ? LIME : [LIME, ARANCIO, BEIGE][i % 3], rot: Math.random() * TAU, giro: (Math.random() - .5) * 14, stella });
    }
    while (particelle.length > 24) particelle.shift();     // mai più di 24 insieme
  }
  function canestro() {
    const swish = !toccoFerro && !toccoTab;                // solo retina: né ferro né tabellone dal rilascio
    const libera = fase === 'serie';                       // finiti i 48 secondi i punti non contano più: conta solo la serie
    canestri++; serie++;
    if (serie > serieGiro) serieGiro = serie;
    if (serie > serieRecord) { serieRecord = serie; salvaSerie(); serieDaFirmare = serie; }   // la serie più lunga del dispositivo: è da firmare
    // PUNTI: solo retina sempre 3, ogni altro canestro (ferro, tabella) sempre 2. La serie non aggiunge punti
    const totale = libera ? 0 : swish ? 3 : 2;
    punti += totale;
    palla.vx *= .35; palla.vy *= .6; palla.giro *= .3;                 // la retina frena la palla
    suona(swish ? 'swish' : 'rete'); suona('striscia', serie);
    let nuovoRecord = false;
    if (!libera && punti > record) {                       // il record è il miglior punteggio in 48 secondi su questo dispositivo
      record = punti; salvaRecord();
      if (recordAllArrivo > 0 && !recordDetto) recordDetto = nuovoRecord = true;   // una volta per visita
    }
    scritta = { tipo: swish ? 'swish' : 'canestro', testo: swish ? 'SWISH!' : toccoTab ? 'DI TABELLA!' : 'CANESTRO!', piu: libera ? 'X' + serie : '+' + totale, sotto: nuovoRecord ? 'NUOVO RECORD!' : '', t: 0, vita: swish ? 1.05 : .9 };
    if (!RIDOTTO) reteV += swish ? 9 : 4;
    if (swish || RIDOTTO) lampo = T_LAMPO;                 // retina lime (con «meno movimento» vale per ogni canestro, al posto dei coriandoli)
    if (swish && !RIDOTTO) onda = T_LAMPO;
    festa(swish);
    posa = 'esulta';
    gioco.classList.add('segna'); setTimeout(() => gioco.classList.remove('segna'), 600);
    posto = Math.min(F.POSTI, posto + 1);                  // una posizione più lontano (la mascotte si sposta quando arriva la palla nuova)
    aggiornaPunti();
    cambiaStato('canestro'); attesa = MASCOTTE.T_ESULTA;
    const c = prossimaCuriosita();
    annuncia(`${swish ? 'Swish' : 'Canestro'}! ` + (libera ? `Serie ${serie}.` : `Punti ${punti}, serie ${serie}.`) + (nuovoRecord ? ' Nuovo record!' : '') + (livello() > stretta ? ' Il canestro si stringe.' : '') + (c ? ' ' + c.testo : ''));
    if (c) setTimeout(() => mostraCuriosita(c), 350);
  }
  function errore() {
    const finita = serie;
    serie = 0;
    posto = POSTO_DOPO_ERRORE === 'vicina' ? Math.max(1, posto - 1) : 1;
    // la parola dice cosa è successo: ferro, tabellone senza ferro (troppo forte: lungo), oppure dove è scesa la palla rispetto al canestro
    const testo = toccoFerro ? 'FERRO!' : toccoTab ? 'LUNGO!' : discesa || (palla.x > geo.cx ? 'LUNGO!' : 'CORTO!');
    // la parola esce vicino a dove è finita la palla; se lì c'è la mascotte, sale sopra la sua testa (non le copre il muso)
    const k = F.R / MASCOTTE.PALLA_R, sopraMascotte = palla.x > riposo.x - MASCOTTE.PALLA_X * k - 3 * F.R && palla.x < riposo.x + (MASCOTTE.W - MASCOTTE.PALLA_X) * k + 3 * F.R;
    scritta = { tipo: 'errore', testo, x: palla.x, y: Math.max(Math.max(palla.y, .1) + .2, sopraMascotte ? riposo.y + MASCOTTE.PALLA_Y * k + 2.5 * F.R : 0), t: 0, vita: .75 };
    aggiornaPunti(); cambiaStato('errore'); attesa = Math.max(.55, MASCOTTE.T_RILASCIO - tVolo);
    annuncia(testo === 'CORTO!' ? 'Fuori: corto.' : testo === 'LUNGO!' ? 'Fuori: lungo.' : 'Fuori: ferro.');
    // dopo i 48 secondi: la serie appena finita, se è la più lunga del dispositivo, va in classifica (se manca la sigla la si chiede con la palla nuova)
    if (fase === 'serie' && finita > 0 && firmaSerie()) chiediSigla = true;
  }
  // DIFFICOLTÀ: ogni 2 canestri di fila il ferro si stringe di un gradino (fino a STRETTE_MAX); al primo errore torna largo.
  // Cambia solo quando arriva la palla nuova, con un'animazione di mezzo secondo: mai con la palla in volo.
  const livello = () => Math.min(F.STRETTE_MAX, Math.floor(serie / 2));
  function prossimaPalla() {
    if (fase === '48' && scaduto) { attesa = 0; posa = 'pronta'; mettiPalla(); return apriTempo(); }   // l'ultima palla ha finito: pannello di fine tempo
    const prima = riposo.x, nuovo = livello();
    if (nuovo !== stretta) {
      if (nuovo > stretta) avviso = { testo: 'CANESTRO PIÙ STRETTO!', t: 0, vita: 1.5 };
      strettaDa = stretta; stretta = nuovo; strettaT = RIDOTTO ? 0 : T_STRETTA; ferroOra();
    }
    attesa = 0; posa = 'pronta'; mettiPalla(); cambiaStato('pronto');
    if (!RIDOTTO && Math.abs(prima - riposo.x) > .01) { scorriDa = prima; scorri = T_SCORRI; }   // la mascotte scivola al posto nuovo
    if (chiediSigla) { chiediSigla = false; if (fase === 'serie' && serieDaFirmare) return apriSerie(); }
    if (fuocoVisibile()) miraDaTastiera();                             // chi gioca da tastiera ritrova subito la mira
    programmaInvito();
  }
  function passoGioco() {
    const y0 = palla.y, m = passo(palla, geo, eFerro(), urti);
    palla.rot += palla.giro * F.DT;
    // urti: suono (forte quanto il colpo), palla un po' schiacciata, e la rotazione cambia
    const colpo = Math.max(urti.ferro, urti.tab, urti.terra);
    if (colpo > .05) {
      if (urti.terra > .05) { suona('rimbalzo', forza(urti.terra)); palla.giro = palla.vx / F.R; }   // a terra rotola: la rotazione segue la velocità
      if (urti.tab > .05) { suona('tabellone', forza(urti.tab)); palla.giro = palla.giro * .4 - palla.vy / F.R * .4; }
      if (urti.ferro > .05 && stato === 'volo') { suona('ferro', forza(urti.ferro)); palla.giro = palla.giro * .5 + palla.vx / F.R * .3; if (!RIDOTTO) reteV += 3 * forza(urti.ferro) + 1; }
      if (!RIDOTTO && colpo > .3) { botta = T_BOTTA; bottaK = Math.min(.2, colpo * .09); bottaA = Math.atan2(-urti.ny, urti.nx); }
    } else if ((m & U_TERRA) && palla.vy === 0) palla.giro = palla.vx / F.R;
    if (stato === 'canestro') {                                        // la retina frena ancora un po' la palla finché ci passa dentro
      if (palla.y > F.FERRO_Y - .16 && palla.x > geo.p1 && palla.x < geo.p2) { palla.vx *= 1 - 5 * F.DT; palla.vy *= 1 - 1.5 * F.DT; }
    }
    if (stato !== 'volo') { if ((attesa -= F.DT) <= 0) prossimaPalla(); return; }
    if (m & U_FERRO) toccoFerro = true;
    if (m & U_TAB) toccoTab = true;
    tVolo += F.DT;
    if (m & U_SOTTO) daSotto = true;                                   // è passata nel ferro dal basso: quel tiro non vale più
    // canestro: una volta sola per tiro, e solo se il centro della palla attraversa il piano del ferro scendendo tra le due punte
    if ((m & U_DENTRO) && !daSotto) return canestro();
    if (!discesa && y0 > F.FERRO_Y && palla.y <= F.FERRO_Y && palla.vy < 0) discesa = palla.x < geo.cx ? 'CORTO!' : 'LUNGO!';
    // il tiro finisce al primo rimbalzo a terra, se esce dai lati o dopo 4 secondi (una palla ferma sul ferro non blocca il gioco)
    if ((m & U_TERRA) || palla.x < -F.R || palla.x > geo.xR + F.R || tVolo > 4) errore();
  }
  function aggiorna(dt, vero) {
    // l'orologio dei 48 secondi va con il tempo vero passato tra due fotogrammi (al massimo 1 secondo per volta), anche se il
    // dispositivo è lento e la fisica rallenta: 48 secondi restano 48. È fermo finché il gioco non si vede o la scheda è in secondo piano
    if (fase === '48' && partito && !scaduto) {
      resto -= vero;
      if (resto <= 0) { resto = 0; scaduto = true; mostraOrologio(); tempoScaduto(); } else mostraOrologio();
    }
    tAnim += dt; accumulo += dt;
    while (accumulo >= F.DT) {
      accumulo -= F.DT;
      if (stato === 'volo' || stato === 'canestro' || stato === 'errore') passoGioco();
      if (!RIDOTTO) { reteV += (-180 * rete - 9 * reteV) * F.DT; rete += reteV * F.DT; }   // la retina è una molla
    }
    if (strettaT > 0) { strettaT = Math.max(0, strettaT - dt); ferroOra(); }   // il ferro che si stringe o si riallarga (solo con la palla in mano)
    if (scritta && (scritta.t += dt) > scritta.vita) scritta = null;
    if (avviso && (avviso.t += dt) > avviso.vita) avviso = null;
    lampo = Math.max(0, lampo - dt); onda = Math.max(0, onda - dt); botta = Math.max(0, botta - dt); scorri = Math.max(0, scorri - dt);
    for (let i = particelle.length - 1; i >= 0; i--) {
      const p = particelle[i];
      if ((p.t += dt) > p.vita) { particelle.splice(i, 1); continue; }
      p.vy -= F.G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.giro * dt;
    }
  }

  /* =====================================================================================
     DISEGNO (tutto a codice nei colori del club, tranne la mascotte: niente ombre sfocate o filtri dentro il campo)
     Contorni neri spessi, tinte piatte, ombre «dure» sfalsate: come il resto del sito.
     ===================================================================================== */
  // colore dell'anello della potenza: verde lime → giallo (40%) → arancio (70%) → rosso (100%)
  const SCALA = [[0, 181, 242, 61], [.4, 255, 210, 63], [.7, 232, 120, 30], [1, 255, 45, 45]];
  function colorePotenza(p) {
    p = lim(p, 0, 1); let i = 1; while (i < SCALA.length - 1 && p > SCALA[i][0]) i++;
    const a = SCALA[i - 1], b = SCALA[i], f = (p - a[0]) / (b[0] - a[0]);
    return 'rgb(' + [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * f)).join(',') + ')';
  }
  // palla a due tinte piatte, contorno e linee nere
  function drawBall(px, py, R, rot, fantasma) {
    const fuori = Math.max(2.5, .14 * R), linee = Math.max(1.6, .11 * R);
    ctx.save(); ctx.translate(px, py);
    if (botta > 0 && !fantasma) { const k = bottaK * botta / T_BOTTA; ctx.rotate(bottaA); ctx.scale(1 - k, 1 + k * .6); ctx.rotate(-bottaA); }   // schiacciata dall'urto, per un attimo
    ctx.fillStyle = '#B85A0E'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();            // la parte in ombra: non gira con la palla
    ctx.fillStyle = ARANCIO; ctx.beginPath(); ctx.arc(-.12 * R, -.12 * R, .83 * R, 0, TAU); ctx.fill();
    if (R >= 16) { ctx.strokeStyle = '#FFB067'; ctx.lineWidth = .13 * R; ctx.beginPath(); ctx.arc(0, 0, .66 * R, 3.45, 4.25); ctx.stroke(); }   // riflesso, solo se la palla è grande
    ctx.rotate(rot); ctx.strokeStyle = '#000'; ctx.lineWidth = linee;
    ctx.beginPath();                                                   // le linee della palla
    ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.moveTo(0, -R); ctx.lineTo(0, R);
    ctx.moveTo(R * .675, R * .738); ctx.arc(R * 1.35, 0, R, Math.PI - .83, Math.PI + .83);      // le due curve ai lati: archi di cerchi
    ctx.moveTo(-R * .675, -R * .738); ctx.arc(-R * 1.35, 0, R, -.83, .83);                        // con il centro fuori dalla palla
    ctx.stroke();
    ctx.lineWidth = fuori; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  /* LA SCIA DELLA MIRA: cinque palle trasparenti dalla palla vera lungo la prima metà del volo che farebbe il tiro con la mira
     di adesso (puntiScia). La più vicina si vede di più, l'ultima appena. Stanno dietro la mascotte, la palla vera e l'anello.
     La palla trasparente si disegna una volta su una tela a parte (così le sue tinte non si sommano) e poi si copia sbiadita */
  let telaScia = null, misuraScia = '';
  function disegnaScia(R) {
    const len = Math.hypot(tiro.x, tiro.y), p = Math.min(1, len);
    if (p < F.POT_MIN) return;                                         // sotto la potenza minima il tiro non parte: niente scia
    const r = R * .94, lato = Math.ceil((r + Math.max(2.5, .14 * r)) * 2 + 4), chiave = lato + '/' + dpr;
    if (!telaScia || misuraScia !== chiave) {
      telaScia = document.createElement('canvas'); telaScia.width = telaScia.height = Math.round(lato * dpr); misuraScia = chiave;
      const vero = ctx; ctx = telaScia.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = ctx.lineJoin = 'round';
      drawBall(lato / 2, lato / 2, r, 0, true);
      ctx = vero;
    }
    const v = velocitaTiro(p), punti = puntiScia(geo, riposo.x, riposo.y, tiro.x / len * v, tiro.y / len * v, SCIA);
    ctx.save();
    for (let k = SCIA - 1; k >= 0; k--) {                              // dalla più lontana: le più vicine stanno sopra
      ctx.globalAlpha = SCIA_VICINA + (SCIA_LONTANA - SCIA_VICINA) * k / (SCIA - 1);
      ctx.drawImage(telaScia, X(punti[k].x) - lato / 2, Y(punti[k].y) - lato / 2, lato, lato);
    }
    ctx.restore();
  }
  // la mascotte che tira: ombra a terra e disegno, con il centro della palla in (bx, by). La palla si disegna dopo, sopra
  function disegnaMascotte(bx, by, R, yp, sp) {
    const k = R / MASCOTTE.PALLA_R;
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.beginPath(); ctx.ellipse(bx + (MASCOTTE.PIEDI_X - MASCOTTE.PALLA_X) * k, yp + sp + .1 * R, 2.3 * R, Math.max(2, .3 * R), 0, 0, TAU); ctx.fill();
    const f = fogli[posa] && fogli[posa].tela ? fogli[posa] : fogli.pronta;
    if (!f || !f.tela) return;
    ctx.drawImage(f.tela, Math.round((bx - MASCOTTE.PALLA_X * k) * dpr) / dpr, Math.round((by - MASCOTTE.PALLA_Y * k) * dpr) / dpr, f.tela.width / dpr, f.tela.height / dpr);
  }
  // mezzo anello del ferro: dietro la palla la metà lontana (più scura), davanti quella vicina
  function ring(dietro, R) {
    const cx = X(geo.cx), cy = Y(F.FERRO_Y), tubo = Math.max(3, .4 * R), bordo = Math.max(1.5, .12 * R);
    ctx.beginPath(); ctx.ellipse(cx, cy, geo.rw * u, .024 * u, 0, dietro ? Math.PI : 0, dietro ? TAU : Math.PI);
    ctx.strokeStyle = '#000'; ctx.lineWidth = tubo + 2 * bordo; ctx.stroke();
    ctx.strokeStyle = dietro ? '#B85A0E' : ARANCIO; ctx.lineWidth = tubo; ctx.stroke();
  }
  // tabellone visto di taglio: braccio, tavola panna con l'ombra arancio, fascia arancio (il riquadro), paracolpi nero
  function hoopBack(R) {
    const tx = X(geo.tx), tw = F.TAB_SP * u, y1 = Y(F.TAB_Y1), th = (F.TAB_Y1 - F.TAB_Y0) * u, o = Math.max(3, .28 * R), L = Math.max(2, .14 * R);
    ctx.lineWidth = L; ctx.strokeStyle = '#000';
    ctx.fillStyle = '#000'; ctx.fillRect(tx + tw, Y(F.FERRO_Y + .10), W - tx - tw + L, .09 * u);
    ctx.fillStyle = '#B85A0E'; ctx.beginPath(); ctx.rect(tx + tw, Y(F.FERRO_Y + .085), W - tx - tw + L, .06 * u); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ARANCIO; ctx.fillRect(tx + o, y1 + o, tw, th);
    ctx.fillStyle = BEIGE; ctx.fillRect(tx, y1, tw, th);
    const q0 = Y(F.FERRO_Y + .17), q1 = Y(F.FERRO_Y + .02);
    ctx.fillStyle = ARANCIO; ctx.fillRect(tx, q0, tw, q1 - q0);
    ctx.fillStyle = '#000'; ctx.fillRect(tx, Y(F.TAB_Y0 + .03), tw, .03 * u);
    ctx.beginPath(); ctx.rect(tx, y1, tw, th); ctx.moveTo(tx, q0); ctx.lineTo(tx + tw, q0); ctx.moveTo(tx, q1); ctx.lineTo(tx + tw, q1); ctx.stroke();
    // attacco del ferro al tabellone
    const cy = Y(F.FERRO_Y), tubo = Math.max(3, .4 * R), bordo = Math.max(1.5, .12 * R);
    ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(X(geo.p2), cy); ctx.lineTo(tx, cy);
    ctx.strokeStyle = '#000'; ctx.lineWidth = tubo + 2 * bordo; ctx.stroke();
    ctx.strokeStyle = ARANCIO; ctx.lineWidth = tubo; ctx.stroke(); ctx.lineCap = 'round';
    ring(true, R);
  }
  // retina a rombi (panna con il contorno nero; lime per un attimo dopo lo swish, con la bocca che si allarga) e ferro davanti
  function hoopFront(R) {
    const cx = X(geo.cx), cy = Y(F.FERRO_Y), rw = geo.rw * u, ry = .024 * u;
    // retina lunga: quattro file di rombi, si stringe in vita e si riapre appena in fondo. RETE_LUNGA = quanto scende (in u)
    const RETE_LUNGA = .24, LARGHE = [1, .84, .70, .61, .60];
    const n = lim(rete, -1, 1), prof = (RETE_LUNGA + n * .05) * u, sposta = n * .02 * u;
    const bocca = LARGHE[4] + (RIDOTTO ? 0 : .2 * lampo / T_LAMPO);
    const file = [];                                       // file pari: 7 nodi; file dispari: 6 nodi sfalsati di mezzo passo
    for (let f = 0; f <= 4; f++) {
      const t = f / 4, larga = f === 4 ? bocca : LARGHE[f], pari = f % 2 === 0, riga = [];
      for (let i = 0; i < (pari ? 7 : 6); i++) { const k = (pari ? i : i + .5) / 3 - 1, c = Math.sqrt(1 - k * k); riga.push(cx + k * rw * larga + sposta * t, cy + prof * t + c * ry * (1 - .4 * t)); }
      file.push(riga);
    }
    ctx.beginPath();
    for (let f = 0; f < 4; f++) {
      const pari = f % 2 === 0, lunga = pari ? file[f] : file[f + 1], corta = pari ? file[f + 1] : file[f];
      for (let j = 0; j < 6; j++) { ctx.moveTo(lunga[j * 2], lunga[j * 2 + 1]); ctx.lineTo(corta[j * 2], corta[j * 2 + 1]); ctx.lineTo(lunga[j * 2 + 2], lunga[j * 2 + 3]); }
    }
    ctx.moveTo(file[4][0], file[4][1]); ctx.ellipse(cx + sposta, cy + prof, rw * bocca, ry * .6, 0, Math.PI, 0, true);
    const w = Math.max(1.5, .11 * R);
    ctx.strokeStyle = '#000'; ctx.lineWidth = w + Math.max(2, .16 * R); ctx.stroke();
    ctx.strokeStyle = lampo > 0 ? LIME : BEIGE; ctx.lineWidth = w; ctx.stroke();
    ring(false, R);
  }
  // L'ANELLO DELLA POTENZA, l'unico aiuto per mirare: si riempie dal basso sui due lati, dal verde al rosso; chiuso = massimo.
  // Sotto la potenza minima è panna («così non tira»). Al massimo un secondo anello rosso e un piccolo battito.
  function anelloPotenza(x, y, R, p, valido) {
    const max = p >= .995, rc = 1.55 * R * (max && !RIDOTTO ? 1 + .05 * Math.sin(tAnim * 38) : 1), binario = Math.max(5, .38 * R), o = Math.max(1.5, .11 * R);
    const w = Math.max(3.5, (.22 + .16 * p) * R), a = Math.PI * Math.max(p, .04);
    ctx.save(); ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(x, y, rc, 0, TAU);
    ctx.strokeStyle = '#000'; ctx.lineWidth = binario + 2 * o; ctx.stroke();    // fondo nero
    ctx.strokeStyle = '#3A342D'; ctx.lineWidth = binario; ctx.stroke();         // binario vuoto
    ctx.beginPath(); ctx.arc(x, y, rc, Math.PI / 2 - a, Math.PI / 2 + a);       // parte da «ore 6» e sale sui due lati
    ctx.strokeStyle = valido ? colorePotenza(p) : BEIGE; ctx.lineWidth = w; ctx.stroke();
    ctx.strokeStyle = '#000'; ctx.lineWidth = Math.max(1.5, .09 * R); ctx.beginPath();   // tacche nere a 25, 50 e 75%
    for (const q of [.25, .5, .75]) for (const s of [-1, 1]) {
      const g = Math.PI / 2 + s * Math.PI * q, c = Math.cos(g), n = Math.sin(g);
      ctx.moveTo(x + c * (rc - binario / 2), y + n * (rc - binario / 2)); ctx.lineTo(x + c * (rc + binario / 2), y + n * (rc + binario / 2));
    }
    ctx.stroke();
    if (max) { ctx.strokeStyle = '#FF2D2D'; ctx.lineWidth = Math.max(2, .12 * R); ctx.beginPath(); ctx.arc(x, y, rc + binario / 2 + o + Math.max(3, .2 * R), 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  // palla ferma in mano: anello lime tratteggiato che gira piano («prendimi»)
  function anelloInvito(x, y, R) {
    ctx.save(); ctx.translate(x, y); if (!RIDOTTO) ctx.rotate(tAnim * .7);
    ctx.setLineDash([.5 * R, .36 * R]); ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(0, 0, 1.55 * R, 0, TAU);
    ctx.strokeStyle = '#000'; ctx.lineWidth = Math.max(4, .3 * R); ctx.stroke();
    ctx.strokeStyle = LIME; ctx.lineWidth = Math.max(2, .14 * R); ctx.stroke();
    ctx.restore();
  }
  function stella(x, y, r, rot, colore, R) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    ctx.closePath(); ctx.fillStyle = colore; ctx.strokeStyle = '#000'; ctx.lineWidth = Math.max(1.5, .1 * R); ctx.lineJoin = 'miter'; ctx.stroke(); ctx.fill();
    ctx.restore();
  }
  // parola con il contorno nero e l'ombra dura sfalsata
  function parola(testo, x, y, px, colore) {
    ctx.lineWidth = px * .28; ctx.strokeStyle = '#000';
    ctx.strokeText(testo, x + px * .08, y + px * .08); ctx.strokeText(testo, x, y);
    ctx.fillStyle = colore; ctx.fillText(testo, x, y);
  }
  // le parole dopo il tiro: sempre dentro il campo e sotto la fascia dei punti (alto)
  function disegnaScritta(R) {
    const s = scritta, q = s.t / s.vita;
    const scala = RIDOTTO ? 1 : s.t < .12 ? .55 + .6 * s.t / .12 : 1.15 - .15 * Math.min(1, (s.t - .12) / .1);   // entra con un piccolo scatto
    const sale = RIDOTTO ? 0 : q * .05 * u;
    ctx.save();
    ctx.globalAlpha = q > .8 ? Math.max(0, (1 - q) / .2) : 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const cx = X(geo.cx), cy = Y(F.FERRO_Y);
    if (s.tipo === 'swish') {
      // SWISH!: lime, inclinata, con la copia arancio dietro e la coda arancio sotto (come nel logo); il «+N» arancio
      const px = Math.min(Math.max(30, 3 * R), W * .16);
      ctx.font = px * .6 + 'px ' + FONT; const pw = ctx.measureText(s.piu).width;
      ctx.font = px + 'px ' + FONT; const tw = ctx.measureText(s.testo).width;
      const sin = tw * .62 + px * .1, des = tw * .5 + px * .5 + pw * .5 + px * .15, minY = alto + px * 1.05;
      let x = cx - .20 * u, y = cy - .34 * u;
      if (y < minY) { y = Math.max(minY, cy - .1 * u); x = X(geo.p1) - des - px * .2; }   // campo basso: a sinistra del canestro, non sopra
      x = lim(x, sin + 6, W - des - 6); y = lim(y, minY, H - px * 1.4) - sale;
      ctx.translate(x, y); ctx.rotate(-.10); ctx.scale(scala, scala);
      ctx.beginPath(); ctx.moveTo(-tw * .56, px * .66); ctx.quadraticCurveTo(0, px * .40, tw * .6, px * .42); ctx.quadraticCurveTo(tw * .05, px * .72, -tw * .56, px * .66); ctx.closePath();
      ctx.lineWidth = px * .16; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.fillStyle = ARANCIO; ctx.fill();
      ctx.lineWidth = px * .28;
      ctx.strokeText(s.testo, px * .09, px * .09); ctx.fillStyle = ARANCIO; ctx.fillText(s.testo, px * .09, px * .09);
      ctx.strokeText(s.testo, 0, 0); ctx.fillStyle = LIME; ctx.fillText(s.testo, 0, 0);
      ctx.font = px * .6 + 'px ' + FONT; ctx.lineWidth = px * .6 * .28;
      ctx.strokeText(s.piu, tw * .5 + px * .5, -px * .5); ctx.fillStyle = ARANCIO; ctx.fillText(s.piu, tw * .5 + px * .5, -px * .5);
      if (s.sotto) { ctx.font = px * .5 + 'px ' + FONT; parola(s.sotto, 0, px * 1.25, px * .5, LIME); }
    } else if (s.tipo === 'canestro') {
      // CANESTRO! / DI TABELLA!: arancio, più grande di un errore, con il «+N» lime accanto
      let px = Math.max(24, 2.3 * R);
      ctx.font = px + 'px ' + FONT;
      const largo = ctx.measureText(s.testo + ' ' + s.piu).width;
      if (largo > W - 24) { px *= (W - 24) / largo; ctx.font = px + 'px ' + FONT; }
      const tw = ctx.measureText(s.testo).width, tutto = ctx.measureText(s.testo + ' ' + s.piu).width, pw = ctx.measureText(s.piu).width, minY = alto + px * .8;
      let x = cx - .16 * u, y = cy - .30 * u;
      if (y < minY) { y = Math.max(minY, cy - .1 * u); x = X(geo.p1) - tutto / 2 - px * .5; }
      x = lim(x, tutto / 2 + 8, W - tutto / 2 - 8); y = lim(y, minY, H - px * 1.6) - sale;
      ctx.translate(x, y); ctx.scale(scala, scala);
      parola(s.testo, -tutto / 2 + tw / 2, 0, px, ARANCIO);
      parola(s.piu, tutto / 2 - pw / 2, 0, px, LIME);
      if (s.sotto) { ctx.font = px * .6 + 'px ' + FONT; parola(s.sotto, 0, px * 1.1, px * .6, LIME); }
    } else {
      // errore: arancio, più piccola, vicino a dove è finita la palla
      const px = Math.max(20, 1.8 * R);
      ctx.font = px + 'px ' + FONT;
      const tw = ctx.measureText(s.testo).width;
      ctx.translate(lim(X(s.x), tw / 2 + 10, W - tw / 2 - 10), lim(Y(s.y), alto + px * .7, H - px) - sale); ctx.scale(scala, scala);
      parola(s.testo, 0, 0, px, ARANCIO);
    }
    ctx.restore();
  }
  function disegna() {
    if (!W || !H) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.lineCap = ctx.lineJoin = 'round';
    const R = F.R * u, yp = Y(0), sp = Math.max(3, .22 * R), inMano = stato === 'pronto' || stato === 'mira' || stato === 'pausa';
    // dove sta la mascotte: al suo posto, o in scivolata verso il posto nuovo dopo un canestro
    const f = scorri / T_SCORRI, mx = X(riposo.x + (scorri > 0 ? (scorriDa - riposo.x) * f * f : 0)), my = Y(riposo.y);
    // 1. pavimento: fascia nera, riga arancio, il tratto panna dell'area sotto canestro e la tacca nera
    ctx.fillStyle = '#000'; ctx.fillRect(0, yp, W, H - yp);
    ctx.fillStyle = ARANCIO; ctx.fillRect(0, yp, W, sp);
    const ax = X(geo.cx0 - .46);
    ctx.fillStyle = BEIGE; ctx.fillRect(ax, yp, X(geo.tx) - ax, sp);
    ctx.fillStyle = '#000'; ctx.fillRect(ax - sp * .5, yp, sp * .5, sp);
    // 2. mentre si mira la scia della prima metà del volo, poi la mascotte (con la sua ombra) che le sta davanti;
    //    l'ombra della palla a terra solo quando vola: più piccola e chiara se è in alto
    if (stato === 'mira') disegnaScia(R);
    disegnaMascotte(mx, my, R, yp, sp);
    if (!inMano) {
      const k = lim((palla.y - F.R) / 1.1, 0, 1);
      ctx.fillStyle = 'rgba(0,0,0,' + (.6 - .35 * k).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(X(palla.x), yp + sp + .1 * R, R * (1.05 - .5 * k), Math.max(2, R * .26 * (1 - .5 * k)), 0, 0, TAU); ctx.fill();
    }
    // 3. tabellone e metà lontana del ferro, poi la palla, poi retina e metà vicina del ferro
    hoopBack(R);
    const bx = inMano ? mx : X(palla.x), by = inMano ? my : Y(palla.y);
    drawBall(bx, by, R, palla.rot);
    hoopFront(R);
    // 4. attorno alla palla in mano: l'anello della potenza mentre si mira (la scia è già sotto), altrimenti l'anello «prendimi». In volo niente
    if (stato === 'mira') { const p = Math.min(1, Math.hypot(tiro.x, tiro.y)); anelloPotenza(bx, by, R, p, p >= F.POT_MIN); }
    else if (stato === 'pronto') anelloInvito(bx, by, R);
    // 5. swish: un anello lime si allarga dal ferro
    if (onda > 0) {
      const k = 1 - onda / T_LAMPO, cx = X(geo.cx), cy = Y(F.FERRO_Y), rx = geo.rw * u * (1.15 + .5 * k), ry = .024 * u * (1.6 + 1.6 * k);   // resta dentro il campo
      ctx.globalAlpha = 1 - k * k;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
      ctx.strokeStyle = '#000'; ctx.lineWidth = .22 * R + 3; ctx.stroke();
      ctx.strokeStyle = LIME; ctx.lineWidth = .22 * R; ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // 6. coriandoli (rettangolini con il fondo nero) e stelle
    for (const p of particelle) {
      const px = X(p.x), py = Y(p.y);
      ctx.globalAlpha = Math.min(1, 2.5 * (1 - p.t / p.vita));
      if (p.stella) stella(px, py, .42 * R, p.rot, p.colore, R);
      else {
        ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot);
        ctx.fillStyle = '#000'; ctx.fillRect(-.24 * R - 1.5, -.11 * R - 1.5, .48 * R + 3, .22 * R + 3);
        ctx.fillStyle = p.colore; ctx.fillRect(-.24 * R, -.11 * R, .48 * R, .22 * R);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    // 7. la parola del tiro e, sotto il canestro, l'avviso che il ferro si è stretto
    if (avviso) {
      const px = Math.max(14, 1.15 * R), q = avviso.t / avviso.vita;   // piccola: non deve coprire la mascotte quando sta vicina
      ctx.save(); ctx.font = px + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const tw = ctx.measureText(avviso.testo).width;
      ctx.globalAlpha = q > .8 ? Math.max(0, (1 - q) / .2) : RIDOTTO ? 1 : Math.min(1, avviso.t / .12);
      parola(avviso.testo, lim(X(geo.cx), tw / 2 + 10, W - tw / 2 - 10), Y(F.FERRO_Y - .31), px, ARANCIO);
      ctx.restore();
    }
    if (scritta) disegnaScritta(R);
  }

  /* =====================================================================================
     CICLO E MISURE
     Un solo requestAnimationFrame, acceso solo se il gioco si vede e la scheda del browser è in primo piano.
     Con «meno movimento» gira soltanto mentre si mira, la palla è in volo o l'orologio dei 48 secondi sta andando.
     ===================================================================================== */
  const serveCiclo = () => inVista && !document.hidden && (!RIDOTTO || (stato !== 'pronto' && stato !== 'pausa') || !!scritta || !!avviso || lampo > 0 || (fase === '48' && partito && !scaduto));
  function fotogramma(t) {
    raf = 0;
    const vero = prec ? Math.max(0, (t - prec) / 1000) : 0;           // al ritorno il tempo riparte da zero
    aggiorna(Math.min(vero, .1), Math.min(vero, 1)); disegna();        // per la fisica un fotogramma lento conta al massimo 0,1 s; per l'orologio 1 s
    prec = t;                                                          // dopo aggiorna(): una sveglia() a metà fotogramma l'aveva azzerato
    if (serveCiclo()) { if (!raf) raf = requestAnimationFrame(fotogramma); }   // la palla nuova può averlo già chiesto: mai due cicli
    else ferma();
  }
  function sveglia() {                                                 // qualcosa è cambiato: riparte il ciclo o, se non serve, un disegno solo
    if (raf) return;
    if (serveCiclo()) { prec = 0; raf = requestAnimationFrame(fotogramma); } else disegna();
  }
  function ferma() { if (raf) cancelAnimationFrame(raf); raf = 0; prec = 0; }

  // misure del campo: pixel veri al massimo doppi (devicePixelRatio fino a 2) e unità u.
  // u = il più piccolo tra altezza/1,12 (resta un po' d'aria sopra il tabellone per punti e pulsante dell'audio) e larghezza/1,30
  function misura() {
    const w = gioco.clientWidth, h = gioco.clientHeight; if (!w || !h) return;
    W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 2);
    campo.width = Math.round(W * dpr); campo.height = Math.round(H * dpr);
    u = Math.min(H / 1.12, W / 1.30); ferroOra();
    tiroPx = Math.max(.26 * u, 110);                                   // trascinamento che riempie l'anello: mai sotto 110 pixel, così sul telefono si dosa bene
    gioco.style.setProperty('--presa', Math.max(72, Math.round(4 * F.R * u)) + 'px');   // la presa: larga due palle (copre l'anello), mai sotto 72 pixel
    misuraAlto();
    for (const n in fogli) preparaFoglio(fogli[n]);
    // un cambio di misura durante la mira o il volo rimette la palla in mano, senza contare un errore.
    // Non tocca invece l'attesa dopo un canestro o un errore (il tiro è già deciso), né l'ultima palla in volo a tempo scaduto: quella finisce
    if (stato === 'mira') annullaMira();
    if (stato === 'volo' && !(fase === '48' && scaduto)) { attesa = 0; cambiaStato('pronto'); }
    if (stato === 'pronto' || stato === 'pausa') { posa = 'pronta'; scorri = 0; mettiPalla(); }
    if (fase === '48' && scaduto && stato === 'pronto') apriTempo();   // la misura è cambiata con l'ultima palla in volo: il pannello si apre adesso
    mettiPannello();
    if (!potenzaPronta) { potenzaPronta = true; miraFacile(); }        // una volta sola, alla prima misura
    if (fuocoVisibile()) miraDaTastiera();
    disegna();
  }
  if ('ResizeObserver' in window) new ResizeObserver(misura).observe(gioco);
  else addEventListener('resize', misura);
  addEventListener('resize', adattaScheda);

  // il gioco si vede? (almeno il 15%)  Fuori schermo: ciclo fermo, mira annullata, e il video può mostrarsi
  function visibile(si) {
    inVista = si; document.body.classList.toggle('gioco-vista', si);
    if (!si) { if (stato === 'mira') annullaMira(); return ferma(); }
    if (stato === 'pronto' && fuocoVisibile()) miraDaTastiera();       // chi ha il fuoco sulla palla ritrova la mira
    sveglia();
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(voci => visibile(voci[voci.length - 1].intersectionRatio >= .149), { threshold: .15 }).observe(gioco);
  else visibile(true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (stato === 'mira') annullaMira(); ferma(); firmaSerie(); riprova(); } else { if (stato === 'pronto' && fuocoVisibile()) miraDaTastiera(); sveglia(); } });
  // chi lascia la pagina con una serie da classifica non ancora inviata: si prova a mandarla (l'invio regge anche a pagina chiusa)
  addEventListener('pagehide', () => { firmaSerie(); riprova(); });
  // ritorno con «indietro» (il browser ripresenta la pagina com'era): è un nuovo ingresso, si riparte dai 48 secondi
  addEventListener('pageshow', e => { if (e.persisted) ricomincia(true); });
  if (mqRidotto) { const f = () => { RIDOTTO = mqRidotto.matches; rete = reteV = 0; particelle.length = 0; onda = botta = scorri = 0; sveglia(); }; mqRidotto.addEventListener ? mqRidotto.addEventListener('change', f) : mqRidotto.addListener(f); }

  mostraOrologio(); mostraFase(); aggiornaPunti(); cambiaStato('pronto'); misura();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { adattaScheda(); disegna(); });   // le parole del tiro usano il font del club
})();

/* SCATTO AL QUINTETTO: scorrendo in giù oltre i pulsantoni (o con «SCORRI» e con il pulsante del quintetto) si passa al quintetto
   del club a tutto schermo, con lo stinger delle live (assets/stinger.webm, fondo trasparente): quando lo stinger copre lo schermo
   la pagina salta al quintetto. Dove lo stinger non si può vedere (Safari non mostra la trasparenza, movimento ridotto, file non
   ancora arrivato) la pagina scorre da sola come prima. Lo scatto vale solo andando in giù e una volta per discesa: tornando su si
   risale liberamente fino al gioco, e si riarma quando i pulsantoni tornano in fondo allo schermo. */
(() => {
  'use strict';
  const sez = document.getElementById('quintetto'), menu = document.getElementById('menu');
  if (!sez || !menu) return;
  const ridotto = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const COPERTO = .55, VELOCE = 1.5;                       // secondo in cui lo stinger copre tutto lo schermo; velocità di riproduzione
  const ua = navigator.userAgent, senzaAlfa = /iP(hone|ad|od)/.test(ua) || (/Safari/.test(ua) && !/Chrome|Chromium|Android|Edg\//.test(ua));
  let st = null, inCorso = false;
  function prepara() {                                     // il file si scarica a pagina pronta, senza rubare tempo al gioco
    const v = document.createElement('video');
    if (senzaAlfa || !v.canPlayType || !v.canPlayType('video/webm; codecs="vp9"')) return;
    v.id = 'stinger'; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true'); v.src = 'assets/stinger.webm';
    document.body.appendChild(v); st = v;
  }
  if (document.readyState === 'complete') prepara(); else addEventListener('load', prepara);
  const cima = () => sez.getBoundingClientRect().top + window.scrollY;
  let ultimo = window.scrollY, armato = true, dito = false, attesa = false;
  const pronto = () => menu.getBoundingClientRect().bottom < innerHeight * .7 && sez.getBoundingClientRect().top > 8;
  function vai() {
    armato = false; attesa = false;
    if (inCorso) return;
    if (!st || st.readyState < 3 || (ridotto && ridotto.matches)) { window.scrollTo({ top: cima(), behavior: ridotto && ridotto.matches ? 'auto' : 'smooth' }); return; }
    inCorso = true;
    let saltato = false, finito = false;
    const salta = () => { if (saltato) return; saltato = true; window.scrollTo({ top: cima(), behavior: 'instant' }); ultimo = window.scrollY; };
    const fine = () => { if (finito) return; finito = true; salta(); inCorso = false; st.classList.remove('va'); st.pause(); };
    const passo = () => { if (finito) return; if (st.currentTime >= COPERTO) salta(); if (st.ended) fine(); else requestAnimationFrame(passo); };
    try { st.currentTime = 0; st.playbackRate = VELOCE; } catch (e) {}
    st.classList.add('va'); st.onended = fine;
    const p = st.play(); if (p && p.catch) p.catch(fine);
    requestAnimationFrame(passo); setTimeout(fine, 3200);   // la rete di sicurezza: lo schermo non resta mai coperto
  }
  addEventListener('scroll', () => {
    const y = window.scrollY, giu = y > ultimo + 1; ultimo = y;
    if (inCorso) return;
    if (!armato) { if (menu.getBoundingClientRect().bottom > innerHeight * .85) armato = true; return; }
    if (!giu || !pronto()) return;
    if (dito) attesa = true; else vai();                  // con il dito sullo schermo si aspetta che lo stacchi
  }, { passive: true });
  addEventListener('touchstart', () => { dito = true; }, { passive: true });
  const stacca = () => { dito = false; if (attesa && armato && pronto()) vai(); attesa = false; };
  addEventListener('touchend', stacca, { passive: true });
  addEventListener('touchcancel', stacca, { passive: true });
  // durante lo stinger la pagina non si muove sotto: rotella e dito aspettano
  const fermo = e => { if (inCorso && e.cancelable) e.preventDefault(); };
  addEventListener('wheel', fermo, { passive: false }); addEventListener('touchmove', fermo, { passive: false });
  // «SCORRI» e il pulsante «IL QUINTETTO ALL TIME DEL CLUB»: stesso passaggio
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href$="#quintetto"]');
    if (!a || a.pathname !== location.pathname || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); try { history.replaceState(null, '', '#quintetto'); } catch (err) {}
    vai();
  });
})();
