/* Âm thanh: AM.keu(ten, to), AM.noi(khoa), AM.xe(bac, chay), AM.vung(k). Trình duyệt chỉ cho phát sau cú bấm đầu tiên. */
(function () {
  'use strict';
  const TEN = 'xucxac tien xu xay chuong thang coi bua keng may pho cho mua sam'.split(' '), kho = {}; let ac, ra, nen = {}, may, giong, tat = false; try { tat = localStorage.getItem('ctp-tat') === '1'; } catch (e) { }
  const nap = t => kho[t] || (kho[t] = fetch('am/' + t + '.mp3').then(r => { if (!r.ok) throw Error('am/' + t); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(e => { console.warn('thiếu tiếng', t); return null; }));
  function mo() { if (ac) { ac.state === 'suspended' && ac.resume(); return; } ac = new (self.AudioContext || self.webkitAudioContext)(); ra = ac.createGain(); ra.gain.value = tat ? 0 : 1; ra.connect(ac.destination); TEN.forEach(nap); for (const t of ['pho', 'cho']) lap(t, 0).then(g => { nen[t] = g; AM.vung(AM.k); }); lap('may', 0).then(g => may = g); lap('mua', 0).then(g => { nen.mua = g; AM.mua(AM.m); }); }
  async function lap(t, to) { const b = await nap(t), g = ac.createGain(); g.gain.value = to; g.connect(ra); if (b) { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(); g.s = s; } return g; }
  async function phat(t, to = 1, nhip = 1) { if (!ac || tat) return null; const b = await nap(t); if (!b) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = nhip; g.gain.value = to; s.connect(g).connect(ra); s.start(); return s; }
  const den = (g, v, t = .4) => g && g.gain.setTargetAtTime(v, ac.currentTime, t);
  const AM = self.AM = {
    k: 0, m: 0, mua(v) { AM.m = v; ac && den(nen.mua, v * .45, .8); }, get tat() { return tat; }, keu: phat,
    doi() { tat = !tat; try { localStorage.setItem('ctp-tat', tat ? '1' : '0'); } catch (e) { } mo(); den(ra, tat ? 0 : 1, .05); return tat; },
    async noi(khoa) { try { giong && giong.stop(); } catch (e) { } giong = null; const s = await phat('loi/' + khoa, 1); giong = s; if (!s) return; for (const g of [nen.pho, nen.cho]) g && den(g, g.gain.value * .45, .1); s.onended = () => { if (giong === s) { giong = null; AM.vung(AM.k); } }; },
    im() { try { giong && giong.stop(); } catch (e) { } },
    vung(k) { AM.k = k; if (!ac) return; den(nen.pho, [.12, .5, .22, .38][k], .8); den(nen.cho, [.4, .15, .3, .15][k], .8); },
    xe(bac, chay) { if (!ac) return; if (!chay) return den(may, 0, .15); if (bac < 1) { bac === 0 && phat('chuong', .35); return; } may && may.s && (may.s.playbackRate.value = [0, 1.15, .8, .62][bac]); den(may, [0, .32, .22, .16][bac], .12); }
  };
  addEventListener('pointerdown', mo, { capture: true }); addEventListener('keydown', mo, { capture: true }); document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
})();
