/* THE SWISH CLUB · pagina delle classifiche del mini gioco (classifica.html).
   Due elenchi: i punti fatti in 48 secondi e la serie di canestri più lunga, i primi 50 di ognuno.
   Lettura, controlli e ordine sono in classifica-comune.js; qui si scrivono solo le righe.
   Le sigle arrivano da un foglio in cui chiunque può scrivere: si mettono in pagina sempre con textContent. */
(() => {
  'use strict';
  const C = window.TSCClassifica, Q = window.TSC_QUINTETTO || {};
  const QUANTE = 50;                                       // righe mostrate per ogni classifica
  const $ = id => document.getElementById(id);
  const stato = $('k-stato'), aggiorna = $('aggiorna');
  const pezzo = (classe, testo) => { const s = document.createElement('span'); s.className = classe; s.textContent = testo; return s; };

  function riga(x) {
    const li = document.createElement('li'), chi = pezzo('k-chi', '');
    chi.appendChild(pezzo('k-sigla', x.sigla));
    if (x.mio) {                                           // il risultato fatto da questo dispositivo: targhetta «TU», staccata dalla sigla
      li.className = 'mio';
      const tu = pezzo('k-tu', ''), visto = pezzo('', 'TU');
      visto.setAttribute('aria-hidden', 'true');           // chi ascolta sente «la tua sigla», non «ABCTU»
      tu.append(visto, pezzo('k-sr', ' (la tua sigla)')); chi.appendChild(tu);
    }
    li.append(pezzo('k-pos', x.pos + '.'), chi, pezzo('k-val', x.valore));
    return li;
  }
  // un elenco: i primi QUANTE; se la sigla di questo dispositivo è più indietro, la sua riga si aggiunge in fondo, staccata
  function scrivi(tipo, r) {
    const ol = $('lista-' + tipo), vuota = $('vuota-' + tipo); if (!ol || !vuota) return;
    const righe = r.righe.slice(0, QUANTE), mia = r.righe.find(x => x.mio);
    ol.textContent = '';
    righe.forEach(x => ol.appendChild(riga(x)));
    if (mia && mia.pos > QUANTE) { const li = riga(mia); li.classList.add('fuori'); ol.appendChild(li); }
    vuota.hidden = righe.length > 0;
    vuota.textContent = righe.length ? '' : r.ok ? 'ANCORA NESSUNO: SEGNA TU IL PRIMO' : 'NIENTE DA MOSTRARE PER ORA';
  }
  let giro = 0;
  async function carica(dinuovo) {
    if (!C) { if (stato) stato.textContent = 'LA CLASSIFICA NON È DISPONIBILE.'; return; }
    const mio = ++giro;
    if (stato) stato.textContent = 'CARICO LA CLASSIFICA…';
    if (aggiorna) aggiorna.disabled = true;
    let a, b;
    try { a = await C.leggi('48', 0, dinuovo); b = a.ok ? await C.leggi('serie', 0) : { ok: false, righe: C.ordina('serie', null) }; }   // il foglio si scarica una volta sola per tutte e due
    catch (e) { a = b = { ok: false, righe: [] }; }
    if (mio !== giro) return;
    scrivi('48', a); scrivi('serie', b);
    // foglio non letto: resta quello che c'è su questo dispositivo, e lo si dice
    if (stato) stato.textContent = a.ok ? '' : a.righe.length || b.righe.length ? 'ORA LA CLASSIFICA NON SI LEGGE: QUI SOTTO CI SONO SOLO I TUOI RISULTATI. RIPROVA TRA POCO.' : 'ORA LA CLASSIFICA NON SI LEGGE: RIPROVA TRA POCO.';
    if (aggiorna) aggiorna.disabled = false;
  }
  if (aggiorna) aggiorna.addEventListener('click', () => carica(true));
  // anche tornando con «indietro» (pagina ripresentata com'era): nel frattempo possono essere arrivati risultati nuovi da questo dispositivo
  addEventListener('pageshow', e => carica(e.persisted));

  // i social del club, da dati-quintetto.js
  const social = $('social');
  if (social) (Q.social || []).filter(s => s && s.url && /^https?:\/\//i.test(s.url)).forEach(s => {
    const a = document.createElement('a'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = s.nome; social.appendChild(a);
  });
})();
