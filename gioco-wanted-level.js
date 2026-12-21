/* NBA GTA WANTED LEVEL per la community: guardi il caso, dai da 1 a 6 stelle, poi scopri la sanzione vera. */
(() => {
  'use strict';
  const G = window.TSCG, esc = G.esc, D = window.TSC_WANTED, LV = D.livelli || [];
  const yid = u => (String(u || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1] || (/^[\w-]{11}$/.test(u || '') ? u : '');
  const tempo = (u, k) => { const m = String(u || '').match(/[?&]t=(\d+)/); return k ? k : m ? +m[1] : 0; };
  function video(v) {
    const id = yid(v.link || v); if (!id) return '';
    const s = tempo(v.link || v, v.inizio), e = v.fine || 0;
    return `<div class="gvid">${v.etichetta ? `<small>${esc(v.etichetta)}</small>` : ''}<iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${s ? '&start=' + s : ''}${e ? '&end=' + e : ''}" title="Video del caso" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  }
  const stelle = n => '★'.repeat(n) + '☆'.repeat(6 - n);
  G.avvia({
    id: 'wanted', titolo: 'NBA GTA\nWANTED LEVEL', voci: D.casi,
    mostra(c, box, scegli) {
      const vids = Array.isArray(c.video) ? c.video : [{ link: c.video, inizio: c.inizio, fine: c.fine }];
      box.innerHTML = `<h2 class="gcat"><small>${esc(c.contesto || '')}</small>${esc(c.titolo)}</h2>
        <div class="gvids${vids.length > 1 ? ' due' : ''}">${vids.map(video).join('')}</div>
        <ul class="gnoz">${(c.nozioni || []).map(n => `<li>${esc(n)}</li>`).join('')}</ul>
        <p class="gchi2">QUANTE STELLE SI MERITA?</p>`;
      const g = document.createElement('div'); g.className = 'gstelle';
      LV.forEach((nome, i) => { const b = document.createElement('button'); b.className = 'gstella'; b.dataset.k = i + 1; b.innerHTML = `<b>${stelle(i + 1)}</b><span>${esc(nome)}</span>`; b.onclick = () => { b.classList.add('scelta'); scegli(i + 1); }; g.appendChild(b); });
      box.appendChild(g);
    },
    rivela(c, n, box) {
      box.innerHTML = `<small>LA TUA SENTENZA: ${stelle(n)} ${esc(LV[n - 1] || '')}</small><h3>COSA SUCCESSE DAVVERO</h3><p>${esc(c.sanzione || '')}</p>`;
    },
    recap: { nome: c => c.corto || c.titolo, opzioni: () => LV.map((_, i) => ({ k: i + 1, nome: (i + 1) + '★', colore: '#c9a227' })),
      extra: (c, cv, tot) => { let t = 0; for (const k in cv) t += +k * cv[k]; return 'MEDIA ' + (t / tot).toFixed(1).replace('.', ',') + ' ★'; } },
    fine(r, box, { comm }) {
      const ord = D.casi.slice().sort((a, b) => r[b.id] - r[a.id]);
      const media = c => { const cv = comm && comm.voci[c.id]; if (!cv) return ''; let t = 0, n = 0; for (const k in cv) { t += +k * cv[k]; n += cv[k]; } return n ? (t / n).toFixed(1).replace('.', ',') : ''; };
      box.innerHTML = `<h2 class="tsc gtit">I TUOI MOST WANTED</h2>
        <div class="flista">${ord.map((c, i) => { const m = media(c); return `<div class="fw"><span class="fpos">${i + 1}</span><div><b>${esc(c.corto || c.titolo)}</b><small>${esc(c.sanzione || '')}</small></div><div class="fst"><b>${stelle(r[c.id])}</b><small>${esc(LV[r[c.id] - 1] || '')}${m ? ' · COMMUNITY ' + m : ''}</small></div></div>`; }).join('')}</div>`;
      return { sotto: 'LE MIE SENTENZE', righe: ord.map(c => ({ a: LV[r[c.id] - 1] || '', b: c.corto || c.titolo, c: '★'.repeat(r[c.id]), cColore: '#b3261e' })), testo: 'Il mio Wanted Level NBA secondo The Swish Club' };
    }
  });
})();
