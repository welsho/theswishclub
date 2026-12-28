/* CHI È IL VERO KING?: la sfida tra amici sullo stesso schermo. Nomi, bottoni per prenotarsi, risposta a voce, un punteggio solo.
   Regole della live: chi si prenota ferma il tempo e risponde a voce; +1 se è giusta, se sbaglia la domanda finisce lì;
   in «Fuori dal campo» chi sbaglia perde un punto. Alla fine il primo in classifica gioca la ghigliottina: se indovina chiude
   con la posta, se sbaglia va a zero e vince il secondo. Usa i pezzi esposti da gioco-quiz-live.js (window.TSCQL). */
(() => {
  'use strict';
  const Q = window.TSCQL; if (!Q || !Q.GIOCHI.length) return;
  const { app, esc, lista, num, punti, segno, G } = Q;
  const COLORI = ['#B5F23D', '#E8781E', '#FFD23F', '#7FC4FF', '#FF9EC4', '#D4C0A6'], TASTI = ['A', 'L', 'G', 'Q', 'P', 'B'];
  const MIN = 2, MAX = 6, SECONDI = 30, RISPOSTA = 10, MINUTO = 60;
  const FONTI = [['tutte', 'TUTTE'], ['riserve', 'SOLO RISERVE'], ['live', 'SOLO LIVE']];

  // ------------------------------------------------------------------ domande
  const giocoDi = {}, voceDi = {};
  Q.GIOCHI.concat(Q.RISERVE).forEach(g => g.voci.forEach(v => { giocoDi[v.id] = g; voceDi[v.id] = v; }));
  const IDG = [...new Set(Q.GIOCHI.concat(Q.RISERVE).map(g => g.id))];
  const base = id => Q.GIOCHI.find(g => g.id === id) || Q.RISERVE.find(g => g.id === id);
  const serbatoio = (id, fonte) => [].concat(...Q.GIOCHI.concat(Q.RISERVE).filter(g => g.id === id && (fonte === 'tutte' || (fonte === 'riserve') === !!g.extra)).map(g => g.voci.map(v => v.id)));
  const leggi = k => { try { return G.leggi ? G.leggi(k) : null; } catch (e) { return null; } };
  const scrivi = (k, v) => { try { G.scrivi && G.scrivi(k, v); } catch (e) {} };
  const mescola = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  // prima quelle mai viste nelle sfide di questo dispositivo, poi quelle viste da più tempo
  const viste = () => lista(leggi('quizsfida-viste'));
  const vista = id => scrivi('quizsfida-viste', viste().filter(x => x !== id).concat(id).slice(-300));
  const pesca = (l, n) => { const v = viste(); return mescola(l).sort((a, b) => v.indexOf(a) - v.indexOf(b)).slice(0, n); };

  // ------------------------------------------------------------------ stato
  const vuota = p => ({ v: 1, fase: 'nomi', nomi: ['', ''], cfg: { giochi: IDG.concat(Q.GHS.length ? 'gh' : []), n: 3, fonte: 'tutte', tempo: true }, piano: [], g: 0, i: 0, e: {}, q: null, pari: null, gh: null, lama: null, ...p });
  let M = vuota();
  const x = leggi('quizsfida');
  if (x && x.v === 1 && Array.isArray(x.nomi) && x.cfg && Array.isArray(x.cfg.giochi)) {
    M = Object.assign(vuota(), x);
    // domande cambiate dall'ultima volta: restano solo i nomi
    const ids = [].concat(...lista(M.piano).map(p => p.q), Object.keys(M.e || {}), M.q ? [M.q.id] : [], M.pari ? [M.pari.id] : []);
    if (ids.some(id => !voceDi[id]) || (M.gh && !Q.GHS.some(g => g.id === M.gh)) || (M.fase !== 'nomi' && !M.piano.length && !M.gh)) M = vuota({ nomi: M.nomi, cfg: M.cfg });
    M.cfg.giochi = M.cfg.giochi.filter(id => IDG.includes(id) || (id === 'gh' && Q.GHS.length));
  }
  const salva = () => scrivi('quizsfida', M);
  const nome = k => M.nomi[k];
  const PARI = 'pari';
  const totali = () => M.nomi.map((_, k) => Object.values(M.e).reduce((t, r) => t + (r.chi === k ? r.p : 0), 0));
  const puntiGioco = p => M.nomi.map((_, k) => p.q.reduce((t, id) => t + (M.e[id] && M.e[id].chi === k ? M.e[id].p : 0), 0));
  const inTesta = t => { const m = Math.max(...t); return t.map((_, k) => k).filter(k => t[k] === m); };
  const GHA = () => Q.GHS.find(g => g.id === M.gh);
  const posta = n => { const L = M.lama, c = GHA().coppie; let p = L.iniziale; for (let i = 0; i < n && i < L.prese.length; i++) if (L.prese[i] !== c[i].giusta) p = Math.ceil(p / 2); return p; };
  // classifica finale: chi trova il nome vince; chi sbaglia va a zero e sta dietro al migliore degli altri
  function classifica() {
    const t = totali(), L = M.lama, esito = L && L.ok != null ? L.ok : null;
    if (esito != null) t[L.chi] = esito ? posta(5) : 0;
    const altri = L ? t.filter((_, k) => k !== L.chi) : [], tetto = Math.max(...altri);
    const val = t.map((p, k) => esito == null || k !== L.chi ? p : esito ? 1e6 : Math.min(p, tetto - .01));
    return t.map((p, k) => ({ k, nome: nome(k), punti: p, pos: 1 + val.filter(z => z > val[k]).length })).sort((a, b) => a.pos - b.pos || a.k - b.k);
  }

  // ------------------------------------------------------------------ cronometro
  let T = null, bloccoFino = 0, ultimoFuoco = '';
  function ferma() { if (T) { clearInterval(T.id); T = null; } }
  function crono(sec, tic, zero) {
    ferma();
    const mostra = s => { const e = app.querySelector('.ql-timer'); if (e) { e.firstElementChild.textContent = Math.ceil(s); e.classList.toggle('ql-poco', s <= 10); } };
    mostra(sec);
    const fine = Date.now() + sec * 1000; let ultimo = Math.ceil(sec);
    T = { resta: () => Math.max(0, (fine - Date.now()) / 1000) };
    T.id = setInterval(() => {
      const s = T.resta(), n = Math.ceil(s); mostra(s);
      if (n !== ultimo) { ultimo = n; if (tic) tic(s); if (n > 0 && n <= 5) Q.suono('tic'); }
      if (s <= 0) { ferma(); zero(); }
    }, 100);
  }
  addEventListener('pagehide', () => { if (T && M.q && M.q.st === 'aperta') { M.q.resta = T.resta(); salva(); } });

  // ------------------------------------------------------------------ pezzi di pagina
  const mb = (a, testo, cls = '', extra = '') => `<button type="button" class="ql-btn ${cls}" data-m="${a}" ${extra}>${testo}</button>`;
  const barra = (testo, tempo) => `<div class="ql-barra">${mb('esci', '◂ MENU', 'ql-mini')}<span class="ql-conta">${esc(testo)}</span>${tempo ? '<span class="ql-timer" role="timer"><span></span></span>' : ''}</div>`;
  const tabellino = (attivo) => { const t = totali(); return `<ol class="qs-tab" aria-label="Punteggio">${M.nomi.map((n, k) => `<li style="--c:${COLORI[k]}"${attivo === k ? ' class="qs-on"' : ''}><span>${esc(n)}</span><b>${num(t[k])}</b></li>`).join('')}</ol>`; };
  const pulsanti = ammessi => { const t = totali(); return `<div class="qs-pulsanti" data-n="${M.nomi.length}">${M.nomi.map((n, k) => `<button type="button" class="qs-puls" data-buzz="${k}" style="--c:${COLORI[k]}"${ammessi && !ammessi.includes(k) ? ' disabled' : ''}><span class="qs-nome${n.length > 7 ? ' qs-lungo' : ''}">${esc(n)}</span><span class="qs-pt">${num(t[k])}</span><kbd>${TASTI[k]}</kbd></button>`).join('')}</div>`; };
  const dock = (html, cls = '') => `<div class="qs-dock ${cls}">${html}</div>`;
  let sr = null;
  function schermo(cls, gioco, html, tieni) {
    ferma(); Q.entra();
    const y = scrollY;
    Q.schermo('ql-sfida ' + cls, gioco, html);
    sr = app.lastElementChild;
    scrollTo(0, tieni ? y : 0);
    bloccoFino = Date.now() + 350;                          // il tocco che ha cambiato schermata non prenota nessuno
  }
  const dici = t => { if (sr) setTimeout(() => { if (sr) sr.textContent = t; }, 60); };
  const fuoco = sel => { const e = app.querySelector(sel); if (e) { if (!e.matches('button,input')) e.tabIndex = -1; e.focus({ preventScroll: true }); } };
  const vaiA = sel => { const e = app.querySelector(sel); if (e) e.scrollIntoView({ behavior: Q.calmo() ? 'auto' : 'smooth', block: 'start' }); };
  const avviso = t => { const e = app.querySelector('.ql-avviso'); if (e) e.textContent = t; };

  // ------------------------------------------------------------------ prima di partire
  const nDomande = () => M.cfg.giochi.filter(id => id !== 'gh').reduce((t, id) => t + Math.min(M.cfg.n, serbatoio(id, M.cfg.fonte).length), 0);
  const conto = () => { const n = nDomande(), gh = M.cfg.giochi.includes('gh'); return (n ? n + (n === 1 ? ' domanda' : ' domande') : '') + (gh ? (n ? ' e la ghigliottina finale' : 'Solo la ghigliottina: si estrae chi la gioca') : '') + (n || gh ? '.' : 'Scegli almeno un gioco.'); };
  function nomi() {
    const seg = (a, voci, ora) => `<div class="qs-seg">${voci.map(([v, t]) => `<button type="button" class="qs-scelta" data-m="${a}" data-v="${v}" aria-pressed="${String(ora) === String(v)}">${t}</button>`).join('')}</div>`;
    const giochi = IDG.concat(Q.GHS.length ? 'gh' : []);
    schermo('qs-nomi', '', `
      <div class="ql-intro"><h2 class="ql-tit">SFIDA TRA AMICI</h2><p>Un solo schermo, un bottone a testa. Chi preme per primo risponde a voce, poi si scopre la soluzione e decidete voi se era giusta.</p></div>
      <form class="qs-pannello qs-chi" autocomplete="off"><h3>CHI GIOCA</h3>
        ${M.nomi.map((n, k) => `<div class="qs-rigan" style="--c:${COLORI[k]}"><label class="ql-sr" for="qs-n${k}">Nome del giocatore ${k + 1}</label><input class="ql-input" id="qs-n${k}" data-k="${k}" type="text" maxlength="12" autocapitalize="words" spellcheck="false" placeholder="GIOCATORE ${k + 1}" value="${esc(n)}">${M.nomi.length > MIN ? `<button type="button" class="qs-togli" data-m="togli" data-v="${k}" aria-label="Togli il giocatore ${k + 1}">✕</button>` : ''}</div>`).join('')}
        ${M.nomi.length < MAX ? mb('aggiungi', '+ AGGIUNGI', 'ql-mini') : ''}</form>
      <div class="qs-pannello"><h3>GIOCHI</h3><div class="qs-seg">${giochi.map(id => `<button type="button" class="qs-scelta" data-m="gioco" data-v="${id}" aria-pressed="${M.cfg.giochi.includes(id)}">${esc(id === 'gh' ? 'GHIGLIOTTINA' : Q.breve(base(id)))}</button>`).join('')}</div>
        <h3>DOMANDE PER GIOCO</h3>${seg('n', [[3, '3'], [5, '5'], [10, '10']], M.cfg.n)}
        ${Q.RISERVE.length ? `<h3>QUALI DOMANDE</h3>${seg('fonte', FONTI, M.cfg.fonte)}<p>Avete già visto la live? Scegliete «SOLO RISERVE»: non sono mai uscite.</p>` : ''}
        <h3>TEMPO</h3>${seg('tempo', [['1', SECONDI + ' SECONDI'], ['', 'SENZA TEMPO']], M.cfg.tempo ? '1' : '')}
        <h3>SUONI</h3>${seg('suoni', [['1', 'SÌ'], ['', 'NO']], Q.suoni() ? '1' : '')}
        <p class="qs-conto">${conto()}</p></div>
      <p class="ql-avviso" role="alert"></p>
      <div class="ql-azioni">${mb('parti', 'SI PARTE', 'ql-primo')}${mb('esci', '◂ MENU')}</div>`, true);
  }
  function leggiNomi() { app.querySelectorAll('.qs-chi input').forEach(i => { M.nomi[+i.dataset.k] = i.value.trim().slice(0, 12); }); }
  function parti() {
    leggiNomi();
    const n = M.nomi.map((x, k) => x || 'GIOCATORE ' + (k + 1));
    if (new Set(n.map(x => x.toLowerCase())).size < n.length) return avviso('Ci sono due nomi uguali: cambiatene uno.');
    if (!M.cfg.giochi.length || (!nDomande() && !M.cfg.giochi.includes('gh'))) return avviso('Scegliete almeno un gioco.');
    const piano = IDG.filter(id => M.cfg.giochi.includes(id)).map(id => ({ g: id, q: pesca(serbatoio(id, M.cfg.fonte), M.cfg.n) })).filter(p => p.q.length);
    let gh = null;
    if (M.cfg.giochi.includes('gh')) {
      // la carriera di Metta World Peace regalerebbe la ghigliottina su Ron Artest
      const usciti = [].concat(...piano.map(p => p.q)).map(id => (voceDi[id].nome || '').toLowerCase());
      const ok = Q.GHS.filter(g => !usciti.some(u => u && g.soluzione.toLowerCase().includes(u)));
      const adatte = (ok.length ? ok : Q.GHS), fonte = adatte.filter(g => M.cfg.fonte === 'tutte' || (M.cfg.fonte === 'live') === !!(g.finalista || g.id === 'serata'));
      gh = pesca((fonte.length ? fonte : adatte).map(g => 'gh:' + g.id), 1)[0].slice(3);
    }
    M = vuota({ nomi: n, cfg: M.cfg, piano, gh, fase: piano.length ? 'cartello' : 'lama' });
    salva(); disegna();
  }

  // ------------------------------------------------------------------ domande
  function cartello() {
    const p = M.piano[M.g], g = base(p.g);
    const regola = { pop: 'Quattro risposte a video. Giusta vale un punto, sbagliata ne toglie uno.', editor: 'Quattro pronunce, una giusta: le MAIUSCOLE segnano l’accento. Prenotati e dilla come si deve.', carriera: 'Squadre e anni sono in scheda: prenotati e di’ il giocatore.', quintetto: 'Guardate i Paesi e l’annata: prenotati e di’ la squadra.', foto: 'Una faccia sola: prenotati e di’ chi è.' }[g.id] || g.regola || '';
    schermo('ql-cartello', g.id, `<div class="ql-intro"><p><b>GIOCO ${M.g + 1} DI ${M.piano.length}</b></p><h2 class="ql-tit">${esc(Q.titoloGioco(g))}</h2><p>${esc(regola)}</p><p>${p.q.length} ${p.q.length === 1 ? 'domanda' : 'domande'}${M.cfg.tempo ? `, ${SECONDI} secondi l’una` : ', senza tempo'}.</p></div>
      ${tabellino()}<div class="ql-azioni">${mb('via', 'VIA', 'ql-primo')}${mb('esci', '◂ MENU')}</div>`);
    fuoco('[data-m="via"]');
  }
  // domanda aperta: { id, st: 'aperta' | 'prenotata' | 'scoperta', chi, resta, opz }
  const idOra = () => M.fase === PARI ? M.pari.id : M.piano[M.g].q[M.i];
  function apri() { const id = idOra(); if (!M.e[id] && (!M.q || M.q.id !== id)) { M.q = { id, st: 'aperta', chi: null, resta: SECONDI, opz: false }; vista(id); salva(); Q.suono('domanda'); } }
  const valore = (g, ok, opz) => ok ? (opz ? .5 : 1) : g.id === 'pop' ? -1 : 0;
  function opzioni(v, svelata) {
    const ordine = v.opzioni.map((_, k) => k).sort((a, b) => (hash(v.id + a) - hash(v.id + b)));
    return `<div class="ql-opzioni">${ordine.map((k, pos) => `<div class="ql-opzione${svelata ? (k === v.giusta ? ' ql-giusta' : ' qs-spenta') : ''}"><span class="ql-lettera">${'ABCD'[pos] || pos + 1}</span> <span>${esc(v.opzioni[k])}</span>${svelata && k === v.giusta ? '<span class="ql-sr"> (risposta giusta)</span>' : ''}</div>`).join('')}</div>`;
  }
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ (h >>> 15)) >>> 0; };
  function soluzione(g, v) {
    return `<div class="ql-soluzione"><small>RISPOSTA</small><h3>${esc(v.nome || v.opzioni[v.giusta])}</h3>${v.logoDopo ? `<img class="ql-logo" src="${esc(v.logoDopo)}" alt="">` : ''}${v.sotto ? `<p>${esc(v.sotto)}</p>` : ''}${g.id === 'editor' && v.pronuncia ? `<p>SI DICE: ${esc(v.pronuncia)}</p>` : ''}${g.id === 'pop' && v.evento && v.evento !== v.sotto ? `<p>${esc(v.evento)}</p>` : ''}${v.sosia && v.sosia.nome ? `<p>NON ERA: ${esc(v.sosia.nome)}</p>` : ''}</div>
      ${v.fotoDopo ? Q.foto(v.fotoDopo, v.nome || '', v.credito) : ''}${v.curiosita ? `<p class="ql-curiosita">${esc(v.curiosita)}</p>` : ''}`;
  }
  const giudizio = (chi, ok, meno) => `<p class="qs-chiede" style="--c:${COLORI[chi]}"><b>${esc(nome(chi))}</b> ${ok == null ? 'ci ha preso?' : ok ? 'ci ha preso' : 'ha sbagliato'}</p><div class="qs-verdetto"><button type="button" class="ql-btn qs-si" data-m="giusta" aria-pressed="${ok === true}">GIUSTA</button><button type="button" class="ql-btn qs-no" data-m="sbagliata" aria-pressed="${ok === false}">SBAGLIATA${meno ? ' −1' : ''}</button></div>`;
  function domanda(tieni) {
    apri();
    const id = idOra(), v = voceDi[id], g = giocoDi[id], e = M.e[id] || null, q = e ? null : M.q, pari = M.fase === PARI;
    const scoperta = !!e || q.st === 'scoperta', scritto = Q.SCRITTI.includes(g.id), conOpz = Q.haOpz(v) && (!scritto || (e ? e.opz : q.opz));
    const p = pari ? null : M.piano[M.g], ammessi = pari ? M.pari.chi : null;
    let sotto;
    if (!scoperta && q.st === 'aperta') sotto = dock(`${pulsanti(ammessi)}<div class="qs-aiuti">${scritto && Q.haOpz(v) && !q.opz && !pari ? mb('opz', '4 OPZIONI (½ PUNTO)', 'ql-mini') : ''}${mb('nessuno', 'NESSUNO LA SA', 'ql-mini')}</div>`);
    else if (!scoperta) sotto = dock(`<p class="qs-chiede qs-tocca" style="--c:${COLORI[q.chi]}">TOCCA A <b>${esc(nome(q.chi))}</b></p><p class="qs-nota" role="status">Rispondi a voce, poi scoprite.</p><div class="qs-verdetto">${mb('scopri', 'SCOPRI LA RISPOSTA', 'ql-primo')}${mb('libera', 'ANNULLA', 'ql-mini')}</div>`);
    else {
      const chi = e ? e.chi : q.chi, ultima = !pari && M.i === p.q.length - 1;
      const avanti = e ? mb('avanti', pari ? 'AVANTI ▸' : ultima ? 'CLASSIFICA ▸' : 'AVANTI ▸', 'ql-primo') : '';
      sotto = dock(`${chi == null ? '<p class="qs-chiede">Nessuno si è prenotato</p>' : giudizio(chi, e ? e.ok : null, g.id === 'pop' && !pari)}${tabellino(chi)}${avanti || (!pari && M.i) ? `<div class="qs-verdetto">${!pari && M.i ? mb('indietro', '◂ PRECEDENTE', 'ql-mini') : ''}${avanti}</div>` : ''}`);
    }
    schermo('ql-domanda', g.id, `
      ${barra(pari ? 'SPAREGGIO' : `${Q.breve(g)} · ${M.i + 1} DI ${p.q.length}`, !scoperta && (M.cfg.tempo || q.st === 'prenotata'))}
      ${pari && !scoperta ? `<p class="ql-curiosita ql-chiedi">In testa sono pari: ${esc(M.pari.chi.map(nome).join(', '))}. Chi la prende va alla ghigliottina, chi sbaglia è fuori.</p>` : ''}
      <h2 class="ql-sr">${esc(Q.CHIEDI[g.id] || '')}</h2>
      ${scoperta ? soluzione(g, v) : ''}
      <div class="ql-scheda">${Q.scheda(g, v, scoperta)}</div>
      ${!scoperta && g.id !== 'pop' ? `<p class="ql-curiosita ql-chiedi">${esc(Q.CHIEDI[g.id] || '')}</p>` : ''}
      ${conOpz ? opzioni(v, scoperta) : ''}${sotto}`, tieni);
    if (scoperta) return;
    if (q.st === 'prenotata') crono(RISPOSTA, null, () => { const n = app.querySelector('.qs-nota'); if (n) n.textContent = 'Tempo finito: scoprite la risposta.'; Q.suono('zero'); });
    else if (M.cfg.tempo) crono(q.resta, s => { q.resta = s; salva(); }, () => { Q.suono('zero'); nessuno(); });
  }
  function prenota(k) {
    const q = M.q;
    if (!(M.fase === 'domanda' || M.fase === PARI) || !q || q.id !== idOra() || M.e[q.id] || q.st !== 'aperta' || Date.now() < bloccoFino || !app.querySelector('.ql-sfida [data-buzz]')) return;
    if (!(k >= 0 && k < M.nomi.length) || (M.fase === PARI && !M.pari.chi.includes(k))) return;
    if (T) q.resta = T.resta();
    q.st = 'prenotata'; q.chi = k; salva(); Q.suono('coppia'); domanda(true);
    if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
    dici('Tocca a ' + nome(k)); fuoco('[data-m="scopri"]');
  }
  function scopri() {
    M.q.st = 'scoperta'; salva(); Q.suono('svela'); domanda(true); vaiA('.ql-soluzione');
    const v = voceDi[M.q.id]; dici('La risposta è ' + (v.nome || v.opzioni[v.giusta])); fuoco('[data-m="giusta"]');
  }
  function nessuno() {
    const id = M.q.id; M.e[id] = { chi: null, ok: null, p: 0, opz: M.q.opz }; M.q = null; salva(); domanda(true); vaiA('.ql-soluzione');
    const v = voceDi[id]; dici('Nessuno. La risposta è ' + (v.nome || v.opzioni[v.giusta])); fuoco('[data-m="avanti"]');
  }
  function giudica(ok) {
    if (M.fase === 'lama') return giudicaLama(ok);
    const id = idOra(), e = M.e[id] || { chi: M.q.chi, opz: M.q.opz }, g = giocoDi[id];
    if (e.chi == null) return;
    M.e[id] = Object.assign(e, { ok, p: M.fase === PARI ? 0 : valore(g, ok, e.opz && Q.SCRITTI.includes(g.id)) });   // si può correggere finché si vuole
    M.q = null; salva(); Q.suono(ok ? 'giusto' : 'sbagliato'); domanda(true);
    dici(nome(e.chi) + ': ' + segno(M.e[id].p) + ' ' + (Math.abs(M.e[id].p) === 1 ? 'punto' : 'punti')); fuoco('[data-m="avanti"]');
  }
  function avanti() {
    if (M.fase === PARI) return avantiPari();
    if (M.i < M.piano[M.g].q.length - 1) M.i++; else M.fase = 'classifica';
    salva(); disegna();
  }

  // ------------------------------------------------------------------ classifica tra un gioco e l'altro
  function parziale() {
    const p = M.piano[M.g], g = base(p.g), pt = puntiGioco(p), m = Math.max(...pt), v = m > 0 ? inTesta(pt) : [], ultimo = M.g === M.piano.length - 1;
    schermo('ql-fine', '', `${barra('CLASSIFICA')}
      <h2 class="ql-tit">${ultimo ? (M.gh ? 'PRIMA DELLA LAMA' : 'ULTIMO GIOCO FATTO') : 'CLASSIFICA'}</h2>
      ${Q.righeClassifica(classifica())}
      <div class="ql-tabella-giochi">${rigaGioco(g, pt, v)}</div>
      <div class="ql-azioni">${mb('prossimo', ultimo ? (M.gh ? 'LA GHIGLIOTTINA ▸' : 'LE PAGELLE ▸') : 'PROSSIMO GIOCO ▸', 'ql-primo')}${mb('ultima', '◂ ULTIMA DOMANDA')}</div>`);
    fuoco('[data-m="prossimo"]');
  }
  const rigaGioco = (g, pt, v) => `<div class="ql-riga"><h4>${esc(Q.titoloGioco(g))}</h4><div class="ql-celle">${pt.map((x, k) => Q.cella(nome(k), x, v.includes(k))).join('')}</div><em>${v.length ? (v.length > 1 ? 'PARI: ' : 'VINCE ') + esc(v.map(nome).join(', ').toUpperCase()) : 'NESSUNO LO VINCE'}</em></div>`;
  function prossimo() {
    if (M.g < M.piano.length - 1) { M.g++; M.i = 0; M.fase = 'cartello'; } else M.fase = M.gh ? 'lama' : 'fine';
    M.q = null; salva(); disegna(); if (M.fase === 'fine') Q.suono('finale');
  }

  // ------------------------------------------------------------------ in testa pari: spareggio per la ghigliottina
  function altraPari(chi) {
    const usate = new Set([].concat(...M.piano.map(p => p.q), Object.keys(M.e)));
    const libere = [].concat(...IDG.filter(id => Q.SCRITTI.includes(id)).map(id => serbatoio(id, M.cfg.fonte).concat(M.cfg.fonte === 'tutte' ? [] : serbatoio(id, 'tutte')))).filter(id => !usate.has(id));
    const id = pesca([...new Set(libere)], 1)[0];
    if (!id) return finalista(mescola(chi)[0]);              // domande finite: si estrae
    M.fase = PARI; M.pari = { chi, id }; M.q = null; salva(); disegna();
  }
  function avantiPari() {
    const e = M.e[M.pari.id], chi = M.pari.chi;
    if (e.chi != null && e.ok) return finalista(e.chi);
    const restano = e.chi == null ? chi : chi.filter(k => k !== e.chi);
    restano.length === 1 ? finalista(restano[0]) : altraPari(restano);
  }
  function finalista(k) {
    const t = totali()[k];
    M.fase = 'lama'; M.pari = null; M.q = null; M.lama = { chi: k, iniziale: t > 0 ? t : 10, zero: !(t > 0), prese: [], st: 'cartello', k: 0, ok: null };
    vista('gh:' + M.gh); salva(); disegna();
  }

  // ------------------------------------------------------------------ la ghigliottina
  const lamaPosta = p => `<div class="ql-lama-posta">POSTA <b>${num(p)}</b></div>`;
  const parole = n => { const c = GHA().coppie; return `<ol class="ql-parole">${c.slice(0, n).map(x => `<li>${esc(x.parole[x.giusta])}</li>`).join('')}</ol>`; };
  function lama(tieni) {
    if (!M.lama) {
      const t = inTesta(totali());
      if (!M.piano.length) return finalista(mescola(t)[0]);
      return t.length > 1 ? altraPari(t) : finalista(t[0]);
    }
    const L = M.lama, gh = GHA(), C = gh.coppie, chi = `<p class="qs-chiede qs-tocca" style="--c:${COLORI[L.chi]}">GIOCA <b>${esc(nome(L.chi))}</b></p>`;
    if (L.st === 'cartello') {
      schermo('ql-cartello', 'ghigliottina', `<div class="ql-intro"><h2 class="ql-tit">LA GHIGLIOTTINA</h2>${chi}<p>Cinque coppie di parole: ogni errore dimezza la posta. Poi un minuto per dire chi le lega. Se indovina vince la sfida con la posta rimasta, se sbaglia va a zero e vince il migliore degli altri.</p>${L.zero ? '<p>Senza punti in tasca si parte da una posta di 10.</p>' : ''}</div>${lamaPosta(L.iniziale)}
        <div class="ql-azioni">${mb('lamavia', 'VIA', 'ql-primo')}${mb('esci', '◂ MENU')}</div>`);
      return fuoco('[data-m="lamavia"]');
    }
    if (L.st === 'coppie') {
      const k = L.k, c = C[k], sc = L.prese[k], fatta = sc != null;
      schermo('ql-domanda', 'ghigliottina', `${barra(`GHIGLIOTTINA · ${k + 1} DI ${C.length}`)}${chi}${lamaPosta(posta(fatta ? k + 1 : k))}
        <div class="ql-coppia">${c.parole.map((p, n) => `<button type="button" class="ql-parola${fatta && n === c.giusta ? ' ql-giusta' : fatta && n === sc ? ' ql-errata' : ''}" data-m="parola" data-v="${n}"${fatta ? ' disabled' : ''}>${esc(p)}</button>`).join('')}</div>
        ${fatta ? `<div class="ql-esito ${sc === c.giusta ? 'ql-ok' : 'ql-ko'}"><b>${sc === c.giusta ? 'LA POSTA RESTA INTERA' : 'ZAC. POSTA DIMEZZATA'}</b> <span>${num(posta(k + 1))}</span></div>` : ''}
        ${parole(L.prese.length)}<div class="ql-nav">${fatta ? mb('coppia', k < C.length - 1 ? 'AVANTI ▸' : 'VIA AL MINUTO ▸', 'ql-primo') : ''}</div>`, tieni);
      return fuoco(fatta ? '[data-m="coppia"]' : '.ql-parola');
    }
    if (L.st === 'minuto') {
      schermo('ql-domanda', 'ghigliottina', `${barra('GHIGLIOTTINA · IL NOME', true)}${chi}<h2 class="ql-tit">CHI LE LEGA?</h2>${lamaPosta(posta(5))}<div class="ql-scheda">${parole(5)}</div>
        ${dock(`<p class="qs-nota" role="status">${esc(nome(L.chi))} dice un nome solo. Gli altri zitti.</p><div class="qs-verdetto">${mb('lamascopri', 'SCOPRI IL NOME', 'ql-primo')}</div>`)}`);
      return crono(L.resta == null ? MINUTO : L.resta, s => { L.resta = s; salva(); }, () => { Q.suono('zero'); const n = app.querySelector('.qs-nota'); if (n) n.textContent = 'Tempo scaduto: dite il nome e scoprite.'; });
    }
    schermo('ql-domanda', 'ghigliottina', `${barra('GHIGLIOTTINA')}
      <div class="ql-soluzione"><small>RISPOSTA</small><h3>${esc(gh.soluzione)}</h3></div>
      <div class="ql-risposte">${C.map(c => `<div class="ql-voce"><b>${esc(c.parole[c.giusta])}</b> <small>${esc(c.perche || '')}</small></div>`).join('')}</div>
      ${gh.curiosita ? `<p class="ql-curiosita">${esc(gh.curiosita)}</p>` : ''}
      ${dock(`${giudizio(L.chi, L.ok)}${L.ok != null ? `<div class="qs-verdetto">${mb('pagelle', 'LE PAGELLE ▸', 'ql-primo')}</div>` : ''}`)}`, tieni);
    fuoco(L.ok == null ? '[data-m="giusta"]' : '[data-m="pagelle"]');
  }
  function giudicaLama(ok) { if (!M.lama || M.lama.st !== 'nome') return; M.lama.ok = ok; salva(); Q.suono(ok ? 'giusto' : 'lama'); lama(true); }

  // ------------------------------------------------------------------ pagelle
  function fine() {
    const cl = classifica(), v = cl.filter(r => r.pos === 1), L = M.lama, prese = M.nomi.map((_, k) => Object.values(M.e).filter(r => r.chi === k && r.ok).length), no = M.nomi.map((_, k) => Object.values(M.e).filter(r => r.chi === k && r.ok === false).length);
    schermo('ql-fine', '', `${mb('esci', '◂ MENU', 'ql-mini')}
      <h2 class="ql-tit">${esc(v.length > 1 ? 'PARI IN VETTA' : v[0].nome.toUpperCase() + ' È IL KING')}</h2>
      ${v.length > 1 ? `<p>${esc(v.map(r => r.nome).join(', '))}: servirebbe l’overtime.</p>` : ''}
      ${Q.righeClassifica(cl)}
      ${L ? `<div class="ql-ghig"><h4>LA GHIGLIOTTINA</h4><p>${esc(nome(L.chi))} parte con ${num(L.iniziale)}, arriva con ${num(posta(5))} ${L.ok ? 'e trova il nome.' : 'e sbaglia il nome: chiude a zero.'}</p></div>` : ''}
      <div class="ql-tabella-giochi">${M.piano.map(p => { const pt = puntiGioco(p), m = Math.max(...pt); return rigaGioco(base(p.g), pt, m > 0 ? inTesta(pt) : []); }).join('')}
      ${M.piano.length ? `<div class="ql-riga"><h4>RISPOSTE</h4><div class="ql-celle">${prese.map((n, k) => Q.cella(nome(k), n, false)).join('')}</div><em>${prese.map((n, k) => esc(nome(k).toUpperCase()) + ': ' + no[k] + (no[k] === 1 ? ' ERRORE' : ' ERRORI')).join(' · ')}</em></div>` : ''}</div>
      <div class="ql-azioni">${mb('rivincita', '↺ RIVINCITA', 'ql-primo')}${mb('nuova', 'CAMBIA NOMI O GIOCHI')}${mb('immagine', '⇩ IMMAGINE DA CONDIVIDERE')}</div>`);
  }
  async function immagine(b) {
    if (!G.immagine || !G.condividi) return;
    const cl = classifica(), testo = b.textContent; b.disabled = true; b.textContent = 'PREPARO L’IMMAGINE…';
    try {
      const blob = await G.immagine({ titolo: 'CHI È IL\nVERO KING?', sotto: 'SFIDA TRA AMICI', righe: cl.map(r => ({ a: r.pos + 'ª POSIZIONE', b: r.nome.toUpperCase(), c: num(r.punti), colore: COLORI[r.k], fondo: r.pos === 1 ? '#FFD23F' : undefined })) });
      if (blob) await G.condividi(blob, 'tsc-sfida-king.png', '«Chi è il vero King?» di The Swish Club: ecco com’è finita la nostra sfida.');
    } catch (e) {}
    b.disabled = false; b.textContent = testo;
  }

  // ------------------------------------------------------------------ comandi
  function disegna() { ({ nomi, cartello, domanda, [PARI]: domanda, classifica: parziale, lama, fine }[M.fase] || nomi)(); }
  const cambia = fai => (b) => { leggiNomi(); fai(b); salva(); const v = b.dataset.v; nomi(); fuoco(`[data-m="${b.dataset.m}"]${v != null ? `[data-v="${v}"]` : ''}`); };
  const AZIONI = {
    esci: () => { if (M.fase === 'nomi') leggiNomi(); else if (T && M.q && M.q.st === 'aperta') M.q.resta = T.resta(); salva(); ferma(); Q.menu(); scrollTo(0, 0); },
    aggiungi: () => { leggiNomi(); if (M.nomi.length < MAX) M.nomi.push(''); salva(); nomi(); fuoco('#qs-n' + (M.nomi.length - 1)); },
    togli: b => { leggiNomi(); if (M.nomi.length > MIN) M.nomi.splice(+b.dataset.v, 1); salva(); nomi(); fuoco('.qs-chi h3'); },
    gioco: cambia(b => { const id = b.dataset.v, l = M.cfg.giochi; M.cfg.giochi = l.includes(id) ? l.filter(z => z !== id) : l.concat(id); }),
    n: cambia(b => { M.cfg.n = +b.dataset.v; }), fonte: cambia(b => { M.cfg.fonte = b.dataset.v; }), tempo: cambia(b => { M.cfg.tempo = !!b.dataset.v; }), suoni: cambia(b => { Q.suoni(!!b.dataset.v); }),
    parti, via: () => { M.fase = 'domanda'; M.i = 0; salva(); disegna(); },
    opz: () => { if (T) M.q.resta = T.resta(); M.q.opz = true; salva(); Q.suono('opzioni'); domanda(true); vaiA('.ql-opzioni'); },
    nessuno, scopri, libera: () => { M.q.st = 'aperta'; M.q.chi = null; salva(); domanda(true); },
    giusta: () => giudica(true), sbagliata: () => giudica(false), avanti,
    indietro: () => { M.i--; salva(); disegna(); }, ultima: () => { M.fase = 'domanda'; salva(); disegna(); }, prossimo,
    lamavia: () => { M.lama.st = 'coppie'; salva(); Q.suono('coppia'); lama(); },
    parola: b => { const L = M.lama, n = +b.dataset.v; if (L.prese.length !== L.k) return; L.prese.push(n); const si = n === GHA().coppie[L.k].giusta; salva(); Q.suono(si ? 'giusto' : 'lama'); lama(true); dici(si ? 'Giusta' : 'Sbagliata. Posta ' + num(posta(L.k + 1))); },
    coppia: () => { const L = M.lama; if (L.k < GHA().coppie.length - 1) L.k++; else L.st = 'minuto'; salva(); lama(); },
    lamascopri: () => { M.lama.st = 'nome'; salva(); Q.suono('svela'); lama(); },
    pagelle: () => { M.fase = 'fine'; salva(); disegna(); Q.suono('finale'); },
    rivincita: () => { M = vuota({ nomi: M.nomi, cfg: M.cfg }); nomi(); parti(); },
    nuova: () => { M = vuota({ nomi: M.nomi, cfg: M.cfg }); salva(); nomi(); scrollTo(0, 0); },
    immagine
  };
  // bottoni di prenotazione: vale l'istante del tocco (pointerdown), non quando si alza il dito
  app.addEventListener('pointerdown', e => { const b = e.target.closest('[data-buzz]'); if (b && !b.disabled && e.button <= 0) { e.preventDefault(); prenota(+b.dataset.buzz); } });
  app.addEventListener('click', e => {
    const z = e.target.closest('[data-buzz]'); if (z && !z.disabled && e.detail === 0) return prenota(+z.dataset.buzz);   // tastiera e lettori di schermo
    const b = e.target.closest('[data-m]'); if (b && !b.disabled && AZIONI[b.dataset.m]) AZIONI[b.dataset.m](b);
  });
  app.addEventListener('submit', e => { if (e.target.closest('.ql-sfida')) e.stopPropagation(); });
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !app.querySelector('.ql-sfida .qs-puls') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = TASTI.indexOf(String(e.key).toUpperCase()); if (k >= 0 && k < M.nomi.length) { e.preventDefault(); prenota(k); }
  });

  window.TSCSFIDA = { apri: () => { if (M.fase === 'fine') M = vuota({ nomi: M.nomi, cfg: M.cfg }); disegna(); scrollTo(0, 0); } };
  if (location.hash === '#sfida') window.TSCSFIDA.apri();
})();
