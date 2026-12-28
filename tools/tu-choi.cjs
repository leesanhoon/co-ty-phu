// Máy tự chơi để kiểm luật và cân bằng: node tools/tu-choi.cjs [số ván mỗi cỡ] [json chỉnh số]
'use strict';
const L = require('../game/luat.js'), M = require('../game/may.js'), assert = require('assert');
const N = +process.argv[2] || 1000, c = JSON.parse(process.argv[3] || '{}');
const hat = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
assert.equal(L.BAN.length, 40); assert.equal(L.NHA.length, 28);
const RAC = [null, {}, { t: 'mua', o: 99 }, { t: 'gia', gia: 1.5 }, { t: 'gia', gia: -5 }, { t: 'xay', o: 0 }, { t: 'xay', o: '__proto__' }, { t: 'cam', o: 3 }, { t: 'ngo', lay: 1, tien: 1e9 }, { t: 'ngo', lay: 1, tien: -1e9 }, { t: 'den', o: -1 }, { t: 'phasan' }];
function kiem(v) {
  for (const p of v.ng) assert(Number.isInteger(p.tien) && p.tien >= 0, 'tiền sai ' + p.tien);
  for (const o of L.NHA) { const n = v.nha[o]; assert(n.tang >= 0 && n.tang <= 4); if (n.chu >= 0) assert(!v.ng[n.chu].thua, 'người thua còn nhà'); else assert(!n.tang && !n.cam); if (n.tang) assert(v.tron(L.BAN[o].khu, n.chu), 'có tầng mà không tròn khu'); }
  for (const k of L.KHU) { const t = k.o.map(o => v.nha[o].tang); assert(Math.max(...t) - Math.min(...t) <= 1, 'xây lệch'); }
}
const pt = (a, q) => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) * q)];
for (const n of [2, 3, 4]) {
  const vong = [], nuoc = [], thang = Array(n).fill(0), khu = L.KHU.map(() => [0, 0]), dem = {}; let hetgio = 0, tronVan = 0, dan = 0;
  for (let g = 0; g < N; g++) {
    const rng = hat(g * 7919 + n), v = new L.Van(Array.from({ length: n }, (_, i) => 'M' + i), { rng, c }), da = L.KHU.map(() => new Set()); let k = 0, tr = false, dau = -1;
    while (v.pha !== 'het') {
      assert(++k < 60000, 'ván kẹt ở ' + v.pha); const i = v.cho;
      if (k % 37 === 0) { const s = JSON.stringify(v.xem()); assert(!v.lam((i + 1) % n, { t: 'tung' })); for (const m of RAC) if (m === null || m.t !== 'phasan' || v.pha !== 'no') { const w = new L.Van(v.ng.map(p => p.ten), { rng: hat(1), c }).nap(v.xem()); if (w.lam(i, m)) kiem(w); } assert.equal(s, JSON.stringify(v.xem()), 'nước sai làm đổi ván'); }
      const m = M.chon(v, 1); assert(v.lam(i, m), 'máy đi sai ' + v.pha + JSON.stringify(m)); kiem(v);
      for (const e of v.suKien) { dem[e.t] = (dem[e.t] || 0) + 1; for (const q of [e.gap, e.t === 'dung' ? e : null]) if (q) { dem[q.loai] = (dem[q.loai] || 0) + 1; assert(q.sau > 0 && q.sau < e.buoc && Number.isInteger(q.tien) && q.tien >= 0, 'sự kiện đường sai'); assert((q.loai === 'dendo') === ((e.tu + q.sau) % 10 === 0), 'sự kiện sai chỗ ' + JSON.stringify(e)); } if (e.t === 'di') assert(e.bo < Math.max(1, e.buoc), 'bỏ quá đường'); if (e.t === 'troi') dem['troi_' + e.loai] = (dem['troi_' + e.loai] || 0) + 1; if (e.t === 'duoi' && e.kip) dem.kip = (dem.kip || 0) + 1; if (e.t === 'khachxuong' && e.dung) dem.toidung = (dem.toidung || 0) + 1; if (e.t === 'thang' && e.hetgio) hetgio++; if (e.t === 'xay') { tr = true; da[L.BAN[e.o].khu].add(e.i); } } v.suKien.length = 0;
      if (dau < 0 && v.vong >= 15) dau = v.giauNhat();
    }
    vong.push(v.vong); nuoc.push(v.nLuot); thang[v.thang]++; tronVan += tr; if (dau === v.thang) dan++; da.forEach((s, i) => { khu[i][0] += s.size; if (s.has(v.thang)) khu[i][1]++; });
  }
  console.log(`\n== ${n} người, ${N} ván | vòng: giữa ${pt(vong, .5)}, 10% ${pt(vong, .1)}, 90% ${pt(vong, .9)}, dài nhất ${pt(vong, 1)} | lượt giữa ${pt(nuoc, .5)}, 90% ${pt(nuoc, .9)} | hết giờ ${hetgio}`);
  console.log('thắng theo thứ tự đi %:', thang.map(x => (x / N * 100).toFixed(1)).join(' '), '| ván có xây:', (tronVan / N * 100).toFixed(0) + '%', '| dẫn ở vòng 15 rồi thắng:', (dan / N * 100).toFixed(0) + '%');
  console.log('xây ở khu nào thì thắng %:', L.KHU.map((q, i) => `${q.ten} ${khu[i][0] ? Math.round(khu[i][1] / khu[i][0] * 100) : '-'} (${(khu[i][0] / N * 100).toFixed(0)}% ván)`).join('; '));
  console.log('mỗi ván:', ['mua', 'dau', 'trung', 'ngo', 'dongy', 'xay', 'cam', 'ketxe', 'matluot', 'no', 'di', 'congan', 'dendo', 'vuot', 'tainan', 'cuop', 'kip', 'damcuoi', 'lixi', 'khach', 'khachxuong', 'toidung', 'chetmay', 'cham', 'chonoi', 'suamai', 'troi_mua', 'troi_chonoi', 'troi_trieu', 'troi_bao', 'troi_tac'].map(t => t + ' ' + ((dem[t] || 0) / N).toFixed(1)).join(', '));
}
console.log('\nDAT: không ván nào kẹt, tiền không âm, nước sai bị từ chối');
