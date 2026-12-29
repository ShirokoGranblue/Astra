"""Run at project root. Read PNGs only. All distances use 1024x768 coordinates."""
import csv
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

import cv2 as cv
import numpy as np
from PIL import Image

revision = '--v002' in sys.argv
out = Path('docs/review/trial') / ('v002' if revision else 'v001')
out.mkdir(parents=True, exist_ok=True)
base = 'refs/masters/A/v004/canvas/v001/astra_idle_A_v004'
stills = {'A':base, 'K05':'shots/idle/v001/keys/candidates/K05/v001/canvas/v001/astra_idle_K05_v001', 'B4':'refs/masters/B/v004/canvas/v001/astra_low_health_B_v004'}
originals = [
    "shots/idle/v001/keys/candidates/K05/v001/astra_idle_K05_v001_imagegen.png",
    "refs/masters/B/v001/astra_low_health_B_v001_imagegen.png",
    "refs/masters/B/v002/astra_low_health_B_v002_imagegen.png",
    "refs/masters/B/v003/astra_low_health_B_v003_imagegen.png",
    "refs/masters/B/v004/astra_low_health_B_v004_imagegen.png"
]
origins = ['A', 'A', 'B1 + A', 'B1', 'A + B1']
records, inventory, report = [], [], {}
feet = np.array([[380.5,673.5],[515,670.5],[484.5,666.5]])

def table(name,rows):
    with (out / name).open('w', newline='', encoding='utf-8-sig') as fh:
        writer = csv.DictWriter(fh, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)

def point(v):
    return np.round(v, 3).tolist()

def measure(file, name, origin, raw=False):
    p = Path(file)
    blob = p.read_bytes()
    digest = sha256(blob).hexdigest()
    with Image.open(p) as im:
        w,h = im.size
        assert im.mode == 'RGBA' and im.format == 'PNG' and 3*w==4*h
        assert raw or (im.info.get('srgb') == 0 and im.info['aspect']==(1,1))
        im.verify()
    image = cv.imdecode(np.frombuffer(blob,np.uint8),cv.IMREAD_UNCHANGED)
    assert image.shape == (h,w,4) and image.dtype==np.uint8
    inventory.append(dict(id=name,path=file,width=w,height=h,mode='RGBA8',sha256=digest,source=origin))
    b,g,r,a = cv.split(image.astype('int16'))
    s = w / 1024
    if raw:
        assert w == 1448
        assert p.with_name(p.stem+'-prompt.txt').stat().st_size>400
        if name=='K05':
            assert not np.any(a[:,0])
        if name=='B4':
            # The model emits isolated 1/255 specks in the top margin.
            assert a[:28].max()<=1 and not np.any(a[:,-3:])

    def bottom(x0,x1):
        x0,x1=round(x0*s),round(x1*s)
        y = np.nonzero(a[:,x0:x1]>=128)[0].max()
        x = np.flatnonzero(a[y,x0:x1]>=128)+x0
        assert np.all(np.diff(x)==1)
        return np.array([(x[0]+x[-1]+1)/2, y+.5])/s

    ref = feet if w!=2048 else np.array([[761,1347.5],[1031,1340.5],[969,1334.5]])/2
    soles = np.array([bottom(345,405),bottom(493,545),bottom(464,485 if name in ('B1','B2','B3','B4') else 489)])
    dif = soles-ref
    errors = np.linalg.norm(dif,axis=1)
    # Minimum possible worst forefoot error with a common translation, never a scale change.
    residual = np.linalg.norm(dif[1]-dif[0]) / 2
    target = (b-r>40)&(b-g>20)&(a>=128)
    _,_,stats,centroids = cv.connectedComponentsWithStats(target.astype('uint8'))
    centers = (centroids[1:]+.5)/s
    def jewel(x,y):
        i = np.argmin(np.linalg.norm(centers-[x,y], axis=1))
        assert np.linalg.norm(centers[i]-[x,y])<8 and stats[i+1,4]/s**2>25
        return centers[i]
    guard = jewel(*{'B1':(310,426),'B2':(304,439),'B3':(310,429),'B5':(310,451),'B6':(310,451),'B7':(310,451),
                    'B4':(309,469) if raw else (311,449)}.get(name,(325,425)))
    chest_y=322 if raw and name in ('B1','B2','B3','B4') else 303
    chest = jewel(*((485,chest_y) if name.startswith('B') else (458,272)))
    tip = bottom(68,205)
    connected = {}
    for t in (1,2,8,32,128):
        mask = (a>=t).astype('uint8')
        count,_,st,_=cv.connectedComponentsWithStats(mask)
        x,y,ww,hh = cv.boundingRect(mask)
        connected[t]=dict(margins=point(np.array([x,y,w-x-ww,h-y-hh])/s),
                          islands=count-2,isolated_px=int(mask.sum()-st[1:,4].max()))
    assert min(connected[2]['margins'])>=24 and connected[32]['islands']==0
    if min(connected[1]['margins'])<24:
        print(name,w,'REVIEW 1/255 specks',connected[1]['margins'])
    outer = a[cv.dilate((a>=128).astype('uint8'),np.ones((7,7),np.uint8))==0]
    k=name+'_'+str(w)
    report[k]=dict(contacts=point(soles), delta=point(dif),error=point(errors),alpha=connected,
        chest=point(chest),guard=point(guard),tip=point(tip),sword_length=round(float(np.linalg.norm(tip-guard)),3),
        outer_alpha_max=int(outer.max()),outer_ge8=int((outer>=8).sum()),residual=round(float(residual),3))
    rec=dict(id=name,width=w)
    for key,coords,err in zip(['R','L','heel_L'],soles,errors):
        rec[key+'_x'],rec[key+'_y']=point(coords)
        rec[key+'_d']=round(float(err),3)
    rec['best_translation_residual']=round(float(residual),3)
    for key,coords in [('chest',chest),('G',guard),('T',tip)]:
        rec[key+'_x'],rec[key+'_y']=point(coords)
    rec.update(blade=report[k]['sword_length'],gap=round(float(672-tip[1]),3))
    records.append(rec)
    print(k,point(errors),'residual',rec['best_translation_residual'],'gap',rec['gap'],'blade',rec['blade'],'chest',point(chest))
    if not raw and name not in review_only:
        assert errors[:2].max()<=2 and tip[1]<672
        if name in ('K05v2','B5'):
            assert errors[2]<=2

review_only=set()
if revision:
    extra=json.loads(Path(__file__).with_name('review-v002.json').read_text(encoding='utf8'))
    review_only={entry['key'] for entry in extra if entry.get('review_only')}
    for entry in extra:
        p=Path(entry['file'])
        assert sha256(p.read_bytes()).hexdigest()==entry['sha']
        stills[entry['key']]=(p.parent/'canvas/v001'/p.stem.removesuffix('_imagegen')).as_posix()
for file,name,origin in zip(originals,['K05','B1','B2','B3','B4'],origins):
    measure(file,name,origin,True)
for name,stem in stills.items():
    for dims in ['1024x768','2048x1536']:
        measure(stem+'_'+dims+'.png',name,'accepted' if name=='A' else name+'_1448')
for action,key in [('idle',0),('attack_3',0),('attack_3',13)]:
    path = f'shots/{action}/v001/keys/K{key:02d}.png'
    digest=sha256(Path(path).read_bytes()).hexdigest()
    assert digest==inventory[6]['sha256']=='a309f48892902f5d94a8b0b2288623b36756dc054c6e31a140475b5d28c43267'
    inventory.append(dict(id=f'{action}_K{key:02d}',path=path,width=2048,height=1536,mode='RGBA8',sha256=digest,source='A_2048'))
assert inventory[5]['sha256']=='18a5a3cb312b1fe6ebf12b3f6a0cc17ba37851035d094a9e73239c81f793001a'
if revision:
    for entry in extra:
        measure(entry['file'],entry['key'],entry['source'],True)
    for size in (1024,2048):
        a,k1,k2,b4,b5=[report[f'{name}_{size}'] for name in ('A','K05','K05v2','B4','B5')]
        assert k1['chest'][1]<k2['chest'][1]<a['chest'][1]
        assert abs(b5['sword_length']-a['sword_length']) < abs(b4['sword_length']-a['sword_length'])
        assert b5['error'][2]<b4['error'][2]
table('images.csv',inventory)
table('points.csv',records)
(out/'measurements.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf8')

guide=Path('docs/Astra-Flow-v1.1.md').read_text(encoding='utf-8-sig')
timing=[]
for clip,n,total,description in [('idle',24,96,'常规待机'),('attack_3',14,20,'单手斜劈')]:
    match=re.search(r'^'+clip+r' ([01]) ([1-9]+)\s*$',guide,re.M)
    assert match and len(match[2])==n and sum(map(int,match[2]))==total
    section=guide.split('　'+description+' · `'+clip+'`')[1].split('**视频动作词**')[0]
    keys={int(i):(int(t),action.strip()) for i,t,action in re.findall(r'^\| (\d+) \| (\d+) \| ([^|]+)\|',section,re.M)}
    assert len(keys)==(7 if clip=='idle' else 9)
    start=0
    for i,d in enumerate(map(int,match[2])):
        expected,action=keys.get(i,(start,'中间姿势'))
        assert expected==start
        if clip=='idle':
            segment='A' if i==0 else 'I1' if i<=5 else 'I2'
        else:
            segment='A' if i==0 else 'S1' if i<=4 else 'S2' if i<=7 else 'S3' if i<=9 else 'S4'
        state='待补'
        if not i: state='A 已确认'
        if i==5 and clip=='idle': state='K05 候选待审'
        if i==13 and clip=='attack_3': state='A 归位参考，剑穗待验'
        if revision:
            if clip=='idle' and i==5: state='K05 v002 候选待审'
            if clip=='attack_3':
                if i in (4,7,9): state='v002 构图待审'
                action={4:'右手单持，剑尖在左上，准备向角色前方挥下',
                        6:'剑锋绕开脸部，切入画面右上方的外弧',
                        7:'右前方沿顺时针弧向下斩过胸腰线，停两拍',
                        9:'在人物右下方收弧，剑尖向内略回，仍在膝外且不触地'}.get(i,action)
        timing.append(dict(clip=clip,out_index=f'{i:03}',start_tick=start,ticks=d,ms=round(start*1000/24,3),
                           segment=segment,action=action,status=state))
        start+=d
assert len(timing)==38 and timing[31]['start_tick']==10 and timing[31]['ticks']==2
table('timing.csv',timing)
