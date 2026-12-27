"""Thu lời môi giới từ game/loi.js ra game/am/loi/<khoá>.mp3, mỗi câu 4 lần rồi chọn bản rõ nhất.
~/tts-vi/.venv/bin/python tools/thu_giong.py [khoá...]   (chỉ thu câu đã đổi)"""
import hashlib, json, pathlib, subprocess, sys, tempfile
G = pathlib.Path(__file__).resolve().parents[1]; RA = G / 'game/am/loi'; RA.mkdir(parents=True, exist_ok=True); SO = G / 'tools/thu_giong.json'
GIONG = {'mt': 'Mỹ Duyên', 'sg': 'Thục Đoan', 'tr': 'Ngọc Trân', 'hn': 'Trúc Ly'}
LOI = json.loads(subprocess.run(['node', '-p', f'JSON.stringify(require("{G}/game/loi.js"))'], capture_output=True, text=True, check=True).stdout)
if len(sys.argv) > 2 and sys.argv[1] == '--chon':  # chạy bằng python có faster_whisper
    import difflib, re, numpy as np
    from faster_whisper import WhisperModel
    m = WhisperModel('small', device='cpu', compute_type='int8'); d = pathlib.Path(sys.argv[2]); tot = {}; N = lambda s: re.sub(r'[^\w\s]', '', s.lower()).split()
    for f in sorted(d.glob('*.wav')):
        i = f.stem.rsplit('-', 1)[0]; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
        t = ' '.join(s.text.strip() for s in m.transcribe(np.frombuffer(raw, np.float32), language='vi')[0]); a, b = N(t), N(LOI[i]); q = difflib.SequenceMatcher(None, a, b).ratio() + .5 * (a[:1] == b[:1])
        if i not in tot or q > tot[i][1]: tot[i] = [f.name, round(q, 2), t]
    (d / 'chon.json').write_text(json.dumps(tot, ensure_ascii=False)); sys.exit()
from vieneu import Vieneu
xong = json.loads(SO.read_text()) if SO.exists() else {}; ep = set(sys.argv[1:]); K = {i: hashlib.md5((GIONG[i[:2]] + t).encode()).hexdigest() for i, t in LOI.items()}
can = [i for i in LOI if xong.get(i) != K[i] or not (RA / f'{i}.mp3').exists() or i in ep]
if can:
    tts = Vieneu()
    with tempfile.TemporaryDirectory() as td:
        for i in can:
            for k in range(4): tts.save(tts.infer(text=LOI[i], voice=tts.get_preset_voice(GIONG[i[:2]])), f'{td}/{i}-{k}.wav')
            print('THU', i, flush=True)
        subprocess.run([str(pathlib.Path.home() / 'douyin-vi/.venv/bin/python'), __file__, '--chon', td], check=True); c = json.loads(pathlib.Path(td, 'chon.json').read_text())
        for i in can:
            f, q, nghe = c[i]; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{td}/{f}', '-af', 'adelay=120,loudnorm=I=-18:TP=-2,apad=pad_dur=0.15', '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '4', str(RA / f'{i}.mp3')], check=True); xong[i] = K[i]; SO.write_text(json.dumps(xong, indent=1)); print('CHON', q, i, '|', LOI[i], '|', nghe, flush=True)
print('DU' if all((RA / f'{i}.mp3').exists() for i in LOI) else 'THIEU')
