/* decors.js : les 6 styles de livret. Chaque style a ses couleurs, sa police de titre, sa couverture, ses bandeaux et ses têtes de rubrique.
   Les décors sont dessinés sur une page de 595 x 842 et suivent les couleurs choisies. */
(function () {
  'use strict';
  const D = window.D, { mix, rect, rr, circ, ell, poly, ligne, courbe, arche } = D, W = 595, H = 842;
  /* suite de nombres stable (mêmes nuages à chaque rendu) */
  const alea = g => () => (g = (g * 16807) % 2147483647) / 2147483647;

  /* ---------- objets réutilisables ---------- */
  const O = {
    nuage: (x, y, s, c) => [[`M${x} ${y}` + `C${x - 4 * s} ${y - 14 * s} ${x + 14 * s} ${y - 20 * s} ${x + 22 * s} ${y - 12 * s}C${x + 28 * s} ${y - 30 * s} ${x + 58 * s} ${y - 30 * s} ${x + 62 * s} ${y - 11 * s}C${x + 74 * s} ${y - 19 * s} ${x + 92 * s} ${y - 12 * s} ${x + 90 * s} ${y}Z`, c]],
    mouette: (x, y, s, c) => [[`M${x - 12 * s} ${y - 4 * s}Q${x - 5 * s} ${y - 9 * s} ${x} ${y}Q${x + 5 * s} ${y - 9 * s} ${x + 12 * s} ${y - 4 * s}`, null, c, 1.8 * s]],
    voilier: (x, y, s, coque, v1, v2) => [[poly(x - 22 * s, y, x + 24 * s, y, x + 15 * s, y + 9 * s, x - 14 * s, y + 9 * s), coque], [ligne(x, y, x, y - 50 * s), null, coque, 1.8 * s], [`M${x + 2 * s} ${y - 48 * s}Q${x + 22 * s} ${y - 22 * s} ${x + 22 * s} ${y - 4 * s}L${x + 2 * s} ${y - 4 * s}Z`, v1], [`M${x - 2 * s} ${y - 40 * s}Q${x - 14 * s} ${y - 20 * s} ${x - 17 * s} ${y - 4 * s}L${x - 2 * s} ${y - 4 * s}Z`, v2]],
    vague: (y, a, n, c, d = 0, bas = H) => { const p = [], w = W / n; for (let i = -1; i <= n + 1; i++) { p.push([i * w + d, y + a]); p.push([i * w + w / 2 + d, y - a]); } return [courbe(p, [W + 80, bas, -80, bas]), c]; },
    crete: (x, y, w, a, c, lw = 2.4) => [`M${x} ${y}Q${x + w * .25} ${y - a} ${x + w * .5} ${y}T`.replace(/T$/, '') + `Q${x + w * .75} ${y + a} ${x + w} ${y}`, null, c, lw],
    phare: (x, y, s, blanc, rouge, nuit, lum) => { const f = [], b = (i, n) => { const y1 = y - i * 150 * s / n, y0 = y - (i + 1) * 150 * s / n, w1 = (24 - 9 * i / n) * s, w0 = (24 - 9 * (i + 1) / n) * s; return poly(x - w1, y1, x + w1, y1, x + w0, y0, x - w0, y0); }; for (let i = 0; i < 5; i++) f.push([b(i, 5), i % 2 ? blanc : rouge]); f.push([poly(x + 2 * s, y, x + 24 * s, y, x + 15 * s, y - 150 * s, x + 2 * s, y - 150 * s), mix(rouge, nuit, .28).replace(/^/, '')]); f.pop(); for (let i = 0; i < 5; i++) { const y1 = y - i * 30 * s, w1 = (24 - 9 * i / 5) * s, w0 = (24 - 9 * (i + 1) / 5) * s; f.push([poly(x + w1 * .45, y1, x + w1, y1, x + w0, y1 - 30 * s, x + w0 * .45, y1 - 30 * s), mix(i % 2 ? blanc : rouge, nuit, .18)]); }
      f.push([rr(x - 21 * s, y - 158 * s, 42 * s, 8 * s, 2), nuit], [rect(x - 12 * s, y - 184 * s, 24 * s, 26 * s), lum], [ligne(x - 4 * s, y - 184 * s, x - 4 * s, y - 158 * s), null, nuit, 1.6 * s], [ligne(x + 4 * s, y - 184 * s, x + 4 * s, y - 158 * s), null, nuit, 1.6 * s], [`M${x - 16 * s} ${y - 184 * s}Q${x} ${y - 212 * s} ${x + 16 * s} ${y - 184 * s}Z`, rouge], [ligne(x, y - 198 * s, x, y - 210 * s), null, nuit, 2 * s], [ligne(x - 20 * s, y - 158 * s, x - 20 * s, y - 168 * s, x + 20 * s, y - 168 * s, x + 20 * s, y - 158 * s), null, nuit, 1.4 * s], [rr(x - 5 * s, y - 60 * s, 10 * s, 15 * s, 5 * s), nuit], [arche(x - 7 * s, y - 24 * s, 14 * s, 24 * s), nuit]); return f; },
    maison: (x, y, s, mur, toit, volet, porte, lum, encre) => { const f = [], R = (a, b, w, h, c) => f.push([rect(x + a * s, y + b * s, w * s, h * s), c]); R(-62, -58, 124, 58, mur); f.push([rect(x + 30 * s, y - 58 * s, 32 * s, 58 * s), mix(mur, encre, .12)]); R(26, -112, 14, 26, mix(toit, encre, .25)); f.push([poly(x - 72 * s, y - 56 * s, x - 44 * s, y - 100 * s, x + 44 * s, y - 100 * s, x + 72 * s, y - 56 * s), toit], [poly(x + 34 * s, y - 100 * s, x + 44 * s, y - 100 * s, x + 72 * s, y - 56 * s, x + 56 * s, y - 56 * s), mix(toit, encre, .2)]); for (const a of [-46, 30]) { R(a, -44, 18, 22, lum); f.push([ligne(x + (a + 9) * s, y - 44 * s, x + (a + 9) * s, y - 22 * s), null, encre, 1.2 * s], [ligne(x + a * s, y - 33 * s, x + (a + 18) * s, y - 33 * s), null, encre, 1.2 * s]); R(a - 9, -45, 8, 24, volet); R(a + 19, -45, 8, 24, volet); } f.push([arche(x - 11 * s, y - 36 * s, 22 * s, 36 * s), porte], [circ(x + 6 * s, y - 16 * s, 1.6 * s), lum]); return f; },
    chalet: (x, y, s, bois, neige, lum, encre) => { const f = [], fo = mix(bois, encre, .3); f.push([rect(x - 60 * s, y - 34 * s, 120 * s, 34 * s), mix(encre, '#ffffff', .55)]); f.push([poly(x - 56 * s, y - 34 * s, x - 56 * s, y - 66 * s, x, y - 104 * s, x + 56 * s, y - 66 * s, x + 56 * s, y - 34 * s), bois]); for (let i = 0; i < 4; i++) f.push([ligne(x - 56 * s, y - (42 + i * 8) * s, x + 56 * s, y - (42 + i * 8) * s), null, fo, .9 * s]); f.push([rr(x - 34 * s, y - 62 * s, 20 * s, 20 * s, 1), lum], [rr(x + 14 * s, y - 62 * s, 20 * s, 20 * s, 1), lum], [rr(x - 8 * s, y - 88 * s, 16 * s, 16 * s, 1), lum]); for (const a of [-24, 24]) f.push([ligne(x + a * s, y - 62 * s, x + a * s, y - 42 * s), null, encre, 1.3 * s], [ligne(x + (a - 10) * s, y - 52 * s, x + (a + 10) * s, y - 52 * s), null, encre, 1.3 * s]); f.push([ligne(x - 58 * s, y - 38 * s, x + 58 * s, y - 38 * s), null, fo, 3 * s]); for (let i = -5; i <= 5; i++) f.push([ligne(x + i * 11 * s, y - 38 * s, x + i * 11 * s, y - 28 * s), null, fo, 2 * s]); f.push([ligne(x - 58 * s, y - 28 * s, x + 58 * s, y - 28 * s), null, fo, 2.2 * s], [rect(x + 26 * s, y - 116 * s, 13 * s, 30 * s), mix(encre, '#ffffff', .35)]); f.push([poly(x - 80 * s, y - 58 * s, x - 76 * s, y - 66 * s, x, y - 118 * s, x + 76 * s, y - 66 * s, x + 80 * s, y - 58 * s, x + 74 * s, y - 56 * s, x, y - 104 * s, x - 74 * s, y - 56 * s), encre], [`M${x - 80 * s} ${y - 62 * s}L${x} ${y - 124 * s}L${x + 80 * s} ${y - 62 * s}Q${x + 72 * s} ${y - 60 * s} ${x + 64 * s} ${y - 69 * s}Q${x + 50 * s} ${y - 72 * s} ${x + 44 * s} ${y - 83 * s}L${x} ${y - 112 * s}L${x - 40 * s} ${y - 86 * s}Q${x - 50 * s} ${y - 74 * s} ${x - 60 * s} ${y - 72 * s}Q${x - 70 * s} ${y - 60 * s} ${x - 80 * s} ${y - 62 * s}Z`, neige], [rr(x + 23 * s, y - 120 * s, 19 * s, 6 * s, 3 * s), neige], [arche(x - 9 * s, y - 24 * s, 18 * s, 24 * s), fo]); return f; },
    fumee: (x, y, s, c) => [[`M${x} ${y}C${x - 10 * s} ${y - 14 * s} ${x + 14 * s} ${y - 22 * s} ${x + 4 * s} ${y - 38 * s}C${x - 4 * s} ${y - 52 * s} ${x + 16 * s} ${y - 58 * s} ${x + 12 * s} ${y - 74 * s}`, null, c, 5 * s]],
    sapin: (x, y, s, c, c2) => { const f = [[rect(x - 2.4 * s, y - 8 * s, 4.8 * s, 8 * s), mix(c, '#000000', .3)]]; for (let i = 0; i < 4; i++) { const w = (24 - i * 5) * s, b = y - (6 + i * 16) * s; f.push([poly(x - w, b, x + w, b, x, b - 30 * s), c], [poly(x, b, x + w, b, x, b - 30 * s), c2]); } return f; },
    peuplier: (x, y, s, c, c2) => [[rect(x - 1.8 * s, y - 14 * s, 3.6 * s, 14 * s), mix(c, '#000000', .4)], [`M${x} ${y - 96 * s}C${x + 17 * s} ${y - 66 * s} ${x + 15 * s} ${y - 20 * s} ${x} ${y - 10 * s}C${x - 15 * s} ${y - 20 * s} ${x - 17 * s} ${y - 66 * s} ${x} ${y - 96 * s}Z`, c], [`M${x} ${y - 96 * s}C${x + 17 * s} ${y - 66 * s} ${x + 15 * s} ${y - 20 * s} ${x} ${y - 10 * s}C${x + 5 * s} ${y - 40 * s} ${x + 4 * s} ${y - 70 * s} ${x} ${y - 96 * s}Z`, c2]],
    pin: (x, y, s, tronc, c, c2) => [[`M${x - 4 * s} ${y}Q${x + 6 * s} ${y - 40 * s} ${x - 4 * s} ${y - 82 * s}L${x + 3 * s} ${y - 82 * s}Q${x + 14 * s} ${y - 40 * s} ${x + 6 * s} ${y}Z`, tronc], [ligne(x + 3 * s, y - 60 * s, x + 24 * s, y - 84 * s), null, tronc, 4 * s], [ligne(x, y - 66 * s, x - 24 * s, y - 86 * s), null, tronc, 3.4 * s], [ell(x + 2 * s, y - 96 * s, 56 * s, 17 * s), c], [ell(x - 22 * s, y - 104 * s, 30 * s, 12 * s), c2], [ell(x + 20 * s, y - 110 * s, 34 * s, 13 * s), c2]],
    olivier: (x, y, s, tronc, c, c2) => [[`M${x - 8 * s} ${y}C${x + 2 * s} ${y - 16 * s} ${x - 12 * s} ${y - 28 * s} ${x - 16 * s} ${y - 44 * s}L${x - 7 * s} ${y - 42 * s}C${x - 4 * s} ${y - 32 * s} ${x + 2 * s} ${y - 34 * s} ${x + 12 * s} ${y - 48 * s}L${x + 18 * s} ${y - 44 * s}C${x + 6 * s} ${y - 26 * s} ${x + 6 * s} ${y - 14 * s} ${x + 12 * s} ${y}Z`, tronc], [circ(x - 20 * s, y - 54 * s, 21 * s), c], [circ(x + 18 * s, y - 56 * s, 23 * s), c], [circ(x, y - 72 * s, 24 * s), c], [circ(x - 14 * s, y - 64 * s, 13 * s), c2], [circ(x + 20 * s, y - 64 * s, 14 * s), c2], [circ(x + 2 * s, y - 80 * s, 12 * s), c2]],
    tournesol: (x, y, s, jaune, coeur, vert) => { const f = [[`M${x} ${y}Q${x + 6 * s} ${y + 60 * s} ${x - 2 * s} ${y + 170 * s}`, null, vert, 5 * s], [`M${x + 3 * s} ${y + 76 * s}Q${x + 34 * s} ${y + 50 * s} ${x + 50 * s} ${y + 72 * s}Q${x + 28 * s} ${y + 90 * s} ${x + 3 * s} ${y + 76 * s}Z`, vert], [`M${x + 2 * s} ${y + 112 * s}Q${x - 28 * s} ${y + 88 * s} ${x - 48 * s} ${y + 108 * s}Q${x - 26 * s} ${y + 128 * s} ${x + 2 * s} ${y + 112 * s}Z`, vert]]; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, c = Math.cos(a), d = Math.sin(a), px = x + c * 36 * s, py = y + d * 36 * s, q = 7 * s; f.push([`M${x + c * 12 * s} ${y + d * 12 * s}Q${x + c * 24 * s - d * q} ${y + d * 24 * s + c * q} ${px} ${py}Q${x + c * 24 * s + d * q} ${y + d * 24 * s - c * q} ${x + c * 12 * s} ${y + d * 12 * s}Z`, i % 2 ? jaune : mix(jaune, coeur, .22)]); } f.push([circ(x, y, 16 * s), coeur], [circ(x, y, 9 * s), mix(coeur, '#000000', .25)]); return f; },
    botte: (x, y, s, c, c2) => [[ell(x, y, 21 * s, 21 * s), c], [rect(x, y - 21 * s, 26 * s, 42 * s), c], [ell(x + 26 * s, y, 13 * s, 21 * s), c2], [ell(x + 26 * s, y, 8 * s, 13 * s), null, c, 1.6 * s], [ell(x + 26 * s, y, 3 * s, 6 * s), null, c, 1.6 * s]],
    montgolfiere: (x, y, s, a, b, encre) => [[`M${x - 34 * s} ${y}C${x - 34 * s} ${y - 48 * s} ${x + 34 * s} ${y - 48 * s} ${x + 34 * s} ${y}C${x + 34 * s} ${y + 22 * s} ${x + 14 * s} ${y + 34 * s} ${x + 8 * s} ${y + 46 * s}L${x - 8 * s} ${y + 46 * s}C${x - 14 * s} ${y + 34 * s} ${x - 34 * s} ${y + 22 * s} ${x - 34 * s} ${y}Z`, a], [`M${x - 14 * s} ${y}C${x - 14 * s} ${y - 40 * s} ${x + 14 * s} ${y - 40 * s} ${x + 14 * s} ${y}C${x + 14 * s} ${y + 22 * s} ${x + 6 * s} ${y + 34 * s} ${x + 3 * s} ${y + 46 * s}L${x - 3 * s} ${y + 46 * s}C${x - 6 * s} ${y + 34 * s} ${x - 14 * s} ${y + 22 * s} ${x - 14 * s} ${y}Z`, b], [ligne(x - 7 * s, y + 46 * s, x - 5 * s, y + 58 * s), null, encre, 1.2 * s], [ligne(x + 7 * s, y + 46 * s, x + 5 * s, y + 58 * s), null, encre, 1.2 * s], [rr(x - 7 * s, y + 58 * s, 14 * s, 10 * s, 2 * s), encre]],
    valise: (x, y, s, c, c2, encre) => [[ligne(x - 9 * s, y - 40 * s, x - 9 * s, y - 50 * s, x + 9 * s, y - 50 * s, x + 9 * s, y - 40 * s), null, encre, 3 * s], [rr(x - 28 * s, y - 40 * s, 56 * s, 40 * s, 5 * s), c], [rect(x - 17 * s, y - 40 * s, 6 * s, 40 * s), c2], [rect(x + 11 * s, y - 40 * s, 6 * s, 40 * s), c2], [rr(x - 4 * s, y - 25 * s, 8 * s, 6 * s, 1.5 * s), c2]],
    /* fenêtre haussmannienne avec garde-corps */
    fenetreVille: (x, y, w, h, o) => { const f = [], e = o.encre; f.push([rect(x - 7, y - 9, w + 14, h + 9), o.pierre2], [rect(x - 10, y - 14, w + 20, 6), o.pierre3], [rect(x, y, w, h), o.verre]); if (o.rideau) f.push([`M${x} ${y}L${x + w * .36} ${y}Q${x + w * .3} ${y + h * .5} ${x} ${y + h * .72}Z`, o.rideau], [`M${x + w} ${y}L${x + w * .64} ${y}Q${x + w * .7} ${y + h * .5} ${x + w} ${y + h * .72}Z`, o.rideau]); f.push([ligne(x + w / 2, y, x + w / 2, y + h), null, o.cadre, 2.4], [ligne(x, y + h * .28, x + w, y + h * .28), null, o.cadre, 2], [ligne(x, y + h * .64, x + w, y + h * .64), null, o.cadre, 1.4], [rect(x, y, w, h), null, o.cadre, 2.6]); if (o.volet) { f.push([rect(x - w * .44 - 3, y, w * .44, h), o.volet], [rect(x + w + 3, y, w * .44, h), o.volet]); for (let k = 1; k < 9; k++) { const yy = y + k * h / 9; f.push([ligne(x - w * .44 + 1, yy, x - 7, yy), null, mix(o.volet, '#000000', .22), 1], [ligne(x + w + 7, yy, x + w * 1.44 - 1, yy), null, mix(o.volet, '#000000', .22), 1]); } } const by = y + h * .66, bw = w + 18, bx = x - 9; f.push([ligne(bx, by, bx + bw, by), null, e, 2.6], [ligne(bx, y + h + 3, bx + bw, y + h + 3), null, e, 3]); const n = Math.max(3, Math.round(bw / 15)); for (let k = 0; k <= n; k++) { const xx = bx + k * bw / n; f.push([ligne(xx, by, xx, y + h + 3), null, e, 1.4]); if (k < n) { const m = xx + bw / n / 2, my = (by + y + h) / 2; f.push([ell(m, my, bw / n * .3, (y + h - by) * .3), null, e, 1.2]); } } return f; },
    lampadaire: (x, y, s, e, lum) => [[rect(x - 2.4 * s, y - 128 * s, 4.8 * s, 128 * s), e], [poly(x - 10 * s, y, x + 10 * s, y, x + 5 * s, y - 14 * s, x - 5 * s, y - 14 * s), e], [poly(x - 12 * s, y - 158 * s, x + 12 * s, y - 158 * s, x + 7 * s, y - 130 * s, x - 7 * s, y - 130 * s), lum], [poly(x - 15 * s, y - 158 * s, x + 15 * s, y - 158 * s, x, y - 170 * s), e], [rect(x - 9 * s, y - 131 * s, 18 * s, 4 * s), e]],
    chat: (x, y, s, c) => [[`M${x - 13 * s} ${y}C${x - 17 * s} ${y - 16 * s} ${x - 8 * s} ${y - 22 * s} ${x - 5 * s} ${y - 28 * s}L${x - 7 * s} ${y - 40 * s}L${x - 1 * s} ${y - 35 * s}L${x + 5 * s} ${y - 35 * s}L${x + 11 * s} ${y - 40 * s}L${x + 10 * s} ${y - 27 * s}C${x + 14 * s} ${y - 18 * s} ${x + 14 * s} ${y - 8 * s} ${x + 12 * s} ${y}Z`, c], [`M${x - 11 * s} ${y - 3 * s}C${x - 30 * s} ${y + 2 * s} ${x - 28 * s} ${y + 16 * s} ${x - 22 * s} ${y + 18 * s}`, null, c, 4 * s]],
    pot: (x, y, s, terre, vert, fleur) => { const f = []; for (const [a, b] of [[-9, -24], [0, -31], [9, -25], [-14, -15], [14, -16]]) f.push([`M${x} ${y - 12 * s}Q${x + a * .4 * s} ${y + b * .8 * s} ${x + a * s} ${y + b * s}`, null, vert, 2.4 * s]); for (const [a, b] of [[-9, -25], [0, -33], [9, -26], [-15, -15], [15, -16]]) f.push([circ(x + a * s, y + b * s, 4.6 * s), fleur]); f.push([poly(x - 10 * s, y - 13 * s, x + 10 * s, y - 13 * s, x + 7 * s, y, x - 7 * s, y), terre], [rect(x - 12 * s, y - 15 * s, 24 * s, 4 * s), mix(terre, '#000000', .15)]); return f; },
    citron: (x, y, s, jaune, vert, r = 1) => [[`M${x} ${y - 16 * s}C${x + 12 * s} ${y - 13 * s} ${x + 13 * s} ${y + 8 * s} ${x + 2 * s} ${y + 14 * s}L${x} ${y + 19 * s}L${x - 3 * s} ${y + 14 * s}C${x - 13 * s} ${y + 8 * s} ${x - 12 * s} ${y - 13 * s} ${x} ${y - 16 * s}Z`, jaune], [`M${x + 4 * s} ${y - 11 * s}Q${x + 9 * s} ${y - 4 * s} ${x + 6 * s} ${y + 4 * s}`, null, '#ffffff', 1.8 * s], [`M${x} ${y - 15 * s}Q${x + 14 * s * r} ${y - 34 * s} ${x + 32 * s * r} ${y - 26 * s}Q${x + 20 * s * r} ${y - 11 * s} ${x} ${y - 15 * s}Z`, vert]],
    carreau: (x, y, t, a, b, c, fond) => { const m = t / 2, q = t * .19; return [[rect(x, y, t, t), fond], [`M${x} ${y}L${x + m} ${y}Q${x + m} ${y + m} ${x} ${y + m}Z`, a], [`M${x + t} ${y + t}L${x + m} ${y + t}Q${x + m} ${y + m} ${x + t} ${y + m}Z`, a], [`M${x + t} ${y}L${x + t} ${y + m}Q${x + m} ${y + m} ${x + m} ${y}Z`, b], [`M${x} ${y + t}L${x} ${y + m}Q${x + m} ${y + m} ${x + m} ${y + t}Z`, b], [poly(x + m, y + m - q, x + m + q, y + m, x + m, y + m + q, x + m - q, y + m), c]]; }
  };
  window.OBJETS = O;

  const facette = (pts, c, c2) => [poly(...pts), c, c2];
  /* titres de couverture : lignes ajustées, renvoie le bas du bloc */
  const bloc = (doc, st, s, x, y, max, z0, z1, nb, o = {}) => { const r = D.ajuste(doc, st, s, max, z0, z1, nb), lh = r.z * (o.lh || 1.02); r.lignes.forEach((l, i) => D.titre(doc, st, l, x, y + r.z * .78 + i * lh, r.z, o)); return { bas: y + r.lignes.length * lh, z: r.z, n: r.lignes.length }; };
  /* la photo arrive déjà recadrée au format du style (voir « ratio ») : le moteur PDF ne sait pas découper une image */
  const cadrePhoto = (doc, ph, x, y, w, h) => doc.image(ph.src, x, y, w, h);
  const Z = (doc, formes) => D.pose(doc, formes, 0, 0, doc.p.w / W);

  /* ============================================================ MER */
  const mer = {
    id: 'mer', ratio: 1, nom: 'Grand large', phrase: 'Phare, voiles et houle. Pour le bord de mer et les îles.', police: '"Lilita One"', pol: 'mer', cadre: 'mer',
    palettes: [
      { nom: 'Atlantique', a: '#0E4C7A', b: '#2F8FC4', c: '#F2553D', ciel: '#BFE6F7', astre: '#FFC23C', papier: '#EAF6FC' },
      { nom: 'Lagon', a: '#0B5D63', b: '#25A5A0', c: '#FF7A45', ciel: '#C9F0EA', astre: '#FFD04A', papier: '#E8F8F5' },
      { nom: 'Couchant', a: '#33306B', b: '#6C6FC0', c: '#E8463C', ciel: '#FFD3B8', astre: '#FF8A3D', papier: '#F3F2FB' },
      { nom: 'Tempête', a: '#26343F', b: '#5E7E8E', c: '#E2A31B', ciel: '#D7E3E8', astre: '#F6E2A0', papier: '#EEF3F5' }],
    decor(p) {
      const f = [], b = '#ffffff', n = mix(p.a, '#000000', .35);
      f.push([rect(0, 0, W, H), p.ciel], [circ(176, 462, 96), p.astre]);
      f.push(...O.nuage(330, 318, 1.5, mix(p.ciel, b, .75)), ...O.nuage(38, 352, 1.1, mix(p.ciel, b, .6)), ...O.nuage(214, 392, .8, mix(p.ciel, b, .75)));
      f.push([courbe([[-20, 512], [60, 486], [150, 500], [230, 478], [320, 506], [420, 500]], [420, 540, -20, 540]), mix(p.b, p.ciel, .55)], [courbe([[-20, 520], [40, 508], [120, 516], [200, 500], [280, 520]], [280, 540, -20, 540]), mix(p.b, p.ciel, .3)]);
      f.push([rect(0, 524, W, 320), p.b]);
      for (let i = 0; i < 7; i++) f.push([rr(176 - 86 + i * 9 + (i % 2) * 14, 534 + i * 11, 172 - i * 20, 4.4, 2.2), mix(p.astre, p.b, .18 + i * .05)]);
      f.push(...O.voilier(300, 548, .9, n, b, p.c), ...O.voilier(84, 542, .5, n, b, b));
      /* falaise et phare */
      f.push([courbe([[352, 640], [372, 596], [398, 580], [416, 544], [452, 524], [500, 512], [560, 516], [620, 500]], [620, 700, 340, 700]), mix(p.a, '#3f3a34', .45)]);
      f.push([poly(416, 546, 452, 526, 446, 580, 426, 620, 404, 640, 398, 600), mix(p.a, '#8b7f70', .6)], [poly(500, 514, 540, 517, 528, 566, 504, 610, 486, 588), mix(p.a, '#8b7f70', .5)], [poly(560, 517, 600, 503, 600, 590, 572, 606), mix(p.a, '#8b7f70', .6)]);
      f.push([courbe([[404, 556], [440, 524], [500, 508], [560, 512], [620, 494]], [620, 516, 566, 524, 530, 532, 500, 524, 470, 540, 440, 544]), mix(p.a, '#5f9e5a', .62)]);
      f.push(...O.phare(500, 514, 1.22, b, p.c, n, '#FFE48A'), ...O.maison(556, 512, .46, b, p.c, p.b, n, '#FFE48A', n));
      f.push(...O.mouette(330, 420, 1.2, n), ...O.mouette(366, 396, .8, n), ...O.mouette(286, 452, .7, n), ...O.mouette(70, 420, .9, n));
      const v = [[626, 11, 5, mix(p.b, p.a, .3), 30], [664, 13, 4, mix(p.b, p.a, .52), -24], [706, 15, 4, mix(p.b, p.a, .74), 40], [752, 15, 3, p.a, -10], [800, 14, 3, mix(p.a, '#000000', .22), 60]];
      v.forEach(([y, a, m, c, d], k) => { f.push(O.vague(y, a, m, c, d)); const w = W / m; for (let i = -1; i <= m; i++) { const x0 = i * w + d + w * .14; f.push([`M${x0} ${y + a * .3 + 10}Q${x0 + w * .3} ${y - a * 1.1 + 10} ${x0 + w * .62} ${y + a * .25 + 10}`, null, mix(c, b, .5 - k * .05), 2.6]); } });
      return f;
    },
    couverture(doc, c) {
      const p = c.p, k = doc.p.w / W, n = mix(p.a, '#000000', .2);
      if (c.photo) {
        doc.rect(0, 0, doc.p.w, doc.p.h, { fill: p.ciel }); const R = 196, cx = 297.6, cy = 498;
        cadrePhoto(doc, c.photo, (cx - R) * k, (cy - R) * k, 2 * R * k, 2 * R * k);
        Z(doc, [[rect(0, 0, W, H) + D.circInv(cx, cy, R), p.ciel], ...O.nuage(30, 318, 1.3, mix(p.ciel, '#ffffff', .7)), ...O.nuage(440, 336, 1.2, mix(p.ciel, '#ffffff', .7)), [circ(cx, cy, R + 9), null, p.a, 22], [circ(cx, cy, R - 4), null, mix(p.a, '#ffffff', .55), 3], ...Array.from({ length: 12 }, (_, i) => [circ(cx + Math.cos(i * Math.PI / 6 + .26) * (R + 9), cy + Math.sin(i * Math.PI / 6 + .26) * (R + 9), 4.4), p.astre]), ...O.mouette(82, 420, 1.2, n), ...O.mouette(520, 432, 1, n), O.vague(708, 12, 4, p.b, 20), O.vague(744, 14, 4, mix(p.b, p.a, .5), -30), O.vague(784, 14, 3, p.a, 30)]);
      } else Z(doc, this.decor(p));
      D.titre(doc, 'mer', c.T.livret, 48 * k, 78 * k, 19 * k, { color: p.c === n ? n : D.lisible(p.c, p.ciel, 3.2) });
      const t = bloc(doc, 'mer', c.nom, 47 * k, 92 * k, 500 * k, 82 * k, 34 * k, 3, { color: n, lh: .98 });
      if (c.lieu) doc.block(c.lieu, 48 * k, t.bas + 8 * k, 500 * k, { size: 15 * k, bold: true, color: n });
    },
    bandeau(doc, p, haut) { const k = doc.p.w / W, y = haut ? 0 : doc.p.h - 26 * k; if (haut) { doc.rect(0, 0, doc.p.w, 14 * k, { fill: p.a }); D.pose(doc, [[courbe(Array.from({ length: 27 }, (_, i) => [i * 24 - 12, i % 2 ? 11 : 21]), [W + 20, 0, -12, 0]), p.a]], 0, 0, k); } else D.pose(doc, [[courbe(Array.from({ length: 27 }, (_, i) => [i * 24 - 12, i % 2 ? 2 : 11]), [W + 20, 30, -12, 30]), p.a]], 0, y, k); },
    tete(doc, p, titre, ic, x, y, w, z) { const r = z * .95; doc.circle(x + r, y + r, r, { fill: p.a }); doc.circle(x + r, y + r, r - 2.4, { stroke: '#ffffff', lw: 1 }); D.icone(doc, ic, x + r * .42, y + r * .42, r * 1.16, '#ffffff', 1.9); const t = bloc(doc, 'mer', titre, x + r * 2 + 10, y + r - z * .5, w - r * 2 - 10, z, z * .6, 1, { color: p.a }); D.pose(doc, [[courbe(Array.from({ length: 9 }, (_, i) => [i * 6, i % 2 ? 0 : 3.4])), null, p.c, 2]], x + r * 2 + 11, y + r + z * .5); return Math.max(r * 2, z + 10); }
  };

  /* ============================================================ MONTAGNE */
  const montagne = {
    id: 'montagne', ratio: 595 / 420, nom: 'Refuge', phrase: 'Sommets à facettes, sapins et chalet. Pour l’alpage et les stations.', police: '"Josefin Sans"', pol: 'montagne', cadre: 'montagne',
    palettes: [
      { nom: 'Premières neiges', a: '#15414B', b: '#4E8A97', c: '#D8432F', ciel: '#CFE6EC', astre: '#F7B25C', papier: '#EDF5F6' },
      { nom: 'Aube rose', a: '#3A2A55', b: '#8A6FA8', c: '#E0533F', ciel: '#F7C9BE', astre: '#FFF0D8', papier: '#F6F1F8' },
      { nom: 'Alpage', a: '#1F4A33', b: '#6C9A5B', c: '#C8501E', ciel: '#D5EAF3', astre: '#F9CF4A', papier: '#EFF5EC' },
      { nom: 'Nuit claire', a: '#122B4A', b: '#4B6E9E', c: '#E9A32C', ciel: '#9DBBD9', astre: '#F8F1D4', papier: '#EDF2F8' }],
    decor(p) {
      const f = [], b = '#ffffff', n = mix(p.a, '#000000', .35), g = alea(7);
      f.push([rect(0, 0, W, H), p.ciel], [rect(0, 322, W, 90), mix(p.ciel, '#F9C3B0', .32)], [rect(0, 404, W, 120), mix(p.ciel, '#F9C3B0', .68)]);
      f.push([circ(420, 372, 62), p.astre]);
      f.push([poly(-20, 560, 60, 452, 118, 500, 190, 418, 262, 492, 330, 436, 420, 512, 500, 440, 620, 540, 620, 620, -20, 620), mix(p.b, p.ciel, .62)]);
      const pic = (x, y, w, h, c1, c2) => { f.push([poly(x - w, y + h, x, y, x + w, y + h), c1], [poly(x, y, x + w, y + h, x + w * .18, y + h, x + w * .1, y + h * .5, x - w * .06, y + h * .3), c2]); f.push([poly(x, y, x + w * .36, y + h * .36, x + w * .24, y + h * .33, x + w * .17, y + h * .44, x + w * .06, y + h * .3, x - w * .06, y + h * .46, x - w * .16, y + h * .33, x - w * .28, y + h * .42, x - w * .38, y + h * .38), b], [poly(x, y, x + w * .36, y + h * .36, x + w * .24, y + h * .33, x + w * .17, y + h * .44, x + w * .06, y + h * .3, x - w * .05, y + h * .26), mix(p.b, b, .72)]); };
      pic(470, 420, 210, 250, mix(p.b, p.a, .12), mix(p.b, p.a, .4)); pic(150, 372, 250, 310, p.b, mix(p.b, p.a, .38)); pic(318, 470, 170, 210, mix(p.b, p.a, .3), mix(p.b, p.a, .58));
      f.push([courbe([[-20, 640], [90, 602], [210, 630], [330, 596], [470, 626], [620, 590]], [620, 720, -20, 720]), mix(p.a, p.b, .32)]);
      for (let i = 0; i < 26; i++) { const x = i * 24.4 - 6 + g() * 10; f.push(...O.sapin(x, 654 - Math.sin(i / 3.4) * 12 + g() * 8, .52 + g() * .22, mix(p.a, p.b, .18), mix(p.a, p.b, .04))); }
      f.push([courbe([[-20, 690], [110, 652], [260, 676], [400, 650], [620, 682]], [620, H, -20, H]), mix(p.ciel, b, .72)], [courbe([[-20, 744], [140, 716], [330, 748], [470, 730], [620, 752]], [620, H, -20, H]), b]);
      f.push(...O.fumee(356, 610, .8, mix(p.ciel, b, .6)), ...O.chalet(330, 728, 1.12, mix(p.c, '#6a4330', .55), b, '#FFD978', n));
      f.push(...O.sapin(66, 780, 1.9, p.a, n), ...O.sapin(132, 762, 1.2, p.a, n), ...O.sapin(536, 792, 2.1, p.a, n), ...O.sapin(470, 762, 1.15, p.a, n));
      f.push([ligne(214, 790, 226, 700), null, p.c, 5], [ligne(230, 792, 242, 702), null, p.c, 5], [`M224 706Q225 692 234 694`, null, p.c, 5], [`M240 708Q241 694 250 696`, null, p.c, 5], [ligne(208, 790, 204, 712), null, n, 2], [ell(208, 786, 6, 2.4), n]);
      f.push([courbe([[-20, 800], [120, 782], [300, 800], [450, 786], [620, 806]], [620, H, -20, H]), mix(p.ciel, b, .55)]);
      for (let i = 0; i < 44; i++) f.push([circ(g() * W, 290 + g() * 400, 1.2 + g() * 2.2), b]);
      return f;
    },
    couverture(doc, c) {
      const p = c.p, k = doc.p.w / W, n = mix(p.a, '#000000', .15);
      if (c.photo) {
        cadrePhoto(doc, c.photo, 0, 262 * k, W * k, 420 * k);
        const crete = [0, 372, 58, 322, 96, 346, 176, 270, 232, 330, 268, 306, 342, 366, 402, 312, 440, 340, 500, 286, 560, 344, 595, 326];
        Z(doc, [[`M0 0L${W} 0L` + ligne(...crete).slice(1).split('L').reverse().join('L') + 'Z', p.ciel], [ligne(...crete), null, '#ffffff', 9], [ligne(...crete), null, p.a, 3]]);
        const f = []; const g = alea(9); for (let i = 0; i < 17; i++) f.push(...O.sapin(i * 38 - 6 + g() * 12, 716 + g() * 14, 1 + g() * .7, p.a, mix(p.a, '#000000', .25))); f.push([courbe([[-20, 720], [140, 700], [330, 722], [470, 704], [620, 724]], [620, H, -20, H]), '#ffffff'], [courbe([[-20, 790], [140, 770], [330, 792], [620, 776]], [620, H, -20, H]), mix(p.ciel, '#ffffff', .4)]); Z(doc, f); D.pose(doc, O.chalet(0, 0, .62, mix(p.c, '#6a4330', .55), '#ffffff', '#FFD978', mix(p.a, '#000000', .35)), 470 * k, 764 * k, k);
      } else Z(doc, this.decor(p));
      const t = bloc(doc, 'montagne', c.nom, doc.p.w / 2, 62 * k, 490 * k, 66 * k, 30 * k, 3, { color: n, align: 'center', lh: .98 });
      doc.rect(doc.p.w / 2 - 24 * k, t.bas + 2 * k, 48 * k, 4 * k, { fill: p.c });
      D.titre(doc, 'montagne', c.T.livret, doc.p.w / 2, t.bas + 32 * k, 20 * k, { color: n, align: 'center' });
      if (c.lieu) doc.block(c.lieu, 50 * k, t.bas + 40 * k, 495 * k, { size: 13.5 * k, color: n, align: 'center' });
    },
    bandeau(doc, p, haut) { const k = doc.p.w / W; if (haut) D.pose(doc, [[poly(0, 0, W, 0, W, 12, 560, 20, 540, 14, 505, 30, 470, 12, 440, 22, 410, 12, 0, 12), p.b], [poly(0, 0, W, 0, W, 9, 580, 9, 556, 26, 530, 9, 0, 9), p.a]], 0, 0, k); else { const f = [], g = alea(5); for (let i = 0; i < 34; i++) f.push(...O.sapin(i * 18 + g() * 8, 30, .26 + g() * .16, p.a, mix(p.a, p.b, .3))); D.pose(doc, f, 0, doc.p.h - 24 * k, k); } },
    tete(doc, p, titre, ic, x, y, w, z) { const h = z * 1.75; D.pose(doc, [[poly(x, y + h, x + h * .72, y, x + h * 1.44, y + h), p.a], [poly(x + h * .72, y, x + h * .95, y + h * .32, x + h * .8, y + h * .27, x + h * .7, y + h * .37, x + h * .6, y + h * .27, x + h * .49, y + h * .32), '#ffffff', p.a, 1]]); D.icone(doc, ic, x + h * .72 - z * .42, y + h * .46, z * .84, '#ffffff', 2); const x1 = x + h * 1.44 + 8; const t = bloc(doc, 'montagne', titre, x1, y + h - z * 1.02, w - h * 1.44 - 8, z, z * .6, 1, { color: p.a }); doc.line(x, y + h, x + w, y + h, { color: p.a, lw: 1.6 }); return h + 4; }
  };

  /* ============================================================ VILLE */
  const ville = {
    id: 'ville', ratio: 331 / 300, nom: 'Faubourg', phrase: 'Façade, garde-corps et plaque émaillée. Pour les appartements en ville.', police: '"Limelight"', pol: 'ville', cadre: 'ville',
    palettes: [
      { nom: 'Plaque bleue', a: '#1B3C8C', b: '#1E6B4F', c: '#E4572E', ciel: '#7FA8D6', astre: '#FFDD7A', papier: '#EEF2FA', mur: '#E3E6EA' },
      { nom: 'Porte verte', a: '#14553F', b: '#9C2F3B', c: '#D9882B', ciel: '#A8CBD8', astre: '#FFE08A', papier: '#EDF5F1', mur: '#E8E9E4' },
      { nom: 'Brique', a: '#7B1F2B', b: '#27455C', c: '#E0A100', ciel: '#B9D3E3', astre: '#FFE28F', papier: '#F9EFF0', mur: '#D98E78' },
      { nom: 'Minuit', a: '#1C2541', b: '#3E5C99', c: '#F0803C', ciel: '#33457A', astre: '#FFD25E', papier: '#EEF0F7', mur: '#8E9BB8' }],
    decor(p, photo) {
      const f = [], b = '#ffffff', e = mix(p.a, '#0b0f1a', .72), mur = p.mur || '#E3E6EA', m2 = mix(mur, b, .5), m3 = mix(mur, e, .18), nuit = D.lum(p.ciel) < .2, lum = '#FFDF85', verre = mix(p.ciel, e, nuit ? .5 : .42);
      f.push([rect(0, 0, W, H), p.ciel], [circ(486, 66, 30), p.astre], ...O.nuage(40, 74, 1, mix(p.ciel, b, nuit ? .25 : .7)));
      /* toit de zinc et cheminées */
      for (const [x, w, h] of [[36, 44, 60], [262, 58, 70], [470, 46, 58]]) { f.push([rect(x, 128 - h, w, h), mix(mur, '#a5563f', .5)], [rect(x - 3, 126 - h, w + 6, 5), e]); const n = Math.floor(w / 13); for (let i = 0; i < n; i++) f.push([poly(x + 4 + i * 13, 126 - h, x + 12 + i * 13, 126 - h, x + 11 + i * 13, 112 - h, x + 5 + i * 13, 112 - h), '#B4583C']); }
      f.push([poly(0, 178, 0, 116, 20, 100, 575, 100, 595, 116, 595, 178), mix(p.a, '#8796a6', .72)]); for (let i = 1; i < 24; i++) f.push([ligne(i * 25, 101, i * 25 + (i - 12) * .8, 178), null, mix(p.a, '#5d6b7a', .72), 1]);
      for (const x of [86, 254, 422]) f.push([poly(x - 8, 178, x - 8, 126, x + 43, 100, x + 95, 126, x + 95, 178), m2], [arche(x + 12, 118, 62, 60), x === 254 ? lum : verre], [ligne(x + 43, 118, x + 43, 178), null, m2, 3], [ligne(x + 12, 150, x + 74, 150), null, m2, 2]);
      f.push([rect(0, 178, W, H - 178), mur], [rect(0, 176, W, 10), m3], [rect(0, 186, W, 4), m2]);
      for (let y = 214; y < 700; y += 26) f.push([ligne(0, y, W, y), null, mix(mur, e, .06), 1]);
      const lit = photo ? [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0] : [1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1], cx = [34, 186, 340, 492], w = 56; let i = 0;
      for (const y of [214, 372, 530]) { cx.forEach((x, k) => { const l = lit[i++]; f.push(...O.fenetreVille(x + 6, y, w, 112, { encre: e, pierre2: m2, pierre3: m3, cadre: b, verre: l ? lum : verre, rideau: l ? mix(lum, p.c, .3) : (k + y) % 3 ? mix(verre, b, .55) : null, volet: null })); }); f.push([rect(0, y + 122, W, 5), m3]); }
      f.push(...O.pot(210, 484, .8, p.c, p.b, p.c), ...O.pot(234, 484, .7, p.c, p.b, p.astre), ...O.chat(528, 638, .9, e), ...O.pot(48, 326, .7, p.c, p.b, p.astre), ...O.pot(74, 326, .8, p.c, p.b, p.c));
      /* rez-de-chaussée */
      f.push([rect(0, 676, W, 166), mix(mur, e, .1)], [rect(0, 672, W, 8), m3]); for (let y = 700; y < 830; y += 24) f.push([ligne(0, y, W, y), null, mix(mur, e, .22), 1.4]);
      f.push([arche(248, 692, 100, 150), m2], [arche(258, 702, 80, 140), p.a], [ligne(298, 706, 298, 842), null, mix(p.a, '#000000', .35), 2], [rect(268, 754, 22, 34), null, mix(p.a, b, .35), 1.6], [rect(306, 754, 22, 34), null, mix(p.a, b, .35), 1.6], [rect(268, 796, 22, 34), null, mix(p.a, b, .35), 1.6], [rect(306, 796, 22, 34), null, mix(p.a, b, .35), 1.6], [`M266 742Q266 712 298 710L298 742Z`, lum], [`M330 742Q330 712 298 710L298 742Z`, lum], [ligne(298, 710, 298, 742), null, p.a, 2.4], [circ(292, 792, 2.6), p.astre], [circ(304, 792, 2.6), p.astre]);
      f.push([rect(30, 712, 186, 130), p.b], [rect(42, 744, 162, 84), lum], [ligne(96, 744, 96, 828), null, p.b, 4], [ligne(150, 744, 150, 828), null, p.b, 4]); for (let k = 0; k < 9; k++) f.push([`M${28 + k * 21.2} 706L${28 + (k + 1) * 21.2} 706L${26 + (k + 1) * 21.6} 736Q${26 + (k + .5) * 21.6} 748 ${26 + k * 21.6} 736Z`, k % 2 ? b : p.c]);
      f.push([rect(388, 712, 180, 130), e], [rect(400, 734, 156, 94), mix(verre, b, .25)], [ligne(478, 734, 478, 828), null, e, 4], [rr(400, 714, 156, 14, 2), mix(e, b, .12)]); for (const [x, h] of [[412, 34], [428, 48], [446, 28], [492, 44], [512, 30], [532, 52]]) f.push([rr(x, 828 - h, 13, h, 2), [p.c, p.a, p.astre][(x + h) % 3]]);
      f.push(...O.lampadaire(366, 842, 1, e, lum)); return f;
    },
    couverture(doc, c) {
      const p = c.p, k = doc.p.w / W; Z(doc, this.decor(p, !!c.photo));
      if (c.photo) { const x = 132, y = 356, w = 331, h = 300; const e = mix(p.a, '#0b0f1a', .72), m2 = mix(p.mur || '#E3E6EA', '#ffffff', .5); D.pose(doc, [[rect(x - 26, y - 22, w + 52, h + 30), m2]], 0, 0, k); cadrePhoto(doc, c.photo, x * k, y * k, w * k, h * k); const f = [[rect(x - 26, y - 22, w + 52, 46) + '', null], [rect(x, y, w, h), null, '#ffffff', 7], [rect(x - 4, y - 4, w + 8, h + 8), null, e, 2]]; f.push([ligne(x - 30, y + h - 62, x + w + 30, y + h - 62), null, e, 4], [ligne(x - 30, y + h + 6, x + w + 30, y + h + 6), null, e, 5]); for (let i = 0; i <= 26; i++) { const xx = x - 30 + i * (w + 60) / 26; f.push([ligne(xx, y + h - 62, xx, y + h + 6), null, e, 1.8]); if (i < 26) f.push([ell(xx + (w + 60) / 52, y + h - 28, 4.6, 19), null, e, 1.4]); } D.pose(doc, f, 0, 0, k); }
      const py = c.photo ? 196 : 330, r = D.ajuste(doc, 'ville', c.nom, 392 * k, 50 * k, 24 * k, 2), hh = (r.lignes.length * r.z * 1.08 + (c.lieu ? 62 : 42) * k + 22 * k);
      const bx = 76 * k, bw = 443 * k, by = py * k - (c.photo ? 10 * k : 0); doc.rect(bx + 4 * k, by + 6 * k, bw, hh, { fill: mix(p.mur || '#E3E6EA', '#0b0f1a', .45), radius: 9 * k }); doc.rect(bx, by, bw, hh, { fill: p.b, radius: 9 * k }); doc.rect(bx + 7 * k, by + 7 * k, bw - 14 * k, hh - 14 * k, { fill: p.a, stroke: '#ffffff', lw: 1.6 * k, radius: 5 * k });
      for (const [a, b] of [[14, 14], [bw / k - 14, 14], [14, hh / k - 14], [bw / k - 14, hh / k - 14]]) doc.circle(bx + a * k, by + b * k, 2 * k, { fill: '#dfe5ee' });
      D.titre(doc, 'ville', c.T.livret, doc.p.w / 2, by + 34 * k, 15 * k, { color: p.astre, align: 'center' }); r.lignes.forEach((l, i) => D.titre(doc, 'ville', l, doc.p.w / 2, by + 42 * k + r.z * (.82 + i * 1.08), r.z, { color: '#ffffff', align: 'center' })); if (c.lieu) doc.block(c.lieu, bx + 20 * k, by + hh - 34 * k, bw - 40 * k, { size: doc.fit(c.lieu, bw - 44 * k, 12.5 * k, true, 6), bold: true, color: '#ffffff', align: 'center' });
    },
    bandeau(doc, p, haut) { const k = doc.p.w / W, e = mix(p.a, '#0b0f1a', .5), y = haut ? 0 : doc.p.h - 24 * k, f = []; if (haut) { f.push([rect(0, 0, W, 5), p.a], [ligne(0, 9, W, 9), null, e, 1.6], [ligne(0, 25, W, 25), null, e, 1.6]); for (let i = 0; i < 40; i++) { const x = i * 15 + 5; f.push([ligne(x - 7.5, 9, x - 7.5, 25), null, e, 1], [ell(x, 17, 4.4, 6), null, e, 1]); } } else f.push([rect(0, 8, W, 16), p.a], [rect(0, 4, W, 1.6), p.b]); D.pose(doc, f, 0, y, k); },
    tete(doc, p, titre, ic, x, y, w, z) { const h = z * 1.75, r = D.ajuste(doc, 'ville', titre, w - h - 46, z * .92, z * .5, 1), tw = D.larg(doc, 'ville', r.lignes[0], r.z), bw = h + tw + 26; doc.rect(x, y, bw, h, { fill: p.b, radius: 5 }); doc.rect(x + 3, y + 3, bw - 6, h - 6, { fill: p.a, stroke: '#ffffff', lw: .9, radius: 3 }); D.icone(doc, ic, x + h * .24, y + h * .24, h * .52, p.astre, 1.9); D.titre(doc, 'ville', r.lignes[0], x + h * .95, y + h / 2 + r.z * .3, r.z, { color: '#ffffff' }); return h + 4; }
  };

  /* ============================================================ CAMPAGNE */
  const campagne = {
    id: 'campagne', ratio: 463 / 386, nom: 'Grand pré', phrase: 'Collines, ferme et tournesols. Pour les gîtes et chambres d’hôtes.', police: '"Sansita"', pol: 'campagne', cadre: 'campagne',
    palettes: [
      { nom: 'Juillet', a: '#2E5E3A', b: '#8DB84A', c: '#D9512C', ciel: '#BFE3EE', astre: '#F7BE2E', papier: '#F1F7E8' },
      { nom: 'Lavande', a: '#4B3B78', b: '#8E7CC3', c: '#E07A2F', ciel: '#DCE9F5', astre: '#F6C445', papier: '#F3F0FA' },
      { nom: 'Vendanges', a: '#5B2338', b: '#A9A03C', c: '#D8791C', ciel: '#F2D9B5', astre: '#F0A230', papier: '#F9F1EE' },
      { nom: 'Rosée', a: '#1F5A54', b: '#7FBFA0', c: '#EB6A5B', ciel: '#D9F0F0', astre: '#FFD66B', papier: '#EBF6F2' }],
    decor(p) {
      const f = [], b = '#ffffff', n = mix(p.a, '#000000', .35);
      f.push([rect(0, 0, W, H), p.ciel], [circ(120, 372, 54), p.astre]); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + .1; f.push([ligne(120 + Math.cos(a) * 66, 372 + Math.sin(a) * 66, 120 + Math.cos(a) * (i % 2 ? 80 : 92), 372 + Math.sin(a) * (i % 2 ? 80 : 92)), null, p.astre, 5]); }
      f.push(...O.nuage(380, 322, 1.4, mix(p.ciel, b, .8)), ...O.nuage(234, 372, .9, mix(p.ciel, b, .8)), ...O.montgolfiere(470, 392, .72, p.c, mix(p.c, b, .75), n));
      f.push([courbe([[-20, 520], [90, 470], [220, 506], [350, 456], [480, 494], [620, 452]], [620, 640, -20, 640]), mix(p.b, p.ciel, .5)], [courbe([[-20, 566], [120, 520], [270, 556], [420, 508], [620, 556]], [620, 700, -20, 700]), mix(p.b, p.ciel, .2)]);
      for (let i = 0; i < 9; i++) f.push(...O.peuplier(24 + i * 17, 552 - Math.sin(i / 3) * 16, .34 + (i % 3) * .05, mix(p.a, p.b, .3), mix(p.a, p.b, .12)));
      /* grande colline cultivée */
      f.push([courbe([[-20, 640], [140, 574], [330, 590], [480, 552], [620, 590]], [620, 850, -20, 850]), p.b]);
      for (let i = 0; i < 9; i++) f.push([courbe([[330 + i * 34, 588 - i * 4 + (i > 5 ? (i - 5) * 7 : 0)], [340 + i * 44, 640], [350 + i * 62, 720]]), null, mix(p.b, p.a, .32), 3]);
      f.push(...O.pin(446, 602, .56, n, mix(p.a, p.b, .1), mix(p.a, p.b, .3)), ...O.maison(230, 628, 1.18, mix(p.astre, b, .84), p.c, p.a, p.a, '#FFE39A', n), ...O.peuplier(330, 624, .92, p.a, mix(p.a, '#000000', .2)), ...O.peuplier(352, 630, .74, p.a, mix(p.a, '#000000', .2)), ...O.olivier(136, 632, .62, n, mix(p.a, p.b, .25), mix(p.a, p.b, .5)));
      f.push([`M226 628C232 664 300 676 262 716C230 750 150 760 164 842L258 842C240 778 330 760 336 716C340 676 254 664 238 628Z`, mix(p.astre, b, .72)]);
      f.push(...O.botte(416, 676, .9, mix(p.astre, '#a06a1c', .2), mix(p.astre, b, .25)), ...O.botte(492, 700, 1.1, mix(p.astre, '#a06a1c', .2), mix(p.astre, b, .25)));
      f.push([courbe([[-20, 730], [90, 700], [160, 728], [180, 842]], [-20, 842]), mix(p.b, p.a, .45)], [courbe([[250, 842], [330, 760], [460, 738], [620, 752]], [620, 842]), mix(p.b, p.a, .45)]);
      for (let i = 0; i < 6; i++) f.push([rr(330 + i * 50, 742 - i * 2, 7, 52, 3), mix(p.astre, b, .8)]); f.push([ligne(318, 758, 600, 746), null, mix(p.astre, b, .8), 6], [ligne(318, 778, 600, 766), null, mix(p.astre, b, .8), 6]);
      f.push(...O.tournesol(44, 700, 1.15, p.astre, '#5a3418', p.a), ...O.tournesol(112, 754, .95, p.astre, '#5a3418', p.a), ...O.tournesol(548, 770, 1.1, p.astre, '#5a3418', p.a), ...O.tournesol(470, 806, .8, p.astre, '#5a3418', p.a)); return f;
    },
    couverture(doc, c) {
      const p = c.p, k = doc.p.w / W, n = mix(p.a, '#000000', .1);
      if (c.photo) {
        const x = 66, y = 288, w = 463, h = 386; doc.rect(0, 0, doc.p.w, doc.p.h, { fill: p.ciel }); Z(doc, [...O.nuage(-20, 250, 1.4, mix(p.ciel, '#ffffff', .7)), ...O.nuage(480, 262, 1.4, mix(p.ciel, '#ffffff', .7)), [courbe([[-20, 660], [140, 600], [330, 640], [480, 590], [620, 640]], [620, H, -20, H]), p.b]]);
        const f = [[rect(x - 18, y - 18, w + 36, h + 36), '#ffffff']]; const nb = 20, nh = 17; for (let i = 0; i <= nb; i++) for (const yy of [y - 18, y + h + 18]) f.push([circ(x - 18 + i * (w + 36) / nb, yy, 6.6), yy < 400 ? p.ciel : p.b]); for (let i = 0; i <= nh; i++) for (const xx of [x - 18, x + w + 18]) { const yy = y - 18 + i * (h + 36) / nh; f.push([circ(xx, yy, 6.6), yy < 618 ? p.ciel : p.b]); }
        Z(doc, f); cadrePhoto(doc, c.photo, x * k, y * k, w * k, h * k);
        Z(doc, [...O.tournesol(58, 726, 1.05, p.astre, '#5a3418', p.a), ...O.tournesol(122, 768, .85, p.astre, '#5a3418', p.a), ...O.tournesol(540, 742, 1.1, p.astre, '#5a3418', p.a), ...O.tournesol(478, 786, .8, p.astre, '#5a3418', p.a)]);
      } else Z(doc, this.decor(p));
      D.titre(doc, 'campagne', c.T.livret, 50 * k, 76 * k, 20 * k, { color: D.lisible(p.c, p.ciel, 3.2) });
      const t = bloc(doc, 'campagne', c.nom, 49 * k, 90 * k, 500 * k, 78 * k, 32 * k, 2, { color: n, lh: .96 }); if (c.lieu) doc.block(c.lieu, 50 * k, t.bas + 8 * k, 490 * k, { size: 15 * k, bold: true, color: n });
    },
    bandeau(doc, p, haut, nu) { const k = doc.p.w / W; if (haut) D.pose(doc, [[courbe([[-10, 10], [90, 18], [200, 9], [330, 20], [450, 10], [605, 18]], [605, 0, -10, 0]), p.b], [courbe([[-10, 6], [120, 11], [280, 4], [420, 12], [605, 5]], [605, 0, -10, 0]), p.a]], 0, 0, k); else { const f = [[courbe([[-10, 14], [120, 6], [280, 15], [430, 5], [605, 9]], [605, 40, -10, 40]), p.b], [courbe([[-10, 17], [160, 10], [330, 14], [605, 11]], [605, 40, -10, 40]), p.a]]; if (!nu) for (const x of [36, 48, 58]) f.unshift(...O.peuplier(x, 13, .22, p.a, mix(p.a, '#000000', .2))); if (!nu) f.unshift(...O.maison(84, 11, .2, '#ffffff', p.c, p.a, p.a, p.astre, p.a)); D.pose(doc, f, 0, doc.p.h - 28 * k, k); } },
    tete(doc, p, titre, ic, x, y, w, z) { const r = z * .98, f = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; f.push([circ(x + r + Math.cos(a) * r * .8, y + r + Math.sin(a) * r * .8, r * .3), p.astre]); } D.pose(doc, f); doc.circle(x + r, y + r, r * .8, { fill: p.a }); D.icone(doc, ic, x + r * .5, y + r * .5, r, '#ffffff', 1.9); bloc(doc, 'campagne', titre, x + r * 2 + 12, y + r - z * .52, w - r * 2 - 12, z * 1.04, z * .6, 1, { color: p.a }); D.pose(doc, [[`M0 2Q30 -3 62 1T120 0`.replace('T120 0', 'Q92 5 120 0'), null, p.b, 3]], x + r * 2 + 13, y + r + z * .54); return r * 2 + 2; }
  };

  /* ============================================================ MIDI */
  const midi = {
    id: 'midi', ratio: 359 / 452, nom: 'Plein sud', phrase: 'Arche, citrons et carreaux de ciment. Pour le Midi, la Corse, le Pays basque.', police: '"Carter One"', pol: 'midi', cadre: 'sud',
    palettes: [
      { nom: 'Faïence', a: '#1F4E9E', b: '#5E8C4A', c: '#F2B31B', ciel: '#A9DBF0', astre: '#FFCF3F', papier: '#EDF3FC', mur: '#FFFFFF' },
      { nom: 'Bougainvillier', a: '#A3195B', b: '#3F7F6B', c: '#F59A23', ciel: '#BFE4EE', astre: '#FFD255', papier: '#FCEFF5', mur: '#FFF7FB' },
      { nom: 'Ocre rouge', a: '#A63A1E', b: '#5C7A3A', c: '#E8A524', ciel: '#A8D8E8', astre: '#FFD66B', papier: '#FBF0EA', mur: '#F9D9A8' },
      { nom: 'Pinède', a: '#1E5B4C', b: '#7BA05B', c: '#EE8434', ciel: '#BCE5E6', astre: '#FFD35C', papier: '#ECF5F1', mur: '#F2FAF6' }],
    cadreTuiles(p) { const f = [], t = W / 11, m = p.mur; for (let i = 0; i < 11; i++) for (const y of [0, H - t]) f.push(...O.carreau(i * t, y, t, p.a, p.b, p.c, m)); const n = 14, th = (H - 2 * t) / n; for (let j = 0; j < n; j++) for (const x of [0, W - t]) f.push(...O.carreau(x, t + j * th, t, p.a, p.b, p.c, m).map(s => s)); f.push([rect(t, t, W - 2 * t, H - 2 * t), null, p.a, 3]); return f; },
    decor(p) {
      const f = [], b = '#ffffff', n = mix(p.a, '#000000', .45), X = 118, Y = 292, w = 359, h = 452;
      f.push([rect(0, 0, W, H), p.mur]);
      f.push([arche(X, Y, w, h), p.ciel], [circ(236, 420, 42), p.astre]); f.push(...O.nuage(330, 400, .9, mix(p.ciel, b, .75)));
      f.push([rect(X, 520, w, 60), mix(p.a, p.ciel, .35)]); for (let i = 0; i < 6; i++) f.push([ligne(196 + i * 5, 528 + i * 8, 276 - i * 5, 528 + i * 8), null, mix(p.astre, b, .4), 2]); f.push(...O.voilier(330, 534, .5, n, b, p.c));
      f.push([courbe([[X, 560], [190, 540], [260, 566], [340, 548], [477, 530]], [477, 744, 118, 744]), mix(p.b, p.ciel, .25)], [courbe([[X, 622], [220, 590], [340, 612], [477, 580]], [477, 744, 118, 744]), p.b]);
      f.push(...O.maison(392, 610, .82, mix(p.c, b, .55), mix(p.a, '#c65a34', .7), p.a, p.a, '#FFE39A', n), ...O.peuplier(322, 612, .92, mix(p.b, '#0f2e22', .55), mix(p.b, '#0f2e22', .72)), ...O.peuplier(300, 618, .7, mix(p.b, '#0f2e22', .55), mix(p.b, '#0f2e22', .72)), ...O.peuplier(456, 606, .8, mix(p.b, '#0f2e22', .55), mix(p.b, '#0f2e22', .72)), ...O.olivier(190, 646, .95, mix(n, '#8a7a66', .6), mix(p.b, '#6f8f6c', .4), mix(p.b, b, .3)));
      f.push([rect(X, 690, w, 54), mix(p.c, b, .7)]); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) f.push(...((i + j) % 2 ? [[rect(X + i * w / 9, 690 + j * 27, w / 9, 27), mix(p.a, b, .15)]] : []));
      f.push(...O.pot(152, 742, 1.5, mix(p.a, '#c65a34', .75), p.b, p.a === '#A3195B' ? p.c : '#E0457B'), ...O.pot(446, 742, 1.6, mix(p.a, '#c65a34', .75), p.b, p.c));
      /* épaisseur du mur, puis encadrement */
      f.push([arche(X - 14, Y - 14, w + 28, h + 14) + arche(X, Y, w, h, true), mix(p.mur, p.a, .16)], [arche(X, Y, w, h), null, p.a, 3], [arche(X - 14, Y - 14, w + 28, h + 14), null, p.a, 2]);
      return [...f, ...this.cadreTuiles(p), ...this.citrons(p)];
    },
    citrons(p) { const v = mix(p.b, '#0f3a24', .4); return [[`M58 262C100 252 130 280 128 318`, null, mix(v, '#6a4a2a', .5), 3], ...O.citron(92, 286, .95, p.astre, v), ...O.citron(126, 336, 1.05, p.astre, v, -1), [`M537 262C500 250 470 270 470 300`, null, mix(v, '#6a4a2a', .5), 3], ...O.citron(506, 284, 1, p.astre, v, -1), ...O.citron(474, 322, .85, p.astre, v)]; },
    couverture(doc, c) {
      const p = c.p, k = doc.p.w / W, X = 118, Y = 292, w = 359, h = 452;
      if (c.photo) { doc.rect(0, 0, doc.p.w, doc.p.h, { fill: p.mur }); cadrePhoto(doc, c.photo, X * k, Y * k, w * k, h * k); Z(doc, [[rect(0, 0, W, H) + arche(X, Y, w, h, true), p.mur], [arche(X - 14, Y - 14, w + 28, h + 14) + arche(X, Y, w, h, true), mix(p.mur, p.a, .16)], [arche(X, Y, w, h), null, p.a, 3], [arche(X - 14, Y - 14, w + 28, h + 14), null, p.a, 2], ...this.cadreTuiles(p), ...this.citrons(p), ...O.pot(132, 760, 1.4, mix(p.a, '#c65a34', .75), p.b, p.c), ...O.pot(464, 760, 1.4, mix(p.a, '#c65a34', .75), p.b, p.c)]); }
      else Z(doc, this.decor(p));
      const t = bloc(doc, 'midi', c.nom, doc.p.w / 2, 82 * k, 430 * k, 60 * k, 28 * k, 2, { color: p.a, align: 'center', lh: 1.02 }); D.titre(doc, 'midi', c.T.livret, doc.p.w / 2, t.bas + 22 * k, 19 * k, { color: D.lisible(p.c, p.mur, 3.2), align: 'center' }); if (c.lieu) doc.block(c.lieu, 90 * k, t.bas + 30 * k, 415 * k, { size: doc.fit(c.lieu, 400 * k, 13 * k, true, 7), bold: true, color: p.a, align: 'center' });
    },
    bandeau(doc, p, haut) { const k = doc.p.w / W, t = haut ? 24 : 18, f = []; for (let i = 0; i * t < W; i++) f.push(...O.carreau(i * t, 0, t, p.a, p.b, p.c, p.mur)); f.push([ligne(0, haut ? t : 0, W, haut ? t : 0), null, p.a, 1.6]); D.pose(doc, f, 0, haut ? 0 : doc.p.h - t * k, k); },
    tete(doc, p, titre, ic, x, y, w, z) { const h = z * 1.7, a = h * .82; D.pose(doc, [[arche(x, y, a, h), p.a], [arche(x + 3, y + 3, a - 6, h - 6), null, '#ffffff', 1]]); D.icone(doc, ic, x + a / 2 - z * .42, y + h * .36, z * .84, '#ffffff', 2); bloc(doc, 'midi', titre, x + a + 11, y + h * .5 - z * .42, w - a - 11, z, z * .6, 1, { color: p.a }); doc.rect(x + a + 12, y + h - 5, Math.min(90, w * .3), 4, { fill: p.c, radius: 2 }); return h + 3; }
  };

  /* ============================================================ NEUTRE */
  const neutre = {
    id: 'neutre', ratio: 595 / 552, nom: 'Page blanche', phrase: 'Une initiale, une clé, beaucoup d’air. S’accorde avec tous les intérieurs.', police: '"Jost"', pol: 'neutre', cadre: '',
    palettes: [
      { nom: 'Sauge', a: '#2F4A41', b: '#A9BFB2', c: '#E27D60', ciel: '#DCE7E0', astre: '#F2C879', papier: '#F1F5F2' },
      { nom: 'Encre', a: '#20242C', b: '#9AA3B2', c: '#3B6CF4', ciel: '#E4E8EE', astre: '#C9D3E6', papier: '#F2F4F7' },
      { nom: 'Argile', a: '#5A3A2E', b: '#C9A08B', c: '#2F7F79', ciel: '#F0DFD6', astre: '#E9C46A', papier: '#F8F2EE' },
      { nom: 'Bleu lin', a: '#27456B', b: '#A6BFDA', c: '#D9654B', ciel: '#DFE9F4', astre: '#F3D48B', papier: '#F0F5FA' }],
    fond: p => [[rect(0, 0, W, H), '#ffffff'], [rect(0, 0, W, 552), p.ciel], [rect(0, 552, 595, 6), p.c]],
    cle(p) {
      const n = p.a, x = 452, f = [];
      f.push([circ(x, 150, 70) + D.circInv(x, 150, 46), n], [circ(x, 150, 58), null, mix(n, '#ffffff', .35), 1.6], [rect(x - 9, 214, 18, 226), n], [rect(x - 9, 214, 6, 226), mix(n, '#ffffff', .22)], [rr(x - 18, 218, 36, 11, 3), n], [rr(x - 15, 234, 30, 7, 3), n]);
      f.push([poly(x + 9, 372, x + 58, 372, x + 58, 390, x + 46, 390, x + 46, 402, x + 58, 402, x + 58, 428, x + 9, 428), n]);
      f.push([`M${x - 58} 158C${x - 96} 190 ${x - 104} 214 ${x - 100} 244`, null, p.c, 3], [poly(x - 100, 238, x - 74, 262, x - 74, 372, x - 128, 372, x - 128, 262), p.c], [circ(x - 101, 262, 6), p.ciel], [ligne(x - 116, 300, x - 86, 300), null, '#ffffff', 3], [ligne(x - 116, 314, x - 86, 314), null, '#ffffff', 3], [ligne(x - 116, 328, x - 98, 328), null, '#ffffff', 3]);
      return f;
    },
    decor(p) { return [...this.fond(p), ...this.cle(p)]; },
    couverture(doc, c) {
      const p = c.p, k = doc.p.w / W;
      if (c.photo) { cadrePhoto(doc, c.photo, 0, 0, W * k, 552 * k); Z(doc, [[rect(0, 552, W, H - 552), '#ffffff'], [rect(0, 552, W, 6), p.c]]); }
      else { Z(doc, this.fond(p)); const i = (String(c.nom).replace(/^(l[ae]s?|l['’]|the|un|une|gîte|villa|chalet|studio)\s*/i, '').replace(/[^0-9A-Za-zÀ-ÿ]/g, '')[0] || 'L').toUpperCase(), z = Math.min(560, 340 / (D.larg(doc, 'neutre', i, 1000) / 1000)); D.titre(doc, 'neutre', i, 30 * k, 506 * k, z * k, { color: mix(p.ciel, '#ffffff', .62) }); Z(doc, this.cle(p)); }
      const t = bloc(doc, 'neutre', c.nom, 48 * k, 590 * k, 490 * k, 60 * k, 26 * k, 2, { color: p.a, lh: 1.04 }); D.titre(doc, 'neutre', c.T.livret, 49 * k, 782 * k, 17 * k, { color: D.lisible(p.c) }); if (c.lieu) doc.block(c.lieu, 49 * k, t.bas + 4 * k, 490 * k, { size: 13.5 * k, color: p.a });
    },
    bandeau(doc, p, haut) { const k = doc.p.w / W; if (haut) { doc.rect(0, 0, doc.p.w, 5 * k, { fill: p.c }); } else doc.line(49 * k, doc.p.h - 40 * k, doc.p.w - 49 * k, doc.p.h - 40 * k, { color: p.a, lw: .7 }); },
    tete(doc, p, titre, ic, x, y, w, z) { doc.line(x, y, x + w, y, { color: p.a, lw: 1.4 }); bloc(doc, 'neutre', titre, x, y + 9, w - z * 1.6, z * 1.12, z * .6, 1, { color: p.a }); D.icone(doc, ic, x + w - z * 1.15, y + 9, z * 1.1, D.lisible(p.c), 1.5); return z * 1.35 + 9; }
  };

  const L = [mer, montagne, ville, campagne, midi, neutre];
  window.STYLES = L; window.style = id => L.find(s => s.id === id) || L[0];
  window.bloc = bloc;
  /* palette effective : palette du style + couleurs choisies */
  window.palette = (st, i, a, c) => { const p = Object.assign({}, st.palettes[i] || st.palettes[0]); if (D.hexOk(a)) { p.a = D.lisible(a, '#ffffff', 4.5); p.b = mix(a, '#ffffff', .4); p.papier = mix(a, '#ffffff', .92); p.ciel = mix(a, '#ffffff', .74); } if (D.hexOk(c)) p.c = c; return p; };
})();
