/* Người chơi: người có xương ngồi đúng xe theo bậc tài sản. Mặt trước là +Z, đơn vị mét.
   const p = NGUOI.tao(loai, mau); p.bac(0..3); p.buoc(dt, vanToc); p.g là nhóm để đặt vào cảnh. */
(function () {
  'use strict';
  const T = THREE, v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const LOAI = [{ id: 'ng_nam1', ten: 'Anh sinh viên' }, { id: 'ng_nam2', ten: 'Chú xe ôm' }, { id: 'ng_nu1', ten: 'Chị văn phòng' }, { id: 'ng_nam1', ten: 'Anh chủ quán', dao: 1 }];
  const XUONG = { hong: /Hips|^hip_/, lung: /Spine_|spine_01/, nguc: /Spine2|spine_03/, dau: /(^|mixamorig)Head_\d|^head_0/ };
  for (const [k, A, b] of [['T', 'Left', 'l'], ['P', 'Right', 'r']]) Object.assign(XUONG, { ['vai' + k]: RegExp(A + 'Arm|upperarm_' + b + '_'), ['khuyu' + k]: RegExp(A + 'ForeArm|lowerarm_' + b + '_'), ['tay' + k]: RegExp(A + 'Hand_\\d|^hand_' + b + '_'), ['dui' + k]: RegExp(A + 'UpLeg|upperleg_' + b + '_'), ['goi' + k]: RegExp(A + 'Leg_|lowerleg_' + b + '_'), ['chan' + k]: RegExp(A + 'Foot_|^foot_' + b + '_'), ['mui' + k]: RegExp(A + 'ToeBase|^ball_' + b + '_') });
  // yên: chỗ hông; tay: ghi đông hoặc vô lăng (bên trái, +X); đạp: trục bàn đạp và bán kính, hoặc chỗ để chân; nga: độ chúi người
  const XE = [{ id: 'xedap', co: 1, yen: [0, .93, -.27], tay: [.25, .94, .42], dap: [.1, .29, .02, .16], nga: .28, toc: 1.7 },
    { id: 'vespa', co: 1.75, yen: [0, .86, -.28], tay: [.3, .9, .38], san: [.13, .36, .2], nga: .06, toc: 1 },
    { id: 'oto', co: 1, yen: [.37, .52, -.1], tay: [.16, .86, .38], san: [.1, .3, .72], nga: -.2, toc: 1 },
    { id: 'xesang', co: 1, yen: [.38, .46, -.2], tay: [.16, .8, .3], san: [.1, .26, .66], nga: -.25, toc: 1 }];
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
    const L = LOAI[loai % LOAI.length], g = new T.Group(), than = new T.Group(), ng = T.SkeletonUtils.clone(CANH.kho[L.id]); than.add(ng); g.add(than); const X = {}, goc = [], ngon = [], doVai = [];
    ng.traverse(o => { if (o.isBone) { goc.push([o, o.quaternion.clone(), o.position.clone()]); for (const k in XUONG) if (!X[k] && XUONG[k].test(o.name)) X[k] = o; const f = /(?:Index|Middle|Ring|Pinky)([123])_|^(?:index|middle|ring|pinky)_0([123])_/.exec(o.name); if (f) ngon.push([o, +(f[1] || f[2])]); } if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; if (L.id !== 'ng_nam1' || /Top|Bottom/.test(o.material.name)) doVai.push(vai(o, KIEU[L.id])); } });
    for (const k in XUONG) if (!X[k]) throw Error(L.id + ' thiếu xương ' + k);
    const p = { g, X, pha: 0, b: -1, xe: null, L };
    p.bac = b => {
      if (b === p.b) return; if (p.xe) g.remove(p.xe); p.b = b; p.cfg = XE[b]; p.xe = null; p.banh = [];
      if (p.cfg) { p.xe = CANH.kho[p.cfg.id].clone(true); p.xe.scale.multiplyScalar(p.cfg.co); p.xe.traverse(o => { if (/^banh/.test(o.name)) p.banh.push(o); if (o.isMesh && /^(CarPaint|Paint)$/.test(o.material.name)) { o.material = o.material.clone(); o.material.color.set(mau); } }); g.add(p.xe); }
      const d = DO[loai % LOAI.length][Math.max(0, b)]; for (const u of doVai) { u.cAo.value.set(ao || (b < 0 ? mau : d[0])); u.cQuan.value.set(quan || d[1]); } p.buoc(0, 0);
    };
    p.buoc = (dt, toc) => {
      p.pha += dt * toc; for (const [o, q, t] of goc) { o.quaternion.copy(q); o.position.copy(t); } than.position.set(0, 0, 0); g.updateWorldMatrix(true, true);
      const W = (x, y, z) => g.localToWorld(v3(x, y, z)), H = (x, y, z) => v3(x, y, z).transformDirection(g.matrixWorld), c = p.khoe ? null : p.cfg; // khoe: xuống xe đứng cạnh, quay ra trước
      if (c) {
        const h = g.worldToLocal(vt(X.hong)); than.position.set(c.yen[0] - h.x, c.yen[1] - h.y, c.yen[2] - h.z); g.updateWorldMatrix(true, true); huong(X.lung, X.nguc, H(0, Math.cos(c.nga), Math.sin(c.nga))); huong(X.nguc, X.dau, H(0, 1, c.nga * .3));
        for (const [k, s] of [['T', 1], ['P', -1]]) {
          voi(X['vai' + k], X['khuyu' + k], X['tay' + k], W(c.yen[0] + s * c.tay[0], c.tay[1] + .03, c.tay[2] - .07), H(s * .7, -1, -.2)); let y, z, x; if (c.dap) { const a = p.pha * c.toc + (s > 0 ? 0 : Math.PI); x = c.dap[0]; y = c.dap[1] - Math.sin(a) * c.dap[3] + .09; z = c.dap[2] + Math.cos(a) * c.dap[3] - .08; } else { [x, y, z] = c.san; y += .06; }
          voi(X['dui' + k], X['goi' + k], X['chan' + k], W(c.yen[0] + s * x, y, z), H(s * .12, .5, 1)); huong(X['chan' + k], X['mui' + k], H(0, -.35, 1));
        }
        for (const [o, i] of ngon) { const n = o.children.find(x => x.isBone); if (n) huong(o, n, [H(0, -.45, .9), H(0, -1, .1), H(0, -.5, -.85)][i - 1]); } // nắm tay
        for (const o of p.banh) o.rotation.x = p.pha / .32;
      } else { // đứng hoặc đi bộ
        if (p.khoe) { toc = 0; than.position.set((p.b > 1 ? 1.45 : .75) * (p.khoe < 0 ? -1 : 1), 0, p.b > 1 ? .5 : .1); g.updateWorldMatrix(true, true); }
        const a = p.pha * 4.2, m = toc > .05 ? 1 : 0; for (const [k, s] of [['T', 1], ['P', -1]]) { const w = Math.sin(a) * s * m; huong(X['vai' + k], X['khuyu' + k], H(s * .14, -1, -w * .4)); huong(X['khuyu' + k], X['tay' + k], H(s * .06, -1, -w * .4 + .18)); huong(X['dui' + k], X['goi' + k], H(s * .04, -1, w * .5)); huong(X['goi' + k], X['chan' + k], H(0, -1, w * .5 - Math.max(0, Math.cos(a) * s) * .6 * m)); huong(X['chan' + k], X['mui' + k], H(0, -.35, 1)); }
        if (p.gio) { huong(X.vaiP, X.khuyuP, H(-.75, .1, .55)); huong(X.khuyuP, X.tayP, H(-.35, .8, .45)); } // giơ tay phải ra hiệu dừng
        if (p.mu) { p.mu.position.copy(g.worldToLocal(vt(X.dau))); p.mu.position.y += .17; p.mu.position.z += .02; }
        if (p.gay) { p.gay.position.copy(g.worldToLocal(vt(X.tayP))); p.gay.rotation.set(p.gio ? .25 : 2.6, 0, p.gio ? .15 : 0); }
      }
    };
    p.bac(0); return p;
  }
  self.NGUOI = { tao, LOAI, XE };
})();
