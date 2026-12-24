/* confidentialite.js : efface tout ce que le site a gardé dans ce navigateur */
(function () {
  'use strict';
  const K = window.K; K.$('#b-effacer').addEventListener('click', async () => { if (!await K.confirm('Tout effacer de ce navigateur ?', K.h('p', 'Vos livrets et votre accès payé disparaîtront de cet appareil. Cette action est définitive.'), 'Tout effacer')) return; ['livret-accueil', 'livret-accueil:autres', 'livret-accueil:places', 'livret-accueil:essai', 'acces:' + window.CONFIG.id].forEach(K.ls.del); K.toast('Tout est effacé de ce navigateur'); });
})();
