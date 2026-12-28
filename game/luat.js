/* Luật Cờ Tỷ Phú Việt Nam: không vẽ, không hẹn giờ. Trình duyệt và máy chủ dùng chung.
   Dùng: const v = new Van(['A','B'], {rng}); v.lam(ai, {t:'tung'}) -> true/false; v.suKien = những gì vừa xảy ra. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.LUAT = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CH = { von: 1500, luong: 200, thue: .08, tron: 2, tang: [1, 4, 9, 16, 22], giaXay: .5, cam: .5, laiCam: .1, banLai: .5, gap: .22, buoc: 10, sotTu: 15, sotMoi: 3, sotThem: .25, tranLuot: 400 };
  const VUNG = ['Miền Tây', 'Sài Gòn', 'Miền Trung', 'Hà Nội'];
  const KHU = [['Dãy trọ Thầy Ba Gà', 0, 2, 80], ['Trại Rắn Miệt Vườn', 0, 2, 60], ['Nhà Vườn Bô Lão', 0, 3, 100], ['Hẻm Bánh Mì Píu', 1, 2, 220], ['Phòng Thu Cảm Cúm', 1, 2, 320], ['Biệt Thự Mê Xe', 1, 3, 260],
    ['Đồi Mít Ướt', 2, 3, 160], ['Xóm 10 Cúp', 2, 4, 200], ['Hầm Bom Xịt', 3, 2, 220], ['Xóm Nhím Gáy', 3, 2, 320], ['Khu phố An Liểng', 3, 3, 260]].map(([ten, vung, so, gia], i) => ({ i, ten, vung, so, gia, o: [] }));
  const QUAN = [['veso', 'Đại lý vé số'], ['nhau', 'Quán nhậu'], ['comtam', 'Cơm tấm ba ông chủ'], ['camdo', 'Tiệm cầm đồ'], ['boi', 'Thầy bói'], ['xeom', 'Bến xe ôm'], ['net', 'Net cỏ Thâu Đêm'], ['xien', 'Xiên bẩn cổng trường']];
  const GOC = [['xuatphat', 'Xuất phát'], ['ketxe', 'Kẹt xe'], ['quancoc', 'Quán cóc'], ['thoicoi', 'Thổi còi']];
  // 40 điểm dừng: góc, 2 nhà, quán, 3 nhà, quán, 2 nhà
  const BAN = []; { const nha = []; for (const k of KHU) for (let j = 0; j < k.so; j++) nha.push(k); let h = 0;
    for (let c = 0; c < 4; c++) { BAN.push({ loai: GOC[c][0], ten: GOC[c][1] }); for (let j = 0; j < 9; j++) if (j === 2 || j === 6) { const q = QUAN[c * 2 + (j === 6)]; BAN.push({ loai: q[0], ten: q[1] }); } else { const k = nha[h++]; k.o.push(BAN.length); BAN.push({ loai: 'nha', so: h, khu: k.i, gia: k.gia, ten: 'Số ' + h + ', ' + k.ten }); } } }
  const NHA = BAN.map((o, i) => o.loai === 'nha' ? i : -1).filter(i => i >= 0);
  const LOC = [['Trúng số giải khuyến khích', 50], ['Trúng số giải ba', 100], ['Trúng độc đắc', 200], ['Vé trật, mất tiền vé', -20], ['Bán được chậu mai', 80], ['Khao cả xóm vì trúng số', -60], ['Thưởng Tết', 120], ['Vé số bị ướt', -10]];
  const BOI = [['Quẻ tốt, về xuất phát', 'di', 0], ['Quẻ động, tiến 3 bước', 'buoc', 3], ['Quẻ trễ, lùi 3 bước', 'buoc', -3], ['Hao tài, sửa nhà theo số tầng', 'sua', 25], ['Quý nhân cho tiền', 'tien', 100], ['Mất tiền giải hạn', 'tien', -80], ['Sinh nhật, mỗi người mừng 20', 'moi', 20], ['Đi vào giờ cao điểm, mắc kẹt xe', 'ket', 0]];

  // Sự kiện giữa đường khi tung xúc xắc: tiền theo bậc xe [xe đạp, xe máy, ô tô, xe sang], không bao giờ quá tiền đang có
  const GAP = { congan: { tien: [20, 40, 70, 100], chu: ['đi ngược chiều', 'quên đội mũ bảo hiểm', 'chạy quá tốc độ', 'lấn làn'] }, dendo: { tien: [0, 0, 0, 0] }, tainan: { tien: [30, 50, 80, 120] } };

  class Van {
    constructor(ten, opt = {}) {
      this.c = Object.assign({}, CH, opt.c); this.rng = opt.rng || Math.random;
      this.ng = ten.map((t, i) => ({ i, ten: t, tien: this.c.von, o: 0, mat: 0, tu: 0, doi: 0, thua: false }));
      this.nha = {}; for (const i of NHA) this.nha[i] = { chu: -1, tang: 0, cam: false };
      this.luot = 0; this.vong = 1; this.nLuot = 0; this.pha = 'tung'; this.xx = [0, 0]; this.no = null; this.dau = null; this.ngo = null; this.daNgo = 0; this.thang = -1; this.suKien = [];
    }
    bao(t, d) { this.suKien.push(Object.assign({ t }, d)); }
    xuc() { return 1 + Math.floor(this.rng() * 6); }
    get con() { return this.ng.filter(p => !p.thua); }
    cua(i) { return NHA.filter(o => this.nha[o].chu === i); }
    tron(khu, i) { return KHU[khu].o.every(o => this.nha[o].chu === i); }
    giaXay(o) { return Math.round(BAN[o].gia * this.c.giaXay / 10) * 10; }
    sot() { return 1 + Math.max(0, Math.ceil((this.vong - this.c.sotTu) / this.c.sotMoi)) * this.c.sotThem; }
    thue(o, tang = this.nha[o].tang) { const n = this.nha[o], g = BAN[o].gia * this.c.thue; if (n.cam) return 0; return Math.round(g * (tang ? this.c.tang[tang] : n.chu >= 0 && this.tron(BAN[o].khu, n.chu) ? this.c.tron : 1) * this.sot()); }
    giaTri(o) { const n = this.nha[o], g = BAN[o].gia; return (n.cam ? g - this.tienCam(o) : g) + n.tang * this.giaXay(o); }
    taiSan(i) { return this.ng[i].tien + this.cua(i).reduce((s, o) => s + this.giaTri(o), 0); }
    bac(i) { const t = this.taiSan(i) / this.c.von; return t < 1.15 ? 0 : t < 1.8 ? 1 : t < 3 ? 2 : 3; } // xe đạp, xe máy, ô tô, xe sang
    giauNhat() { return this.con.reduce((a, p) => this.taiSan(p.i) > this.taiSan(a.i) ? p : a).i; }
    tienCam(o) { return Math.round(BAN[o].gia * this.c.cam); }
    tienChuoc(o) { return Math.round(this.tienCam(o) * (1 + this.c.laiCam)); }
    vay(i) { return this.cua(i).reduce((s, o) => s + this.nha[o].tang * Math.round(this.giaXay(o) * this.c.banLai) + (this.nha[o].cam ? 0 : this.tienCam(o)), 0); }
    // Ai được bấm lúc này
    get cho() { return this.pha === 'het' ? -1 : this.pha === 'dau' ? this.dau.ai[this.dau.k] : this.pha === 'ngo' ? this.ngo.voi : this.pha === 'no' ? this.no.ai : this.luot; }
    duocXay(i, o) { const n = this.nha[o]; return !!n && n.chu === i && !n.cam && n.tang < 4 && this.tron(BAN[o].khu, i) && KHU[BAN[o].khu].o.every(q => !this.nha[q].cam && this.nha[q].tang >= n.tang) && this.ng[i].tien >= this.giaXay(o); }
    duocBanTang(i, o) { const n = this.nha[o]; return !!n && n.chu === i && n.tang > 0 && KHU[BAN[o].khu].o.every(q => this.nha[q].tang <= n.tang); }
    duocCam(i, o) { const n = this.nha[o]; return !!n && n.chu === i && !n.cam && KHU[BAN[o].khu].o.every(q => !this.nha[q].tang); }
    duocNgo(i, m) { const a = this.nha[m.lay], v = a && a.chu, trong = o => KHU[BAN[o].khu].o.every(q => !this.nha[q].tang); if (!a || v < 0 || v === i || !trong(m.lay) || !Number.isInteger(m.tien) || m.tien > this.ng[i].tien || -m.tien > this.ng[v].tien) return false; return m.dua == null || !!this.nha[m.dua] && this.nha[m.dua].chu === i && trong(m.dua); }

    lam(i, m) {
      if (!m || i !== this.cho) return false; const p = this.ng[i], o = m.o, n = this.nha[o];
      if (this.pha === 'tung' || this.pha === 'cuoi' || this.pha === 'no') {
        if (m.t === 'banTang' && this.duocBanTang(i, o)) { n.tang--; p.tien += Math.round(this.giaXay(o) * this.c.banLai); this.bao('banTang', { i, o }); return this.xetNo(); }
        if (m.t === 'cam' && this.duocCam(i, o)) { n.cam = true; p.tien += this.tienCam(o); this.bao('cam', { i, o }); return this.xetNo(); }
        if (m.t === 'phasan' && this.pha === 'no') { this.phaSan(i, this.no.cho); return true; }
      }
      if (this.pha === 'tung' || this.pha === 'cuoi') {
        if (m.t === 'xay' && this.duocXay(i, o)) { p.tien -= this.giaXay(o); n.tang++; this.bao('xay', { i, o, tang: n.tang }); return true; }
        if (m.t === 'chuoc' && n && n.chu === i && n.cam && p.tien >= this.tienChuoc(o)) { p.tien -= this.tienChuoc(o); n.cam = false; this.bao('chuoc', { i, o }); return true; }
        if (m.t === 'ngo' && this.daNgo < 2 && this.duocNgo(i, m)) { this.daNgo++; this.ngo = { tu: i, voi: this.nha[m.lay].chu, lay: m.lay, dua: m.dua == null ? null : m.dua, tien: m.tien, ve: this.pha }; this.pha = 'ngo'; this.bao('ngo', this.ngo); return true; }
      }
      if (this.pha === 'tung') { if (m.t === 'nopphat' && p.tu && p.tien >= 50) { p.tien -= 50; p.tu = 0; this.bao('nopphat', { i }); return true; } return m.t === 'tung' ? this.tung(p) : false; }
      if (this.pha === 'mua') {
        if (m.t === 'mua' && p.tien >= BAN[p.o].gia) { p.tien -= BAN[p.o].gia; this.nha[p.o].chu = i; this.bao('mua', { i, o: p.o, gia: BAN[p.o].gia }); this.pha = 'cuoi'; return true; }
        if (m.t === 'khong') { const ai = []; for (let k = 0; k < this.ng.length; k++) { const q = this.ng[(i + 1 + k) % this.ng.length]; if (!q.thua) ai.push(q.i); } this.dau = { o: p.o, gia: 0, dan: -1, ai, k: 0 }; this.pha = 'dau'; this.bao('dau', { o: p.o }); return true; }
        return false;
      }
      if (this.pha === 'dau') {
        const d = this.dau;
        if (m.t === 'gia' && Number.isInteger(m.gia) && m.gia >= d.gia + this.c.buoc && m.gia <= p.tien) { d.gia = m.gia; d.dan = i; d.k = (d.k + 1) % d.ai.length; this.bao('gia', { i, gia: m.gia }); }
        else if (m.t === 'bo') { d.ai.splice(d.k, 1); if (d.ai.length) d.k %= d.ai.length; this.bao('bo', { i }); } else return false;
        if (!d.ai.length || d.ai.length === 1 && d.dan === d.ai[0]) { if (d.dan >= 0) { this.ng[d.dan].tien -= d.gia; this.nha[d.o].chu = d.dan; this.bao('trung', { i: d.dan, o: d.o, gia: d.gia }); } else this.bao('e', { o: d.o }); this.dau = null; this.pha = 'cuoi'; }
        return true;
      }
      if (this.pha === 'ngo') {
        const g = this.ngo; if (m.t !== 'dongy' && m.t !== 'tuchoi') return false;
        if (m.t === 'dongy') { this.ng[g.tu].tien -= g.tien; this.ng[g.voi].tien += g.tien; this.nha[g.lay].chu = g.tu; if (g.dua != null) this.nha[g.dua].chu = g.voi; }
        this.bao(m.t, g); this.pha = g.ve; this.ngo = null; return true;
      }
      if (this.pha === 'xeom') { if (m.t === 'o' || m.t === 'den' && (!BAN[o] || p.tien < 50 || o === p.o)) return m.t === 'o' ? (this.pha = 'cuoi', true) : false; if (m.t !== 'den') return false; p.tien -= 50; this.pha = 'cuoi'; this.toi(p, (o - p.o + 40) % 40, 'xeom'); return true; }
      if (this.pha === 'cuoi' && m.t === 'het') { this.sang(); return true; }
      return false;
    }
    tung(p) {
      const a = this.xuc(), b = this.xuc(); this.xx = [a, b]; this.bao('tung', { i: p.i, a, b }); this.pha = 'cuoi';
      if (p.tu) { if (a === b) { p.tu = 0; this.bao('rakhoi', { i: p.i }); } else if (--p.tu > 0) return true; else { this.bao('rakhoi', { i: p.i }); } p.doi = 0; this.toi(p, a + b, 'di', this.gap(p, a + b)); return true; }
      if (a === b && ++p.doi === 3) { this.ketXe(p); return true; }
      if (a !== b) p.doi = 0; this.toi(p, a + b, 'di', this.gap(p, a + b)); return true;
    }
    gap(p, buoc) { // đèn đỏ chỉ có ở góc phố, hai loại kia ở giữa đoạn đường
      if (buoc < 3 || this.rng() >= this.c.gap) return null; const goc = 10 - p.o % 10, coGoc = goc > 0 && goc < buoc, k = this.rng();
      const loai = coGoc && k < .5 ? 'dendo' : k < .75 ? 'congan' : 'tainan'; let sau = loai === 'dendo' ? goc : 1 + Math.floor(this.rng() * (buoc - 1)); if (loai !== 'dendo' && (p.o + sau) % 10 === 0) sau += sau > 1 ? -1 : 1;
      const b = this.bac(p.i), tien = Math.min(p.tien, GAP[loai].tien[b]); p.tien -= tien; return { loai, sau, tien, chu: loai === 'congan' ? GAP.congan.chu[b] : '' };
    }
    ketXe(p) { p.o = 10; p.tu = 2; p.doi = 0; this.bao('ketxe', { i: p.i }); }
    toi(p, buoc, cach = 'di', gap = null) {
      const tu = p.o; if (buoc > 0 && tu + buoc >= 40) { p.tien += this.c.luong; this.bao('luong', { i: p.i, tien: this.c.luong }); } p.o = (tu + buoc + 40) % 40; this.bao('di', { i: p.i, tu, den: p.o, buoc, cach, gap });
      const o = BAN[p.o], n = this.nha[p.o];
      if (n) { if (n.chu < 0) this.pha = 'mua'; else if (n.chu !== p.i && !n.cam) { const t = this.thue(p.o); this.bao('thue', { i: p.i, chu: n.chu, o: p.o, tien: t }); this.tra(p, t, n.chu); } return; }
      if (o.loai === 'thoicoi') return this.ketXe(p);
      if (o.loai === 'nhau') { p.mat = 1; p.doi = 0; this.bao('matluot', { i: p.i, o: p.o }); }
      else if (o.loai === 'veso') { const [chu, t] = LOC[Math.floor(this.rng() * LOC.length)]; this.bao('the', { i: p.i, chu, tien: t }); this.tra(p, -t, -1); }
      else if (o.loai === 'boi') { const [chu, k, x] = BOI[Math.floor(this.rng() * BOI.length)]; this.bao('the', { i: p.i, chu });
        if (k === 'tien') this.tra(p, -x, -1); else if (k === 'di') this.toi(p, (40 - p.o) % 40, 'the'); else if (k === 'buoc') this.toi(p, x, 'the'); else if (k === 'ket') this.ketXe(p); else if (k === 'sua') this.tra(p, x * this.cua(p.i).reduce((s, q) => s + this.nha[q].tang, 0), -1);
        else for (const q of this.con) if (q !== p) { const t = Math.min(x, q.tien); q.tien -= t; p.tien += t; } }
      else if (o.loai === 'comtam') this.tra(p, 40, -1); else if (o.loai === 'net') this.tra(p, 60, -1);
      else if (o.loai === 'camdo') { p.tien += 50; this.bao('the', { i: p.i, chu: 'Cầm chiếc đồng hồ', tien: 50 }); }
      else if (o.loai === 'xeom') { if (p.tien >= 50) this.pha = 'xeom'; }
      else if (o.loai === 'xien') { this.bao('the', { i: p.i, chu: 'Đau bụng, lùi 2 bước' }); this.toi(p, -2, 'the'); }
    }
    tra(p, t, cho) { if (t <= 0) { p.tien -= t; return; } if (p.tien >= t) { p.tien -= t; if (cho >= 0) this.ng[cho].tien += t; return; } if (p.tien + this.vay(p.i) < t) return this.phaSan(p.i, cho); this.no = { ai: p.i, tien: t, cho }; this.pha = 'no'; this.bao('no', this.no); }
    xetNo() { if (this.pha === 'no') { const { ai, tien, cho } = this.no, p = this.ng[ai]; if (p.tien >= tien) { p.tien -= tien; if (cho >= 0) this.ng[cho].tien += tien; this.no = null; this.pha = 'cuoi'; this.bao('traxong', { i: ai, tien }); } } return true; }
    phaSan(i, cho) {
      const p = this.ng[i]; let t = p.tien;
      for (const o of this.cua(i)) { const n = this.nha[o]; t += n.tang * Math.round(this.giaXay(o) * this.c.banLai); n.tang = 0; n.chu = cho; if (cho < 0) n.cam = false; }
      if (cho >= 0) this.ng[cho].tien += t; p.tien = 0; p.thua = true; this.no = null; this.bao('phasan', { i, cho });
      if (this.con.length === 1) { this.thang = this.con[0].i; this.pha = 'het'; this.bao('thang', { i: this.thang }); } else { p.doi = 0; this.sang(); }
    }
    sang() {
      const p = this.ng[this.luot]; this.daNgo = 0; this.nLuot++;
      if (this.nLuot >= this.c.tranLuot * this.ng.length) { this.pha = 'het'; this.thang = this.giauNhat(); this.bao('thang', { i: this.thang, hetgio: true }); return; }
      if (p.doi && !p.thua && !p.tu && !p.mat) { this.pha = 'tung'; this.bao('them', { i: p.i }); return; }
      for (;;) { this.luot++; if (this.luot >= this.ng.length) { this.luot = 0; this.vong++; if (this.sot() > 1 && (this.vong - this.c.sotTu - 1) % this.c.sotMoi === 0) this.bao('sot', { he: this.sot() }); } const q = this.ng[this.luot]; if (q.thua) continue; if (q.mat) { q.mat = 0; this.bao('nghi', { i: q.i }); continue; } break; }
      this.ng[this.luot].doi = 0; this.pha = 'tung'; this.bao('luot', { i: this.luot });
    }
    xem() { const { ng, nha, luot, vong, nLuot, pha, xx, no, dau, ngo, daNgo, thang } = this; return JSON.parse(JSON.stringify({ ng, nha, luot, vong, nLuot, pha, xx, no, dau, ngo, daNgo, thang })); }
    nap(s) { Object.assign(this, JSON.parse(JSON.stringify(s))); return this; }
  }
  return { CH, VUNG, KHU, BAN, NHA, Van };
});
