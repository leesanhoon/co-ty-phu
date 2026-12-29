/* Cảnh phố 3D. Toạ độ tính như Blender (x, y ngang, z cao) rồi đổi sang three bằng V(x, y, z).
   Dùng: await CANH.nap(canvas, {nhe, tien}); CANH.nha(o, chu, tang); CANH.tuong(maNguoi); CANH.ve(dt) */
(function () {
  'use strict';
  const T = THREE, L = LUAT, R = Math.PI / 180, NUA = 19.5, NHA = 4.9, HE = .12, I = NUA - 3, E = NUA + 3, X = NUA + 13;
  const V = (x, y, z) => new T.Vector3(x, z, -y);
  const U = [[-1, 0], [0, 1], [1, 0], [0, -1]], N = [[0, -1], [-1, 0], [0, 1], [1, 0]];
  const vt = (k, s, d) => [U[k][0] * s + N[k][0] * (NUA + d), U[k][1] * s + N[k][1] * (NUA + d)];
  const gocDi = k => Math.atan2(U[k][1], U[k][0]) / R - 90, quay = (k, ben) => gocDi(k) + (ben > 0 ? 90 : -90);
  const MAU_CHU = ['#e8590c', '#1c7ed6', '#2f9e44', '#9c36b5'];
  const MAU_KHU = ['#3fae6a', '#a3b02c', '#2c9a9a', '#e0892f', '#9449b8', '#cf2f2f', '#2f9f7c', '#3a78c0', '#7d7d82', '#ad7b42', '#c4284a'];
  const DAY = [[['mt2', 'mt1', 'mt2', 'mt1', 'nhasan', 'mt2', 'mt1'], ['mt1', 'mt2', 'mt1', 'mt2']], [['sg1', 'sg4', 'sg2', 'sg3', 'sg1', 'sg2', 'sg4'], ['sg3', 'sg1', 'sg4', 'sg2']],
    [['ha1', 'ha2', 'ha3', 'ha1', 'ha2', 'ha3', 'ha1'], ['ha2', 'ha1', 'ha3', 'ha2']], [['pc1', 'hn3', 'pc2', 'pc4', 'hn1', 'pc3', 'hn2'], ['pc3', 'pc4', 'pc1', 'pc2']]];
  const QUANH = [['VÉ SỐ', 'QUÁN NHẬU'], ['CƠM TẤM', 'CẦM ĐỒ'], ['THẦY BÓI', 'XE ÔM'], ['NET CỎ', 'XIÊN BẨN']], THAN = { pc: 2, ha: 1.6, mt: 1.8 };
  const SDAY = [-10.8, -7.2, -5.4, -3.6, 0, 3.6, 5.4, 7.2, 10.8];
  // Điểm dừng o: cạnh k, vị trí s dọc cạnh, bên (1 dãy ngoài, -1 dãy trong, 0 góc)
  const cho = o => { const k = Math.floor(o / 10), j = o % 10; return j ? { k, s: SDAY[j - 1], ben: j === 3 || j === 7 ? -1 : 1 } : { k, s: -NUA, ben: 0 }; };
  let R3, scene, cam, mat = {}, tex, kho = {}, ds = {}, lo = {}, nang, nuocs = [], post, gio = 0, tuongNhom, opt;
  const kv = {};
  // ---------- điện thoại: thu nhỏ ảnh ngay khi nạp để không tràn bộ nhớ
  async function thuAnh(goc) {
    const ds = new Map(); goc.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) for (const k in m) { const t = m[k]; if (t && t.isTexture && t.image) ds.set(t.source, Math.max(ds.get(t.source) || 0, k === 'map' ? 512 : 256)); } });
    for (const [s, max] of ds) { const a = s.data, k = max / Math.max(a.width, a.height); if (!(k < 1)) continue; const w = Math.max(1, Math.round(a.width * k)), h = Math.max(1, Math.round(a.height * k)); try { s.data = await createImageBitmap(a, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (e) { s.data = veNho(a, w, h); } a.close && a.close(); }
  }
  const veNho = (a, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(a, 0, 0, w, h); return c; };
  const van = (t, k) => { const id = t + k; if (!kv[id]) { const x = kv[id] = tex.load('tex/' + t + '_' + k + '.webp', x => { const a = x.image, q = (k === 'mau' ? 512 : 256) / a.width; if (opt.dt && q < 1) { x.source.data = veNho(a, Math.round(a.width * q), Math.round(a.height * q)); x.needsUpdate = true; } }); x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 8; if (k === 'mau') x.colorSpace = T.SRGBColorSpace; } return kv[id]; };
  function vanMat(t, nhuom, lap) {
    const id = t + nhuom + (lap || ''); if (mat[id]) return mat[id]; const f = k => { let x = van(t, k); if (lap) { x = x.clone(); x.repeat.set(lap[0], lap[1]); } return x; };
    const m = mat[id] = new T.MeshStandardMaterial({ map: f('mau'), normalMap: f('loi'), roughnessMap: f('nham'), roughness: 1 }); m.color.setRGB(nhuom[0], nhuom[1], nhuom[2]); return m;
  }
  const mau = (c, nham = .6, kim = 0, them) => { const id = c + nham + kim + JSON.stringify(them || 0); return mat[id] || (mat[id] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: nham, metalness: kim }, them))); };
  function hop(w, d, h, x, y, z, m, goc = 0, cha = scene) { const o = new T.Mesh(kho_hop, m); o.scale.set(w, h, d); o.position.copy(V(x, y, z)); o.rotation.y = goc * R; o.castShadow = o.receiveShadow = true; o.userData.tinh = cha === scene; cha.add(o); return o; }
  const kho_hop = new T.BoxGeometry(1, 1, 1);
  function chu(ds_, w, h, o = {}) { // bảng chữ vẽ bằng canvas; ds_: các dòng
    const px = (o.px || 128) * (opt.dt ? .6 : 1), c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const g = c.getContext('2d');
    if (o.nen) { g.fillStyle = o.nen; g.fillRect(0, 0, c.width, c.height); } if (o.vien) { g.strokeStyle = o.vien; g.lineWidth = px * .05; g.strokeRect(px * .04, px * .04, c.width - px * .08, c.height - px * .08); }
    const n = ds_.length, H = c.height / n, F = q => { g.font = `800 ${q}px "Be Vietnam Pro"`; };
    ds_.forEach((t, i) => { // co chữ theo khung thật để không cắt dấu
      if (!t) return; let q = H * (o.cao || .72); F(q); let r = g.measureText(t); const k = Math.min(1, c.width * .88 / r.width, H * .86 / (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent)); q *= k; F(q); r = g.measureText(t);
      g.fillStyle = o.mau || '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(t, c.width / 2, H * (i + .5) + (r.actualBoundingBoxAscent - r.actualBoundingBoxDescent) / 2); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .55, transparent: !o.nen, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; return m;
  }
  function chiaDong(tu, n) { if (n === 1) return [[tu.join(' ')]]; const ra = []; for (let i = 1; i <= tu.length - n + 1; i++) for (const d of chiaDong(tu.slice(i), n - 1)) ra.push([tu.slice(0, i).join(' '), ...d]); return ra; }
  function mangKhu(q) { // tên khu phố sơn một lần, trải suốt các căn của khu; chữ kéo dài theo chiều đường
    const W = 5.8, H = q.so * 3.6 - .12, t = chu([''], W, H, { px: opt.dt ? 110 : 128 }), a = t.material.map.image, g = a.getContext('2d'), w = a.width, h = a.height, v = w * .02;
    g.globalAlpha = .5; g.fillStyle = MAU_KHU[q.i]; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    g.strokeStyle = '#f1ead8'; g.lineWidth = v * .7; g.strokeRect(v * 1.5, v * 1.5, w - v * 3, h - v * 3); const F = x => { g.font = `800 ${x}px "Be Vietnam Pro"`; }; F(100);
    const tu = q.ten.toLocaleUpperCase('vi').split(' '); let tot = null; for (let n = 1; n <= tu.length; n++) for (const d of chiaDong(tu, n)) { const c = 100 * w * .86 / Math.max(...d.map(x => g.measureText(x).width)), o = h * .92 / n, k = Math.min(2, o / (c * 1.22)), co = k < 1 ? c * k : c, keo = Math.max(1, k), diem = co * co * keo * n; if (!tot || diem > tot.diem) tot = { d, co, keo, diem }; }
    const cao = tot.co * tot.keo * 1.22, tren = (h - cao * tot.d.length) / 2; F(tot.co); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    tot.d.forEach((x, i) => { g.save(); g.translate(w / 2, tren + cao * i + tot.co * tot.keo * 1.03); g.scale(1, tot.keo); g.fillText(x, 0, 0); g.restore(); });
    let sd = 31 + q.i * 7; const rd = (a, b) => { sd = sd * 16807 % 2147483647; return a + sd / 2147483647 * (b - a); }; g.globalCompositeOperation = 'destination-out'; // sơn mòn lấm tấm và vệt bánh xe
    for (let i = 0; i < 5200 * q.so; i++) { g.fillStyle = `rgba(0,0,0,${rd(.15, .6)})`; const z = rd(.0008, .0035) * w; g.fillRect(rd(0, w), rd(0, h), z, z * rd(1, 2.5)); }
    for (const x of [.2, .38, .62, .8]) { const l = g.createLinearGradient((x - .05) * w, 0, (x + .05) * w, 0); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(.5, 'rgba(0,0,0,.2)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect((x - .05) * w, 0, w * .1, h); }
    t.material.roughness = .85; t.material.depthWrite = false; t.material.map.needsUpdate = true; return t;
  }
  function bienSo(o, nen, cam_) { // bảng số nhà bên lề, nền theo màu chủ; nhà cầm cố thêm dòng CẦM
    const so = String(L.BAN[o].so), t = chu([cam_ ? '' : so], .94, .7, { nen, vien: '#fff', px: 128, cao: .9 }); if (!cam_) return t;
    const a = t.material.map.image, g = a.getContext('2d'), w = a.width, h = a.height; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = `800 ${h * .4}px "Be Vietnam Pro"`; g.fillText(so, w / 2, h * .43); g.font = `800 ${h * .27}px "Be Vietnam Pro"`; g.fillText('CẦM', w / 2, h * .82); t.material.map.needsUpdate = true; return t;
  }
  const dung = (m, x, y, z, goc, cha = scene) => { m.position.copy(V(x, y, z)); m.rotation.y = goc * R; cha.add(m); return m; };
  const nam = (m, x, y, z, goc) => { const g = new T.Group(); m.rotation.x = -Math.PI / 2; g.add(m); g.position.copy(V(x, y, z)); g.rotation.y = goc * R; scene.add(g); return g; };

  // ---------- mẫu GLB
  const TEN = 'hn1 hn2 hn3 sg1 sg2 sg3 sg4 thaprua nhatho motcot nhasan thuyen ghe dua chuoi cot du rau ghenhua vespa xenuoc xoi den1 den2 den3 den4 ha1 ha2 ha3 pc1 pc2 pc3 pc4 mt1 mt2 q_ganh q_banhmi q_xichlo q_cub q_aodai q_doanhnhan moigioi chuacau lm81 xedap oto xesang ng_nam1 ng_nam2 ng_nu1 xx1 xx2'.split(' ');
  // Bộ mẫu chi tiết, chỉ máy tính nạp; điện thoại giữ bộ nhẹ
  const MOI = 'ha4 ha5 ha6 ha7 ns2 ns3 ns4 dua2 sg5 sg6 sg7 cc1 cay1 cay2 bonsai chau bon maihien sapthit phoi cn1 cn2 cn3 cn4 cs1 cs2 cs3'.split(' ');
  const DAY_MOI = { 0: [['ns2', 'mt1', 'ns3', 'mt2', 'nhasan', 'ns4', 'mt1'], ['mt1', 'ns3', 'ns2', 'mt2']],
    2: [['ha4', 'ha1', 'ha6', 'ha2', 'ha4', 'ha7', 'ha3'], ['ha2', 'ha4', 'ha1', 'ha3']],
    3: [['pc1', 'ha5', 'hn3', 'ha6', 'hn1', 'pc3', 'hn2'], ['pc3', 'cc1', 'pc1', 'pc2']],
    1: [['sg5', 'sg1', 'cc1', 'sg7', 'sg2', 'sg6', 'sg4'], ['sg3', 'cc1', 'sg4', 'sg7']] };
  function suaMat(m) {
    if (m.userData.van) return vanMat(m.userData.van, m.userData.nhuom);
    if (m.map) m.map.anisotropy = 8; if (m.transparent && m.map) { m.transparent = false; m.alphaTest = .45; m.depthWrite = true; } if (m.alphaTest) m.side = T.DoubleSide; return m;
  }
  async function napMau(tien) {
    const l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); let n = 0;
    const DS = opt.dt ? TEN : TEN.concat(MOI), cho_ = DS.slice(), tho = async () => { while (cho_.length) await motMau(cho_.shift()); }, motMau = async t => { const g = (await l.loadAsync('models/' + t + '.glb')).scene; if (opt.dt) await thuAnh(g); g.updateMatrixWorld(true); const son = { sg1: '#ffe9bf', sg2: '#cfe6dc', sg3: '#ffd9c6', sg4: '#dfe6f2' }[t]; g.traverse(o => { if (o.isMesh) { o.material = suaMat(o.material); if (son && !o.material.userData.son) { o.material.color.multiply(new T.Color(son)); o.material.userData.son = 1; } o.castShadow = o.receiveShadow = true; } }); if (t === 'cay1' || t === 'cay2') g.traverse(o => { if (o.isMesh && o.material.alphaTest) o.material.alphaTest = .2; }); kho[t] = g; tien && tien(++n / DS.length); };
    await Promise.all(Array.from({ length: opt.dt ? 5 : DS.length }, tho));
    if (!opt.dt) { let chung; for (const t of ['cn1', 'cn2', 'cn3', 'cn4', 'cs1', 'cs2', 'cs3']) kho[t].traverse(o => { if (o.isMesh) o.material = chung = chung || o.material; }); } // cục nóng, cửa sổ chung một ảnh vân
  }
  function cayDa() { // cây tán tròn: thân + các tấm lá, pháp tuyến hướng ra ngoài để tán sáng đều
    let sd = 11; const rd = (a, b) => { sd = sd * 16807 % 2147483647; return a + sd / 2147483647 * (b - a); };
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    for (let i = 0; i < 230; i++) { const a = rd(0, 6.28), r = Math.sqrt(rd(0, 1)) * 104, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; g.save(); g.translate(x, y); g.rotate(rd(0, 6.28)); g.fillStyle = `hsl(${rd(82, 112)} ${rd(38, 58)}% ${rd(20, 40)}%)`; g.beginPath(); g.ellipse(0, 0, rd(11, 17), rd(5, 8), 0, 0, 6.3); g.fill(); g.restore(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const la = new T.MeshStandardMaterial({ map: t, alphaTest: .45, side: T.DoubleSide, roughness: .85 });
    const P = [], N_ = [], UV = [], ix = [], tam = new T.Vector3(0, 3.7, 0), q = new T.Quaternion(), e = new T.Euler();
    for (let i = 0; i < 95; i++) { const a = rd(0, 6.28), h = rd(-.65, 1), b = Math.sqrt(1 - h * h), r = rd(.62, 1), o = new T.Vector3(Math.cos(a) * b * 2.3 * r, 3.7 + h * 1.55 * r, Math.sin(a) * b * 2.3 * r), w = rd(.7, 1.05); q.setFromEuler(e.set(rd(0, 6.28), rd(0, 6.28), rd(0, 6.28)));
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const v = new T.Vector3(x * w, y * w, 0).applyQuaternion(q).add(o), n = v.clone().sub(tam).normalize(); P.push(v.x, v.y, v.z); N_.push(n.x, n.y, n.z); UV.push((x + 1) / 2, (y + 1) / 2); } const k = i * 4; ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N_, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); geo.setIndex(ix);
    const G = new T.Group(), go = mau('#5d4a38', .95), canh = (a, b, r1, r2) => { const d = b.clone().sub(a), o = new T.Mesh(new T.CylinderGeometry(r2, r1, d.length(), 7), go); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); G.add(o); };
    const goc = new T.Vector3(.08, 2.1, 0); canh(new T.Vector3(), goc, .26, .17); for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3; canh(goc, new T.Vector3(Math.cos(a) * 1.35, 3.6 + (i % 2) * .5, Math.sin(a) * 1.35), .12, .04); }
    G.add(new T.Mesh(geo, la)); G.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); G.updateMatrixWorld(true); kho.da = G;
  }
  const hopMau = t => kho[t].userData.hop || (kho[t].userData.hop = new T.Box3().setFromObject(kho[t]));
  function dat(t, x, y, z = 0, goc = 0, co = 1) { if (t === 'dua' && !opt.dt) t = 'dua2'; if (t === 'da' && !opt.dt && Math.hypot(x, y) < 34) t = Math.round(x * 3 + y * 7) % 2 ? 'cay1' : 'cay2'; (ds[t] = ds[t] || []).push(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), goc * R), new T.Vector3(co, co, co))); }
  const noi = [], gioU = { value: 0 }; // thuyền trên sông dập dềnh, cây đung đưa theo gió
  function dapDenh() { const m = new T.Matrix4(), r = new T.Matrix4(), e = new T.Euler(); for (const { im, goc, con } of noi) { goc.forEach((g, i) => { const p = i * 1.9 + g.elements[12] * .3; r.makeRotationFromEuler(e.set(Math.sin(gio * .9 + p) * .018, Math.sin(gio * .31 + p) * .025, Math.sin(gio * 1.15 + p * 1.4) * .04)); r.setPosition(0, Math.sin(gio * 1.05 + p) * .035, 0); im.setMatrixAt(i, m.multiplyMatrices(g, r).multiply(con)); }); im.instanceMatrix.needsUpdate = true; } }
  function dungDua(m) { if (m.userData.gio) return; m.userData.gio = 1; m.onBeforeCompile = s => { s.uniforms.gioT = gioU; const a = 'mvPosition = modelViewMatrix * mvPosition;', c = T.ShaderChunk.project_vertex; if (!c.includes(a)) return; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float gioT;').replace('#include <project_vertex>', c.replace(a, 'float gh = clamp(mvPosition.y - 1.1, 0., 6.); float gp = gioT + mvPosition.x * .35 + mvPosition.z * .27; mvPosition.x += gh * gh * .0045 * (sin(gp * 1.3) + .5 * sin(gp * 2.9)) + gh * .006 * sin(gp * 5.3 + mvPosition.y * 3.); mvPosition.z += gh * gh * .003 * sin(gp * 1.05 + 1.7);\n' + a)); }; m.customProgramCacheKey = () => 'gio'; m.needsUpdate = true; }
  function xa() { // gom mọi bản sao cùng mẫu thành một lần vẽ
    const M = new T.Matrix4();
    for (const t in ds) kho[t].traverse(o => { if (!o.isMesh) return; if (/^(dua|dua2|da|chuoi|cay1|cay2)$/.test(t)) [].concat(o.material).forEach(dungDua); const im = new T.InstancedMesh(o.geometry, o.material, ds[t].length); ds[t].forEach((m, i) => im.setMatrixAt(i, M.multiplyMatrices(m, o.matrixWorld))); if (t === 'da' && !opt.dt) ds[t].forEach((m, i) => im.setColorAt(i, new T.Color().setHSL(.2 + (i * 7 % 11) * .012, .3, .5 + (i * 5 % 9) * .035))); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); if (/^(ghe|thuyen)$/.test(t)) noi.push({ im, goc: ds[t].slice(), con: o.matrixWorld.clone() }); }); ds = {};
  }
  // Gộp các khối đứng yên cùng chất liệu dưới một nhóm thành một lần vẽ (chỉ máy tính)
  function gop(cha, loc = () => true) {
    cha.updateMatrixWorld(true); const ve0 = cha.matrixWorld.clone().invert(), N = new Map();
    cha.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.visible || !loc(o)) return; const a = o.geometry.attributes, k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, Object.keys(a).sort().map(n => n + a[n].itemSize)].join(); N.has(k) ? N.get(k).push(o) : N.set(k, [o]); });
    for (const L_ of N.values()) { if (L_.length < 2) continue; const G = {}, ix = []; let s = 0; const v = new T.Vector3(), M = new T.Matrix4(), Q = new T.Matrix3();
      for (const o of L_) { M.multiplyMatrices(ve0, o.matrixWorld); Q.getNormalMatrix(M); const g = o.geometry, a = g.attributes, n = a.position.count, lat = M.determinant() < 0;
        for (const t in a) { const r = G[t] || (G[t] = { d: [], c: a[t].itemSize }); for (let i = 0; i < n; i++) if (t === 'position' || t === 'normal') { v.fromBufferAttribute(a[t], i); t === 'normal' ? v.applyMatrix3(Q).normalize() : v.applyMatrix4(M); r.d.push(v.x, v.y, v.z); } else for (let c = 0; c < r.c; c++) r.d.push(a[t].getComponent(i, c)); }
        const m = g.index ? g.index.count : n; for (let i = 0; i < m; i += 3) { const q = [0, 1, 2].map(j => s + (g.index ? g.index.getX(i + j) : i + j)); lat ? ix.push(q[0], q[2], q[1]) : ix.push(...q); } s += n; }
      const g = new T.BufferGeometry(); for (const t in G) g.setAttribute(t, new T.Float32BufferAttribute(G[t].d, G[t].c)); g.setIndex(ix); const o = new T.Mesh(g, L_[0].material); o.castShadow = L_[0].castShadow; o.receiveShadow = L_[0].receiveShadow; o.renderOrder = L_[0].renderOrder; L_.forEach(x => x.removeFromParent()); cha.add(o); }
  }
  const ban = t => { const g = T.SkeletonUtils.clone(kho[t]); return g; };

  // ---------- nhà
  function coNha(t) {
    const h = hopMau(t), p = t.slice(0, 2), w = h.max.x - h.min.x; let sc, truoc, mep, cao;
    if (THAN[p] && t !== 'nhasan' && !/^ha[4-7]$/.test(t)) { sc = Math.min({ pc: 1.4, ha: 1.2, mt: 1.25 }[p], 3.55 / w); truoc = THAN[p] * sc; mep = NHA - .85 * sc; cao = 1.78 * sc; }
    else if (t === 'nhasan') { sc = .76; truoc = h.max.z * sc; mep = NHA - .1; cao = 2.2; } else { sc = Math.min(1.5, 3.5 / w); truoc = h.max.z * sc; mep = NHA - .06; cao = 2.75; }
    if (/^ns/.test(t)) cao = Math.min(1.75, h.max.y * sc * .6);
    return { sc, truoc, mep, cao, w: Math.min(3.45, w * sc), d: truoc + Math.min(-h.min.z * sc, 3), h: h.max.y * sc };
  }
  const TANG = 1.75;
  function tangMoi(w, d, i, mauChu, vung) { // một tầng chèn dưới nhà: tường, cửa sổ, ban công, dải màu chủ
    const g = new T.Group(), tg = vanMat('painted_plaster_wall', [[.62, 1, .92], [1.1, 1.02, .92], [1.25, .78, .22], [1.2, .92, .5]][vung]), kinh = mau('#22333c', .12, .4), khung = mau('#efe7d6', .6), sat = mau('#1b1b1b', .5, .4), h = TANG;
    const b = new T.BoxGeometry(w, h, d); const uv = b.attributes.uv; for (let q = 0; q < uv.count; q++) { const n = Math.abs(b.attributes.normal.getX(q)) > .5 ? d : w; uv.setXY(q, uv.getX(q) * n * .45, uv.getY(q) * h * .45); }
    const t = new T.Mesh(b, tg); t.position.set(0, h / 2, 0); t.castShadow = t.receiveShadow = true; g.add(t); const H = (a, c, e, x, y, z, m) => hop(a, c, e, x, y, z, m, 0, g), f = -d / 2;
    if (!i) { H(w * .84, .06, h * .76, 0, f, h * .4, mau('#14100c', .8)); for (let q = 0; q < 6; q++) H(w * .13, .07, h * .72, (q - 2.5) * w * .14, f - .03, h * .4, vanMat('brown_planks_05', [.34, .17, .09])); }
    else { for (const x of [-.27, .27]) { H(w * .3, .06, h * .64, x * w, f, h * .44, khung); H(w * .26, .08, h * .58, x * w, f - .01, h * .44, kinh); H(.04, .1, h * .58, x * w, f - .01, h * .44, khung); } H(w, .62, .1, 0, f - .3, .06, khung); H(w, .04, .05, 0, f - .58, .72, sat); for (let q = 0; q <= 12; q++) H(.025, .025, .64, (q / 12 - .5) * (w - .05), f - .58, .4, sat); }
    H(w + .06, d + .06, .13, 0, 0, h - .06, mauChu); return g;
  }
  function xayLo(o) {
    const { k, s } = cho(o), i = SDAY.indexOf(s), m = [0, 1, -1, 2, 3, 4, -1, 5, 6][i], t = DAY[k][0][m], c = coNha(t), q = quay(k, 1), g = new T.Group(); g.position.copy(V(...vt(k, s, NHA + c.truoc), HE)); g.rotation.y = q * R; scene.add(g);
    const nha = ban(t); nha.scale.multiplyScalar(c.sc); const than = new T.Group(); than.add(nha); g.add(than); const tangs = new T.Group(); g.add(tangs);
    const so = L.BAN[o].so, bs = chu([String(so)], .86, .58, { nen: '#12407c', vien: '#fff', px: 160, cao: .86 }); bs.position.set(0, c.cao + .12, c.truoc - (c.mep - NHA) + .03); than.add(bs);
    // biển số nhô ra lề đường, cờ chủ treo dưới
    const zb = 3.6, d = NHA - .75, th = gocDi(k), p = vt(k, s + 1.25, d); hop(1.7, .05, .05, ...vt(k, s + 1.25, NHA - .5), zb + .47, mau('#1b1b1b', .5, .4), th);
    const bien = []; for (const x of [0, 180]) { const b = bienSo(o, '#12407c'); bien.push(b); dung(b, p[0], p[1], zb, th + x); b.translateZ(.035); } hop(.94, .06, .7, p[0], p[1], zb, mau('#12407c', .4), th);
    const co = hop(.86, .03, 1.0, p[0], p[1], zb - .95, mau(MAU_CHU[0], .7), th); co.visible = false; co.userData.tinh = false;
    // ô trên đường
    
    const bang = new T.Group(); { const b = hop(.8, .05, 1, 0, 0, .52, mau('#b3140f', .4), 0, bang), n = chu(['NHÀ', 'BÁN'], .76, .9, { cao: .8 }); n.position.set(0, .54, .032); bang.add(n); bang.rotation.y = q * R; bang.position.copy(V(...vt(k, s - 1.25, 3.35), HE)); if (!opt.dt) bang.scale.setScalar(.72); scene.add(bang); }
    lo[o] = { t, g, than, tangs, co, bien, bang, c, k, s, q, chu: -2, tang: -1, cao: 0, dich: 0 };
  }
  function nha(o, chuNha, tang, cam_) {
    const n = lo[o]; if (n.chu === chuNha && n.tang === tang && n.cam === cam_) return; R3.shadowMap.needsUpdate = true; n.co.visible = chuNha >= 0; n.bang.visible = chuNha < 0; const mc = chuNha >= 0 ? mau(MAU_CHU[chuNha], .55) : mau('#efe7d6', .6); if (chuNha >= 0) n.co.material = mc;
    { const b = bienSo(o, chuNha >= 0 ? cam_ ? '#6b6b6b' : MAU_CHU[chuNha] : '#12407c', cam_), cu = n.bien[0].material; n.bien.forEach(m => { m.material = b.material; }); cu.map.dispose(); cu.dispose(); b.geometry.dispose(); }
    n.tangs.clear(); const w = Math.max(2.5, n.c.w - .15), d = opt.dt ? Math.max(3, Math.min(5, n.c.d)) : Math.max(3, (hopMau(n.t).max.z - hopMau(n.t).min.z) * n.c.sc - .1); for (let i = 0; i < tang; i++) { const t = tangMoi(w, d, i, mc, n.k); t.position.set(0, i * TANG, n.c.truoc - d / 2); n.tangs.add(t); }
    if (n.tang < 0) n.cao = tang * TANG; n.dich = tang * TANG; Object.assign(n, { chu: chuNha, tang, cam: cam_ });
  }

  // ---------- đất, nước, cổng, đồ phố
  function matDat(w, d, x, y, z, t, nhuom, co) { const m = new T.Mesh(new T.PlaneGeometry(w, d), vanMat(t, nhuom, [w * co, d * co])); m.rotation.x = -Math.PI / 2; m.position.copy(V(x, y, z)); m.receiveShadow = true; scene.add(m); return m; }
  let songMap; function nuoc(geo, x, y, z) {
    if (!songMap) { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), S = []; for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, f = 1 + Math.floor(Math.random() * 7); S.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), Math.random() * 6.28, 1 / (1 + f * .5)]); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let dx = 0, dy = 0; for (const [a, b, p, h] of S) { const q = Math.cos((a * i + b * j) / n * 6.283 + p) * h; dx += q * a; dy += q * b; } const o = (j * n + i) * 4; im.data[o] = 128 + dx * 6; im.data[o + 1] = 128 + dy * 6; im.data[o + 2] = 255; im.data[o + 3] = 255; } g.putImageData(im, 0, 0); songMap = new T.CanvasTexture(c); songMap.wrapS = songMap.wrapT = T.RepeatWrapping; }
    const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * .16, p.getY(i) * .16);
    const m = new T.Mesh(geo, mau('#2d4a40', .08, .1, { normalMap: songMap, normalScale: new T.Vector2(.35, .35), envMapIntensity: 1.2 })); m.rotation.x = -Math.PI / 2; m.position.copy(V(x, y, z)); m.receiveShadow = true; scene.add(m); return m;
  }
  function tru(r, h, x, y, z, m, r2 = r, c = 48) { const o = new T.Mesh(new T.CylinderGeometry(r2, r, h, c), m); o.position.copy(V(x, y, z)); o.castShadow = o.receiveShadow = true; scene.add(o); return o; }
  function day(a, b, vong, r, m, n = 12) { const p = []; for (let i = 0; i <= n; i++) { const t = i / n; p.push(V(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - vong * 4 * t * (1 - t))); } const o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), n, r, 4), m); scene.add(o); return p; }
  function cup(x, y, z, c) { const v = mau('#ffc93c', .22, 1), g = new T.Group(); const l = new T.Mesh(new T.LatheGeometry([[0, .14], [.05, .14], [.05, .32], [.09, .34], [.21, .68], [.23, .7], [.19, .7], [.07, .4], [0, .4]].map(p => new T.Vector2(...p)), 24), v); g.add(l); hop(.34, .34, .14, 0, 0, .07, mau('#151515', .35), 0, g); for (const b of [-1, 1]) { const t = new T.Mesh(new T.TorusGeometry(.13, .022, 6, 14, Math.PI), v); t.position.set(b * .17, .5, 0); t.rotation.z = -b * Math.PI / 2; g.add(t); } g.scale.setScalar(c); g.position.copy(V(x, y, z)); g.traverse(o => o.castShadow = true); scene.add(g); return g; }
  function cong(k, s, ten, khu) {
    const th = gocDi(k), nho = !opt.dt, tc = nho ? .2 : .34, ch = nho ? .54 : .8, m = mau(nho ? '#' + new T.Color(MAU_KHU[khu]).lerp(new T.Color('#4a3a2c'), .45).getHexString() : MAU_KHU[khu], nho ? .75 : .5), v = mau('#ffcf5a', .4, .3), da = mau('#cdbfa4', .8), P = d => vt(k, s, d); for (const b of [-3.2, 3.2]) { hop(tc, tc, 5.3, ...P(b), HE + 2.65, m, th); hop(.5, .5, .5, ...P(b), HE + .25, da, th); hop(tc + .12, tc + .12, .12, ...P(b), HE + 4.55, v, th); }
    hop(6.74, .2, .16, ...P(0), HE + 4.6, v, th); hop(6.74, .24, ch, ...P(0), HE + 5.08, m, th); hop(6.9, .5, .1, ...P(0), HE + 5.53, vanMat('clay_roof_tiles_02', [.75, .55, .45]), th);
    for (const x of [0, 180]) { const c = chu([ten.toLocaleUpperCase('vi')], 6.4, ch - .06, { mau: '#ffe9a8', px: 128, cao: .82 }); dung(c, ...P(0), HE + 5.08, th + x); c.translateZ(.13); }
    if (/10/.test(ten)) for (let j = 0; j < 10; j++) cup(...vt(k, s, -2.97 + .66 * j), HE + 5.58, 1.15).rotation.y = th * R;
  }
  function dungCanh() {
    matDat(420, 220, 0, 110 - X, -.03, 'leafy_grass', [.55, .95, .38], .25); matDat(2 * E, 2 * E, 0, 0, 0, 'asphalt_02', [.75, .73, .73], .2); matDat(2 * I, 2 * I, 0, 0, HE, 'patterned_paving_02', [1.1, 1, .9], .35);
    for (const s of [-1, 1]) { matDat(2 * X, X - E, 0, s * (X + E) / 2, HE, 'patterned_paving_02', [1.1, 1, .9], .35); matDat(X - E, 2 * E, s * (X + E) / 2, 0, HE, 'patterned_paving_02', [1.1, 1, .9], .35); const bo = mau('#b9b2a4', .85); for (const [r, d] of [[2 * E, E], [2 * I, I]]) { hop(r, .12, HE + .03, 0, s * d, HE / 2, bo); hop(.12, r, HE + .03, s * d, 0, HE / 2, bo); } }
    // vạch giữa đường
    const vg = mau('#d9d3c0', .8); for (let k = 0; k < 4; k++) for (let s = -14; s <= 15; s += 2) if (Math.abs(s) > 13) hop(.1, .9, .01, ...vt(k, s, 0), .006, vg, gocDi(k));
    // hồ và công viên giữa vòng
    matDat(19, 19, 0, 0, HE + .02, 'leafy_grass', [.55, .95, .38], .25); const da = vanMat('precast_stone_paving', [1.5, 1.4, 1.2]); const vien = new T.Mesh(new T.RingGeometry(6.2, 7.6, 72), da); vien.rotation.x = -Math.PI / 2; vien.position.y = HE + .035; vien.receiveShadow = true; scene.add(vien); { const u = vien.geometry.attributes.uv, p = vien.geometry.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) * .3, p.getY(i) * .3); }
    const be = new T.Mesh(new T.TorusGeometry(6.15, .13, 8, 80), mau('#cbbfa6', .8)); be.rotation.x = Math.PI / 2; be.position.y = HE + .1; be.castShadow = be.receiveShadow = true; scene.add(be); nuoc(new T.CircleGeometry(6.1, 64), 0, 0, HE + .06);
    tru(1.5, .5, 0, 0, HE + .2, da, 1.35); tru(.95, .9, 0, 0, HE + .85, mau('#7c1f16', .5), .8, 8); tru(1.0, .12, 0, 0, HE + 1.34, mau('#ffc93c', .25, 1), 1.0, 8); tuongNhom = new T.Group(); tuongNhom.position.set(0, HE + 1.4, 0); scene.add(tuongNhom);
    dat('ghe', 3.4, 2.4, HE - .05, 40, .8); dat('ghe', -3.6, -2.2, HE - .05, 110, .8);
    for (const [x, y] of [[-12.2, -12.2], [12.2, -12.2], [-12.2, 12.2], [12.2, 12.2], [8, 8], [-8, 7.8], [8, -8], [-7.8, -8]]) dat('da', x, y, HE, x * 17 + y, .85);
    for (let i = 0; i < 8; i++) { const a = i * 45 + 22, x = Math.cos(a * R) * 8.3, y = Math.sin(a * R) * 8.3; hop(1.5, .42, .07, x, y, HE + .45, vanMat('brown_planks_05', [.5, .3, .18]), a + 90); for (const b of [-.6, .6]) hop(.08, .36, .43, x - Math.sin(a * R) * b, y + Math.cos(a * R) * b, HE + .21, mau('#1d1d1d', .5, .5), a + 90); }
    dat('q_ganh', 5.4, -7.0, HE, 30); dat('xenuoc', -5.6, 7.1, HE, 200); dat('du', 7.2, 4.6, HE, 0); dat('q_aodai', -7.1, -3.1, HE, -60); dat('q_doanhnhan', 2.4, 7.2, HE, 160);
    // miền Tây: sông, chợ nổi, dừa
    nuoc(new T.PlaneGeometry(420, 110), 0, -X - 55, -.35); hop(2 * X, .5, .9, 0, -X, -.25, mau('#b8ab92', .85)); for (const [x, y, t, q] of [[-20, -39, 'thuyen', 8], [-12, -37.2, 'ghe', 80], [-6, -38.5, 'ghe', 95], [-1, -36.8, 'ghe', 75], [4, -39.4, 'ghe', 97], [9, -37, 'ghe', 88], [16, -40, 'thuyen', 170], [-3, -44, 'thuyen', 20], [24, -37.5, 'ghe', 60], [-27, -37, 'ghe', 110]]) dat(t, x, y, t === 'thuyen' ? -.7 : -.58, q, 1.15);
    for (const [x, y] of [[-12, -37.2], [-1, -36.8], [9, -37], [4, -39.4]]) { tru(.03, 3.2, x + .7, y + .4, 1.2, mau('#b08a4a', .7), .02, 6); dat('dua', x * 1.9, -31.2, HE, x * 40, .9); }
    for (const x of [-31, -26, -20, 20, 26, 31]) dat('dua', x, -30.6, HE, x * 23, 1.1); for (const x of [-28, -17, 17, 24]) dat('chuoi', x, -29.4, HE, x * 9);
    // Sài Gòn: Landmark 81 và khối nhà; miền Trung: rạch và Chùa Cầu; Hà Nội: hồ và Tháp Rùa
    matDat(26, 30, -52, 3, 0, 'precast_stone_paving', [1.5, 1.4, 1.2], .3); dat('lm81', -52, 3, 0, 90, 1); dat('nhatho', -43, -20, 0, 90, 1.05); for (const [x, y] of [[-40, 14], [-40, -6], [-41, 22], [-44, 30]]) dat('da', x, y, 0, x * y, .9);
    nuoc(new T.PlaneGeometry(170, 9), 0, 40.5, .02); for (const y of [35.8, 45.2]) hop(170, .5, .5, 0, y, .05, mau('#b8ab92', .85)); dat('chuacau', 0, 40.5, .55, 0, 1.25); for (const [x, q] of [[-15, 12], [13, -14], [22, 6]]) dat('ghe', x, 40, -.2, 90 + q, 1.1);
    nuoc(new T.CircleGeometry(13, 64), 50, 2, .02); const b2 = new T.Mesh(new T.TorusGeometry(13.1, .22, 8, 90), mau('#cbbfa6', .8)); b2.rotation.x = Math.PI / 2; b2.position.copy(V(50, 2, .05)); b2.receiveShadow = true; scene.add(b2); tru(3.4, .5, 50, 2, .05, vanMat('leafy_grass', [.55, .95, .38])); dat('thaprua', 50, 2, .28, -70, 1.5); dat('motcot', 38, -21, 0, -90, .9);
    // cây nền
    let sd = 3; const rd = (a, b) => { sd = sd * 16807 % 2147483647; return a + sd / 2147483647 * (b - a); }; for (const x of [-29.5, -24, 24, 29.5]) dat('da', x, 30.5, HE, x * 7, .95); for (const [x, y] of [[-30.8, 19], [-31, -16], [31, 18], [31, -15]]) dat('da', x, y, HE, x * y, .85);
    for (let g = 0; g < 4; g++) for (let x = -78; x <= 78; x += 5.5) dat('da', x + rd(-1.8, 1.8), 51 + g * 8 + rd(-1.5, 1.5), 0, rd(0, 360), rd(1, 1.6)); for (const s of [-1, 1]) for (let g = 0; g < 4; g++) for (let y = -30; y < 50; y += 5.5) dat('da', s * (68 + g * 7 + rd(-1.8, 1.8)), y + rd(-1.5, 1.5), 0, rd(0, 360), rd(1, 1.6));
    // khu, cổng, hàng quán
    let a = 0; for (let k = 0; k < 4; k++) {
      let i = 0; for (const q of L.KHU.filter(q => q.vung === k)) { cong(k, -12.6 + 3.6 * i + (i ? 0 : -.2), q.ten, a++); nam(mangKhu(q), ...vt(k, -12.6 + 3.6 * (i + q.so / 2), 0), .012, gocDi(k)); i += q.so; }
      DAY[k][1].forEach((t, j) => { const s = -5.4 + 3.6 * j, c = coNha(t), q = quay(k, -1); dat(t, ...vt(k, s, -(NHA + c.truoc)), HE, q, c.sc); if (j % 3) return; const ten = QUANH[k][j / 3], th = gocDi(k), m = ['#1d7a3c', '#b8281c', '#d08a12', '#1b5ea8'][(k + j) % 4];
        hop(3, .08, .72, ...vt(k, s, -(c.mep - .12)), c.cao + .3, mau(m, .6), q); dung(chu([ten], 2.9, .66, { cao: .8 }), ...vt(k, s, -(c.mep - .12)), c.cao + .3, q).translateZ(.05); const sb = s + (j ? 1.8 : -1.8), p = vt(k, sb, -4.02), sat = mau('#2a2a2a', .5, .5), P = d => vt(k, sb, d);
        hop(.09, .09, 3.9, ...P(-3.2), HE + 1.95, sat, th); hop(1.7, .07, .07, ...P(-4.02), HE + 3.86, sat, th); hop(1.5, .1, .95, ...p, HE + 3.3, mau(m, .6), th);
        for (const x of [0, 180]) dung(chu(ten.split(' '), 1.42, .87, { vien: '#ffe9a8', cao: .66 }), ...p, HE + 3.3, th + x).translateZ(.06); });
    }
    [['XUẤT PHÁT', 'nhận 200 tr'], ['KẸT XE', 'ghé qua'], ['QUÁN CÓC', 'nghỉ chân'], ['THỔI CÒI', 'tới Kẹt xe']].forEach(([t, p], k) => nam(chu(['', t, p, ''], 5.3, 5.3, { nen: k ? '#3b3a3d' : '#a81c14', vien: '#f3ead2', px: 90, cao: .6 }), ...vt(k, -NUA, 0), .011, gocDi(k)));
    for (const o of L.NHA) xayLo(o);
    // đồ phố
    const dd = mau('#0b0b0b', .7); for (const k of [1, 3]) { const ss = [-13.6, -1.8, 13.4]; for (const s of ss) dat('cot', ...vt(k, s, 3.75), HE, 0, 1.35); for (let i = 0; i < 2; i++) for (let q = 0; q < 5; q++) { const d = 3.75 + (q - 2) * .26, z = 6.85 - (q % 2) * .35; day([...vt(k, ss[i], d), z], [...vt(k, ss[i + 1], d), z], .35 + q * .07, .014, dd); } }
    for (const [k, s, b, t, c] of [[3, -3.4, -1, 'du', 1], [3, 0, -1, 'xoi', 1], [3, 9, -1, 'rau', .55], [3, -9, 1, 'vespa', 1.7], [1, -1.8, -1, 'xenuoc', 1], [1, 3.2, -1, 'du', 1], [0, 2.6, -1, 'du', 1], [0, -9.4, -1, 'rau', .55], [2, -9, -1, 'du', 1], [1, 5.6, 1, 'vespa', 1.7], [1, -5.2, 1, 'vespa', 1.7], [2, 9.4, -1, 'q_ganh', 1]]) { dat(t, ...vt(k, s, b * 3.75), HE, quay(k, b), c); if (t === 'du') for (let i = 0; i < 4; i++) { const p = vt(k, s, -3.75); dat('ghenhua', p[0] + .55 * Math.cos(i * 1.57 + .5), p[1] + .55 * Math.sin(i * 1.57 + .5), HE, i * 40); } }
    dat('q_banhmi', ...vt(1, -9, 3.6), HE, quay(1, 1)); dat('q_xichlo', ...vt(3, 12.6, -3.8), HE, gocDi(3) + 180); dat('q_cub', ...vt(1, 9.2, 3.7), HE, quay(1, 1)); dat('q_cub', ...vt(1, 9.9, 3.7), HE, quay(1, 1) + 6);
    for (const s of [-9.9, .9, 4.5, 8.1]) { const p = day([...vt(2, s, 4.6), 4.3], [...vt(2, s, -4.6), 4.3], .5, .015, dd, 10); p.slice(1, -1).forEach((q, j) => dat('den' + (j % 4 + 1), q.x, -q.z, q.y - .85, 0, 1.35)); }
    xa();
  }

  async function nap(cv, o = {}) {
    opt = o; if (!o.dt) for (const k in DAY_MOI) DAY[k] = DAY_MOI[k]; R3 = new T.WebGLRenderer({ canvas: cv, antialias: !!o.nhe, powerPreference: 'high-performance' }); R3.setPixelRatio(Math.min(devicePixelRatio || 1, o.dt ? 1.75 : o.nhe ? 1 : 1.5)); R3.shadowMap.enabled = true; R3.shadowMap.type = T.PCFShadowMap; R3.shadowMap.autoUpdate = false; R3.shadowMap.needsUpdate = true; R3.toneMapping = T.AgXToneMapping; R3.toneMappingExposure = 1.25;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(50, 1, .15, 420); tex = new T.TextureLoader(); scene.fog = new T.Fog('#c3d3de', 70, 230);
    await Promise.all([document.fonts.load('800 40px "Be Vietnam Pro"', 'ĐỒI MÍT ƯỚT'), napMau(o.tien)]); cayDa();
    const h = await new T.HDRLoader().loadAsync('tex/troi.hdr'); h.mapping = T.EquirectangularReflectionMapping; scene.background = scene.environment = h; scene.environmentIntensity = o.dt ? .75 : .5;
    nang = new T.DirectionalLight('#ffe2b8', 3.4); nang.position.copy(V(...(o.dt ? [-32, -27, 49] : [-34, -46, 33]))); if (!o.dt) { nang.color.set('#ffcf94'); nang.intensity = 4; } nang.castShadow = true; const s = nang.shadow; s.mapSize.set(o.dt ? 2048 : 4096, o.dt ? 2048 : 4096); Object.assign(s.camera, { left: -52, right: 52, top: 52, bottom: -52, near: 1, far: 170 }); s.bias = -.0004; s.normalBias = .04; scene.add(nang, nang.target);
    dungCanh(); for (const q of L.NHA) nha(q, -1, 0, false);
    if (!o.nhe) { const P = T.PP; R3.toneMapping = T.NoToneMapping; const C = new P.EffectComposer(R3, { frameBufferType: T.HalfFloatType, multisampling: 0 }); C.addPass(new P.RenderPass(scene, cam)); const ao = new T.N8AOPostPass(scene, cam, innerWidth, innerHeight); Object.assign(ao.configuration, { aoRadius: 1.1, distanceFalloff: .6, intensity: 2.6, halfRes: true, gammaCorrection: false }); ao.setQualityMode('Medium'); C.addPass(ao); const tm = new P.ToneMappingEffect({ mode: P.ToneMappingMode.AGX }), sang = new P.BrightnessContrastEffect({ brightness: .03, contrast: .16 }), hs = new P.HueSaturationEffect({ saturation: .16 }); C.addPass(new P.EffectPass(cam, new P.BloomEffect({ intensity: .35, luminanceThreshold: 1, mipmapBlur: true }), tm, sang, hs)); C.addPass(new P.EffectPass(cam, new P.SMAAEffect({ preset: P.SMAAPreset.HIGH }))); post = C; R3.toneMappingExposure = 1.35; }
    const co = () => { const w = innerWidth, h_ = innerHeight; R3.setSize(w, h_, false); cam.aspect = w / h_; cam.updateProjectionMatrix(); post && post.setSize(w, h_, false); }; addEventListener('resize', co); co();
    if (o.dt) nhip = PACE({ get: () => R3.getPixelRatio(), set: k => { R3.setPixelRatio(k); co(); }, min: .8 });
  }
  let nhip = null, choBong = 9, noBong = false; // điện thoại: vẽ lại bóng tối đa 2 lần mỗi giây
  function ve(dt, that) { gio += dt; gioU.value = gio; dapDenh(); if (nhip && that) nhip.tick(that); if (songMap) songMap.offset.set(gio * .012, gio * .008); for (const o in lo) { const n = lo[o]; if (Math.abs(n.cao - n.dich) > .001) { n.cao += (n.dich - n.cao) * Math.min(1, dt * 3.5); R3.shadowMap.needsUpdate = true; } n.than.position.y = n.cao; n.tangs.position.y = n.cao - n.dich; } if (opt.dt) { const M = R3.shadowMap; choBong += dt; noBong = noBong || M.needsUpdate; M.needsUpdate = noBong && choBong > .5; if (M.needsUpdate) { choBong = 0; noBong = false; } } post ? post.render(dt) : R3.render(scene, cam); }
  function anhSang(x) { nang.intensity = (opt.dt ? 3.4 : 4) * (1 - .85 * x); scene.environmentIntensity = (opt.dt ? .75 : .5) * (1 - .3 * x); scene.backgroundIntensity = 1 - .62 * x; scene.backgroundBlurriness = .35 * x; scene.fog.color.set('#c3d3de').lerp(new T.Color('#7f8a91'), x); scene.fog.near = 70 - 48 * x; scene.fog.far = 230 - 110 * x; }
  self.CANH = { anhSang, gop, get song() { return songMap; }, get dt() { return !!(opt && opt.dt); }, get nhip() { return nhip; }, dat, xa, coNha, vanMat, DAY, nap, ve, nha, vt, V, cho, gocDi, quay, ban, kho, lo, mau, chu, hop, MAU_CHU, MAU_KHU, NUA, NHA, HE, get cam() { return cam; }, get scene() { return scene; }, get R3() { return R3; }, get tuongNhom() { return tuongNhom; } };
})();
