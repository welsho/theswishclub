/* NPC O STAR? per la community: giocatore per giocatore, stagione da protagonista o da comparsa. */
(() => {
  'use strict';
  const G = window.TSCG, esc = G.esc, D = window.TSC_NPC;
  let CRED = {};
  const cred = p => { const c = CRED[p.id]; return c && c.autore ? `<div class="gcred">Foto: ${esc(c.autore)} · ${esc(c.licenza || '')} · Wikimedia Commons</div>` : ''; };
  fetch('npc/crediti.json').then(r => r.json()).then(a => a.forEach(c => CRED[c.id] = c)).catch(() => {}).finally(() => G.avvia({
    id: 'npc', titolo: 'NPC\nO STAR?', voci: D.giocatori,
    mostra(p, box, scegli) {
      box.innerHTML = '';
      const c = document.createElement('div'); c.className = 'gnpc';
      c.appendChild(G.foto(p.foto ? 'npc/' + p.foto : '', p.nome, 'gnpcf'));
      c.insertAdjacentHTML('beforeend', `<div class="gnpci"><h2>${esc(p.nome)}</h2><div class="grec">${esc(p.riga || p.squadra || '')}</div>
        <div class="gstats">${(p.stats || []).map(([k, v]) => `<div><b>${esc(v)}</b><small>${esc(k)}</small></div>`).join('')}</div>
        <ul class="gnoz">${(p.nozioni || []).map(n => `<li>${esc(n)}</li>`).join('')}</ul>${cred(p)}</div>`);
      box.appendChild(c);
      const g = document.createElement('div'); g.className = 'gdue';
      [['s', 'STAR', 'STAGIONE DA PROTAGONISTA'], ['n', 'NPC', 'STAGIONE DA COMPARSA']].forEach(([k, t, s]) => { const b = document.createElement('button'); b.className = 'gsn ' + k; b.dataset.k = k; b.innerHTML = `<b>${t}</b><span>${s}</span>`; b.onclick = () => { b.classList.add('scelta'); scegli(k); }; g.appendChild(b); });
      box.appendChild(g);
    },
    recap: { nome: p => p.corto || p.nome, opzioni: () => [{ k: 's', nome: 'STAR', colore: '#2e9e45' }, { k: 'n', nome: 'NPC', colore: '#c23b2e' }] },
    fine(r, box, { comm, pc }) {
      const star = D.giocatori.filter(p => r[p.id] === 's'), npc = D.giocatori.filter(p => r[p.id] === 'n');
      const cella = p => { const cv = comm && comm.voci[p.id], tot = cv ? (cv.s || 0) + (cv.n || 0) : 0; return `<div class="fnpc">${G.foto(p.foto ? 'npc/' + p.foto : '', p.nome, 'mini').outerHTML}<b>${esc(p.corto || p.nome)}</b>${tot ? `<span>COMMUNITY: ${pc(cv.s || 0, tot)} STAR</span>` : ''}</div>`; };
      box.innerHTML = `<h2 class="tsc gtit">LE TUE STAR E I TUOI NPC</h2>
        <div class="fstat"><div><b>${star.length}</b><span>STAR</span></div><div><b>${npc.length}</b><span>NPC</span></div></div>
        <h3 class="fsub lime">STAR</h3><div class="fgriglia">${star.map(cella).join('') || '<em>NESSUNA STAR: SEI SEVERO</em>'}</div>
        <h3 class="fsub">NPC</h3><div class="fgriglia">${npc.map(cella).join('') || '<em>NESSUN NPC: SEI BUONO</em>'}</div>`;
      return {
        sotto: `${star.length} STAR · ${npc.length} NPC · STAGIONE ${D.stagione || ''}`,
        righe: D.giocatori.map(p => ({ a: p.squadra || '', b: p.nome, c: r[p.id] === 's' ? 'STAR' : 'NPC', cColore: r[p.id] === 's' ? '#1f7a2e' : '#b3261e' })),
        testo: 'Le mie STAR e i miei NPC secondo The Swish Club'
      };
    }
  }));
})();
