import json,sys,os,urllib.request,concurrent.futures as cf
def get(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if os.path.exists(p): return
    r=urllib.request.Request(u,headers={'User-Agent':'asset-fetch/1.0'});open(p,'wb').write(urllib.request.urlopen(r,timeout=60).read())
def one(a):
    n,res=(a.split(':')+['1k'])[:2]
    r=urllib.request.Request('https://api.polyhaven.com/files/'+n,headers={'User-Agent':'asset-fetch/1.0'});d=json.load(urllib.request.urlopen(r,timeout=30))
    if 'hdri' in d: get(d['hdri'][res]['hdr']['url'],f'ph/{n}.hdr');return n
    if 'gltf' in d and 'blend' in d and d['gltf'].get(res):
        g=d['gltf'][res]['gltf'];get(g['url'],f'ph/{n}/{n}.gltf')
        for k,v in g['include'].items(): get(v['url'],f'ph/{n}/{k}')
        return n
    for k in ('Diffuse','nor_gl','Rough'):
        if k in d: get(d[k][res]['jpg']['url'],f'ph/{n}/{k}.jpg')
    return n
with cf.ThreadPoolExecutor(8) as ex:
    fs={ex.submit(one,a):a for a in sys.argv[1:]}
    for f in cf.as_completed(fs):
        try: f.result()
        except Exception as e: print('FAIL',fs[f],e)
print('ok')
