/* Góc quay điện ảnh: chỉ cho lần đầu tiên trong ván và sự kiện đặc biệt.
   PHIM.quay([{ d: giây, f(x, o), chu, phu, khi: [[x, việc]] }], { giu, chu }) trả về Promise, xong hoặc bị bỏ qua thì gọi ok.
   f đặt o.a (chỗ đứng), o.b (điểm nhìn), o.f (góc mở) theo x từ 0 tới 1. PHIM.ve(dt) trả về o, hoặc null khi không quay. */
(function () {
  'use strict';
  const T = THREE, C = CANH, $ = s => document.querySelector(s), em = x => x * x * (3 - 2 * x), tron = (a, b, x) => a + (b - a) * x, P = (k, s, d, z) => C.V(...C.vt(k, s, d), z);
  let ds = null, j = 0, t = 0, ok = null, giu = false, giuSau = false, tat = false; const o = { a: new T.Vector3(), b: new T.Vector3(), f: 50 }, lan = new Set();
  try { const x = localStorage.getItem('ctp-phim'); tat = x === null ? matchMedia('(prefers-reduced-motion:reduce)').matches : x === '0'; } catch (e) { }
  { const q = new URLSearchParams(location.search); if (q.has('man') && !q.has('phim') || q.get('phim') === '0') tat = true; if (q.get('phim') === '1') tat = false; } // màn thử thì tắt, trừ khi có ?phim=1
  const lam = (c, x) => (c.khi || []).forEach(k => { if (!k.xong && x >= k[0]) { k.xong = true; k[1](); } });
  function bang() { const c = ds && ds[j]; document.body.classList.toggle('phim', !!ds && !giu); $('#phim').hidden = !ds || giu; if (c) { $('#phimten').textContent = c.chu || ''; $('#phimphu').textContent = c.phu || ''; } }
  function het() { const f = ok; ok = null; if (giu && ds) { t = ds[j].d; } else ds = null; document.body.classList.remove('phim'); $('#phim').hidden = true; f && f(); }
  function quay(x, c = {}) { if (ok) het(); if (tat) { x.forEach(q => lam(q, 1)); return Promise.resolve(false); } ds = x; j = 0; t = 0; giu = false; bang(); giuSau = !!c.giu; return new Promise(r => { ok = () => r(true); }); }
  function bo() { if (!ok) return; ds.forEach(q => lam(q, 1)); if (giuSau) { j = ds.length - 1; giu = true; } het(); }
  function ve(dt) {
    if (!ds) return null; if (ok) { t += dt; while (t >= ds[j].d) { lam(ds[j], 1); if (j === ds.length - 1) { ds[j].f(1, o); if (giuSau) giu = true; het(); return o; } t -= ds[j].d; j++; bang(); } lam(ds[j], t / ds[j].d); }
    ds[j].f(Math.min(1, t / ds[j].d), o); return o;
  }
  const xoa = () => { ds = null; giu = giuSau = false; const f = ok; ok = null; document.body.classList.remove('phim'); $('#phim').hidden = true; return f; };
  // ---------- các cảnh
  const tai = (g, x, y, z) => g.localToWorld(new T.Vector3(x, y, z)), dai = p => p.b > 1 ? 4.6 : 2.7;
  // quay căn nhà: thử nhiều đường máy, lấy đường ít bị cột, cổng, dây che mặt tiền nhất
  function duongNha(l, H) {
    const c = Math.min(H, 11), vat = [], ray = new T.Raycaster(), h = new T.Vector3(), w = l.c.w * .36, dich = []; C.scene.updateMatrixWorld();
    C.scene.traverseVisible(m => { if (!m.isMesh || m.isSkinnedMesh) return; let q = m; while (q && q !== l.g) q = q.parent; if (!q) vat.push(m); });
    for (const y of [.9, c * .45, c * .8]) for (const x of [-w, 0, w]) dich.push(P(l.k, l.s + x, 4.5, y));
    let tot = null; for (const [s0, s1] of [[-2.6, -.6], [2.6, .6], [-1.2, 1.2], [1.2, -1.2], [-4, -2], [4, 2], [-.4, .4], [-5, -3.4], [5, 3.4], [-3.2, -2.4], [3.2, 2.4], [-1.8, -1], [1.8, 1]]) for (const d of [-2.7, -1.2, -.2]) {
      let k = 0; for (const x of [0, .5, 1]) { const a = P(l.k, l.s + tron(s0, s1, x), d, tron(1.7, 2.6, x)); for (const g of dich) { h.copy(g).sub(a); ray.far = h.length(); ray.set(a, h.normalize()); if (ray.intersectObjects(vat, false).length) k++; } }
      if (!tot || k < tot.che) tot = { s0, s1, d, che: k }; if (!k) return tot;
    }
    return tot;
  }
  const DUONG = {1:[-4,-2,-2.7],2:[-2.6,-0.6,-2.7],4:[-2.6,-0.6,-2.7],5:[-2.6,-0.6,-2.7],6:[-2.6,-0.6,-2.7],8:[-2.6,-0.6,-2.7],9:[-2.6,-0.6,-2.7],11:[-0.4,0.4,-2.7],12:[-2.6,-0.6,-2.7],14:[-1.2,1.2,-2.7],15:[-2.6,-0.6,-2.7],16:[-1.2,1.2,-2.7],18:[-2.6,-0.6,-1.2],19:[-1.2,1.2,-0.2],21:[-2.6,-0.6,-2.7],22:[-2.6,-0.6,-2.7],24:[-2.6,-0.6,-2.7],25:[-3.2,-2.4,-2.7],26:[-2.6,-0.6,-2.7],28:[-2.6,-0.6,-2.7],29:[-2.6,-0.6,-2.7],31:[-2.6,-0.6,-0.2],32:[-2.6,-0.6,-1.2],34:[2.6,0.6,-2.7],35:[-2.6,-0.6,-2.7],36:[2.6,0.6,-2.7],38:[-2.6,-0.6,-2.7],39:[-2.6,-0.6,-2.7]}; // tools/duong_nha.py tính sẵn, vì dò lúc chơi làm khựng hình
  const duong = l => { const o = Object.keys(C.lo).find(k => C.lo[k] === l), g = DUONG[o] || [-2.6, -.6, -2.7]; return { s0: g[0], s1: g[1], d: g[2] }; };
  // góc mở vừa đủ để căn nhà lọt khung từ chân tới đỉnh
  const khungNha = (l, H, g) => { const c = Math.min(H, 11), kc = 5 - g.d; return Math.max(46, Math.min(74, 2 * Math.atan((c * .56 + .6) / Math.hypot(kc, g.s1)) * 180 / Math.PI)); };
  const CANH_ = {
    mo(ng, ten, cuoi) { // bay qua bốn miền, lướt qua từng người, hạ xuống sau lưng người đi đầu
      const bay_ = [
        { chu: 'Miền Tây', f(x, o) { const s = tron(-17, -2, x); o.a.copy(P(0, s, 0, tron(11.5, 7.4, em(x)))); o.b.copy(P(0, s + 11, .4, 1.2)); o.f = 50; } },
        { chu: 'Sài Gòn', f(x, o) { const s = tron(-9, 4, x); o.a.copy(P(1, s, -.6, 1.25)); o.b.copy(P(1, s + 9, .8, 2.6)); o.f = 56; } },
        { chu: 'Miền Trung', f(x, o) { const s = tron(7, -5, x); o.a.copy(P(2, s, -2.5, 2)); o.b.copy(P(2, s + 3.4, 5, 2.3)); o.f = 54; } },
        { chu: 'Hà Nội', f(x, o) { const s = tron(-8, 3, x); o.a.copy(P(3, s, 0, tron(2, 7.5, em(x)))); o.b.copy(P(3, s + 10, .4, 2.4)); o.f = 52; } }].map(c => Object.assign(c, { d: 1.9 }));
      const nguoi = ng.map((p, i) => ({ d: 1.15, chu: ten(i), f(x, o) { const z = dai(p); o.a.copy(tai(p.g, tron(1.15, .35, em(x)), 1.55, z)); o.b.copy(tai(p.g, 0, 1.15, 0)); o.f = 42; } }));
      const A = new T.Vector3(), B = new T.Vector3(); return [...bay_, ...nguoi, { d: 1.7, chu: cuoi.chu, f(x, o) { cuoi.dich(A, B); const q = em(x), g = cuoi.g; o.a.copy(tai(g, 2.2, 4.6, -7)).lerp(A, q); o.b.copy(tai(g, 0, 1, 1)).lerp(B, q); o.f = 52; } }];
    },
    tung(p, xa) { return [{ d: 2.7, f(x, o) { const q = em(Math.max(0, Math.min(1, (x - .42) / .34))); o.a.copy(tai(p.g, tron(.75, .25, q), tron(.4, 2.5, q), xa + tron(2.5, 1.5, q))); o.b.copy(tai(p.g, 0, tron(.75, .25, q), tron(.6, xa + .2, q))); o.f = tron(50, 40, q); } }]; },
    mua(l, H, lam_) { const g = duong(l), c = Math.min(H, 11), F = khungNha(l, H, g); return [{ d: 2.9, khi: [[.4, lam_]], f(x, o) { const q = em(x); o.a.copy(P(l.k, l.s + tron(g.s0, g.s1, q), g.d, tron(1.7, 2.6, q))); o.b.copy(P(l.k, l.s, 5, tron(1.1, c * .5, q))); o.f = tron(42, F, q); } }]; },
    xay(l, H, lam_) { const g = duong(l), c = Math.min(H, 11), F = khungNha(l, H, g); return [{ d: 3.1, khi: [[.12, lam_]], f(x, o) { const q = em(x); o.a.copy(P(l.k, l.s + tron(g.s0, g.s1, q), g.d, tron(1.7, 2.6, q))); o.b.copy(P(l.k, l.s, 5, tron(c * .4, c * .5, q))); o.f = F; } }]; },
    thue(p, l, H, chu, phu) { const c = Math.min(H, 11), z = dai(p), g = duong(l), F = khungNha(l, H, g); return [{ d: 1.5, chu, f(x, o) { const q = em(x); o.a.copy(tai(p.g, .5, 1.6, z - .5 * q)); o.b.copy(tai(p.g, 0, 1.3, 0)); o.f = tron(42, 34, q); } }, { d: 1.8, chu, phu, f(x, o) { const q = em(x); o.a.copy(P(l.k, l.s + tron(g.s0, g.s1, q), g.d, tron(1.7, 2.6, q))); o.b.copy(P(l.k, l.s, 5, tron(1.6, c * .5, q))); o.f = F; } }]; },
    cuop(cho, xe, d0, lan_) { let r = 0; const d = Math.max(-1.6, Math.min(1.6, lan_ * .8 + d0 * .2)), xa = xe > 1 ? 7 : 4.6; return [{ d: 2.6, f(x, o) { r += .55; const q = 1 - x * .6; o.a.copy(cho(-xa + x * .8, d)).setY((xe > 1 ? 2.3 : 1.3) + Math.sin(r * 1.7) * .035 * q); o.b.copy(cho(4, lan_ * .7 + d0 * .3)).setY(.9 + Math.sin(r * 2.3) * .05 * q); o.f = 58; } }]; },
    phasan(p, chu) { return [{ d: 4.2, chu, phu: 'Phá sản', f(x, o) { const q = em(x); o.a.copy(tai(p.g, tron(.7, .2, q), tron(1.6, 4.1, q), tron(2.8, 10.5, q))); o.b.copy(tai(p.g, 0, tron(1.2, .8, q), 0)); o.f = tron(40, 46, q); } }]; },
    thang(p, ten, nha, goc) { const z = p.b > 1 ? 5 : 3.3; return [{ d: 3.6, chu: ten + ' thắng', phu: 'Làm chủ cả phố', f(x, o) { if (goc) { const v = goc.a.clone().sub(goc.b).applyAxisAngle(new T.Vector3(0, 1, 0), tron(-.16, .16, em(x))); o.a.copy(goc.b).addScaledVector(v, tron(1.08, .92, x)); o.b.copy(goc.b).setY(1); o.f = 46; return; } const g = tron(-1.05, 1.05, em(x)); o.a.copy(tai(p.g, Math.sin(g) * z * .8, tron(1.2, 1.9, x), Math.cos(g) * z)); o.b.copy(tai(p.g, 0, 1.15, 0)); o.f = 44; } },
      ...nha.map(({ l, H, chu }) => { const g = duong(l), c = Math.min(H, 11), F = khungNha(l, H, g); return { d: 1.5, chu, f(x, o) { o.a.copy(P(l.k, l.s + tron(g.s0, g.s1, x), g.d, tron(1.7, 2.6, x))); o.b.copy(P(l.k, l.s, 5, c * .5)); o.f = F; } }; }),
      { d: 3, f(x, o) { const q = em(x), g = tron(.35, 0, q); o.a.set(Math.sin(g) * 52, tron(20, 40, q), Math.cos(g) * 52); o.b.set(0, 1.5, 0); o.f = 50; } }]; }
  };
  $('#phim').onclick = bo; addEventListener('keydown', e => { if (!ok || !['Space', 'Enter', 'Escape'].includes(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); bo(); }, true);
  self.PHIM = { quay, bo, ve, xoa, canh: CANH_, duongNha, lan, dau: k => !tat && !lan.has(k) && !!lan.add(k), get dang() { return !!ok; }, get co() { return !!ds; }, get tat() { return tat; }, doi() { tat = !tat; try { localStorage.setItem('ctp-phim', tat ? '0' : '1'); } catch (e) { } if (tat) bo(); return tat; } };
})();
