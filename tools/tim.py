# Tìm thêm mẫu: tim.py "từ khoá" "từ khoá" ... (gộp vào asset/tim.json, in uid mới)
import json,sys,urllib.request,urllib.parse,time,os
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','asset','tim.json');A=json.load(open(G));moi=[]
for q in sys.argv[1:]:
    for l in('by','cc0'):
        u='https://api.sketchfab.com/v3/search?'+urllib.parse.urlencode(dict(type='models',downloadable='true',license=l,q=q,count=10,max_face_count=400000))
        for i in range(4):
            try: r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=40));break
            except Exception: r={'results':[]};time.sleep(4)
        for m in r['results']:
            if m['uid'] in A: continue
            A[m['uid']]=dict(uid=m['uid'],name=m['name'],by=m['user']['displayName'],faces=m['faceCount'],anim=m['animationCount'],lic=l,q=q,likes=m['likeCount'],thumb=sorted(m['thumbnails']['images'],key=lambda t:abs(t['width']-400))[0]['url']);moi.append(m['uid'][:6])
json.dump(A,open(G,'w'),ensure_ascii=False,indent=1);print(' '.join(moi))
