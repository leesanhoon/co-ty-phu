# Kiểm trang thật: tải, tiếng, phòng qua link giữa hai trình duyệt, Game Hub
from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); loi = []
    t = b.new_page(viewport={'width': 1920, 'height': 1080}); t.set_default_timeout(150000); t.on('pageerror', lambda e: loi.append(str(e))); t.on('response', lambda r: loi.append(f'{r.status} {r.url}') if r.status >= 400 else None); ws = []; t.on('websocket', lambda w: ws.append(w.url))
    t.goto('https://cotyphu.tanninh.id.vn/?nhe&nghive'); t.wait_for_function('window.XONG||window.HONG'); print('nap', t.evaluate("window.HONG||'ok'"), t.evaluate("[...document.scripts].map(s=>s.src.split('/').pop()).join(' ')"))
    t.click('text=Mời bạn qua link'); t.wait_for_timeout(1500); t.screenshot(path='asset/bang/that_phong.png'); print('nut:', t.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim())"))
    r = t.evaluate("fetch('am/loi/hn_1.mp3').then(r=>r.arrayBuffer()).then(b=>new AudioContext().decodeAudioData(b)).then(b=>b.duration)"); print('giong hn_1 giay', round(r, 1)); print('ws', ws)
    h = b.new_page(viewport={'width': 1920, 'height': 1080}); h.goto('https://game.tanninh.id.vn/'); h.wait_for_timeout(2500); print('hub', h.evaluate("({the:document.body.innerText.includes('Cờ Tỷ Phú Phố Việt'),anh:[...document.images].filter(i=>i.complete&&!i.naturalWidth).length,tran:document.documentElement.scrollWidth>innerWidth})")); h.screenshot(path='asset/bang/that_hub.png'); print('loi', loi[:6]); b.close()
