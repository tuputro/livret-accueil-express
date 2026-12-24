/* commun.js : ce que partagent les pages de service : chargement des polices de titre, photo, logements, sauvegarde, droits d'accès, achat, archive .zip */
(function () {
  'use strict';
  const K = window.K, { h, ls } = K, C = window.CONFIG, L = window.LIVRET, A = window.APP = {}, CLE = 'livret-accueil', AUTRES = CLE + ':autres', PLACES = CLE + ':places';
  /* ---------- chargement à la demande ---------- */
  const faits = {}; A.charge = f => faits[f] = faits[f] || new Promise((ok, non) => document.head.append(h('script', { src: f, onload: ok, onerror: () => { delete faits[f]; non(new Error('Chargement impossible : ' + f)); } })));
  A.glyphes = st => (window.GLYPHES || {})[st] ? Promise.resolve() : A.charge(`glyphes/${st}.js`);
  /* photo recadrée au format du style : le moteur PDF ne découpe pas les images */
  const coupes = new Map(); A.photo = async (ph, st) => {
    if (!ph) return null; const cle = [ph.src.length, ph.src.slice(-60), st.id, ph.f].join('|'); if (coupes.has(cle)) return coupes.get(cle);
    const im = new Image(); im.src = ph.src; await im.decode(); const r = st.ratio, W = im.naturalWidth, H = im.naturalHeight, w = Math.min(W, H * r), hh = w / r, f = (ph.f === undefined ? 50 : ph.f) / 100, c = document.createElement('canvas'), k = Math.min(1, 1300 / Math.max(w, hh)); c.width = Math.round(w * k); c.height = Math.round(hh * k); c.getContext('2d').drawImage(im, (W - w) * f, (H - hh) * f, w, hh, 0, 0, c.width, c.height);
    const o = { src: c.toDataURL('image/jpeg', .86), w: c.width, h: c.height }; if (coupes.size > 12) coupes.clear(); coupes.set(cle, o); return o;
  };
  /* ---------- logements : un actif, les autres rangés à côté ---------- */
  const neuf = A.neuf = () => Object.assign(L.vide(), { id: Math.random().toString(36).slice(2, 10) }), autres = () => { const o = ls.get(AUTRES); return o && typeof o === 'object' ? o : {}; };
  A.ouvrir = () => { const s = K.store(CLE, L.vide()); if (!s.s.id) s.set('id', neuf().id); return s; };
  A.liste = s => [{ id: s.id, nom: s.nom, actif: true }, ...Object.values(autres()).filter(o => o && o.id !== s.id).map(o => ({ id: o.id, nom: o.nom }))].sort((a, b) => a.id < b.id ? -1 : 1);
  const ranger = store => { const o = autres(), s = store.s; if (s.nom || s.type) o[s.id] = JSON.parse(JSON.stringify(s)); return o; };
  A.changer = (store, id) => { const o = ranger(store), n = o[id]; if (!n) return false; delete o[id]; if (!ls.set(AUTRES, o)) return false; store.replace(n); return true; };
  A.ajouter = (store, donnees) => { const o = ranger(store), n = Object.assign(neuf(), donnees || {}); delete o[n.id]; if (!ls.set(AUTRES, o)) { K.toast('Plus de place dans ce navigateur : sauvegardez vos livrets puis retirez une photo.', 'bad'); return false; } store.replace(n); return true; };
  A.supprimer = store => { const o = autres(); delete o[store.s.id]; const k = Object.keys(o)[0]; if (k) { const n = o[k]; delete o[k]; ls.set(AUTRES, o); store.replace(n); } else { ls.set(AUTRES, {}); store.replace(neuf()); } };
  A.toutEffacer = () => { [CLE, AUTRES, CLE + ':essai'].forEach(k => ls.del(k)); };
  /* ---------- sauvegarde ---------- */
  const nomFichier = A.nomFichier = s => (s || 'livret').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'livret';
  A.exporter = store => store.exportFile(`sauvegarde-${nomFichier(store.s.nom)}.json`);
  A.importer = async (store, file) => {
    if (!file) return false; if (file.size > 9e6) throw new Error('Ce fichier est trop lourd pour être une sauvegarde de livret.');
    let j; try { j = JSON.parse(await file.text()); } catch (e) { throw new Error('Ce fichier est illisible. Choisissez le fichier « sauvegarde-….json » téléchargé ici.'); }
    if (!j || j.kit !== CLE || !j.data || typeof j.data !== 'object') throw new Error('Ce fichier ne vient pas de Livret d’Accueil Express.');
    const n = L.norm(j.data); n.id = n.id || neuf().id; if (n.id === store.s.id) store.replace(n); else if (!A.ajouter(store, n)) return false; return n;
  };
  /* ---------- droits : 1 livret par achat simple, 5 par pack ---------- */
  const offre = id => C.offres.find(o => o.id === id) || {}, valides = () => (ls.get('acces:' + C.id) || []).filter(x => x && x.expire > Date.now());
  A.acces = id => { const p = ls.get(PLACES) || {}, l = valides(); return l.find(x => (p[x.id] || []).includes(id)) || null; };
  A.libre = () => { const p = ls.get(PLACES) || {}; return valides().map(x => ({ x, reste: (offre(x.offre).logements || 1) - (p[x.id] || []).length })).find(o => o.reste > 0) || null; };
  A.attribuer = (id, x) => { const p = ls.get(PLACES) || {}; p[x.id] = [...(p[x.id] || []), id]; ls.set(PLACES, p); return x; };
  /* renvoie l'accès de ce logement, ou demande quoi faire. action(null) = version finale, action('SPÉCIMEN') = version gratuite */
  A.obtenir = async (store, action, voulue) => {
    const id = store.s.id; if (A.acces(id)) return action(null); const l = A.libre();
    if (l) { const o = offre(l.x.offre), seul = (o.logements || 1) === 1; if (seul || await K.confirm('Utiliser une place de votre pack ?', h('p', `Cette place sera réservée au livret « ${store.s.nom || 'sans nom'} ». Vous pourrez le modifier et le télécharger jusqu’au ${K.date(new Date(l.x.expire))}. Il vous restera ${l.reste - 1} place${l.reste - 1 > 1 ? 's' : ''}.`), 'Utiliser une place')) { A.attribuer(id, l.x); return action(null); } return; }
    return A.acheter(store, action, voulue);
  };
  A.acheter = (store, action, voulue = 'complet') => {
    if (!C.lancement) return K.dialog('Le paiement ouvre bientôt', [h('p', `Ce service est en aperçu avant lancement. Il sera vendu ${K.money(offre('complet').prix)} par logement, ou ${K.money(offre('pack5').prix)} pour cinq, en paiement unique.`), h('p', 'Vous pouvez déjà télécharger vos documents avec la mention SPÉCIMEN pour juger du résultat. Vos réponses restent enregistrées sur cet appareil.')], [{ label: 'Fermer', ghost: true }, { label: 'Télécharger le spécimen', do: () => action('SPÉCIMEN') }]);
    let choix = voulue; const err = h('p.k-err', { role: 'alert' }), cgv = h('input', { type: 'checkbox', id: 'a-cgv' }), imm = h('input', { type: 'checkbox', id: 'a-imm' });
    const opts = h('fieldset.a-offres', h('legend', 'Votre formule'), C.offres.map(o => h('label', h('input', { type: 'radio', name: 'a-offre', value: o.id, checked: o.id === choix, onchange: () => { choix = o.id; maj(); } }), h('span', h('b', o.nom), h('small', o.description)), h('strong', K.money(o.prix)))));
    const d = K.dialog('Vos documents, sans filigrane', [opts, h('label.k-cgv', { for: 'a-cgv' }, cgv, h('span', 'J’ai lu et j’accepte les ', h('a', { href: 'cgv.html', target: '_blank', rel: 'noopener' }, 'conditions générales de vente'), '.')), h('label.k-cgv', { for: 'a-imm' }, imm, h('span', 'Je demande à recevoir mes documents tout de suite, et je reconnais qu’en les téléchargeant je perds mon droit légal de rétractation de 14 jours.')), h('p.a-note', 'La garantie commerciale reste valable : remboursement sur simple demande pendant 30 jours. Paiement par carte, sur la page sécurisée de Stripe.'), err], [{ label: 'Payer', do: async () => {
      if (!cgv.checked || !imm.checked) { err.textContent = !cgv.checked ? 'Acceptez les conditions de vente pour continuer.' : 'Cochez la deuxième case : sans elle, nous ne pouvons pas livrer vos documents tout de suite.'; return false; }
      const b = d.querySelector('.k-actions .k-btn'); b.setAttribute('aria-busy', 'true');
      try { const r = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ offre: choix, retour: location.pathname }) }), j = await r.json(); if (!r.ok || !/^https:\/\//.test(j.url || '')) throw new Error(j.message); location.href = j.url; } catch (e) { err.textContent = 'Le paiement n’a pas pu s’ouvrir. Rien n’a été débité. Réessayez dans un instant.'; b.removeAttribute('aria-busy'); }
      return false; } }]);
    const maj = () => { d.querySelector('.k-actions .k-btn').textContent = 'Payer ' + K.money(offre(choix).prix); }; maj(); return d;
  };
  /* ---------- archive .zip sans compression (les PDF le sont déjà) ---------- */
  const T = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })(), crc = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  A.zip = fichiers => { const out = [], dir = []; let pos = 0; const d = new Date(), hr = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, jr = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate(), bloc = (n, f) => { const b = new DataView(new ArrayBuffer(n)); f(b); return new Uint8Array(b.buffer); };
    for (const { nom, octets } of fichiers) { const n = new TextEncoder().encode(nom), c = crc(octets), L1 = octets.length, tete = (b, o) => { b.setUint16(o, 20, true); b.setUint16(o + 2, 0x800, true); b.setUint16(o + 4, 0, true); b.setUint16(o + 6, hr, true); b.setUint16(o + 8, jr, true); b.setUint32(o + 10, c, true); b.setUint32(o + 14, L1, true); b.setUint32(o + 18, L1, true); b.setUint16(o + 22, n.length, true); }; const lh = bloc(30, b => { b.setUint32(0, 0x04034b50, true); tete(b, 4); }); dir.push(bloc(46, b => { b.setUint32(0, 0x02014b50, true); b.setUint16(4, 20, true); tete(b, 6); b.setUint32(42, pos, true); }), n); out.push(lh, n, octets); pos += 30 + n.length + L1; }
    const t = dir.reduce((a, x) => a + x.length, 0); return new Blob([...out, ...dir, bloc(22, b => { b.setUint32(0, 0x06054b50, true); b.setUint16(8, fichiers.length, true); b.setUint16(10, fichiers.length, true); b.setUint32(12, t, true); b.setUint32(16, pos, true); })], { type: 'application/zip' }); };
  A.copier = async v => { try { await navigator.clipboard.writeText(v); return true; } catch (e) { const a = h('textarea', { style: 'position:fixed;opacity:0' }, v); (document.querySelector('dialog[open]') || document.body).append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { ok = false; } a.remove(); return ok; } };
  /* adresse de la version web : le domaine du site une fois ouvert, sinon l'adresse actuelle */
  A.base = () => (C.url ? C.url.replace(/\/$/, '') + '/livret.html' : new URL('livret.html', location.href.split('#')[0].split('?')[0]).href);
})();
