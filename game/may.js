/* Máy chơi: nhìn ván, trả về một nước hợp lệ. muc 0 dễ, 1 vừa, 2 khó. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./luat.js')); else root.MAY = make(root.LUAT); })(typeof self !== 'undefined' ? self : this, function (L) {
  'use strict';
  const { BAN, KHU } = L;
  const DU = [0, 120, 200]; // tiền giữ lại phòng thân
  const cuaKhu = (v, o, i) => KHU[BAN[o].khu].o.filter(q => q !== o && v.nha[q].chu === i).length;
  // Căn này đáng bao nhiêu với người i
  function dang(v, o, i) {
    const k = KHU[BAN[o].khu], co = cuaKhu(v, o, i), con = v.con.filter(p => p.i !== i); let h = 1 + .25 * co / (k.so - 1);
    if (co === k.so - 1) h = 1.9; else if (con.some(p => cuaKhu(v, o, p.i) === k.so - 1)) h = 1.5;
    return BAN[o].gia * h * (v.nha[o].cam ? .6 : 1);
  }
  function traNo(v, i) {
    const c = v.cua(i), tron = o => v.tron(BAN[o].khu, i) ? 1 : 0;
    const cam = c.filter(o => v.duocCam(i, o)).sort((a, b) => tron(a) - tron(b) || cuaKhu(v, a, i) - cuaKhu(v, b, i) || BAN[a].gia - BAN[b].gia)[0]; if (cam != null && !tron(cam)) return { t: 'cam', o: cam };
    const ban = c.filter(o => v.duocBanTang(i, o)).sort((a, b) => BAN[a].gia - BAN[b].gia)[0]; if (ban != null) return { t: 'banTang', o: ban };
    return cam != null ? { t: 'cam', o: cam } : { t: 'phasan' };
  }
  function deNghi(v, i) {
    const p = v.ng[i]; let hay = null;
    for (const k of KHU) {
      const thieu = k.o.filter(o => v.nha[o].chu !== i); if (thieu.length !== 1 || v.nha[thieu[0]].chu < 0) continue; const lay = thieu[0], voi = v.nha[lay].chu;
      if (k.o.some(o => v.nha[o].tang)) continue; const tran = Math.min(p.tien - 60, Math.round(dang(v, lay, i)));
      // đổi căn giúp bên kia cũng tròn khu, hoặc trả tiền
      for (const dua of v.cua(i)) { if (BAN[dua].khu === k.i || cuaKhu(v, dua, i) || cuaKhu(v, dua, voi) !== KHU[BAN[dua].khu].so - 1) continue; const m = { t: 'ngo', lay, dua, tien: Math.max(0, Math.min(tran, BAN[lay].gia - BAN[dua].gia)) }; if (v.duocNgo(i, m)) return m; }
      const m = { t: 'ngo', lay, tien: Math.round(BAN[lay].gia * (1.35 + v.rng() * .5)) }; if (m.tien <= tran && v.duocNgo(i, m) && !hay) hay = m;
    }
    return hay;
  }
  // Dừng ở ô này lợi hay hại chừng nào, để cân giữa chờ và vượt đèn đỏ
  function dich(v, i, o) { const n = v.nha[o], g = BAN[o], p = v.ng[i]; if (n) return n.chu < 0 ? (p.tien >= g.gia ? dang(v, o, i) * .25 : 0) : n.chu === i ? 0 : -v.thue(o); return { thoicoi: -70, nhau: -60, comtam: -40, net: -60, xien: -20, camdo: 50, xeom: 20 }[g.loai] || 0; }
  function chon(v, muc = 1) {
    const i = v.cho, p = v.ng[i], du = DU[muc];
    if (v.pha === 'no') return traNo(v, i);
    if (v.pha === 'giua') { const g = v.giua; if (g.loai === 'cuop') return { t: 'duoi' }; if (g.loai === 'khach') return { t: 'cho' }; const x = b => dich(v, i, (p.o + b) % 40); return { t: (muc ? x(g.buoc + 2) - x(g.buoc) > L.GAP.congan.tien[v.bac(i)] * .5 : v.rng() < .4) ? 'vuot' : 'cho' }; }
    if (v.pha === 'mua') { const g = BAN[p.o].gia; return p.tien >= g && (muc ? p.tien - g >= (dang(v, p.o, i) > g * 1.4 ? 0 : du / 2) : v.rng() < .7) ? { t: 'mua' } : { t: 'khong' }; }
    if (v.pha === 'dau') { const d = v.dau, tran = Math.min(p.tien - du / 2, dang(v, d.o, i) * (muc ? .95 : .7)), g = Math.max(d.gia + v.c.buoc, d.gia ? 0 : Math.round(BAN[d.o].gia * .04) * 10); return g <= tran ? { t: 'gia', gia: g } : { t: 'bo' }; }
    if (v.pha === 'ngo') { const g = v.ngo; const mat = dang(v, g.lay, i) * (cuaKhu(v, g.lay, g.tu) === KHU[BAN[g.lay].khu].so - 1 ? 1.3 / 1.5 : 1), duoc = g.tien + (g.dua == null ? 0 : dang(v, g.dua, i)); return { t: duoc >= mat * (p.tien < 150 ? .85 : 1) ? 'dongy' : 'tuchoi' }; }
    if (v.pha === 'xeom') { if (muc) { const o = L.NHA.filter(q => v.nha[q].chu < 0 && p.tien - 50 - BAN[q].gia > du && cuaKhu(v, q, i)).sort((a, b) => dang(v, b, i) - dang(v, a, i))[0]; if (o != null) return { t: 'den', o }; } return { t: 'o' }; }
    if (v.pha === 'tung') return p.tu && muc && p.tien > 300 && v.vong < 20 ? { t: 'nopphat' } : { t: 'tung' };
    // cuối lượt: chuộc, xây, ngỏ mua
    const c = v.cua(i), chuoc = c.filter(o => v.nha[o].cam && p.tien - v.tienChuoc(o) > du).sort((a, b) => cuaKhu(v, b, i) - cuaKhu(v, a, i))[0]; if (chuoc != null) return { t: 'chuoc', o: chuoc };
    const xay = c.filter(o => v.duocXay(i, o) && p.tien - v.giaXay(o) >= du).sort((a, b) => (v.thue(b, v.nha[b].tang + 1) - v.thue(b)) / v.giaXay(b) - (v.thue(a, v.nha[a].tang + 1) - v.thue(a)) / v.giaXay(a))[0]; if (xay != null) return { t: 'xay', o: xay };
    if (muc && !v.daNgo) { const m = deNghi(v, i); if (m) return m; }
    return { t: 'het' };
  }
  return { chon };
});
