# Livret d’Accueil Express

Site statique qui fabrique le livret d’accueil d’une location saisonnière : questionnaire, aperçu en direct, PDF (A4, A5, A5 à plier), affiche QR, cartes wifi, étiquettes, check-lists et version web. Tout se passe dans le navigateur, sans compte ni base de données.

## Lancer en local

    python3 -m http.server 8000

puis ouvrir http://localhost:8000. Les pages se servent telles quelles, il n’y a rien à installer.

## Modifier

- `data.js` : textes types en cinq langues. Ne jamais déplacer ni supprimer une ligne de `EQ`, `REGLES`, `DEPART` ou `INV` : leur numéro est écrit dans les liens web déjà imprimés. Ajouter à la fin.
- `modele.js` : réponses nettoyées, rubriques, liens web. `livret.js` : mise en page des PDF. `decors.js` et `dessin.js` : styles et icônes.
- `tools/src/*.mjs` : contenu des pages. Après une modification, relancer `node tools/build.mjs`, qui régénère les pages `.html` (sauf `livret.html`), les pages de l’exemple et les spécimens, puis `python3 tools/vignettes.py` pour les petites images. `tools/og.py` refait `og.png`.
- `glyphes/` : contours des polices de titre pour le PDF, fabriqués par `tools/glyphes.py`.

## Ouvrir le service

1. Remplir `editeur` et `mediateur` dans `config.js`. Les offres de `functions/_lib/offres.js` doivent garder les mêmes identifiants et prix.
2. `node tools/lancer.mjs https://mon-domaine.fr` : retire le noindex, écrit robots.txt et sitemap.xml, active le paiement. Lancer ensuite `node tools/build.mjs` : les liens, les QR de l’exemple et les données structurées prennent la nouvelle adresse. Après cela, `build.mjs` seul suffit pour toute modification de contenu.
3. Publier sur Cloudflare Pages avec le secret `STRIPE_SECRET_KEY`. Activer dans Stripe l’envoi des reçus par e-mail.
4. Avant la première vente : faire relire les CGV et y ajouter l’encadré réglementaire sur les garanties légales, adhérer à un médiateur de la consommation.
5. Demandes de renonciation : elles sont inscrites dans les métadonnées du paiement Stripe (`renonciation`). Les chercher chaque jour et rembourser depuis Stripe sous 14 jours.
