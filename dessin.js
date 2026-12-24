/* dessin.js : couleurs, tracés SVG, titres en contours de police, icônes et décors.
   Une forme = [tracé SVG, remplissage, contour, épaisseur]. Les mêmes formes servent à l'écran et dans le PDF. */
(function () {
  'use strict';
  const D = window.D = {};
  /* ---------- couleurs ---------- */
  const rgb = c => { c = c.replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
  const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = D.mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const lum = D.lum = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
  D.contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  D.sur = (fond, clair = '#ffffff', fonce = '#10241f') => D.contraste(fond, clair) >= 4 ? clair : D.contraste(fond, fonce) >= D.contraste(fond, clair) ? fonce : clair;
  /* fonce une couleur jusqu'à ce qu'elle soit lisible sur le fond */
  D.lisible = (c, fond = '#ffffff', mini = 4.6) => { let k = c, n = 0; const vers = lum(fond) > .4 ? '#000000' : '#ffffff'; while (D.contraste(k, fond) < mini && n++ < 20) k = mix(k, vers, .08); return k; };
  D.hexOk = c => /^#[0-9a-f]{6}$/i.test(c || '');

  /* ---------- tracés ---------- */
  const n1 = v => Math.round(v * 10) / 10;
  D.circ = (x, y, r) => D.ell(x, y, r, r);
  D.ell = (x, y, a, b) => { const q = a * .5523, w = b * .5523; return `M${n1(x + a)} ${n1(y)}C${n1(x + a)} ${n1(y + w)} ${n1(x + q)} ${n1(y + b)} ${n1(x)} ${n1(y + b)}C${n1(x - q)} ${n1(y + b)} ${n1(x - a)} ${n1(y + w)} ${n1(x - a)} ${n1(y)}C${n1(x - a)} ${n1(y - w)} ${n1(x - q)} ${n1(y - b)} ${n1(x)} ${n1(y - b)}C${n1(x + q)} ${n1(y - b)} ${n1(x + a)} ${n1(y - w)} ${n1(x + a)} ${n1(y)}Z`; };
  D.rect = (x, y, w, h) => `M${n1(x)} ${n1(y)}L${n1(x + w)} ${n1(y)}L${n1(x + w)} ${n1(y + h)}L${n1(x)} ${n1(y + h)}Z`;
  D.trou = (x, y, w, h) => `M${n1(x)} ${n1(y)}L${n1(x)} ${n1(y + h)}L${n1(x + w)} ${n1(y + h)}L${n1(x + w)} ${n1(y)}Z`;
  D.rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); const q = r * .4477, f = (...a) => a.map(n1).join(' '); return `M${f(x + r, y)}L${f(x + w - r, y)}C${f(x + w - q, y, x + w, y + q, x + w, y + r)}L${f(x + w, y + h - r)}C${f(x + w, y + h - q, x + w - q, y + h, x + w - r, y + h)}L${f(x + r, y + h)}C${f(x + q, y + h, x, y + h - q, x, y + h - r)}L${f(x, y + r)}C${f(x, y + q, x + q, y, x + r, y)}Z`; };
  D.poly = (...p) => { let s = ''; for (let i = 0; i < p.length; i += 2) s += (i ? 'L' : 'M') + n1(p[i]) + ' ' + n1(p[i + 1]); return s + 'Z'; };
  D.ligne = (...p) => D.poly(...p).slice(0, -1);
  /* courbe douce passant par les points ; ferme : [x,y…] ajoutés en ligne droite avant de fermer */
  D.courbe = (pts, ferme) => { let s = `M${n1(pts[0][0])} ${n1(pts[0][1])}`; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] || c; s += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (d[0] - b[0]) / 6)} ${n1(c[1] - (d[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`; } if (ferme) { for (let i = 0; i < ferme.length; i += 2) s += `L${ferme[i]} ${ferme[i + 1]}`; s += 'Z'; } return s; };
  /* arche (rectangle à sommet arrondi) ; sens inversé si trou */
  D.arche = (x, y, w, h, inv) => { const r = w / 2, q = r * .5523, f = (...a) => a.map(n1).join(' '); return inv ? `M${f(x, y + r)}L${f(x, y + h)}L${f(x + w, y + h)}L${f(x + w, y + r)}C${f(x + w, y + r - q, x + r + q, y, x + r, y)}C${f(x + r - q, y, x, y + r - q, x, y + r)}Z` : `M${f(x, y + h)}L${f(x, y + r)}C${f(x, y + r - q, x + r - q, y, x + r, y)}C${f(x + r + q, y, x + w, y + r - q, x + w, y + r)}L${f(x + w, y + h)}Z`; };
  D.circInv = (x, y, r) => { const q = r * .5523, f = (...a) => a.map(n1).join(' '); return `M${f(x + r, y)}C${f(x + r, y - q, x + q, y - r, x, y - r)}C${f(x - q, y - r, x - r, y - q, x - r, y)}C${f(x - r, y + q, x - q, y + r, x, y + r)}C${f(x + q, y + r, x + r, y + q, x + r, y)}Z`; };

  /* tracé SVG -> commandes du moteur PDF (M L C Z), avec déplacement et échelle */
  D.cmds = (d, X = 0, Y = 0, sx = 1, sy = sx, out = []) => {
    const re = /([a-zA-Z])|(-?\d*\.?\d+)/g; let m, c = '', a = [], x = 0, y = 0, x0 = 0, y0 = 0;
    const need = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6, Z: 0 }, P = (u, v) => [X + u * sx, Y + v * sy];
    const run = () => {
      const u = c.toUpperCase(), r = c !== u, n = need[u], b = a.splice(0, n);
      if (u === 'H') { x = r ? x + b[0] : b[0]; out.push(['L', ...P(x, y)]); return; }
      if (u === 'V') { y = r ? y + b[0] : b[0]; out.push(['L', ...P(x, y)]); return; }
      const g = b.map((v, i) => r ? v + (i % 2 ? y : x) : v);
      if (u === 'M') { [x, y] = g; x0 = x; y0 = y; out.push(['M', ...P(x, y)]); c = r ? 'l' : 'L'; }
      else if (u === 'L') { [x, y] = g; out.push(['L', ...P(x, y)]); }
      else if (u === 'Q') { const p = [x + (g[0] - x) * 2 / 3, y + (g[1] - y) * 2 / 3, g[2] + (g[0] - g[2]) * 2 / 3, g[3] + (g[1] - g[3]) * 2 / 3]; out.push(['C', ...P(p[0], p[1]), ...P(p[2], p[3]), ...P(g[2], g[3])]); x = g[2]; y = g[3]; }
      else if (u === 'C') { out.push(['C', ...P(g[0], g[1]), ...P(g[2], g[3]), ...P(g[4], g[5])]); x = g[4]; y = g[5]; }
    };
    while ((m = re.exec(d))) { if (m[1]) { c = m[1]; a = []; if (/z/i.test(c)) { out.push(['Z']); x = x0; y = y0; } } else { a.push(+m[2]); if (a.length === need[c.toUpperCase()]) run(); } }
    return out;
  };
  /* pose des formes sur un document ; déplace et agrandit */
  D.pose = (doc, formes, x = 0, y = 0, s = 1, sx = s) => { for (const f of formes) if (f) doc.path(D.cmds(f[0], x, y, sx, s), { fill: f[1] || undefined, stroke: f[2] || undefined, lw: (f[3] || 1) * s }); return doc; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  D.svg = formes => formes.filter(Boolean).map(f => `<path d="${f[0]}" fill="${esc(f[1] || 'none')}"${f[2] ? ` stroke="${esc(f[2])}" stroke-width="${f[3] || 1}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`).join('');
  /* déplace, agrandit ou retourne des formes entre elles */
  D.en = (formes, x, y, s = 1, sx = s) => formes.filter(Boolean).map(f => [D.cmds(f[0], x, y, sx, s).map(c => c[0] + c.slice(1).map(n1).join(' ')).join(''), f[1], f[2], f[3] ? f[3] * s : f[3]]);

  /* ---------- titres dessinés ---------- */
  const G = () => window.GLYPHES || {};
  const net = s => String(s == null ? '' : s).normalize('NFC').replace(/[\u202f\u00a0]/g, ' ').replace(/\u2011/g, '-').replace(/œ/g, 'œ');
  D.peut = (st, s) => { const f = G()[st]; return !!f && [...net(s)].every(c => f.g[c]); };
  const kern = (f, a, b) => { const r = f.k[a]; if (r) for (const v in r) if (r[v].includes(b)) return +v; return 0; };
  D.tl = (st, s, z) => { s = net(s); const f = G()[st]; if (!D.peut(st, s)) return null; let w = 0; const c = [...s]; c.forEach((x, i) => { w += f.g[x][0] + (c[i + 1] ? kern(f, x, c[i + 1]) : 0); }); return w * z / 1000; };
  const larg = (doc, st, s, z) => { const w = D.tl(st, s, z); return w == null ? doc.textWidth(s, z * .92, true) : w; };
  D.larg = larg;
  /* une ligne de titre ; y = ligne de base */
  D.titre = (doc, st, s, x, y, z, o = {}) => {
    const w = larg(doc, st, s, z); if (o.align === 'center') x -= w / 2; else if (o.align === 'right') x -= w;
    if (!D.peut(st, s)) return doc.str(s, x, y, { size: z * .92, bold: true, color: o.color });
    const f = G()[st], c = [...net(s)], out = []; let p = x; c.forEach((ch, i) => { const g = f.g[ch]; if (g[1]) D.cmds(g[1], p, y, z / 1000, z / 1000, out); p += (g[0] + (c[i + 1] ? kern(f, ch, c[i + 1]) : 0)) * z / 1000; });
    if (out.length) doc.path(out, { fill: o.color || '#000000' }); return doc;
  };
  D.coupe = (doc, st, s, z, max) => { const out = []; let l = ''; for (let m of net(s).trim().split(/\s+/)) { while (larg(doc, st, m, z) > max && m.length > 2) { let n = m.length; while (n > 2 && larg(doc, st, m.slice(0, n), z) > max) n--; if (l) { out.push(l); l = ''; } out.push(m.slice(0, n)); m = m.slice(n); } const t = l ? l + ' ' + m : m; if (l && larg(doc, st, t, z) > max) { out.push(l); l = m; } else l = t; } if (l) out.push(l); return out; };
  /* plus grande taille qui tient dans largeur x lignes ; renvoie {z, lignes} */
  D.ajuste = (doc, st, s, max, zMax, zMin, nb) => { let z = zMax, l; const mots = net(s).trim().split(/\s+/); for (; z > zMin; z -= 1) { l = D.coupe(doc, st, s, z, max); if (l.length <= nb && mots.every(m => larg(doc, st, m, z) <= max)) return { z, lignes: l }; } l = D.coupe(doc, st, s, zMin, max); if (l.length > nb) { l = l.slice(0, nb); l[nb - 1] = l[nb - 1].slice(0, -1) + '…'; } return { z: zMin, lignes: l }; };

  /* ---------- icônes : grille 24, trait. C:x,y,r cercle ; R:x,y,l,h,r rectangle ; +… = plein ---------- */
  const I = {
    maison: ['M3 11.5L12 4L21 11.5', 'M5.5 9.8V20H18.5V9.8', 'M10 20V14.5H14V20'], cle: ['C:7.5,12,4', 'M11.5 12H21V15.5', 'M17.5 12V14.8'], porte: ['M6 21V3.5H18V21', 'M3.5 21H20.5', '+C:14.8,12.3,1'], horloge: ['C:12,12,8.6', 'M12 7V12.3L15.4 14.3'],
    wifi: ['M2.8 9.3Q12 1.2 21.2 9.3', 'M6 12.8Q12 7.6 18 12.8', 'M9.1 16.2Q12 13.8 14.9 16.2', '+C:12,19.4,1.3'], voiture: ['M3.5 16.5V12.5L6 7.5H18L20.5 12.5V16.5Z', 'M3.5 12.5H20.5', 'C:7.6,17.2,1.9', 'C:16.4,17.2,1.9'], train: ['R:5.5,3,13,14,3', 'M5.5 11H18.5', 'M8 21L10 17M16 21L14 17', '+C:9,14,.9', '+C:15,14,.9'], bus: ['R:4,4,16,13,2.4', 'M4 11.5H20', 'M12 4V11.5', 'C:8,18.6,1.6', 'C:16,18.6,1.6'], velo: ['C:6,15.6,3.7', 'C:18,15.6,3.7', 'M6 15.6L9.6 8.6H15L18 15.6', 'M9.6 8.6L12.4 15.6H6', 'M8 8.6H10.8M15 8.6L14.4 6H16.8'], bateau: ['M3 16H21L18.6 20.2H5.4Z', 'M12 16V3L19 13.2H12', 'M9.8 13.2V7.5L5.5 13.2Z'], avion: ['M3 13.2L21 6.5L15.5 20L11.6 14.6Z', 'M11.6 14.6L21 6.5'],
    four: ['R:4,3,16,18,2', 'M4 8.5H20', 'R:7.2,11.2,9.6,6.6,1', '+C:8,5.8,.9', '+C:12,5.8,.9', '+C:16,5.8,.9'], plaque: ['R:3,4,18,16,2.4', 'C:8.4,9,2.5', 'C:15.8,9,1.9', 'C:8.4,15.4,1.6', 'C:15.6,15.2,2.6'], cafe: ['M4 9H16V14.5Q16 19 11.5 19H8.5Q4 19 4 14.5Z', 'M16 10.5H18.2Q20.5 10.5 20.5 12.6Q20.5 14.8 18.2 14.8H16', 'M7.6 3.5Q6.4 5 7.6 6.4M12 3.5Q10.8 5 12 6.4'], vaisselle: ['R:4,3,16,18,2', 'M4 7.8H20', 'C:12,14.2,3.8', 'C:12,14.2,1.5', '+C:7,5.4,.8'], linge: ['R:4,3,16,18,2', 'M4 7.8H20', 'C:12,14.2,4.2', 'M8.3 14.6Q10.2 13 12 14.6Q13.8 16.2 15.7 14.6', '+C:16.8,5.4,.8'], sechelinge: ['R:4,3,16,18,2', 'M4 7.8H20', 'C:12,14.2,4.2', 'M10.6 16.4Q9.6 15 10.6 13.8T10.6 12M13.4 16.4Q12.4 15 13.4 13.8'], frigo: ['R:6,2.5,12,19,2', 'M6 9.5H18', 'M9 5.2V7.2M9 12V15'], microondes: ['R:2.5,5.5,19,13,2', 'R:5,8,9.5,8,1', 'M17.8 9V9.1M17.8 12V12.1M17.8 15V15.1'], bouilloire: ['M7 7H15.5L17.5 19.5H5Z', 'M9 7V4.6H13.5V7', 'M16 9.5Q21 9 19.6 15.5'], grillepain: ['M4 11Q4 8 7 8H17Q20 8 20 11V18.5H4Z', 'M8 8V4.5H16V8', 'M20 12.5H22', 'M7 21H7.1M17 21H17.1'],
    tv: ['R:2.5,4.5,19,12.5,2', 'M8 20.5H16', 'M12 17V20.5'], chauffage: ['R:3,6,18,12,2', 'M7.5 9V15M12 9V15M16.5 9V15', 'M6 18V21M18 18V21'], thermostat: ['C:12,12,8.6', 'M12 12L15.6 8.4', 'M12 3.4V5.6M20.6 12H18.4M3.4 12H5.6'], clim: ['R:2.5,4,19,8,2', 'M6 9H18', 'M7.5 15.5Q6 17.5 7.5 20M12 15.5Q10.5 17.5 12 20M16.5 15.5Q15 17.5 16.5 20'], eauchaude: ['R:7,2.5,10,14,3', 'M9.5 16.5V20M14.5 16.5V20', 'C:12,12,1.8', 'M10 6H14'], feu: ['M12 2.8Q18.8 9 18.8 14.4Q18.8 21 12 21Q5.2 21 5.2 14.4Q5.2 11.4 7.4 9Q8.4 11.4 9.8 11.6Q9 6.8 12 2.8Z', 'M12 21Q8.9 21 8.9 17.8Q8.9 15.8 12 13.2Q15.1 15.8 15.1 17.8Q15.1 21 12 21Z'], volet: ['R:4,3,16,18,1', 'M12 3V21', 'M6.4 7.5H9.6M6.4 11H9.6M6.4 14.5H9.6M14.4 7.5H17.6M14.4 11H17.6M14.4 14.5H17.6'], barbecue: ['M4 9H20Q20 16 12 16Q4 16 4 9Z', 'M8.6 15.4L6.5 21.5M15.4 15.4L17.5 21.5', 'M9 6.2Q8 5 9 3.6M13 6.2Q12 5 13 3.6'], piscine: ['M2.5 17Q5 15 7.5 17T12.5 17T17.5 17T21.5 17', 'M2.5 20.8Q5 18.8 7.5 20.8T12.5 20.8T17.5 20.8T21.5 20.8', 'M8 14.5V5.5Q8 3 10.4 3M15.5 14.5V5.5Q15.5 3 17.9 3', 'M8 7.5H15.5M8 11H15.5'], spa: ['M3 12H21V15Q21 20 16 20H8Q3 20 3 15Z', 'M8 8.8Q6.8 7 8 5.4T8 2.6M12.4 8.8Q11.2 7 12.4 5.4T12.4 2.6M16.8 8.8Q15.6 7 16.8 5.4T16.8 2.6'], aspirateur: ['C:8,16,4.6', 'C:8,16,1.5', 'M8 11.4Q8 4 14 4Q18.5 4 18.5 9V18.5', 'M15.5 20.6H21.5V18.5H15.5Z'], fer: ['M3 17.5Q4.5 9 13 9H18.5L21 17.5Z', 'M8.5 9V6H17V9'], cheveux: ['C:8.5,9,5.5', 'M13.4 6.6L21 5V13L13.4 11.4', 'M9 14.5L11 21H7.2L6 14'], lit: ['M3 19V8M3 16H21V19M21 16V13Q21 11 19 11H11V16', 'C:7,12.2,1.9'], canape: ['M5 11V8Q5 5.5 7.5 5.5H16.5Q19 5.5 19 8V11', 'M2.8 12.4Q2.8 10.4 4.9 10.4Q7 10.4 7 12.6V14H17V12.6Q17 10.4 19.1 10.4Q21.2 10.4 21.2 12.4V18H2.8Z', 'M5.5 18V20M18.5 18V20'], borne: ['R:4,3,10,18,1.6', 'M10 6.5L7.4 11H10.6L8 15.5', 'M14 13H16.6Q18 13 18 14.6V17Q18 18.4 19.2 18.4Q20.5 18.4 20.5 17V8.5L17.8 5.8'], disjoncteur: ['R:4,3,16,18,2', 'M12.8 6.5L9 12.6H12.6L11 17.5L15.2 11H11.6Z'], eau: ['M12 3Q18.5 10.5 18.5 14.8Q18.5 21 12 21Q5.5 21 5.5 14.8Q5.5 10.5 12 3Z', 'M9 15.4Q9.2 17.8 11.6 18'],
    poubelle: ['M4 6.5H20', 'M9 6.5V4H15V6.5', 'M6 6.5L7 20.5H17L18 6.5', 'M10 10V17M14 10V17'], tri: ['M8.6 7.4L12 2.6L15.4 7.4', 'M12 2.8V9M19 11.6L21.4 17L15.6 17.6', 'M21 17L15.8 13.8M5 11.6L2.6 17L8.4 17.6', 'M3 17L8.2 13.8', 'M8 21H16'], verre: ['M9.5 2.5H14.5V7.5Q17 9.4 17 12.6V21.5H7V12.6Q7 9.4 9.5 7.5Z', 'M7 14H17'], feuille: ['M4.5 19.5Q3 5 20 4.5Q20.5 20 8 18.6', 'M4 21Q8 12 14.5 9.5'], pain: ['M3.5 15.5Q2.6 11 7.5 8.8Q15 4.4 19 6.6Q22.4 9.6 18 13.4Q12.4 18.6 7.4 18.6Q4.2 18.4 3.5 15.5Z', 'M8.6 10.6L10.6 13.6M12.4 8.6L14.4 11.6'], couverts: ['M7 3V21M4.5 3V8Q4.5 10.5 7 10.5Q9.5 10.5 9.5 8V3', 'M17 21V3Q13.4 5 13.4 12.5H17'], panier: ['M3 9.5H21L18.8 20H5.2Z', 'M7.5 9.5L11 3.5M16.5 9.5L13 3.5', 'M9.4 13V16.6M14.6 13V16.6'], etoile: ['M12 3L14.7 9L21.2 9.6L16.3 13.9L17.8 20.3L12 16.9L6.2 20.3L7.7 13.9L2.8 9.6L9.3 9Z'], parasol: ['M3 12Q3.6 4 12 4T21 12Z', 'M12 4V21M9 21H15'], montagne: ['M2.5 19.5L9 7L13 14L15.4 10.4L21.5 19.5Z', 'M7 11L9 12.6L10.9 10.4'], musee: ['M3 9L12 3.5L21 9Z', 'M5.5 9V17M10 9V17M14 9V17M18.5 9V17', 'M3 20.5H21M4 17H20'],
    tel: ['M6 3.5H9.4L11 8L8.8 9.8Q10.4 13.4 14.2 15.2L16 13L20.5 14.6V18Q20.5 20.5 18 20.5Q11.6 20 7.8 16.2Q4 12.4 3.5 6Q3.5 3.5 6 3.5Z'], alerte: ['M12 3.5L22 20.5H2V20.5Z', 'M12 9.5V14.4', '+C:12,17.4,1'], fumee: ['C:12,7.5,5.4', 'C:12,7.5,1.8', 'M7 16.5Q5.6 18.5 7 20.8M12 16.5Q10.6 18.5 12 20.8M17 16.5Q15.6 18.5 17 20.8'], enfant: ['C:12,6.4,3.4', 'M5.5 20.5V17Q5.5 12.6 12 12.6T18.5 17V20.5', 'M10.6 7.4Q12 8.6 13.4 7.4'], patte: ['+E:12,16,4.2,3.6', '+E:6,11.4,1.9,2.4', '+E:18,11.4,1.9,2.4', '+E:9.4,7,1.8,2.5', '+E:14.6,7,1.8,2.5'], nonfumeur: ['C:12,12,9', 'M5.7 5.7L18.3 18.3', 'M5.5 13H11.4M14.6 13H18.5'], lune: ['M19.6 14.6Q17 16 13.8 15Q8.4 13 9.6 7Q10 5 11.4 3.4Q3 5 3.4 12.6Q4 20 11.6 20.6Q17 20.6 19.6 14.6Z'], fete: ['M4 20.5L9 8.5L15.8 15.2Z', 'M14 9.5Q14 6 17 5.5M16 12Q19 10.5 21 12M12 6.5V3.5M19.5 7.5L21 6'], groupe: ['C:8.5,8,3.2', 'C:16.4,9,2.5', 'M2.8 19.5Q2.8 13.6 8.5 13.6T14.2 19.5Z', 'M16 13.8Q21.2 14 21.2 19.5H17'], livre: ['M12 6Q8.4 3.6 3 4.5V18.5Q8.4 17.6 12 20Q15.6 17.6 21 18.5V4.5Q15.6 3.6 12 6Z', 'M12 6V20'], lieu: ['M12 21.5Q5 14.4 5 9.6Q5 3 12 3T19 9.6Q19 14.4 12 21.5Z', 'C:12,9.6,2.6'], valise: ['R:3.5,8,17,12.5,2', 'M9 8V4.5H15V8', 'M8 8V20.5M16 8V20.5'], croix: ['M9 3.5H15V9H20.5V15H15V20.5H9V15H3.5V9H9Z'], liste: ['M9.5 6H20.5M9.5 12H20.5M9.5 18H20.5', 'M3.4 6L4.8 7.4L7 4.6M3.4 12L4.8 13.4L7 10.6M3.4 18L4.8 19.4L7 16.6'], coeur: ['M12 20.5Q2.5 14 2.5 8.6Q2.5 4 7 4Q10.4 4 12 7.4Q13.6 4 17 4Q21.5 4 21.5 8.6Q21.5 14 12 20.5Z'], cadenas: ['R:4.5,10.5,15,10.5,2', 'M8 10.5V7.4Q8 3.4 12 3.4T16 7.4V10.5', '+C:12,15,1.3'], ski: ['M6 3.5L8.5 20.5M11 3.5L13.5 20.5', 'M17.5 4L16 21', 'M14.6 18.6H18.6'], camera: ['M3 7.5H7L9 4.5H15L17 7.5H21V19H3Z', 'C:12,13,3.6'], outil: ['M14.6 6.4Q14 3.4 17.4 2.8L16.2 6L18.4 8L21.4 6.6Q21.4 10.2 17.8 10L8 20.4Q6 22 4.2 20.2Q2.4 18.2 4.2 16.4Z'], musique: ['M9 18V5L20 3V16', 'C:6.4,18,2.6', 'C:17.4,16,2.6'], fleur: ['C:12,12,2.6', 'M12 9.4Q9 3 12 3T12 9.4M14.6 12Q21 9 21 12T14.6 12M12 14.6Q15 21 12 21T12 14.6M9.4 12Q3 15 3 12T9.4 12'], douche: ['M5 21V6.5Q5 3.5 8 3.5Q11 3.5 11 6.5V7.5', 'M7 10.5Q7 7.5 11 7.5T15 10.5Z', 'M8.4 13.5L8 15.5M11 13.5V16.5M13.6 13.5L14 15.5'], table: ['M2.5 9H21.5', 'M5 9V20M19 9V20', 'M9 5.5H15V9'], medaille: ['C:12,9,5.6', 'M8.6 13.6L7 21.5L12 18.8L17 21.5L15.4 13.6'], stylo: ['M4 20L5 15.6L16.4 4.2L19.8 7.6L8.4 19Z', 'M14.2 6.4L17.6 9.8']
  };
  D.icones = Object.keys(I);
  const icoFormes = (n, c, lw) => (I[n] || I.maison).map(s => { const plein = s[0] === '+'; if (plein) s = s.slice(1); let d = s; const k = s[0]; if (s[1] === ':') { const v = s.slice(2).split(',').map(Number); d = k === 'C' ? D.circ(...v) : k === 'E' ? D.ell(...v) : D.rr(...v); } else if (/T/.test(s)) d = tversq(s); return plein ? [d, c, null] : [d, null, c, lw]; });
  /* développe les « T » (quadratique lissée) en Q */
  function tversq(d) { let x = 0, y = 0, cx = 0, cy = 0, o = ''; d.replace(/([MLHVQTZ])([^MLHVQTZ]*)/g, (_, c, r) => { const v = (r.match(/-?\d*\.?\d+/g) || []).map(Number); if (c === 'M' || c === 'L') { [x, y] = v; cx = x; cy = y; o += `${c}${x} ${y}`; } else if (c === 'H') { x = v[0]; cx = x; cy = y; o += `L${x} ${y}`; } else if (c === 'V') { y = v[0]; cx = x; cy = y; o += `L${x} ${y}`; } else if (c === 'Q') { for (let i = 0; i < v.length; i += 4) { cx = v[i]; cy = v[i + 1]; x = v[i + 2]; y = v[i + 3]; o += `Q${cx} ${cy} ${x} ${y}`; } } else if (c === 'T') { for (let i = 0; i < v.length; i += 2) { cx = 2 * x - cx; cy = 2 * y - cy; x = v[i]; y = v[i + 1]; o += `Q${cx} ${cy} ${x} ${y}`; } } else o += 'Z'; }); return o; }
  D.icone = (doc, n, x, y, t, c, lw = 1.7) => D.pose(doc, icoFormes(n, c, lw), x, y, t / 24);
  D.iconeSvg = (n, lw = 1.7) => `<svg viewBox="0 0 24 24" aria-hidden="true">${D.svg(icoFormes(n, 'currentColor', lw))}</svg>`;
  D.icoFormes = icoFormes;
})();
