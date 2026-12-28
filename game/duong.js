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
    DUONG.bo = nguoi(2, '#d9a7a0', '#5b6680');
  }
  const DUONG = self.DUONG = { dung, den: bat, csgt: null, bo: null };
})();
