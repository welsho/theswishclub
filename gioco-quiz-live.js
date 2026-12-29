/* CHI È IL VERO KING?: il quiz della live da giocare da soli, con i risultati del Club.
   Dati: window.TSC_QUIZLIVE (domande) e window.TSC_LIVE.quizlive (punteggi). Tutto dentro #qlapp. */
(() => {
  'use strict';
  const app = document.getElementById('qlapp'); if (!app) return;
  const G = window.TSCG || {};
  const esc = (window.TSCQ && window.TSCQ.esc) || (s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const D = window.TSC_QUIZLIVE || null, R = (window.TSC_LIVE || {}).quizlive || null;
  const lista = x => Array.isArray(x) ? x : [];
  const SCRITTI = ['carriera', 'quintetto', 'foto'];
  const haOpz = v => lista(v.opzioni).length > 1 && v.giusta >= 0 && v.giusta < v.opzioni.length;
  // solo i giochi e le domande che si possono giocare davvero
  const pronti = (l, extra) => lista(l).filter(Boolean).map(g => Object.assign({}, g, {
    extra, k: (extra ? 'x-' : '') + g.id,
    voci: lista(g.voci).filter(v => v && v.id && (SCRITTI.includes(g.id) ? v.nome : haOpz(v)))
  })).filter(g => g.voci.length);
  const GIOCHI = pronti(D && D.giochi, false), RISERVE = pronti(D && D.riserve, true);   // riserve: mai uscite in live, entrano nei giochi singoli e nella sfida
  // un gioco singolo pesca tra le domande della live e le riserve
  const INTERI = GIOCHI.concat(RISERVE).map(g => g.id).filter((id, i, l) => l.indexOf(id) === i).map(id => { const a = GIOCHI.find(g => g.id === id), b = RISERVE.find(g => g.id === id); return Object.assign({}, a || b, { extra: false, k: 'lib-' + id, voci: (a ? a.voci : []).concat(b ? b.voci : []) }); });
  // i tre livelli (dati-quiz-difficolta.js): una domanda senza voto vale come ALL-STAR
  const DIFF = window.TSC_QUIZLIVE_DIFF || {};
  const LIVELLI = lista(DIFF.livelli).filter(l => l && lista(DIFF[l[0]]).length).concat([['tutte', 'TUTTE']]);
  const nelLivello = (id, liv) => liv === 'tutte' || !Array.isArray(DIFF[liv]) || DIFF[liv].includes(id) || (liv === 'mid' && !(DIFF.voto && id in DIFF.voto));
  const livello = liv => LIVELLI.some(l => l[0] === liv) ? liv : 'tutte';
  const nomeLivello = liv => LIVELLI.find(l => l[0] === livello(liv))[1];
  const DICE = { easy: 'ROOKIE: quelle che prende anche chi segue la NBA a tratti.', mid: 'ALL-STAR: per chi la segue tutto l’anno.', hard: 'MVP: per chi conosce pure i dodicesimi uomini.', tutte: 'TUTTE: senza filtro, come capita.' };
  // le ghigliottine: quella della live (id «serata») e le altre. Non si giocano da sole: ne esce una a sorte alla fine della serata o della sfida
  const conCoppie = g => g && lista(g.coppie).some(c => c && lista(c.parole).length === 2) ? Object.assign({}, g, { coppie: g.coppie.filter(c => c && lista(c.parole).length === 2) }) : null;
  const GH0 = conCoppie(D && D.ghigliottina);
  const GHS = (GH0 ? [Object.assign({ id: 'serata' }, GH0)] : []).concat(D ? lista(window.TSC_QUIZLIVE_GH).map(conCoppie).filter(g => g && g.id && !(GH0 && g.soluzione === GH0.soluzione)) : []);
  const HAGH = GHS.length > 0;
  let GH = null, COPPIE = [];                               // la ghigliottina estratta per questa serata (S.gh.id)
  function attiva() { GH = (S.gh && GHS.find(x => x.id === S.gh.id)) || null; if (!GH) S.gh = null; COPPIE = GH ? GH.coppie : []; }
  // i risultati si confrontano solo se sono della stessa serata delle domande
  const STESSA = !!R && !(D && D.data && R.data && D.data !== R.data);

  // ------------------------------------------------------------------ testi
  const REGOLE = {
    carriera: 'Squadre e anni sono in scheda: scrivi il giocatore.',
    quintetto: 'Guarda i Paesi e l’annata, poi scrivi la squadra.',
    foto: 'Una faccia e trenta secondi: scrivi chi è.',
    editor: 'Scegli la pronuncia giusta: le MAIUSCOLE segnano l’accento.',
    pop: 'Una domanda e quattro risposte. Giusta vale un punto, sbagliata te ne toglie uno.'
  };
  const CHIEDI = { carriera: 'DI CHI È QUESTA CARRIERA?', quintetto: 'CHE SQUADRA È?', foto: 'CHI È?', editor: 'COME SI DICE?', pop: 'CHE COSA È SUCCESSO?' };
  const FRASI = {
    ok: ['SOLO RETE', 'CANESTRO', 'TRIPLA IN FACCIA A TUTTI', 'QUESTA VOLTA HAI STUDIATO', 'SCHIACCIATA. APPENDITI AL FERRO', 'HAI LA MANO CALDA', 'ROBA DA QUINTETTO TITOLARE', 'RISPOSTA DA VETERANO', 'L’HAI MESSA DAL LOGO'],
    ko: ['AIRBALL', 'MATTONE. HAI SPACCATO IL FERRO', 'SOLO TABELLONE', 'STOPPATA SECCA', 'PALLA PERSA IN PALLEGGIO', 'PASSI', 'MA DA DOVE TI È USCITA?', 'ERI PURE SICURO. PECCATO', 'NEANCHE IL REPLAY TI SALVA', 'PERSA SANGUINOSA'],
    tempo: ['SIRENA. TUTTI FERMI', 'TEMPO SCADUTO, MANI GIÙ', 'ZERO SUL CRONOMETRO', 'FINITI I SECONDI E PURE I TIMEOUT', 'E IL TIRO QUANDO LO FAI?'],
    boh: ['IDEE? NEANCHE MEZZA', 'BUIO TOTALE AL PALAZZETTO', 'QUESTA LA ARCHIVIAMO IN SILENZIO']
  };
  const frase = (tipo, id) => { const l = FRASI[tipo]; let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return l[h % l.length]; };

  const num = n => { n = Math.round((+n || 0) * 100) / 100; return (n < 0 ? '−' : '') + String(Math.abs(n)).replace('.', ','); };
  const punti = n => num(n) + (Math.abs(n) === 1 ? ' PUNTO' : ' PUNTI');
  const segno = n => (n > 0 ? '+' : '') + num(n);
  const nomeDi = id => {
    if (id === 'editor') return 'l’Editor';
    const x = lista(D && D.giocatori).concat(lista(R && R.classifica)).find(p => p && p.id === id && p.nome);
    return x ? x.nome : String(id || '');
  };
  const Nome = id => { const n = nomeDi(id); return n.charAt(0).toUpperCase() + n.slice(1); };   // a inizio frase
  const nomi = l => { const n = lista(l).map(nomeDi); return n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : n.join(''); };
  const titoloGioco = g => g.nome || g.breve || String(g.id).toUpperCase();
  const breve = g => g.breve || titoloGioco(g);
  const colore = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#D4C0A6';

  // ------------------------------------------------------------------ memoria del dispositivo
  const vuota = () => ({ seme: Math.random().toString(36).slice(2), v: 1, data: D ? D.data : null, tempo: true, suoni: false, serata: false, r: {}, o: {}, res: {}, gh: null, lib: null, lp: { n: 5, liv: 'tutte' }, st: null });
  let S = vuota();
  try {
    const x = G.leggi && G.leggi('quizlive');
    if (x && x.v === 1) {
      if (x.data === S.data && x.r && typeof x.r === 'object') S = Object.assign(S, x, { o: x.o || {}, res: x.res || {} });
      else { S.tempo = x.tempo !== false; S.suoni = !!x.suoni; }       // serata diversa: si riparte, restano le preferenze
    }
  } catch (e) {}
  if (S.gh && !Array.isArray(S.gh.prese)) S.gh = null;
  if (S.gh && !S.gh.id) S.gh.id = 'serata';                 // salvataggi di prima: c'era solo quella della live
  delete S.gx;
  if (!S.lp || typeof S.lp !== 'object') S.lp = { n: 5, liv: 'tutte' };
  // partita libera di un gioco singolo: { g, liv, ids, r, o, seme }
  if (S.lib && !(Array.isArray(S.lib.ids) && S.lib.ids.length && S.lib.r && S.lib.o && INTERI.some(g => g.id === S.lib.g && S.lib.ids.every(id => g.voci.some(v => v.id === id))))) S.lib = null;
  attiva();
  const gs = () => S.gh;                                    // la partita della ghigliottina
  // ordine a caso a ogni partita (domande e opzioni): il seme resta salvato, così ricaricando la pagina non cambia
  const caso = (x, seme = S.seme) => { let h = 2166136261; for (const c of seme + ':' + x) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0; };
  const mischia = () => GIOCHI.concat(RISERVE).forEach(g => g.voci.sort((a, b) => caso(a.id) - caso(b.id)));
  const giro = (v, g) => { const seme = libera(g) ? S.lib.seme : S.seme; return v.opzioni.map((_, k) => k).sort((a, b) => caso(v.id + '/' + a, seme) - caso(v.id + '/' + b, seme)); };
  mischia();
  // le domande già uscite su questo dispositivo (da soli e in sfida): si pescano per prime le altre
  const viste = () => { try { return lista(G.leggi && G.leggi('quizsfida-viste')); } catch (e) { return []; } };
  const vista = id => { try { const l = viste(); if (l[l.length - 1] !== id && G.scrivi) G.scrivi('quizsfida-viste', l.filter(x => x !== id).concat(id).slice(-300)); } catch (e) {} };
  const pesca = (l, n) => { const v = viste(); l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.sort((a, b) => v.indexOf(a) - v.indexOf(b)).slice(0, n); };
  const salva = () => { try { G.scrivi && G.scrivi('quizlive', S); } catch (e) {} };

  // ------------------------------------------------------------------ suoni (spenti di partenza)
  function libera(g) { return !!(g && g.libero === true); }
  const suono = n => { if (!S.suoni) return; try { const p = new Audio('quizlive/suoni/' + n + '.ogg').play(); p && p.catch(() => {}); } catch (e) {} };

  // ------------------------------------------------------------------ conti
  // la serata scrive in S.r, la partita libera di un gioco singolo in S.lib.r
  const risposta = (v, g) => (libera(g) ? S.lib.r : S.r)[v.id];
  const opzChieste = g => libera(g) ? S.lib.o : S.o;
  const chiaveTempo = (g, v) => (libera(g) ? 'L:' : '') + v.id;
  const fatte = g => g.voci.filter(v => risposta(v, g)).length;
  const finito = g => fatte(g) === g.voci.length;
  const tutti = () => GIOCHI.length > 0 && GIOCHI.every(finito);
  const puntiDi = g => g.voci.reduce((t, v) => t + (risposta(v, g) ? +risposta(v, g).p || 0 : 0), 0);
  const totale = () => GIOCHI.reduce((t, g) => t + puntiDi(g), 0);
  const iniziato = () => GIOCHI.some(fatte) || !!gs();
  const ghFinita = () => !!(gs() && gs().fine);
  const chiusa = () => tutti() && (!HAGH || ghFinita());
  const bSerata = cls => chiusa() ? btn('rigiocavia', '↺ RIGIOCA LA SERATA', cls) : btn('serata', iniziato() ? 'RIPRENDI LA SERATA' : 'GIOCA LA SERATA', cls);
  function postaDopo(k) {                                   // posta dopo le prime k coppie
    let p = gs() ? gs().iniziale : postaPartenza();
    for (let i = 0; i < k && i < gs().prese.length; i++) if (gs().prese[i] !== COPPIE[i].giusta) p = Math.ceil(p / 2);
    return p;
  }
  const postaPartenza = () => totale() > 0 ? totale() : 10;

  // ------------------------------------------------------------------ community
  let COMM = null;
  const commPronta = (async () => { try { COMM = G.community ? await G.community('quizlive') : null; } catch (e) { COMM = null; } aggiornaComm(); })();
  function percento(id) {
    const c = COMM && COMM.voci && COMM.voci[id]; if (!c) return null;
    const si = (c['1'] || 0) + (c.h || 0), tot = si + (c['0'] || 0);
    return tot ? Math.round(si / tot * 100) : null;
  }
  function aggiornaComm() {
    app.querySelectorAll('[data-comm]').forEach(e => { const p = percento(e.dataset.comm); e.textContent = p == null ? '' : 'Presa sul sito: ' + p + '%'; });
  }
  let invio = false;
  async function invia() {                                  // una volta per dispositivo: vale la prima
    if (invio || (S.st && S.st !== 'errore') || !G.invia || !GIOCHI.some(finito)) return;
    invio = true;
    const risposte = {};
    GIOCHI.forEach(g => g.voci.forEach(v => { if (risposta(v)) risposte[v.id] = risposta(v).e; }));
    try {
      await commPronta;
      S.st = await G.invia('quizlive', risposte); salva();
      if (S.st === 'inviato') {
        COMM = COMM || { n: 0, voci: {} }; COMM.n++;
        for (const k in risposte) { const o = COMM.voci[k] || (COMM.voci[k] = {}); o[risposte[k]] = (o[risposte[k]] || 0) + 1; }
      }
    } catch (e) { S.st = 'errore'; }
    invio = false;
    aggiornaComm(); notaInvio();
  }
  const testoInvio = () => S.st === 'inviato' ? 'Le tue risposte sono entrate nella community.' : S.st === 'gia' ? 'Le tue risposte erano già state contate: vale la prima volta.' : S.st === 'locale' ? 'La classifica della community apre presto: per ora le risposte restano qui.' : S.st === 'errore' ? 'Invio alla community non riuscito: riprova più tardi.' : '';
  const notaInvio = () => { const e = app.querySelector('.ql-invio'); if (e) e.textContent = testoInvio() + (COMM && COMM.n ? ' Partite sul sito: ' + COMM.n + '.' : ''); };

  // ------------------------------------------------------------------ cronometro: il residuo resta salvato
  let T = null;                                             // { k, fine, giro, ultimo, zero }
  const residuo = () => T ? Math.max(0, (T.fine - Date.now()) / 1000) : 0;
  function ferma() {
    if (!T) return;
    clearInterval(T.giro); S.res[T.k] = residuo(); T = null; salva();
  }
  function crono(k, sec, zero) {
    ferma();
    const resta = S.res[k] != null ? +S.res[k] : sec;
    mostraTempo(resta);
    if (!S.tempo) return;
    T = { k, fine: Date.now() + resta * 1000, ultimo: Math.ceil(resta), zero };
    const giro = () => {
      if (!T) return;
      const s = residuo(), n = Math.ceil(s);
      S.res[k] = s; salva(); mostraTempo(s);
      if (n !== T.ultimo) { T.ultimo = n; if (n > 0 && n <= 5) suono('tic'); }
      if (s <= 0) { const f = T.zero; ferma(); f(); }
    };
    T.giro = setInterval(giro, 200);
    if (resta <= 0) setTimeout(giro, 0);
  }
  function mostraTempo(s) {
    const e = app.querySelector('.ql-timer'); if (!e) return;
    e.firstElementChild.textContent = S.tempo ? Math.ceil(s) : '∞';
    e.classList.toggle('ql-poco', S.tempo && s <= 10);
  }
  addEventListener('pagehide', () => { if (T) { S.res[T.k] = residuo(); salva(); } });

  // ------------------------------------------------------------------ pezzi di pagina
  const btn = (a, testo, cls = '', extra = '') => `<button type="button" class="ql-btn ${cls}" data-a="${a}" ${extra}>${testo}</button>`;
  const calmo = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let annuncio = null, V = { s: 'home' };
  function schermo(cls, gioco, html) {
    ferma();                                                // cambiando schermata il cronometro si ferma
    app.dataset.gioco = gioco || '';
    app.innerHTML = `<section class="ql-schermo ${cls}">${html}</section><div class="ql-sr" role="status"></div>`;
    annuncio = app.lastElementChild;
  }
  const dici = t => { if (annuncio) setTimeout(() => { if (annuncio) annuncio.textContent = t; }, 60); };
  const avvisa = t => { const e = app.querySelector('.ql-avviso'); if (e) { e.textContent = ''; setTimeout(() => e.textContent = t, 30); } };
  const fuoco = sel => { const e = app.querySelector(sel); if (e) { if (!e.matches('input,button')) e.tabIndex = -1; e.focus({ preventScroll: true }); } };
  const barra = (conta, pt, conTempo, fatto, tot) => `<div class="ql-barra">${btn('menu', '◂ MENU', 'ql-mini')}<span class="ql-conta">${esc(conta)}</span><span class="ql-punti">${esc(pt)}</span>${conTempo ? '<span class="ql-timer" role="timer"><span></span></span>' : ''}${conTempo ? btn('tempo', S.tempo ? 'SENZA TEMPO' : 'CON IL TEMPO', 'ql-mini') : ''}${btn('suoni', S.suoni ? 'SUONI: SÌ' : 'SUONI: NO', 'ql-mini', `aria-pressed="${S.suoni}"`)}</div>
    <div class="ql-progresso" aria-hidden="true"><i style="width:${tot ? Math.round(fatto / tot * 100) : 0}%"></i></div>`;
  const foto = (src, alt, credito, cls = '') => `<figure class="ql-foto ${cls}"><img src="${esc(src)}" alt="${esc(alt)}">${credito ? `<figcaption>${esc(credito)}</figcaption>` : ''}</figure>`;
  const righeClassifica = righe => `<ol class="ql-classifica">${righe.map(x => `<li class="${x.tu ? 'ql-tu ' : ''}${x.pos === 1 ? 'ql-primo' : ''}"><span class="ql-pos">${x.pos}</span><b>${esc(x.nome)}</b><strong>${num(x.punti)}</strong></li>`).join('')}</ol>`;
  const classificaClub = () => lista(R && R.classifica).filter(Boolean).map((c, i) => ({ pos: c.pos || i + 1, nome: nomeDi(c.id) || c.nome, punti: c.totale }));

  // ------------------------------------------------------------------ schermate: menu
  function home() {
    attiva();
    V = { s: 'home' };
    const aMeta = g => S.lib && S.lib.g === g.id && Object.keys(S.lib.r).length > 0 && Object.keys(S.lib.r).length < S.lib.ids.length;
    const carta = g => `<button type="button" class="ql-gioco" data-a="gioco" data-g="${esc(g.id)}"><b>${esc(titoloGioco(g))}</b><small>${esc(REGOLE[g.id] || g.regola || '')}</small><span class="ql-stato">${aMeta(g) ? 'DA FINIRE · ' + Object.keys(S.lib.r).length + ' DI ' + S.lib.ids.length : g.voci.length + ' DOMANDE'}</span></button>`;
    const fine = GIOCHI.some(finito) || ghFinita(), cl = classificaClub(), nRis = RISERVE.reduce((n, g) => n + g.voci.length, 0);
    const nSer = GIOCHI.reduce((n, g) => n + g.voci.length, 0), fSer = GIOCHI.reduce((n, g) => n + fatte(g), 0);
    schermo('ql-home', '', `
      <div class="ql-intro"><h2 class="ql-tit">${esc(D.titolo || 'CHI È IL VERO KING?')}</h2><p><b>${esc(D.sottotitolo || 'IL CLUB SI METTE ALLA PROVA, LA CHAT GIUDICA')}</b></p><p>${esc('Le stesse domande della live, stavolta rispondi tu. Alla fine vedi dove saresti arrivato tra i quattro del Club.')}</p><p>${esc('L’ordine cambia a ogni partita. Un tentativo solo per domanda. Se scrivi il nome vale un punto, con le 4 opzioni mezzo.' + (HAGH ? ' La serata si chiude con una ghigliottina estratta a sorte.' : ''))}</p></div>
      <div class="ql-azioni">${bSerata('ql-primo')}${btn('sfida', sfidaAperta() ? 'RIPRENDI LA SFIDA' : 'SFIDA TRA AMICI', 'ql-sfidab')}${btn('risultati', 'RISULTATI DEL CLUB')}${fine ? btn('fine', tutti() ? 'LE TUE PAGELLE' : 'VEDI COME È ANDATA') : ''}</div>
      ${fSer && !tutti() ? `<p class="ql-avviso">La tua serata: ${fSer} domande su ${nSer}, ${punti(totale()).toLowerCase()}.</p>` : ''}
      ${fine && !tutti() && !S.st ? '<p class="ql-avviso">«Vedi come è andata» manda alla community le risposte date fin qui: vale la prima volta.</p>' : ''}
      <div class="ql-opz"><label><input type="checkbox" id="ql-tempo"${S.tempo ? ' checked' : ''}> 30 SECONDI</label><label><input type="checkbox" id="ql-suoni"${S.suoni ? ' checked' : ''}> SUONI</label></div>
      <div class="ql-intro" id="ql-singoli"><h3 class="ql-tit">UN GIOCO SOLO</h3><p>Scegli un gioco, poi decidi quante domande e il livello.${nRis ? ' Dentro trovi anche le ' + nRis + ' domande che in live sono rimaste in panchina.' : ''} Questi punti restano fuori dal confronto con il Club.</p></div>
      <div class="ql-giochi">${INTERI.map(carta).join('')}</div>
      ${cl.length ? `<div class="ql-podio-mini"><h3>${R.chiusa === false ? 'IL CLUB, PER ORA' : 'COM’È FINITA IN LIVE'}</h3>${righeClassifica(cl)}${lista(R.note).map(n => `<p>${esc(n)}</p>`).join('')}</div>` : ''}`);
  }
  function senzaDati() {
    V = { s: 'vuoto' };
    schermo('ql-vuoto', '', `<div class="ql-intro"><h2 class="ql-tit">I RISULTATI ARRIVANO A FINE LIVE</h2><p><b>IL CLUB SI METTE ALLA PROVA, LA CHAT GIUDICA</b></p><p>Il Club sta ancora giocando. Ripassa quando ha finito di litigare.</p></div>${R ? `<div class="ql-azioni">${btn('risultati', 'RISULTATI DEL CLUB', 'ql-primo')}</div>` : ''}`);
  }
  // la sfida a schermo condiviso sta in gioco-quiz-sfida.js
  const sfidaAperta = () => { try { const m = G.leggi && G.leggi('quizsfida'); return !!(m && m.v === 1 && m.fase && m.fase !== 'fine' && m.fase !== 'nomi'); } catch (e) { return false; } };
  const menu = () => D && GIOCHI.length ? home() : senzaDati();

  function cartello(g) {
    V = { s: 'cartello', g };
    schermo('ql-home ql-cartello', g.id, `
      <div class="ql-intro"><h2 class="ql-tit">${esc(titoloGioco(g))}</h2>${g.sottotitolo ? `<p><b>${esc(g.sottotitolo)}</b></p>` : ''}<p>${esc(REGOLE[g.id] || g.regola || '')}</p><p>${g.voci.length} ${g.voci.length === 1 ? 'domanda' : 'domande'}${S.tempo ? ', 30 secondi l’una' : ', senza tempo'}.</p></div>
      <div class="ql-azioni">${btn('via', 'VIA', 'ql-primo')}${btn('tempo', S.tempo ? 'SENZA TEMPO' : 'CON IL TEMPO')}${btn('menu', '◂ MENU')}</div>`);
    fuoco('[data-a="via"]');
  }
  function apriGioco(g) {
    if (!fatte(g) && S.res[g.voci[0].id] == null && !S.o[g.voci[0].id]) return cartello(g);
    const i = g.voci.findIndex(v => !risposta(v, g));
    domanda(g, i < 0 ? 0 : i);
  }

  // ------------------------------------------------------------------ un gioco solo: quante domande e che livello
  const giocoLibero = () => { const b = S.lib && INTERI.find(g => g.id === S.lib.g); return b ? Object.assign({}, b, { libero: true, voci: S.lib.ids.map(id => b.voci.find(v => v.id === id)).filter(Boolean) }) : null; };
  const QUANTE = [[5, '5'], [10, '10'], [99, 'TUTTE']];
  function libero(g) {
    V = { s: 'libero', g };
    const liv = livello(S.lp.liv), n = g.voci.filter(v => nelLivello(v.id, liv)).length, q = Math.min(QUANTE.some(x => x[0] === S.lp.n) ? S.lp.n : 5, n);
    const seg = (a, voci, ora) => `<div class="qs-seg">${voci.map(([v, t]) => `<button type="button" class="qs-scelta" data-a="${a}" data-v="${v}" aria-pressed="${String(ora) === String(v)}">${t}</button>`).join('')}</div>`;
    const L = S.lib && S.lib.g === g.id ? S.lib : null, aMeta = L && Object.keys(L.r).length > 0 && Object.keys(L.r).length < L.ids.length;
    schermo('ql-home ql-cartello', g.id, `
      <div class="ql-intro"><h2 class="ql-tit">${esc(titoloGioco(g))}</h2><p><b>UN GIOCO SOLO</b></p><p>${esc(REGOLE[g.id] || g.regola || '')}</p></div>
      <div class="qs-pannello"><h3>QUANTE DOMANDE</h3>${seg('lpn', QUANTE, S.lp.n)}
        ${LIVELLI.length > 1 ? `<h3>LIVELLO</h3>${seg('lpliv', LIVELLI, liv)}<p>${esc(DICE[liv] || '')}</p>` : ''}
        <p class="qs-conto">${q} ${q === 1 ? 'domanda' : 'domande'}${q < n ? ', a sorte tra le ' + n + (liv === 'tutte' ? ' del gioco' : ' del livello') : ''}${S.tempo ? ', 30 secondi l’una' : ', senza tempo'}. ${q < n ? 'Ogni partita ne pesca altre.' : 'Ci sono tutte, l’ordine cambia ogni volta.'}</p></div>
      <div class="ql-azioni">${btn('libvia', 'VIA', 'ql-primo')}${aMeta ? btn('libriprendi', 'RIPRENDI · ' + Object.keys(L.r).length + ' DI ' + L.ids.length) : ''}${btn('tempo', S.tempo ? 'SENZA TEMPO' : 'CON IL TEMPO')}${btn('menu', '◂ MENU')}</div>`);
    scrollTo(0, 0);
  }
  function partiLibera(g) {
    const liv = livello(S.lp.liv), ids = pesca(g.voci.filter(v => nelLivello(v.id, liv)).map(v => v.id), QUANTE.some(x => x[0] === S.lp.n) ? S.lp.n : 5);
    if (!ids.length) return;
    for (const k in S.res) if (k.startsWith('L:')) delete S.res[k];
    S.lib = { g: g.id, liv, ids, r: {}, o: {}, seme: Math.random().toString(36).slice(2) }; salva(); suono('domanda');
    domanda(giocoLibero(), 0);
  }
  function fineLibera() {
    ferma();
    const g = giocoLibero(); if (!g) return home();
    V = { s: 'libfine', g };
    const prese = g.voci.filter(v => risposta(v, g) && risposta(v, g).e !== '0').length;
    schermo('ql-fine', g.id, `
      ${btn('menu', '◂ MENU', 'ql-mini')}
      <h2 class="ql-tit">${esc(titoloGioco(g))}</h2>
      <div class="ql-fstat"><div><b>${num(puntiDi(g))}</b><span>${Math.abs(puntiDi(g)) === 1 ? 'PUNTO' : 'PUNTI'}</span></div><div><b>${prese}/${g.voci.length}</b><span>RISPOSTE PRESE</span></div>${LIVELLI.length > 1 ? `<div><b class="ql-fliv">${esc(nomeLivello(S.lib.liv))}</b><span>LIVELLO</span></div>` : ''}</div>
      <p>Partita libera: questi punti restano fuori dal confronto con il Club.</p>
      <div class="ql-azioni">${btn('libancora', '↺ ALTRE DOMANDE', 'ql-primo')}${btn('libcambia', 'CAMBIA LIVELLO O NUMERO')}${bSerata()}${btn('menu', 'ALTRI GIOCHI DEL QUIZ')}</div>
      <div class="ql-risposte"><details open><summary>DOMANDA PER DOMANDA</summary>${g.voci.map(v => `<div class="ql-voce"><b>${esc(v.nome || v.opzioni[v.giusta])}</b> <small>${!risposta(v, g) || risposta(v, g).e === '0' ? 'Tu: no' : risposta(v, g).e === 'h' ? 'Tu: presa con le opzioni' : 'Tu: presa'}${v.live ? ' · In live: ' + esc(lista(v.live.presi).map(nomeDi).join(', ') || 'nessuno') : ''}</small> <small data-comm="${esc(v.id)}"></small></div>`).join('')}</details></div>`);
    aggiornaComm(); scrollTo(0, 0); suono('finale');
  }

  // ------------------------------------------------------------------ la domanda, gioco per gioco
  function scheda(g, v, r) {
    if (g.id === 'carriera') return `<table class="ql-carriera"><caption class="ql-sr">Scheda con il nome censurato</caption><tbody>${lista(v.righe).map(x => `<tr><td class="ql-anni">${esc(x.anni)}</td><td class="ql-squadra">${x.logo ? `<img class="ql-logo" src="${esc(x.logo)}" alt="">` : `<span class="ql-pallino" style="background:${colore(x.colore)}" aria-hidden="true"></span>`} <span>${esc(x.squadra)}</span>${x.extra ? ` <small>${esc(x.extra)}</small>` : ''}</td></tr>`).join('')}</tbody></table>`;
    if (g.id === 'quintetto') return `<div class="ql-lavagna">${lista(v.giocatori).map(p => `<div class="ql-pos ql-${esc(p.ruolo)}">${p.bandiera ? `<img src="${esc(p.bandiera)}" alt="">` : ''}<b>${esc(p.ruolo)}</b><small>${esc(p.paese)}</small>${r && p.nome ? `<em>${esc(p.nome)}</em>` : ''}</div>`).join('')}<div class="ql-stagione">${esc(v.stagione)}</div></div>`;
    if (g.id === 'foto' || g.id === 'editor') return `<figure class="ql-figurina">${v.foto ? `<img src="${esc(v.foto)}" alt="${r ? esc(v.nome) : 'Figurina del giocatore da riconoscere'}">` : ''}<figcaption>${r ? `<b>${esc(v.nome)}</b>${!v.fotoDopo && v.credito ? `<small>${esc(v.credito)}</small>` : ''}` : '?'}</figcaption></figure>`;
    if (g.id === 'pop') return `<div class="ql-tabloid"><div class="ql-testata">FUORI DAL CAMPO</div>${v.contesto ? `<div class="ql-occhiello"><span>${esc(v.contesto)}</span></div>` : ''}<h2 class="ql-titolone">${esc(v.domanda)}</h2></div>`;
    return `<h2 class="ql-titolone">${esc(v.domanda || v.contesto || '')}</h2>`;
  }
  function opzioni(v, r, g) {
    return `<div class="ql-opzioni">${giro(v, g).map((k, pos) => {
      const o = v.opzioni[k];
      const giusta = r && k === v.giusta, errata = r && r.sc === k && !giusta;
      return `<button type="button" class="ql-opzione${giusta ? ' ql-giusta' : errata ? ' ql-errata' : ''}" data-a="scegli" data-k="${k}"${r ? ' disabled' : ''}><span class="ql-lettera">${'ABCD'[pos] || pos + 1}</span> <span>${esc(o)}</span>${giusta ? '<span class="ql-sr"> (risposta giusta)</span>' : errata ? '<span class="ql-sr"> (la tua, sbagliata)</span>' : ''}</button>`;
    }).join('')}</div>`;
  }
  function boxLive(v) {
    const L = v.live; if (!L) return `<p class="ql-avviso" data-comm="${esc(v.id)}"></p>`;
    const presi = lista(L.presi), no = lista(L.sbagliati), c = L.chat || {};
    const chip = (id, ok) => `<span class="ql-nome ${ok ? 'ql-preso' : 'ql-toppato'}">${esc(nomeDi(id))}<span class="ql-sr">${ok ? ' ci ha preso' : ' ha sbagliato'}</span></span>`;
    const chat = c.perc != null ? c.perc + '% in chat ci ha preso' : c.sapevano > 0 ? c.sapevano + (c.sapevano === 1 ? ' in chat la sapeva' : ' in chat la sapevano') : '';
    return `<div class="ql-live"><h4>IN LIVE</h4><div class="ql-chi">${presi.length ? '' : '<b>NESSUNO</b> '}${presi.map(i => chip(i, true)).join(' ')} ${no.map(i => chip(i, false)).join(' ')}</div>${chat ? `<p class="ql-chat">${esc(chat)}</p>` : ''}<p class="ql-chat" data-comm="${esc(v.id)}"></p></div>`;
  }
  function dopo(g, v, r) {
    const cls = r.p > 0 ? 'ql-ok' : r.p < 0 || r.m === 'ko' ? 'ql-ko' : 'ql-zero';
    const f = frase(r.p > 0 ? 'ok' : r.m || 'ko', v.id);
    return `<div class="ql-esito ${cls}"><b>${esc(f)}</b> <span>${segno(r.p)} ${Math.abs(r.p) === 1 ? 'PUNTO' : 'PUNTI'}</span></div>
      <div class="ql-soluzione"><small>RISPOSTA</small><h3>${esc(v.nome || v.opzioni[v.giusta])}</h3>${v.logoDopo ? `<img class="ql-logo" src="${esc(v.logoDopo)}" alt="">` : ''}${v.sotto ? `<p>${esc(v.sotto)}</p>` : ''}${g.id === 'editor' && v.pronuncia ? `<p>SI DICE: ${esc(v.pronuncia)}</p>` : ''}${g.id === 'pop' && v.evento && v.evento !== v.sotto ? `<p>${esc(v.evento)}</p>` : ''}${r.t ? `<p>Hai scritto: ${esc(r.t)}</p>` : ''}${v.sosia && v.sosia.nome ? `<p>NON ERA: ${esc(v.sosia.nome)}</p>` : ''}</div>
      ${v.fotoDopo ? foto(v.fotoDopo, v.nome || '', v.credito) : ''}
      ${v.curiosita ? `<p class="ql-curiosita">${esc(v.curiosita)}</p>` : ''}${boxLive(v)}`;
  }
  function domanda(g, i) {
    ferma();
    i = Math.max(0, Math.min(g.voci.length - 1, i));
    const v = g.voci[i], r = risposta(v, g), scritto = SCRITTI.includes(g.id), con4 = !scritto || opzChieste(g)[v.id] || (r && r.sc != null);
    V = { s: 'domanda', g, i };
    const nav = `<div class="ql-nav">${i ? btn('prec', '◂ PRECEDENTE') : ''}${r ? btn('succ', i < g.voci.length - 1 ? 'AVANTI ▸' : 'FINE GIOCO ▸', 'ql-primo') : ''}</div>`;
    schermo('ql-domanda', g.id, `
      ${barra(`${breve(g)}${libera(g) && S.lib.liv !== 'tutte' ? ' · ' + nomeLivello(S.lib.liv) : ''} · ${i + 1} DI ${g.voci.length}`, 'PUNTI ' + num(libera(g) ? puntiDi(g) : totale()), !r, fatte(g), g.voci.length)}
      <h2 class="ql-sr">${esc(titoloGioco(g))}: domanda ${i + 1}. ${esc(CHIEDI[g.id] || '')}</h2>
      <div class="ql-scheda">${scheda(g, v, r)}</div>
      ${!r && g.id !== 'pop' ? `<p class="ql-curiosita ql-chiedi">${esc(CHIEDI[g.id] || '')}${scritto && con4 ? ' Con le opzioni vale mezzo punto.' : ''}</p>` : ''}
      ${!r && scritto && !con4 ? `<form class="ql-form" autocomplete="off"><label class="ql-sr" for="ql-risp">La tua risposta</label><input class="ql-input" id="ql-risp" name="risp" type="text" maxlength="80" autocapitalize="words" spellcheck="false" placeholder="${g.id === 'quintetto' ? 'Scrivi la squadra' : 'Scrivi il nome'}"><button type="submit" class="ql-btn ql-primo">RISPONDI</button></form>` : ''}
      ${con4 && haOpz(v) ? opzioni(v, r, g) : ''}
      ${!r ? `<div class="ql-aiuti">${scritto && !con4 && haOpz(v) ? btn('opz', 'DAMMI 4 OPZIONI') : ''}${btn('boh', 'NON LA SO')}</div><p class="ql-avviso" aria-live="polite"></p>` : dopo(g, v, r)}
      ${nav}`);
    aggiornaComm();
    scrollTo(0, 0);
    if (!r) {
      vista(v.id);
      crono(chiaveTempo(g, v), 30, () => chiudi(g, i, { e: '0', p: 0, m: 'tempo' }, 'zero'));
      if (scritto && !con4 && window.matchMedia && matchMedia('(pointer: fine)').matches) fuoco('.ql-input'); else fuoco('.ql-scheda');
    }
  }
  function chiudi(g, i, r, audio) {
    const v = g.voci[i]; if (risposta(v, g)) return;
    ferma(); (libera(g) ? S.lib.r : S.r)[v.id] = r; delete S.res[chiaveTempo(g, v)]; salva(); suono(audio);
    if (!libera(g)) {                                       // la partita libera non entra nei conti della serata né nella community
      if (window.TSC_MISURA) TSC_MISURA.passo('quizlive', GIOCHI.reduce((t, x) => t + fatte(x), 0), GIOCHI.reduce((t, x) => t + x.voci.length, 0));   // statistiche del sito pubblico (misura.js)
      if (tutti()) invia();
    }
    domanda(g, i);
    dici(frase(r.p > 0 ? 'ok' : r.m || 'ko', v.id) + '. La risposta è ' + (v.nome || v.opzioni[v.giusta]));
    const e = app.querySelector('.ql-esito');
    if (e) { e.tabIndex = -1; e.focus({ preventScroll: true }); e.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth', block: 'center' }); }
  }
  function scegli(k) {
    const { g, i } = V, v = g.voci[i]; if (risposta(v, g) || !(k >= 0 && k < lista(v.opzioni).length)) return;
    const si = k === v.giusta, scritto = SCRITTI.includes(g.id);
    chiudi(g, i, { e: si ? (scritto ? 'h' : '1') : '0', p: si ? (scritto ? .5 : 1) : g.id === 'pop' ? -1 : 0, sc: k, m: si ? '' : 'ko' }, si ? 'giusto' : 'sbagliato');
  }
  function riconosci(testo, voce) {
    const R_ = window.TSCQL_R, base = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (base(testo) && base(testo) === base(voce.nome || voce.soluzione)) return 'si';
    if (R_) return R_.riconosci(testo, voce);
    return lista(voce.accetta).some(a => base(a) === base(testo)) ? 'si' : 'no';
  }
  function scritta(testo) {
    testo = String(testo || '').trim();
    if (!testo) return avvisa('Scrivi qualcosa, oppure premi NON LA SO.');
    const voce = V.s === 'domanda' ? V.g.voci[V.i] : GH;
    const esito = riconosci(testo, voce);
    if (esito === 'nome') { avvisa('Ce n’è più di uno: scrivi anche il nome.'); return fuoco('.ql-input'); }
    if (V.s === 'ghfinale') return chiudiGh(esito === 'si', testo, esito === 'si' ? '' : 'ko');
    const si = esito === 'si';
    chiudi(V.g, V.i, { e: si ? '1' : '0', p: si ? 1 : 0, t: testo, m: si ? '' : 'ko' }, si ? 'giusto' : 'sbagliato');
  }
  function oltre(g) {                                       // finito un gioco: dove si va
    if (libera(g)) return fineLibera();
    const prossimo = GIOCHI.find(x => !finito(x));
    if (prossimo) return apriGioco(prossimo);
    if (HAGH && !ghFinita()) return ghigliottina();
    finale();
  }

  // ------------------------------------------------------------------ ghigliottina
  const lama = p => `<div class="ql-lama-posta">POSTA <b>${num(p)}</b></div>`;
  const parolePrese = () => `<ol class="ql-parole">${gs().prese.slice(0, COPPIE.length).map((_, k) => `<li>${esc(COPPIE[k].parole[COPPIE[k].giusta])}</li>`).join('')}</ol>`;
  function ghigliottina() {
    ferma(); attiva();
    if (!HAGH || (!gs() && !tutti())) return home();        // arriva solo in fondo alla serata
    if (!gs()) {
      V = { s: 'ghcartello' };
      schermo('ql-home ql-cartello', 'ghigliottina', `
        <div class="ql-intro"><h2 class="ql-tit">LA GHIGLIOTTINA</h2><p>Cinque coppie di parole: scegli quella giusta. Ogni errore dimezza la posta, poi vai avanti con la parola buona. Alla fine hai 60 secondi per trovare chi le lega: se ci prendi chiudi con la posta, se sbagli con zero.</p>
        <p>La posta sono i punti che hai fatto nei giochi${totale() > 0 ? '' : ': sei a zero, quindi parti da 10'}. La ghigliottina esce a sorte, a ogni serata può cambiare.</p></div>
        ${lama(postaPartenza())}<div class="ql-azioni">${btn('ghvia', 'VIA', 'ql-primo')}${btn('menu', '◂ MENU')}</div>`);
      return fuoco('[data-a="ghvia"]');
    }
    if (gs().fine) return ghEsito();
    if (gs().prese.length >= COPPIE.length) return ghScrivi();
    coppia(gs().prese.length);
  }
  function coppia(k) {
    ferma();
    const c = COPPIE[k], sc = gs().prese[k], fatta = sc != null;
    V = { s: 'coppia', k };
    schermo('ql-domanda', 'ghigliottina', `
      ${barra(`GHIGLIOTTINA · ${k + 1} DI ${COPPIE.length}`, 'POSTA ' + num(postaDopo(gs().prese.length)), false, gs().prese.length, COPPIE.length)}
      <h2 class="ql-sr">Coppia ${k + 1}: scegli la parola giusta</h2>
      ${lama(postaDopo(fatta ? k + 1 : k))}
      <div class="ql-coppia">${c.parole.map((p, n) => {
        const giusta = fatta && n === c.giusta, errata = fatta && n === sc && !giusta;
        return `<button type="button" class="ql-parola${giusta ? ' ql-giusta' : errata ? ' ql-errata' : ''}" data-a="parola" data-k="${n}"${fatta ? ' disabled' : ''}>${esc(p)}${giusta ? '<span class="ql-sr"> (giusta)</span>' : errata ? '<span class="ql-sr"> (la tua, sbagliata)</span>' : ''}</button>`;
      }).join('')}</div>
      ${fatta ? `<div class="ql-esito ${sc === c.giusta ? 'ql-ok' : 'ql-ko'}"><b>${sc === c.giusta ? 'LA POSTA RESTA INTERA' : 'ZAC. POSTA DIMEZZATA'}</b> <span>${num(postaDopo(k + 1))}</span></div>
        ${c.perche ? `<p class="ql-curiosita">${esc(c.perche)}</p>` : ''}
        ${c.sceltaLive === 0 || c.sceltaLive === 1 ? `<div class="ql-live"><h4>IN LIVE</h4><p class="ql-chat">${esc(Nome(GH.finalista) || 'Il finalista')} ha scelto ${esc(c.parole[c.sceltaLive])}: ${c.sceltaLive === c.giusta ? 'giusta' : 'sbagliata'}.</p></div>` : ''}` : ''}
      ${parolePrese()}
      <div class="ql-nav">${k ? btn('ghprec', '◂ PRECEDENTE') : ''}${fatta ? btn('ghsucc', k < COPPIE.length - 1 ? 'AVANTI ▸' : 'IL NOME FINALE ▸', 'ql-primo') : ''}</div>`);
    scrollTo(0, 0);
    if (!fatta) { suono('coppia'); fuoco('.ql-parola'); } else fuoco('[data-a="ghsucc"]');
  }
  function ghScrivi() {
    ferma();
    V = { s: 'ghfinale' };
    schermo('ql-domanda', 'ghigliottina', `
      ${barra('GHIGLIOTTINA · IL NOME', 'POSTA ' + num(postaDopo(COPPIE.length)), true, 1, 1)}
      <h2 class="ql-tit">CHI LE LEGA?</h2>${lama(postaDopo(COPPIE.length))}<div class="ql-scheda">${parolePrese()}</div>
      <form class="ql-form" autocomplete="off"><label class="ql-sr" for="ql-risp">Chi lega le cinque parole</label><input class="ql-input" id="ql-risp" name="risp" type="text" maxlength="80" spellcheck="false" placeholder="Scrivi il nome"><button type="submit" class="ql-btn ql-primo">RISPONDI</button></form>
      <div class="ql-aiuti">${btn('ghboh', 'NON LA SO')}</div><p class="ql-avviso" aria-live="polite"></p>`);
    scrollTo(0, 0);
    crono('gh', 60, () => chiudiGh(false, '', 'tempo'));
    fuoco('.ql-input');
  }
  function chiudiGh(ok, testo, modo) {
    if (!gs() || gs().fine) return;
    ferma(); gs().fine = { ok, t: testo, m: modo }; delete S.res.gh; salva(); suono(ok ? 'giusto' : modo === 'tempo' ? 'zero' : 'lama');
    ghEsito();
    dici((ok ? 'Giusto. ' : 'Sbagliato. ') + 'La risposta è ' + (GH.soluzione || ''));
    fuoco('.ql-esito');
  }
  function ghLive() {
    const rg = GH.id === 'serata' ? R && R.ghigliottina : null, e = GH.esito || (rg && rg.esito), chi = GH.finalista || (rg && rg.finalista);
    if (!chi) return '';
    const posta = GH.posta != null ? GH.posta : rg && rg.posta;
    const come = e === 'giusto' ? `ci ha preso${posta != null ? ' e si porta a casa ' + punti(posta).toLowerCase() : ''}` : e === 'sbagliato' ? 'ha sbagliato e chiude a zero' : 'è arrivato in fondo';
    return `<div class="ql-live"><h4>IN LIVE</h4><p class="ql-chat">${esc(Nome(chi))} ${esc(come)}.${GH.rispostaLive ? ' Ha risposto: ' + esc(GH.rispostaLive) + '.' : ''}</p></div>`;
  }
  function ghEsito() {
    ferma();
    V = { s: 'ghesito' };
    const f = gs().fine, p = f.ok ? postaDopo(COPPIE.length) : 0;
    schermo('ql-domanda', 'ghigliottina', `
      ${barra('GHIGLIOTTINA', 'CHIUDI CON ' + num(p), false, 1, 1)}
      <div class="ql-esito ${f.ok ? 'ql-ok' : f.m === 'ko' ? 'ql-ko' : 'ql-zero'}"><b>${esc(f.ok ? frase('ok', 'gh') : frase(f.m || 'ko', 'gh'))}</b> <span>${punti(p)}</span></div>
      <div class="ql-soluzione"><small>RISPOSTA</small><h3>${esc(GH.soluzione)}</h3>${f.t ? `<p>Hai scritto: ${esc(f.t)}</p>` : ''}</div>
      ${GH.curiosita ? `<p class="ql-curiosita">${esc(GH.curiosita)}</p>` : ''}
      <div class="ql-scheda">${parolePrese()}</div>${ghLive()}
      <div class="ql-nav">${btn('ghrivedi', '◂ LE COPPIE')}${btn(tutti() ? 'fine' : 'menu', tutti() ? 'LE TUE PAGELLE ▸' : 'MENU ▸', 'ql-primo')}</div>`);
    scrollTo(0, 0);
  }

  // ------------------------------------------------------------------ risultati del Club
  let spoiler = false;
  const cella = (nome, p, vince, tu) => `<span class="ql-cella${vince ? ' ql-vince' : ''}${tu ? ' ql-tu' : ''}"><small>${esc(nome)}</small><b>${p == null ? '–' : num(p)}</b></span>`;
  function risposteClub() {
    const chi = v => { const L = v.live; if (!L) return 'In live: non segnato'; const p = lista(L.presi), n = lista(L.sbagliati); return (p.length ? 'Presa: ' + p.map(nomeDi).join(', ') : 'NESSUNO') + (n.length ? ' · Sbagliata: ' + n.map(nomeDi).join(', ') : ''); };
    const voce = (sol, sotto) => `<div class="ql-voce"><b>${esc(sol)}</b> <small>${esc(sotto)}</small></div>`;
    return `<div class="ql-risposte">${GIOCHI.map(g => `<details><summary>${esc(titoloGioco(g))}</summary>${g.voci.map(v => voce((v.nome || v.opzioni[v.giusta]) + (g.id === 'quintetto' && v.stagione ? ' ' + v.stagione : ''), chi(v))).join('')}</details>`).join('')}${GH0 && GH0.soluzione ? `<details><summary>LA GHIGLIOTTINA</summary>${voce(GH0.soluzione, GH0.coppie.map(c => c.parole[c.giusta]).join(' · '))}</details>` : ''}</div>`;
  }
  function risultati() {
    ferma();
    V = { s: 'risultati' };
    const cl = classificaClub(), gh = R && R.ghigliottina, vinc = lista(R && R.vincitori);
    const testa = !R ? '' : R.chiusa === false ? 'SERATA IN CORSO: CLASSIFICA PROVVISORIA' : vinc.length === 1 ? nomeDi(vinc[0]).toUpperCase() + ' SI PRENDE LA SERATA' : vinc.length > 1 ? 'PARI IN VETTA: SERVIREBBE L’OVERTIME' : 'LE PAGELLE';
    const riga = x => {
      const v = lista(x.vince), p = x.punti || {};
      return `<div class="ql-riga"><h4>${esc(x.nome || x.breve || x.id)}</h4><div class="ql-celle">${Object.keys(p).map(id => cella(nomeDi(id), p[id], v.includes(id))).join('')}</div><em>${v.length ? (v.length > 1 ? 'PARI: ' : 'VINCE ') + esc(nomi(v).toUpperCase()) : 'NESSUNO LO VINCE'}${x.premio ? ' · premio: ' + esc(nomeDi(x.premio).toUpperCase()) : ''}</em></div>`;
    };
    schermo('ql-risultati', '', `
      ${btn('menu', '◂ MENU', 'ql-mini')}
      <h2 class="ql-tit">RISULTATI DEL CLUB</h2>
      ${!R ? '<p>I risultati arrivano a fine live.</p>' : `<p><b>${esc(testa)}</b></p>${righeClassifica(cl)}
      <div class="ql-tabella-giochi">${lista(R.giochi).filter(Boolean).map(riga).join('')}</div>
      ${gh ? `<div class="ql-ghig"><h4>LA GHIGLIOTTINA</h4><p>${esc(Nome(gh.finalista))}: parte con ${num(gh.postaIniziale)}, arriva con ${num(gh.posta)} ${gh.esito === 'giusto' ? 'e trova il nome. Chiude con ' + punti(gh.posta).toLowerCase() + '.' : gh.esito === 'sbagliato' ? 'e sbaglia il nome. Chiude a zero.' : 'al nome finale.'}</p></div>` : ''}
      ${lista(R.note).map(n => `<p>${esc(n)}</p>`).join('')}`}
      ${D && GIOCHI.length ? `<div class="ql-azioni">${btn('spoiler', spoiler ? 'NASCONDI LE RISPOSTE' : 'MOSTRA LE RISPOSTE (spoiler)', '', `aria-expanded="${spoiler}"`)}</div>${spoiler ? risposteClub() : ''}` : ''}`);
    scrollTo(0, 0);
  }

  // ------------------------------------------------------------------ pagelle: dove saresti arrivato
  function confronto() {
    const club = STESSA ? lista(R.classifica).filter(Boolean) : [];
    const posto = (mio, altri) => 1 + altri.filter(x => x > mio).length;
    const giocati = GIOCHI.filter(finito).map(g => {
      const c = STESSA ? lista(R.giochi).find(x => x && x.id === g.id) : null, p = (c && c.punti) || {}, mio = puntiDi(g);
      const altri = Object.keys(p).map(id => ({ id, punti: +p[id] || 0 }));
      return { g, mio, club: altri, pos: altri.length ? posto(mio, altri.map(a => a.punti)) : null };
    });
    const comuni = giocati.filter(x => x.club.length);
    // v = punti, più mille a chi ha trovato il nome della ghigliottina: come in live, sta davanti a tutti
    const conTe = (mio, altri, mioV = mio) => { altri = altri.map(a => ({ v: a.punti, ...a })); return altri.map(a => ({ nome: nomeDi(a.id), punti: a.punti, pos: 1 + altri.filter(x => x.v > a.v).length + (mioV > a.v ? 1 : 0) }))
      .concat({ nome: 'TU', punti: mio, pos: posto(mioV, altri.map(a => a.v)), tu: true }).sort((a, b) => a.pos - b.pos); };
    // tutta la serata: tutti i giochi e la ghigliottina (se c'è), contro la classifica finale
    const intera = tutti() && (!HAGH || ghFinita()) && club.length > 0;
    const mioTot = intera && HAGH ? (gs().fine.ok ? postaDopo(COPPIE.length) : 0) : comuni.reduce((t, x) => t + x.mio, 0);
    let tab = null;
    if (intera) tab = conTe(mioTot, club.map(c => ({ id: c.id, punti: +c.totale || 0, v: (+c.totale || 0) + (GH0 && GH0.esito === 'giusto' && GH0.finalista === c.id ? 1000 : 0) })), mioTot + (HAGH && gs().fine.ok ? 1000 : 0));
    else if (comuni.length) {
      const somme = {}; comuni.forEach(x => x.club.forEach(a => somme[a.id] = (somme[a.id] || 0) + a.punti));
      tab = conTe(mioTot, Object.keys(somme).map(id => ({ id, punti: somme[id] })));
    }
    const tu = tab && tab.find(x => x.tu);
    return { giocati, intera, mioTot: tab ? mioTot : totale(), tab, pos: tu ? tu.pos : null, su: tab ? tab.length : 0 };
  }
  function finale() {
    ferma(); attiva();
    if (!GIOCHI.some(finito) && !ghFinita()) return home();
    V = { s: 'fine' };
    invia();
    const C = confronto(), voci = [].concat(...GIOCHI.map(g => g.voci)).filter(v => risposta(v));
    const prese = voci.filter(v => risposta(v).e !== '0').length, mancanti = GIOCHI.filter(g => !finito(g));
    const extra = R && lista(R.giochi).some(x => x && !GIOCHI.some(g => g.id === x.id));
    const nota = !STESSA ? 'Il confronto con il Club arriva a fine live.' : C.intera ? (HAGH ? 'Classifica finale della serata: chi trova il nome della ghigliottina sta davanti.' : 'Classifica finale della serata.') + (extra ? ' Il Club ha anche i punti dei giochi fatti solo in live.' : '')
      : 'Confronto solo sui giochi fatti sia da te sia dal Club' + (mancanti.length ? (mancanti.length > 1 ? ': ti mancano ' : ': ti manca ') + mancanti.map(breve).join(', ') + '.' : HAGH && !ghFinita() ? ': ti manca la ghigliottina.' : '.');
    schermo('ql-fine', '', `
      ${btn('menu', '◂ MENU', 'ql-mini')}
      <h2 class="ql-tit">LE TUE PAGELLE</h2>
      <div class="ql-fstat"><div><b>${num(C.mioTot)}</b><span>${C.intera || !C.tab ? 'I TUOI PUNTI' : 'PUNTI A CONFRONTO'}</span></div><div><b>${prese}/${voci.length}</b><span>RISPOSTE PRESE</span></div>${C.pos ? `<div><b>${C.pos}ª</b><span>POSIZIONE SU ${C.su}</span></div>` : ''}</div>
      <p>${esc(nota)}${C.intera && lista(R.vincitori).length ? esc(lista(R.vincitori).length > 1 ? ' In live pari in vetta: ' + nomi(R.vincitori) + '.' : ' In live la serata se l’è presa ' + nomi(R.vincitori) + '.') : ''}</p>
      ${C.tab ? righeClassifica(C.tab) : ''}
      <div class="ql-tabella-giochi">${C.giocati.map(x => `<div class="ql-riga"><h4>${esc(titoloGioco(x.g))}</h4><div class="ql-celle">${cella('TU', x.mio, x.pos === 1, true)}${x.club.map(a => cella(nomeDi(a.id), a.punti, false)).join('')}</div><em>${x.pos ? x.pos + 'ª POSIZIONE SU ' + (x.club.length + 1) : punti(x.mio)}</em></div>`).join('')}</div>
      ${ghFinita() ? `<div class="ql-ghig"><h4>LA GHIGLIOTTINA</h4><p>${gs().fine.ok ? 'Trovata. Chiudi con ' + punti(postaDopo(COPPIE.length)) + '.' : 'Lama giù: chiudi con 0 punti.'}</p></div>` : HAGH && tutti() ? `<div class="ql-azioni">${btn('gioco', 'GIOCA LA GHIGLIOTTINA', 'ql-primo', 'data-g="ghigliottina"')}</div>` : ''}
      <div class="ql-azioni">${btn('immagine', '⇩ IMMAGINE DA CONDIVIDERE', 'ql-primo')}${btn('risultati', 'RISULTATI DEL CLUB')}${btn('rigioca', '↺ RIGIOCA')}${btn('sfida', 'SFIDA TRA AMICI')}<a class="ql-btn" href="giochi.html">ALTRI GIOCHI</a></div>
      <p class="ql-avviso ql-invio" role="status"></p>
      <div class="ql-risposte">${GIOCHI.filter(g => fatte(g)).map(g => `<details><summary>${esc(titoloGioco(g))}: DOMANDA PER DOMANDA</summary>${g.voci.filter(v => risposta(v)).map(v => `<div class="ql-voce"><b>${esc(v.nome || v.opzioni[v.giusta])}</b> <small>${risposta(v).e === '0' ? 'Tu: no' : risposta(v).e === 'h' ? 'Tu: presa con le opzioni' : 'Tu: presa'}${v.live ? ' · In live: ' + esc(lista(v.live.presi).map(nomeDi).join(', ') || 'nessuno') : ''}</small> <small data-comm="${esc(v.id)}"></small></div>`).join('')}</details>`).join('')}</div>`);
    notaInvio(); aggiornaComm(); scrollTo(0, 0); suono('finale');
  }
  async function immagine(b) {
    if (!G.immagine || !G.condividi) return;
    const C = confronto(), testo = b.textContent;
    b.disabled = true; b.textContent = 'PREPARO L’IMMAGINE…';
    try {
      const righe = C.giocati.map(x => ({ a: titoloGioco(x.g), b: punti(x.mio), c: x.pos ? x.pos + 'ª' : '', colore: '#E8781E' }));
      if (ghFinita()) righe.push({ a: 'LA GHIGLIOTTINA', b: gs().fine.ok ? punti(postaDopo(COPPIE.length)) : '0 PUNTI', c: '', colore: '#141414' });
      if (C.tab) C.tab.forEach(x => righe.push({ a: x.pos + 'ª POSIZIONE', b: x.nome.toUpperCase(), c: num(x.punti), colore: x.tu ? '#B5F23D' : '#2C4A78', fondo: x.tu ? '#FFD23F' : undefined }));
      const sotto = punti(C.mioTot) + (C.pos ? ` · ${C.pos}ª POSIZIONE SU ${C.su}` : '');
      const blob = await G.immagine({ titolo: 'CHI È IL\nVERO KING?', sotto, righe });
      if (blob) await G.condividi(blob, 'tsc-quizlive.png', `«Chi è il vero King?» di The Swish Club: ho fatto ${punti(C.mioTot).toLowerCase()}. Prova a fare meglio.`);
    } catch (e) {}
    b.disabled = false; b.textContent = testo;
  }

  // ------------------------------------------------------------------ comandi
  function preferenza(quale, val) {
    if (quale === 'tempo') { ferma(); S.tempo = val; } else S.suoni = val;
    salva();
  }
  function ridisegna() {                                    // dopo un cambio di preferenza, senza perdere quello che si è scritto
    const i = app.querySelector('.ql-input'), t = i ? i.value : '';
    if (V.s === 'domanda') domanda(V.g, V.i); else if (V.s === 'coppia') coppia(V.k); else if (V.s === 'ghfinale') ghScrivi(); else if (V.s === 'ghesito') ghEsito(); else if (V.s === 'cartello') cartello(V.g); else if (V.s === 'libero') libero(V.g); else if (V.s === 'libfine') fineLibera(); else home();
    const n = app.querySelector('.ql-input'); if (n) n.value = t;
  }
  const AZIONI = {
    menu: () => { spoiler = false; menu(); },
    serata: () => { S.serata = true; salva(); const g = GIOCHI.find(x => !finito(x)); g ? apriGioco(g) : HAGH && !ghFinita() ? ghigliottina() : finale(); },
    gioco: b => { if (b.dataset.g === 'ghigliottina') return ghigliottina(); const g = INTERI.find(x => x.id === b.dataset.g); if (g) libero(g); },
    lpn: b => { S.lp.n = +b.dataset.v; salva(); libero(V.g); fuoco(`[data-a="lpn"][data-v="${b.dataset.v}"]`); },
    lpliv: b => { S.lp.liv = livello(b.dataset.v); salva(); libero(V.g); fuoco(`[data-a="lpliv"][data-v="${b.dataset.v}"]`); },
    libvia: () => partiLibera(V.g),
    libriprendi: () => { const g = giocoLibero(); if (!g) return; const i = g.voci.findIndex(v => !risposta(v, g)); domanda(g, i < 0 ? 0 : i); },
    libancora: () => { const g = S.lib && INTERI.find(x => x.id === S.lib.g); g ? partiLibera(g) : home(); },
    libcambia: () => { const g = S.lib && INTERI.find(x => x.id === S.lib.g); g ? libero(g) : home(); },
    sfida: () => { if (window.TSCSFIDA) window.TSCSFIDA.apri(); },
    via: () => { suono('domanda'); domanda(V.g, 0); },
    prec: () => domanda(V.g, V.i - 1),
    succ: () => { if (V.i < V.g.voci.length - 1) { if (!risposta(V.g.voci[V.i + 1], V.g)) suono('domanda'); domanda(V.g, V.i + 1); } else oltre(V.g); },
    opz: () => { const v = V.g.voci[V.i]; opzChieste(V.g)[v.id] = 1; salva(); suono('opzioni'); domanda(V.g, V.i); fuoco('.ql-opzione'); },
    boh: () => chiudi(V.g, V.i, { e: '0', p: 0, m: 'boh' }, 'svela'),
    scegli: b => scegli(+b.dataset.k),
    ghvia: () => {                                          // esce a sorte, prima quelle mai viste; mai una che ha per soluzione un giocatore delle domande
      const nomi = [].concat(...GIOCHI.map(g => g.voci)).map(v => String(v.nome || '').toLowerCase()).filter(Boolean);
      const ok = GHS.filter(g => !nomi.some(u => String(g.soluzione || '').toLowerCase().includes(u)));
      const id = pesca((ok.length ? ok : GHS).map(g => 'gh:' + g.id), 1)[0].slice(3);
      S.gh = { id, iniziale: postaPartenza(), prese: [], fine: null }; vista('gh:' + id); salva(); ghigliottina();
    },
    parola: b => {
      const k = V.k, n = +b.dataset.k; if (gs().prese.length !== k) return;
      gs().prese.push(n); salva(); suono(n === COPPIE[k].giusta ? 'giusto' : 'lama'); coppia(k);
      dici(n === COPPIE[k].giusta ? 'Giusta. La posta resta intera.' : 'Sbagliata. Posta dimezzata: ' + num(postaDopo(k + 1)));
    },
    ghprec: () => coppia(V.k - 1),
    ghsucc: () => V.k + 1 < COPPIE.length ? coppia(V.k + 1) : ghigliottina(),
    ghrivedi: () => coppia(0),
    ghboh: () => chiudiGh(false, '', 'boh'),
    risultati: () => { spoiler = false; risultati(); },
    spoiler: () => { spoiler = !spoiler; if (spoiler) suono('svela'); const y = scrollY; risultati(); scrollTo(0, y); fuoco('[data-a="spoiler"]'); },
    fine: () => finale(),
    rigiocavia: () => { AZIONI.rigioca(); AZIONI.serata(); },
    rigioca: () => { S = Object.assign(vuota(), { tempo: S.tempo, suoni: S.suoni, st: S.st, lib: S.lib, lp: S.lp }); attiva(); mischia(); salva(); menu(); scrollTo(0, 0); },   // l’invio resta quello della prima volta
    immagine: b => immagine(b),
    tempo: () => { preferenza('tempo', !S.tempo); ridisegna(); },
    suoni: () => { preferenza('suoni', !S.suoni); ridisegna(); }
  };
  app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && AZIONI[b.dataset.a]) AZIONI[b.dataset.a](b); });
  app.addEventListener('submit', e => { e.preventDefault(); const i = e.target.querySelector('.ql-input'); if (i) scritta(i.value); });
  app.addEventListener('change', e => {
    if (e.target.id === 'ql-tempo') preferenza('tempo', e.target.checked);
    if (e.target.id === 'ql-suoni') preferenza('suoni', e.target.checked);
  });
  // tastiera: A-D o 1-4 per le opzioni
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || V.s !== 'domanda' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = 'abcd'.indexOf(e.key.toLowerCase()), n = k >= 0 && e.key.length === 1 ? k : '1234'.indexOf(e.key);
    if (n >= 0 && e.key.length === 1 && app.querySelector('.ql-opzione:not([disabled])')) { const b = app.querySelectorAll('.ql-opzione')[n]; if (b) { e.preventDefault(); scegli(+b.dataset.k); } }
  });
  // un file mancante non lascia il buco con l'icona rotta
  app.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.hidden = true; }, true);

  // pezzi in comune con la sfida (gioco-quiz-sfida.js)
  window.TSCQL = {
    D, GIOCHI, RISERVE, GHS, LIVELLI, DICE, nelLivello, livello, nomeLivello, REGOLE, CHIEDI, SCRITTI, app, G,
    esc, lista, num, punti, segno, titoloGioco, breve, frase, haOpz, scheda, foto, schermo, suono, calmo, righeClassifica, cella, menu,
    suoni: v => { if (v !== undefined) preferenza('suoni', v); return S.suoni; },
    entra: () => { ferma(); V = { s: 'sfida' }; }
  };
  menu();
})();
