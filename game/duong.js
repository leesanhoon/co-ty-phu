/* Sự kiện giữa đường: đèn giao thông ở bốn góc, cảnh sát giao thông, người đi bộ. main.js lo thời gian và camera.
   DUONG.dung() sau CANH.nap; DUONG.den(k, 'do'|'xanh', giây); DUONG.csgt, DUONG.bo là người, bình thường ẩn. */
(function () {
  'use strict';
  const T = THREE, C = CANH, R = Math.PI / 180, den = []; let so = {};
  const bong = m => new T.MeshStandardMaterial({ color: m, emissive: m, emissiveIntensity: 0, roughness: .4 });
  function soDem(t) { if (so[t]) return so[t]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ff4a3a'; g.font = '800 54px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(t, 32, 51); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; return so[t] = x; }
  function cot(k) {
    const s = 15.7, th = C.gocDi(k), sat = C.mau('#3d4548', .5, .5), den_ = C.mau('#15181a', .6), P = (d, z) => [...C.vt(k, s, d), z];
    C.hop(.16, .16, 4.5, ...P(3.55, C.HE + 2.25), sat, th); C.hop(2.5, .1, .1, ...P(2.35, C.HE + 4.4), sat, th);
    const g = new T.Group(); g.position.copy(C.V(...P(1.3, C.HE + 4.05))); g.rotation.y = th * R; C.scene.add(g); C.hop(.46, .24, 1.72, 0, 0, -.1, den_, 0, g);
    const o = {}; [['do', '#ff2a1c', .5], ['vang', '#ffb300', .1], ['xanh', '#17d45c', -.3]].forEach(([t, m, y]) => { const b = o[t] = new T.Mesh(new T.CircleGeometry(.16, 24), bong(m)); b.position.set(0, y, .125); g.add(b); });
    const dem = o.dem = new T.Mesh(new T.PlaneGeometry(.36, .36), new T.MeshBasicMaterial({ map: soDem('') })); dem.position.set(0, -.7, .125); g.add(dem); den[k] = o; bat(k, 'xanh');
  }
  function bat(k, mau, giay) { const o = den[k]; for (const t of ['do', 'vang', 'xanh']) { const b = t === mau; o[t].material.emissiveIntensity = b ? 2.2 : 0; o[t].material.color.setScalar(b ? 1 : .16).multiply(o[t].material.emissive); } o.dem.material.map = soDem(giay ? String(giay) : ''); }
  function nguoi(loai, ao, quan) { const p = NGUOI.tao(loai, ao, quan); p.bac(-1); p.g.rotation.order = 'YXZ'; p.g.visible = false; C.scene.add(p.g); return p; }
  function dung() {
    for (let k = 0; k < 4; k++) cot(k);
    const c = DUONG.csgt = nguoi(0, '#c39a4e', '#b58d45'), mu = new T.Group(), vai = C.mau('#b58d45', .8), den_ = C.mau('#171411', .35);
    const tru = (r1, r2, h, y, m) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 24), m); o.position.y = y; o.castShadow = true; mu.add(o); return o; }; tru(.125, .12, .06, 0, den_); tru(.17, .13, .055, .055, vai); const l = tru(.12, .12, .012, -.025, den_); l.scale.set(.9, 1, .75); l.position.z = .075; const sao = new T.Mesh(new T.SphereGeometry(.018, 8, 6), C.mau('#ffc93c', .25, 1)); sao.position.set(0, .03, .13); mu.add(sao); c.mu = mu; c.g.add(mu);
    const gay = new T.Group(); for (let i = 0; i < 5; i++) { const o = new T.Mesh(new T.CylinderGeometry(.022, .022, .11, 10), C.mau(i % 2 ? '#f4f1e8' : '#d0261b', .5)); o.position.y = .02 + i * .11; o.castShadow = true; gay.add(o); } c.gay = gay; c.g.add(gay); c.buoc(0, 0);
    DUONG.bo = nguoi(2, '#d9a7a0', '#5b6680'); DUONG.khach = nguoi(0, '#c9683c', '#3b4a6b');
    const cp = DUONG.cuop = NGUOI.tao(1, '#1b1b1d', '#1b1b1d', '#1b1b1d'); cp.bac(1); cp.g.rotation.order = 'YXZ'; cp.g.visible = false; C.scene.add(cp.g); DUONG.rap = rap();
  }
  function rap() { // rạp cưới, mặt trước là +Z; hop nhận (x, -z, y)
    const g = new T.Group(), do_ = C.mau('#b3140f', .6), vang = C.mau('#ffcf5a', .4, .3), trang = C.mau('#fff4ea', .8), hong = C.mau('#f08aa0', .6); g.visible = false; C.scene.add(g);
    for (const x of [-1.9, 1.9]) for (const z of [-1.1, 1.1]) { C.hop(.09, .09, 2.6, x, z, 1.3, vang, 0, g); }
    const mai = new T.Mesh(new T.CylinderGeometry(.25, 2.95, .85, 4, 1), trang); mai.geometry.rotateY(Math.PI / 4); mai.scale.z = .62; mai.position.y = 3.02; mai.castShadow = true; g.add(mai);
    for (const z of [-1.28, 1.28]) for (let i = 0; i < 8; i++) C.hop(.5, .04, .34, -1.79 + i * .511, z, 2.45, i % 2 ? do_ : trang, 0, g);
    const b = C.chu(['LỄ THÀNH HÔN'], 2.7, .52, { nen: '#b3140f', vien: '#ffcf5a', cao: .7 }); b.position.set(0, 2.5, 1.34); g.add(b);
    C.hop(3.6, 2.2, .05, 0, 0, .025, do_, 0, g); const cau = new T.SphereGeometry(.13, 14, 10); for (const x of [-1.9, 1.9]) for (let i = 0; i < 9; i++) { const o = new T.Mesh(cau, [hong, trang, do_][i % 3]); o.position.set(x + Math.sin(i * 2.4) * .13, .35 + i * .24, 1.1 + Math.cos(i * 2.4) * .13); o.castShadow = true; g.add(o); }
    for (const x of [-1.15, 1.15]) { const o = new T.Mesh(new T.CylinderGeometry(.42, .5, .74, 24), do_); o.position.set(x, .37, -.35); o.castShadow = true; g.add(o); const m = new T.Mesh(new T.CylinderGeometry(.44, .44, .03, 24), trang); m.position.set(x, .755, -.35); g.add(m); }
    for (const [t, x] of [['q_doanhnhan', -.38], ['q_aodai', .38]]) { const p = new T.Group(); p.add(C.ban(t)); p.position.set(x, .05, .75); g.add(p); } // chú rể vest, cô dâu áo dài
    return g;
  }
  function ngoiSau(i) { // khách ngồi sau xe máy của người chơi i
    const p = NGUOI.tao(0, '#c9683c', '#3b4a6b', '#c9683c'); p.bac(1); p.xe.removeFromParent(); p.xe = null; p.banh = []; p.bo = {}; p.on = false; p.cfg = Object.assign({}, p.cfg, { yen: [0, .92, -.74], tay: [.2, .98, -.3], san: [.2, .4, -.5], nga: .02, chongChan: null }); if (C.dt) p.g.traverse(o => { o.castShadow = false; }); return p;
  }
  const DUONG = self.DUONG = { ngoiSau, khach: null, cuop: null, rap: null, dung, den: bat, csgt: null, bo: null };
})();
