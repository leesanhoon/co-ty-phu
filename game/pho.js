/* Đời phố: tường bên và lưng nhà (vết ố, cục nóng, cửa sổ, chữ sơn), góc đường, đồi mít, người qua lại.
   PHO.dung() sau CANH.nap; PHO.di(dt) mỗi khung hình. */
(function () {
  'use strict';
  const T = THREE, C = CANH, R = Math.PI / 180, { V, vt, HE, NHA } = C; let sd = 77; const rd = (a, b) => { sd = sd * 16807 % 2147483647; return a + sd / 2147483647 * (b - a); }, chon = a => a[Math.floor(rd(0, a.length - .001))];
  // ---------- một tấm ảnh chung cho mọi chi tiết trên tường, mỗi nhà chỉ thêm 2 lần vẽ
  const O = { may: [0, 0], cua: [1, 0], xam: [2, 0], cong: [3, 0], o1: [0, 1], o2: [1, 1], qc1: [2, 1], qc2: [3, 1] }, QC = [['KHOAN CẮT', 'BÊ TÔNG'], ['THÔNG CỐNG', 'NGHẸT']];
  function anhChung() {
    const n = 256, c = document.createElement('canvas'); c.width = 4 * n; c.height = 2 * n; const g = c.getContext('2d'), o = (k, f) => { g.save(); g.translate(O[k][0] * n, O[k][1] * n); g.beginPath(); g.rect(0, 0, n, n); g.clip(); f(); g.restore(); }, h = (m, x, y, w, d) => { g.fillStyle = m; g.fillRect(x, y, w, d); };
    o('may', () => { h('#d9d6cb', 0, 0, n, n); h('#bdb9ac', 0, n - 26, n, 26); g.fillStyle = '#33363a'; g.beginPath(); g.arc(104, 122, 84, 0, 7); g.fill(); g.strokeStyle = '#b9b7ae'; g.lineWidth = 5; for (let r = 18; r < 84; r += 16) { g.beginPath(); g.arc(104, 122, r, 0, 7); g.stroke(); } for (let i = 0; i < 9; i++) h('#8d8b82', 204, 34 + i * 20, 40, 8); });
    o('cua', () => { h('#e6dcc6', 0, 0, n, n); h('#25363d', 18, 18, 104, 220); h('#2d424a', 134, 18, 104, 220); g.strokeStyle = '#cfc8b8'; g.lineWidth = 6; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * 32, 12); g.lineTo(i * 32, 244); g.stroke(); } for (const y of [70, 128, 186]) { g.beginPath(); g.moveTo(12, y); g.lineTo(244, y); g.stroke(); } });
    o('xam', () => h('#8f8c84', 0, 0, n, n)); o('cong', () => h('#d8d5cc', 0, 0, n, n));
    for (const k of ['o1', 'o2']) o(k, () => { for (let i = 0; i < 34; i++) { const x = rd(16, 236), w = rd(3, 20), d = rd(60, 240), q = g.createLinearGradient(0, 0, 0, d); q.addColorStop(0, `rgba(66,58,44,${C.dt ? rd(.1, .3) : rd(.2, .5)})`); q.addColorStop(1, 'rgba(66,58,44,0)'); g.fillStyle = q; g.fillRect(x, 0, w, d); } g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(0, 0, n, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(.2, '#000'); m.addColorStop(.8, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); h(m, 0, 0, n, n); });
    ['qc1', 'qc2'].forEach((k, j) => o(k, () => { g.fillStyle = j ? 'rgba(28,62,140,.82)' : 'rgba(168,28,20,.82)'; g.textAlign = 'center'; for (let i = 0; i < 2; i++) { let q = 60; g.font = `800 ${q}px "Be Vietnam Pro"`; q *= Math.min(1, 236 / g.measureText(QC[j][i]).width); g.font = `800 ${q}px "Be Vietnam Pro"`; g.fillText(QC[j][i], 128, 112 + i * 72); } }));
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  let mDac, mTrong;
  const moi = () => ({ p: [], n: [], u: [], i: [] });
  function mat(b, k, G, w, h, z, x = 0, y = 0, ry = 0, rx = 0) { // một mặt chữ nhật trong hệ của điểm chạm G
    const q = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, 0)), s = b.p.length / 3, [cx, cy] = O[k], nn = new T.Vector3(0, 0, 1).applyMatrix4(q).transformDirection(G);
    for (const [a, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const v = new T.Vector3((a - .5) * w, (c - .5) * h, z).applyMatrix4(q); v.x += x; v.y += y; v.applyMatrix4(G); b.p.push(v.x, v.y, v.z); b.n.push(nn.x, nn.y, nn.z); b.u.push((cx + .01 + a * .98) / 4, 1 - (cy + 1 - (.01 + c * .98)) / 2); } b.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
  }
  function khoi(b, k, ben, G, w, h, d, x = 0, y = 0) { const g = G.clone().multiply(new T.Matrix4().makeTranslation(x, y, d / 2)); mat(b, k, g, w, h, d / 2); for (const s of [-1, 1]) { mat(b, ben, g, d, h, w / 2, 0, 0, s * Math.PI / 2); mat(b, ben, g, w, d, h / 2, 0, 0, 0, -s * Math.PI / 2); } }
  const luoi = b => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i); return g; };
  // ---------- dò mặt tường thật của từng mẫu nhà bằng tia, chỉ nhận chỗ phẳng
  const nho = {}, BUOC = .6;
  function doTuong(t) {
    if (nho[t]) return nho[t]; const c = C.coNha(t), o = C.ban(t); o.scale.multiplyScalar(c.sc); o.updateMatrixWorld(true); const B = new T.Box3().setFromObject(o), ray = new T.Raycaster(), ra = {};
    for (const [ten, d] of [['trai', [-1, 0]], ['phai', [1, 0]], ['lung', [0, -1]]]) {
      const doc = d[0] ? [B.min.z, B.max.z] : [B.min.x, B.max.x], ny = Math.floor((B.max.y - .5) / BUOC), nx = Math.floor((doc[1] - doc[0]) / BUOC), L = []; for (let j = 0; j < ny; j++) { L.push([]); for (let i = 0; i < nx; i++) { const a = doc[0] + (doc[1] - doc[0] - (nx - 1) * BUOC) / 2 + i * BUOC, y = .5 + j * BUOC; ray.set(new T.Vector3(d[0] ? d[0] * 20 : a, y, d[0] ? a : -20), new T.Vector3(-d[0], 0, -d[1])); const h = ray.intersectObject(o, true)[0]; L[j].push(h && h.distance < 24 ? h.point : null); } }
      const sau = p => p && (d[0] ? p.x * d[0] : -p.z), P = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = L[j][i]; if (!p) continue; const phang = (a, b) => { for (let y = 0; y <= b; y++) for (let x = -a; x <= a; x++) { const q = L[j - y] && L[j - y][i + x]; if (!q || Math.abs(sau(q) - sau(p)) > .008) return false; } return true; }; P.push({ i, j, y: p.y, nho: phang(1, 1), to: phang(1, 3), dinh: j > ny - 5, G: new T.Matrix4().makeRotationY(Math.atan2(d[0], d[1])).setPosition(p) }); } ra[ten] = P;
    } return nho[t] = ra;
  }
  // gắn mẫu 3D thật lên mặt tường tại điểm chạm G
  function gan(cha, t, G, x = 0, y = 0) { const o = C.ban(t), B = new T.Box3().setFromObject(o), g = new T.Group(); o.position.set(-(B.min.x + B.max.x) / 2, -(B.min.y + B.max.y) / 2, -B.min.z + .01); g.add(o); g.applyMatrix4(G.clone().multiply(new T.Matrix4().makeTranslation(x, y, 0))); cha.add(g); return g; }
  function trangTri(cha, t, mats) {
    const D = doTuong(t), a = moi(), b = moi(), ban_ = new Set();
    for (const m of mats) { const giu = (o, r, c) => { for (let y = -r; y <= r; y++) for (let x = -c; x <= c; x++) ban_.add(m + (o.i + x) + '_' + (o.j + y)); }, trong = o => !ban_.has(m + o.i + '_' + o.j), lay = f => { const k = D[m].filter(o => f(o) && trong(o)); return k.length ? chon(k) : null; };
      for (const o of D[m].filter(o => o.to && o.i % 2 === 0 && o.j % 3 === 0)) mat(b, chon(['o1', 'o2']), o.G, 1.5, 2.2, .012, 0, -.85);
      let o = lay(o => o.nho && o.y > 1 && o.y < 2.4); if (o && rd(0, 1) < .75) { mat(b, chon(['qc1', 'qc2']), o.G, 1.25, 1.25, .018); giu(o, 1, 1); }
      if (!(m === 'lung' && /^sg/.test(t))) for (let i = 0; i < 3; i++) if (o = lay(o => o.nho && o.y > 2.7)) { if (!C.dt) { gan(cha, chon(['cs1', 'cs2', 'cs3']), o.G); giu(o, 2, 2); continue; } khoi(a, 'cua', 'cong', o.G, .82, .95, .07); khoi(a, 'xam', 'xam', o.G, 1.0, .05, .3, 0, .56); giu(o, 2, 2); }
      for (let i = 0; i < 2; i++) if (o = lay(o => o.nho && o.y > 2.2)) { if (!C.dt) { gan(cha, chon(['cn1', 'cn2', 'cn3', 'cn4']), o.G); giu(o, 1, 1); continue; } khoi(a, 'may', 'cong', o.G, .72, .5, .28); for (const s of [-.25, .25]) khoi(a, 'xam', 'xam', o.G, .04, .05, .34, s, -.28); khoi(a, 'cong', 'cong', o.G, .045, Math.min(1.5, o.y - .3), .05, .42, -Math.min(1.5, o.y - .3) / 2); giu(o, 1, 1); }
    }
    if (a.i.length) { const x = new T.Mesh(luoi(a), mDac); x.castShadow = x.receiveShadow = true; cha.add(x); } if (b.i.length) { const x = new T.Mesh(luoi(b), mTrong); x.receiveShadow = true; cha.add(x); }
  }
  // ---------- người qua lại
  const nguoi = [], tatCa = [], dungYen = []; let chan = 0;
  function them(loai, m, duong, toc) { const p = NGUOI.tao(loai, m); p.bac(-1); p.g.traverse(o => { if (o.isMesh) o.castShadow = !duong; }); C.scene.add(p.g); tatCa.push(p.g); if (duong) { const v = new T.Mesh(new T.CircleGeometry(.34, 20), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .28, depthWrite: false })); v.rotation.x = -Math.PI / 2; v.position.y = .02; p.g.add(v); nguoi.push({ p, duong, toc, t: rd(0, 50) }); } else { p.noi = tatCa.length % 2; dungYen.push(p); } return p; }
  const vong = (r, chieu) => t => { const a = t / r * chieu; return [V(Math.cos(a) * r, Math.sin(a) * r, HE + .04), Math.atan2(-Math.sin(a) * chieu, -Math.cos(a) * chieu)]; };
  function quaLai(k, s, d1, d2) { const A = V(...vt(k, s, d1), HE), B = V(...vt(k, s, d2), HE), D = A.distanceTo(B), h = Math.atan2(B.x - A.x, B.z - A.z); const N = 1.6; return t => { let q = t % (2 * (D + N)); const ve = q >= D + N; if (ve) q -= D + N; const x = Math.min(q, D), y = Math.max(0, Math.min(1, (q - D - .4) / .9)); return [A.clone().lerp(B, (ve ? D - x : x) / D), h + (ve ? Math.PI : 0) + Math.PI * y * y * (3 - 2 * y), q < D ? 1 : 0]; }; } // tới nơi thì dừng, xoay người rồi mới quay lại

  // Đồ trên mái, mái hiên, chậu cây trước cửa: chỉ máy tính
  function bienViet(cha, c, t = 'cc1', ten = 'CÀ PHÊ CÔ BA', x0 = -.12, w = 2.8, h_ = .6, y0 = 1.52) { // che biển chữ nước ngoài có sẵn trên mẫu
    const m = C.ban(t); m.scale.multiplyScalar(c.sc); m.updateMatrixWorld(true); const ray = new T.Raycaster(); let z = -9; for (let x = -1.3; x <= 1.3; x += .2) for (const y of [1.35, 1.52, 1.7]) { ray.set(new T.Vector3(x, y, 20), new T.Vector3(0, 0, -1)); const h = ray.intersectObject(m, true)[0]; if (h) z = Math.max(z, h.point.z); }
    const g = new T.Group(), b = C.chu([ten], w, h_, { nen: '#8c1d18', vien: '#e8d9b0', cao: .7 }); b.position.z = .04; g.add(b); C.hop(w, .06, h_, 0, 0, 0, C.mau('#5d1410', .7), 0, g); g.position.set(x0, y0, z + .04); cha.add(g);
  }
  function doNha() {
    const ray = new T.Raycaster(), k = 1;
    for (const o in C.lo) { const n = C.lo[o], c = n.c, k = n.k; if (n.t === 'cc1' && k !== 1) bienViet(n.than, c); if (n.t === 'ha5') bienViet(n.than, c, 'ha5', 'PHÒNG TẬP TẠ', .1, 2.6, .7, 1.61);
      if (/^sg[1-6]$/.test(n.t)) { const m = C.ban(n.t); m.scale.multiplyScalar(c.sc); m.updateMatrixWorld(true); ray.set(new T.Vector3(.5, 40, c.truoc - 3.2), new T.Vector3(0, -1, 0)); const h = ray.intersectObject(m, true)[0]; if (h && h.face.normal.y > .9) { const b = C.ban('bon'); b.position.copy(h.point); n.than.add(b); } }
      if (/^sg[1-4]$/.test(n.t)) { const m = C.ban('maihien'); m.position.set(0, c.cao - .35, c.truoc + .35); n.than.add(m); }
      if (n.t === 'cc1' && k === 1) bienViet(n.than, c);
      C.dat('chau', ...vt(k, n.s - 1.45, NHA - .45), HE, n.s * 40, .95); if (n.s % 2) C.dat('bonsai', ...vt(k, n.s + 1.45, NHA - .45), HE, n.s * 70, .8);
    }
    for (const s of [-13.4, 13]) { const q = C.quay(0, 1) + 90, [x, y] = vt(0, s, 8.4); C.dat('phoi', x, y, HE + 1.05, q, 1); for (const b of [-1.3, 1.3]) C.hop(.06, .06, 1.85, x - Math.sin(q * R) * b, y + Math.cos(q * R) * b, HE + .92, C.mau('#6b5a45', .8)); } // dây phơi có hai cọc
    C.dat('sapthit', ...vt(k, 1.7, -3.9), HE, C.quay(k, -1), .95);
  }
  function dung() {
    const tx = anhChung(); mDac = new T.MeshStandardMaterial({ map: tx, roughness: .7 }); mTrong = new T.MeshStandardMaterial({ map: tx, roughness: .9, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    for (const o in C.lo) { const n = C.lo[o]; if (/^(sg|hn|pc|ha)/.test(n.t)) trangTri(n.than, n.t, ['lung'].concat(n.s < -10 ? ['trai', 'phai'] : n.s > 10 ? ['trai', 'phai'] : [])); }
    for (let k = 1; k < 4; k++) C.DAY[k][1].forEach((t, j) => { const c = C.coNha(t), g = new T.Group(); g.position.copy(V(...vt(k, -5.4 + 3.6 * j, -(NHA + c.truoc)), HE)); g.rotation.y = C.quay(k, -1) * R; C.scene.add(g); if (t === 'cc1') bienViet(g, c); trangTri(g, t, j % 3 ? ['lung'] : ['lung', 'trai', 'phai']); if (!C.dt) C.gop(g); });
    if (!C.dt) doNha();
    // góc đường: cây, xe đậu, quán cóc
    for (let k = 0; k < 4; k++) for (const [s, b] of [[-15.9, 1], [15.9, 1]]) {
      const P = (ds, d) => vt(k, s + ds * Math.sign(s), d), tay = k === 0; C.dat(tay ? 'dua' : 'da', ...P(.6, 8.6), HE, s * 9 + k * 50, tay ? 1 : .82); if (tay) C.dat('chuoi', ...P(-1.6, 7), HE, 40, .9);
      if (!tay) for (let i = 0; i < 2; i++) C.dat('q_cub', ...P(-1.9, 5.5 + i * .85), HE, C.quay(k, 1) + 90 * Math.sign(s) + rd(-7, 7));
      if (s < 0) { const q = P(.3, 5.2); C.dat('du', ...q, HE, k * 31, 1); for (let i = 0; i < 4; i++) C.dat('ghenhua', q[0] + .62 * Math.cos(i * 1.57 + .6), q[1] + .62 * Math.sin(i * 1.57 + .6), HE, i * 90); const x = them(k % 4, '#b8542e', null); x.g.position.copy(V(q[0] + 1.0, q[1] + .5, HE)); x.g.rotation.y = k * 1.4 + 2; } }
    // đồi mít sau lưng Đồi Mít Ướt
    { const [x, y] = vt(2, -7.4, 12.9), g = new T.Mesh(new T.SphereGeometry(1, 40, 16, 0, 6.2832, 0, Math.PI / 2), C.vanMat('leafy_grass', [.55, .95, .38], [6, 2])); g.scale.set(4.6, 2.3, 3.1); g.position.copy(V(x, y, HE - .02)); g.castShadow = g.receiveShadow = true; C.scene.add(g); const mit = C.mau('#8f9a35', .85), qua = new T.SphereGeometry(1, 12, 9);
      for (const [a, b, c, h] of [[-2.1, .2, .8, 1.95], [.5, -.3, .95, 2.2], [2.7, .3, .75, 1.7]]) { C.dat('da', x + a, y + b, h - .15, a * 60, c); for (let i = 0; i < 6; i++) { const m = new T.Mesh(qua, mit), w = i * 1.05 + a; m.scale.set(.17, .27, .17); m.position.copy(V(x + a + Math.cos(w) * .3, y + b + Math.sin(w) * .3, h + .75 + (i % 3) * .42)); m.castShadow = true; C.scene.add(m); } } }
    C.xa();
    for (let k = 0; k < 4; k++) for (const s of [-5.4, 5.4]) { const p = them((k + (s > 0 ? 2 : 1)) % 4, chon(['#3c6e8f', '#b8542e', '#5a7d4a', '#7a4a78']), null); p.g.position.copy(V(...vt(k, s + .5, -3.42), HE)); p.g.rotation.y = (C.quay(k, -1) + 180 + rd(-25, 25)) * R; }
    them(0, '#3c6e8f', vong(6.75, 1), 1.0); them(2, '#b8542e', vong(7.1, -1), 1.15); them(1, '#5a7d4a', vong(6.95, 1), .8).g.name = 'dao';
    for (let k = 0; k < 4; k++) them((k + 1) % 4, chon(['#3c6e8f', '#5a7d4a', '#7a4a78']), quaLai(k, -17.6, 3.7, 11.6), rd(.85, 1.2));
    if (!C.dt) { for (const o in C.lo) C.gop(C.lo[o].than); C.gop(C.scene, o => o.userData.tinh); }
    di(.01, true); C.R3.shadowMap.needsUpdate = true;
  }
  function di(dt, het) { chan++; nguoi.forEach((n, i) => { n.t += dt * n.toc; n.no = (n.no || 0) + dt; const [p, r, v = 1] = n.duong(n.t); n.p.g.position.copy(p); n.p.g.rotation.y = r; if (het || (chan + i) % 2 === 0 && p.distanceToSquared(C.cam.position) < 1600) { n.p.buoc(n.no, n.toc * v); n.no = 0; } }); NGUOI.di(dungYen.filter(p => p.g.position.distanceToSquared(C.cam.position) < 900), dt, C.dt ? 3 : 2); }
  const an = (p, r) => tatCa.forEach(g => { g.visible = !p || g.position.distanceTo(p) > r; }); // tạm ẩn người qua đường đứng gần p
  self.PHO = { dung, di, an };
})();
