/* THE SWISH CLUB · suoni del minigioco in home: palla, tabellone, ferro e soprattutto la retina.
   Nessun file audio: ogni suono viene costruito al momento con la Web Audio del browser.
   Finché il gioco non chiama sblocca() da un tocco vero non suona niente; il muto resta salvato. */
(() => {
  'use strict';
  const CHIAVE = 'tsc_home_muto';
  const LIVELLO = 0.2;         // volume generale, tenuto basso: in pagina può esserci anche un video (il limitatore aggiunge circa 3 dB di suo)
  const MIN = 0.0001;          // «quasi zero»: le rampe esponenziali non possono toccare lo zero
  const ANTICIPO = 0.006;      // ogni colpo parte un attimo dopo «adesso», così nessun orario cade nel passato
  const SECONDI_RUMORE = 2;    // un solo pezzo di rumore bianco, riusato da tutti i suoni
  const MAX_VOCI = 24;         // oltre questo numero di suoni insieme i nuovi si saltano
  const GESTI = ['pointerup', 'touchend', 'click', 'keydown'];

  let ac = null, master = null, rumore = null;
  let voluto = false, armato = false, zitto = false, voci = 0, falliti = 0;
  const ultimo = {};
  try { zitto = window.localStorage.getItem(CHIAVE) === '1'; } catch (e) {}

  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const varia = p => 1 + (Math.random() * 2 - 1) * p;                       // ±p: ogni colpo è un po' diverso dal precedente
  const forzaDi = (v, pred) => { v = Number(v); return lim(isFinite(v) ? v : pred, 0, 1); };
  // freno: lo stesso suono non riparte prima di `sec` secondi (palla che rotola o vibra contro il ferro)
  const presto = (nome, sec) => { const o = ac.currentTime; if (nome in ultimo && o - ultimo[nome] >= 0 && o - ultimo[nome] < sec) return true; ultimo[nome] = o; return false; };

  /* ---------- contesto audio e catena finale: volume generale → limitatore → casse ---------- */
  function crea() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || falliti >= 3) return false;
    try {
      ac = new AC();
      master = ac.createGain(); master.gain.value = zitto ? 0 : LIVELLO;
      let fine = ac.destination;
      if (ac.createDynamicsCompressor) {                                     // limitatore di sicurezza: lavora solo se si sommano molti colpi
        const c = ac.createDynamicsCompressor();
        c.threshold.value = -6; c.knee.value = 6; c.ratio.value = 12; c.attack.value = 0.003; c.release.value = 0.15;
        c.connect(ac.destination); fine = c;
      }
      master.connect(fine);
      const n = Math.floor(ac.sampleRate * SECONDI_RUMORE), d = (rumore = ac.createBuffer(1, n, ac.sampleRate)).getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      ac.onstatechange = () => { if (ac && ac.state === 'running') disarma(); };
      return true;
    } catch (e) { falliti++; try { if (ac && ac.close) ac.close(); } catch (e2) {} ac = master = rumore = null; return false; }
  }
  // sui telefoni il «pointerdown» del dito non basta a sbloccare l'audio: si riprova da soli al gesto successivo
  function gesto() { try { avvia(); } catch (e) {} }
  function arma() { if (armato || !window.addEventListener) return; armato = true; GESTI.forEach(g => window.addEventListener(g, gesto, true)); }
  function disarma() { if (!armato) return; armato = false; GESTI.forEach(g => window.removeEventListener(g, gesto, true)); }
  function riprendi() {
    arma();
    const p = ac.resume && ac.resume();
    if (p && p.then) p.then(() => { if (ac && ac.state === 'running') disarma(); }, () => {});
  }
  function avvia() {
    if (!ac) {
      const ua = typeof navigator !== 'undefined' && navigator.userActivation;
      if (ua && !ua.hasBeenActive) { arma(); return; }                       // il browser non lo considera ancora un gesto: aspetta il prossimo
      if (!crea()) return;
    }
    if (ac.state === 'running') disarma(); else if (ac.state !== 'closed') riprendi();
  }
  function sblocca() { voluto = true; try { avvia(); } catch (e) {} }
  const attivo = () => !!ac && voluto && ac.state === 'running';
  const pronto = () => attivo() && !zitto && voci < MAX_VOCI;

  function muto(v) {
    if (v === undefined) return zitto;
    zitto = !!v;
    try { window.localStorage.setItem(CHIAVE, zitto ? '1' : '0'); } catch (e) {}
    try { if (ac && master) { const o = ac.currentTime; master.gain.cancelScheduledValues(o); master.gain.setTargetAtTime(zitto ? 0 : LIVELLO, o, 0.015); } } catch (e) {}
    return zitto;
  }
  // quando la scheda torna in primo piano il browser può aver messo in pausa l'audio: lo si riaccende
  const torna = () => { try { if (!document.hidden && ac && voluto && ac.state !== 'running' && ac.state !== 'closed') riprendi(); } catch (e) {} };
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', torna);
  if (window.addEventListener) window.addEventListener('pageshow', torna);

  /* ---------- mattoni: una «voce» è l'insieme dei nodi di un colpo, e a fine suono si smonta da sola ---------- */
  function voce() {
    const nodi = []; let vive = 0, chiusa = false;
    const stacca = () => { if (chiusa) return; chiusa = true; voci--; nodi.forEach(n => { try { n.disconnect(); } catch (e) {} }); };
    return {
      n(nodo) { nodi.push(nodo); return nodo; },
      // sorgente (rumore o oscillatore): parte, ha già la sua fine, e quando si spegne l'ultima la voce si stacca
      vai(s, da, a, scarto) {
        if (!vive++) voci++;
        s.onended = () => { s.onended = null; if (--vive <= 0) stacca(); };
        if (scarto == null) s.start(da); else s.start(da, scarto);
        s.stop(a);
        return s;
      }
    };
  }
  const catena = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); };
  const guad = (v, val) => { const g = v.n(ac.createGain()); if (val != null) g.gain.value = val; return g; };
  function filtro(v, tipo, freq, q) { const f = v.n(ac.createBiquadFilter()); f.type = tipo; f.frequency.value = freq; if (q) f.Q.value = q; return f; }
  const scivola = (param, da, v0, a, v1) => { param.setValueAtTime(v0, da); param.exponentialRampToValueAtTime(v1, a); };
  // due passa-banda in fila che scivolano insieme: tolgono il soffio acuto che farebbe «radio fuori stazione»
  const bande = (v, da, a, f0, f1, q) => [0, 1].map(() => { const b = filtro(v, 'bandpass', f0, q); scivola(b.frequency, da, f0, a, f1); return b; });
  const fruscio = (v, da, a) => { const s = v.n(ac.createBufferSource()); s.buffer = rumore; s.loop = true; return v.vai(s, da, a, Math.random() * (SECONDI_RUMORE - 0.2)); };
  function tono(v, tipo, da, a, f0, f1, tFine) {
    const o = v.n(ac.createOscillator()); o.type = tipo; o.frequency.setValueAtTime(f0, da);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, tFine);
    return v.vai(o, da, a);
  }
  // inviluppo senza «clic»: parte da quasi zero, sale al picco, (volendo si appoggia a metà strada) e torna a quasi zero
  function inv(g, da, picco, attacco, fine, o) {
    const p = g.gain; o = o || {}; picco = Math.max(MIN * 2, picco);
    p.value = MIN; p.setValueAtTime(MIN, da);
    if (o.morbido) p.linearRampToValueAtTime(picco, da + attacco); else p.exponentialRampToValueAtTime(picco, da + attacco);
    if (o.tenuta) p.exponentialRampToValueAtTime(Math.max(MIN * 2, picco * o.tenuta), o.fino);
    p.exponentialRampToValueAtTime(MIN, fine);
    return g;
  }
  // uscita della voce: dritta al volume generale, oppure con un piccolo spostamento tra le due casse
  function uscita(v, da, a, p0, p1) {
    if (!ac.createStereoPanner) return master;
    const p = v.n(ac.createStereoPanner()); p.pan.setValueAtTime(p0, da); p.pan.linearRampToValueAtTime(p1, a); p.connect(master);
    return p;
  }
  // rumore che «trema» (tremolo): è la corda della retina che sbatte
  function tremolo(v, da, a, hz0, hz1, fondo) {
    const am = guad(v, 1 - fondo), prof = guad(v, fondo);
    catena(tono(v, 'sine', da, a, hz0, hz1, a), prof, am.gain);
    return am;
  }

  /* ---------- i suoni ---------- */
  // palla sul parquet: tonfo che scende (circa 150 → 60 Hz), il «pong» dell'aria dentro la palla e lo schiaffo del cuoio
  function rimbalzo(forza) {
    const f = forzaDi(forza, 0.6);
    if (f < 0.05 || presto('rimbalzo', 0.04)) return;                        // la palla che rotola non deve mitragliare
    const v = voce(), t = ac.currentTime + ANTICIPO, liv = 0.17 + 0.5 * f, f0 = (165 - 30 * f) * varia(0.04);
    const corpo = inv(guad(v), t, liv * 0.8, 0.003, t + 0.15 + 0.05 * f);
    catena(tono(v, 'sine', t, t + 0.23, f0, f0 * 0.4, t + 0.08), corpo, master);
    const pong = inv(guad(v), t, liv * 0.5, 0.002, t + 0.12);                // questo e lo schiaffo si sentono anche dalle casse piccole dei telefoni
    catena(tono(v, 'triangle', t, t + 0.14, f0 * 3, f0 * 2.2, t + 0.07), pong, master);
    const schiaffo = inv(guad(v), t, liv * 1.6, 0.001, t + 0.045);
    catena(fruscio(v, t, t + 0.065), filtro(v, 'lowpass', 1500 + 2000 * f), schiaffo, master);
  }

  // palla sul tabellone: colpo sordo e corto, rumore chiuso in basso più una nota grave
  function tabellone(forza) {
    const f = forzaDi(forza, 0.6);
    if (f < 0.03 || presto('tabellone', 0.045)) return;
    const v = voce(), t = ac.currentTime + ANTICIPO, liv = 0.2 + 0.5 * f, k = varia(0.05);
    const botta = inv(guad(v), t, liv * 5, 0.002, t + 0.1);
    catena(fruscio(v, t, t + 0.12), filtro(v, 'bandpass', 380 * k, 0.8), filtro(v, 'lowpass', 1200 + 800 * f), botta, master);
    const grave = inv(guad(v), t, liv * 0.6, 0.003, t + 0.11);
    catena(tono(v, 'sine', t, t + 0.13, 110 * k, 84 * k, t + 0.08), grave, master);
    const pannello = inv(guad(v), t, liv * 0.3, 0.002, t + 0.09);            // la lastra che risponde al colpo
    catena(tono(v, 'sine', t, t + 0.11, 245 * k, 205 * k, t + 0.06), pannello, master);
    const vetro = inv(guad(v), t, liv * 0.15, 0.002, t + 0.06);
    catena(tono(v, 'sine', t, t + 0.08, 640 * k), vetro, master);
  }

  // palla sul ferro: note «stonate» tra loro (è questo che suona da metallo) che si spengono in fretta
  const PARZIALI = [[520, 0.40, 0.42], [1310, 0.27, 0.30], [2090, 0.18, 0.20], [2870, 0.11, 0.12], [3940, 0.06, 0.08]];   // Hz, peso, coda in secondi
  function ferro(forza) {
    const f = forzaDi(forza, 0.6);
    if (f < 0.03 || presto('ferro', 0.045)) return;
    const v = voce(), t = ac.currentTime + ANTICIPO, liv = 0.16 + 0.6 * f, acc = varia(0.03);
    PARZIALI.forEach((p, i) => {
      const peso = p[1] * Math.pow(0.3 + 0.7 * f, i * 0.6);                  // i tocchi leggeri perdono gli acuti
      const coda = Math.max(0.06, p[2] * (0.75 + 0.25 * f));
      catena(tono(v, 'sine', t, t + coda + 0.02, p[0] * acc * varia(0.012)), inv(guad(v), t, liv * peso, 0.002, t + coda), master);
    });
    const tic = inv(guad(v), t, liv * (0.25 + 0.5 * f), 0.001, t + 0.03);     // l'attimo del contatto
    catena(fruscio(v, t, t + 0.05), filtro(v, 'highpass', 2400), tic, master);
    const staffa = inv(guad(v), t, liv * 0.3, 0.003, t + 0.08);              // il ferro è attaccato al tabellone: un filo di tonfo
    catena(tono(v, 'sine', t, t + 0.1, 185 * acc, 150 * acc, t + 0.06), staffa, master);
  }

  // SOLO RETINA, la firma del Club: fruscio che scende da circa 6000 a 1500 Hz, la corda che sbatte e un tonfo leggero
  function swish() {
    if (presto('rete', 0.12)) return;
    const v = voce(), t = ac.currentTime + ANTICIPO, d = 0.3 * varia(0.07), k = varia(0.07), verso = Math.random() < 0.5 ? -1 : 1;
    const out = uscita(v, t, t + d, -0.22 * verso, 0.22 * verso);
    // 1 · la palla che scivola nella retina: attacco morbido, poi si spegne mentre il suono si fa più scuro
    const b = bande(v, t, t + d * 0.85, 6000 * k, 1500 * k, 0.9);
    b.forEach(x => { x.Q.setValueAtTime(0.9, t); x.Q.linearRampToValueAtTime(1.6, t + d); });   // scendendo si stringe: la coda «chiude» invece di sfrigolare
    const scia = inv(guad(v), t, 1.7, 0.04, t + d + 0.1, { morbido: true, tenuta: 0.45, fino: t + d * 0.6 });
    catena(fruscio(v, t, t + d + 0.12), b[0], b[1], filtro(v, 'lowpass', 9000), scia, out);
    // 2 · la corda che sbatte quando la palla esce dal fondo della retina
    const ta = t + d * 0.38, tb = ta + 0.15 * varia(0.06);
    const frusta = inv(guad(v), ta, 1.2, 0.012, tb, { morbido: true });
    catena(fruscio(v, ta, tb + 0.02), filtro(v, 'bandpass', 2400 * k, 0.9), filtro(v, 'lowpass', 5000), tremolo(v, ta, tb + 0.02, 42 * varia(0.07), 30, 0.5), frusta, out);
    // 3 · il peso della palla che tira giù la retina
    const tc = t + 0.03, tonfo = inv(guad(v), tc, 0.2, 0.01, tc + 0.13, { morbido: true });
    catena(tono(v, 'sine', tc, tc + 0.15, 92 * k, 52 * k, tc + 0.09), tonfo, out);
  }

  // canestro dopo il ferro: retina più corta e più ruvida, meno «pulita» dello swish
  function rete() {
    if (presto('rete', 0.12)) return;
    const v = voce(), t = ac.currentTime + ANTICIPO, d = 0.17 * varia(0.07), k = varia(0.07);
    const banda = filtro(v, 'bandpass', 3200 * k, 0.8);
    scivola(banda.frequency, t, 3200 * k, t + d, 1300 * k);
    const scia = inv(guad(v), t, 1.3, 0.012, t + d + 0.05, { morbido: true, tenuta: 0.45, fino: t + d * 0.5 });
    catena(fruscio(v, t, t + d + 0.07), banda, filtro(v, 'lowpass', 6000), tremolo(v, t, t + d + 0.07, 58 * varia(0.08), 40, 0.4), scia, master);
    const tonfo = inv(guad(v), t, 0.14, 0.008, t + 0.11, { morbido: true });
    catena(tono(v, 'sine', t, t + 0.13, 85 * k, 50 * k, t + 0.08), tonfo, master);
  }

  // rilascio del tiro: un soffio d'aria appena accennato
  function tiro(forza) {
    if (presto('tiro', 0.08)) return;
    const f = forzaDi(forza, 0.5), v = voce(), t = ac.currentTime + ANTICIPO, d = 0.16 + 0.06 * f;
    const b = bande(v, t, t + d, 380 * varia(0.06), 900 + 700 * f, 0.8);
    const soffio = inv(guad(v), t, 0.9 + 1.0 * f, 0.06, t + d + 0.05, { morbido: true });
    catena(fruscio(v, t, t + d + 0.07), b[0], b[1], soffio, master);
  }

  // serie di canestri: una notina che sale di un gradino a ogni centro, in ritardo per non coprire la retina
  const GRADINI = [0, 2, 4, 7, 9, 12, 14, 16];
  function striscia(n) {
    n = Math.round(Number(n)); if (!isFinite(n)) n = 2;
    if (n < 2 || presto('striscia', 0.1)) return;
    const v = voce(), t = ac.currentTime + 0.2, nota = 587.33 * Math.pow(2, GRADINI[Math.min(n, GRADINI.length + 1) - 2] / 12);
    const g = inv(guad(v), t, 0.16, 0.01, t + 0.2, { morbido: true });
    catena(tono(v, 'sine', t, t + 0.22, nota, nota * 1.335, t + 0.07), g, master);
    const alta = inv(guad(v), t, 0.04, 0.01, t + 0.12, { morbido: true });
    catena(tono(v, 'sine', t, t + 0.14, nota * 2, nota * 2.67, t + 0.07), alta, master);
  }

  // sirena di fine tempo (i 48 secondi): la tromba del palazzetto, due note basse un po' stonate tra loro più l'ottava sopra, tre quarti di secondo
  function sirena() {
    if (presto('sirena', 0.5)) return;
    const v = voce(), t = ac.currentTime + ANTICIPO, d = 0.75;
    const chiuso = filtro(v, 'lowpass', 1400, 0.7);                          // toglie il ronzio acuto: resta «tromba», non «sveglia»
    [[233, 'sawtooth', 0.5], [236.5, 'sawtooth', 0.5], [466, 'square', 0.16]].forEach(n => catena(tono(v, n[1], t, t + d + 0.02, n[0]), guad(v, n[2]), chiuso));
    catena(chiuso, inv(guad(v), t, 0.3, 0.02, t + d, { morbido: true, tenuta: 0.85, fino: t + d - 0.14 }), master);
  }

  // ultimi secondi: un «tic» corto e leggero a ogni secondo
  function tic() {
    if (presto('tic', 0.3)) return;
    const v = voce(), t = ac.currentTime + ANTICIPO;
    catena(tono(v, 'triangle', t, t + 0.07, 1320, 1180, t + 0.05), inv(guad(v), t, 0.22, 0.002, t + 0.055), master);
  }

  // verso fuori: ogni suono tace se l'audio manca, non è sbloccato, è in pausa o è muto, e non lancia mai errori
  const suono = fn => function (a) { try { if (pronto()) fn(a); } catch (e) {} };
  window.TSCSuoni = {
    sblocca,
    rimbalzo: suono(rimbalzo), tabellone: suono(tabellone), ferro: suono(ferro),
    swish: suono(swish), rete: suono(rete), tiro: suono(tiro), striscia: suono(striscia),
    sirena: suono(sirena), tic: suono(tic),
    muto, attivo
  };
})();
