// En-tête, pied et balises communes à toutes les pages
export const esc = s => String(s).replace(/&(?!\w+;|#\d+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/* espaces insécables françaises dans le texte, jamais dans les balises */
export const fine = h => h.split(/(<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>|<[^>]+>)/).map((x, i) => i % 2 ? x : x.replace(/ ([:;!?»€%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (h|min|m|ans|mois|jours|langues)\b/g, '$1\u00a0$2').replace(/(\d) (\d{3})\b/g, '$1\u00a0$2').replace(/'/g, '’')).join('');
export const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M4 18.5 20 5l16 13.5V35H4Z" fill="#CF3B28"/><path d="M0 19.5 20 2.5l20 17-2.6 3.1L20 8 2.6 22.6Z" fill="#12483A"/><path d="M15 35V22a5 5 0 0 1 10 0v13Z" fill="#fff"/><g class="m-porte"><path d="M16 35V22.2a4 4 0 0 1 8 0V35Z" fill="#FFC43D"/><circle cx="21.8" cy="28" r="1" fill="#12483A"/></g></svg>`;
const NAV = [['exemple.html', 'Exemple'], ['outils.html', 'Outils gratuits'], ['guides.html', 'Guides'], ['aide.html', 'Aide']];
const pied = () => `<footer class="pied"><div class="dans"><div class="pied-g">
<div><a class="marque" href="index.html">${LOGO}<span>Livret d’Accueil Express</span></a><p>Le livret d’accueil de votre location, à imprimer et à scanner. Tout se fait dans votre navigateur : pas de compte, et vos codes ne nous sont jamais envoyés.</p></div>
<div><h2>Le livret</h2><ul><li><a href="creer.html">Créer mon livret</a></li><li><a href="exemple.html">Feuilleter un exemple</a></li><li><a href="index.html#prix">Prix</a></li><li><a href="retrouver.html">Retrouver mon livret</a></li><li><a href="aide.html">Aide</a></li></ul></div>
<div><h2>Gratuit</h2><ul><li><a href="outil-qr-wifi.html">Carte QR pour le wifi</a></li><li><a href="outil-menage.html">Check-list ménage</a></li><li><a href="outil-message-arrivee.html">Message d’arrivée</a></li><li><a href="guides.html">Tous les guides</a></li></ul></div>
<div><h2>Informations</h2><ul><li><a href="mentions-legales.html">Mentions légales</a></li><li><a href="cgv.html">Conditions de vente</a></li><li><a href="confidentialite.html">Confidentialité</a></li><li><a href="renoncer.html">Renoncer au contrat ici</a></li></ul></div></div>
<div class="pied-bas"><p>Service privé d’aide à la rédaction, sans lien avec l’administration ni avec les plateformes de réservation. Vous relisez votre livret et vous en restez responsable.</p></div></div></footer>`;
export function gabarit(p, c) {
  const css = ['assets/fonts/fonts.css', 'kit/kit.css', 'site.css', ...(p.css || [])], js = ['config.js', ...(p.avant || []), 'kit/kit.js', ...(p.js || [])], U = c.CONFIG.url, og = U ? U + '/og.png' : 'og.png', cache = !c.CONFIG.lancement || p.prive || p.fichier === '404.html', canon = U ? `\n<link rel="canonical" href="${U}/${p.fichier === 'index.html' ? '' : p.fichier}">` : '';
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.titre)}</title>${canon}
<meta name="description" content="${esc(p.desc)}">
${cache ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:type" content="${p.article ? 'article' : 'website'}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Livret d’Accueil Express">
<meta property="og:title" content="${esc(p.og || p.titre)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#BDE4F5">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/sansita-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<script src="kit/avant.js"></script>${css.map(f => `<link rel="stylesheet" href="${f}">`).join('\n')}
${(p.ld || []).map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body${p.classe ? ` class="${p.classe}"` : ''}${p.prive ? ' data-prive' : ''}>
<a class="saut" href="#contenu">Aller au contenu</a>
<header class="tete" data-header><div class="dans tete-in"><a class="marque" href="index.html" aria-label="Livret d’Accueil Express, accueil">${LOGO}<span>Livret d’Accueil Express</span></a>
<button class="burger" type="button" data-menu aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i><i></i><i></i></button>
<nav class="nav" id="menu" data-nav aria-label="Menu principal">${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}${p.fichier === 'creer.html' ? '' : '<a class="k-btn" href="creer.html">Créer mon livret</a>'}</nav></div></header>
<main id="contenu">
${fine(p.corps)}
</main>
${fine(pied())}
${js.map(f => `<script src="${f}"></script>`).join('\n')}
</body>
</html>
`;
}
/* bandeau de titre des pages intérieures */
export const tetePage = (h1, intro, deco = '', fil = '') => `<div class="page-tete"><div class="dans">${fil ? `<p class="fil-page">${fil}</p>` : ''}<h1 data-split>${h1}</h1><p class="intro">${intro}</p>${deco}</div></div>`;
export const faqLd = q => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: q.map(([a, b]) => ({ '@type': 'Question', name: a.replace(/<[^>]+>/g, ''), acceptedAnswer: { '@type': 'Answer', text: b.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() } })) });
export const faqHtml = q => `<div class="faq">${q.map(([a, b]) => `<details><summary>${a}</summary><div>${(/^<(p|ul|ol)/.test(b) ? b : `<p>${b}</p>`).replace(/<a href="([^"]+)">([^<]+)<\/a>/g, '<a href="$1" aria-label="$2">$2</a>')}</div></details>`).join('')}</div>`;
