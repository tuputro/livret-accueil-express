#!/usr/bin/env python3
"""Fabrique glyphes/<style>.js : contours des polices de titre (licence OFL) pour les dessiner dans les PDF.
   Usage : python3 tools/glyphes.py <dossier node_modules contenant les paquets @fontsource>"""
import sys, json, os
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from playwright.sync_api import sync_playwright
nm = sys.argv[1]
F = {'mer': ('lilita-one', 400), 'montagne': ('josefin-sans', 700), 'ville': ('limelight', 400), 'campagne': ('sansita', 800), 'midi': ('carter-one', 400), 'neutre': ('jost', 500)}
CH = ''.join(chr(c) for c in range(33, 127)) + 'ÀÂÄÇÈÉÊËÎÏÔÖÙÛÜÁÍÓÚÑÌÒàâäçèéêëîïôöùûüáíóúñìòßœŒæ¡¿«»°’‘“”–…€'
class P(BasePen):
    def __init__(s, gs, k): super().__init__(gs); s.o = []; s.k = k; s.x = s.y = 0
    # coordonnées relatives au point courant, entiers, le signe moins sert de séparateur
    def f(s, *p):
        q = [(round(x * s.k), -round(y * s.k)) for x, y in p]; t = ''
        for x, y in q:
            for v in (x - s.x, y - s.y): t += (' ' if t and v >= 0 else '') + str(v)
        s.x, s.y = q[-1]; return t
    def _moveTo(s, p): s.o.append('m' + s.f(p)); s.x0, s.y0 = s.x, s.y
    def _lineTo(s, p): s.o.append('l' + s.f(p))
    def _curveToOne(s, a, b, c): s.o.append('c' + s.f(a, b, c))
    def _qCurveToOne(s, a, b): s.o.append('q' + s.f(a, b))
    def _closePath(s): s.o.append('z'); s.x, s.y = s.x0, s.y0
out = {}
with sync_playwright() as pw:
    b = pw.chromium.launch(); t = b.new_page()
    for sid, (pkg, w) in F.items():
        base = f'{nm}/@fontsource/{pkg}/files/{pkg}-latin-{w}-normal'
        f = TTFont(base + '.woff'); k = 1000 / f['head'].unitsPerEm; cm = f.getBestCmap(); gs = f.getGlyphSet(); g = {}
        for c in ' ' + CH:
            n = cm.get(ord(c))
            if not n: print(pkg, 'manque', c); continue
            p = P(gs, k); gs[n].draw(p); g[c] = [round(gs[n].width * k), ''.join(p.o)]
        import base64
        d = base64.b64encode(open(base + '.woff2', 'rb').read()).decode()
        kern = t.evaluate('''async ([d,ch])=>{const f=new FontFace('X',`url(data:font/woff2;base64,${d})`);await f.load();document.fonts.add(f);const c=document.createElement('canvas').getContext('2d');c.font='1000px X';c.fontVariantLigatures='none';const w={},m=s=>c.measureText(s).width;for(const a of ch)w[a]=m(a);const o={};for(const a of ch)for(const b of ch){const k=Math.round(m(a+b)-w[a]-w[b]);if(Math.abs(k)>=18&&Math.abs(k)<260)(o[a]=o[a]||{})[b]=k}document.fonts.delete(f);return o}''', [d, [c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZÉÈÀabcdefghijklmnopqrstuvwxyzéèàç’.,' if c in g]])
        # paires groupées : {a: {valeur: "lettres"}}
        K = {}
        for a, m in kern.items():
            r = {}
            for x, v in m.items(): r.setdefault(str(v), []).append(x)
            K[a] = {v: ''.join(x) for v, x in r.items()}
        out[sid] = {'cap': round(getattr(f['OS/2'], 'sCapHeight', 700) * k) or 700, 'g': g, 'k': K}
        print(sid, len(g), 'glyphes', sum(len(m) for m in kern.values()), 'paires')
    b.close()
d = os.path.join(os.path.dirname(__file__), '..', 'glyphes'); os.makedirs(d, exist_ok=True)
for k, v in out.items():
    s = '/* contours de police sous licence OFL, fabriqués par tools/glyphes.py */\n(window.GLYPHES=window.GLYPHES||{}).' + k + '=' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(d, k + '.js'), 'w').write(s); print(k, len(s) // 1024, 'Ko')
