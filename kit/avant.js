/* Chargé avant l'affichage : évite que le menu du téléphone apparaisse déplié puis se replie, et que le bandeau d'aperçu pousse la page. */
(function (d) {
  var r = d.documentElement, sans = function () { if (!window.K) r.classList.remove('js'); }; r.classList.add('js');
  /* si le moteur ne se charge pas, la page redevient entièrement lisible */
  addEventListener('error', function (e) { if (e.target && e.target.tagName === 'SCRIPT' && /kit\/kit\.js/.test(e.target.src)) sans(); }, true); setTimeout(sans, 5000);
  var m = d.querySelector('meta[name="robots"]'); if (!m || !/noindex/.test(m.content) || m.hasAttribute('data-ouvert') || !window.MutationObserver) return;
  new MutationObserver(function (l, o) { if (!d.body) return; o.disconnect(); var a = d.createElement('aside'); a.className = 'k-ribbon'; a.setAttribute('aria-label', 'Information'); a.textContent = 'Aperçu avant lancement\u00a0: le paiement n’est pas encore ouvert.'; d.body.insertBefore(a, d.body.firstChild); }).observe(r, { childList: true });
})(document);
