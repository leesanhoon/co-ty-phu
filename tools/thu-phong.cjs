// Thử máy chủ phòng: 2 người + 2 máy chơi trọn ván, lệnh giả, rớt mạng rồi vào lại. node tools/thu-phong.cjs
const { spawn } = require('child_process'), WebSocket = require('ws'), assert = require('assert'), path = require('path');
const L = require('../game/luat.js'), MAY = require('../game/may.js'), PORT = 18107;
const sv = spawn(process.execPath, [path.join(__dirname, '../server/server.js'), '--port', PORT, '--nhip', '0', '--vang', '50', '--lau', '3000'], { stdio: ['ignore', 'pipe', 'inherit'] });
const nghi = t => new Promise(r => setTimeout(r, t));
function nguoi(ten, choi) { const c = { ten, tin: [], s: null, toi: -1 }; c.mo = () => new Promise(ok => { c.ws = new WebSocket('ws://127.0.0.1:' + PORT); c.ws.on('open', ok); c.ws.on('message', d => { const m = JSON.parse(d); c.tin.push(m); if (m.toi != null) c.toi = m.toi; if (m.t === 'ghe') Object.assign(c, { code: m.code, token: m.token }); if (m.t === 'van') { c.s = m.s; if (!c.nghi && choi) { clearTimeout(c.hen); c.hen = setTimeout(() => c.di(), 70); } } }); }); c.gui = o => c.ws.send(JSON.stringify(o));
  c.di = () => { const v = new L.Van(['a', 'b', 'c', 'd']).nap(c.s); if (v.pha !== 'het' && v.cho === c.toi && c.ws.readyState === 1) c.gui({ t: 'lam', m: MAY.chon(v, 1) }); }; return c; }
(async () => {
  await new Promise(r => sv.stdout.once('data', r)); const a = nguoi('An', true), b = nguoi('Bình <b>', true), c = nguoi('Lạ'); await a.mo(); await b.mo(); await c.mo();
  a.gui({ t: 'tao', ten: a.ten, loai: 1 }); await nghi(80); assert.match(a.code, /^[A-HJ-NP-Z2-9]{6}$/); b.gui({ t: 'vao', code: a.code.toLowerCase(), ten: b.ten, loai: 9 }); await nghi(80);
  const ph = b.tin.filter(m => m.t === 'phong').pop(); assert.equal(ph.ghe.length, 2); assert(!/[<>]/.test(ph.ghe[1].ten)); assert.equal(ph.ghe[1].loai, 0); assert(!JSON.stringify(ph).includes(a.token));
  b.gui({ t: 'batdau', may: 2 }); await nghi(60); assert(!b.s, 'khách không được bắt đầu'); a.nghi = b.nghi = true; a.gui({ t: 'batdau', may: 2 }); await nghi(100); assert.equal(a.s.ng.length, 4);
  const t0 = JSON.stringify(a.s); b.gui({ t: 'lam', m: { t: 'tung' } }); a.gui({ t: 'lam', m: { t: 'mua' } }); a.gui({ t: 'lam', m: null }); a.ws.send('rác'); await nghi(80); assert.equal(JSON.stringify(a.s), t0, 'lệnh sai không đổi ván');
  c.gui({ t: 'vao', code: a.code, ten: 'Lạ' }); c.gui({ t: 'vao', code: 'ZZZZZZ' }); await nghi(60); assert.deepEqual(c.tin.map(m => m.vi), ['dangchoi', 'khongco']);
  b.ws.close(); await nghi(50); a.nghi = b.nghi = false; a.di(); await nghi(1500); const luot = a.s.nLuot; assert(luot > 4, 'rớt mạng thì máy đi hộ'); await b.mo(); b.gui({ t: 'vao', code: a.code, token: b.token }); await nghi(100); assert.equal(b.toi, 1);
  for (let i = 0; i < 900 && a.s.pha !== 'het'; i++) { await nghi(200); if (i % 50 === 49) console.log((i + 1) / 5 + 's', 'lượt', a.s.nLuot, 'vòng', a.s.vong, a.s.pha, 'chờ', a.s.cho, 'tiền', a.s.ng.map(p => p.thua ? 'x' : p.tien).join('/'), 'nối', a.ws.readyState, b.ws.readyState, 'tin', a.tin.length); } assert.equal(a.s.pha, 'het', 'ván phải kết thúc'); assert.equal(JSON.stringify(a.s), JSON.stringify(b.s)); assert(a.s.ng.every(p => p.tien >= 0));
  console.log('DAT phòng: trọn ván', a.s.nLuot, 'lượt, người thắng', a.s.thang, '| rớt mạng đi hộ tới lượt', luot); sv.kill(); process.exit(0);
})().catch(e => { console.error('HONG', e); sv.kill(); process.exit(1); });
