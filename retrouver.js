/* retrouver.js : sauvegarde à rouvrir, référence de paiement à vérifier */
(function () {
  'use strict';
  const K = window.K, { $, h } = K, A = window.APP, store = A.ouvrir(), ff = $('#f-fichier'), fr = $('#f-ref'), err = (f, m) => { $('.err', f).textContent = m; const i = $('input', f); m ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); };
  $('#fichier').addEventListener('change', async e => { err(ff, ''); try { const n = await A.importer(store, e.target.files[0]); if (n) $('#r-fichier').replaceChildren(h('div.encart', h('h3', `« ${n.nom || 'Votre livret'} » est récupéré`), h('p', h('a.k-btn', { href: 'creer.html' }, 'Ouvrir ce livret')))); K.motion($('#r-fichier')); } catch (x) { err(ff, x.message); } e.target.value = ''; });
  ff.addEventListener('submit', e => e.preventDefault());
  fr.addEventListener('submit', async e => {
    e.preventDefault(); const v = $('#ref').value.trim(), b = $('button', fr); err(fr, ''); if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(v)) { err(fr, v ? 'Cette référence est incomplète : elle commence par « cs_ » et compte plusieurs dizaines de caractères.' : 'Collez votre référence de paiement.'); $('#ref').focus(); return; }
    b.setAttribute('aria-busy', 'true');
    try { const j = await K.verify(v), l = window.CONFIG.offres.find(o => o.id === j.offre) || {}; $('#r-ref').replaceChildren(h('div.encart', h('h3', 'Achat retrouvé'), h('p', `${l.nom || 'Votre achat'}, valable jusqu’au ${K.date(new Date(j.expire))}. Ouvrez votre livret, puis la page de vos documents.`), h('p', h('a.k-btn', { href: 'creer.html' }, 'Ouvrir mon livret')))); K.motion($('#r-ref')); }
    catch (x) { err(fr, !window.CONFIG.lancement ? 'Le paiement n’est pas encore ouvert : il n’y a aucun achat à retrouver pour le moment.' : /JSON|fetch|NetworkError|Failed/i.test(x.message) ? 'La vérification est impossible pour le moment. Réessayez dans quelques minutes.' : x.message); } b.removeAttribute('aria-busy');
  });
})();
