# Chụp mockup có giao diện: chup_ui.py <ảnh nền> <ra.png> [mockup-ui|mockup-mua]
import os, sys
from playwright.sync_api import sync_playwright
G = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 1920, 'height': 1080})
    g.goto(f'file://{G}/design/{sys.argv[3] if len(sys.argv) > 3 else 'mockup-ui'}.html?nen=file://{os.path.abspath(sys.argv[1])}'); g.evaluate('document.fonts.ready')
    g.wait_for_function("document.getElementById('nen').naturalWidth>0"); g.wait_for_timeout(300)
    print(g.evaluate("[...document.querySelectorAll('.the,button')].filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1).map(e=>e.className+e.textContent)"))
    g.screenshot(path=sys.argv[2]); b.close()
