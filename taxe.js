/* taxe.js : taxe de séjour d'un hébergement non classé (régime au réel) */
(function () {
  'use strict';
  const { $, $$, money } = window.K, f = $('#taxe'), z = $('#x-res'), v = id => parseFloat(String($('#' + id).value).replace(',', '.')), r2 = n => Math.round(n * 100) / 100, e = n => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n), nb = n => n.toLocaleString('fr-FR'), dire = (gras, t) => z.replaceChildren(window.K.h('strong', gras), ' ' + t);
  const calcul = () => {
    const prix = v('x-prix'), nuits = v('x-nuits'), pers = v('x-pers'), adu = v('x-adu'), taux = v('x-taux'), max = v('x-max'), add = v('x-add') || 0;
    if (!(prix > 0) || !(nuits >= 1) || !(pers >= 1) || !(adu >= 0)) return dire('Complétez les cases ci-dessus.', 'Il faut un prix, un nombre de nuits et un nombre de voyageurs.');
    if (adu > pers) return dire('Vérifiez le nombre de voyageurs.', 'Il y a plus d’adultes que de voyageurs au total.'); if (!(taux >= 1 && taux <= 5)) return dire('Vérifiez le taux.', 'Il est compris entre 1 et 5 %.');
    const pp = prix / pers, brut = r2(pp * taux / 100), t = max > 0 ? Math.min(brut, max) : brut, avec = r2(t * (1 + add / 100)), tot = r2(avec * adu * nuits);
    dire(`${e(tot)} pour le séjour.`, `${e(prix)} divisés par ${pers} personne${pers > 1 ? 's' : ''} font ${e(pp)}. ${nb(taux)} % de cette somme donnent ${e(brut)} par adulte et par nuit${max > 0 && brut > max ? `, ramenés au plafond de ${e(max)}` : ''}${add ? `, puis ${e(avec)} avec ${nb(add)} % de taxes additionnelles` : ''}. Le tout pour ${adu} adulte${adu > 1 ? 's' : ''} et ${nuits} nuit${nuits > 1 ? 's' : ''}.`);
  };
  f.addEventListener('input', calcul); f.addEventListener('submit', x => { x.preventDefault(); calcul(); }); calcul();
})();
