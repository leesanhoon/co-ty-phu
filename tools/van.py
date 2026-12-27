# Tải vân bề mặt + trời Poly Haven (CC0) vào asset/van
import json,os,urllib.request
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','asset','van');os.makedirs(D,exist_ok=True)
def r(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'co-ty-phu/1.0'}),timeout=120).read()
for t in ['painted_plaster_wall','plastered_wall_04','clay_roof_tiles_02','brown_planks_05','dark_wooden_planks','granite_tile','patterned_paving_02','herringbone_pavement','precast_stone_paving','asphalt_02','leafy_grass','brown_mud_leaves_01','aerial_grass_rock']:
    f=json.loads(r('https://api.polyhaven.com/files/'+t))
    for k,n in (('Diffuse','mau'),('nor_gl','loi'),('Rough','nham')):
        p=f'{D}/{t}_{n}.jpg'
        if k in f and not os.path.exists(p): open(p,'wb').write(r(f[k]['2k' if n=='mau' else '1k']['jpg']['url']))
    print(t,[k for k in f][:12])
for h in ['kloofendal_48d_partly_cloudy_puresky','belfast_sunset_puresky']:
    p=f'{D}/{h}.hdr'
    if not os.path.exists(p): open(p,'wb').write(r(json.loads(r('https://api.polyhaven.com/files/'+h))['hdri']['2k']['hdr']['url']))
    print(h,os.path.getsize(p))
