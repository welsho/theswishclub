/* LA RESA DEI CONTI: GIUDICA IL CLUB (ex «Tier list: la resa dei conti») per la community: si giudicano le scelte del club
   nella tier list di ottobre, squadra per squadra, con le tre fasce della live; poi il confronto con il verdetto della live. */
(() => {
  'use strict';
  const G = window.TSCG, esc = G.esc, D = window.TSC_TIERLIST, LIVE = (window.TSC_LIVE || {}).tierlist;
  const FA = D.fasce, fa = n => FA.find(f => f.n === n), OT = id => D.ottobre.find(o => o.id === id) || {};
  const live = id => LIVE && LIVE.squadre.find(s => s.id === id);
  const chatTop = L => { const m = Math.max(...L.chat); return m && L.chat.filter(x => x === m).length === 1 ? L.chat.indexOf(m) + 1 : null; };
  G.avvia({
    id: 'tierlist', titolo: 'LA RESA DEI CONTI\nGIUDICA IL CLUB', voci: D.squadre,
    video: { suo: true, etichetta: 'LA LIVE DI OTTOBRE' },
    mostra(s, box, scegli) {
      const o = OT(s.ottobre), q = (s.ricevute || [])[0];
      box.innerHTML = `<div class="gsq"><img class="glogo" src="loghi/${esc(s.id)}.svg" alt="${esc(s.nome)}">
        <div><h2>${esc(s.nome.toUpperCase())}</h2><div class="got" style="--c:${o.colore || '#ccc'}">A OTTOBRE: ${esc(o.nome || s.ottobre)}</div>
        <div class="grec">${esc(D.aggiornato ? 'AL ' + D.aggiornato + ':' : 'RECORD')} ${esc(s.record || '')} · ${esc(s.posizione || '')}</div></div></div>
        ${s.nota ? `<p class="gnota2">${esc(s.nota)}</p>` : ''}
        ${q ? `<p class="gquote">«${esc(q.testo)}»<small>${esc(q.verifica ? 'IL CLUB' : q.chi || 'IL CLUB')}, LIVE DI OTTOBRE</small></p>` : ''}
        <p class="gchi2">IL CLUB CI AVEVA VISTO GIUSTO?</p>`;
      const g = document.createElement('div'); g.className = 'gfasce';
      FA.forEach(f => { const b = document.createElement('button'); b.className = 'gfascia'; b.dataset.k = f.n; b.style.setProperty('--c', f.colore); b.innerHTML = `<b>${esc(f.nome)}</b><span>${esc(f.spiega)}</span>`; b.onclick = () => { b.classList.add('scelta'); scegli(f.n); }; g.appendChild(b); });
      box.appendChild(g);
    },
    recap: { nome: s => s.id, logo: s => 'loghi/' + s.id + '.svg', opzioni: () => FA.map(f => ({ k: f.n, nome: f.breve || f.nome, colore: f.colore })) },
    fine(r, box, { comm, pc }) {
      let conLive = 0, conChat = 0, nChat = 0; const club = {}; (D.conduttori || []).forEach(c => club[c] = [0, 0]);
      const diverse = [];
      D.squadre.forEach(s => {
        const L = live(s.id); if (!L) return;
        if (L.fascia === r[s.id]) conLive++; else diverse.push(s);
        const ct = chatTop(L); if (ct) { nChat++; if (ct === r[s.id]) conChat++; }
        for (const c in L.club) { club[c] = club[c] || [0, 0]; club[c][1]++; if (L.club[c] === r[s.id]) club[c][0]++; }
      });
      const colonne = FA.map(f => `<div class="ftier" style="--c:${f.colore}"><h3>${esc(f.nome)}</h3><div>${D.squadre.filter(s => r[s.id] === f.n).map(s => `<img src="loghi/${esc(s.id)}.svg" alt="${esc(s.id)}" title="${esc(s.nome)}">`).join('') || '<em>NESSUNA</em>'}</div></div>`).join('');
      const cs = Object.entries(club).filter(([, v]) => v[1]).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1]);
      const cn = comm ? comm.n : 0;
      box.innerHTML = `<h2 class="tsc gtit">IL TUO VERDETTO SUL CLUB</h2>
        ${LIVE ? `<div class="fstat"><div><b>${conLive}/30</b><span>COME IL VERDETTO DELLA LIVE</span></div><div><b>${conChat}/${nChat}</b><span>COME LA CHAT</span></div>${cs.length ? `<div><b>${esc(cs[0][0])}</b><span>LA PENSI COME LUI AL ${pc(cs[0][1][0], cs[0][1][1])}</span></div>` : ''}</div>` : ''}
        ${colonne}
        ${LIVE && diverse.length ? `<h3 class="fsub">DOVE NON SEI D'ACCORDO CON LA LIVE</h3><div class="fdiv">${diverse.map(s => `<div><img src="loghi/${esc(s.id)}.svg" alt=""><b>${esc(s.id)}</b><span>TU: ${esc(fa(r[s.id]).breve)}<br>LIVE: ${esc(fa(live(s.id).fascia).breve)}</span></div>`).join('')}</div>` : ''}
        ${cs.length ? `<h3 class="fsub">TU E IL CLUB</h3><div class="fstat">${cs.map(([c, v]) => `<div><b>${pc(v[0], v[1])}</b><span>COME ${esc(c)}</span></div>`).join('')}</div>` : ''}
        ${cn ? `<p class="gnota">${cn} ${cn === 1 ? 'PARTITA' : 'PARTITE'} DELLA COMMUNITY CONTATE.</p>` : ''}`;
      return {
        sotto: LIVE ? `COME LA LIVE IN ${conLive} SQUADRE SU 30` : '',
        righe: FA.map(f => ({ a: f.nome, b: D.squadre.filter(s => r[s.id] === f.n).map(s => s.id).join(' ') || '—', colore: f.colore })),
        testo: 'Il mio verdetto sulla tier list di ottobre di The Swish Club'
      };
    }
  });
})();
