// Phòng chơi Cờ Tỷ Phú: máy chủ gieo xúc xắc và kiểm luật, trình duyệt chỉ gửi lệnh. node server/server.js --port 8107
'use strict';
const http = require('http'), crypto = require('crypto'), { WebSocketServer } = require('ws');
const L = require('../game/luat.js'), MAY = require('../game/may.js');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const PORT = +arg('port', 8107), HOST = arg('host', '127.0.0.1'), TTL = +arg('ttl', 30 * 60e3), VANG = +arg('vang', 45e3), LAU = +arg('lau', 120e3), NHIP = +arg('nhip', 1), MAX = 200;
const rooms = new Map(), AB = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ma = () => { let c; do c = Array.from({ length: 6 }, () => AB[crypto.randomInt(AB.length)]).join(''); while (rooms.has(c)); return c; };
const sach = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Khách';
const loai = x => Number.isInteger(x) && x >= 0 && x < 4 ? x : 0;
const gui = (ws, o) => ws && ws.readyState === 1 && ws.send(JSON.stringify(o));
const rng = () => crypto.randomInt(2 ** 32) / 2 ** 32;
const ghe = r => r.p.map(p => ({ ten: p.ten, loai: p.loai, may: p.may ? 1 : null, on: p.may || !!p.ws }));
const phat = (r, o) => r.p.forEach((p, i) => gui(p.ws, Object.assign({ toi: i }, o)));
const phong = r => phat(r, { t: 'phong', code: r.code, ghe: ghe(r), chay: !!r.van });
// Thời gian trình duyệt cần để diễn xong các sự kiện, để máy không đi trước hình
const dien = sk => sk.reduce((s, e) => s + (e.t === 'tung' ? 4 : e.t === 'di' ? Math.max(1.4, Math.abs(e.buoc) * .62) + (e.gap ? 5.5 : 0) + (e.bo ? 2 : 0) : e.t === 'dung' ? Math.max(1.4, e.sau * .62) + 3 : e.t === 'troi' ? 6.5 : e.t === 'duoi' ? 5 : e.t === 'gia' ? .55 : 1.3), 0) * 1000;
// Cảnh quay điện ảnh (game/phim.js): lần đầu trong ván và sự kiện đặc biệt thì trình duyệt diễn lâu hơn
const PHIM = { tung: 1, mua: 3, trung: 3, xay: 3.2, phasan: 4.3 };
const phim = (r, sk) => sk.reduce((s, e) => { const k = e.t === 'trung' ? 'mua' : e.t; if (e.t === 'thue') return s + (e.tien >= 1000 ? 3.4 : 0); if (!PHIM[e.t] || e.t !== 'phasan' && r.phim.has(k)) return s; r.phim.add(k); return s + PHIM[e.t]; }, 0) * 1000;
function day(r) { const sk = r.van.suKien.splice(0); r.at = Date.now(); r.xong = Math.max(r.xong || 0, Date.now()) + (dien(sk) + phim(r, sk)) * NHIP; phat(r, { t: 'van', sk, s: r.van.xem() }); hen(r); }
function hen(r) {
  clearTimeout(r.hen); const v = r.van; if (!v || v.pha === 'het') return; const i = v.cho, p = r.p[i], doi = p.may ? 700 * NHIP : p.ws ? LAU : VANG;
  r.hen = setTimeout(() => { if (!r.p.some(q => q.ws)) return; if (v.lam(i, MAY.chon(v, 1))) day(r); else console.error('máy đi sai', v.pha); }, Math.max(0, (r.xong || 0) - Date.now()) + doi);
}
function on(ws, m) {
  const r = ws.room;
  if (m.t === 'tao') { if (r) return; if (rooms.size >= MAX) return gui(ws, { t: 'loi', vi: 'day' }); const n = { code: ma(), p: [], van: null, at: Date.now() }; rooms.set(n.code, n); return ngoi(ws, n, m); }
  if (m.t === 'vao') {
    if (r) return; const n = rooms.get(String(m.code || '').toUpperCase()); if (!n) return gui(ws, { t: 'loi', vi: 'khongco' });
    const k = m.token ? n.p.findIndex(p => p.token === m.token) : -1;
    if (k >= 0) { const p = n.p[k], cu = p.ws; p.ws = ws; ws.room = n; if (cu && cu !== ws) { cu.room = null; gui(cu, { t: 'loi', vi: 'noikhac' }); cu.close(); } n.at = Date.now(); gui(ws, { t: 'ghe', code: n.code, token: p.token }); phong(n); if (n.van) { gui(ws, { t: 'van', toi: k, sk: [], s: n.van.xem() }); hen(n); } return; }
    if (n.van) return gui(ws, { t: 'loi', vi: 'dangchoi' }); if (n.p.length >= 4) return gui(ws, { t: 'loi', vi: 'dunguoi' }); return ngoi(ws, n, m);
  }
  if (!r) return; const i = r.p.findIndex(p => p.ws === ws); if (i < 0) return; r.at = Date.now();
  if (m.t === 'batdau') { if (i || r.van && r.van.pha !== 'het') return; const n = Math.min(4 - r.p.length, Math.max(0, m.may | 0)); for (let k = 0; k < n; k++) r.p.push({ ten: 'Máy ' + (k + 1), loai: r.p.length % 4, may: true, ws: null }); if (r.p.length < 2) return phong(r); r.van = new L.Van(r.p.map(p => p.ten), { rng }); r.phim = new Set(); r.xong = Date.now() + (9.8 + r.p.length * 1.15) * 1000 * NHIP; phong(r); return day(r); }
  if (m.t === 'lam') { if (!r.van) return; if (m.m && typeof m.m === 'object' && r.van.lam(i, m.m)) day(r); else gui(ws, { t: 'van', toi: i, sk: [], s: r.van.xem() }); return; }
  if (m.t === 'roi') { ws.room = null; if (r.van) Object.assign(r.p[i], { ws: null, may: true, token: null }); else r.p.splice(i, 1); if (!r.p.some(p => !p.may)) { clearTimeout(r.hen); rooms.delete(r.code); } else { phong(r); if (r.van) hen(r); } }
}
function ngoi(ws, r, m) { const token = crypto.randomBytes(12).toString('hex'); r.p.push({ ws, token, ten: sach(m.ten), loai: loai(m.loai), may: false }); ws.room = r; r.at = Date.now(); gui(ws, { t: 'ghe', code: r.code, token }); phong(r); }
const srv = http.createServer((q, s) => { const ok = q.url === '/health'; s.writeHead(ok ? 200 : 404, { 'content-type': 'application/json' }); s.end(JSON.stringify({ ok, rooms: rooms.size })); });
const wss = new WebSocketServer({ server: srv, maxPayload: 1024 });
wss.on('connection', ws => {
  ws.song = true; let n = 0, t = Date.now(); ws.on('pong', () => ws.song = true); ws.on('error', () => { });
  ws.on('message', d => { if (Date.now() - t > 1000) { t = Date.now(); n = 0; } if (++n > 20) return ws.close(); let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== 'object') return; try { on(ws, m); } catch (e) { console.error(e); } });
  ws.on('close', () => { const r = ws.room, p = r && r.p.find(q => q.ws === ws); if (!p) return; p.ws = null; r.at = Date.now(); phong(r); if (r.van) hen(r); });
});
setInterval(() => { for (const w of wss.clients) { if (!w.song) { w.terminate(); continue; } w.song = false; w.ping(); } for (const [c, r] of rooms) if (!r.p.some(p => p.ws) && Date.now() - r.at > TTL) { clearTimeout(r.hen); rooms.delete(c); } }, 25e3);
srv.listen(PORT, HOST, () => console.log('phòng chơi :' + srv.address().port));
