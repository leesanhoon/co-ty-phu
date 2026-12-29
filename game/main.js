/* Ghép luật (LUAT), máy chơi (MAY), cảnh (CANH), người (NGUOI) thành ván chơi. */
(function () {
  'use strict';
  const T = THREE, L = LUAT, B = L.BAN, $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), R = Math.PI / 180;
  const NHANH = +Q.get('nhanh') || 1, MAU = CANH.MAU_CHU, LAN = [2.25, .75, -.75, -2.25], TENXE = ['Xe đạp', 'Xe máy', 'Ô tô', 'Xe sang'];
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), tr = n => n.toLocaleString('vi') + ' tr';
  let V = null, H = null, ghe = [], ng = [], hang = [], dangChay = false, tw = [], toan = false, canhMua = null, moigioi, xx = [], giau = -1, ma = 0, mang = null, hen = 0, xoay = 0, keo = null, daBaoLoi = false;
  const vtCam = new T.Vector3(), nhinCam = new T.Vector3();

  // ---------- thời gian
  const chay = (t, f) => new Promise(ok => tw.push({ t: 0, d: t, f, ok, ma })), CHAM = 1.5, nghi = t => chay(t * CHAM, () => 0), TOC = 6.2, em = x => x * x * (3 - 2 * x);
  // ---------- vị trí trên đường
  function diem(o, i) { const c = CANH.cho(o), d = LAN[i]; return c.ben ? { p: CANH.V(...CANH.vt(c.k, c.s, d), 0), k: c.k } : { p: CANH.V(...CANH.vt(c.k, -(CANH.NUA + d), d), 0), k: c.k }; }
  const huongK = k => (CANH.gocDi(k) + 180) * R;
  // chỗ đứng: người tới sau cùng vào chính giữa ô số, ai đã đứng đó thì dạt sang nửa đường bên kia
  let oDung = [], toiLuc = [], demToi = 0;
  function choDung(i) {
    const o = oDung[i], c = CANH.cho(o), ds = ng.map((_, j) => j).filter(j => oDung[j] === o && !H.ng[j].thua || j === i);
    if (!c.ben) { const d = [[0], [1, -1], [1.95, 0, -1.95], LAN][ds.length - 1][ds.indexOf(i)]; return { p: CANH.V(...CANH.vt(c.k, -(CANH.NUA + d), d), 0), k: c.k }; }
    const j = ds.sort((a, b) => toiLuc[b] - toiLuc[a]).indexOf(i); return { p: CANH.V(...CANH.vt(c.k, c.s - (j === 3 ? 2.6 : 0), [1.5, -.45, -2.4, -2.4][j] * c.ben), 0), k: c.k };
  }
  function toi(i, o) { oDung[i] = o; toiLuc[i] = ++demToi; }
  function datNg(i, o) { toi(i, o); ng.forEach((p, j) => { if (oDung[j] == null) return; const d = choDung(j); p.g.position.copy(d.p); if (j === i) p.g.rotation.y = huongK(d.k); }); CANH.R3.shadowMap.needsUpdate = true; }
  function nhuongCho(i) { ng.forEach((p, j) => { if (j === i || oDung[j] == null || H.ng[j].thua) return; const a = p.g.position.clone(), b = choDung(j).p; if (a.distanceTo(b) > .01) dich(p, a, b); }); }
  function dich(p, a, b) { // nhường chỗ như đánh lái thật: nhích lên rồi lùi vào, không trượt ngang
    const g = p.g, y = g.rotation.y, F = new T.Vector3(Math.sin(y), 0, Math.cos(y)), N = new T.Vector3(Math.cos(y), 0, -Math.sin(y)), v = b.clone().sub(a), doc = v.dot(F), ngang = v.dot(N), A = .62, L = Math.abs(ngang) * .75 / A, cu = a.clone();
    chay(.9 + .4 * L, (x, d) => { const c = Math.cos(Math.PI * x); g.position.copy(a).addScaledVector(F, L * Math.sin(Math.PI * x) + doc * em(x)).addScaledVector(N, ngang * (1 - c * c * c) / 2); const q = A * Math.sign(ngang) * Math.sin(2 * Math.PI * x); g.rotation.y = y + q; if (x === 1) g.position.copy(b); cu.sub(g.position).negate(); p.buoc(d, (cu.x * Math.sin(y + q) + cu.z * Math.cos(y + q)) / (d || 1)); cu.copy(g.position); CANH.R3.shadowMap.needsUpdate = true; });
  }
  // ---------- sự kiện giữa đường
  let canhGap = null, coGap = false; // coGap: đang đi chặng có sự kiện, camera lướt thẳng chứ không bay lên mái
  const dRong = b => b > 1 ? 3.1 : 1.9; // từ tâm xe tới người đứng trước đầu xe
  function choGap(i, gap, P, S, tu, lui = 0) { // chỗ dừng xe: trước vạch đèn đỏ, hoặc quanh ô xảy ra sao cho không vướng xe người khác
    const q = gap.sau - lui, k = Math.floor((tu + gap.sau - (gap.loai === 'dendo' ? 1 : 0)) / 10) % 4; if (gap.loai === 'dendo') return { s: Math.max(S[Math.max(0, q - 1)] + .3, S[q] - (CANH.NUA + LAN[i] - 12.6)), k };
    const tim = s => { let j = 1; while (j < P.length - 1 && S[j] < s) j++; return { p: P[j - 1].p.clone().lerp(P[j].p, (s - S[j - 1]) / (S[j] - S[j - 1] || 1)), h: P[j].p.clone().sub(P[j - 1].p).normalize() }; };
    let hay = null; for (const l of [0, -.6, .6, -1.2, 1.2, -1.8, 1.8]) { const s = S[q] + l; if (s < .8 || s > S[S.length - 1] - .8) continue; const t = tim(s), a = t.p.clone().addScaledVector(t.h, dRong(ng[i].b)); let x = 9; ng.forEach((o, u) => { if (u !== i && !H.ng[u].thua) x = Math.min(x, o.g.position.distanceTo(a), o.g.position.distanceTo(t.p)); }); if (!hay || x > hay.x + .15) hay = { s, x, k }; } return hay || { s: S[q], k };
  }
  function donGap() { canhGap = null; for (const p of [DUONG.csgt, DUONG.bo, DUONG.khach, DUONG.cuop]) { p.g.visible = false; p.gio = p.gioK = p.nga = 0; p.g.rotation.x = p.g.rotation.z = 0; } DUONG.rap.visible = false; ng.forEach((p, i) => { p.g.visible = !H || !H.ng[i].thua; }); for (let k = 0; k < 4; k++) DUONG.den(k, 'xanh'); PHO.an(); CANH.R3.shadowMap.needsUpdate = true; }
  let giuaD = null; // người đang dừng giữa đường chờ chọn: { i, j: điểm kế tiếp, k, loai, vuot }
  function heGap(i, k) { // hệ trục tại chỗ xe dừng: cho(tới, ngang) ra toạ độ
    const T0 = ng[i].g.position.clone(), h = huongK(k), toi_ = new T.Vector3(Math.sin(h), 0, Math.cos(h)), O = CANH.V(...CANH.vt(k, 0, 0), 0), ngoai = CANH.V(...CANH.vt(k, 0, 1), 0).sub(O), d0 = T0.dot(ngoai) - O.dot(ngoai);
    return { T0, h, d0, ben: d0 > 0 ? -1 : 1, cho: (xa, d) => T0.clone().addScaledVector(toi_, xa).addScaledVector(ngoai, Math.max(-2.85, Math.min(2.85, d)) - d0) };
  }
  const bongLai = () => { CANH.R3.shadowMap.needsUpdate = true; }, docM = () => innerWidth < innerHeight ? 1.6 : 0;
  async function dungGiua(e) { // chạy tới chỗ có chuyện rồi dừng lại chờ chọn
    const i = e.i, P = [{ p: ng[i].g.position.clone() }], S = [0]; for (let j = 1; j <= e.buoc; j++) { P.push(diem((e.tu + j) % 40, i)); S.push(S[j - 1] + P[j].p.distanceTo(P[j - 1].p)); }
    const z = choGap(i, e, P, S, e.tu); AM.xe(ng[i].b, true); await chayDoan(i, P, S, 0, z.s, 1); AM.xe(ng[i].b, false); coGap = true; let j = 1; while (j < e.buoc && S[j] < z.s + .1) j++; giuaD = { i, j, k: z.k, loai: e.loai };
    const g = ng[i].g, xe = ng[i].b;
    if (e.loai === 'dendo') { const x = xe > 1 ? 9.6 : 8; canhGap = { a: g.localToWorld(new T.Vector3(0, 3.3, -x)), b: g.localToWorld(new T.Vector3(0, NHO.matches ? 2.2 : 1.7, 4)) }; DUONG.den(z.k, 'do'); bao(ten(i) + ' gặp đèn đỏ'); return nghi(.7); }
    const { T0, h, d0, ben, cho } = heGap(i, z.k); PHO.an(T0, 7); giuaD.cho = cho; giuaD.h = h;
    if (e.loai === 'khach') { const p = DUONG.khach; p.gio = 2; p.g.position.copy(cho(1.7, d0 > 0 ? 2.85 : -2.85)); p.g.rotation.y = Math.atan2(T0.x - p.g.position.x, T0.z - p.g.position.z); p.g.visible = true; p.buoc(0, 0); bongLai(); canhGap = { a: cho(4.4 + docM(), d0 + ben * 2.6).setY(1.8), b: cho(.8, d0 - ben * .3).setY(.8) }; bao('Có khách vẫy ' + ten(i)); return nghi(.8); }
    // cướp giật: chọn làn trống nhất để vượt lên
    const p = DUONG.cuop, rong = xe > 1 ? 1.55 : 1.0; let l = null; for (const d of [-2.6, -1.8, -1, -.2, .6, 1.4, 2.2, 2.7]) { if (Math.abs(d - d0) < rong) continue; let x = 9; for (let s = -5; s <= 7; s += 1) { const q = cho(s, d); ng.forEach((o, u) => { if (u !== i && !H.ng[u].thua) x = Math.min(x, o.g.position.distanceTo(q)); }); } x = Math.min(x, 1.7) - Math.abs(d - d0) * .12; if (!l || x > l.x) l = { x, d }; }
    giuaD.lan = l.d; p.g.rotation.set(0, h, 0); p.g.visible = true; canhGap = { a: cho(-(xe > 1 ? 6.8 : 4.6) - docM(), xe > 1 ? Math.max(-.9, Math.min(.9, l.d)) : d0 * .4).setY(xe > 1 ? 3.7 : 2.5), b: cho(4, xe > 1 ? d0 * .35 + l.d * .65 : (d0 + l.d) / 2).setY(.5) }; AM.xe(1, true); let cu = -6; phim('cuop' + i, () => PHIM.canh.cuop(cho, xe, d0, l.d));
    await chay(1.5, (x, d) => { const s = -6 + 6.3 * em(x); p.g.position.copy(cho(s, l.d)); p.buoc(d, (s - cu) / (d || 1)); cu = s; bongLai(); }); AM.keu('keng', .5); H.ng[i].tien -= e.tien; bangNg(); bao(ten(i) + ' bị giật ' + tr(e.tien));
    await chay(1, (x, d) => { const s = .3 + 6 * em(x); p.g.position.copy(cho(s, l.d)); p.buoc(d, (s - cu) / (d || 1)); cu = s; bongLai(); }); AM.xe(1, false); return nghi(.4);
  }
  async function duoiCuop(e) {
    const G = giuaD, p = DUONG.cuop; await tung(e.i, e.a, e.b); xx.forEach(o => o.visible = false); if (!G || !G.cho) { bao(e.kip ? ten(e.i) + ' đuổi kịp, lấy lại ' + tr(e.tien) : 'Tên cướp chạy mất'); return nghi(.8); }
    if (e.kip) { AM.keu('bua', .5); await chay(.5, x => { p.g.rotation.z = 1.25 * x * x; bongLai(); }); H.ng[e.i].tien += e.tien; bangNg(); AM.keu('xu', .8); bao(ten(e.i) + ' đuổi kịp, lấy lại ' + tr(e.tien)); return nghi(1.1); }
    AM.xe(1, true); let cu = 0; await chay(1.3, (x, d) => { const s = 9 * x * x; p.g.position.copy(G.cho(6.3 + s, G.lan)); p.buoc(d, (s - cu) / (d || 1)); cu = s; bongLai(); }); p.g.visible = false; AM.xe(1, false); bongLai(); bao('Không ra đôi, tên cướp chạy mất'); return nghi(.7);
  }
  // khách ngồi sau xe, và cột sáng ở ô khách muốn tới
  const chuyen = []; function khachSync() { ng.forEach((p, i) => { const k = H.ng[i].khach, c = k != null && !H.ng[i].thua && p.b === 1; if (c && !chuyen[i]) { const q = chuyen[i] = DUONG.ngoiSau(i); p.g.add(q.g); q.buoc(0, 0); } if (!c && chuyen[i]) { p.g.remove(chuyen[i].g); chuyen[i] = null; } }); bongLai(); }
  async function dienGap(i, gap, z) {
    const g = ng[i].g, k = z.k, xe = ng[i].b, bong = () => { CANH.R3.shadowMap.needsUpdate = true; }, tru = () => { if (!gap.tien) return; H.ng[i].tien -= gap.tien; bangNg(); AM.keu('xu', .8); };
    if (gap.loai === 'dendo') { const x = xe > 1 ? 6.6 : 4.4; canhGap = { a: g.localToWorld(new T.Vector3(0, 2.1, -x)), b: g.localToWorld(new T.Vector3(0, 2.5, 4)) }; bao(ten(i) + ' dừng đèn đỏ'); for (const s of [3, 2, 1]) { DUONG.den(k, 'do', s); await nghi(.55); } DUONG.den(k, 'xanh'); return nghi(.3); }
    const T0 = g.position.clone(), h = huongK(k), toi_ = new T.Vector3(Math.sin(h), 0, Math.cos(h)), ngoai = CANH.V(...CANH.vt(k, 0, 1), 0).sub(CANH.V(...CANH.vt(k, 0, 0), 0)), d0 = T0.dot(ngoai) - CANH.V(...CANH.vt(k, 0, 0), 0).dot(ngoai), ben = d0 > 0 ? -1 : 1, cho = (xa, d) => T0.clone().addScaledVector(toi_, xa).addScaledVector(ngoai, Math.max(-2.85, Math.min(2.85, d)) - d0);
    PHO.an(T0, 7); const xa = dRong(xe); canhGap = { a: cho(xa + (xe > 1 ? 2.3 : 1.7) + (innerWidth < innerHeight ? 1.6 : 0), d0 + ben * 3.8).setY(1.75), b: cho(xa * .62, d0 - ben * .4).setY(.8) };
    if (gap.loai === 'chetmay') { const p = ng[i]; p.khoe = -ben; p.buoc(0, 0); bong(); canhGap = { a: cho(3.4 + docM(), d0 + ben * 2.6).setY(1.7), b: cho(.2, d0).setY(.8) }; bao('Nước ngập, xe ' + ten(i) + ' chết máy'); await nghi(1.2); tru(); bao(gap.tien ? ten(i) + ' sửa xe hết ' + tr(gap.tien) : ten(i) + ' hết tiền, được sửa giúp'); await nghi(1); p.khoe = false; p.buoc(0, 0); bong(); return; }
    if (gap.loai === 'damcuoi') { const r = DUONG.rap; let hay = null; for (const s of [3.6, 4.4, 5.2]) for (const d of [0, -.7, .7]) { const q = cho(xa + s - 1.9, d); let x = 9; ng.forEach((o, u) => { if (u !== i) x = Math.min(x, o.g.position.distanceTo(q)); }); if (!hay || x > hay.x + .2) hay = { q, x }; } r.position.copy(hay.q); r.rotation.y = h + Math.PI; r.visible = true; ng.forEach((o, u) => { if (u !== i && o.g.position.distanceTo(hay.q) < 2.4) o.g.visible = false; }); r.updateWorldMatrix(true, true);
      const xe2 = xe > 1; canhGap = docM() ? { a: cho(xe2 ? -8.4 : -6.4, d0 + ben * .7).setY(3.6), b: cho(xa + 1.6, d0 * .55).setY(.9) } : { a: cho(xe2 ? -5.4 : -3.6, d0 + ben * 1.5).setY(2.6), b: hay.q.clone().setY(1.1) }; bong(); AM.keu('thang', .35); bao('Đám cưới chắn đường, ' + ten(i) + ' dừng lại'); await nghi(1.3); tru(); bao(gap.tien ? ten(i) + ' mừng cưới ' + tr(gap.tien) : ten(i) + ' hết tiền, chỉ gửi lời chúc'); return nghi(1.1); }
    if (gap.loai === 'congan') { const p = DUONG.csgt; p.gio = 1; p.g.position.copy(cho(xa + .3, d0 - ben * 1.25)); p.g.rotation.y = Math.atan2(T0.x - p.g.position.x, T0.z - p.g.position.z); p.g.visible = true; p.buoc(0, 0); bong(); AM.keu('coi', .7); bao('CSGT thổi ' + ten(i) + ': ' + gap.chu); await nghi(1.1); p.gio = 0; tru(); bao(gap.tien ? ten(i) + ' nộp phạt ' + tr(gap.tien) : ten(i) + ' hết tiền, được nhắc nhở rồi cho đi'); return nghi(1.1); }
    const p = DUONG.bo, A = cho(xa, d0 - ben * 2.4), Z = cho(xa, d0 - ben * .1), hd = Math.atan2(Z.x - A.x, Z.z - A.z); p.g.position.copy(A); p.g.rotation.y = hd; p.g.visible = true; let cu = 0; const dai = A.distanceTo(Z);
    await chay(1.9, (x, d) => { p.g.position.lerpVectors(A, Z, x); p.buoc(d, (x - cu) * dai / (d || 1)); cu = x; bong(); }); AM.keu('bua', .5); bao(ten(i) + ' va phải người đi bộ');
    await chay(1, (x, d) => { p.nga = x; p.buoc(d, 0); bong(); }); await nghi(.6); await chay(1.5, (x, d) => { p.nga = 1 - em(x); p.buoc(d, 0); bong(); }); p.nga = 0;
    tru(); bao(gap.tien ? ten(i) + ' đền ' + tr(gap.tien) + ' tiền thuốc' : ten(i) + ' hết tiền, xin lỗi rồi được bỏ qua'); return nghi(1);
  }
  // Chạy từ quãng a0 tới z0: rời chỗ và vào chỗ theo đúng hướng đầu xe, góc cua bo tròn, vào cua thì giảm tốc.
  function chayDoan(i, P, S, a0, z0, h) {
    const p = ng[i], g = p.g, n = P.length - 1, D = z0 - a0, len = [2.2, 4, 3.6, 4][p.b] || 2.2, phanh = [2.8, 4.4, 4.4, 4.4][p.b] || 2.8, VM = p.b ? TOC * 1.08 : TOC * .85, M = Math.max(8, Math.ceil(D / .12)), ds = D / M, W = p.b > 1 ? 2.8 : 2.3, B = Math.min(6, D * .55), v = () => new T.Vector3();
    const lay = (s, o) => { s = Math.max(0, Math.min(S[n], s)); let j = 1; while (j < n && S[j] < s) j++; return o.lerpVectors(P[j - 1].p, P[j].p, (s - S[j - 1]) / (S[j] - S[j - 1] || 1)); }, tia = y => new T.Vector3(Math.sin(y), 0, Math.cos(y)).multiplyScalar(h), y0 = g.rotation.y, F0 = tia(y0), A = g.position.clone(), het = z0 > S[n] - .01, F1 = het ? tia(huongK(P[n].k)) : lay(z0 + .4, v()).sub(lay(z0 - .4, v())).normalize(), Z = lay(z0, v()), q = v(), C = [];
    for (let k = 0; k <= M; k++) { const x = k * ds, s = a0 + x, o = v(); for (let u = 0; u < 14; u++) o.addScaledVector(lay(s - W + 2 * W * (u + .5) / 14, q), 1 / 14); if (x < B) o.lerp(q.copy(A).addScaledVector(F0, x), 1 - em(x / B)); if (D - x < B) o.lerp(q.copy(Z).addScaledVector(F1, x - D), 1 - em((D - x) / B)); C.push(o); }
    const L = [0], H = [], v_ = [], t = [0]; for (let k = 1; k <= M; k++) L.push(L[k - 1] + C[k].distanceTo(C[k - 1])); for (let k = 0; k <= M; k++) { const a = C[Math.max(0, k - 1)], b = C[Math.min(M, k + 1)]; let y = Math.atan2(b.x - a.x, b.z - a.z) + (h < 0 ? Math.PI : 0); const cu = k ? H[k - 1] : y0; H.push(cu + Math.atan2(Math.sin(y - cu), Math.cos(y - cu))); } H[0] = y0;
    for (let k = 0; k <= M; k++) { const a = Math.max(0, k - 3), b = Math.min(M, k + 3), cong = Math.abs(H[b] - H[a]) / (L[b] - L[a] || 1); v_.push(Math.min(VM, Math.sqrt(5 / Math.max(cong, .01)))); } v_[0] = v_[M] = 0;
    for (let k = 1; k <= M; k++) v_[k] = Math.min(v_[k], Math.sqrt(v_[k - 1] ** 2 + 2 * len * (L[k] - L[k - 1]))); for (let k = M - 1; k >= 0; k--) v_[k] = Math.min(v_[k], Math.sqrt(v_[k + 1] ** 2 + 2 * phanh * (L[k + 1] - L[k]))); for (let k = 1; k <= M; k++) t.push(t[k - 1] + 2 * (L[k] - L[k - 1]) / Math.max(.05, v_[k] + v_[k - 1]));
    let k = 1, truoc = 0; return chay(t[M], (x, dt) => { const gi = x * t[M]; while (k < M && t[k] < gi) k++; const T_ = t[k] - t[k - 1] || 1, u = Math.min(1, (gi - t[k - 1]) / T_), dl = L[k] - L[k - 1], tong = v_[k] + v_[k - 1], f = tong ? (2 * v_[k - 1] * u + (v_[k] - v_[k - 1]) * u * u) / tong : u, s = L[k - 1] + dl * f; g.position.lerpVectors(C[k - 1], C[k], f); g.rotation.y = H[k - 1] + (H[k] - H[k - 1]) * f; p.buoc(dt, (s - truoc) * h / (dt || 1)); truoc = s; bongLai(); });
  }
  async function di(i, tu, buoc, gap) {
    const G = giuaD && giuaD.i === i ? giuaD : null, lui = G ? G.j - 1 : 0; giuaD = null;
    if (G) { if (G.loai === 'dendo' && !G.vuot) { for (const s of [3, 2, 1]) { DUONG.den(G.k, 'do', s); await nghi(.55); } DUONG.den(G.k, 'xanh'); await nghi(.25); } if (G.vuot) canhGap = null; else donGap(); }
    const P = [{ p: ng[i].g.position.clone() }], n = Math.abs(buoc), h = Math.sign(buoc); for (let j = 1 + lui; j < n; j++) P.push(diem((tu + j * h + 40) % 40, i)); toi(i, (tu + buoc + 40) % 40); if (n) P.push(choDung(i)); nhuongCho(i);
    const S = [0]; for (let j = 1; j < P.length; j++) S.push(S[j - 1] + P[j].p.distanceTo(P[j - 1].p)); const D = S[S.length - 1]; if (!D) { coGap = false; return; } AM.xe(ng[i].b, true);
    if (gap && h > 0 && n - lui > 1) { const z = choGap(i, gap, P, S, tu, lui); await chayDoan(i, P, S, 0, z.s, h); coGap = true; AM.xe(ng[i].b, false); try { await dienGap(i, gap, z); } finally { donGap(); } AM.xe(ng[i].b, true); await chayDoan(i, P, S, z.s, D, h); } else await chayDoan(i, P, S, 0, D, h);
    if (G) donGap(); coGap = false; datNg(i, (tu + buoc + 40) % 40); AM.xe(ng[i].b, false);
  }
  // ---------- xúc xắc
  function taoXx() { const cham = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
    const m = [3, 4, 1, 6, 2, 5].map(v => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 128, 128); g.fillStyle = v === 1 || v === 4 ? '#b8291f' : '#241812'; for (const [x, y] of cham[v]) { g.beginPath(); g.arc(64 + x * 32, 64 + y * 32, v === 1 ? 20 : 12, 0, 7); g.fill(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.MeshStandardMaterial({ map: t, roughness: .3 }); });
    for (let i = 0; i < 2; i++) { const o = new T.Mesh(new T.BoxGeometry(.5, .5, .5), m); o.castShadow = true; o.visible = false; CANH.scene.add(o); xx.push(o); } }
  const NGUA = { 1: [0, 0], 6: [Math.PI, 0], 2: [-Math.PI / 2, 0], 5: [Math.PI / 2, 0], 3: [0, Math.PI / 2], 4: [0, -Math.PI / 2] };
  const nay = x => { for (const [a, b, c] of [[-.3, .3, 1.35], [.3, .62, .5], [.62, .83, .17], [.83, .94, .04]]) if (x < b) { const u = (x - a) / (b - a) * 2 - 1; return c * (1 - u * u); } return 0; }; // các cú nảy hình parabol, thấp dần
  // ---------- cảnh quay điện ảnh (phim.js): lần đầu trong ván và sự kiện đặc biệt; đang xem toàn phố thì thôi
  const THUE_LON = 1000, phim = (k, f, c) => !toan && PHIM.dau(k) ? PHIM.quay(f(), c) : null, caoNha = (o, them = 0) => CANH.lo[o].c.h + (H.nha[o].tang + them) * 1.75;
  async function tung(i, a, b) {
    let keuXx = 0;
    const g = ng[i].g, t = v => g.localToWorld(v), xa = ng[i].b > 1 ? 4.2 : 2.6, A = [-.5, .5].map(x => t(new T.Vector3(x, 1.6, .6))), Z = [-.45, .45].map((x, j) => t(new T.Vector3(x + .1, .25, xa + j * .35)));
    await nghi(.05); for (let q = 0; bay && q < 60; q++) await nghi(.05); // chờ camera tới nơi rồi mới tung
    const ph = phim('tung', () => PHIM.canh.tung(ng[i], xa));
    await chay(1.25, x => xx.forEach((o, j) => { o.visible = true; const e = 1 - (1 - x) ** 2, y = nay(x); o.position.lerpVectors(A[j], Z[j], e); o.position.y = .25 + y; if (!j && !keuXx && x > .15) { keuXx = 1; AM.keu('xucxac', .8); } const [rx, rz] = NGUA[[a, b][j]], q = (1 - e) * 11; o.rotation.set(rx + q * (j ? 1 : -1), 0, rz + q); if (x === 1) o.rotation.set(rx, 0, rz); CANH.R3.shadowMap.needsUpdate = true; }));
    $('#xx').textContent = a + b; bao(ten(i) + ' tung được ' + a + ' và ' + b + (a === b ? ', đôi!' : '')); await nghi(.45); if (ph) await ph;
  }
  // ---------- thông báo
  const ten = i => ghe[i].ten;
  function bao(t) { const d = document.createElement('div'); d.textContent = t; $('#bao').append(d); while ($('#bao').children.length > 3) $('#bao').firstChild.remove(); setTimeout(() => d.remove(), 5200 / Math.min(NHANH, 4)); }
  const nhaTen = o => 'nhà số ' + B[o].so;
  const TIENG = { luong: ['xu', .6], mua: ['tien', .6], trung: ['bua', .7], xay: ['xay', .5], banTang: ['xu', .5], cam: ['xu', .5], chuoc: ['tien', .5], thue: ['xu', .8], ketxe: ['coi', .5], nopphat: ['xu', .5], dongy: ['tien', .5], phasan: ['keng', .6] };
  async function dien(e) { // diễn một sự kiện của ván
    const i = e.i, am = TIENG[e.t]; if (am) AM.keu(am[0], am[1]); if (e.t === 'the' && e.tien) AM.keu('xu', .6); if (e.t === 'mua' && cuaToi(i) && !GAME.tuChoi) AM.noi(vungO(e.o) + '_ban'); if (e.t === 'dau' && cuaToi(H.luot) && !GAME.tuChoi) AM.noi(vungO(e.o) + '_che');
    switch (e.t) {
      case 'tung': toan = false; return tung(i, e.a, e.b);
      case 'di': if (e.cach === 'xeom') bao(ten(i) + ' đi xe ôm tới ' + B[e.den].ten); xx.forEach(o => o.visible = false); return di(i, e.tu, e.buoc, e.gap);
      case 'dung': xx.forEach(o => o.visible = false); return dungGiua(e);
      case 'vuot': if (giuaD) giuaD.vuot = true; bao(ten(i) + ' vượt đèn đỏ, đi thêm 2 bước'); return nghi(.4);
      case 'duoi': return duoiCuop(e);
      case 'khach': if (e.len) { DUONG.khach.g.visible = false; H.ng[i].khach = e.den; khachSync(); bao(ten(i) + ' chở khách tới ' + B[e.den].ten); return nghi(.9); } bao(ten(i) + ' không chở khách'); return nghi(.4);
      case 'khachxuong': H.ng[i].khach = null; khachSync(); AM.keu('xu', .7); bao((e.dung ? 'Tới đúng chỗ, ' : 'Khách xuống dọc đường, ') + ten(i) + ' được ' + tr(e.tien)); return nghi(.9);
      case 'lixi': AM.keu('xu', .7); bao(ten(i) + ' được lì xì đám cưới ' + tr(e.tien)); return nghi(.9);
      case 'cham': bao((e.vi === 'mua' ? 'Mưa ngập' : 'Tắc đường') + ', ' + ten(i) + ' chỉ đi ' + e.buoc + ' bước'); return nghi(.6);
      case 'chonoi': AM.keu('xu', .7); bao(ten(i) + ' bán hàng chợ nổi được ' + tr(e.tien)); return nghi(.8);
      case 'suamai': bao(ten(i) + ' sửa mái nhà miền Trung hết ' + tr(e.tien)); return nghi(.8);
      case 'tanh': H.troi = null; bangGan(null); TROI.dat(null); bao(L.TROI[e.loai].ten + ' đã hết'); return nghi(.6);
      case 'troi': { H.troi = { loai: e.loai }; TROI.dat(e.loai); const g = TROI.goc(e.loai), t = L.TROI[e.loai]; canhGap = g; bao(t.ten + ': ' + t.chu); bangGan(null); try { await nghi(g ? 3 : 2); } finally { canhGap = null; } return; }
      case 'luong': bao(ten(i) + ' qua Xuất phát, nhận ' + tr(e.tien)); return;
      case 'mua': case 'trung': { const lam_ = () => { H.nha[e.o].chu = i; nhaSync(e.o); }, ph = phim('mua', () => PHIM.canh.mua(CANH.lo[e.o], caoNha(e.o), lam_)); if (ph) await ph; else lam_(); } bao(ten(i) + (e.t === 'mua' ? ' mua ' : ' thắng đấu giá ') + nhaTen(e.o) + ', ' + tr(e.gia)); return nghi(.9);
      case 'xay': { const lam_ = () => { H.nha[e.o].tang = e.tang; nhaSync(e.o); }, ph = phim('xay', () => PHIM.canh.xay(CANH.lo[e.o], caoNha(e.o, 1), lam_)); if (ph) await ph; else lam_(); } bao(ten(i) + ' xây ' + nhaTen(e.o) + ' lên ' + (e.tang + 1) + ' tầng'); return nghi(.9);
      case 'banTang': bao(ten(i) + ' bán một tầng ' + nhaTen(e.o)); return nghi(.4);
      case 'cam': bao(ten(i) + ' cầm ' + nhaTen(e.o)); return nghi(.4);
      case 'chuoc': bao(ten(i) + ' chuộc lại ' + nhaTen(e.o)); return nghi(.4);
      case 'thue': bao(ten(i) + ' trả ' + tr(e.tien) + ' tiền thuê cho ' + ten(e.chu)); if (e.tien >= THUE_LON) await phim('thue' + H.nLuot + '_' + i + '_' + e.o, () => PHIM.canh.thue(ng[i], CANH.lo[e.o], caoNha(e.o), ten(i) + ' trả ' + tr(e.tien), 'Tiền thuê cho ' + ten(e.chu))); return nghi(1);
      case 'the': bao(e.chu + (e.tien ? ' (' + (e.tien > 0 ? '+' : '−') + tr(Math.abs(e.tien)) + ')' : '')); return nghi(1.1);
      case 'ketxe': bao(ten(i) + ' mắc kẹt xe'); await nghi(.6); datNg(i, 10); return nghi(.6);
      case 'rakhoi': bao(ten(i) + ' thoát kẹt xe'); return; case 'nopphat': bao(ten(i) + ' nộp phạt 50 tr để đi tiếp'); return;
      case 'matluot': bao(ten(i) + ' nhậu say, nghỉ lượt sau'); return nghi(.8); case 'nghi': bao(ten(i) + ' còn say, nghỉ lượt này'); return nghi(.8);
      case 'dau': bao('Đấu giá ' + nhaTen(e.o)); return nghi(.5); case 'gia': bao(ten(i) + ' trả ' + tr(e.gia)); return nghi(.35); case 'bo': return; case 'e': bao('Không ai mua, nhà vẫn còn bán'); return nghi(.5);
      case 'ngo': bao(ten(e.tu) + ' ngỏ mua ' + nhaTen(e.lay) + ' của ' + ten(e.voi)); return nghi(.7); case 'dongy': bao(ten(e.voi) + ' đồng ý'); return nghi(.7); case 'tuchoi': bao(ten(e.voi) + ' từ chối'); return nghi(.7);
      case 'no': bao(ten(e.ai) + ' thiếu tiền, phải xoay ' + tr(e.tien)); return nghi(.6); case 'sot': bao('Giá thuê cả phố tăng, nhân ' + e.he.toLocaleString('vi')); return nghi(.8);
      case 'phasan': bao(ten(i) + ' phá sản'); ng[i].bac(-1); await phim('phasan' + i, () => PHIM.canh.phasan(ng[i], ten(i))); return nghi(1); case 'them': bao(ten(i) + ' được đi thêm'); return nghi(.3);
    }
  }
  function nhaSync(o) { const n = H.nha[o]; CANH.nha(o, n.chu, n.tang, n.cam); }
  let khoe = null; const daKhoe = new Set(), choKhoe = [];
  function gocKhoe(p) { // xuống xe phía lòng đường, bị che thì thử phía lề
    let r = null; const o = oDung[ng.indexOf(p)], ra = o != null && CANH.cho(o).ben === 1 ? -1 : 1; for (const s of [ra, -ra]) { p.khoe = s; p.buoc(0, 0); const t = gocBen(p, s); if (!r || t.che < r.che) r = Object.assign(t, { s }); if (!t.che) break; } p.khoe = r.s; p.buoc(0, 0); return r;
  }
  function gocBen(p, s) { // thử nhiều góc trước mặt, lấy góc đầu tiên nhìn thấy trọn người và xe
    const g = p.g, r = g.rotation.y, x = p.b > 1, W = (a, y, z) => g.localToWorld(new T.Vector3(a, y, z)); g.updateWorldMatrix(true, true); CANH.scene.updateMatrixWorld();
    const n = (x ? 1.45 : .75) * s, nz = x ? .5 : .1, dich = [W(n, 1.55, nz), W(n, .9, nz), W(n, .3, nz), W(0, .7, x ? 1.6 : .5)], b = W(n * .55, .85, 0), vat = [], ray = new T.Raycaster(), h = new T.Vector3(); let tot = null, it = 99;
    CANH.scene.traverseVisible(o => { if (o.isMesh && !o.isSkinnedMesh) { let q = o; while (q && q !== g) q = q.parent; if (!q) vat.push(o); } });
    for (const xa of x ? [6.2, 5, 7.4, 4.3] : [4, 3.2, 5]) for (const goc of [.42, .15, -.15, .7, -.45, 1, -.8, .28, 0, .56, -.3, .85, -.6, 1.2, -1]) { const a = W(n * .55 + Math.sin(goc * s) * xa, 1.7, Math.cos(goc) * xa); let k = 0; for (const d of dich) { h.copy(d).sub(a); ray.far = h.length(); ray.set(a, h.normalize()); if (ray.intersectObjects(vat, false).length) k++; } if (k < it) { it = k; tot = a; } if (!k) return { a, b, che: 0 }; }
    return { a: tot, b, che: it };
  }
  async function khoeDo() { // lên đời: bước xuống đứng cạnh xe mới, mỗi người mỗi bậc một lần
    while (choKhoe.length) { const i = choKhoe.shift(), p = ng[i], m = ma; if (!p || H.ng[i].thua || p.b < 1) continue; p.khoe = true; p.buoc(0, 0); khoe = gocKhoe(p); PHO.an(p.g.position, 9); CANH.R3.shadowMap.needsUpdate = true; AM.keu('thang', .35); try { await nghi(2); } finally { p.khoe = false; p.buoc(0, 0); khoe = null; PHO.an(); CANH.R3.shadowMap.needsUpdate = true; } if (m !== ma) return; }
  }
  function dongBo() {
    TROI.dat(H.troi && H.troi.loai);
    for (const o of L.NHA) nhaSync(o);
    H.ng.forEach((p, i) => { const b = p.thua ? -1 : H.bac(i), cu = ng[i].b; if (b !== cu) { ng[i].bac(b); CANH.R3.shadowMap.needsUpdate = true; if (!p.thua && ma && H.nLuot) bao(ten(i) + (b > cu ? ' lên đời ' : ' xuống ') + TENXE[b].toLowerCase()); if (!p.thua && b > cu && b > 0 && H.nLuot && !daKhoe.has(i + '_' + b)) { daKhoe.add(i + '_' + b); choKhoe.push(i); } } ng[i].g.visible = !p.thua; }); khachSync();
    const g = H.giauNhat(), hon = H.con.some(p => p.i !== g && H.taiSan(p.i) === H.taiSan(g)); if (g !== giau && !hon) { giau = g; tuong(g); if (H.nLuot) bao(ten(g) + ' giàu nhất phố, được dựng tượng vàng'); } bangNg();
  }
  function tuong(i) { const n = CANH.tuongNhom; n.clear(); const p = NGUOI.tao(ghe[i].loai, '#fff'), v = new T.MeshStandardMaterial({ color: '#ffc93c', roughness: .28, metalness: 1 }); p.bac(-1); p.g.traverse(o => { if (o.isMesh) o.material = v; }); p.g.scale.setScalar(1.9); p.g.rotation.y = 0; n.add(p.g); CANH.R3.shadowMap.needsUpdate = true; }
  function bangNg() { $('#ng').innerHTML = H.ng.map((p, i) => `<div class="the ng${H.luot === i && !p.thua ? ' luot' : ''}${p.thua ? ' thua' : ''}" style="--m:${MAU[i]}"><i>${esc(ten(i)[0] || '?')}</i><b>${esc(ten(i))}</b><strong>${p.thua ? 'Phá sản' : tr(p.tien)}</strong><small>${p.thua ? '' : H.cua(i).length + ' căn<span class="dai">, tài sản ' + tr(H.taiSan(i)) + '</span>'}</small></div>`).join(''); }

  // ---------- chạy ván
  function gui(i, m) { if (mang) return mang.gui(m); if (!V.lam(i, m)) return false; hang.push({ sk: V.suKien.splice(0), s: V.xem() }); luu(); chayHang(); return true; }
  async function chayHang() {
    if (dangChay) return; dangChay = true; const m = ma; an();
    try { while (hang.length && m === ma) { const h = hang.shift(); for (const e of h.sk) { await dien(e); if (m !== ma) return; } H.nap(h.s); dongBo(); await khoeDo(); if (m !== ma) return; } } finally { if (m === ma) dangChay = false; }
    if (m === ma) hoi();
  }
  const cuaToi = i => mang ? mang.toi === i : ghe[i].may == null;
  function hoi() { // tới lượt ai bấm
    clearTimeout(hen); if (H.pha === 'het') return ketThuc(); const i = H.cho, m = ma; canhMua = H.pha === 'mua' || H.pha === 'dau' ? { o: H.pha === 'mua' ? H.ng[i].o : H.dau.o, i: H.luot } : null; datMoiGioi();
    if (!mang && (ghe[i].may != null || GAME.tuChoi)) { an(); hen = setTimeout(() => { if (m === ma && !gui(i, MAY.chon(V, ghe[i].may == null ? 1 : ghe[i].may))) throw Error('máy đi sai: ' + V.pha); }, (H.pha === 'mua' ? 1700 : 800) / NHANH); return; }
    if (cuaToi(i)) { bangGan(i); khung(i); } else { bangGan(null); hien('', ten(i) + ' đang nghĩ', [], ''); }
  }
  function datMoiGioi() { const c = canhMua && H.nha[canhMua.o] && canhMua; moigioi.visible = !!c; if (!c) return; const l = CANH.lo[c.o]; moigioi.position.copy(CANH.V(...CANH.vt(l.k, l.s + .35, 3.55), CANH.HE)); moigioi.rotation.y = l.q * R; CANH.R3.shadowMap.needsUpdate = true; }
  // nhà đối thủ phía trước, trong tầm 12 bước (một lần tung xa nhất); căn đang cầm không thu thuê nên bỏ qua
  const ganNhat = i => L.NHA.map(o => ({ o, xa: (o - H.ng[i].o + 40) % 40 })).filter(({ o, xa }) => { const n = H.nha[o]; return xa > 0 && xa <= 12 && n.chu >= 0 && n.chu !== i && !n.cam; }).sort((a, b) => a.xa - b.xa).slice(0, 3);
  function bangGan(i) { const g = $('#gan'), ds = i == null ? [] : ganNhat(i), t = H && H.troi && L.TROI[H.troi.loai], k = i != null && H.ng[i].khach, tin = [t && [t.ten, t.chu], i != null && k != null && ['Khách tới ' + B[k].ten, 'còn ' + (k - H.ng[i].o + 40) % 40 + ' bước']].filter(Boolean); g.hidden = !ds.length && !tin.length; g.innerHTML = tin.map(([a, b]) => `<div class="the tin"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('') + ds.map(({ o, xa }) => `<div class="the" style="--m:${MAU[H.nha[o].chu]}"><b>Số ${B[o].so}, ${xa} bước</b><span>Thuê ${tr(H.thue(o))}</span></div>`).join(''); datDuoi(); }
  function datDuoi() { const g = $('#gan'), y = $('#ng').getBoundingClientRect().bottom + 6; g.style.top = y + 'px'; $('#bao').style.top = (g.hidden ? y : y + g.offsetHeight + 6) + 'px'; }
  const an = () => { bangGan(null); $('#o').hidden = true; nutPhu(false); doKhung(); };
  function hien(nho, chu, nut, them) { const o = $('#o'); o.hidden = false; o.innerHTML = `<div class="loi">${nho ? '<small>' + esc(nho) + '</small>' : ''}<p>${esc(chu)}</p>${them || ''}</div><div class="nut"></div>`; for (const [t, f, c, tat] of nut) { const b = document.createElement('button'); b.textContent = t; if (c) b.className = 'c'; b.disabled = !!tat; b.onclick = f; o.lastChild.append(b); } doKhung(); }
  function nutPhu(b) { for (const k of ['nha', 'ngo']) $(`[data-l=${k}]`).disabled = !b; }
  const so = (a, lop = '') => `<dl class="${lop}">` + a.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('') + '</dl>';
  const VUNG = ['mt', 'sg', 'tr', 'hn'], vungO = o => VUNG[L.KHU[B[o].khu].vung], khoaMoi = (i, o) => B[o].khu === 7 ? 'tr_cup' : vungO(o) + '_' + H.bac(i);
  let daNoi = '';
  function khung(i) {
    const p = H.ng[i], g = m => () => gui(i, m), t = ten(i); nutPhu(['tung', 'cuoi', 'no'].includes(H.pha));
    if (H.pha === 'tung') return hien('Lượt của ' + t, p.tu ? 'Đang kẹt xe. Tung ra đôi hoặc nộp phạt để đi tiếp.' : 'Tung xúc xắc để đi tiếp.', [...(p.tu ? [['Nộp phạt 50 tr', g({ t: 'nopphat' }), 0, p.tien < 50]] : []), ['Tung xúc xắc', g({ t: 'tung' }), 1]]);
    if (H.pha === 'mua') { const o = p.o, b = B[o], kh = khoaMoi(i, o), lan = ma + '_' + H.nLuot + '_' + o; if (daNoi !== lan) { daNoi = lan; AM.noi(kh); } return hien('Môi giới ' + nhaTen(o) + ', ' + L.KHU[b.khu].ten, LOI[kh], [['Mua ' + tr(b.gia), g({ t: 'mua' }), 1, p.tien < b.gia], ['Để đấu giá', g({ t: 'khong' })]], so([['Tiền thuê', tr(Math.round(b.gia * L.CH.thue))], ['Lên một tầng', tr(H.giaXay(o))], ['Khu này', H.cua(i).filter(q => B[q].khu === b.khu).length + '/' + L.KHU[b.khu].so + ' căn'], ['Còn lại', p.tien < b.gia ? 'Thiếu ' + tr(b.gia - p.tien) : tr(p.tien - b.gia)]])); }
    if (H.pha === 'dau') { const d = H.dau; return hien('Đấu giá ' + nhaTen(d.o) + ', giá gốc ' + tr(B[d.o].gia), t + ': ' + (d.dan < 0 ? 'chưa ai trả giá' : ten(d.dan) + ' đang trả ' + tr(d.gia)), [10, 50, 100].map(x => ['Trả ' + tr(d.gia + x), g({ t: 'gia', gia: d.gia + x }), x === 10, p.tien < d.gia + x]).concat([['Bỏ', g({ t: 'bo' })]])); }
    if (H.pha === 'ngo') { const n = H.ngo; return hien('Gửi ' + t, ten(n.tu) + ' muốn lấy ' + nhaTen(n.lay) + (n.dua != null ? ', đổi bằng ' + nhaTen(n.dua) : '') + (n.tien > 0 ? (n.dua != null ? ', trả thêm ' : ', trả ') + tr(n.tien) : n.tien < 0 ? ', xin thêm ' + tr(-n.tien) : ''), [['Đồng ý', g({ t: 'dongy' }), 1], ['Từ chối', g({ t: 'tuchoi' })]]); }
    if (H.pha === 'xeom') { hien('Bến xe ôm', 'Trả 50 tr để tới chỗ bất kỳ.', [['Đi', () => gui(i, { t: 'den', o: +$('#den').value }), 1], ['Ở lại', g({ t: 'o' })]], '<select id="den" aria-label="Chỗ muốn tới" style="margin-top:8px;max-width:100%">' + B.map((b, o) => o === p.o ? '' : `<option value="${o}">${esc(b.ten)}${b.gia ? ', ' + (H.nha[o].chu < 0 ? 'còn bán ' + tr(b.gia) : 'của ' + esc(ten(H.nha[o].chu))) : ''}</option>`).join('') + '</select>'); return; }
    if (H.pha === 'giua') { const q = H.giua, toi_ = b => B[(p.o + b) % 40].ten;
      if (q.loai === 'dendo') return hien('Đèn đỏ', 'Chờ đèn xanh, hoặc vượt để đi thêm 2 bước. Vượt thì một nửa số lần bị phạt ' + tr(L.GAP.congan.tien[H.bac(i)]) + '.', [['Chờ đèn', g({ t: 'cho' }), 1], ['Vượt đèn', g({ t: 'vuot' })]], so([['Chờ thì tới', esc(toi_(q.buoc))], ['Vượt thì tới', esc(toi_(q.buoc + 2))]], 'toi'));
      if (q.loai === 'cuop') return hien('Bị giật tiền', t + ' mất ' + tr(q.tien) + '. Tung ra đôi thì đuổi kịp và lấy lại.', [['Đuổi theo', g({ t: 'duoi' }), 1]]);
      return hien('Khách vẫy xe', 'Khách muốn tới ' + B[q.den].ten + '. Dừng đúng ô đó được ' + tr(L.KHACH.dung) + ', đi ngang qua được ' + tr(L.KHACH.qua) + '.', [['Chở khách', g({ t: 'cho' }), 1], ['Bỏ qua', g({ t: 'thoi' })]], so([['Sau lần đi này còn', (q.den - p.o - q.buoc + 80) % 40 + ' bước']])); }
    if (H.pha === 'no') return hien(t + ' đang thiếu tiền', 'Cần ' + tr(H.no.tien) + ', đang có ' + tr(p.tien) + '. Bán tầng hoặc cầm nhà để trả.', [['Mở nhà của tôi', moNha, 1], ['Phá sản', g({ t: 'phasan' })]]);
    const xay = H.cua(i).some(o => H.duocXay(i, o)); hien('Lượt của ' + t, xay ? 'Bạn xây thêm tầng được. Xong thì hết lượt.' : 'Xong việc thì hết lượt.', [...(xay ? [['Xây tầng', moNha]] : []), [p.doi ? 'Đi thêm lượt' : 'Hết lượt', g({ t: 'het' }), 1]]);
  }
  // ---------- hộp thoại
  const hop = $('#hop'); function mo(h) { hop.innerHTML = h; hop.open || hop.showModal(); hop.querySelectorAll('[data-dong]').forEach(b => b.onclick = () => hop.close()); }
  function moNha() {
    const i = H.cho, c = H.cua(i), k = [...new Set(c.map(o => B[o].khu))]; mo(`<h2>Nhà của ${esc(ten(i))}</h2>` + (k.length ? k.map(q => `<div class="khu"><h3>${esc(L.KHU[q].ten)}, ${c.filter(o => B[o].khu === q).length}/${L.KHU[q].so} căn</h3>` + c.filter(o => B[o].khu === q).map(o => { const n = H.nha[o], N = (l, t, d) => `<button data-t="${l}" data-o="${o}"${d ? '' : ' disabled'}>${t}</button>`; return `<div class="can"><span>Số ${B[o].so}, ${n.cam ? 'đang cầm' : (n.tang + 1) + ' tầng, thuê ' + tr(H.thue(o))}</span>${n.cam ? N('chuoc', 'Chuộc ' + tr(H.tienChuoc(o)), H.pha !== 'no' && H.ng[i].tien >= H.tienChuoc(o)) : N('xay', 'Xây ' + tr(H.giaXay(o)), H.pha !== 'no' && H.duocXay(i, o)) + (n.tang ? N('banTang', 'Bán tầng ' + tr(Math.round(H.giaXay(o) * L.CH.banLai)), H.duocBanTang(i, o)) : N('cam', 'Cầm ' + tr(H.tienCam(o)), H.duocCam(i, o)))}</div>`; }).join('') + '</div>').join('') : '<p>Chưa có căn nào.</p>') + '<p style="margin-top:12px">Có đủ mọi căn trong khu mới xây được tầng.</p><div class="cuoi"><button data-dong>Đóng</button></div>');
    hop.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { hop.close(); gui(i, { t: b.dataset.t, o: +b.dataset.o }); });
  }
  function moNgo() {
    const i = H.cho, trong = o => L.KHU[B[o].khu].o.every(q => !H.nha[q].tang), la = L.NHA.filter(o => H.nha[o].chu >= 0 && H.nha[o].chu !== i && trong(o)), cua = H.cua(i).filter(trong), lc = (o, c) => `<option value="${o}">${esc(B[o].ten)}${c ? ', của ' + esc(ten(H.nha[o].chu)) : ''}, ${tr(B[o].gia)}</option>`;
    if (!la.length || H.pha === 'no' || H.daNgo > 1) return mo('<h2>Ngỏ mua</h2><p>' + (H.daNgo > 1 ? 'Mỗi lượt ngỏ mua tối đa 2 lần.' : 'Chưa có căn nào của người khác để ngỏ mua.') + '</p><div class="cuoi"><button data-dong>Đóng</button></div>');
    mo(`<h2>Ngỏ mua nhà của người khác</h2><div class="doc"><label>Căn muốn lấy<select id="lay">${la.map(o => lc(o, 1)).join('')}</select></label><label>Đổi bằng căn của mình<select id="dua"><option value="">Không đổi, chỉ trả tiền</option>${cua.map(o => lc(o)).join('')}</select></label><label>Trả thêm (tr)<input id="tien" type="number" step="10" value="${B[la[0]].gia}"></label></div><p id="loi" role="alert" style="color:#a01c14"></p><div class="cuoi"><button data-dong>Đóng</button><button class="c" id="guingo">Gửi lời ngỏ</button></div>`);
    $('#lay').onchange = () => $('#hop #tien').value = B[+$('#lay').value].gia; $('#guingo').onclick = () => { const m = { t: 'ngo', lay: +$('#lay').value, dua: $('#dua').value === '' ? null : +$('#dua').value, tien: Math.round(+$('#hop #tien').value) }; if (!H.duocNgo(i, m)) { $('#loi').textContent = 'Một trong hai bên không đủ tiền.'; return; } hop.close(); gui(i, m); };
  }
  function ketThuc() { AM.keu('thang', .7); if (!mang) localStorage.removeItem('ctp-van'); an(); const m = ma, w = H.thang, nh = H.cua(w).sort((a, b) => H.thue(b) - H.thue(a)).slice(0, 2).map(o => ({ l: CANH.lo[o], H: caoNha(o), chu: 'Nhà số ' + B[o].so })); toan = false; canhMua = null; const goc = !PHIM.tat && ng[w].b > 0 ? gocKhoe(ng[w]) : null; if (goc) { PHO.an(ng[w].g.position, 9); CANH.R3.shadowMap.needsUpdate = true; } PHIM.quay(PHIM.canh.thang(ng[w], ten(w), nh, goc), { giu: true }).then(() => { if (m === ma) bangKet(); }); }
  function bangKet() { const x = H.ng.map(p => p.i).sort((a, b) => (b === H.thang) - (a === H.thang) || H.taiSan(b) - H.taiSan(a)); mo(`<h2>${esc(ten(H.thang))} thắng, làm chủ cả phố!</h2>${x.map((i, j) => `<p>${j + 1}. ${esc(ten(i))}: ${H.ng[i].thua ? 'phá sản' : tr(H.taiSan(i))}</p>`).join('')}<div class="cuoi">${mang && mang.toi === 0 ? '<button id="lai">Chơi ván mới</button>' : ''}<button class="c" id="ve">Về menu</button></div>`); $('#ve').onclick = () => { hop.close(); menu(); }; if ($('#lai')) $('#lai').onclick = () => mang.batdau(0); }
  $('#nutphu').onclick = e => { const nut = e.target.closest('[data-l]'), l = nut && nut.dataset.l; if (l === 'nha') moNha(); else if (l === 'ngo') moNgo(); else if (l === 'toan') { toan = !toan; } else if (l === 'tieng') { nut.textContent = AM.doi() ? 'Bật tiếng' : 'Tắt tiếng'; } else if (l === 'thoat') { mo('<h2>Về menu?</h2><p>' + (mang ? 'Máy sẽ đi hộ bạn. Mở lại link phòng để vào tiếp.' : 'Ván này được lưu lại, bấm Chơi tiếp để quay lại.') + '</p><div class="cuoi"><button id="tatphim">' + chuPhim() + '</button><button data-dong>Ở lại</button><button class="c" id="ve">Về menu</button></div>'); $('#tatphim').onclick = e => { PHIM.doi(); e.target.textContent = chuPhim(); }; $('#ve').onclick = () => { hop.close(); menu(); }; } };
  addEventListener('keydown', e => { if (hop.open || !$('#menu').hidden || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.code === 'Space') { e.preventDefault(); if (toan) { toan = false; return; } const b = $('#o:not([hidden]) button.c:not(:disabled)'); b && !e.repeat && b.click(); } else if (e.code === 'KeyM') toan = !toan; });
  let ngon = 0; $('#c').onpointerdown = e => { if (keo == null) { keo = e.clientX; ngon = e.pointerId; } }; for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerId === ngon) keo = null; }); addEventListener('pointermove', e => { if (keo != null && e.pointerId === ngon) { xoay -= (e.clientX - keo) * .005; keo = e.clientX; } });

  // ---------- ván mới, lưu
  const luu = () => { try { localStorage.setItem('ctp-van', JSON.stringify({ ghe, s: V.xem() })); } catch (e) { } };
  function vao(g, s, mg) {
    AM.im(); AM.xe(1, false); ma++; tw = []; hang = []; dangChay = false; clearTimeout(hen); mang = mg || null; ghe = g; giau = -1; toan = false; canhMua = null; hop.open && hop.close(); $('#bao').textContent = ''; for (const p of ng) CANH.scene.remove(p.g); xx.forEach(o => o.visible = false);
    khoe = null; coGap = false; giuaD = null; chuyen.length = 0; ng = []; donGap(); daKhoe.clear(); choKhoe.length = 0; V = new L.Van(g.map(x => x.ten)); if (s) V.nap(s); H = new L.Van(g.map(x => x.ten)); H.nap(V.xem()); ng = g.map((x, i) => { const p = NGUOI.tao(x.loai, MAU[i]); p.bac(H.ng[i].thua ? -1 : H.bac(i)); const v = new T.Mesh(new T.RingGeometry(.62, .78, 40), new T.MeshBasicMaterial({ color: MAU[i] })); v.rotation.x = -Math.PI / 2; v.position.y = .03; p.g.add(v); p.vien = v; p.vienCu = null; p.vienNghi = 0; if (CANH.dt) { p.g.traverse(o => { o.castShadow = false; }); const b = new T.Mesh(new T.CircleGeometry(.6, 24), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3, depthWrite: false })); b.rotation.x = -Math.PI / 2; b.position.y = .02; p.g.add(b); } CANH.scene.add(p.g); return p; }); CANH.tuongNhom.clear(); oDung = []; toiLuc = []; H.ng.forEach((p, i) => datNg(i, p.o)); datNg(H.luot, H.ng[H.luot].o); dongBo(); $('#menu').hidden = true; $('#hud').hidden = false; camera(1, true);
    PHIM.xoa(); PHIM.lan.clear(); PHO.an(); if (H.nLuot) PHIM.lan.add('tung'); if (L.NHA.some(o => H.nha[o].chu >= 0)) PHIM.lan.add('mua'); if (L.NHA.some(o => H.nha[o].tang > 0)) PHIM.lan.add('xay');
    if (H.nLuot || H.pha !== 'tung' || PHIM.tat) return hoi();
    const m = ma; dangChay = true; an(); PHIM.quay(PHIM.canh.mo(ng, ten, { g: ng[H.luot].g, chu: ten(H.luot) + ' đi trước', dich: (a, b) => sauLung(ng[H.luot], a, b, .1) })).then(() => { if (m !== ma) return; dangChay = false; if (hang.length) chayHang(); else hoi(); });
  }
  const chuPhim = () => 'Cảnh quay: ' + (PHIM.tat ? 'đang tắt' : 'đang bật');
  function menu() {
    PHIM.xoa(); AM.im(); AM.xe(1, false); ma++; tw = []; hang = []; dangChay = false; clearTimeout(hen); const cuMang = mang; mang = null; cuMang && cuMang.dong(); H = null; $('#hud').hidden = true; const m = $('#menu'); m.hidden = false; let cu = null; try { cu = JSON.parse(localStorage.getItem('ctp-van')); } catch (e) { }
    m.innerHTML = `<h1>Cờ Tỷ Phú Phố Việt</h1><p>Đi dọc con phố từ miền Tây ra Hà Nội, mua nhà, xây tầng. Ai còn lại cuối cùng thì thắng.</p><div class="doc">${cu ? '<button class="c" data-m="tiep">Chơi tiếp ván dở</button>' : ''}<button${cu ? '' : ' class="c"'} data-m="may">Đấu máy</button><button data-m="chung">Chơi chung một máy</button><button data-m="ban">Mời bạn qua link</button><button data-m="phim">${chuPhim()}</button></div><p class="nguon"><a href="nguon.html">Nguồn hình</a></p>`;
    m.onclick = e => { const k = e.target.dataset.m; if (k === 'tiep') vao(cu.ghe, cu.s); else if (k === 'ban') vaoPhong(''); else if (k === 'phim') { PHIM.doi(); e.target.textContent = chuPhim(); } else if (k) chon(k); };
  }
  function chon(k) {
    const m = $('#menu'); let n = k === 'may' ? 3 : 2; const LC = l => NGUOI.LOAI.map((x, i) => `<option value="${i}"${i === l ? ' selected' : ''}>${x.ten}</option>`).join('');
    const ve = () => { m.innerHTML = `<h1>${k === 'may' ? 'Đấu máy' : 'Chơi chung một máy'}</h1><div class="doc"><label>Số người chơi<select id="n">${[2, 3, 4].map(x => `<option${x === n ? ' selected' : ''}>${x}</option>`).join('')}</select></label>${k === 'may' ? '<label>Máy chơi<select id="muc"><option value="0">Dễ</option><option value="1" selected>Vừa</option><option value="2">Khó</option></select></label>' : ''}${Array.from({ length: k === 'may' ? 1 : n }, (_, i) => `<div class="ghe" style="--m:${MAU[i]}"><i></i><input maxlength="14" aria-label="Tên người ${i + 1}" value="Người ${i + 1}"><select aria-label="Nhân vật người ${i + 1}">${LC(i)}</select></div>`).join('')}<div class="hang"><button id="lui">Quay lại</button><button class="c" id="vao">Vào phố</button></div></div>`;
      $('#n').onchange = e => { n = +e.target.value; ve(); }; $('#lui').onclick = menu; $('#vao').onclick = () => { const g = [...m.querySelectorAll('.ghe')].map((d, i) => ({ ten: d.querySelector('input').value.trim() || 'Người ' + (i + 1), loai: +d.querySelector('select').value, may: null })); if (k === 'may') for (let i = 1; i < n; i++) g.push({ ten: 'Máy ' + i, loai: (g[0].loai + i) % 4, may: +$('#muc').value }); vao(g); }; };
    m.onclick = null; ve();
  }
  // ---------- phòng chơi qua link
  const MAYCHU = Q.get('ws') || 'wss://cotyphu-ws.tanninh.id.vn', LOI_PHONG = { day: 'Máy chủ đang kín phòng, thử lại sau ít phút.', khongco: 'Phòng này không còn. Hãy tạo phòng mới.', dangchoi: 'Phòng này đang chơi dở, không vào thêm được.', dunguoi: 'Phòng đã đủ 4 người.', noikhac: 'Bạn đã mở phòng này ở một tab khác.' };
  const kho = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
  function vaoPhong(code, loi) {
    const m = $('#menu'), the = code && kho('ctp-phong-' + code); m.onclick = null; m.innerHTML = `<h1>${code ? 'Vào phòng ' + esc(code) : 'Mời bạn qua link'}</h1><div class="doc"><div class="hang"><input id="tenm" maxlength="14" aria-label="Tên của bạn" placeholder="Tên của bạn" value="${esc(kho('ctp-ten') || '')}"><select id="loaim" aria-label="Nhân vật">${NGUOI.LOAI.map((x, i) => `<option value="${i}">${x.ten}</option>`).join('')}</select></div><p id="loip" role="alert" style="color:#a01c14">${esc(loi || '')}</p><div class="hang"><button id="lui">Quay lại</button><button class="c" id="vaop">${code ? 'Vào phòng' : 'Tạo phòng'}</button></div></div>`;
    $('#lui').onclick = () => { history.replaceState(0, '', location.pathname); menu(); }; const di = () => { const t = $('#tenm').value.trim() || 'Khách'; kho('ctp-ten', t); $('#vaop').disabled = true; $('#loip').textContent = 'Đang nối tới máy chủ'; noi(code, t, +$('#loaim').value); }; $('#vaop').onclick = di; if (the && !loi) di();
  }
  function noi(code, tenm, loaim) {
    let ws, tat = false, moi = true, tre = null, lan = 0, dc = false; const N = { toi: -1, gui: m => { goi({ t: 'lam', m }); return true; }, batdau: may => goi({ t: 'batdau', may }), dong() { tat = true; document.removeEventListener('visibilitychange', hien2); if (!dc) goi({ t: 'roi' }); ws.close(); history.replaceState(0, '', location.pathname); } };
    const goi = o => ws && ws.readyState === 1 && ws.send(JSON.stringify(o)), choi = s => { moi = false; tre = null; vao(N.ghe, s, N); }, hien2 = () => { if (!document.hidden && tre) choi(tre); }; document.addEventListener('visibilitychange', hien2);
    function mo() {
      ws = new WebSocket(MAYCHU); ws.onopen = () => { const k = code && kho('ctp-phong-' + code); goi(code ? { t: 'vao', code, token: k || undefined, ten: tenm, loai: loaim } : { t: 'tao', ten: tenm, loai: loaim }); };
      ws.onclose = () => { if (tat) return; if (!code || ++lan > 12) { tat = true; mang = null; $('#hud').hidden = true; $('#menu').hidden = false; H = null; ma++; return vaoPhong(code || '', 'Không nối được máy chủ. Kiểm tra mạng rồi thử lại.'); } if (H) bao('Mất kết nối, đang nối lại'); setTimeout(() => tat || mo(), Math.min(8000, 700 * lan)); };
      ws.onmessage = e => {
        const m = JSON.parse(e.data); if (m.toi != null) N.toi = m.toi;
        if (m.t === 'ghe') { code = m.code; lan = 0; moi = true; kho('ctp-phong-' + code, m.token); history.replaceState(0, '', '?phong=' + code + (Q.get('ws') ? '&ws=' + encodeURIComponent(MAYCHU) : '')); }
        else if (m.t === 'loi') { tat = true; ws.close(); if (H) { mang = null; menu(); } if (m.vi === 'khongco') { try { localStorage.removeItem('ctp-phong-' + code); } catch (e) { } } history.replaceState(0, '', location.pathname); vaoPhong('', LOI_PHONG[m.vi] || 'Không vào được phòng.'); }
        else if (m.t === 'phong') { const cu = N.ghe; N.ghe = m.ghe; dc = m.chay; if (m.chay) { if (!H || H.pha === 'het' || dangHet()) moi = true; if (H && cu) m.ghe.forEach((g, i) => { if (cu[i] && cu[i].on !== g.on) bao(g.ten + (g.on ? ' đã vào lại' : ' rớt mạng, máy đi hộ')); }); } else sanh(m); }
        else if (m.t === 'van') { if (document.hidden) { tre = m.s; return; } if (moi || hang.length > 4) return choi(m.s); hang.push({ sk: m.sk, s: m.s }); chayHang(); }
      };
    }
    const dangHet = () => hang.some(h => h.s.pha === 'het');
    function sanh(p) { // phòng chờ
      const m = $('#menu'), chu = N.toi === 0, link = location.origin + location.pathname + location.search; m.onclick = null; m.innerHTML = `<h1>Phòng ${esc(p.code)}</h1><p>Gửi link này cho bạn bè. Phòng tối đa 4 người.</p><div class="doc"><div class="hang"><input readonly aria-label="Link phòng" value="${esc(link)}"><button id="chep" style="flex:none">Chép link</button></div>${p.ghe.map((g, i) => `<div class="hang ghep" style="--m:${MAU[i]}"><i></i><span>${esc(g.ten)}${i === N.toi ? ' (bạn)' : ''}${g.on ? '' : ', mất kết nối'}</span></div>`).join('')}${chu ? `<label>Thêm máy<select id="them">${Array.from({ length: 5 - p.ghe.length }, (_, i) => `<option${i === (p.ghe.length < 2 ? 1 : 0) ? ' selected' : ''}>${i}</option>`).join('')}</select></label>` : '<p>Chờ chủ phòng bắt đầu.</p>'}<p id="loip" role="alert" style="color:#a01c14"></p><div class="hang"><button id="lui">Rời phòng</button>${chu ? '<button class="c" id="bd">Bắt đầu</button>' : ''}</div></div>`;
      $('#chep').onclick = async () => { try { await navigator.clipboard.writeText(link); $('#chep').textContent = 'Đã chép'; } catch (e) { m.querySelector('input').select(); } }; $('#lui').onclick = () => { N.dong(); menu(); }; if (chu) $('#bd').onclick = () => { const n = +$('#them').value; if (p.ghe.length + n < 2) $('#loip').textContent = 'Cần ít nhất 2 người, hãy thêm máy hoặc chờ bạn vào.'; else N.batdau(n); };
    }
    mo();
  }
  // ---------- camera sau lưng người đang đi
  const cA = new T.Vector3(), cB = new T.Vector3(); let camSan = false, fov = 50, bay = null; const bA = new T.Vector3(), bB = new T.Vector3();
  // điện thoại: canh nhân vật vào giữa phần màn hình không bị bảng che
  const NHO = matchMedia('(max-width:900px),(max-height:500px)'); let lechToi = 0, lech = 0;
  function doKhung() { if (!NHO.matches || !H) { lechToi = 0; return; } const h = innerHeight, o = $('#o'), n = $('#nutphu').getBoundingClientRect(), tren = Math.max($('#ng').getBoundingClientRect().bottom, $('#gan').getBoundingClientRect().bottom), duoi = !o.hidden ? o.getBoundingClientRect().top : n.top > h / 2 ? n.top : h; lechToi = duoi > tren ? h / 2 - (tren + duoi) / 2 : 0; }
  addEventListener('resize', () => { if (H) datDuoi(); doKhung(); });
  const gocDoc = (f, ngang) => Math.max(f, Math.min(78, 2 * Math.atan(Math.tan(ngang * R / 2) / CANH.cam.aspect) / R)); // màn hẹp thì mở góc để vẫn thấy đủ bề ngang
  function vienMau(dt) { // vòng màu dưới chân: ẩn khi đang chạy, đứng yên một nhịp thì hiện lại
    for (const p of ng) { const q = p.g.position; if (!p.vienCu) { p.vienCu = q.clone(); p.vienNghi = 1; } const di_ = Math.hypot(q.x - p.vienCu.x, q.z - p.vienCu.z) > 1e-4; p.vienCu.copy(q); p.vienNghi = di_ ? 0 : p.vienNghi + dt * NHANH; p.vien.visible = p.vienNghi > .35; }
  }
  function sauLung(p, A, B_, y) { const r = p.g.rotation.y + xoay; B_.set(Math.sin(r), 0, Math.cos(r)); A.copy(p.g.position).addScaledVector(B_, -[4.6, 4.9, 7.6, 8.4][Math.max(0, p.b)]); A.y = p.b > 1 ? 3.3 : 2.75; B_.multiplyScalar(4.5).add(p.g.position); B_.y = y; }
  let dangPhim = false;
  function camera(dt, ngay) {
    const c = CANH.cam; let f = 52; const o = H && PHIM.ve(dt * NHANH);
    if (o) { dangPhim = true; bay = null; vtCam.copy(o.a); nhinCam.copy(o.b); fov = NHO.matches ? gocDoc(o.f, 40) : o.f; lech = 0; if (c.view && c.view.enabled) c.clearViewOffset(); c.position.copy(vtCam); c.lookAt(nhinCam); c.fov = fov; c.updateProjectionMatrix(); return; }
    if (dangPhim) { dangPhim = false; ngay = true; } // hết cảnh thì cắt thẳng về góc chơi
    if (!H) { const a = performance.now() * .00004 + .6; cA.set(Math.sin(a) * 34, 21, Math.cos(a) * 34); cB.set(0, 1, 0); f = 48; }
    else if (toan) { const x = Math.max(1, 1.02 / c.aspect * .72); cA.copy(CANH.V(0, -50, 54)).multiplyScalar(x); cB.copy(CANH.V(0, 1.5, 0)); f = 50; }
    else if (khoe) { cA.copy(khoe.a); cB.copy(khoe.b); }
    else if (canhGap) { cA.copy(canhGap.a); cB.copy(canhGap.b); }
    else { const p = ng[H.luot]; if (canhMua && canhMua.i === H.luot && !dangChay) { const l = CANH.lo[canhMua.o], xe = p.b > 1; cA.copy(CANH.V(...CANH.vt(l.k, l.s - (xe ? 6.6 : 4.6), -1.6), xe ? 3.1 : 2.5)); cB.copy(CANH.V(...CANH.vt(l.k, l.s + .6, 2.6), .55)); }
      else { sauLung(p, cA, cB, dangChay ? .9 : .1); if (dangChay) xoay *= Math.exp(-dt * 2); } }
    // đổi sang người ở xa: bay vòng lên trên mái rồi hạ xuống, không xuyên qua nhà
    const xaCam = Math.hypot(vtCam.x - cA.x, vtCam.z - cA.z); if (ngay || !camSan || !H || toan) bay = null; else if (!bay && xaCam > 9 && !coGap) { bay = { t: 0, d: Math.min(2.2, 1.2 + xaCam * .025), h: Math.min(17, 11 + xaCam * .15) }; bA.copy(vtCam); bB.copy(nhinCam); }
    if (bay) { bay.t = Math.min(1, bay.t + dt * NHANH / bay.d); const x = bay.t, e = Math.max(0, Math.min(1, (x - .22) / .56)), q = e * e * (3 - 2 * e), n = Math.min(1, x / .3, (1 - x) / .3), cao = n * n * (3 - 2 * n); vtCam.lerpVectors(bA, cA, q); vtCam.y += Math.max(0, bay.h - vtCam.y) * cao; nhinCam.lerpVectors(bB, cB, q); if (x === 1) bay = null; }
    const k = ngay || !camSan ? 1 : 1 - Math.exp(-dt * (toan ? 3 : 4.2)); camSan = true; if (!bay) { vtCam.lerp(cA, k); nhinCam.lerp(cB, k); } if (NHO.matches && !toan) f = gocDoc(f, 42); fov += (f - fov) * k; const L_ = toan || !H ? 0 : lechToi; lech += (L_ - lech) * k; if (Math.abs(lech) > .5) c.setViewOffset(innerWidth, innerHeight, 0, lech, innerWidth, innerHeight); else if (c.view && c.view.enabled) c.clearViewOffset(); c.position.copy(vtCam); c.lookAt(nhinCam); if (Math.abs(c.fov - fov) > .01) { c.fov = fov; c.updateProjectionMatrix(); }
  }
  function nhan() { const n = $('#nhan'), hienn = !!H && toan; n.hidden = !hienn; if (!hienn) return; if (!n.children.length) n.innerHTML = L.KHU.map((k, i) => `<div style="--m:${CANH.MAU_KHU[i]}"><b>${esc(k.ten)}</b>${tr(k.gia)}/căn</div>`).join(''); L.KHU.forEach((k, i) => { const c = CANH.cho(k.o[0]), d = CANH.cho(k.o[k.so - 1]), p = CANH.V(...CANH.vt(c.k, (c.s + d.s) / 2, c.k % 2 ? 11 : c.k ? 6 + (i % 2) * 2.5 : 5 + (i % 2) * 7), 4).project(CANH.cam); const nua = NHO.matches ? n.children[i].offsetWidth / 2 + 4 : 0; n.children[i].style.left = Math.max(nua, Math.min(innerWidth - nua, (p.x + 1) / 2 * innerWidth)) + 'px'; n.children[i].style.top = (1 - p.y) / 2 * innerHeight + 'px'; }); if (NHO.matches) tachNhan([...n.children]); }
  function tachNhan(ds) { // màn nhỏ: đẩy các nhãn đè nhau ra theo chiều dọc
    const o = ds.map(e => ({ e, x: parseFloat(e.style.left), y: parseFloat(e.style.top), w: e.offsetWidth + 3, h: e.offsetHeight + 3 }));
    const h = innerHeight, r0 = ds[0].getBoundingClientRect(), le = r0.top - o[0].y, n = $('#nutphu').getBoundingClientRect(), tren = Math.max($('#ng').getBoundingClientRect().bottom, n.top < h / 2 ? n.bottom : 0) + 4 - le, duoi = (n.top > h / 2 ? n.top : h) - 4 - le;
    for (let l = 0; l < 30; l++) { let dung = true; for (const a of o) a.y = Math.max(tren, Math.min(duoi - a.h, a.y)); for (let i = 0; i < o.length; i++) for (let j = 0; j < i; j++) { const a = o[i], b = o[j], q = (a.h + b.h) / 2 - Math.abs(a.y - b.y); if (q > .5 && Math.abs(a.x - b.x) < (a.w + b.w) / 2) { const s = a.y >= b.y ? 1 : -1; a.y += s * q / 2; b.y -= s * q / 2; dung = false; } } if (dung) break; }
    for (const a of o) a.e.style.top = a.y + 'px';
  }

  function khoeThu(i, b) { ng[i].bac(b); choKhoe.push(i); return khoeDo(); }
  const GIUA = { den: 'dendo', cuop: 'cuop', khach: 'khach' };
  function manThu(k) { // mở thẳng một màn hình để soi giao diện: ?man=chon|phong|mua|nha|ngo|toan|het
    if (k === 'chon') return chon('may'); if (k === 'phong') return vaoPhong(''); const g = [0, 1, 2, 3].slice(0, +Q.get('so') || 3).map(i => ({ ten: i ? 'Máy ' + i : 'Hoon', loai: i, may: null })); let v = new L.Van(g.map(x => x.ten)), n = 0;
    const dung = () => GIUA[k] ? v.pha === 'giua' && v.giua.loai === GIUA[k] && (k !== 'den' || v.troi && v.ng[v.luot].khach != null) : k === 'mua' ? v.pha === 'mua' : k === 'het' ? v.pha === 'het' : v.pha === 'cuoi' && v.vong > 8 && v.cua(v.cho).length > 3; while (!dung() && n++ < (GIUA[k] ? 4e5 : 9000)) if (v.pha === 'het') { if (!GIUA[k]) break; v = new L.Van(g.map(x => x.ten)); } else v.lam(v.cho, MAY.chon(v, 1)); v.suKien.length = 0; vao(g, v.xem()); if (k === 'nha') moNha(); if (k === 'ngo') moNgo(); if (k === 'toan') toan = true;
  }
  const EPTROI = Q.get('troi'); // ?troi=mua|bao|tac...: ép đợt trời để đo độ mượt
  let truoc = 0, cuToan = false; function khungHinh(t) {
    requestAnimationFrame(khungHinh); if (CANH.dt && t - truoc < 13) return; const that = (t - truoc) / 1000, dt = Math.min(.1, (t - truoc) / 1000 || 0); truoc = t; const d = dt * NHANH;
    for (const w of tw.slice()) { w.t += d; const x = Math.min(1, w.t / w.d); if (w.ma === ma) w.f(x, d); if (x === 1 || w.ma !== ma) { tw.splice(tw.indexOf(w), 1); w.ma === ma && w.ok(); } }
    if (document.body.classList.toggle('toan', !!H && toan) !== cuToan) { cuToan = !cuToan; $('[data-l=toan]').textContent = cuToan ? 'Về ván' : 'Toàn phố'; } { const k = H ? CANH.cho(H.ng[H.luot].o).k : 3; if (k !== AM.k) AM.vung(k); } camera(dt); vienMau(dt); CANH.cam.updateMatrixWorld(); nhan(); PHO.di(dt); NGUOI.di([...ng, ...chuyen, DUONG.csgt, DUONG.bo, DUONG.khach, DUONG.cuop], dt * NHANH, CANH.dt ? 2 : 1); if (EPTROI) TROI.dat(EPTROI); TROI.di(dt, ng); if (!GAME.nghiVe) CANH.ve(dt, that);
  }
  const GAME = self.game = { tuChoi: false, nghiVe: Q.has('nghive'), vao, menu, gui, khoeThu, gocKhoe, gapThu: (i, o, buoc, gap) => { H.luot = i; dangChay = true; canhMua = null; an(); datNg(i, o); return di(i, o, buoc, gap).then(() => { dangChay = false; }); }, dungThu: e => { H.luot = e.i; dangChay = true; canhMua = null; an(); donGap(); coGap = false; datNg(e.i, e.tu); return dungGiua(e).then(() => { H.pha = 'giua'; H.giua = e; dangChay = false; khung(e.i); }); }, dienThu: e => dien(e), khachSync: () => khachSync(), xongThu: () => { donGap(); coGap = false; giuaD = null; an(); }, get canhGap() { return canhGap; }, camera, datNg, get V() { return V; }, get H() { return H; }, get ng() { return ng; }, get ranh() { return !dangChay && !hang.length; }, set toan(b) { toan = b; } };
  // máy cảm ứng tự dùng bản nhẹ; ?dep ép bản đầy đủ
  const DT = !Q.has('dep') && matchMedia('(hover:none) and (pointer:coarse)').matches; let roi = false;
  addEventListener('pagehide', () => { roi = true; CANH.R3 && CANH.R3.forceContextLoss(); }); addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  $('#c').addEventListener('webglcontextlost', () => { if (roi) return; $('#tai').hidden = false; $('#tien').hidden = true; $('#taichu').innerHTML = 'Máy hết bộ nhớ hình. Đóng bớt ứng dụng khác rồi tải lại, ván của bạn vẫn còn.<br><button class="c" style="margin-top:14px" onclick="location.reload()">Tải lại</button>'; $('#hud').hidden = true; $('#menu').hidden = true; });
  CANH.nap($('#c'), { nhe: Q.has('nhe') || DT, dt: DT, tien: x => { $('#tien').value = x; } }).then(() => { PHO.dung(); DUONG.dung(); TROI.dung(); moigioi = CANH.ban('moigioi'); moigioi.visible = false; CANH.scene.add(moigioi); taoXx(); $('#tai').hidden = true; $('[data-l=tieng]').textContent = AM.tat ? 'Bật tiếng' : 'Tắt tiếng'; menu(); if (Q.get('phong')) vaoPhong(Q.get('phong').toUpperCase().slice(0, 6)); if (Q.get('man')) manThu(Q.get('man')); requestAnimationFrame(khungHinh); self.XONG = 1; }).catch(e => { console.error(e); $('#taichu').textContent = 'Không dựng được phố. Hãy tải lại trang.'; self.HONG = String(e && e.stack || e); });
})();
