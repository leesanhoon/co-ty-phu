# Đo chuyển động bằng số: chân trụ có trượt không, xe có giật vận tốc, đi ngang, xoay đột ngột không. do_cd.py
import os, threading, functools, http.server, json
from playwright.sync_api import sync_playwright
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=G + '/game')); threading.Thread(target=s.serve_forever, daemon=True).start()
CHAN = """()=>{const ra={};for(let l=0;l<3;l++){const p=NGUOI.tao(l,'#fff');p.bac(-1);CANH.scene.add(p.g);p.g.position.set(0,0,0);const v=1.1,dt=1/60,w=b=>new THREE.Vector3().setFromMatrixPosition(b.matrixWorld);for(let i=0;i<40;i++){p.g.position.z+=v*dt;p.buoc(dt,v)}let cu=null,tr=[],lo=9,hi=-9;for(let i=0;i<150;i++){p.g.position.z+=v*dt;p.buoc(dt,v);p.g.updateMatrixWorld(true);const f=['muiT','muiP','chanT','chanP'].map(k=>w(p.X[k]));const y=f.map(q=>q.y);const m=y.indexOf(Math.min(...y.slice(0,2)));lo=Math.min(lo,y[m]);hi=Math.max(hi,y[m]);if(cu&&cu.m===m)tr.push(Math.abs(f[m].z-cu.f[m].z)/dt);cu={f,m}}tr.sort((a,b)=>a-b);ra[l]={truot_tb:+(tr.reduce((a,b)=>a+b)/tr.length).toFixed(3),truot_90:+tr[Math.floor(tr.length*.9)].toFixed(3),mui_y:[+lo.toFixed(3),+hi.toFixed(3)]};CANH.scene.remove(p.g)}return ra}"""
XE = """async([b,o,n])=>{const L=[],p=game.ng[0],g=p.g;p.bac(b);game.datNg(0,o);game.H.luot=0;const goc=p.buoc;p.buoc=(dt,v)=>{goc(dt,v);if(dt)L.push([dt,v,g.position.x,g.position.z,g.rotation.y])};await game.gapThu(0,o,n,null);p.buoc=goc;let gia=0,ngang=0,xoay=0,vm=0;for(let i=1;i<L.length;i++){const[a,v,x,z,y]=L[i],q=L[i-1],dx=x-q[2],dz=z-q[3],d=Math.hypot(dx,dz);if(a<.004)continue;gia=Math.max(gia,Math.abs(v-q[1])/a);vm=Math.max(vm,Math.abs(v));if(d>.01)ngang=Math.max(ngang,Math.abs(dx*Math.cos(y)-dz*Math.sin(y))/d);let r=y-q[4];r=Math.atan2(Math.sin(r),Math.cos(r));xoay=Math.max(xoay,Math.abs(r)/a)}return{khung:L.length,giay:+L.reduce((a,q)=>a+q[0],0).toFixed(2),vmax:+vm.toFixed(1),giaToc:+gia.toFixed(1),lechHuong:+(Math.asin(Math.min(1,ngang))*57.3).toFixed(0),xoayDoGiay:+(xoay*57.3).toFixed(0)}}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 320, 'height': 240}); t.set_default_timeout(100000); loi = []; t.on('pageerror', lambda e: loi.append(str(e)))
    t.goto(f'http://127.0.0.1:{s.server_address[1]}/?nghive&nhe&man=nha'); t.wait_for_function('window.XONG||window.HONG'); print(t.evaluate("window.HONG||'ok'")); t.evaluate("document.querySelectorAll('dialog').forEach(d=>d.close())")
    if t.evaluate('!!self.DONGTAC'): print('chan', json.dumps(t.evaluate(CHAN)))
    for bac, o, n in [(0, 2, 3), (1, 6, 8), (2, 6, 8), (3, 14, 11), (1, 20, 1), (2, 20, 2), (1, 25, -3)]: print('xe', bac, 'o', o, 'buoc', n, t.evaluate(XE, [bac, o, n]), flush=True)
    print('loi', loi); b.close()
