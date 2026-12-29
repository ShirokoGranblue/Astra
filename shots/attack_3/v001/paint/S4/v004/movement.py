"""Measure S4 changes in 2048 coordinates. Image tests use final exported PNGs."""
from check import here,shot,doc,decode,save,rows,cv,np,json,dist,hashfile
v3=here.parent/'v003'
def data(path,i):
    r=json.loads((path/f'tracks/{i:04}.json').read_bytes())
    if not i:r['collar']=[1048,649]
    if i==71:r['collar']=[901,509]
    return r
def pix(f,i):
    b=(f/'canvas'/f'astra_S4_src_{i:04}_v00{2 if f==here else 1}_2048x1536.png').read_bytes()
    return decode(b)
def gap(p):
    return p['collar'][1]-p['head'][1]

def audit():
    tracks=rows(here/'wings/w003.csv')
    records=[]
    for i in range(72):
        a,b=data(v3,i),data(here,i)
        row=dict(frame=f'{i:04}',body_phase=round(b['phase'],5),grip_phase=round(b['swordN'],5))
        for ver,folder,now in [('v003',v3,a),('v004',here,b)]:
            prev=data(folder,max(i-1,0))
            for key in ['head','collar','shoulder','fist']:
                row[ver+'_'+key+'_step']=round(dist(now[key],prev[key]),4)
            row[ver+'_tip_step']=round(dist(now['blade']['tip'],prev['blade']['tip']),4)
            row[ver+'_chin_to_clasp_y']=round(gap(now),4)
            row[ver+'_gap_change']=round(abs(gap(now)-gap(prev)),4)
            row[ver+'_degrees']=round(now['blade']['angle'],4)
        img=pix(here,i)
        # The neck tube between the jaw and the clasp must not open into
        # the background. Check 5 offsets through each interpolated point.
        H=np.array(b['head'])
        C=np.array(b['collar'])
        bridge=np.linspace(H+[-37,-16],C+[0,6],61).astype(int)
        row['neck_alpha']=int(min(img[bridge[:,1],bridge[:,0]+j,3].min() for j in range(-2,3)))
        assert row['neck_alpha']>230,(i,row['neck_alpha'])
        # Find the actual blue clasp, avoiding the two earrings and lower gem.
        cx,cy=np.round(C).astype(int)
        roi=img[cy-11:cy+12,cx-12:cx+13].astype('int16')
        blue,g,r,alpha=cv.split(roi)
        y,x=np.where((blue>r+44)&(blue>g+18)&(alpha>=128)&(blue>150))
        assert x.size>6,(i,x.size)
        mx,my=float(cx-12+x.mean()+.5),float(cy-11+y.mean()+.5)
        row.update(clasp_blue_pixels=x.size,measured_clasp_x=round(mx,4),measured_clasp_y=round(my,4),clasp_error=round(dist((mx,my),C),4))
        if i<71:
            assert set(b['wingPair'])=={'far','near'}
            for side,wing in b['wingPair'].items():
                assert set(wing)=={'root','knuckle','tip'}
                for k,q in [('root','Root'),('knuckle','Wrist'),('tip','Tip')]:
                    assert dist(wing[k],[float(tracks[i][side+q+c]) for c in 'XY'])<.01
            row['far_projection']=tracks[i]['projectedArea']
        else:
            row['far_projection']=''
        records.append(row)
    for key in records[0]:
        if key in ['frame','far_projection']:continue
        q=np.array([r[key] for r in records])
        print(key,'full',q.min(),q.max(),'20-26',q[20:27].min(),q[20:27].max())
    for i in range(16,29):
        r=records[i]
        print(i,*[r[v+'_'+k] for k in ('chin_to_clasp_y','fist_step','tip_step') for v in ('v003','v004')])
    for key in ('head_step','fist_step','tip_step'):
        assert min(r['v004_'+key] for r in records[12:41])>2
    assert max(r['v004_gap_change'] for r in records)<.16
    save('movement.csv',records)
    s3=shot/'paint/S3/v001/tracks/0071.json'
    v=json.loads(s3.read_bytes())
    now=data(here,0)
    print('S3 v001 last frame to S4 first frame',hashfile(s3))
    for k in ['head','collar','shoulder','elbow','chest','buckle']:
        print(k,dist(v[k],now[k]))
    for k in ['fist','tip','pommel','star']:
        print(k,dist(v['blade'][k],now['blade'][k]))
if __name__=='__main__':audit()
