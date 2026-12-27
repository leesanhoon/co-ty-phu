# Kiểm nhãn toàn tuyến: chồng nhau hoặc ra ngoài khung. kiem_nhan.py <tuyen.png>
import os, sys
from playwright.sync_api import sync_playwright
G = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 1920, 'height': 1080}); g.goto(f'file://{G}/design/mockup-tuyen.html?nen=file://{os.path.abspath(sys.argv[1])}'); g.wait_for_function("document.getElementById('nen').naturalWidth>0"); g.evaluate('document.fonts.ready')
    r = g.evaluate("""()=>{const a=[...document.querySelectorAll('.n')].map(e=>[e.textContent,e.getBoundingClientRect()]),r=[];a.forEach(([t,q],i)=>{if(q.left<0||q.top<0||q.right>1920||q.bottom>1080)r.push('NGOAI '+t);for(const [u,w] of a.slice(i+1))if(q.left<w.right&&w.left<q.right&&q.top<w.bottom&&w.top<q.bottom)r.push('CHONG '+t+' / '+u)});return [a.length,r]}""")
    print(r); b.close()
