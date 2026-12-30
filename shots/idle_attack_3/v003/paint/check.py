"""Validate both resolutions, source identity, real video order, feet and weapon."""
import csv
import json
from math import dist
from pathlib import Path
import cv2 as cv
import numpy as np
from assemble import db, load, prior, here, review, cut, sources

cv.setNumThreads(2)
sources()


def contacts(a):
    pts=[]
    for l,r in [(690,810),(986,1090),(928,984)]:
        foot=a[1260:1410,l:r]>=128
        y=np.flatnonzero(foot.any(axis=1))[-1]
        x=np.flatnonzero(foot[y])
        pts.extend([float(l+(x[0]+x[-1]+1)/2),float(1260+y+.5)])
    return pts


def read(path):
    return cv.imdecode(np.frombuffer(path.read_bytes(),np.uint8),cv.IMREAD_UNCHANGED)


def inspect():
    measures=[]
    with (review/'geometry.csv').open('w',newline='') as file:
        w=csv.writer(file)
        w.writerow('key width blade_axis_gaps fragments edge foot_x foot_y toe_x toe_y heel_x heel_y head_buckle collar_head guard_tip'.split())
        for key,(row,paths,hand,tip,_) in db.items():
            m=[]
            if row['part']!='attack' or int(key[1:])>=70:
                p=load((prior if key.startswith('i') else here)/'canvas/records'/(key+'.json'))
                m=[dist(p['head'],p['body']['buckle']),dist(p['head'],p['body']['collar']),
                   dist(p['blade']['guard'],p['blade']['tip'])]
                measures.append(m)
            for side,png in zip((1024,2048),paths):
                im=read(png)
                assert im.shape==(side*3//4,side,4) and im.dtype==np.uint8
                a=im[:,:,3].copy()
                x,y=np.rint(np.linspace(hand,tip,304)[2:-2]*(side/2048)).astype(int).T
                gaps=int((cv.dilate(a,np.ones((3,3),np.uint8))[y,x]<8).sum())
                frag=int(cv.connectedComponents((a>0).astype(np.uint8),connectivity=8)[0])-2
                edge=int(any(s.any() for s in (a[0],a[-1],a[:,0],a[:,-1])))
                feet=contacts(a) if side==2048 else ['']*6
                metrics=[round(v,4) for v in m] if m else ['']*3
                w.writerow([key,side,gaps,frag,edge,*feet,*metrics])
                if side==2048:
                    assert feet==[761.,1347.5,1031.,1340.5,969.,1334.5], (key,feet)
                assert (gaps,frag,edge)==(0,0,0),(key,side,gaps,frag,edge)
    return [[round(float(min(v)),4),round(float(max(v)),4)] for v in zip(*measures)]


def signature(frame):
    return cv.resize(cv.cvtColor(frame,cv.COLOR_BGR2GRAY),(256,192),interpolation=cv.INTER_AREA)


def png_signature(key):
    im=read(db[key][1][0])
    a=im[:,:,3,None].astype(np.float32)/255.
    return signature(np.rint(im[:,:,:3]*a+[71,50,41]*(1-a)).astype(np.uint8))


def decoded(name,keys,lib):
    order=[k for k in keys for _ in range(1 if name=='idle' else db[k][0]['ticks'])]
    cap=cv.VideoCapture(str(review/(name+'.mp4')))
    assert cap.isOpened()
    wrong=[]
    err=[]
    for i,k in enumerate(order):
        ok,rgb=cap.read()
        assert ok,(name,i)
        sig=signature(rgb)
        # Compare local temporal alternatives only. The four duplicate ticks
        # of each idle exposure are intentional and share the same key.
        candidates=set(order[max(0,i-5):i+6])
        scores={q:cv.norm(sig,lib[q],cv.NORM_L1)/sig.size for q in candidates}
        best=min(scores,key=scores.get)
        if best!=k:
            wrong.append([i,k,best,round(scores[k]-scores[best],4)])
        err.append(scores[k])
    assert not cap.read()[0]
    cap.release()
    return dict(ticks=len(order),mismatches=wrong,max_mae=round(max(err),4))


def transitions():
    by_phase={}
    with (review/'exposures.csv').open() as stream:
        for row in csv.DictReader(stream):
            by_phase.setdefault(row['phase'],[]).append(row)
    summary={}
    for p,rows in by_phase.items():
        assert len([r for r in rows if r['source']=='a030'])==1
        t=lambda key:next(int(r['tick']) for r in rows if r['source']==key)
        start=t('a001')-6
        assert (t('a030')-start,t('out_07')+1-start)==(35,93)
        after=next(i for i,r in enumerate(rows) if r['source']=='out_01')
        release=rows[after:after+8]
        assert release[-1]['source']=='i001'
        result={}
        for name in ('hand_step','tip_step'):
            distances=[float(r[name]) for r in release]
            assert all(a>b>0 for a,b in zip(distances,distances[1:])),(name,distances)
            result[name]=distances
        result['hit_ms']=round(35000/96,3)
        result['return_ms']=968.75
        summary[p]=result
    return summary


if __name__=='__main__':
    geo=inspect()
    print('geometry',geo,flush=True)
    phases=transitions()
    refs={k:png_signature(k) for k in db}
    pre,mid,post=cut(1,49)
    chain=cut(32,64)[0][-25:]+cut(32,64)[1]+['i001']+mid+post[:25]
    videos={n:decoded(n,keys,refs) for n,keys in [('normal',pre+mid+post),('half',pre+mid+post),('chain',chain),('idle',['i%03d'%i for i in range(1,97)])]}
    report=dict(checked_files=len(db)*2,bridge_ranges=geo,phases=phases,video=videos)
    (review/'checks.json').write_text(json.dumps(report,indent=2)+'\n')
    print(videos)
    assert not any(v['mismatches'] for v in videos.values())
