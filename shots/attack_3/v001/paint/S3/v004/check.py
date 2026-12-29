"""Read-only checks of the source, animation cels and encoded review films."""
from pathlib import Path
import hashlib, subprocess, cv2 as cv, numpy as np, json, csv, io
D=Path(__file__).resolve().parent
base=D.parents[2]
root=D.parents[5]
raw=base/'raw/s03_t02'
film=base/'takes/s03_t02.mp4'
show=base/'review/s03_body_v004'
out=root/'docs/review/trial/s3/v005'
cv.setNumThreads(1)
def sha(data):
    return hashlib.sha256(data).hexdigest()
def frames(file):
    result=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(file),'-map','0:v:0','-fps_mode','passthrough','-pix_fmt','rgb24','-f','framehash','-hash','sha256','pipe:1'],text=True)
    return [l.split(',')[-1].strip() for l in result.splitlines() if not l.startswith('#')]
def write(name,rows):
    f=io.StringIO(newline='')
    w=csv.DictWriter(f,fieldnames=rows[0])
    w.writeheader()
    w.writerows(rows)
    data=f.getvalue().encode('utf-8-sig')
    dest=out/name
    if dest.exists():assert dest.read_bytes()==data,name
    else:
        with dest.open('xb') as m:m.write(data)
def read(buf):
    return cv.imdecode(np.frombuffer(buf,np.uint8),-1)
def run(file):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=width,height,avg_frame_rate,duration,nb_read_frames','-of','json',str(file)]))['streams'][0]
assert sha(film.read_bytes())=='aae9c937ee82b065503c5fabd8a633e54bc29d99979321220148af2ea1827665'
assert sha((base/'pick/attack_3_v011_key_selection.csv').read_bytes())=='ae09fa16e7c37ba26ebe07668949e69e8f7b036bb7535525e955207e3a707ba3'
t=[float(x.split(',')[0]) for x in (raw/'timestamps.csv').read_text().splitlines() if x.strip()]
assert len(t)==72 and np.max(np.abs(np.array(t)-np.arange(72)/24))<.000001
src=frames(film)
assert len(src)==72 and frames(raw/'src_%04d.png')==src and len(list(raw.glob('src_*.png')))==72
print('72 source frames match RGB and timestamps',flush=True)

poses=[json.loads((D/f'tracks/{i:04d}.json').read_bytes()) for i in range(72)]
assert len(list((D/'canvas').glob('*.png')))==144
rows,files,hashes=[],[],set()
tracking=list(csv.DictReader((out/'source.csv').open(encoding='utf8')))
assert len(tracking)==72
for n,p in enumerate(poses):
    before=json.loads((D.parent/f'v003/tracks/{n:04d}.json').read_bytes())
    assert before.pop('origin')=='S3 v003' and p['origin']=='S3 v004'
    prior=np.array(before.pop('collar'))
    assert before=={k:v for k,v in p.items() if k not in ('origin','collar')},n
    assert np.linalg.norm(np.subtract(p['collar'],prior))<12 and p['collar'][1]<prior[1]
    b=p['blade']
    assert p['n']==n and max(p['dust'])<20 and len(p['wingPair'])==2
    raw_file=raw/f'src_{n:04d}.png'
    assert tracking[n]['png_sha256']==sha(raw_file.read_bytes()) and tracking[n]['rgb_sha256']==src[n]
    data=dict(n=f'{n:04d}',pts=f'{t[n]:.6f}',source=raw_file.name,raw_rgb_sha256=src[n],origin='S3_v004')
    for q in [1,2]:
        h,w=1536//q,2048//q
        f=D/'canvas'/f'astra_S3_src_{n:04d}_v004_{w}x{h}.png'
        buf=f.read_bytes()
        digest=sha(buf)
        assert digest not in hashes
        hashes.add(digest)
        data['file_'+str(w)]=f.name
        data['sha256_'+str(w)]=digest
        assert buf[24:26]==bytes([8,6]) and buf.count(b'sRGB')==1
        pic=read(buf)
        assert pic.shape==(h,w,4)
        ref=read((D.parent/'v003/canvas'/f.name.replace('_v004_', '_v003_')).read_bytes())
        diff=cv.absdiff(pic,ref)
        mask=diff.reshape(h,w,4).view(np.uint32).reshape(h,w)!=0
        bounds=cv.boundingRect(mask.view(np.uint8))
        x0,y0,dx,dy=bounds
        cx,cy=p['chin']
        assert dx>0 and dy>0 and x0*q>=cx-172 and (x0+dx)*q<=cx+38 and y0*q>=cy-83 and (y0+dy)*q<=cy+120,(n,q,bounds,p['chin'])
        # Keep both eyes and the entire lower body, including v003's stockings.
        # Sample the eye centres in the rotated face. The lighter cheek
        # strand passes through the outer corners of the larger head box.
        theta=p['theta']
        for ex,ey in ((-16,-49),(18,-42)):
            u=int((cx+np.cos(theta)*ex-np.sin(theta)*ey)/q)
            v=int((cy+np.sin(theta)*ex+np.cos(theta)*ey)/q)
            peak=diff[v-4//q:v+4//q+1,u-6//q:u+6//q+1].max()
            assert peak<=2,(n,q,u,v,peak)
        assert not mask[720//q:,:].any(),(n,q)
        a=pic[:,:,3].copy()
        assert not np.any(cv.bitwise_and(pic[:,:,:3],pic[:,:,:3],mask=cv.compare(a,0,cv.CMP_EQ)))
        x,y,b,c=cv.boundingRect(a)
        edge=min(x,y,w-x-b,h-y-c)
        comp=cv.connectedComponents(np.uint8(a>0),connectivity=8)[0]-1
        core=cv.connectedComponents(np.uint8(a>=8),connectivity=8)[0]-1
        assert comp==core==1 and edge>=16,(n,q,edge,comp,core)
        def foot(i,j):
            yy,xx=np.nonzero(a[1288//q:1380//q,i//q:j//q]>=128)
            xx=xx[yy==yy.max()]
            return (float((xx.min()+xx.max()+1)/2+i//q),float(yy.max()+1288//q+.5))
        rx,ry=foot(698,844)
        lx,ly=foot(998,1078)
        assert (rx,ry,lx,ly)==((761.,1347.5,1031.,1340.5) if q==1 else (380.5,673.5,515.,670.5)),(n,q,rx,ry,lx,ly)
        margin=min(x*q-260,y*q-252,1796-(x+b)*q,1404-(y+c)*q)
        assert margin>0,(n,q,margin)
        b=p['blade']
        g=np.array(b['guard'])/q
        tip=np.array(b['tip'])/q
        d=(tip-g)/np.linalg.norm(tip-g)
        rads=np.deg2rad(b['axis'])
        axis=np.array([np.cos(rads),-np.sin(rads)])
        def blue(t):
            x,y=np.floor(t).astype(int)
            r=14//q
            B,G,R,A=cv.split(pic[y-r:y+r+1,x-r:x+r+1].astype(np.int16))
            return int(((B-R>80)&(B>156)&(B-G>20)&(A>128)).sum())
        start=blue(g)
        jewel=blue(np.array(b['crystal'])/q)
        xy=np.floor(tip-np.arange(22,506,.5)[:,None]*axis/q).astype(int)
        minimum=int(a[xy[:,1],xy[:,0]].min())
        x0,y0=np.floor(tip).astype(int)-9
        yy,xx=np.where(a[y0:y0+19,x0:x0+19]>=128)
        xy=np.column_stack((xx+x0+.5,yy+y0+.5))
        lengths=(xy-g)@d
        tx,ty=xy[lengths.argmax()]
        length=round(float(lengths.max()),3)
        assert abs(length-548/q)<=4 and minimum>=100 and start and jewel,(n,q,minimum,start,jewel,length)
        def reach(j1,j2):
            return np.linalg.norm(np.array(j1)-j2)
        fist=np.array(b['fist'])/q
        butt=np.array(b['pommel'])/q
        grip=np.floor(np.linspace(butt,g,256)).astype(int)
        grip_min=int(a[grip[:,1],grip[:,0]].min())
        assert grip_min>100,(n,q,grip_min)
        r=dict(n=f'{n:04}',width=w,edge=edge,view_margin_master=margin,components=comp,core=core,Rx=rx,Ry=ry,Lx=lx,Ly=ly,tip_x=tx,tip_y=ty,guard_x_model=round(g[0],3),guard_y_model=round(g[1],3),guard_blue=start,drop_blue=jewel,blade_axis_min_alpha=minimum,grip_axis_min_alpha=grip_min,length=length,roll_model=b['roll'],angle_model=b['angle'],axis_model=b['axis'])
        for key,v in [(k,p[k]) for k in ('chin','crown','shoulder','elbow','buckle','knee','farKnee','hem','train','upperWingTip','lowerWingTip')]+[(k,b[k]) for k in ('wrist','fist','pommel','tip','crystal')]+[('tail',p['tail']['tip'])]:
            r[key+'_x_model'],r[key+'_y_model']=[round(i/q,3) for i in v]
        for key,j1,j2 in [('upper_arm',p['shoulder'],p['elbow']),('forearm',p['elbow'],b['wrist']),('crown_chin',p['crown'],p['chin']),('shoulder_to_belt',p['shoulder'],p['buckle'])]:
            r[key+'_model']=round(float(reach(j1,j2))/q,3)
        for side in ('near','far'):
            m=p['wingPair'][side]
            for k in ('root','knuckle','tip'):
                assert len(m[k])==2
                r[side+'_'+k+'_x_model'],r[side+'_'+k+'_y_model']=[round(z/q,3) for z in m[k]]
            x0,y0=np.floor(np.array(m['tip'])/q).astype(int)
            assert a[y0-5:y0+6,x0-5:x0+6].max()>0,(n,side,x0,y0)
        r['dust_removed']=p['dust'][q-1]
        r.update(changed_pixels=int(mask.sum()),edit_left=x0,edit_top=y0,edit_width=dx,edit_height=dy)
        rows.append(r)
    files.append(data)
for w in [2048,1024]:
    rr=[r for r in rows if r['width']==w]
    print(w,{k:(float(min(r[k] for r in rr)),float(max(r[k] for r in rr))) for k in ['edge','view_margin_master','length','blade_axis_min_alpha','grip_axis_min_alpha','guard_blue','drop_blue','crown_chin_model','upper_arm_model','forearm_model','shoulder_to_belt_model']},flush=True)
positions=np.array([[p['blade'][key][1] for key in ('tip','guard','fist')] for p in poses])
assert (np.diff(positions[:14],axis=0)>0).all()
print('tip, guard, fist stop Y ranges',np.ptp(positions[13:],axis=0))
assert np.ptp(positions[13:],axis=0).max()<1.1
movies=[]
for file,count,w,h in [(film,72,1920,1080),(show/'original.mp4',72,2048,1536),(show/'neck.mp4',72,960,720),(show/'legs.mp4',72,960,720),(show/'arm.mp4',72,960,720),(show/'change.mp4',72,1920,720),(show/'compare.mp4',72,1920,720),(show/'join.mp4',96,2048,1536),(show/'half.mp4',144,2048,1536),(show/'grip.mp4',72,960,720),(show/'review.mp4',72,1280,960)]:
    item=run(file)
    assert (int(item['nb_read_frames']),item['avg_frame_rate'],item['width'],item['height'])==(count,'24/1',w,h) and abs(float(item['duration'])-count/24)<.00001,item
    print(file.name,item,flush=True)
    if file!=film:
        assert not subprocess.check_output(['ffprobe','-v','error','-select_streams','a','-show_entries','stream=index','-of','csv=p=0',str(file)]).strip()
    movies.append(dict(name=file.name,**item,sha256=sha(file.read_bytes())))
out.mkdir(parents=True,exist_ok=True)
write('checks.csv',rows)
write('selection.csv',files)
write('movies.csv',movies)
