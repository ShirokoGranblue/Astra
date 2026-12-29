"""Validate v006 alpha, pose, sleeve lighting and material stability against v005."""
import argparse, hashlib, runpy, csv
from pathlib import Path
import cv2 as cv
import numpy as np

base = Path(__file__).resolve().parents[1]
d = base.parents[4] / 'docs/review/trial/s1'
previous = runpy.run_path(str(base / 'v005/check.py'))
static = previous['static']
with (d/'v008/checks.csv').open(encoding='utf-8-sig', newline='') as f:
    reader = csv.DictReader(f)
    columns = reader.fieldnames
    old_data = {(int(row['frame']),row['size']):row for row in reader}
poses = {i:old_data[i,'2048x1536'] for i in range(72)}

# Sample in the rotating sword basis. Median channel values estimate material
# colour and include natural variations in the amount of lit and shaded fabric.
def mats(im,i):
    p=poses[i]
    X,Y,a=[float(p[k]) for k in ['guard_x','guard_y','angle_above_left_deg']]
    a=np.deg2rad(a)
    y,x=np.mgrid[415:945,450:860]
    B,G,R,A=im[415:945,450:860].astype('int16').transpose(2,0,1)
    U=(x-X)*np.cos(a)+(y-Y)*np.sin(a)
    V=(y-Y)*np.cos(a)-(x-X)*np.sin(a)
    glove=(R<116)&(G<105)&(B<129)&(B-R<28)&(U>35)&(U<140)&(abs(V)>8)&(abs(V)<53)
    fingers=(R>230)&(R-G>17)&(G-B>0)&(G-B<31)&(G<236)&(20<U)&(U<82)&(-32<V)&(V<36)
    sleeve=(R>223)&(R-G>=2)&(R-G<21)&(B-G>0)&(B-G<20)&(702<x)&(x<830)&(596<=y)&(y<667)
    pixels=np.stack((R,G,B),axis=-1)
    cuff=((U>88)&(U<164)&(V< -7)&(V>-58) if i<=36 else (x>761)&(x<791)&(y>634)&(y<683) if i in [37,38] else (U>81)&(U<165)&(V>12)&(V<96))
    gold=cuff&(R>224)&(R-B>46)&(G-B>30)
    ivory=cuff&(R>224)&(R-G<19)&(B>220)&(B-G>-2)
    return [pixels[m&(A>=225)] for m in (glove,fingers,gold,ivory,sleeve)]

def run(write):
    idle={size:static['decode'](static['reference'](0,size).read_bytes(),q)
          for size,q in static['SIZES'].items()}
    checks, tones, problems, signatures = [], [], [], set()
    max_pendant_delta = [0.,0.]
    for n in range(72):
        for size, q in static['SIZES'].items():
            f=static['filename'](n,size)
            old=(base/'v005/canvas'/f).read_bytes()
            data=(base/'v006/canvas'/f).read_bytes()
            ref=old_data[n,size]
            assert hashlib.sha256(old).hexdigest()==ref['sha256']
            info,sig=static['measure'](data,size,idle[size])
            for key,value in info.items():
                # The colour threshold includes partially covered pixels where
                # the jewel crosses the now lighter sleeve. Also verify alignment
                # by matching the complete jewel, independently of this threshold.
                if key in ('pendant_x','pendant_y'):
                    continue
                if str(value)!=ref[key]:
                    problems.append((f,key,value,ref[key]))
            if sig in signatures:
                problems.append((f,'duplicate'))
            signatures.add(sig)
            src=static['decode'](old,q)
            now=static['decode'](data,q)
            x0,y0=(float(ref[t]) for t in ('pendant_x','pendant_y'))
            dp=np.hypot(x0-info['pendant_x'],y0-info['pendant_y'])
            max_pendant_delta[q-1]=max(dp,max_pendant_delta[q-1])
            x0,y0=round(x0),round(y0)
            w0,h0=16//q,34//q
            patch=src[y0-h0:y0+h0,x0-w0:x0+w0,:3]
            area=now[y0-h0-3:y0+h0+3,x0-w0-3:x0+w0+3,:3]
            _,corr,_,peak=cv.minMaxLoc(cv.matchTemplate(area,patch,cv.TM_CCOEFF_NORMED))
            if dp>.125 or peak!=(3,3) or corr<.97:
                problems.append((f,'pendant alignment',dp,corr,peak))
            if not np.array_equal(src[:,:,3],now[:,:,3]):
                problems.append((f,'alpha'))
            changed=np.any(src!=now,axis=2)
            x,y,w,h=cv.boundingRect(changed.view(np.uint8))
            if x<580//q or x+w>858//q or y<435//q or y+h>882//q or not w:
                problems.append((f,'bounds',x,y,x+w,y+h))
            checks.append(dict(frame=f'{n:04d}',size=size,**info,static_status='review',
                           reference_bytes_equal=int(data==old),
                           sha256=hashlib.sha256(data).hexdigest(),duplicate_alpha8_of=''))
            if q!=1:
                continue
            tone={'frame':f'{n:04d}'}
            for tag,art in (('before',src),('after',now)):
                for k,arr in zip(('glove','hand','gold','ivory','sleeve'),mats(art,n)):
                    assert len(arr)>0
                    for channel,v in zip('RGB',np.rint(np.median(arr,axis=0)).astype(int)):
                        tone[f'{tag}_{k}_{channel}']=int(v)
                    tone[f'{tag}_{k}_samples']=len(arr)
                if 33<=n<=41:
                    for k,v in previous['landmarks'](art).items():
                        tone[tag+'_'+k]=v
            tones.append(tone)
            if n==37:
                for tag,art in (('before',src),('after',now)):
                    stripe=art[653:674,825,2]
                    print('Elbow shadow red',tag,int(stripe.min()),int(stripe.max()))
                if np.ptp(now[653:674,825,2])>2:
                    problems.append((n,'elbow shadow'))
    for k in ['glove','gold','hand','ivory','sleeve']:
        for a,b in [(33,45),(0,71)]:
            peak=[]
            for tag in ['before','after']:
                cols=np.array([[t[f'{tag}_{k}_{c}'] for c in 'RGB'] for t in tones[a:b+1]])
                peak.append(int(np.abs(np.diff(cols,axis=0)).max()))
            print(k,a,b,peak)
            if peak[1] > (10 if k=='gold' else 7):
                problems.append((k,'material jump',peak[1]))
    for k in ['left_x','right_x','center_x','width','elbow_y']:
        pos=[t['after_'+k] for t in tones[33:42]]
        before=[t['before_'+k] for t in tones[33:42]]
        delta=max(abs(a-b) for a,b in zip(pos,before))
        step=max(abs(a-b) for a,b in zip(pos,pos[1:]))
        print(k,'difference vs v005',delta,'max step',step)
        if delta>1 or step>3:
            problems.append((k,'pose changed'))
    print('Peak pendant colour centroid difference',max_pendant_delta)
    print(len(checks),'files checked, failures',len(problems),problems[:8])
    if problems:
        return 1
    if write:
        dest=d/'v009'
        dest.mkdir(exist_ok=True,parents=True)
        for name,fields,items in [('checks.csv',columns,checks),('color.csv',list(tones[37]),tones)]:
            with (dest/name).open('x',newline='',encoding='utf-8') as fh:
                writer=csv.DictWriter(fh,fieldnames=fields)
                writer.writeheader()
                writer.writerows(items)
    return 0

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--dry-run',action='store_true')
    raise SystemExit(run(not parser.parse_args().dry_run))
