"""Bundle the transparent cels with timing and an independent SHA-256 manifest."""
import csv, io, json, zipfile
from hashlib import sha256
from pathlib import Path
from math import dist
here=Path(__file__).resolve().parent
C=here/'../../paint/S1/v003/canvas'
raw=here/'../../raw/s01_t01'
records=[json.loads(f.read_text()) for f in sorted((C/'records').glob('f*.json'))]
times=(raw/'timestamps.csv').read_text().splitlines()
assert len(times)==len(records)==96
for n,r in enumerate(records):
    assert r['source']==n and abs(float(times[n])-r['time'])<1e-6
    assert r['paths']==1984 and r['debris']==[0,0]
    old=json.loads((C.parent.parent/'v002'/'canvas'/'records'/f'f{n+1:04d}.json').read_text())
    for field in ['dragon','pair','fabric','curls','body','dress','head','follow','blade','tuft']:
        assert r[field]==old[field],(n,field)
    assert r['dress']['far']['cloak']==old['dress']['far']['cloak']
    assert abs(dist(r['blade']['guard'],r['blade']['tip'])-548.75)<0.003
    assert r['blade']['projection']==1
    for size in ('1024','2048'):
        assert r[size]!=old[size]
labels={'hair_tip':'curl.tip','old_tip':'curl.previous','hair_root':'curl.base','collar':'body.collar','stone':'body.chest','buckle':'body.buckle','hand':'blade.fist','tip':'blade.tip','jewel':'blade.charm','shoulder':'blade.shoulder','free':'dress.far.leftHand','head':'head','curl':'curls.3','wingL':'pair.near.tip','wingR':'pair.far.tip','lining':'fabric.liner','apron':'fabric.edge','cape':'dress.far.cloak','base':'dragon.root','curve':'dragon.side','tail':'dragon.tip'}
def get(r,k):
    for part in labels[k].split('.'):
        r=r[int(part)] if part.isdigit() else r[part]
    return r
out=io.StringIO()
writer=csv.writer(out)
writer.writerow(['frame','raw_index','time_s','source_pts','file','sha256_2048','sha256_1024']+[k+'_'+d for k in labels for d in ('x','y')])
for n,r in enumerate(records):
    writer.writerow([n+1,n,f'{n/24:.6f}',times[n],f'f{n+1:04d}.png',r['2048'],r['1024']]+[round(x,4) for k in labels for x in get(r,k)])
for k in labels:
    a=[get(r,k) for r in records]
    delta=[dist(a[i-1],a[i])*.5 for i in range(96)]
    print(k,'travel',*[round((max(v)-min(v))/2,2) for v in zip(*a)],'step',*[round(delta[n],3) for n in (-1,0,1)])
motion=io.StringIO()
w=csv.writer(motion)
w.writerow(['frame']+list(records[0]['follow'])+['blade_angle_deg','blade_projected_px'])
for n,r in enumerate(records):
    w.writerow([n+1]+list(r['follow'].values())+[r['blade']['angle'],round(dist(r['blade']['guard'],r['blade']['tip']),5)])
(here/'motion.csv').write_text(motion.getvalue(),newline='')
data=out.getvalue().encode('utf8')
(here/'exposures.csv').write_bytes(data)
file=here/'Astra_idle_v003_RGBA.zip'
with zipfile.ZipFile(file,'x',compression=zipfile.ZIP_STORED) as z:
    z.writestr('exposures.csv',data)
    z.writestr('README.txt','Astra | idle v003 | 96 frames at 24 fps, 4 s. Loop f0096 directly to f0001.\\nUse a single resolution folder. Both sets are sRGB RGBA8 straight alpha.\\nMaster registration P = (896,1344). Game resolution P = (448,672).\\nTrack data use master pixels. curl, lining and apron values are local offsets.\\n'.replace('\\n','\n'))
    for i,r in enumerate(records,1):
        for size in ('1024','2048'):
            fn=f'{size}/f{i:04d}.png'
            buf=(C/fn).read_bytes()
            assert sha256(buf).hexdigest()==r[size]
            z.writestr(fn,buf)
with zipfile.ZipFile(file) as z:
    assert len(z.namelist())==194 and z.testzip() is None
    for i,r in enumerate(records,1):
        for size in ('1024','2048'):
            assert sha256(z.read(f'{size}/f{i:04d}.png')).hexdigest()==r[size]
print('verified',file.stat().st_size)
