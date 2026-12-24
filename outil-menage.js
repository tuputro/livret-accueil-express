/* outil-menage.js : check-list de ménage gratuite */
(function () {
  'use strict';
  const K = window.K, { $, $$ } = K, L = window.LIVRET, A = window.APP, f = $('#outil'), v = id => $('#' + id).value, vue = $('#vue'), etat = $('#etat');
  const liste = async () => { const eq = $$('[name=eq]:checked', f).map(i => i.value), style = $('[name=style]:checked', f).value, plus = v('m-plus').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 8), s = L.norm({ nom: v('m-nom').trim() || 'Mon logement', style, eq, regles: [], dep: { taches: [] }, tri: [], pisc: { a: eq.includes('piscine') }, enf: { a: eq.includes('litbebe'), eq: ['litbebe'] } }); await A.glyphes(style); return L.menage(s, { lg: v('m-lang'), plus }); };
  const dessine = K.debounce(async () => { try { const d = await liste(); vue.innerHTML = d.svg(0); const n = $$('path,rect', vue).length; etat.textContent = d.pages.length > 1 ? 'La liste tient sur deux pages : retirez une tâche pour revenir à une seule.' : n ? 'La feuille est prête à imprimer.' : ''; } catch (e) { console.error(e); etat.textContent = 'La liste n’a pas pu se dessiner. Rechargez la page.'; } }, 160);
  f.addEventListener('input', dessine); f.addEventListener('change', dessine); f.addEventListener('submit', e => { e.preventDefault(); $('#b-pdf').click(); });
  $('#b-pdf').addEventListener('click', async e => { const b = e.currentTarget; b.setAttribute('aria-busy', 'true'); try { if (await K.download(await (await liste()).blob(), 'check-list-menage.pdf')) K.toast('Check-list téléchargée'); } catch (x) { K.toast('La liste n’a pas pu être fabriquée. Réessayez.', 'bad'); } b.removeAttribute('aria-busy'); });
  dessine();
})();
