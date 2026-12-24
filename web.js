/* web.js : affiche la version web d'un livret. Tout le contenu est dans l'adresse, après le # : le navigateur ne l'envoie à aucun serveur. */
(function () {
  'use strict';
  const { h, $ } = window.K, L = window.LIVRET, D = window.D, DD = window.DATA, main = $('#livret'), root = document.documentElement; let s, lg;
  const T = k => DD.t(DD.T[k], lg), ico = n => h('span.w-ico', { html: D.iconeSvg(n), 'aria-hidden': 'true' }), telOk = x => (x.match(/\d/g) || []).length >= 2;
  const tel = (x, c = 'w-tel') => telOk(x) ? h('a', { class: c, href: L.telHref(x) }, ico('tel'), h('span', x)) : h('span', { class: c }, x);
  const vo = n => n && n.vo ? h('small.w-vo', n.vo) : null, para = n => h('p', n.t.split('\n').flatMap((l, i) => i ? [h('br'), l] : [l]));
  const copie = v => { const b = h('button.w-copie', { type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(v); } catch (e) { const a = h('textarea', { style: 'position:fixed;opacity:0' }, v); document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (x) { /* rien */ } a.remove(); } b.textContent = T('copie'); setTimeout(() => { b.textContent = T('copier'); }, 1800); } }, T('copier')); return b; };
  const B = {
    titre: b => h('h3', b.t),
    texte: b => h('div.w-texte', vo(b), para(b)),
    chiffres: b => h('dl.w-chiffres', b.items.map(c => h('div', ico(c.ic), h('dt', c.label), h('dd', c.v)))),
    fiche: b => h('dl.w-fiche', b.rows.map(r => h('div', h('dt', ico(r.ic), r.label), h('dd', r.v, r.vo ? h('small.w-vo', r.vo) : null, r.plan ? h('a.w-lien', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.plan), target: '_blank', rel: 'noopener noreferrer' }, T('plan')) : null)))),
    cartes: b => h('div', { class: 'w-cartes' + (b.un ? ' un' : '') }, b.items.map(c => h('article', { class: c.fort ? 'fort' : '' }, h('h4', ico(c.ic), c.n), c.t ? h('p', c.t) : null, c.note ? h('div.w-note', vo(c.note), para(c.note)) : null, (c.codes || []).filter(Boolean).map(k => h('p', { class: 'w-code' + (k.masque ? ' masque' : '') }, h('span', k.label), h('b', k.v), k.masque ? null : copie(k.v)))))),
    phrases: b => h('ul', { class: 'w-phrases' + (b.un ? ' un' : '') }, b.items.map(c => h('li', ico(c.ic), h('span', c.t)))),
    puces: b => h('div', h('h3', b.titre), h('ul.w-puces', b.items.map(x => h('li', x)))),
    wifi: b => h('div.w-wifi', h('p', h('span', T('reseau')), h('b', b.ssid), copie(b.ssid)), b.ouvert ? h('p', h('b', T('sansMdp'))) : b.masque ? h('p', h('span', T('mdp')), h('em', T('surPlace'))) : h('p', h('span', T('mdp')), h('b.w-mono', b.pass), copie(b.pass)), b.ambigus.length ? h('small', T('ambigu') + ' : ' + b.ambigus.join(', ')) : null),
    tri: b => h('ul.w-tri', b.items.map(c => h('li', h('span.w-bac', { style: `--bac:${c.c}`, 'aria-hidden': 'true' }), h('div', h('b', c.cn), h('p', c.t), c.jour ? h('p.w-fort', c.jour) : null, c.ou ? h('p.w-fort', vo(c.ou), c.ou.t) : null)))),
    urg: b => h('div.w-urg', b.items.map((u, i) => h('a', { href: (u.num === '114' ? 'sms:' : 'tel:') + u.num, class: i ? '' : 'un', 'aria-label': `${T('appeler')} ${u.num}. ${u.t}` }, h('b', u.num), h('span', u.t)))),
    dire: b => h('div.w-dire', h('b', b.titre), h('p.w-adr', b.adr), b.rep ? h('p', b.rep) : null, h('p', b.t)),
    lieux: b => h('ul.w-lieux', b.items.map(c => h('li', ico(c.ic), h('div', h('b', c.nom || c.cat), h('small', [c.nom && c.cat, c.dist].filter(Boolean).join(', ')), c.txt ? h('p', vo(c.txt), c.txt.t) : null, c.tel ? tel(c.tel) : null)))),
    coches: b => h('div', h('h3', T('avantPartir')), h('ul.w-coches', b.items.map((x, i) => h('li', h('label', h('input', { type: 'checkbox', id: 'c' + i }), h('span', x))))))
  };
  const aller = id => { const e = document.getElementById('s-' + id); if (!e) return; e.open = true; e.scrollIntoView({ behavior: window.K.calm ? 'auto' : 'smooth', block: 'start' }); e.querySelector('summary').focus({ preventScroll: true }); };
  function rendre() {
    const st = window.style(s.style), p = window.palette(st, s.pal, s.coulA, s.coulC), on = D.sur(p.a), sombre = D.lum(p.ciel) < .2; root.lang = lg; document.title = L.nom(s) + ' : ' + T('livret').toLowerCase();
    Object.entries({ '--a': p.a, '--on': on, '--b': p.b, '--c': D.lisible(p.c, '#ffffff', 4.6), '--c2': p.c, '--ciel': p.ciel, '--papier': p.papier, '--astre': p.astre, '--titre': D.lisible(p.a, sombre ? D.mix(p.ciel, '#ffffff', .8) : p.ciel, 4.6), '--pol': st.police, '--fond': sombre ? D.mix(p.ciel, '#ffffff', .8) : p.ciel }).forEach(([k, v]) => root.style.setProperty(k, v)); root.dataset.style = st.id;
    const secs = L.sections(s, lg, { web: true }), m = L.mot(s, lg), rapide = ['wifi', 'arrivee', 'urgences', 'equip'].filter(k => secs.some(x => x.id === k)), vb = { mer: '0 268 595 440', montagne: '0 330 595 420', ville: '0 60 595 460', campagne: '0 320 595 440', midi: '104 280 387 470', neutre: '0 60 595 420' }[st.id];
    main.replaceChildren(...[s.web.marque ? h('p.w-apercu', 'Aperçu : ce livret n’est pas encore finalisé.') : null,
      h('header.w-tete', h('div.w-nom', s.lang.length > 1 ? h('div.w-langues', { role: 'group', 'aria-label': T('langue') }, s.lang.map(l => h('button', { type: 'button', lang: l, 'aria-pressed': String(l === lg), onclick: () => { lg = l; rendre(); const b = $(`.w-langues [lang=${l}]`); b && b.focus(); } }, DD.NOMS[l]))) : null, h('p.w-sur', T('livret')), h('h1', L.nom(s)), L.adresse(s) ? h('p.w-lieu', L.adresse(s)) : null), h('div.w-decor', { html: `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${D.svg(st.decor(p))}</svg>` })),
      h('nav.w-rapide', { 'aria-label': T('sommaire') }, rapide.map(k => { const x = secs.find(z => z.id === k); return h('button', { type: 'button', onclick: () => aller(k) }, ico(x.ic), h('span', x.titre)); })),
      h('div.w-corps', h('section.w-mot', h('h2', T('bienvenue')), vo(m), para(m), s.hotes ? h('p.w-signe', s.hotes) : null, s.tel ? h('div.w-contact', h('small', T('question')), tel(s.tel, 'w-gros')) : null, s.tel2 ? h('div.w-contact', h('small', T('secours') + (s.tel2nom ? ' : ' + s.tel2nom : '')), tel(s.tel2, 'w-gros')) : null),
        secs.map((x, i) => h('details.w-sec', { id: 's-' + x.id, open: i === 0 }, h('summary', ico(x.ic), h('h2', x.titre), h('i.w-plus', { 'aria-hidden': 'true' })), h('div.w-in', x.blocs.map(b => B[b.k] ? B[b.k](b) : null)))),
        h('section.w-fin', h('h2', T('merci')), h('p', DD.t(DD.AUREVOIR, lg)))),
      h('footer.w-pied', h('p', T('parHote')), h('a', { href: 'index.html' }, 'Livret d’Accueil Express'))].filter(Boolean));
  }
  const vide = txt => main.replaceChildren(h('div.w-vide', h('div', { html: D.iconeSvg('livre', 1.4), 'aria-hidden': 'true' }), h('h1', 'Ce lien de livret est incomplet'), h('p', txt), h('p', { lang: 'en' }, 'This link is incomplete. Please scan the QR code again or ask your host for the full link.'), h('p', h('a.k-btn', { href: 'creer.html' }, 'Je suis propriétaire : créer mon livret'))));
  async function lire() {
    const x = location.hash.slice(1); if (!x) return vide('Une partie de l’adresse s’est perdue en route. Scannez à nouveau le QR affiché dans le logement, ou demandez le lien complet à votre hôte.');
    try { s = L.decompact(await L.decoder(decodeURIComponent(x))); } catch (e) { return vide('Le lien a été coupé, sans doute lors d’un copier-coller. Scannez à nouveau le QR, ou demandez le lien complet à votre hôte.'); }
    const nav = (navigator.languages || [navigator.language || 'fr']).map(z => z.slice(0, 2).toLowerCase()); lg = nav.find(z => s.lang.includes(z)) || (s.lang.includes('en') ? 'en' : 'fr'); rendre();
  }
  addEventListener('hashchange', lire); lire();
})();
