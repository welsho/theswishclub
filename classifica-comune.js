/* THE SWISH CLUB · classifiche del mini gioco della home («48 secondi» e «serie più lunga»).
   Parte in comune tra la home (home.js) e la pagina classifica.html: legge, controlla, mette in ordine, invia.

   Dove stanno i dati: nessun server. Si usa lo stesso Modulo Google dei voti del sito («voto» in dati-quintetto.js):
     colonna «ruolo»      classifica:48      oppure   classifica:serie
     colonna «giocatore»  ABC|34             (sigla di tre caratteri, barra, numero: punti in 48 secondi oppure canestri di fila)
   Le altre pagine (quintetto, voto, tabelloni, giochi) ignorano queste righe: non corrispondono a nessun ruolo o gioco.
   Il foglio pubblicato si aggiorna con qualche minuto di ritardo: i risultati inviati da questo dispositivo restano
   salvati qui e si aggiungono a quelli letti, così chi ha appena giocato si vede subito in classifica. A ogni lettura
   del foglio si controlla che ci siano arrivati davvero (vedi «riconcilia»).
   Quando si firma lo decide home.js: solo chi batte il proprio record sul dispositivo.

   Chiunque può scrivere nel Modulo: per questo ogni riga letta passa gli stessi controlli di quelle inviate
   (forma della sigla, sigle vietate, numeri interi e plausibili). Le righe che non li passano si scartano. */
(() => {
  'use strict';
  const V = (window.TSC_QUINTETTO || {}).voto || {};

  /* Tetti di plausibilità.
     48 secondi: il massimo teorico del gioco è 90 punti: 30 tiri tutti «solo retina» (3 punti l'uno, nessun bonus),
     ognuno con il volo più corto possibile dalla posizione e con il ferro di quel momento, più 0,70 s di esultanza prima della
     palla nuova, mirando in tempo zero (lo ricalcola prova-massimo.js dai numeri di home.js). 95 è quel massimo arrotondato
     appena in su (un tiro in più). Se cambiano tempi, punti, posizioni o ferro del gioco, questo numero va ricontrollato.
     Serie: nessun massimo vero; 300 canestri di fila bastano e avanzano. */
  const TIPI = { '48': { max: 95 }, serie: { max: 300 } };
  // sigle che non si possono usare (volgarità e odio, in italiano e in inglese): rifiutate quando si scrive, scartate quando si legge
  const VIETATE = ['KKK', 'FCK', 'FUK', 'FUC', 'SEX', 'ASS', 'CUL', 'FIG', 'CAZ', 'NGR', 'NIG', 'NEG', 'FAG', 'FRO', 'TRO', 'PUT', 'SUK', 'DIK', 'COK', 'CUM', 'TIT', 'DUX', 'NAZ', 'MRD', 'KYS'];
  const FORMA = /^[A-Z0-9]{3}$/, RIGA = /^([A-Z0-9]{3})\|(\d{1,4})$/;
  const K_SIGLA = 'tsc_classifica_sigla', K_MIEI = 'tsc_classifica_miei';
  const ATTESA = 20 * 60 * 1000;                         // millisecondi: quanto si aspetta che un risultato inviato compaia nel foglio
  const collegato = () => !!(V.modulo && V.campoRuolo && V.campoGiocatore);

  const maiuscole = s => String(s == null ? '' : s).toUpperCase();
  // 'ok', oppure perché no: 'forma' (non sono tre lettere o cifre) o 'vietata'
  function controllaSigla(s) { s = maiuscole(s); return !FORMA.test(s) ? 'forma' : VIETATE.includes(s) ? 'vietata' : 'ok'; }
  // il numero se è un intero plausibile per quella classifica, altrimenti 0
  function valoreValido(tipo, v) { const t = TIPI[tipo]; v = Number(v); return t && Number.isInteger(v) && v >= 1 && v <= t.max ? v : 0; }

  /* ---------- quello che resta sul dispositivo: l'ultima sigla usata e i risultati inviati da qui ----------
     Per ogni classifica e sigla: { v: il valore, t: quando è stato inviato, n: 1 se l'invio non è partito (senza rete),
     r: 1 se è già stato rimandato una volta, c: quando lo si è visto nel foglio (0 = non ancora) }. Vedi «riconcilia» più sotto. */
  const memoria = {};                                    // solo se il browser non lascia salvare: vale almeno per questa visita
  const leggiChiave = k => { if (k in memoria) return memoria[k]; try { return localStorage.getItem(k); } catch (e) { return null; } };
  const scriviChiave = (k, v) => { try { localStorage.setItem(k, v); delete memoria[k]; } catch (e) { memoria[k] = v; } };
  function miei() {                                      // { '48': { ABC: { v: 34, t, n, r, c } }, serie: { ABC: { v: 7, ... } } }, già ripulito
    const out = { '48': {}, serie: {} };
    try {
      const x = JSON.parse(leggiChiave(K_MIEI) || '{}') || {};
      for (const tipo in TIPI) for (const s in (x[tipo] || {})) {
        const y = x[tipo][s], o = y && typeof y === 'object' ? y : { v: y };   // un numero da solo: salvato da una versione precedente
        const v = typeof o.v === 'number' ? valoreValido(tipo, o.v) : 0;
        if (v && FORMA.test(s) && !VIETATE.includes(s)) out[tipo][s] = { v, t: o.t > 0 ? +o.t : 0, n: o.n ? 1 : 0, r: o.r ? 1 : 0, c: o.c > 0 ? +o.c : 0 };
      }
    } catch (e) {}
    return out;
  }
  function mettiMio(tipo, sigla, dato) { const m = miei(); if (dato) m[tipo][sigla] = dato; else delete m[tipo][sigla]; scriviChiave(K_MIEI, JSON.stringify(m)); }
  // il migliore di questo dispositivo con quella sigla (0 = ancora niente)
  const migliore = (tipo, sigla) => ((miei()[tipo] || {})[maiuscole(sigla)] || {}).v || 0;
  const sigla = () => { const s = maiuscole(leggiChiave(K_SIGLA)); return controllaSigla(s) === 'ok' ? s : ''; };
  function salvaSigla(s) { s = maiuscole(s); if (controllaSigla(s) !== 'ok') return false; scriviChiave(K_SIGLA, s); return true; }

  /* ---------- invio ----------
     Quando si firma lo decide chi chiama (home.js: solo chi batte il proprio record sul dispositivo). Qui si evita soltanto di
     mandare righe inutili: con la stessa sigla non si rimanda un valore uguale o più basso di quello già inviato da qui.
     Risponde 'inviato', 'locale' (modulo non collegato: resta sul dispositivo), 'gia' (non supera quello già inviato),
     'no' (sigla o numero non validi), 'errore' (rete: il risultato resta qui segnato «non partito» e si rimanda, chiamando
     di nuovo invia con gli stessi valori oppure da solo alla prossima lettura del foglio). */
  // la riga al Modulo: vero se è partita. keepalive: arriva anche se subito dopo si cambia pagina o si chiude la scheda
  function spedisci(tipo, s, v) {
    try {
      return fetch(V.modulo, { method: 'POST', mode: 'no-cors', keepalive: true, body: new URLSearchParams({ [V.campoRuolo]: 'classifica:' + tipo, [V.campoGiocatore]: s + '|' + v }) })
        .then(() => true, () => false);
    } catch (e) { return Promise.resolve(false); }
  }
  // l'invio non è partito: il risultato resta, segnato così (se nel frattempo non ne è arrivato uno più alto)
  function nonPartito(tipo, s, v) { const y = miei()[tipo][s]; if (y && y.v === v && !y.n) { y.n = 1; mettiMio(tipo, s, y); } }
  function invia(tipo, s, v) {
    s = maiuscole(s); v = valoreValido(tipo, v);
    if (!v || controllaSigla(s) !== 'ok') return Promise.resolve('no');
    const prima = miei()[tipo][s] || null;
    if (prima && (v < prima.v || (v === prima.v && !prima.n))) return Promise.resolve('gia');
    mettiMio(tipo, s, { v, t: Date.now(), n: 0, r: 0, c: 0 });   // subito: la classifica mostrata qui lo conta già
    if (!collegato()) return Promise.resolve('locale');
    return spedisci(tipo, s, v).then(ok => { if (ok) return 'inviato'; nonPartito(tipo, s, v); return 'errore'; });
  }
  /* A ogni lettura riuscita del foglio i risultati di questo dispositivo si confrontano con quello che c'è davvero:
     - nel foglio c'è, per quella sigla, un valore uguale o più alto: a posto (si segna quando lo si è visto);
     - l'invio non era partito (senza rete): si manda adesso;
     - non c'è ancora e sono passati meno di 20 minuti dall'invio: si aspetta, il foglio pubblicato è in ritardo;
     - non c'è dopo 20 minuti: la riga non è arrivata, si rimanda una volta sola;
     - non c'è nemmeno 20 minuti dopo il secondo invio: si toglie da qui (niente posti in classifica che vede solo chi li ha fatti);
     - c'era e non c'è più da almeno 20 minuti: è stato tolto dal foglio, si toglie anche da qui e non si rimanda. */
  function riconcilia(d) {
    if (!collegato()) return;
    const ora = Date.now(), m = miei(), fresco = t0 => ora >= t0 && ora - t0 < ATTESA; let cambiato = false;
    for (const tipo in TIPI) for (const s in m[tipo]) {
      const mio = m[tipo][s], x = d[tipo].get(s);
      if (x && x.v >= mio.v) { if (!mio.c || mio.n) { mio.c = mio.c || ora; mio.n = 0; cambiato = true; } continue; }
      if (mio.c) { if (!fresco(mio.c)) { delete m[tipo][s]; cambiato = true; } continue; }
      if (!mio.n && fresco(mio.t)) continue;
      cambiato = true;
      if (!mio.n && mio.r) { delete m[tipo][s]; continue; }
      if (mio.n) mio.n = 0; else mio.r = 1;                // un invio mai partito non conta come «rimandato»
      mio.t = ora;
      const v = mio.v;
      spedisci(tipo, s, v).then(ok => { if (!ok) nonPartito(tipo, s, v); });
    }
    if (cambiato) scriviChiave(K_MIEI, JSON.stringify(m));
  }

  /* ---------- lettura del foglio (una volta sola per pagina, quando serve) ---------- */
  // righe del foglio: valori separati da virgola, con le virgolette raddoppiate dentro le celle
  function righeCsv(t) {
    const out = []; let riga = [], c = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { riga.push(c); c = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; riga.push(c); c = ''; out.push(riga); riga = []; }
      else c += ch;
    }
    if (c || riga.length) { riga.push(c); out.push(riga); }
    return out;
  }
  // dal testo del foglio: per ogni classifica, sigla → { v: il suo migliore, n: la riga in cui l'ha fatto la prima volta }.
  // Il foglio è in ordine di arrivo: la riga più in alto è la più vecchia, e a parità di valore sta davanti chi c'è arrivato prima
  // Se il testo non è il foglio (una pagina di errore al posto dei dati: la prima riga non ha le tre colonne) risponde null
  function dalFoglio(testo) {
    const out = { '48': new Map(), serie: new Map() }, righe = righeCsv(String(testo == null ? '' : testo));
    if (!righe.length || righe[0].length < 3 || /^\s*</.test(righe[0][0])) return null;
    righe.slice(1).forEach((c, n) => {
      if (c.length < 3) return;
      const t = /^classifica:(48|serie)$/.exec(c[1].trim()), m = t && RIGA.exec(c[2].trim());
      if (!m || VIETATE.includes(m[1])) return;
      const v = valoreValido(t[1], m[2]); if (!v) return;
      const prima = out[t[1]].get(m[1]);
      if (!prima || v > prima.v) out[t[1]].set(m[1], { v, n });
    });
    return out;
  }
  let scarico = null;
  function foglio(dinuovo) {                             // promessa: i dati del foglio, oppure null se non si riesce a leggerlo
    if (scarico && !dinuovo) return scarico;
    const p = scarico = (async () => {
      if (!V.foglio) return null;
      try {
        const r = await fetch(V.foglio, { cache: 'no-store' }); if (!r.ok) return null;
        const d = dalFoglio(await r.text());
        if (d) riconcilia(d);
        return d;
      } catch (e) { return null; }
    })();
    p.then(d => { if (!d && scarico === p) scarico = null; });   // non riuscito: la prossima richiesta riprova
    return p;
  }
  // una classifica in ordine: una riga per sigla con il suo migliore; ai dati del foglio si aggiungono i risultati di questo dispositivo
  // (quelli appena inviati, che il foglio pubblicato non mostra ancora)
  function ordina(tipo, dati) {
    const m = new Map(dati ? dati[tipo] : []), locali = miei()[tipo] || {}, mia = sigla();
    for (const s in locali) { const x = m.get(s); if (!x || locali[s].v > x.v) m.set(s, { v: locali[s].v, n: Infinity }); }
    // «mio» solo se il valore mostrato è proprio quello fatto da qui: con una sigla usata anche da altri (AAA...) il loro punteggio non è il mio
    return [...m].sort((a, b) => b[1].v - a[1].v || a[1].n - b[1].n).map(([s, x], i) => ({ pos: i + 1, sigla: s, valore: x.v, mio: s === mia && !!locali[s] && locali[s].v === x.v }));
  }
  /* leggi('48' | 'serie', quante righe, dinuovo) → { ok, righe }
     ok false = il foglio non si legge (rete, o non collegato): in «righe» restano solo i risultati di questo dispositivo */
  async function leggi(tipo, quante, dinuovo) {
    if (!TIPI[tipo]) return { ok: false, righe: [] };
    const d = await foglio(dinuovo), righe = ordina(tipo, d);
    return { ok: !!d, righe: quante ? righe.slice(0, quante) : righe };
  }

  window.TSCClassifica = { TIPI, controllaSigla, valoreValido, sigla, salvaSigla, migliore, invia, leggi, dalFoglio, ordina };
})();
