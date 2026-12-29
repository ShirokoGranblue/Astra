"""Read-only audit of S4 art and encoded proofs. CSV files are created once."""
from pathlib import Path
from hashlib import sha256
from math import dist
import cv2 as cv
import numpy as np
import csv, io, json, subprocess

here=Path(__file__).resolve().parent
shot=here.parents[2]
root=shot.parents[2]
doc=root/'docs/review/trial/s4/v008'
review=shot/'review/s04_t01_v006'
raw=shot/'raw/s04_t01'
cv.setNumThreads(2)

def save(name,data):
    text=io.StringIO(newline='')
    w=csv.DictWriter(text,fieldnames=list(data[0]))
    w.writeheader()
    w.writerows(data)
    b=text.getvalue().encode()
    p=doc/name
    if p.exists():
        assert p.read_bytes()==b, 'Different results, keep old audit and investigate: '+name
    else:
        with p.open('xb') as f:f.write(b)

def rows(p):
    with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def hashfile(path):
    return sha256(path.read_bytes()).hexdigest()
def short(path):
    return path.relative_to(root).as_posix()
def decode(b):
    return cv.imdecode(np.frombuffer(b,np.uint8),cv.IMREAD_UNCHANGED)
def contact(a,s,left,right):
    region=a[630*s:705*s,left*s:right*s]>=128
    y=np.flatnonzero(region.any(axis=1))[-1]
    x=np.flatnonzero(region[y])
    assert np.all(np.diff(x)==1) and x[0]>0 and x[-1]<region.shape[1]-1
    return float(left+(x[0]+x[-1]+1)/(2*s)),float(630+(y+.5)/s)
def feet(a,s):
    return {k:contact(a,s,l,r) for k,l,r in [('R',345,405),('L',493,545),('heel_L',464,492)]}
def area(img,w,h):
    return cv.resize(img,(w,h),interpolation=cv.INTER_AREA)
def composite(img):
    a=img[:,:,3:].astype(np.uint16)
    return ((img[:,:,:3]*a+(255-a)*np.array([71,50,41],np.uint16)+127)//255).astype(np.uint8)

def audit():
    source=rows(doc.parent/'v003/source.csv')
    keys={k['key']:k for k in rows(shot/'pick/attack_3_v011_key_selection.csv')}
    assert len(source)==len(list(raw.glob('src_*.png')))==72
    assert len(list((here/'canvas').glob('*.png')))==144
    assert hashfile(shot/'takes/s04_t01.mp4')=='469c9f00d8fea00344bd9758aef4de26c34e3c12f50adff5875a11089aa1ac56'
    ref={s:feet(decode((root/keys['K13'][f'art_{s*1024}']).read_bytes())[:,:,3],s) for s in (1,2)}
    previous,checks,sel,normal,wrist,left={2:ref[2],1:ref[1]},[],[],[],[],[]
    for n,t in enumerate(source):
        i=f'{n:04}'
        rawpath=raw/f'src_{i}.png'
        assert t['source']==i and hashfile(rawpath)==t['png_sha256'] and abs(float(t['pts'])-n/24)<1e-6
        left.append(area(decode(rawpath.read_bytes())[:,240:1680],256,192))
        tr=here/f'tracks/{i}.json'
        p=json.loads(tr.read_bytes())
        assert p['n']==n
        blade=p['blade']
        refkey={0:'K09',19:'K10',38:'K11',51:'K12',71:'K13'}.get(n,'')
        row=dict(frame=i,pts=t['pts'],body_phase=round(p['phase'],4),grip_phase=round(p['swordN'],4),source=short(rawpath),method=p['source'],pose_guide=refkey,
            pose_version=keys[refkey]['version'] if refkey else '',controls=short(tr))
        for s,k in [(2,'hi'),(1,'lo')]:
            w,h=1024*s,768*s
            path=here/f'canvas/astra_S4_src_{i}_v006_{w}x{h}.png'
            b=path.read_bytes()
            assert b[24:26]==bytes([8,6]) and b'sRGB' in b[:100],path
            assert sha256(b).hexdigest()==p[k]
            row[f'png_{w}']=short(path)
            row[f'sha256_{w}']=p[k]
            before=here.parent/f'v007/canvas/astra_S4_src_{i}_v005_{w}x{h}.png'
            prev_sha=hashfile(before)
            assert prev_sha==json.loads((here.parent/f'v007/tracks/{i}.json').read_bytes())[k] and p[k]!=prev_sha
            row[f'previous_{w}']=short(before)
            row[f'previous_sha256_{w}']=prev_sha
            if n==71:
                assert b!=(root/keys[refkey][f'art_{w}']).read_bytes()
            img=decode(b)
            assert img.shape==(h,w,4) and img.dtype==np.uint8
            a=img[:,:,3]
            mask=(a>=8).astype(np.uint8)
            _,_,st,_=cv.connectedComponentsWithStats(mask,connectivity=8)
            areas=sorted(st[1:,4],reverse=True)
            x,y,mw,mh=cv.boundingRect(mask)
            # The entire take uses freshly rasterised cels including 0071.
            assert a.max()==255 and p['source']=='drawn' and a.min()==0 and x*y*(w-x-mw)*(h-y-mh)>0, path
            r=dict(frame=i,width=w,max_alpha=int(a.max()),left=x/s,top=y/s,right=(w-x-mw)/s,bottom=(h-y-mh)/s,
                   components8=len(areas),other_pixels8=sum(map(int,areas[1:])))
            now=feet(a,s)
            for name,(u,v) in now.items():
                r.update({name+'_x':u,name+'_y':v,'A_'+name:round(dist((u,v),ref[s][name]),4),
                   'prev_'+name:round(dist((u,v),previous[s][name]),4) if n else 0.0})
            previous[s]=now
            tip=np.array(blade['tip'])/2
            guard=np.array(blade.get('guard',blade['stone']))/2
            track=(np.linspace(guard,tip,300)*s).astype(int)
            tx,ty=track[-1]
            r.update(chin_y=round(p['head'][1]/2,3),arm1=round(dist(p['shoulder'],p['elbow'])/2,3),
                arm2=round(dist(p['elbow'],p['fist'])/2,3),angle=blade['angle'],depth=blade.get('depth',''),
                G_type='guard' if 'guard' in blade else 'blue_stone',GT=round(dist(guard,tip),3),
                tip_x=round(tip[0],3),tip_y=round(tip[1],3),tip_clearance=round(672-tip[1],3),
                tip_a=int(a[ty-2*s:ty+2*s+1,tx-2*s:tx+2*s+1].max()),
                axis_near_alpha8=int(np.count_nonzero(cv.dilate(mask,np.ones((3,3),np.uint8))[track[:,1],track[:,0]])))
            checks.append(r)
            if s==2:
                flat=composite(img)
                normal.append(area(flat,256,192))
                wrist.append(area(flat[594:1106,565:1229],332,256))
        row['source_sha256']=t['png_sha256']
        sel.append(row)
    for w in [1024,2048]:
        group=[x for x in checks if x['width']==w]
        assert len(set(x[f'sha256_{w}'] for x in sel))==72
        print(w)
        for key in ('left','top','right','bottom','components8','other_pixels8','A_R','A_L','A_heel_L','prev_R','prev_L','prev_heel_L','chin_y','arm1','arm2','tip_clearance','tip_a','axis_near_alpha8'):
            data=np.array([x[key] for x in group])
            print(key,'min',data.min(),data.argmin(),'max',data.max(),data.argmax())
        for name in ('R','L','heel_L'):
            print(name,sorted(set((x[name+'_x'],x[name+'_y']) for x in group)))
    for row in checks:
        assert row['components8']==1 and row['other_pixels8']==0, row
        assert row['tip_clearance']>0 and row['tip_a']>0 and row['axis_near_alpha8']==300,row
        assert max(row['prev_'+k] for k in ('R','L','heel_L'))==0, row
    save('checks.csv',checks)
    save('selection.csv',sel)
    return np.stack(normal),np.stack(wrist),np.stack(left)

def preview(normal,wrist,left):
    result=[]
    for name,a,z,repeat,w,h in [('normal',0,72,1,256,192),('half',0,72,2,256,192),
        ('compare',0,72,2,512,192),('wrist',31,58,4,332,256)]:
        path=review/(name+'.mp4')
        info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(path)]))['streams']
        assert len(info)==1 and info[0]['avg_frame_rate']=='24/1' and abs(float(info[0]['duration'])-(z-a)*repeat/24)<1e-5
        video=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-vf',f'scale={w}:{h}:flags=area','-fps_mode','passthrough','-pix_fmt','bgr24','-f','rawvideo','-'])
        frames=np.frombuffer(video,np.uint8).reshape(-1,h,w,3)
        assert len(frames)==(z-a)*repeat
        for side,actual,ref in ([('left',frames[:,:,:256],left),('right',frames[:,:,256:],normal)] if name=='compare' else [('main',frames,wrist if name=='wrist' else normal)]):
            # Same spatial crop for pixel comparisons. Omit timecode and labels.
            y0,y1=(17,h) if name=='wrist' else (16,170) if name=='compare' else (0,h)
            if name=='normal':clean=frames
            for j,f in enumerate(actual):
                n=a+j//repeat
                crop=f[y0:y1]
                def err(i):
                    return round(float(cv.absdiff(crop,ref[i,y0:y1]).mean()),5)
                e=err(n)
                near=min(range(max(n-2,a),min(n+3,z)),key=err)
                result.append(dict(file=name,side=side,index=j,expected=n,mae=e,closest_local=near,
                    extra_mae=round(e-err(near),5),normal_mae=round(float(cv.absdiff(crop,clean[n,y0:y1]).mean()),5) if name=='half' else ''))
            sub=result[-len(actual):]
            print(name,side,len(actual),'max error',max(r['mae'] for r in sub),'wrong neighbors',[(r['index'],r['expected'],r['closest_local'],r['extra_mae']) for r in sub if r['extra_mae']>.002][:10])
    save('playback.csv',result)

if __name__=='__main__':
    preview(*audit())
