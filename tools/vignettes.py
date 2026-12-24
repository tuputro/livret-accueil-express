#!/usr/bin/env python3
"""python3 tools/vignettes.py : convertit les vues de tools/.vues (créées par build.mjs) en petites images WebP. Demande Playwright et Pillow."""
import glob, io, os, re
from PIL import Image
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
with sync_playwright() as p:
    b = p.chromium.launch(); t = b.new_page(device_scale_factor=2)
    for f in sorted(glob.glob(R + '/tools/.vues/*/*.svg')):
        s = open(f, encoding='utf8').read(); w, h = map(float, re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', s).groups()); L = 440 if w > h else 320; H = round(L * h / w); t.set_viewport_size(dict(width=L, height=H)); t.set_content(f'<style>body{{margin:0}}svg{{display:block;width:{L}px;height:{H}px}}</style>{s}')
        o = f.replace('/tools/.vues/', '/assets/')[:-3] + 'webp'; os.makedirs(os.path.dirname(o), exist_ok=True); Image.open(io.BytesIO(t.screenshot())).convert('RGB').save(o, quality=80, method=6); print(os.path.relpath(o, R), os.path.getsize(o) // 1024, 'Ko')
    b.close()
