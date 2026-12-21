/* TSC GAMES · I GIOCHI DEL CLUB PER LA COMMUNITY — il motore comune.
   Una partita = una serie di «voci» (categorie, squadre, giocatori, casi): per ognuna chi gioca sceglie,
   a fine partita vede le sue scelte accanto a quelle della live e della community, può scaricare
   l'immagine da condividere e il suo risultato va (una volta per dispositivo) al Modulo Google.
   Niente regia, niente comandi che toccano i dati della live. */
(() => {
  'use strict';
  const T = window.TSCQ, Q = T.Q, V = Q.voto || {}, esc = T.esc, $ = s => document.querySelector(s);
  const BASE = ((document.currentScript || {}).src || '').replace(/[^/]*$/, '');
  const GI = window.TSC_GIOCHI || {};

  // ------------------------------------------------------------------ memoria del dispositivo
  const KS = id => 'tsc_pub_' + id, KI = id => 'tsc_pub_inviato_' + id;
  const leggi = id => { try { return JSON.parse(localStorage.getItem(KS(id))); } catch (e) { return null; } };
  const scrivi = (id, s) => { try { localStorage.setItem(KS(id), JSON.stringify(s)); } catch (e) {} };

  // ------------------------------------------------------------------ community: stesso Modulo Google del quintetto
  // ruolo = «gioco:<id>», giocatore = le risposte «voce=scelta;voce=scelta»
  const attivo = () => !!(V.modulo && V.campoRuolo && V.campoGiocatore);
  async function invia(id, risposte) {
    try { if (localStorage.getItem(KI(id))) return 'gia'; } catch (e) {}
    if (!attivo()) return 'locale';
    const testo = Object.entries(risposte).map(([k, v]) => k + '=' + v).join(';');
    try {
      await fetch(V.modulo, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ [V.campoRuolo]: 'gioco:' + id, [V.campoGiocatore]: testo }) });
      try { localStorage.setItem(KI(id), '1'); } catch (e) {}
      return 'inviato';
    } catch (e) { return 'errore'; }
  }
  let foglio = null;
  async function community(id) {                     // { n: partite, voci: { voce: { scelta: quante } } } oppure null
    if (!V.foglio) return null;
    try {
      if (!foglio) { const r = await fetch(V.foglio, { cache: 'no-store' }); if (!r.ok) return null; foglio = (await r.text()).split(/\r?\n/).slice(1); }
      const out = { n: 0, voci: {} };
      foglio.forEach(riga => {
        const m = riga.match(/,"?gioco:([\w-]+)"?,"?([^"]*)"?\s*$/); if (!m || m[1] !== id) return;
        out.n++;
        m[2].split(';').forEach(c => { const [k, v] = c.split('='); if (!k || v == null) return; const o = out.voci[k] || (out.voci[k] = {}); o[v] = (o[v] || 0) + 1; });
      });
      return out;
    } catch (e) { return null; }
  }
  const pc = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';

  // ------------------------------------------------------------------ foto mai alterata: intera, con il fondo TSC intorno
  function foto(src, alt, cls) {
    const d = document.createElement('div'); d.className = 'gfoto ' + (cls || '');
    const img = new Image(); img.alt = alt || ''; img.loading = 'lazy'; img.decoding = 'async';
    img.onerror = () => { img.onerror = null; d.classList.add('manca'); img.src = BASE + 'assets/mascotte.png'; };
    img.src = src ? (/^(https?:|data:)/.test(src) ? src : BASE + src) : BASE + 'assets/mascotte.png';
    if (!src) d.classList.add('manca');
    d.appendChild(img); return d;
  }

  // ------------------------------------------------------------------ immagine da condividere 1080×1920
  const carica = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  async function immagine({ titolo, sotto, righe, piede }) {
    try { await document.fonts.load('80px SportHeadline'); } catch (e) {}
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), F = n => n + 'px SportHeadline, Impact, sans-serif';
    const [pat, logo] = await Promise.all([carica(BASE + 'assets/pattern/nero-linee-arancio.jpg'), carica(BASE + 'assets/logo.png')]);
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    if (pat) { const s = Math.max(W / pat.width, H / pat.height); x.drawImage(pat, (W - pat.width * s) / 2, (H - pat.height * s) / 2, pat.width * s, pat.height * s); }
    x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, 0, W, H);
    if (logo) { const w = 220, h = logo.height * w / logo.width; x.drawImage(logo, (W - w) / 2, 60, w, h); }
    const scritta = (t, y, size, colore, stroke, ombra) => {
      x.font = F(size); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
      let s = size; while (x.measureText(t).width > W - 90 && s > 20) x.font = F(s -= 2);
      if (ombra) { x.lineWidth = stroke; x.strokeStyle = '#E8781E'; x.strokeText(t, W / 2 + ombra, y + ombra); x.fillStyle = '#E8781E'; x.fillText(t, W / 2 + ombra, y + ombra); }
      if (stroke) { x.lineWidth = stroke; x.strokeStyle = '#000'; x.strokeText(t, W / 2, y); }
      x.fillStyle = colore; x.fillText(t, W / 2, y);
    };
    let y = 400;
    String(titolo).split('\n').forEach(t => { scritta(t, y, 92, '#D4C0A6', 16, 8); y += 98; });
    if (sotto) { scritta(sotto, y + 6, 40, '#B5F23D', 8); y += 70; }
    const n = righe.length, gap = 14, hR = Math.min(118, (H - 200 - y - (n - 1) * gap) / Math.max(1, n));
    righe.forEach((r, i) => {
      const yy = y + i * (hR + gap), L = 70, R = W - 70;
      x.fillStyle = r.fondo || '#D4C0A6'; x.strokeStyle = '#000'; x.lineWidth = 6;
      x.beginPath(); x.roundRect ? x.roundRect(L, yy, R - L, hR, 18) : x.rect(L, yy, R - L, hR); x.fill(); x.stroke();
      if (r.colore) { x.fillStyle = r.colore; x.fillRect(L + 3, yy + 3, 16, hR - 6); }
      const fs = Math.min(46, hR * .42);
      x.font = F(fs * .62); x.textAlign = 'left'; x.fillStyle = '#5a4a3a'; x.fillText(r.a || '', L + 36, yy + hR * .38);
      x.font = F(fs); x.fillStyle = '#000';
      let t = r.b || '', s = fs; while (x.measureText(t).width > R - L - 70 - (r.c ? 160 : 0) && s > 16) x.font = F(s -= 2);
      x.fillText(t, L + 36, yy + hR * .82);
      if (r.c) { x.font = F(fs * .9); x.textAlign = 'right'; x.fillStyle = r.cColore || '#000'; x.fillText(r.c, R - 26, yy + hR * .72); }
    });
    scritta(piede || 'GIOCA ANCHE TU · THE SWISH CLUB', H - 70, 38, '#D4C0A6', 7);
    return new Promise(ok => c.toBlob(ok, 'image/png'));
  }
  async function condividi(blob, nome, testo) {
    const file = new File([blob], nome, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text: testo || '' }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  }

  // ------------------------------------------------------------------ il motore di una partita
  /* cfg: { id, titolo (per l'immagine), voci: [...], chiave: v => id della voce,
           mostra(voce, box, scegli, fatte)   disegna la voce e chiama scegli(scelta) al tocco; fatte = le scelte già fatte
           video: { suo, etichetta }   (facoltativo) il video della pagina parte da solo, anche se prima ne andava un altro
           rivela(voce, scelta, box)   (facoltativo) dopo la scelta mostra qualcosa e aspetta «AVANTI»
           fine(risposte, box, extra)  disegna il riepilogo; extra = { comm } · ritorna { righe, sotto } per l'immagine
           recap: { nome(voce), logo(voce), opzioni(voce) → [{ k, nome, colore, nota }], extra(voce, conteggi, totale) }
                                       le percentuali di tutte le scelte fatte sul sito, voce per voce } */
  function recap(cfg, risposte, comm, K) {
    const R = cfg.recap, n = comm ? comm.n : 0; if (!R || !n) return null;
    const s = document.createElement('section'); s.className = 'rcp';
    s.innerHTML = `<h3 class="fsub lime">LE SCELTE DELLA COMMUNITY</h3><p class="gnota rcn">${n} ${n === 1 ? 'PARTITA GIOCATA' : 'PARTITE GIOCATE'} SUL SITO · IN VERDE LA TUA SCELTA</p>` +
      cfg.voci.map(v => {
        const id = K(v), cv = comm.voci[id] || {}, opz = R.opzioni(v), tot = opz.reduce((a, o) => a + (cv[o.k] || 0), 0), tu = String(risposte[id]);
        const logo = R.logo && R.logo(v), ex = R.extra && tot ? R.extra(v, cv, tot) : '';
        return `<div class="rv${R.inlinea ? (opz.length > 4 ? ' tante' : '') : opz.length > 3 ? ' sopra' : ''}"><div class="rvt">${logo ? `<img src="${esc(logo)}" alt="">` : ''}<b>${esc(R.nome(v))}</b>${ex ? `<small>${esc(ex)}</small>` : ''}</div>
          <div class="rcs" style="--n:${opz.length}">${opz.map(o => { const q = tot ? (cv[o.k] || 0) / tot : 0; return `<div class="rc${String(o.k) === tu ? ' tu' : ''}" style="--v:${(q * 100).toFixed(1)}%${o.colore ? ';--c:' + o.colore : ''}"><b>${tot ? Math.round(q * 100) + '%' : '–'}</b><small>${esc(o.nome)}</small>${o.nota ? `<i>${esc(o.nota)}</i>` : ''}</div>`; }).join('')}</div></div>`;
      }).join('');
    return s;
  }
  function avvia(cfg) {
    const N = cfg.voci.length, K = cfg.chiave || (v => v.id);
    let S = leggi(cfg.id); if (!S || !S.r || S.v !== 1) S = { v: 1, i: 0, r: {} };
    const salva = () => scrivi(cfg.id, S);
    const area = $('#garea'), barra = $('#gbarra'), conta = $('#gconta');
    const avanti = $('#gavanti');
    const manca = v => S.r[K(v)] == null, fatte = () => cfg.voci.filter(v => !manca(v)).length;
    // dopo una scelta: la prossima voce ancora da fare (ripartendo dall'inizio se serve); se non ne mancano, la partita si chiude
    function prossima() {
      for (let d = 1; d <= N; d++) { const j = (S.i + d) % N; if (manca(cfg.voci[j])) { S.i = j; salva(); voce(); return scrollTo({ top: 0, behavior: 'smooth' }); } }
      S.i = N; salva(); finale();
    }
    function rivela(v, scelta) {
      const vecchio = area.querySelector('.grivela'); if (vecchio) vecchio.remove();
      const box = document.createElement('div'); box.className = 'grivela'; cfg.rivela(v, scelta, box);
      const b = document.createElement('button'); b.className = 'btn verde gavanti'; b.textContent = fatte() < N ? 'AVANTI ▸' : 'VEDI COM\'È ANDATA ▸';
      b.onclick = prossima; box.appendChild(b); area.appendChild(box);
      return box;
    }
    function voce() {
      if (S.i >= N) { if (fatte() === N) return finale(); S.i = cfg.voci.findIndex(manca); }
      const v = cfg.voci[S.i], id = K(v), gia = S.r[id], nf = fatte(); area.innerHTML = ''; area.className = 'garea';
      barra.style.width = (nf / N * 100) + '%'; conta.textContent = `${S.i + 1} DI ${N}${nf && nf < N ? ' · MANCANO ' + (N - nf) : ''}`;
      $('#gindietro').disabled = !S.i; if (avanti) avanti.disabled = S.i >= N - 1;
      let fatto = false;
      cfg.mostra(v, area, scelta => {
        if (fatto) return; fatto = true; S.r[id] = scelta; salva();
        area.querySelectorAll('.gia').forEach(e => e.classList.remove('gia'));
        area.classList.add('deciso');
        if (cfg.rivela) setTimeout(() => rivela(v, scelta).scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 250);
        else setTimeout(prossima, 380);
      }, S.r);                                        // S.r = le scelte fatte finora (per chi le vuole mostrare)
      if (gia != null) {                              // voce già fatta: si vede la scelta, e si può cambiare
        area.querySelectorAll('[data-k]').forEach(e => { if (e.dataset.k === String(gia)) e.classList.add('gia'); });
        if (cfg.rivela) rivela(v, gia);
      }
    }
    // avanti e indietro tra le voci, fatte o da fare: le scelte restano
    $('#gindietro').onclick = () => { if (!S.i) return; S.i--; salva(); voce(); };
    if (avanti) avanti.onclick = () => { if (S.i >= N - 1) return; S.i++; salva(); voce(); };
    async function finale() {
      $('#ggioco').hidden = true; const box = $('#gfine'); box.hidden = false; box.innerHTML = '';
      barra.style.width = '100%';
      const st = await invia(cfg.id, S.r); let comm = await community(cfg.id);
      // il foglio si aggiorna con qualche minuto di ritardo: la partita appena inviata si conta subito, così il riepilogo c'è sempre
      if (st === 'inviato') { comm = comm || { n: 0, voci: {} }; comm.n++; for (const k in S.r) { const o = comm.voci[k] || (comm.voci[k] = {}); o[S.r[k]] = (o[S.r[k]] || 0) + 1; } }
      const corpo = document.createElement('div'); box.appendChild(corpo);
      const img = cfg.fine(S.r, corpo, { comm, pc }) || {};
      const nota = document.createElement('p'); nota.className = 'gnota';
      nota.textContent = st === 'inviato' ? 'LE TUE SCELTE SONO ENTRATE NELLA CLASSIFICA DELLA COMMUNITY.' : st === 'gia' ? 'LE TUE SCELTE ERANO GIÀ STATE CONTATE: VALE LA PRIMA PARTITA.' : st === 'locale' ? 'LA CLASSIFICA DELLA COMMUNITY APRE PRESTO: INTANTO LE TUE SCELTE RESTANO SU QUESTO DISPOSITIVO.' : 'NON SONO RIUSCITO A INVIARE LE TUE SCELTE: RIPROVA PIÙ TARDI.';
      box.appendChild(nota);
      const rc = recap(cfg, S.r, comm, K); if (rc) box.appendChild(rc);
      const bot = document.createElement('div'); bot.className = 'gbot';
      const bi = document.createElement('button'); bi.className = 'btn verde'; bi.textContent = '⇩ IMMAGINE DA CONDIVIDERE';
      bi.onclick = async () => { bi.disabled = true; bi.textContent = 'PREPARO L\'IMMAGINE…'; const b = await immagine({ titolo: cfg.titolo, sotto: img.sotto, righe: img.righe || [], piede: img.piede }); await condividi(b, 'tsc-' + cfg.id + '.png', img.testo); bi.disabled = false; bi.textContent = '⇩ IMMAGINE DA CONDIVIDERE'; };
      bot.appendChild(bi);
      const vid = (GI[cfg.id] || {}).video; if (vid) { const a = document.createElement('a'); a.className = 'btn'; a.href = vid; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '▶ GUARDA LA PUNTATA'; bot.appendChild(a); }
      const br = document.createElement('button'); br.className = 'btn'; br.textContent = '↺ RIGIOCA';
      br.onclick = () => { S = { v: 1, i: 0, r: {} }; salva(); box.hidden = true; $('#ggioco').hidden = false; voce(); scrollTo({ top: 0 }); };
      bot.appendChild(br);
      const ba = document.createElement('a'); ba.className = 'btn'; ba.href = 'giochi.html'; ba.textContent = 'ALTRI GIOCHI'; bot.appendChild(ba);
      box.appendChild(bot);
      scrollTo({ top: 0 });
    }
    voce();
    T.video(cfg.id, cfg.video || { chiuso: true, auto: cfg.id !== 'wanted' });   // nei giochi parte ridotto; in Wanted Level no (ci sono i video dei casi)
  }

  window.TSCG = { avvia, foto, immagine, condividi, community, invia, pc, esc, attivo, leggi, scrivi };
  $('#social') && ($('#social').innerHTML = T.social());
})();
