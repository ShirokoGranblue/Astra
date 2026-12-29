"""Validate the local cuff replacement against the 72-frame v008 export."""
from pathlib import Path
from hashlib import sha256
import runpy
import csv
import numpy as np

base = Path(__file__).resolve().parent
reports = base.parents[5]/'docs/review/trial/s1'
qa = runpy.run_path(str(base.parent/'v007/check.py'))
static = qa['STATIC']


def rows(id):
    with (reports/id/'checks.csv').open(encoding='utf-8-sig', newline='') as f:
        return {(int(r['frame']),r['size']):r for r in csv.DictReader(f)}


def count_gold(picture, q):
    # Fixed patch on the elbow side of the pommel. Excludes the star.
    b,g,r,a = picture[636//q:682//q,768//q:790//q].astype(np.int16).transpose(2,0,1)
    return int(np.sum((r-b>=48)&(g>b+7)&(r>169)&(a>127)))


def scope(n):
    y,x=np.ogrid[:1536,:2048]
    if n==37:
        strip=(x>=723)&(x<744)&(y>=640)&(y<=646)
        cuff=(x>=756)&(x<790)&(y>=635)&(y<683)
        cuff &= (x>=762)|(y<649)|(y>=669)
    else:
        strip=False
        cuff=(x>=749)&(x<787)&(y>=635)&(y<682)
        cuff &= (x>=759)|(y>=665)
        cuff &= (x>=756)|(y>=670)
    return strip|cuff


def main():
    v6=rows('v009')
    v8=rows('v011')
    verified=[]
    samples=[]
    assert len(v8)==144
    for (n,size),original in v8.items():
        q=qa['SIZES'][size]
        file=static['filename'](n,size)
        a=(base.parent/'v008/canvas'/file).read_bytes()
        b=(base/'canvas'/file).read_bytes()
        assert sha256(a).hexdigest()==original['sha256']
        if n not in (37,38):
            assert a==b,file
            entry=original.copy()
            entry['static_status']='inherited_v007' if 30<=n<=45 else 'inherited_v008'
            entry['reference_bytes_equal']=1
        else:
            old=static['decode'](a,q)
            new=static['decode'](b,q)
            assert np.array_equal(old[:,:,3],new[:,:,3]),file
            changed=np.any(old!=new,axis=2)
            target=scope(n)
            mask=np.fromfile(base.parent/'v007/lock'/f'{n:04d}.a8',np.uint8).reshape(1536,2048)
            valid=target & (mask>0)
            if q==2:
                valid=valid.reshape(768,2,1024,2).any(axis=(1,3))
            outside=int(np.count_nonzero(changed & ~valid))
            assert not outside,(file,outside,np.nonzero(changed&~valid))
            mask[target]=0
            idle=static['decode'](static['reference'](0,size).read_bytes(),q)
            entry,_,flags=qa['check'](base/'canvas',n,size,q,idle,v6[n,size],mask)
            assert not flags,(file,flags)
            for key in ('tip_x','tip_y','guard_x','guard_y','pendant_x','pendant_y','GT','R_x','R_y','L_x','L_y','horn_hair_gap_px'):
                assert float(entry[key])==float(original[key]),(file,key)
            entry['static_status']='cuff_v009'
            entry['reference_bytes_equal']=0
            y,x=np.nonzero(changed)
            assert count_gold(new,q)==0 and count_gold(old,q)>75
            sample=dict(frame=f'{n:04d}',size=size,changed=len(x),outside=outside,
                        xmin=int(x.min()),ymin=int(y.min()),xmax=int(x.max()),ymax=int(y.max()),
                        alpha_changes=0,old_excess_gold=count_gold(old,q),new_excess_gold=count_gold(new,q))
            print(sample)
            samples.append(sample)
        verified.append(entry)
    assert len(samples)==4 and len(set(r['sha256'] for r in verified))==144
    for name,items in [('checks',verified),('cuff',samples)]:
        with (reports/'v012'/f'{name}.csv').open('x',encoding='utf8',newline='') as f:
            w=csv.DictWriter(f,fieldnames=list(items[0]))
            w.writeheader()
            w.writerows(items)
    print('144 files verified, 140 exact matches, 4 local colour passes, alpha unchanged')


if __name__=='__main__':
    main()
