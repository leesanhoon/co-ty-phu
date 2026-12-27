# Camera đổi lượt có xuyên nhà không: thử mọi cặp ô (cách 3), nhà cao tối đa, bắn tia theo đường bay
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page(viewport={'width': 640, 'height': 360}); t.set_default_timeout(280000)
    t.goto('http://127.0.0.1:18190/?nhe&nghive&man=nha'); t.wait_for_function('window.XONG||window.HONG'); print('nap', t.evaluate("window.HONG||'ok'"))
    print(t.evaluate(r"""()=>{ window.requestAnimationFrame=()=>0; const T=THREE,H=game.H,ng=game.ng,c=CANH.cam,ra={},cap=[]; for(const o in CANH.lo) CANH.nha(+o,0,4); CANH.scene.updateMatrixWorld(true);
      const muc=[]; let caoMax=0; CANH.scene.traverse(o=>{ if(!o.isMesh||!o.visible||o.isSkinnedMesh) return; const x=new T.Box3().setFromObject(o); if(x.max.y>.6) muc.push(o); });
      for(const o in CANH.lo){ const x=new T.Box3().setFromObject(CANH.lo[o].g); caoMax=Math.max(caoMax,x.max.y); }
      const ray=new T.Raycaster(), d=new T.Vector3(); let n=0,hong=0,buoc=0;
      for(let a=0;a<40;a+=3) for(let z=1;z<40;z+=3){ if(a===z) continue; H.luot=0; game.datNg(0,a); game.datNg(1,z); game.camera(1,true); H.luot=1; let tr=c.position.clone(), dinh=0, h=null; n++;
        for(let i=0;i<50;i++){ game.camera(.05); d.copy(c.position).sub(tr); const l=d.length(); dinh=Math.max(dinh,c.position.y); if(l>1e-4){ ray.set(tr,d.normalize()); ray.far=l; buoc++; const q=ray.intersectObjects(muc,false)[0]; if(q&&!h){ let o=q.object,ten=[]; while(o&&ten.length<4){ if(o.name) ten.push(o.name); o=o.parent; } h=ten.join('<')+' y'+q.point.y.toFixed(1); } } tr.copy(c.position); }
        if(h){ hong++; ra[h.split(' y')[0]]=(ra[h.split(' y')[0]]||0)+1; if(cap.length<14) cap.push([a,z,h]); } }
      return JSON.stringify({capThu:n,xuyen:hong,tia:buoc,nhaCaoNhat:+caoMax.toFixed(1),vat:ra,vd:cap},null,1); }""")); b.close()
