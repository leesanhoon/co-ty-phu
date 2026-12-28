/* Đợt trời và sự kiện vùng: mưa ngập, chợ nổi, triều cường, bão, tắc đường. Luật ở luat.js, đây chỉ là hình và tiếng.
   TROI.dung() sau DUONG.dung(); TROI.dat(loai | null); TROI.di(dt, chỗ các người chơi) mỗi khung hình; TROI.goc(loai) trả góc máy giới thiệu. */
(function () {
  'use strict';
  const T = THREE, C = CANH, R = Math.PI / 180, V = C.V, vt = C.vt; let loai = null, toi = 0, chop = 0, hen = 6, mua, ngap = [], cho, tac = [], thuyen = [], gio = 0; const N = { sl: 0, p: null, v: null };
  function dung() {
    // mưa: các vạch rơi trong một hộp đi theo camera
    N.sl = C.dt ? 900 : 2600; N.p = new Float32Array(N.sl * 6); N.v = Array.from({ length: N.sl }, () => [Math.random() * 26, Math.random() * 13, Math.random() * 26, 13 + Math.random() * 6]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(N.p, 3)); mua = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#e6f0f7', transparent: true, opacity: .62, depthWrite: false })); mua.frustumCulled = false; mua.visible = false; C.scene.add(mua);
    // nước ngập: thấp hơn mép vỉa hè, trong để vẫn đọc được số nhà
    for (let k = 0; k < 4; k++) { const m = new T.Mesh(new T.PlaneGeometry(6, 33), new T.MeshStandardMaterial({ color: '#7d745c', roughness: .08, metalness: .25, transparent: true, opacity: .62, normalMap: C.song, normalScale: new T.Vector2(.9, .9), depthWrite: false })); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, 0, 0); const a = V(...vt(k, 0, 0), .085); m.position.copy(a); m.rotation.y = C.gocDi(k) * R; m.visible = false; C.scene.add(m); ngap.push(m); }
    // chợ nổi: ghe chở hàng ngoài sông và hàng rong lên bờ
    cho = new T.Group(); cho.visible = false; C.scene.add(cho); const them = (t, x, y, z, q, c) => { const o = new T.Group(), b = C.ban(t); o.add(b); o.position.copy(V(x, y, z)); o.rotation.y = q * R; o.scale.setScalar(c); o.traverse(m => { if (m.isMesh) m.castShadow = true; }); cho.add(o); return o; };
    for (const [x, y, q] of [[-7, -35.2, 88], [0, -34.7, 94], [6.5, -35.4, 84]]) { thuyen.push([them('ghe', x, y, -.55, q, 1.15), x, Math.random() * 6]); }
    for (const [s, t, c] of [[-7.2, 'rau', .6], [-3.6, 'q_ganh', 1], [.2, 'rau', .6], [5.4, 'q_ganh', 1], [8.4, 'rau', .6]]) them(t, ...vt(0, s, -3.7), C.HE, C.quay(0, -1), c);
    // tắc đường Hà Nội: xe đứng nối nhau ở làn trong
    (C.dt ? [[-11, 2], [-7.6, 1], [-4.4, 2], [-1.2, 1], [4, 1]] : [[-12, 2], [-8.5, 1], [-5, 2], [-1.6, 1], [.7, 1], [4.2, 2], [7.6, 1], [11, 2]]).forEach(([s, b], i) => { const p = NGUOI.tao(i % 4, ['#c9c4b8', '#4a5b6e', '#7b2f2a', '#3d5a45'][i % 4]); p.bac(b); p.g.position.copy(V(...vt(3, s, -2.3), 0)); p.g.rotation.y = (C.gocDi(3) + 180) * R; p.g.visible = false; if (C.dt) p.g.traverse(o => { o.castShadow = false; }); C.scene.add(p.g); p.buoc(0, 0); tac.push(p.g); });
  }
  const toiDa = l => ({ mua: .85, bao: 1, trieu: .3 }[l] || 0);
  function dat(l) { l = l || null; if (l === loai) return; loai = l; cho.visible = l === 'chonoi'; ngap.forEach((m, k) => { m.visible = l === 'mua' || l === 'trieu' && k === 1 || l === 'bao' && k === 2; }); hen = 1.2; AM.mua(l === 'mua' || l === 'bao' ? 1 : 0); for (const g of tac) g.visible = l === 'tac'; C.R3.shadowMap.needsUpdate = true; }
  function di(dt, ng) {
    gio += dt; const dich = toiDa(loai); if (Math.abs(toi - dich) > .002 || chop > 0) { toi += (dich - toi) * Math.min(1, dt * 1.6); chop = Math.max(0, chop - dt * 3.2); C.anhSang(Math.max(0, toi - chop)); }
    if (loai === 'mua' || loai === 'bao') { hen -= dt; if (hen < 0) { hen = 9 + Math.random() * 12; chop = .7; AM.keu('sam', loai === 'bao' ? .6 : .4); } }
    const c = C.cam.position, roi = loai === 'mua' || loai === 'bao' && c.z < -9; mua.visible = roi; // bão chỉ mưa ở miền Trung
    if (roi) { const xien = loai === 'bao' ? .55 : .12, P = N.p; for (let i = 0; i < N.sl; i++) { const v = N.v[i]; v[1] -= v[3] * dt; v[0] += v[3] * dt * xien; if (v[1] < 0) { v[1] += 13; v[0] = Math.random() * 26; v[2] = Math.random() * 26; } if (v[0] > 26) v[0] -= 26; const x = c.x + v[0] - 13, y = Math.max(0, c.y - 5) + v[1], z = c.z + v[2] - 13, j = i * 6; P[j] = x; P[j + 1] = y; P[j + 2] = z; P[j + 3] = x - .7 * xien; P[j + 4] = y + .7; P[j + 5] = z; } mua.geometry.attributes.position.needsUpdate = true; }
    if (loai === 'chonoi') for (const [b, x, p] of thuyen) { b.position.x = x + Math.sin(gio * .25 + p) * 1.6; b.position.y = -.55 + Math.sin(gio * 1.4 + p) * .04; }
    if (loai === 'tac') { let doi = false; for (const g of tac) { const h = !ng.some(p => p.g.visible && p.g.position.distanceTo(g.position) < 3.1); if (g.visible !== h) { g.visible = h; doi = true; } } if (doi) C.R3.shadowMap.needsUpdate = true; } // nhường chỗ cho xe người chơi
  }
  const goc = l => { const P = (k, s, d, z) => V(...vt(k, s, d), z); return { chonoi: { a: V(3.5, -31.2, 2.6), b: V(-1.5, -36, -.2) }, trieu: { a: P(1, -13.5, innerWidth < innerHeight ? .9 : -.6, 2.9), b: P(1, -1, .5, .2) }, bao: { a: P(2, -13.5, innerWidth < innerHeight ? .9 : -.6, 2.9), b: P(2, -1, .5, 1.2) }, tac: { a: P(3, -14.5, .8, 2.6), b: P(3, -3, -1.2, .6) } }[l] || null; };
  self.TROI = { dung, dat, di, goc, get loai() { return loai; } };
})();
