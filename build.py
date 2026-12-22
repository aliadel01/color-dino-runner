"""Builds the single-file version: python3 build.py -> Desert_Run.html"""
import base64, pathlib, re

root = pathlib.Path(__file__).parent
read = lambda path: (root / path).read_text(encoding='utf-8')
data_uri = lambda m: "'data:image/png;base64," + base64.b64encode((root / m[1]).read_bytes()).decode() + "'"

html = read('index.html')
html = re.sub(r'<link rel="stylesheet" href="(.+?)">', lambda m: f'<style>\n{read(m[1])}</style>', html)
html = re.sub(r'<script src="(.+?)"></script>', lambda m: f'<script>\n{read(m[1])}</script>', html)
html = re.sub(r"'(assets/\w+\.png)'", data_uri, html)
(root / 'Desert_Run.html').write_text(html, encoding='utf-8')
