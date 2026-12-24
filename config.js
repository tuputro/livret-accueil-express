/* Réglages du site. Remplir editeur et mediateur avant l'ouverture, puis : node tools/lancer.mjs https://domaine.fr */
window.CONFIG = {
  id: 'livret-accueil-express', marque: 'Livret d’Accueil Express', url: '',
  lancement: false,
  b2c: true, mediateur: '',
  editeur: { nom: '', statut: '', siret: '', adresse: '', email: '', telephone: '', directeur: '' },
  hebergeur: { nom: 'GitHub, Inc.', adresse: '88 Colin P Kelly Jr St, San Francisco, CA 94107, États-Unis' },
  offres: [
    { id: 'complet', nom: 'Livret pour un logement', prix: 29, logements: 1, description: 'Tous les documents d’un logement, modifiables pendant 12 mois.' },
    { id: 'pack5', nom: 'Pack 5 logements', prix: 99, logements: 5, inclut: ['complet'], description: 'Tous les documents pour cinq logements différents, modifiables pendant 12 mois.' }
  ]
};
