"""Read-only checks of the source, animation cels and encoded review films."""
from pathlib import Path
import hashlib, subprocess, cv2 as cv, numpy as np, json, csv, io
D=Path(__file__).resolve().parent
base=D.parents[2]
root=D.parents[5]
raw=base/'raw/s02_t04'
film=base/'takes/s02_t04.mp4'
show=base/'review/s02_body_v009'
out=root/'docs/review/trial/s2/v012'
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
assert sha(film.read_bytes())=='1f34501bebb2c64c1f58f0f8b69c0a032af62c3a8c988c62b7d3116c67c799e8'
assert sha((base/'pick/attack_3_v011_key_selection.csv').read_bytes())=='ae09fa16e7c37ba26ebe07668949e69e8f7b036bb7535525e955207e3a707ba3'
t=[float(x.split(',')[0]) for x in (raw/'timestamps.csv').read_text().splitlines() if x.strip()]
assert len(t)==72 and np.max(np.abs(np.array(t)-np.arange(72)/24))<.000001
src=frames(film)
assert len(src)==72 and frames(raw/'src_%04d.png')==src and len(list(raw.glob('src_*.png')))==72
print('72 source frames match RGB and timestamps',flush=True)
poses=json.loads((D/'poses.json').read_text())
assert len(poses)==72 and len(list((D/'canvas').glob('*.png')))==144
rows,files,hashes=[],[],set()
clip=[]
for n,p in enumerate(poses):
    assert p['n']==n
    raw_file=raw/f'src_{n:04d}.png'
    shot=read(raw_file.read_bytes())
    assert shot.shape==(1080,1920,3)
    top=shot[0].astype(float)
    count=int((np.abs(top-np.median(top,axis=0)).max(axis=1)>35).sum())
    if count:clip.append(n)
    data=dict(n=f'{n:04d}',pts=f'{t[n]:.6f}',source=raw_file.name,raw_rgb_sha256=src[n],raw_top=count,origin='S1_v009_0071' if n==0 else 'S2_v010')
    for q in [1,2]:
        h,w=1536//q,2048//q
        f=D/'canvas'/f'astra_S2_src_{n:04d}_v001_{w}x{h}.png'
        buf=f.read_bytes()
        if n<3 or n>=40:assert buf==(D.parent/'v009/canvas'/f.name).read_bytes()
        if n==0:assert buf==(D.parents[1]/'S1/v009/canvas'/f'astra_S1_src_0071_v001_{w}x{h}.png').read_bytes()
        digest=sha(buf)
        assert digest not in hashes
        hashes.add(digest)
        data['file_'+str(w)]=f.name
        data['sha256_'+str(w)]=digest
        assert buf[24:26]==bytes([8,6]) and buf.count(b'sRGB')==1
        pic=read(buf)
        assert pic.shape==(h,w,4)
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
        g=np.array([p['gx'],p['gy']])/q
        tip=np.array(p['tip'])/q
        plane=p['plane']
        assert abs(plane**2+p['depth']**2-1)<1e-10
        d=(tip-g)*q/(548*plane)
        assert abs(np.linalg.norm(d)-1)<1e-8
        def blue(t):
            x,y=np.floor(t).astype(int)
            r=14//q
            B,G,R,A=cv.split(pic[y-r:y+r+1,x-r:x+r+1].astype(np.int16))
            return int(((B-R>80)&(B>156)&(B-G>20)&(A>128)).sum())
        start=blue(g)
        jewel=blue(np.array(p['crystal'])/q)
        xy=np.floor(g+np.arange(40,540*plane,.5)[:,None]*d/q).astype(int)
        minimum=int(a[xy[:,1],xy[:,0]].min())
        x0,y0=np.floor(tip).astype(int)-9
        yy,xx=np.where(a[y0:y0+19,x0:x0+19]>=128)
        xy=np.column_stack((xx+x0+.5,yy+y0+.5))
        lengths=(xy-g)@d
        tx,ty=xy[lengths.argmax()]
        length=round(float(lengths.max()),3)
        assert abs(length-548*plane/q)<=3 and minimum>=100 and start and jewel,(n,q,minimum,start,jewel,length)
        r=dict(n=f'{n:04}',width=w,edge=edge,components=comp,core=core,Rx=rx,Ry=ry,Lx=lx,Ly=ly,tip_x=tx,tip_y=ty,guard_x_model=round(g[0],3),guard_y_model=round(g[1],3),guard_blue=start,drop_blue=jewel,blade_axis_min_alpha=minimum,length=length,projection=round(plane,5),length_expected=round(548*plane/q,3),roll_model=round(p['roll'],4),angle_model=round(p['angle'],3),head_dx_model=round(p['head'][0]/q,3),head_dy_model=round(p['head'][1]/q,3))
        rows.append(r)
    files.append(data)
print('raw top',clip)
for w in [2048,1024]:
    rr=[r for r in rows if r['width']==w]
    print(w,{k:(min(r[k] for r in rr),max(r[k] for r in rr)) for k in ['edge','length','blade_axis_min_alpha','guard_blue','drop_blue']},flush=True)
movies=[]
for file,count,w,h in [(film,72,1920,1080),(show/'original.mp4',72,2048,1536),(show/'compare.mp4',72,1920,720),(show/'join.mp4',95,2048,1536),(show/'half.mp4',144,2048,1536),(show/'detail.mp4',72,928,696),(show/'previous.mp4',72,1920,720),(show/'neck.mp4',72,1600,720),(show/'loop.mp4',144,1600,720)]:
    item=run(file)
    assert (int(item['nb_read_frames']),item['avg_frame_rate'],item['width'],item['height'])==(count,'24/1',w,h) and abs(float(item['duration'])-count/24)<.00001,item
    print(file.name,item,flush=True)
    movies.append(dict(name=file.name,**item,sha256=sha(file.read_bytes())))
out.mkdir(parents=True,exist_ok=True)
write('checks.csv',rows)
write('selection.csv',files)
write('movies.csv',movies)
