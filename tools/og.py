#!/usr/bin/env python3
"""python3 tools/og.py : fabrique og.png (1200 x 630) à partir de la scène d'accueil. Demande Playwright."""
import os, re, threading, functools, http.server
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=R)); threading.Thread(target=srv.serve_forever, daemon=True).start()
scene = re.search(r'<svg class="s-maison"[\s\S]*?</svg>', open(R + '/index.html', encoding='utf8').read())[0]
html = f'''<!doctype html><meta charset="utf-8"><base href="http://127.0.0.1:{srv.server_port}/"><link rel="stylesheet" href="assets/fonts/fonts.css"><link rel="stylesheet" href="accueil.css"><style>body{{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:#BDE4F5}}.s-maison{{position:absolute;left:0;top:-32px;width:1200px;height:750px}}h1{{position:absolute;left:62px;top:54px;margin:0;width:620px;font:800 76px/1 Sansita;color:#12483A}}p{{position:absolute;left:62px;top:312px;margin:0;font:700 31px Cabin;color:#0B332A}}img{{position:absolute;left:600px;top:196px;width:292px;transform:rotate(-5deg);box-shadow:0 26px 40px -18px rgba(11,51,42,.7)}}</style>{scene}<h1>Le livret d’accueil qui répond à vos voyageurs</h1><p>PDF, QR et cinq langues. 29 € par logement.</p><img src="assets/p/1.svg">'''
with sync_playwright() as p:
    b = p.chromium.launch(); t = b.new_page(viewport=dict(width=1200, height=630)); t.goto(f'http://127.0.0.1:{srv.server_port}/robots.txt'); t.set_content(html); t.wait_for_timeout(900); t.screenshot(path=R + '/og.png'); b.close()
