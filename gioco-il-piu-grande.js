/* IL PIÙ GRANDE... per la community: per ogni categoria quattro giocatori, uno proposto da ognuno del club. */
(() => {
  'use strict';
  const G = window.TSCG, esc = G.esc, D = window.TSC, FOTO = window.TSC_FOTO || {}, LIVE = (window.TSC_LIVE || {}).ilpiugrande;
  const H = ['lorenzo', 'prof', 'pasquale', 'editor'], NH = h => { const n = D.host[h].nome; return n === 'EDITOR' ? "L'EDITOR" : n; };   // l'editor ha sempre l'articolo
  // preposizione + nome: «DEL PROF», «DELL'EDITOR», «DI LORENZO»; «AL PROF», «ALL'EDITOR», «A LORENZO»
  const PREP = (h, sem, art, ap) => { const n = NH(h); return n.startsWith('IL ') ? art + ' ' + n.slice(3) : n.startsWith("L'") ? ap + n.slice(2) : sem + ' ' + n; };
  const DI = h => PREP(h, 'DI', 'DEL', "DELL'"), AA = h => PREP(h, 'A', 'AL', "ALL'");
  const live = id => LIVE && LIVE.categorie.find(c => c.id === id);
  G.avvia({
    id: 'ilpiugrande', titolo: 'IL PIÙ GRANDE...', voci: D.categorie,
    mostra(c, box, scegli) {
      box.innerHTML = `<h2 class="gcat"><small>${esc(D.prefisso || 'IL PIÙ GRANDE...')}</small>${esc(c.titolo)}</h2>`;
      const g = document.createElement('div'); g.className = 'gquattro';
      H.forEach(h => {
        const s = c.scelte[h], f = FOTO[s.slot] || {}, b = document.createElement('button'); b.className = 'gopz'; b.dataset.k = h;
        b.appendChild(G.foto('foto/' + (f.foto || s.slot + '.jpg'), s.nome));
        b.insertAdjacentHTML('beforeend', `<div class="gn">${esc(s.nome)}</div><div class="gtag">${esc(s.tag || '')}</div><div class="gt">${esc(s.titolo || '')}</div><div class="gr">${esc(s.riga || '')}</div><div class="gchi">LA PROPOSTA ${esc(DI(h))}</div>${f.credito ? `<div class="gcred">${esc(f.credito)}</div>` : ''}`);
        b.onclick = () => { b.classList.add('scelta'); scegli(h); };
        g.appendChild(b);
      });
      box.appendChild(g);
    },
    recap: { nome: c => c.titolo, opzioni: c => H.map(h => ({ k: h, nome: c.scelte[h].nome, nota: DI(h) })) },
    fine(r, box, { comm, pc }) {
      let club = 0, chat = 0; const gusto = {}; H.forEach(h => gusto[h] = 0);
      const righe = [], img = [];
      D.categorie.forEach(c => {
        const tu = r[c.id], s = c.scelte[tu], L = live(c.id); gusto[tu]++;
        const chatTop = L ? H.reduce((a, h) => L.chat[h] > L.chat[a] ? h : a, H[0]) : null;
        if (L && L.vincitore === tu) club++; if (chatTop === tu) chat++;
        const cv = comm && comm.voci[c.id], cn = cv ? Object.values(cv).reduce((a, b) => a + b, 0) : 0;
        righe.push(`<div class="frow"><div class="fcat">${esc(c.titolo)}</div>
          <div class="fcol tu"><small>TU</small><b>${esc(s.nome)}</b><span>${esc(DI(tu))}</span></div>
          ${L ? `<div class="fcol${L.vincitore === tu ? ' ok' : ''}"><small>IL CLUB IN LIVE</small><b>${esc(c.scelte[L.vincitore].nome)}</b></div>
          <div class="fcol${chatTop === tu ? ' ok' : ''}"><small>LA CHAT</small><b>${esc(c.scelte[chatTop].nome)}</b><span>${pc(L.chat[chatTop], L.votanti)} · IL TUO ${pc(L.chat[tu], L.votanti)}</span></div>` : ''}
          ${cn ? `<div class="fcol"><small>LA COMMUNITY</small><b>${pc(cv[tu] || 0, cn)}</b><span>HA SCELTO COME TE</span></div>` : ''}</div>`);
        img.push({ a: c.titolo, b: s.nome, c: L && L.vincitore === tu ? 'CLUB ✓' : '', cColore: '#1f7a2e' });
      });
      const sim = H.reduce((a, h) => gusto[h] > gusto[a] ? h : a, H[0]);
      box.innerHTML = `<h2 class="tsc gtit">I TUOI PIÙ GRANDI</h2>
        <div class="fstat">${LIVE ? `<div><b>${club}/6</b><span>COME IL CLUB IN LIVE</span></div><div><b>${chat}/6</b><span>COME LA CHAT</span></div>` : ''}<div><b>${esc(NH(sim))}</b><span>HAI IL SUO GUSTO: ${gusto[sim]} SCELTE SU 6</span></div></div>
        ${righe.join('')}`;
      return { sotto: `COME IL CLUB IN ${club} SU 6 · GUSTO SIMILE ${AA(sim)}`, righe: img, testo: 'I miei più grandi secondo The Swish Club' };
    }
  });
})();
