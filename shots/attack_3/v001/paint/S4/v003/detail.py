"""Inspect the exported transparencies themselves. Units in this file are native pixels."""
from check import here,root,review,doc,decode,rows,save,cv,json,np,hashfile,sha256,subprocess
from zipfile import ZipFile,ZIP_STORED
from math import dist
def blue(img,xy,s,r):
    x,y=np.round(np.array(xy)*s/2).astype(int)
    radius=int(r*s/2)
    b,g,r,a=cv.split(img[y-radius:y+radius+1,x-radius:x+radius+1].astype(np.int16))
    return int(np.count_nonzero((b>r+53)&(b>g+24)&(b>155)&(a>=80)))

def detail():
    seq=rows(doc/'selection.csv')
    out=[]
    for row in seq:
        p=json.loads((root/row['controls']).read_bytes())
        q=p['blade']
        for s in (2,1):
            img=decode((root/row[f'png_{1024*s}']).read_bytes())
            a=img[:,:,3]
            x,y,w,h=cv.boundingRect(a)
            b=img[y:y+h,x:x+w]
            _,_,st,_=cv.connectedComponentsWithStats((b[:,:,3]>0).astype(np.uint8),connectivity=8)
            T=np.array(q['tip'])*s/2
            G=np.array(q.get('guard',q['stone']))*s/2
            U=(T-G)/dist(T,G)
            axis=G+np.arange(20*s,dist(T,G)-5*s,.5).reshape(-1,1)*U
            track=axis.astype(int)
            # Thin near the end. Use pixel centres in a narrow axial corridor.
            ix,iy=np.round(T).astype(int)
            # At 0042 the predicted point is over the dark boot. Alpha alone
            # would identify the sole as a false extension of the blade.
            roi=img[iy-7*s:iy+7*s+1,ix-7*s:ix+7*s+1]
            yy,xx=np.nonzero((roi[:,:,3]>=128)&(roi[:,:,0]>=140)&(roi[:,:,1]>=115)&(roi[:,:,2]>=122))
            pixel=np.stack([xx+ix-7*s+.5,yy+iy-7*s+.5],axis=-1)
            nearby=pixel[abs((pixel-T)@np.array([-U[1],U[0]]))<2*s]
            far=nearby[np.argmax((nearby-G)@U)]
            pixels=img[651*s:678*s,469*s:493*s]
            yy,xx=np.nonzero(pixels[:,:,3]>=128)
            bottom=yy.max()
            col=xx[yy==bottom]
            out.append(dict(frame=row['frame'],width=s*1024,components1=len(st)-1,
                rgb_under_zero=int(np.count_nonzero((a==0)&(img[:,:,:3].max(axis=2)>0))),
                min_margin1=min(x,y,s*1024-x-w,s*768-y-h),
                heel_x=469*s+(col.min()+col.max()+1)/2,heel_y=651*s+bottom+.5,
                heel_bgra_sha256=sha256(pixels.tobytes()).hexdigest(),
                axis_min_a=int(a[track[:,1],track[:,0]].min()),
                blue_guard=blue(img,q['stone'],s,14),blue_drop=blue(img,q['charm'],s,19),
                tip_x=far[0],tip_y=far[1],tip_clearance=672*s-far[1],
                visible_GT=round(float((far-G)@U),3),design_GT=round(dist(G,T),3),
                intended_depth=q.get('depth',''),unprojected_GT=round(dist(G,T)/q['projection'],3) if 'projection' in q else ''))
    for w in (1024,2048):
        data=[r for r in out if r['width']==w]
        print(w,'heel hashes of frames 1-70',len(set(r['heel_bgra_sha256'] for r in data[1:71])))
        for name in ['components1','rgb_under_zero','min_margin1','axis_min_a','blue_guard','blue_drop','tip_clearance','visible_GT','design_GT','heel_x','heel_y']:
            d=np.array([r[name] for r in data])
            print(name,'min',d.min(),d.argmin(),'max',d.max(),d.argmax(),'inside',d[1:71].min(),d[1:71].max())
    save('pixels.csv',out)
    movies=[]
    for path in sorted(review.glob('*.mp4')):
        v=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(path)]))['streams'][0]
        movies.append(dict(file=path.name,width=v['width'],height=v['height'],fps=v['avg_frame_rate'],frames=v['nb_frames'],seconds=v['duration'],sha256=hashfile(path)))
    save('previews.csv',movies)
    archive=doc/'Astra_S4_0000-0071_v003_PNG.zip'
    mapping={f'{w}x{w*3//4}/'+(root/r[f'png_{w}']).name:(root/r[f'png_{w}'],r[f'sha256_{w}']) for w in [2048,1024] for r in seq}
    if not archive.exists():
        with ZipFile(archive,'x',ZIP_STORED) as z:
            for name,(path,digest) in mapping.items():
                assert hashfile(path)==digest
                z.write(path,name)
    with ZipFile(archive,'r') as z:
        assert z.testzip() is None and len(z.namelist())==144 and z.namelist()==list(mapping)
        for name,(_,digest) in mapping.items():assert sha256(z.read(name)).hexdigest()==digest
    print(archive.stat().st_size,hashfile(archive))
if __name__=='__main__':detail()
