# Tải mẫu Sketchfab (GLB) + ghi nguồn, giấy phép: tai.py uid uid ...
import json, os, sys, time, urllib.request
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
allm = json.load(open(G + '/asset/tim.json'))
tok = open(os.path.expanduser('~/projects/ma-cay/.secrets/sketchfab-token')).read().strip()
D = G + '/asset/goc'; os.makedirs(D, exist_ok=True)
NG = G + '/asset/nguon.json'
nguon = json.load(open(NG)) if os.path.exists(NG) else {}
def get(u, auth=False, raw=False):
    h = {'User-Agent': 'Mozilla/5.0'}
    if auth: h['Authorization'] = 'Token ' + tok
    for i in range(4):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers=h), timeout=180).read()
            return d if raw else json.loads(d)
        except Exception as e:
            err = e; time.sleep(4 * (i + 1))
    raise err
for i in sys.argv[1:]:
    uid = next((k for k in allm if k.startswith(i)), None)
    if not uid: print(i, 'KHONG CO'); continue
    try:
        m = get('https://api.sketchfab.com/v3/models/' + uid)
        f = f'{D}/{uid[:6]}.glb'
        if not os.path.exists(f):
            r = get(f'https://api.sketchfab.com/v3/models/{uid}/download', True)
            if 'glb' not in r: print(i, 'khong co glb', list(r)); continue
            b = get(r['glb']['url'], raw=True)
            assert b[:4] == b'glTF'
            open(f, 'wb').write(b)
        nguon[uid[:6]] = dict(uid=uid, ten=m['name'], tacgia=m['user']['displayName'], link=m['viewerUrl'],
            giayphep=(m.get('license') or {}).get('label'), luat=(m.get('license') or {}).get('requirements'), mota=(m.get('description') or '')[:600])
        json.dump(nguon, open(NG, 'w'), ensure_ascii=False, indent=1)
        print(i, m['name'][:40], '|', nguon[uid[:6]]['giayphep'], round(os.path.getsize(f) / 1e6, 1), 'MB')
    except Exception as e: print(i, 'LOI', e)
