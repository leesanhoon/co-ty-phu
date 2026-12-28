/* Người chơi: người có xương ngồi đúng xe theo bậc tài sản. Mặt trước là +Z, đơn vị mét.
   const p = NGUOI.tao(loai, mau); p.bac(0..3); p.buoc(dt, vanToc); p.g là nhóm để đặt vào cảnh. */
(function () {
  'use strict';
  const T = THREE, v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const LOAI = [{ id: 'ng_nam1', ten: 'Anh sinh viên' }, { id: 'ng_nam2', ten: 'Chú xe ôm' }, { id: 'ng_nu1', ten: 'Chị văn phòng' }, { id: 'ng_nam1', ten: 'Anh chủ quán', dao: 1 }];
  const XUONG = { hong: /Hips|^hip_/, lung: /Spine_|spine_01/, nguc: /Spine2|spine_03/, dau: /(^|mixamorig)Head_\d|^head_0/ };
  for (const [k, A, b] of [['T', 'Left', 'l'], ['P', 'Right', 'r']]) Object.assign(XUONG, { ['vai' + k]: RegExp(A + 'Arm|upperarm_' + b + '_'), ['khuyu' + k]: RegExp(A + 'ForeArm|lowerarm_' + b + '_'), ['tay' + k]: RegExp(A + 'Hand_\\d|^hand_' + b + '_'), ['dui' + k]: RegExp(A + 'UpLeg|upperleg_' + b + '_'), ['goi' + k]: RegExp(A + 'Leg_|lowerleg_' + b + '_'), ['chan' + k]: RegExp(A + 'Foot_|^foot_' + b + '_'), ['mui' + k]: RegExp(A + 'ToeBase|^ball_' + b + '_'), ['giua' + k]: RegExp(A + 'HandMiddle1|^middle_01_' + b + '_') });
  // yên: chỗ hông; tay: ghi đông hoặc vô lăng (bên trái, +X); đạp: trục bàn đạp và bán kính, hoặc chỗ để chân; nga: độ chúi người
  const XE = [{ id: 'xedap', co: 1, yen: [0, .93, -.27], tay: [.25, .94, .42], dap: [.12, .305, -.105, .176], nga: .28, toc: 1.15, bk: .36, dai: 1.1, chongChan: [.3, .1, -.02] },
    { id: 'vespa', co: 1.75, yen: [0, .86, -.28], tay: [.3, .9, .38], san: [.13, .36, .2], nga: .06, bk: .208, dai: 1.14, chongChan: [.36, .1, -.02] },
    { id: 'oto', co: 1, yen: [.37, .52, -.1], tay: [.16, .86, .38], san: [.1, .3, .72], nga: -.2, bk: .322, dai: 2.58 },
    { id: 'xesang', co: 1, yen: [.38, .46, -.2], tay: [.16, .8, .3], san: [.1, .26, .66], nga: -.25, bk: .34, dai: 2.92 }];
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), a1 = v3(), a2 = v3();
  function huong(b, con, h) { // xoay khớp b để khúc b-con chỉ theo hướng h (toạ độ thế giới)
    b.updateWorldMatrix(true, true); a1.setFromMatrixPosition(b.matrixWorld); a2.setFromMatrixPosition(con.matrixWorld).sub(a1).normalize(); q1.setFromUnitVectors(a2, h);
    b.getWorldQuaternion(q2); b.parent.getWorldQuaternion(q3).invert(); b.quaternion.copy(q3.multiply(q1).multiply(q2)); b.updateWorldMatrix(false, true);
  }
  const vt = b => v3().setFromMatrixPosition(b.matrixWorld);
  function voi(a, b, c, dich, cuc) { // hai khúc với tới điểm dich, khớp giữa hướng về phía cuc
    a.updateWorldMatrix(true, true); const A = vt(a), B = vt(b), C = vt(c), m = A.distanceTo(B), n = B.distanceTo(C), h = dich.clone().sub(A), d = Math.min(h.length(), (m + n) * .995); h.normalize();
    const x = (m * m - n * n + d * d) / (2 * d), y = Math.sqrt(Math.max(0, m * m - x * x)), k = cuc.clone().addScaledVector(h, -cuc.dot(h)).normalize(), E = h.clone().multiplyScalar(x).addScaledVector(k, y); huong(a, b, E.clone().normalize()); huong(b, c, A.clone().addScaledVector(h, d).sub(A.clone().add(E)).normalize());
  }
  // ---------- động tác người thật (dongtac.js) tính sẵn một lần cho từng bộ xương, lúc chơi chỉ còn trộn góc khớp nên rất nhẹ
  const D = self.DONGTAC, NUONG = {}, KHOP = ['hong', 'lung', 'nguc', 'dau', 'vaiT', 'khuyuT', 'tayT', 'duiT', 'goiT', 'chanT', 'vaiP', 'khuyuP', 'tayP', 'duiP', 'goiP', 'chanP'], NOI = { vai: 'khuyu', khuyu: 'tay', tay: 'giua', dui: 'goi', goi: 'chan' };
  function nuong(id, X, goc, ngon, than, g) {
    if (NUONG[id]) return NUONG[id]; const ve = () => { for (const [o, q, t] of goc) { o.quaternion.copy(q); o.position.copy(t); } than.position.set(0, 0, 0); g.updateWorldMatrix(true, true); }; ve();
    const chan = vt(X.duiT).distanceTo(vt(X.goiT)) + vt(X.goiT).distanceTo(vt(X.chanT)), Y0 = ['chanT', 'chanP', 'muiT', 'muiP'].map(k => vt(X[k]).y), nghi = {}, ra = { chan, clip: {}, ngon: null }; for (const k of D.xoay) nghi[k] = X[k].getWorldQuaternion(new T.Quaternion()); const xoay = (k, v, i) => { const b = X[k]; q2.set(v[i], v[i + 1], v[i + 2], v[i + 3]).multiply(nghi[k]); b.parent.getWorldQuaternion(q3).invert(); b.quaternion.copy(q3.multiply(q2)); b.updateWorldMatrix(false, true); };
    for (const ten in D.clip) {
      const c = D.clip[ten], F = ra.clip[ten] = { dai: c.dai, n: c.k.length, di: c.di, lap: ten !== 'nga', k: [] };
      for (const v of c.k) {
        ve(); D.xoay.forEach((k, i) => { if (!/^chan/.test(k)) xoay(k, v, 3 + i * 4); }); const h0 = 3 + D.xoay.length * 4;
        D.huong.forEach((k, i) => { const con = X[NOI[k.slice(0, -1)] + k.slice(-1)]; if (con) huong(X[k], con, v3(v[h0 + i * 3], v[h0 + 1 + i * 3], v[h0 + 2 + i * 3])); }); D.xoay.forEach((k, i) => { if (/^chan/.test(k)) xoay(k, v, 3 + i * 4); });
        if (!ra.ngon) { ra.ngon = []; for (const [o, i, s] of ngon) { const n = o.children.find(x => x.isBone); if (n) { huong(o, n, v3(-s * .16 * i, -1, .1 + .14 * i).normalize()); ra.ngon.push([goc.findIndex(x => x[0] === o), o.quaternion.clone()]); } } }
        const thap = Math.min(...['chanT', 'chanP', 'muiT', 'muiP'].map((k, i) => vt(X[k]).y - Y0[i])); // chân trụ luôn chạm đất
        F.k.push({ q: KHOP.map(k => X[k].quaternion.clone()), p: v3(v[0] * chan, F.lap ? -thap : (v[1] - c.k[0][1]) * chan, v[2] * chan) });
      }
    } ve(); return NUONG[id] = ra;
  }
  const tq = new T.Quaternion(), tp = v3();
  function tron(X, F, f, w, p) { // đặt khung f của động tác F, trộn với dáng đang có theo tỉ lệ w
    const n = F.n; let a = Math.floor(f), t = f - a, b; if (F.lap) { a = (a % n + n) % n; b = (a + 1) % n; } else { a = Math.min(n - 1, Math.max(0, a)); b = Math.min(n - 1, a + 1); } const A = F.k[a], B = F.k[b];
    KHOP.forEach((k, i) => { tq.copy(A.q[i]).slerp(B.q[i], t); if (w >= 1) X[k].quaternion.copy(tq); else X[k].quaternion.slerp(tq, w); }); tp.copy(A.p).lerp(B.p, t); w >= 1 ? p.copy(tp) : p.lerp(tp, w);
  }
  function khungDi(F, x) { // x: quãng đã đi (tính theo chiều dài chân) -> khung hình có bàn chân trụ đứng yên
    const L = F.di, v = L[L.length - 1]; x = (x % v + v) % v; let a = 0, b = L.length - 1; while (b - a > 1) { const m = a + b >> 1; L[m] <= x ? a = m : b = m; } return a + (x - L[a]) / (L[b] - L[a] || 1);
  }
  // Quần áo theo bậc tài sản: [áo, quần] cho từng nhân vật. Đổi màu lúc vẽ, giữ nếp vải của ảnh gốc, chừa da và tóc.
  const DO = [[['#8fa3ad', '#8a7a5f'], ['#5f97c9', '#3a4658'], ['#2f4a78', '#23262d'], ['#17181c', '#17181c']], [['#a58a63', '#6d6552'], ['#3f8f86', '#4a4f57'], ['#dfe6ee', '#2a3040'], ['#1d2233', '#1d2233']],
    [['#d9a7a0', '#5b6680'], ['#e3c25c', '#3b4a6b'], ['#33466e', '#33466e'], ['#a3182c', '#c79a3a']], [['#c08457', '#5e5748'], ['#8c5fa8', '#3c3f4a'], ['#3c4654', '#2a2d34'], ['#5c1522', '#1b1a1d']]];
  const KIEU = { ng_nam1: 0, ng_nam2: 1, ng_nu1: 2 };
  function vungVai(mesh) { // mỗi đỉnh: phần thuộc thân trên, phần thuộc chân, phần thuộc hông
    const g = mesh.geometry; if (g.attributes.vungVai) return; const J = g.attributes.skinIndex, W = g.attributes.skinWeight, n = J.count, a = new Float32Array(n * 3), loai = mesh.skeleton.bones.map(b => /Hips|^hip_|pelvis/.test(b.name) ? 2 : /UpLeg|Leg_|upperleg|lowerleg/.test(b.name) ? 1 : /Spine|spine|Shoulder|clavicle|shoulder|Arm|arm_|Neck|neck/.test(b.name) ? 0 : -1);
    for (let i = 0; i < n; i++) for (const c of ['X', 'Y', 'Z', 'W']) { const k = loai[J['get' + c](i)]; if (k >= 0) a[i * 3 + k] += W['get' + c](i); } g.setAttribute('vungVai', new T.BufferAttribute(a, 3));
  }
  function vai(mesh, kieu) { // kieu 0 đồ rời (áo hoặc quần), 1 áo trắng quần kaki, 2 áo trắng quần trắng
    vungVai(mesh); const quan = /Bottom/.test(mesh.material.name), m = mesh.material = mesh.material.clone(), u = { cAo: { value: new T.Color() }, cQuan: { value: new T.Color() } }; const K = kieu ? kieu : quan ? 3 : 0;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 vungVai; varying vec3 vVai;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvVai = vungVai;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vVai; uniform vec3 cAo, cQuan;').replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 g = pow(max(diffuseColor.rgb, 0.), vec3(1. / 2.2)); float mx = max(g.r, max(g.g, g.b)), mn = min(g.r, min(g.g, g.b)), sang = dot(g, vec3(.3, .59, .11)), trang = (1. - smoothstep(.11, .19, (mx - mn) / max(mx, .01))) * smoothstep(.3, .45, sang), a = 0., q = 0., ra = .9, rq = .9;
          ${['a = 1.; ra = .27;', 'a = smoothstep(.4, .6, vVai.x + vVai.z) * trang; q = smoothstep(.4, .6, vVai.y + vVai.z) * (1. - trang); rq = .68;', 'q = smoothstep(.4, .6, vVai.y + vVai.z) * trang; a = smoothstep(.4, .6, vVai.x) * trang; rq = .86;', 'q = 1.; rq = .66;'][K]}
          diffuseColor.rgb = mix(diffuseColor.rgb, cAo * pow(min(sang / ra, 1.25), 2.2), a); diffuseColor.rgb = mix(diffuseColor.rgb, cQuan * pow(min(sang / rq, 1.25), 2.2), q); }`); };
    m.customProgramCacheKey = () => 'vai' + K; return u;
  }
  function tao(loai, mau, quan, ao) {
    const L = LOAI[loai % LOAI.length], g = new T.Group(), than = new T.Group(), K = new T.Group(), ng = T.SkeletonUtils.clone(CANH.kho[L.id]); than.add(ng); K.add(than); g.add(K); const X = {}, goc = [], ngon = [], doVai = [];
    ng.traverse(o => { if (o.isBone) { goc.push([o, o.quaternion.clone(), o.position.clone()]); for (const k in XUONG) if (!X[k] && XUONG[k].test(o.name)) X[k] = o; const f = /(?:Index|Middle|Ring|Pinky)([123])_|^(?:index|middle|ring|pinky)_0([123])_/.exec(o.name); if (f) ngon.push([o, +(f[1] || f[2]), /Left|_l_/.test(o.name) ? 1 : -1]); } if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; if (L.id !== 'ng_nam1' || /Top|Bottom/.test(o.material.name)) doVai.push(vai(o, KIEU[L.id])); } });
    for (const k in XUONG) if (!X[k] && !/^giua/.test(k)) throw Error(L.id + ' thiếu xương ' + k);
    const N = nuong(L.id, X, goc, ngon, than, g), p = { g, X, N, pha: 0, b: -1, xe: null, L, tg: Math.random() * 20, wDi: 0, wDung: 1, gioK: 0, nga: 0, ng: 0, gt: 0, ry: null, v: 0 };
    p.bac = b => {
      if (b === p.b) return; if (p.xe) K.remove(p.xe); p.on = false; p.b = b; p.cfg = XE[b]; p.xe = null; p.banh = []; p.bo = {};
      if (p.cfg) { p.xe = CANH.kho[p.cfg.id].clone(true); p.xe.scale.multiplyScalar(p.cfg.co); p.xe.traverse(o => { if (/^banh/.test(o.name)) { o.rotation.order = 'YXZ'; o.userData.lai = b > 1 && (/^banhT/.test(o.name) || b === 2 && /[12]$/.test(o.name)); p.banh.push(o); } if (/^(dia|bdT|bdP|chong|than)$/.test(o.name)) { p.bo[o.name] = o; o.userData.y = o.position.y; } if (o.isMesh && /^(CarPaint|Paint)$/.test(o.material.name)) { o.material = o.material.clone(); o.material.color.set(mau); } }); K.add(p.xe); }
      const d = DO[loai % LOAI.length][Math.max(0, b)]; for (const u of doVai) { u.cAo.value.set(ao || (b < 0 ? mau : d[0])); u.cQuan.value.set(quan || d[1]); } p.buoc(0, 0);
    };
    const kep = (x, a) => Math.max(-a, Math.min(a, x)), dan = (a, b, k) => a + (b - a) * Math.min(1, k), W = (x, y, z) => K.localToWorld(v3(x, y, z)), H = (x, y, z) => v3(x, y, z).transformDirection(K.matrixWorld);
    // dt: giây thật, toc: m/giây (âm là lùi). Gọi buoc(0, 0) để đặt lại dáng ngay
    p.buoc = (dt, toc) => {
      p.pha += dt * toc; p.tg += dt; if (dt && toc) p.vua = true; const c = p.khoe ? null : p.cfg; if (p.bo && p.bo.chong) p.bo.chong.visible = !!p.khoe; c ? cuoi(c, dt, toc) : dung_(dt, toc); p.v = dt ? toc : p.v;
    };
    function cuoi(c, dt, toc) { // ngồi xe: nghiêng khi rẽ, chúi khi phanh, chống chân khi dừng
      const hai = p.b < 2, ry = g.rotation.y; let w = 0; if (dt > 0 && p.ry != null) { w = Math.atan2(Math.sin(ry - p.ry), Math.cos(ry - p.ry)); w = Math.abs(w) > .6 ? 0 : kep(w / dt, 3); } p.ry = ry;
      const a = dt > 0 ? kep((toc - p.v) / dt, 6) : 0, dungYen = Math.abs(toc) < .15, wD = p.wDung; if (dt > 0) { p.wDung = kep(p.wDung + (dungYen ? dt / .35 : -dt / .3), 1); if (p.wDung < 0) p.wDung = 0; p.ng = dan(p.ng, Math.atan(toc * w / 9.8), dt * 7); p.gt = dan(p.gt, a, dt * 6); if (!dungYen) p.lai = dan(p.lai || 0, kep(Math.atan(c.dai * w / Math.max(1, Math.abs(toc)) * Math.sign(toc)), .55), dt * 9); }
      if (p.on && dungYen && dt > 0 && wD >= 1 && Math.abs(p.ng) < .004 && Math.abs(p.gt) < .05) { // đã dừng hẳn: chỉ còn thở và ngó quanh
        const o = p.on, x = Math.sin(p.tg * 1.7) * .018, y = Math.sin(p.tg * .43) * .3 * Math.max(0, Math.sin(p.tg * .19)); X.nguc.quaternion.copy(o.n).premultiply(tq.setFromAxisAngle(o.ax, x)); X.dau.quaternion.copy(o.d).premultiply(tq.setFromAxisAngle(o.ay, y)); return;
      }
      for (const [o, q, t] of goc) { o.quaternion.copy(q); o.position.copy(t); } than.position.set(0, 0, 0); const D_ = c.chongChan ? em(p.wDung) : 0;
      K.rotation.z = hai ? -kep(p.ng, .42) - .06 * D_ : 0; const b = p.bo; if (b.than) { b.than.rotation.x = hai ? 0 : -p.gt * .006; b.than.rotation.z = hai ? 0 : kep(p.ng, .5) * .09; }
      g.updateWorldMatrix(true, true); const h = K.worldToLocal(vt(X.hong)), nga = c.nga + (hai ? kep(p.gt, 5) * .018 + Math.min(.08, Math.abs(toc) * .012) : -p.gt * .006); than.position.set(c.yen[0] - h.x, c.yen[1] - h.y, c.yen[2] - h.z); g.updateWorldMatrix(true, true);
      huong(X.lung, X.nguc, H(0, Math.cos(nga), Math.sin(nga))); huong(X.nguc, X.dau, H(0, 1, nga * .3)); const dap = p.pha * (c.toc || 0);
      for (const [k, s] of [['T', 1], ['P', -1]]) {
        voi(X['vai' + k], X['khuyu' + k], X['tay' + k], W(c.yen[0] + s * c.tay[0], c.tay[1] + .03, c.tay[2] - .07), H(s * .7, -1, -.2)); let x, y, z, mui = -.35;
        if (c.dap) { const q = dap + (s > 0 ? 0 : Math.PI); x = c.dap[0]; y = c.dap[1] + Math.cos(q) * c.dap[3]; z = c.dap[2] + Math.sin(q) * c.dap[3]; const bd = b['bd' + k]; if (bd) bd.position.set(s * x, y, z); y += .1; z -= .1; mui = -.35 - .18 * Math.sin(q); } else { [x, y, z] = c.san; y += .06; }
        const D1 = W(c.yen[0] + s * x, y, z), le = s > 0 ? D_ : 0; if (le) { const d = c.chongChan; D1.lerp(g.localToWorld(v3(d[0], d[1] + Math.sin(le * Math.PI) * .06, d[2])), le); }
        voi(X['dui' + k], X['goi' + k], X['chan' + k], D1, H(s * (.12 + .3 * le), .5, 1)); huong(X['chan' + k], X['mui' + k], H(.12 * le, mui, 1));
      }
      for (const [o, i] of ngon) { const n = o.children.find(x => x.isBone); if (n) huong(o, n, [H(0, -.45, .9), H(0, -1, .1), H(0, -.5, -.85)][i - 1]); } // nắm tay
      for (const o of p.banh) { o.rotation.x = p.pha / c.bk; o.rotation.y = o.userData.lai ? p.lai || 0 : 0; } if (b.dia) b.dia.rotation.x = dap;
      const tr = (o, v) => v.applyQuaternion(o.parent.getWorldQuaternion(new T.Quaternion()).invert()); p.on = { n: X.nguc.quaternion.clone(), d: X.dau.quaternion.clone(), ax: tr(X.nguc, H(1, 0, 0)), ay: tr(X.dau, H(0, 1, 0)) };
    }
    const em = x => x * x * (3 - 2 * x), P0 = v3();
    function dung_(dt, toc) { // đứng, đi bộ, ngã
      if (p.khoe) toc = 0; p.on = false; p.ry = null; K.rotation.z = 0; for (const [o, q, t] of goc) { o.quaternion.copy(q); o.position.copy(t); } for (const [i, q] of N.ngon) goc[i][0].quaternion.copy(q);
      p.wDi = Math.max(0, Math.min(1, p.wDi + (Math.abs(toc) > .05 ? dt / .25 : -dt / .3))); const C = N.clip, F = C[p.noi ? 'noi' : 'dung'];
      tron(X, F, p.tg * F.n / F.dai, 1, P0); if (p.wDi) tron(X, C.di, khungDi(C.di, p.pha / N.chan), em(p.wDi), P0); if (p.nga > 0) { p.vua = true; tron(X, C.nga, p.nga * (C.nga.n - 1), Math.min(1, p.nga * 6), P0); }
      than.position.copy(P0); if (p.khoe) { than.position.x += (p.b > 1 ? 1.45 : .75) * (p.khoe < 0 ? -1 : 1); than.position.z += p.b > 1 ? .5 : .1; }
      p.gioK = Math.max(0, Math.min(1, p.gioK + (p.gio ? dt / .35 : -dt / .35))); if (!p.gioK && !p.mu && !p.gay) return; g.updateWorldMatrix(true, true);
      if (p.gioK) { const e = em(p.gioK), v = p.gio === 2 ? Math.sin(p.tg * 8) * .4 : Math.sin(p.tg * 2.2) * .05, a = X.vaiP.quaternion.clone(), b = X.khuyuP.quaternion.clone(); huong(X.vaiP, X.khuyuP, H(-.75, .1 + .3 * (p.gio === 2), .55)); huong(X.khuyuP, X.tayP, H(-.35 + v, .9, .45)); X.vaiP.quaternion.copy(a.slerp(X.vaiP.quaternion, e)); X.khuyuP.quaternion.copy(b.slerp(X.khuyuP.quaternion, e)); g.updateWorldMatrix(true, true); } // giơ tay phải: 1 ra hiệu dừng, 2 vẫy xe
      if (p.mu) { p.mu.position.copy(g.worldToLocal(vt(X.dau))); p.mu.position.y += .17; p.mu.position.z += .02; }
      if (p.gay) { const e = em(p.gioK); p.gay.position.copy(g.worldToLocal(vt(X.tayP))); p.gay.rotation.set(2.6 - 2.35 * e, 0, .15 * e); }
    }
    p.bac(0); return p;
  }
  let luot = 0; function di(ds, dt, thua) { luot++; ds.forEach((p, i) => { if (!p) return; const v = p.vua; p.vua = false; p.cho = (p.cho || 0) + dt; if (v) { p.cho = 0; return; } if (!p.g.visible || (luot + i) % thua) return; p.buoc(p.cho, 0); p.cho = 0; }); } // ai không di chuyển thì vẫn thở, chống chân, ngó quanh
  self.NGUOI = { tao, LOAI, XE, di };
})();
