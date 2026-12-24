/* outil-message.js : messages aux voyageurs en cinq langues */
(function () {
  'use strict';
  const { $, $$, h, toast } = window.K, D = window.DATA, f = $('#outil'), z = $('#message'), etat = $('#etat'), LOC = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES', de: 'de-DE', it: 'it-IT' };
  const TROU = { voyageur: ['[prénom]', '[name]', '[nombre]', '[Name]', '[nome]'], nom: ['[logement]', '[property]', '[alojamiento]', '[Unterkunft]', '[alloggio]'], date: ['[date]', '[date]', '[fecha]', '[Datum]', '[data]'], adresse: ['[adresse]', '[address]', '[dirección]', '[Adresse]', '[indirizzo]'], acces: ['[comment entrer]', '[how to get in]', '[cómo entrar]', '[Zugang]', '[come entrare]'], hote: ['[votre prénom]', '[your name]', '[su nombre]', '[Ihr Name]', '[il vostro nome]'] };
  const heure = (t, l) => { if (!t) return '…'; const [a, b] = t.split(':'); if (l === 'fr') return +a + '\u00a0h' + (b === '00' ? '' : '\u00a0' + b); if (l === 'en') return (+a % 12 || 12) + (b === '00' ? '' : ':' + b) + (+a < 12 ? ' am' : ' pm'); if (l === 'de') return +a + (b === '00' ? '' : ':' + b) + ' Uhr'; return +a + ':' + b; };
  let texte = ''; const maj = () => {
    const q = $('[name=msg]:checked').value, l = $('[name=lang]:checked').value, n = D.LG.indexOf(l), v = {}; $$('[data-m]', f).forEach(i => { v[i.dataset.m] = i.value.trim(); }); $$('[data-pour]', f).forEach(e => { e.hidden = !e.dataset.pour.split(' ').includes(q); });
    const val = { voyageur: v.voyageur, nom: v.nom, anom: v.nom ? D.a(v.nom) : '', date: v.date ? new Date(v.date + 'T12:00').toLocaleDateString(LOC[l], { weekday: 'long', day: 'numeric', month: 'long' }) : '', de: heure(v.de, l), avant: heure(v.avant, l), adresse: v.adresse, acces: v.acces, wifi: v.wifi, hote: v.hote, tel: v.tel };
    /* une ligne dont l'information facultative manque disparaît */
    const lignes = D.t(D.MSG[q].t, l).split('\n').filter(x => !(/\{wifi\}/.test(x) && !val.wifi) && !(/^\{tel\}$/.test(x) && !val.tel) && !(/\{adresse\}/.test(x) && !val.adresse && q === 'veille')); z.lang = l; z.replaceChildren(); let trous = 0; texte = '';
    lignes.join('\n').split(/(\{\w+\})/).forEach(m => { const k = (m.match(/^\{(\w+)\}$/) || [])[1]; if (!k) { z.append(m); texte += m; return; } if (val[k]) { z.append(val[k]); texte += val[k]; return; } const t = k === 'anom' ? 'à ' + TROU.nom[0] : (TROU[k] || ['…'])[n] || '…'; trous++; texte += t; z.append(h('mark', t)); });
    etat.textContent = trous ? `Il reste ${trous} information${trous > 1 ? 's' : ''} à remplir, en jaune.` : `Message complet : ${texte.length} caractères.`;
  };
  f.addEventListener('input', maj); f.addEventListener('change', maj); f.addEventListener('submit', e => e.preventDefault()); $$('[name=lang]').forEach(i => i.addEventListener('change', maj));
  $('#b-copier').addEventListener('click', async e => { const b = e.currentTarget; let ok = true; try { await navigator.clipboard.writeText(texte); } catch (x) { const s = getSelection(), r = document.createRange(); r.selectNodeContents(z); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch (y) { ok = false; } } if (ok) { b.textContent = 'Message copié'; b.classList.add('fait'); setTimeout(() => { b.textContent = 'Copier le message'; b.classList.remove('fait'); }, 2200); } else toast('Sélectionnez le texte puis copiez-le à la main.', 'bad'); });
  maj();
})();
