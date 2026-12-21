/* TIER LIST NBA STAGIONE 26/27 per la community: la tier list semplice da cui è partito tutto.
   Le 30 squadre nelle sei fasce della live di ottobre (Contender, Pretender, Outsider, Mid3, Editor, Regia),
   una squadra alla volta: tocchi la fascia e il logo ci finisce dentro. Alla fine il confronto con quella del club. */
(() => {
  'use strict';
  const G = window.TSCG, esc = G.esc, D = window.TSC_TIERLIST;
  const FA = D.ottobre, fa = id => FA.find(f => f.id === id) || {}, pos = id => FA.findIndex(f => f.id === id);
  const SQ = D.squadre.slice().sort((a, b) => a.nome.localeCompare(b.nome));      // in ordine alfabetico: l'ordine del file svelerebbe le fasce del club
  const corto = n => n.length > 5 ? n.slice(0, 4) + '.' : n;
  const logo = s => `<span class="tlq" title="${esc(s.nome)}"><img src="loghi/${esc(s.id)}.svg" alt="${esc(s.nome)}"><small>${esc(s.id)}</small></span>`;
  // il tabellone: una riga per fascia, con dentro i loghi; scelta(squadra) = la fascia in cui sta
  const tabellone = (scelta, tag) => FA.map(f => `<${tag} class="tlr" data-f="${f.id}" data-k="${f.id}" style="--c:${f.colore}"><b>${esc(f.nome)}</b><span class="tlg">${D.squadre.filter(s => scelta(s) === f.id).map(logo).join('')}</span></${tag}>`).join('');

  G.avvia({
    id: 'tier2627', titolo: 'TIER LIST NBA\nSTAGIONE 26/27', voci: SQ,
    video: { suo: true, etichetta: 'LA LIVE DI OTTOBRE' },
    mostra(s, box, scegli, r) {
      box.innerHTML = `<div class="gsq"><img class="glogo tlbianco" src="loghi/${esc(s.id)}.svg" alt="${esc(s.nome)}">
        <div><h2>${esc(s.nome.toUpperCase())}</h2><div class="grec">IN CHE FASCIA LA METTI?</div></div></div>
        <div class="tlb">${tabellone(q => q.id !== s.id && r[q.id], 'button')}</div>`;
      box.querySelectorAll('.tlr').forEach(b => b.onclick = () => { b.classList.add('scelta'); b.querySelector('.tlg').insertAdjacentHTML('beforeend', logo(s)); scegli(b.dataset.f); });
    },
    recap: { inlinea: true, nome: s => s.id, logo: s => 'loghi/' + s.id + '.svg', opzioni: () => FA.map(f => ({ k: f.id, nome: corto(f.nome), colore: f.colore })) },
    fine(r, box) {
      let uguali = 0, su = 0, giu = 0; const diverse = [];
      D.squadre.forEach(s => { const d = pos(r[s.id]) - pos(s.ottobre); if (!d) uguali++; else { diverse.push(s); if (d < 0) su++; else giu++; } });
      box.innerHTML = `<h2 class="tsc gtit">LA TUA TIER LIST NBA 26/27</h2>
        <div class="fstat"><div><b>${uguali}/${D.squadre.length}</b><span>COME IL CLUB A OTTOBRE</span></div><div><b>${su}</b><span>PIÙ IN ALTO DEL CLUB</span></div><div><b>${giu}</b><span>PIÙ IN BASSO DEL CLUB</span></div></div>
        <div class="tlb">${tabellone(s => r[s.id], 'div')}</div>
        ${diverse.length ? `<h3 class="fsub">DOVE NON SEI D'ACCORDO CON IL CLUB</h3><div class="fdiv">${diverse.map(s => `<div><img class="tlbianco" src="loghi/${esc(s.id)}.svg" alt=""><b>${esc(s.id)}</b><span>TU: ${esc(fa(r[s.id]).nome)}<br>CLUB: ${esc(fa(s.ottobre).nome)}</span></div>`).join('')}</div>` : ''}
        <h3 class="fsub">LA TIER LIST DEL CLUB · OTTOBRE 2026</h3>
        <div class="tlb">${tabellone(s => s.ottobre, 'div')}</div>`;
      return {
        sotto: `COME IL CLUB IN ${uguali} SQUADRE SU ${D.squadre.length}`,
        righe: FA.map(f => ({ a: f.nome, b: D.squadre.filter(s => r[s.id] === f.id).map(s => s.id).join(' ') || '—', colore: f.colore })),
        testo: 'La mia tier list NBA 26/27 con The Swish Club'
      };
    }
  });
})();
