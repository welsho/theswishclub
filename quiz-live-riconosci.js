/* CHI È IL VERO KING?: riconosce le risposte scritte. Usato dalla pagina e dalle prove (Node).
   riconosci(testo, voce) → 'si' | 'no' | 'nome' (cognome di più persone: serve anche il nome).
   voce.accetta = forme giuste · voce.ambigui = cognomi da soli che non bastano · voce.no = altre risposte, da rifiutare */
(function () {
  const SPECIALI = { 'đ': 'd', 'ð': 'd', 'ø': 'o', 'ł': 'l', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'þ': 'th', 'ı': 'i' };
  const normalizza = t => String(t == null ? '' : t).slice(0, 80).toLowerCase()
    .replace(/[đðøłßæœþı]/g, c => SPECIALI[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const stretto = s => s.replace(/ /g, '');
  // distanza tra due parole: inserire, togliere, cambiare o scambiare due lettere vicine vale 1
  function distanza(a, b) {
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  const tolleranza = n => n <= 3 ? 0 : n <= 7 ? 1 : 2;
  function riconosci(testo, voce) {
    let t = normalizza(testo).replace(/^(il|lo|la|i|gli|le|the|sono|e) /, '');
    if (!t) return 'no';
    const s = stretto(t), forme = l => (l || []).map(x => stretto(normalizza(x))).filter(Boolean);
    const si = forme(voce.accetta), no = forme(voce.no).filter(x => !si.includes(x)), amb = forme(voce.ambigui);
    if (si.includes(s)) return 'si';
    if (amb.includes(s)) return 'nome';
    if (no.includes(s)) return 'no';
    const vicino = l => l.reduce((m, x) => { const d = distanza(s, x); return d <= tolleranza(x.length) && d < m ? d : m; }, 99);
    const ds = vicino(si), dn = vicino(no);
    if (ds < 99 && ds < dn) return 'si';
    if (vicino(amb) < 99 && dn > vicino(amb)) return 'nome';
    return 'no';
  }
  const api = { riconosci, normalizza };
  typeof module !== 'undefined' ? module.exports = api : window.TSCQL_R = api;
})();
