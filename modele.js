/* modele.js : transforme les réponses en rubriques prêtes à dessiner (PDF) ou à afficher (web), et fabrique les liens web.
   Une même rubrique sert au livret A4, au livret A5 et à la version web. */
(function () {
  'use strict';
  const D = window.DATA, t = D.t, L = window.LIVRET = {};
  const str = (v, max = 4000) => (typeof v === 'string' || typeof v === 'number') ? String(v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').slice(0, max).trim() : '';
  const liste = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const choix = (v, o, d) => Object.prototype.hasOwnProperty.call(o, v) ? v : d;
  const STY = ['mer', 'montagne', 'ville', 'campagne', 'midi', 'neutre'];
  L.CADRE_STYLE = { mer: 'mer', montagne: 'montagne', ville: 'ville', campagne: 'campagne', sud: 'midi' };
  L.TYPES = { maison: 'Maison ou villa', appartement: 'Appartement ou studio', gite: 'Gîte', chambre: 'Chambre d’hôtes', chalet: 'Chalet', insolite: 'Cabane, roulotte, insolite' };

  /* réponses de départ */
  L.vide = () => ({ v: 1, id: '', nom: '', type: '', cadre: '', cap: 4, hotes: '', tel: '', tel2: '', tel2nom: '', adr: { rue: '', cp: '', ville: '' }, repere: '', mot: 'maison', motTxt: '', style: '', pal: 0, coulA: '', coulC: '', photo: null,
    arr: { de: '16:00', a: '20:00', mode: '', code: '', codeImm: '', txt: '', park: '', parkTxt: '' }, dep: { avant: '10:00', taches: null, rendre: '', txt: '' }, calme: { de: '22:00', a: '08:00' },
    wifi: { a: true, ssid: '', pass: '', sec: 'WPA', cache: false, box: '' }, eq: null, eqTxt: {}, regles: null, reglesTxt: '', animaux: '', animTxt: '', tri: null, triTxt: '',
    enf: { a: false, eq: [], reg: [], txt: '' }, pisc: { a: false, disp: '', de: '09:00', fin: '21:00', prof: '', code: '', txt: '' },
    sec: { gaz: false, co: false, eau: '', elec: '', gazOu: '', ext: '', pharma: '', defib: '' }, urg: [], lieux: [], transp: [], inv: { a: false, q: {} }, lang: ['fr', 'en'], trad: {}, web: { a: true, wifi: false, codes: false } });

  /* réglages proposés selon le type et le cadre */
  L.conseils = s => {
    const c = s.cadre, T = s.type, appt = T === 'appartement', ch = T === 'chambre';
    const eq = ch ? ['chauffage', 'eauchaude', 'douche', 'wc', 'sechecheveux', 'bouilloire'] : ['four', appt ? 'induction' : 'induction', 'microondes', 'lavevaisselle', 'frigo', 'capsules', 'lavelinge', 'chauffage', 'eauchaude', 'tv', 'volets', 'wc', 'tableau'];
    if (T === 'insolite') ['four', 'lavevaisselle', 'lavelinge', 'microondes'].forEach(z => eq.includes(z) && eq.splice(eq.indexOf(z), 1));
    if (!ch && !appt && T !== 'insolite') eq.push('barbecue', 'salonjardin'); if (c === 'montagne') { eq.push('localski'); if (T === 'chalet') eq.push('poele'); } if (c === 'sud') eq.push('clim'); if (appt && c === 'ville') eq.push('ascenseur');
    const rg = ['nonfumeur', 'fetes', 'nombre', 'energie', 'casse']; if (c === 'mer') rg.push('sable'); if (c === 'montagne') rg.push('ski'); if (c === 'sud') rg.push('feu', 'eau'); if (c === 'campagne') rg.push('portail'); if (appt) rg.push('voisins', 'parties'); if (ch) rg.push('petitdej');
    const dp = ch ? ['chauffage', 'lumieres', 'fenetres', 'serviettes', 'oublis'] : ['vaisselle', 'frigo', 'poubelles', 'draps', 'serviettes', 'chauffage', 'lumieres', 'fenetres', 'oublis']; if (eq.includes('barbecue')) dp.push('barbecue');
    const tri = ch ? [] : [{ quoi: 'emballages', coul: 'jaune', ou: '', jour: '' }, { quoi: 'verre', coul: 'vert', ou: '', jour: '' }, { quoi: 'ordures', coul: 'gris', ou: '', jour: '' }, { quoi: 'bio', coul: 'marron', ou: '', jour: '' }];
    return { eq, regles: rg, taches: dp, tri };
  };

  /* remet n'importe quel objet (fichier importé, lien web) dans la forme attendue, sans jamais planter */
  L.norm = z => {
    z = obj(z); const b = L.vide(), s = L.vide(), heure = (v, d) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : v === '' ? '' : d;
    ['id', 'hotes', 'tel', 'tel2', 'tel2nom', 'repere', 'motTxt', 'reglesTxt', 'animTxt', 'triTxt'].forEach(k => s[k] = str(z[k])); s.nom = str(z.nom, 120);
    s.type = choix(z.type, L.TYPES, ''); s.cadre = choix(z.cadre, D.AUTOUR, ''); s.cap = Math.max(1, Math.min(30, Math.round(+z.cap) || 4)); s.mot = z.mot === 'perso' ? 'perso' : choix(z.mot, D.MOTS, 'maison');
    const A = obj(z.adr); s.adr = { rue: str(A.rue, 160), cp: str(A.cp, 10), ville: str(A.ville, 80) };
    s.style = STY.includes(z.style) ? z.style : L.CADRE_STYLE[s.cadre] || 'mer'; s.pal = Math.max(0, Math.min(3, +z.pal | 0)); const hx = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : ''; s.coulA = hx(z.coulA); s.coulC = hx(z.coulC);
    const P = obj(z.photo); s.photo = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(P.src || '') && +P.w > 0 && +P.h > 0 ? { src: P.src, w: +P.w, h: +P.h, f: Math.max(0, Math.min(100, P.f === undefined ? 50 : +P.f || 0)) } : null;
    const a = obj(z.arr); s.arr = { de: heure(a.de, b.arr.de), a: heure(a.a, ''), mode: choix(a.mode, D.CLES, ''), code: str(a.code, 40), codeImm: str(a.codeImm, 40), txt: str(a.txt), park: choix(a.park, D.PARK, ''), parkTxt: str(a.parkTxt) };
    const ids = (v, src, d) => Array.isArray(v) ? src.filter(o => v.includes(o.id)).map(o => o.id) : d, con = L.conseils(s), dd = obj(z.dep);
    s.dep = { avant: heure(dd.avant, b.dep.avant), taches: ids(dd.taches, D.DEPART, con.taches), rendre: choix(dd.rendre, D.RENDRE, ''), txt: str(dd.txt) };
    if (!s.dep.rendre && s.arr.mode) s.dep.rendre = { remise: 'main', boite: 'boite', clavier: 'rien', connectee: 'rien', voisin: 'voisin' }[s.arr.mode];
    const c = obj(z.calme); s.calme = { de: heure(c.de, b.calme.de), a: heure(c.a, b.calme.a) };
    const w = obj(z.wifi); s.wifi = { a: w.a !== false, ssid: typeof w.ssid === 'string' ? w.ssid.slice(0, 64) : '', pass: typeof w.pass === 'string' ? w.pass.slice(0, 90) : '', sec: ['WPA', 'WEP', 'nopass'].includes(w.sec) ? w.sec : 'WPA', cache: w.cache === true, box: str(w.box) };
    s.eq = ids(z.eq, D.EQ, con.eq); s.eqTxt = {}; const et = obj(z.eqTxt); D.EQ.forEach(q => { const v = str(et[q.id]); if (v) s.eqTxt[q.id] = v; });
    s.regles = ids(z.regles, D.REGLES, con.regles); s.animaux = choix(z.animaux, { oui: 1, non: 1, demande: 1 }, '');
    const lig = (v, f) => liste(v).slice(0, 40).map((r, n) => Object.assign(f(obj(r)), { id: str(obj(r).id, 12) || 'l' + n }));
    s.tri = (Array.isArray(z.tri) ? lig(z.tri, r => ({ quoi: choix(r.quoi, D.TRI, 'ordures'), coul: choix(r.coul, D.COUL, D.TRI[choix(r.quoi, D.TRI, 'ordures')].c), ou: str(r.ou), jour: /^[0-6]$/.test(String(r.jour)) ? String(r.jour) : '' })) : con.tri.map((r, n) => Object.assign({ id: 't' + n }, r)));
    const e = obj(z.enf); s.enf = { a: e.a === true, eq: Object.keys(D.ENFANTS).filter(k => liste(e.eq).includes(k)), reg: ['surv', 'rue', 'eau', 'produits'].filter(k => liste(e.reg).includes(k)), txt: str(e.txt) };
    const p = obj(z.pisc); s.pisc = { a: p.a === true, disp: choix(p.disp, D.PISC.disp, ''), de: heure(p.de, b.pisc.de), fin: heure(p.fin, b.pisc.fin), prof: str(p.prof, 40), code: str(p.code, 40), txt: str(p.txt) };
    const x = obj(z.sec); s.sec = { gaz: x.gaz === true, co: x.co === true }; ['eau', 'elec', 'gazOu', 'ext', 'pharma', 'defib'].forEach(k => s.sec[k] = str(x[k]));
    s.urg = lig(z.urg, r => ({ quoi: choix(r.quoi, D.LOCAL, 'medecin'), nom: str(r.nom, 160), tel: str(r.tel, 40) })).filter(r => r.nom || r.tel);
    s.lieux = lig(z.lieux, r => ({ quoi: choix(r.quoi, D.LIEUX, 'autre'), nom: str(r.nom, 160), min: Math.max(0, Math.min(600, Math.round(+r.min) || 0)), par: ['pied', 'velo', 'voit'].includes(r.par) ? r.par : 'pied', tel: str(r.tel, 40), txt: str(r.txt) })).filter(r => r.nom || r.txt);
    s.transp = lig(z.transp, r => ({ quoi: choix(r.quoi, D.TRANSP, 'bus'), nom: str(r.nom, 160), txt: str(r.txt), tel: str(r.tel, 40) })).filter(r => r.nom || r.txt);
    const I = obj(z.inv), q = obj(I.q); s.inv = { a: I.a === true, q: {} }; D.INV.forEach(o => { if (q[o.id] !== undefined) s.inv.q[o.id] = Math.max(0, Math.min(200, Math.round(+q[o.id]) || 0)); });
    s.lang = D.LG.filter(l => l === 'fr' || liste(z.lang).includes(l)); s.trad = {}; const T = obj(z.trad); D.LG.slice(1).forEach(l => { const m = obj(T[l]); s.trad[l] = {}; Object.keys(m).slice(0, 400).forEach(k => { const v = obj(m[k]); if (/^[\w.]{1,40}$/.test(k) && str(v.t)) s.trad[l][k] = { o: str(v.o), t: str(v.t) }; }); });
    const W = obj(z.web); s.web = { a: W.a !== false, wifi: W.wifi === true, codes: W.codes === true, sans: liste(W.sans).filter(k => typeof k === 'string').slice(0, 8), marque: W.marque === true };
    return s;
  };

  /* ---------- textes libres : jamais traduits en silence ---------- */
  L.libres = s => {
    const o = [], add = (k, ou, v) => v && o.push({ k, ou, v });
    if (s.mot === 'perso') add('mot', 'Mot de bienvenue', s.motTxt); add('repere', 'Repère pour trouver', s.repere); add('arr', 'Précisions pour entrer', s.arr.txt); add('park', 'Stationnement', s.arr.parkTxt); if (s.wifi.a) add('box', 'Place de la box', s.wifi.box);
    D.EQ.forEach(q => s.eq.includes(q.id) && add('eq.' + q.id, q.n[0], s.eqTxt[q.id])); add('regles', 'Vos règles en plus', s.reglesTxt); if (s.animaux && s.animaux !== 'non') add('anim', 'Animaux', s.animTxt); s.tri.forEach(r => add('tri.' + r.id, 'Tri : ' + D.TRI[r.quoi].label.toLowerCase(), r.ou)); add('tri', 'Tri, à savoir', s.triTxt);
    if (s.enf.a) add('enf', 'Enfants', s.enf.txt); if (s.pisc.a) { add('pisc', 'Piscine', s.pisc.txt); add('prof', 'Profondeur du bassin', /[a-zà-ÿ]{2}/i.test(s.pisc.prof) ? s.pisc.prof : ''); }
    [['eau', 'Coupure d’eau'], ['elec', 'Tableau électrique'], ['gazOu', 'Robinet de gaz'], ['ext', 'Extincteur'], ['pharma', 'Trousse de secours'], ['defib', 'Défibrillateur']].forEach(([k, n]) => (k !== 'gazOu' || s.sec.gaz) && add('sec.' + k, n, s.sec[k]));
    s.lieux.forEach(r => add('lieu.' + r.id, r.nom || t(D.LIEUX[r.quoi], 'fr'), r.txt)); s.transp.forEach(r => add('tr.' + r.id, r.nom || t(D.TRANSP[r.quoi], 'fr'), r.txt)); add('dep', 'Départ', s.dep.txt); return o;
  };
  /* état d'une traduction : fait | vieux (le français a changé) | manque */
  L.etat = (s, lg, l) => { const m = (s.trad[lg] || {})[l.k]; return !m || !m.t ? 'manque' : m.o !== l.v ? 'vieux' : 'fait'; };
  L.aTraduire = (s, lg) => lg === 'fr' ? [] : L.libres(s).filter(l => L.etat(s, lg, l) !== 'fait');
  const lib = (s, k, v, lg) => { if (!v) return null; if (lg === 'fr') return { t: v }; const m = (s.trad[lg] || {})[k]; return m && m.t && (m.o === v || !m.o) ? { t: m.t } : { t: v, vo: t(D.T.enVO, lg) }; };

  L.heure = (h, lg) => { if (!h) return ''; const [a, b] = h.split(':'); if (lg === 'fr') return +a + '\u00a0h' + (b === '00' ? '' : '\u00a0' + b); if (lg === 'en') { const n = +a % 12 || 12; return n + (b === '00' ? '' : ':' + b) + (+a < 12 ? ' am' : ' pm'); } if (lg === 'de') return a.replace(/^0/, '') + (b === '00' ? '' : ':' + b) + '\u00a0Uhr'; return a.replace(/^0/, '') + ':' + b; };
  L.adresse = s => [s.adr.rue, [s.adr.cp, s.adr.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  L.nom = s => s.nom || 'Votre logement';
  L.telHref = x => 'tel:' + x.replace(/[^\d+]/g, '');
  /* contenu d'un QR wifi : \ ; , " : sont échappés. Pas de guillemets autour des noms hexadécimaux (« 1234 ») : seules de très vieilles
     applications en ont besoin, alors que certains téléphones prendraient les guillemets pour une partie du mot de passe. */
  L.wifiQr = w => { const e = v => String(v).replace(/([\\;,":])/g, '\\$1'); return `WIFI:T:${w.sec};S:${e(w.ssid)};${w.sec === 'nopass' ? '' : `P:${e(w.pass)};`}${w.cache ? 'H:true;' : ''};`; };
  L.ambigus = (p, lg) => [['0', 'car0'], ['O', 'carO'], ['l', 'carl'], ['I', 'carI'], ['1', 'car1']].filter(([c]) => p.includes(c)).map(([, k]) => t(D.T[k], lg));

  /* ---------- rubriques ---------- */
  L.sections = (s, lg, o = {}) => {
    const T = k => t(D.T[k], lg), web = !!o.web, sans = k => web && s.web.sans && s.web.sans.includes(k), S = [], f = (k, v) => lib(s, k, v, lg), H = h => L.heure(h, lg), txt = z => z ? [{ k: 'texte', t: z.t, vo: z.vo }] : [];
    const add = (id, ic, blocs) => { blocs = blocs.filter(Boolean); if (blocs.length) S.push({ id, ic, titre: T(id), blocs }); };
    const secret = (label, v, ok) => v ? { label, v: web && !ok ? T('surPlace') : v, code: !(web && !ok), masque: web && !ok } : null;
    /* arrivée */
    { const a = s.arr, B = [{ k: 'chiffres', items: [a.de && { ic: 'horloge', label: T('des'), v: H(a.de) }, a.a && { ic: 'lune', label: T('jusqua'), v: H(a.a) }, { ic: 'groupe', label: T('capacite'), v: String(s.cap) }].filter(Boolean) }];
      const adr = L.adresse(s), rep = f('repere', s.repere), rows = [adr && { ic: 'lieu', label: T('adresse'), v: adr, plan: adr }, rep && { ic: 'maison', label: T('repere'), v: rep.t, vo: rep.vo }].filter(Boolean); if (rows.length) B.push({ k: 'fiche', rows });
      if (a.mode) { const g = [secret(T('code'), ['boite', 'clavier'].includes(a.mode) && a.code, s.web.codes), secret(T('codeImm'), a.codeImm, s.web.codes)].filter(Boolean); B.push({ k: 'cartes', un: true, items: [{ ic: D.CLES[a.mode].ic, n: T('cles'), t: t(D.CLES[a.mode].t, lg), note: f('arr', a.txt), codes: g }] }); } else if (a.txt || a.codeImm) B.push({ k: 'cartes', un: true, items: [{ ic: 'cle', n: T('cles'), t: '', note: f('arr', a.txt), codes: [secret(T('codeImm'), a.codeImm, s.web.codes)].filter(Boolean) }] });
      if (a.park || a.parkTxt) B.push({ k: 'cartes', un: true, items: [{ ic: 'voiture', n: T('parking'), t: a.park ? t(D.PARK[a.park].t, lg) : '', note: f('park', a.parkTxt) }] }); add('arrivee', 'cle', B); }
    /* wifi */
    if (s.wifi.a && s.wifi.ssid) { const w = s.wifi, vu = !web || s.web.wifi; add('wifi', 'wifi', [{ k: 'wifi', ssid: w.ssid, pass: w.sec === 'nopass' ? '' : vu ? w.pass : '', ouvert: w.sec === 'nopass', masque: !vu && w.sec !== 'nopass', qr: vu ? L.wifiQr(w) : '', ambigus: vu && w.sec !== 'nopass' ? L.ambigus(w.pass, lg) : [] }, { k: 'phrases', un: true, items: [{ ic: 'outil', t: T('wifiPanne') }] }, s.wifi.box && { k: 'fiche', rows: [{ ic: 'wifi', label: T('box'), v: f('box', w.box).t, vo: f('box', w.box).vo }] }]); }
    /* équipements par famille */
    { const B = []; Object.keys(D.FAM).forEach(fm => { const q = D.EQ.filter(e => e.fam === fm && s.eq.includes(e.id)); if (!q.length) return; B.push({ k: 'titre', t: t(D.FAM[fm], lg) }, { k: 'cartes', items: q.map(e => ({ id: e.id, ic: e.ic, n: t(e.n, lg), t: t(e.t, lg), note: sans('eqTxt') ? null : f('eq.' + e.id, s.eqTxt[e.id]) })) }); }); add('equip', 'plaque', B); }
    /* règles */
    { const it = [], cal = s.calme.de && s.calme.a && { k: 'chiffres', large: true, items: [{ ic: 'lune', label: T('calme'), v: `${H(s.calme.de)} – ${H(s.calme.a)}` }] }; D.REGLES.forEach(r => s.regles.includes(r.id) && it.push({ ic: r.ic, t: t(r.t, lg) })); add('regles', 'maison', [cal, it.length && { k: 'phrases', items: it }, ...txt(f('regles', s.reglesTxt))]); }
    if (s.animaux) add('animaux', 'patte', [{ k: 'phrases', un: true, items: [{ ic: 'patte', t: t(D.ANIMAUX[s.animaux], lg) }, s.animaux !== 'non' && { ic: 'liste', t: t(D.ANIMAUX.regles, lg) }].filter(Boolean) }, ...(s.animaux !== 'non' ? txt(f('anim', s.animTxt)) : [])]);
    if (s.tri.length) add('tri', 'tri', [{ k: 'tri', items: s.tri.map(r => ({ c: D.COUL[r.coul][0], cn: t(D.COUL[r.coul][2], lg), t: t(D.TRI[r.quoi].t, lg), ou: f('tri.' + r.id, r.ou), jour: r.jour === '' ? '' : T('jour') + (lg === 'fr' ? '\u00a0' : '') + ': ' + (lg === 'en' || lg === 'de' ? t(D.JOURS[+r.jour], lg) : t(D.JOURS[+r.jour], lg).toLowerCase()) })) }, s.tri.some(r => r.jour !== '') && { k: 'phrases', un: true, items: [{ ic: 'poubelle', t: t(D.TRI_AIDE, lg) }] }, ...txt(f('tri', s.triTxt))]);
    if (s.enf.a) add('enfants', 'enfant', [s.enf.eq.length && { k: 'puces', titre: t(D.ENF_T.dispo, lg), items: s.enf.eq.map(k => t(D.ENFANTS[k], lg)) }, s.enf.reg.length && { k: 'phrases', items: s.enf.reg.map(k => ({ ic: { surv: 'alerte', rue: 'voiture', eau: 'eau', produits: 'cadenas' }[k], t: t(D.ENF_T[k].t, lg) })) }, ...txt(f('enf', s.enf.txt))]);
    if (s.pisc.a) { const p = s.pisc, ch = [p.de && p.fin && { ic: 'horloge', label: T('horaires'), v: H(p.de) + ' – ' + H(p.fin) }, p.prof && { ic: 'eau', label: T('profondeur'), v: (f('prof', p.prof) || {}).t || p.prof }].filter(Boolean), cd = secret(T('codePiscine'), p.code, s.web.codes);
      add('piscine', 'piscine', [ch.length && { k: 'chiffres', items: ch }, p.disp && { k: 'cartes', un: true, items: [{ ic: 'alerte', n: T('securite'), t: t(D.PISC.disp[p.disp].t, lg), codes: cd ? [cd] : [], fort: true }] }, { k: 'phrases', items: D.PISC.regles.map(([ic, x]) => ({ ic, t: t(x, lg) })) }, ...txt(f('pisc', p.txt))]); }
    if (s.lieux.length && !sans('lieux')) add('adresses', 'coeur', [{ k: 'lieux', items: s.lieux.map(r => ({ ic: D.LIEUX_IC[r.quoi], cat: t(D.LIEUX[r.quoi], lg), nom: r.nom, dist: r.min ? T({ pied: 'pied', velo: 'veloMin', voit: 'voitMin' }[r.par]).replace('{n}', r.min) : '', tel: r.tel, txt: sans('lieuxTxt') ? null : f('lieu.' + r.id, r.txt) })) }]);
    if (s.transp.length) add('bouger', 'train', [{ k: 'lieux', items: s.transp.map(r => ({ ic: D.TRANSP_IC[r.quoi], cat: t(D.TRANSP[r.quoi], lg), nom: r.nom, dist: '', tel: r.tel, txt: f('tr.' + r.id, r.txt) })) }]);
    if (s.cadre) add('autour', D.AUTOUR[s.cadre][0], [{ k: 'phrases', un: true, items: [{ ic: D.AUTOUR[s.cadre][0], t: t(D.AUTOUR[s.cadre][1], lg) }] }]);
    /* sécurité */
    { const x = s.sec, feu = s.eq.some(k => ['poele', 'cheminee'].includes(k)), gaz = x.gaz || s.eq.includes('gaz'), co = x.co || feu || gaz, k = ['incendie', 'fumee', co && 'co', gaz && 'gaz'].filter(Boolean), rows = [['elec', 'disjoncteur', 'elec'], ['eau', 'eau', 'eau'], gaz && ['gazOu', 'feu', 'gaz']].filter(Boolean).filter(r => x[r[0]]).map(([a, ic, n]) => { const v = f('sec.' + a, x[a]); return { ic, label: T(n), v: v.t, vo: v.vo }; }), r2 = [['ext', 'outil', 'extincteur'], ['pharma', 'croix', 'pharma']].filter(r => x[r[0]]).map(([a, ic, n]) => { const v = f('sec.' + a, x[a]); return { ic, label: T(n), v: v.t, vo: v.vo }; });
      add('securite', 'fumee', [{ k: 'cartes', items: k.map(z => ({ ic: D.SECU[z].ic, n: t(D.SECU[z].n, lg), t: t(D.SECU[z].t, lg), fort: z === 'incendie' || z === 'co' })) }, (rows.length + r2.length) && { k: 'titre', t: rows.length ? T('coupures') : T('ou') }, (rows.length + r2.length) && { k: 'fiche', rows: [...rows, ...r2] }]); }
    /* urgences */
    { const n = D.URG.filter(u => u[0] !== '196' || s.cadre === 'mer').map(u => ({ num: u[0], t: t(u[1], lg) })), loc = s.urg.map(r => ({ ic: D.LOCAL_IC[r.quoi], cat: t(D.LOCAL[r.quoi], lg), nom: r.nom, tel: r.tel })), df = f('sec.defib', s.sec.defib);
      add('urgences', 'tel', [{ k: 'urg', items: n }, { k: 'dire', titre: T('vousEtes'), adr: [L.nom(s), L.adresse(s)].filter(Boolean).join(', '), rep: s.repere, tel: s.tel, t: t(D.URG_DIRE, lg) }, loc.length && { k: 'titre', t: T('local') }, loc.length && { k: 'lieux', items: loc, serre: true }, df && { k: 'fiche', rows: [{ ic: 'coeur', label: T('defib'), v: df.t, vo: df.vo }] }]); }
    /* départ */
    { const p = s.dep, B = [{ k: 'chiffres', items: [p.avant && { ic: 'horloge', label: T('avant'), v: H(p.avant) }].filter(Boolean) }]; if (!B[0].items.length) B.pop(); if (p.taches.length) B.push({ k: 'coches', items: D.DEPART.filter(z => p.taches.includes(z.id)).map(z => t(z.t, lg)) }); if (p.rendre) B.push({ k: 'cartes', un: true, items: [{ ic: 'cle', n: T('consigneDepart'), t: t(D.RENDRE[p.rendre].t, lg) }] }); add('depart', 'valise', [...B, ...txt(f('dep', p.txt))]); }
    if (s.inv.a && !web) { const P = Object.keys(D.PIECES).map(k => ({ n: t(D.PIECES[k], lg), items: D.INV.filter(z => z.p === k).map(z => [t(z.n, lg), L.qte(s, z)]).filter(z => z[1] > 0) })).filter(z => z.items.length); if (P.length) add('inventaire', 'liste', [{ k: 'phrases', un: true, items: [{ ic: 'liste', t: T('invAide') }] }, { k: 'inv', pieces: P }]); }
    return S;
  };
  L.qte = (s, z) => s.inv.q[z.id] !== undefined ? s.inv.q[z.id] : z.p === 'dehors' && ['appartement', 'chambre'].includes(s.type) ? 0 : z.q(s.cap);
  L.mot = (s, lg) => s.mot === 'perso' && s.motTxt ? lib(s, 'mot', s.motTxt, lg) : { t: t((D.MOTS[s.mot] || D.MOTS.maison).t, lg).replace('{nom}', () => L.nom(s)).replace('{anom}', () => s.nom ? D.a(s.nom) : 'ici') };

  /* ---------- version web : tout tient dans le lien ---------- */
  const code = (l, ids) => l.map((o, n) => ids.includes(o.id) ? n.toString(36).padStart(2, '0') : '').join(''), decode = (l, c) => (String(c || '').match(/../g) || []).map(z => (l[parseInt(z, 36)] || {}).id).filter(Boolean);
  const net = o => { if (Array.isArray(o)) { const a = o.map(net); while (a.length && (a[a.length - 1] === undefined || a[a.length - 1] === '' || a[a.length - 1] === 0)) a.pop(); return a.map(v => v === undefined ? 0 : v); } return o === null || o === false ? 0 : o === true ? 1 : o; };
  L.compact = (s, sans = [], marque) => {
    const c = s.web.codes, w = s.web.wifi, no = k => sans.includes(k), tr = {}; s.lang.slice(1).forEach(l => { const ls = L.libres(s).filter(z => L.etat(s, l, z) === 'fait' && !(no('eqTxt') && z.k.startsWith('eq.')) && !(no('lieuxTxt') && z.k.startsWith('lieu.')) && !(no('lieux') && z.k.startsWith('lieu.'))); if (ls.length) tr[l] = Object.fromEntries(ls.map(z => [z.k, s.trad[l][z.k].t])); });
    return net([2, s.nom, s.type, s.cadre, s.cap, s.hotes, s.tel, s.tel2, s.tel2nom, [s.adr.rue, s.adr.cp, s.adr.ville], s.repere, s.mot, s.mot === 'perso' ? s.motTxt : '', [s.style, s.pal, s.coulA, s.coulC],
      [s.arr.de, s.arr.a, s.arr.mode, c ? s.arr.code : s.arr.code ? '*' : '', c ? s.arr.codeImm : s.arr.codeImm ? '*' : '', s.arr.txt, s.arr.park, s.arr.parkTxt], [s.dep.avant, code(D.DEPART, s.dep.taches), s.dep.rendre, s.dep.txt], [s.calme.de, s.calme.a],
      s.wifi.a && s.wifi.ssid ? [s.wifi.ssid, w ? s.wifi.pass : '', s.wifi.sec, s.wifi.cache, s.wifi.box] : 0, code(D.EQ, s.eq), no('eqTxt') ? 0 : Object.entries(s.eqTxt).filter(([k]) => s.eq.includes(k)).map(([k, v]) => [D.EQ.findIndex(q => q.id === k), v]), code(D.REGLES, s.regles), s.reglesTxt, s.animaux, s.animaux === 'non' ? '' : s.animTxt,
      s.tri.map(r => [r.quoi, r.coul, r.jour, r.ou, r.id]), s.triTxt, s.enf.a ? [s.enf.eq, s.enf.reg, s.enf.txt] : 0, s.pisc.a ? [s.pisc.disp, s.pisc.de, s.pisc.fin, s.pisc.prof, c ? s.pisc.code : s.pisc.code ? '*' : '', s.pisc.txt] : 0, [s.sec.gaz, s.sec.co, s.sec.eau, s.sec.elec, s.sec.gazOu, s.sec.ext, s.sec.pharma, s.sec.defib],
      s.urg.map(r => [r.quoi, r.nom, r.tel]), no('lieux') ? 0 : s.lieux.map(r => [r.quoi, r.nom, r.min, r.par, r.tel, no('lieuxTxt') ? '' : r.txt, r.id]), s.transp.map(r => [r.quoi, r.nom, r.txt, r.tel, r.id]), s.lang.slice(1).join(''), Object.keys(tr).length ? tr : 0, [w, c, sans.join(' '), !!marque]]);
  };
  L.decompact = a => {
    if (!Array.isArray(a) || a[0] !== 2) throw new Error('version'); const g = (z, n) => Array.isArray(z) ? z[n] === 0 ? '' : z[n] : undefined, ar = z => Array.isArray(z) ? z : [], S = z => z === 0 || z == null ? '' : z;
    const [, nom, type, cadre, cap, hotes, tel, tel2, tel2nom, adr, repere, mot, motTxt, st, arr, dep, cal, wi, eq, eqT, rg, rgT, an, anT, tri, triT, enf, pi, se, ur, li, tr, lg, trad, w] = a.map((z, n) => n < 9 || [10, 11, 12, 18, 20, 21, 22, 23, 25, 32].includes(n) ? S(z) : z);
    const z = { nom, type, cadre, cap, hotes, tel, tel2, tel2nom, adr: { rue: g(adr, 0), cp: g(adr, 1), ville: g(adr, 2) }, repere, mot, motTxt, style: g(st, 0), pal: g(st, 1) || 0, coulA: g(st, 2), coulC: g(st, 3), arr: { de: g(arr, 0) || '', a: g(arr, 1) || '', mode: g(arr, 2), code: g(arr, 3), codeImm: g(arr, 4), txt: g(arr, 5), park: g(arr, 6), parkTxt: g(arr, 7) }, dep: { avant: g(dep, 0) || '', taches: decode(D.DEPART, g(dep, 1)), rendre: g(dep, 2), txt: g(dep, 3) }, calme: { de: g(cal, 0) || '', a: g(cal, 1) || '' }, wifi: { a: !!wi, ssid: g(wi, 0) || '', pass: g(wi, 1) || '', sec: g(wi, 2), cache: !!g(wi, 3), box: g(wi, 4) }, eq: decode(D.EQ, eq), eqTxt: Object.fromEntries(ar(eqT).filter(e => Array.isArray(e) && D.EQ[e[0]]).map(e => [D.EQ[e[0]].id, e[1]])), regles: decode(D.REGLES, rg), reglesTxt: rgT, animaux: an, animTxt: anT,
      tri: ar(tri).map(r => ({ quoi: g(r, 0), coul: g(r, 1), jour: r[2] === 0 ? '' : r[2], ou: g(r, 3), id: g(r, 4) })), triTxt: triT, enf: enf ? { a: true, eq: ar(enf[0]), reg: ar(enf[1]), txt: g(enf, 2) } : {}, pisc: pi ? { a: true, disp: g(pi, 0), de: g(pi, 1) || '', fin: g(pi, 2) || '', prof: g(pi, 3), code: g(pi, 4), txt: g(pi, 5) } : {}, sec: { gaz: !!g(se, 0), co: !!g(se, 1), eau: g(se, 2), elec: g(se, 3), gazOu: g(se, 4), ext: g(se, 5), pharma: g(se, 6), defib: g(se, 7) },
      urg: ar(ur).map(r => ({ quoi: g(r, 0), nom: g(r, 1), tel: g(r, 2) })), lieux: ar(li).map(r => ({ quoi: g(r, 0), nom: g(r, 1), min: r[2] || 0, par: g(r, 3), tel: g(r, 4), txt: g(r, 5), id: g(r, 6) })), transp: ar(tr).map(r => ({ quoi: g(r, 0), nom: g(r, 1), txt: g(r, 2), tel: g(r, 3), id: g(r, 4) })), lang: ['fr', ...(String(lg).match(/../g) || [])], trad: {}, web: { a: true, wifi: !!g(w, 0), codes: !!g(w, 1), sans: String(g(w, 2) || '').split(' ').filter(Boolean), marque: !!g(w, 3) } };
    if (trad && typeof trad === 'object') Object.keys(trad).forEach(l => { z.trad[l] = {}; const m = trad[l]; if (m && typeof m === 'object') Object.keys(m).forEach(k => z.trad[l][k] = { o: '', t: m[k] }); }); return L.norm(z);
  };
  /* octets <-> base64 pour adresse web */
  const b64 = u => { let b = ''; for (let i = 0; i < u.length; i += 8192) b += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, un64 = x => { const b = atob(x.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  /* dans le QR, les octets passent en « base 41 » : ces caractères-là prennent 5,5 bits au lieu de 8, le QR est un quart plus petit. Z final : certains lecteurs mangent la ponctuation */
  const A41 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$*+-.', e41 = u => { let o = ''; for (let i = 0; i < u.length; i += 2) { const p = i + 1 < u.length, n = p ? u[i] * 256 + u[i + 1] : u[i]; o += A41[n % 41] + A41[(n / 41 | 0) % 41] + (p ? A41[n / 1681 | 0] : ''); } return o + 'Z'; }, d41 = x => { x = x.slice(0, -1); const u = []; for (let i = 0; i < x.length; i += 3) { const v = [...x.slice(i, i + 3)].map(c => A41.indexOf(c)); if (v.includes(-1)) throw new Error('lien'); const n = v[0] + (v[1] || 0) * 41 + (v[2] || 0) * 1681; if (v.length === 3) u.push(n >> 8 & 255, n & 255); else u.push(n & 255); } return new Uint8Array(u); };
  L.coder = async a => { const u = new TextEncoder().encode(JSON.stringify(a)); if (typeof CompressionStream !== 'undefined') try { const z = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); return 'z' + b64(z); } catch (e) { /* vieux navigateur : lien non compressé */ } return 'j' + b64(u); };
  L.decoder = async x => { const q = x[0] === 'q', u = q ? d41(x.slice(1)) : un64(x.slice(1)), v = x[0] === 'z' || q ? inflate(u) : x[0] === 'j' ? u : null; if (!v) throw new Error('lien'); return JSON.parse(new TextDecoder().decode(v)); };
  /* décompression maison (RFC 1951) : marche aussi sur les vieux téléphones ; limite 400 Ko */
  function inflate(src) {
    let p = 0, bit = 0, nb = 0; const out = [], MAX = 4e5, get = n => { while (nb < n) { if (p >= src.length) throw new Error('fin'); bit |= src[p++] << nb; nb += 8; } const v = bit & ((1 << n) - 1); bit >>>= n; nb -= n; return v; };
    const arbre = l => { const c = new Uint16Array(16), o = new Uint16Array(16), y = []; l.forEach(n => c[n]++); c[0] = 0; for (let i = 1; i < 16; i++) o[i] = o[i - 1] + c[i - 1]; l.forEach((n, s) => { if (n) y[o[n]++] = s; }); return { c, y }; }, lire = h => { let c = 0, f = 0, x = 0; for (let i = 1; i < 16; i++) { c |= get(1); const n = h.c[i]; if (c - n < f) return h.y[x + (c - f)]; x += n; f = (f + n) << 1; c <<= 1; } throw new Error('code'); };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    let fin; do { fin = get(1); const ty = get(2); if (ty === 0) { bit = 0; nb = 0; const n = src[p] | src[p + 1] << 8; p += 4; for (let i = 0; i < n; i++) out.push(src[p++]); } else { let hl, hd; if (ty === 1) { const l = []; for (let i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); hl = arbre(l); hd = arbre(Array(30).fill(5)); } else if (ty === 2) { const a = get(5) + 257, b = get(5) + 1, c = get(4) + 4, O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], l = Array(19).fill(0); for (let i = 0; i < c; i++) l[O[i]] = get(3); const h = arbre(l), r = []; while (r.length < a + b) { const s = lire(h); if (s < 16) r.push(s); else { const v = s === 16 ? r[r.length - 1] : 0; let n = s === 16 ? 3 + get(2) : s === 17 ? 3 + get(3) : 11 + get(7); while (n--) r.push(v); } } hl = arbre(r.slice(0, a)); hd = arbre(r.slice(a)); } else throw new Error('type'); for (;;) { const s = lire(hl); if (s < 256) out.push(s); else if (s === 256) break; else { const n = LB[s - 257] + get(LX[s - 257]), d = lire(hd), k = DB[d] + get(DX[d]); if (k > out.length) throw new Error('distance'); for (let i = 0; i < n; i++) out.push(out[out.length - k]); } if (out.length > MAX) throw new Error('trop long'); } } if (out.length > MAX) throw new Error('trop long'); } while (!fin); return new Uint8Array(out);
  }
  L.inflate = inflate;
  /* lien complet (à envoyer) et lien du QR, allégé si besoin pour rester facile à scanner. Taille = côté du QR en carrés */
  L.cote = url => { const i = url.indexOf('#q'), n = i < 0 ? url.length * 8 : (i + 2) * 8 + (url.length - i - 2) * 5.5, cap = [152, 272, 440, 640, 864, 1088, 1248, 1552, 1856, 2192, 2592, 2960, 3424, 3688, 4184, 4712, 5176, 5768, 6360, 6888, 7456, 8048, 8752, 9392, 10208, 10960, 11744, 12248, 13048, 13880, 14744, 15640, 16568, 17528, 18448, 19472, 20528, 21616, 22496, 23648], v = cap.findIndex(c => c >= n + 40); return v < 0 ? 999 : v * 4 + 21; };
  L.COTE_MAX = 149;
  L.liens = async (s, base, marque) => {
    const faire = async sans => { const z = await L.coder(L.compact(s, sans, marque)); return { web: base + '#' + z, qr: z[0] === 'z' ? base + '#q' + e41(un64(z.slice(1))) : base + '#' + z }; }, plein = await faire([]); let q = plein.qr; const sans = [];
    for (const k of ['lieuxTxt', 'eqTxt', 'lieux']) { if (L.cote(q) <= L.COTE_MAX) break; if (k === 'lieux') sans.splice(sans.indexOf('lieuxTxt'), 1); sans.push(k); q = (await faire(sans)).qr; }
    const c = L.cote(q); return { plein: plein.web, qr: c <= L.COTE_MAX ? q : '', sans, cote: c };
  };
})();
