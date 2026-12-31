"""Compare the actual uncompressed game frame at the return with the next idle exposure."""
import csv
import json
import sys
from pathlib import Path
import cv2 as cv
import numpy as np

BASE=Path(__file__).resolve().parent
ROOT=BASE.parents[4]
NEW=BASE/'rig/run01/canvas/1024'
OLD=BASE.parents[1]/'paint/full/v004/canvas/1024'
IDLE=ROOT/'shots/idle_attack_3/v002/paint/canvas/1024'
REVIEW=ROOT/'docs/review/trial/hurt_1/runtime/v004'
cv.setNumThreads(2)

def image(file):
    raw=cv.imdecode(np.frombuffer(file.read_bytes(),np.uint8),cv.IMREAD_UNCHANGED)
    assert raw.shape==(768,1024,4)
    return raw[:,:,[2,1,0,3]]

def diff(first,second,mask):
    d=cv.absdiff(first,second)[mask,:3]
    return dict(pixels=len(d),mae=round(float(d.mean()),5),over32_pct=round(float((d.max(1)>=32).mean()*100),4))

def record(name,rows):
    with (REVIEW/'metrics'/name).open('x',encoding='utf-8-sig',newline='') as dest:
        writer=csv.DictWriter(dest,fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)

def repeated(normal,fast):
    # This fixed view excludes the moving damage number at the right
    # shoulder. Retain the animated particles, including Fast's gold sparks.
    y,x=np.mgrid[280:510,170:431].astype('f')
    scale=278/530*2/3
    u=(x+.5-320)/scale+447.5
    v=(y+.5-740*2/3)/scale+671.5
    mask=(x>=260)&(x<334)&(y>300)&(y<429)
    for f in (IDLE/'i001.png',IDLE/'i002.png',OLD/'0055.png',NEW/'0055.png'):
        mask &= cv.remap(image(f),u,v,cv.INTER_LINEAR)[:,:,3]>=250
    rows=[]
    for take in (normal,fast):
        src=BASE/'.local'/take/'AstraHurtTrial04/natural'
        with (src/'frames.csv').open(encoding='utf-8-sig') as f:
            poses=list(csv.DictReader(f))
        def returns(hit):
            i=next(int(p['index']) for p in poses if p['event']=='return' and int(p['hit'])==hit)
            assert poses[i-1]['cel']=='55' and poses[i]['cel']=='1'
            return [np.memmap(src/'capture.rgba',mode='r',dtype='u1',offset=j*1280*720*4,
                              shape=(720,1280,4))[280:510,170:431,:3].copy() for j in (i-1,i)]
        a,b=returns(7)
        c,d=returns(8)
        for event,left,right in [('chain_55_to_i002',a,b),('single_55_to_i002',c,d),
                                 ('chain55_single55',a,c),('chain002_single002',b,d)]:
            rows.append(dict(take=take,event=event,**diff(left,right,mask)))
    record('repeat.csv',rows)

def drawings():
    y,x=np.mgrid[:768,:1024]
    areas=dict(actor=(127,138,651,678),face=(391,140,498,255),breastplate=(425,254,485,309),
               belt=(433,309,484,340),cuff=(527,352,553,385),star=(496,345,526,373),
               sleeve=(370,314,408,380),tail=(582,421,670,647))
    def sample(f):
        a=image(f).astype('f')
        bg=np.array([18,24,37],np.float32)
        return (a[:,:,:3]-bg)*(a[:,:,3:]/255)+bg
    rows=[]
    first,second=sample(IDLE/'i001.png'),sample(IDLE/'i002.png')
    a,b=sample(OLD/'0055.png'),sample(NEW/'0055.png')
    for part,(l,t,r,u) in areas.items():
        mask=(x>=l)&(x<r)&(y>=t)&(y<u)
        for tag,start,end in [('old_55_i002',a,second),('new_55_i002',b,second),('idle_001_002',first,second),('new_55_i001',b,first)]:
            rows.append(dict(area=part,transition=tag,**diff(start,end,mask)))
    record('regions.csv',rows)
    transitions=[]
    for folder in (OLD,NEW):
        current=sample(folder/'0037.png')
        for n in [*range(38,56),-2,-3,-4,-5]:
            nxt=sample(folder/f'{n:04}.png') if n>0 else sample(IDLE/f'i{-n:03}.png')
            mask=(x>=127)&(x<651)&(y>=138)&(y<678)
            transitions.append(dict(version='v003' if folder==OLD else 'v004',to=f'{n:04}' if n>0 else f'i{-n:03}',**diff(current,nxt,mask)))
            current=nxt
    record('recovery.csv',transitions)

def battle(normal,fast):
    # Native 1920x1080 viewport at 1280x720, origin (480,740), visual ratio 278/530.
    y,x=np.mgrid[280:510,170:431].astype('f')
    scale=278/530*2/3
    u=(x+.5-320)/scale+447.5
    v=(y+.5-740*2/3)/scale+671.5
    def projected(src):
        return cv.remap(image(src),u,v,cv.INTER_LINEAR)
    first,second,third=[projected(IDLE/f'i{k:03}.png') for k in [1,2,3]]
    aa=projected(OLD/'0055.png')
    bb=projected(NEW/'0055.png')
    common=np.minimum.reduce([p[:,:,3] for p in (first,second,third,aa,bb)])>=250
    assert common.sum()>13000
    rows=[]
    with (REVIEW/'compare/timing.csv').open(encoding='utf-8-sig') as f:
        timeline=list(csv.DictReader(f))
    for mode,old,new in [('normal','normal01',normal),('fast','fast03',fast)]:
        for edition,folder,take in [('03',BASE.parent/'v003',old),('04',BASE,new)]:
            src=folder/'.local'/take/('AstraHurtTrial'+edition)/'natural'
            with (src/'frames.csv').open(encoding='utf-8-sig') as f:
                poses=list(csv.DictReader(f))
            def raw(n):
                assert float(poses[n]['base_x'])==480 and float(poses[n]['base_y'])==740
                pixels=np.memmap(src/'capture.rgba',mode='r',dtype='u1',offset=n*1280*720*4,shape=(720,1280,4))
                return pixels[280:510,170:431,:3].copy()
            for hit in [7,8]:
                i=next(int(p['index']) for p in poses if int(p['hit'])==hit and p['event']=='return')
                j=next(k for k in range(i+1,len(poses)) if poses[k]['cel']!=poses[i]['cel'])
                assert poses[i-1]['clip']=='hurt_1' and poses[i]['clip']=='idle'
                assert poses[i]['cel']=='1' and poses[j]['cel']=='2'
                if edition=='04' and hit==8:
                    assert timeline[299][mode+'_event']=='return'
                    assert timeline[298][mode+'_cel']==poses[i-1]['cel']
                a,b,c=raw(i-1),raw(i),raw(j)
                # One fixed exclusion for each effect in both versions and both modes.
                # Draw/discard card passes below the free hand. Seven-hit damage
                # numerals can cover the face until the first idle exposure.
                mask=common&~((x>=336)&(y>=405))
                if hit==7:
                    mask=mask&~((x>=292)&(x<350)&(y<405))
                bias=diff(b,second[:,:,:3],mask)['mae']
                for name,p,q,k,l in [('return',a,b,i-1,i),('breathing',b,c,i,j)]:
                    for area,m in [('full',mask),('upper',mask&(u>378)&(u<549)&(v>210)&(v<412))]:
                        rows.append(dict(mode=mode,edition='v0'+edition,hit=hit,kind=name,area=area,
                                         idle_reference_mae=bias,start=k,end=l,cel=poses[k]['cel'],**diff(p,q,m)))
    record('pixel_change.csv',rows)
    for r in rows:
        if r['area']=='full': print(r['mode'],r['edition'],r['hit'],r['kind'],r['cel'],r['mae'],r['over32_pct'])
    for r in rows:
        if r['edition']=='v004' and r['kind']=='return' and r['hit']==8:
            original=next(p for p in rows if p['edition']=='v003' and all(r[k]==p[k] for k in ['mode','area','kind','hit']))
            assert r['mae']<original['mae']*.6 and r['over32_pct']<original['over32_pct']*.6,r

if __name__=='__main__':
    repeated(*sys.argv[1:])
    battle(*sys.argv[1:])
    drawings()
