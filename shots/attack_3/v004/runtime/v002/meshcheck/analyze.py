"""Compare quarter-key poses exported by independent headless Godot processes."""
from pathlib import Path
import numpy as np
import argparse, json

HERE=Path(__file__).resolve().parent
def read(name):
    d=HERE/'.cache'/name
    info=json.loads((d/'data.json').read_text())
    info['sha']=(d/'pack.sha').read_text().strip()
    bones=info['bones']
    with (d/'data.bin').open('rb') as f:
        def arr(*shape,t='<f4'):
            return np.fromfile(f,dtype=t,count=int(np.prod(shape))).reshape(shape)
        info['inverse']=arr(len(bones),3,2).astype(float)
        for m in info['meshes'].values():
            m['points']=arr(m['v'],2).astype(float)
            m['uv']=arr(m['v'],2)
            m['tri']=arr(m['n']//3,3,t='<i4')
            m['alpha']=arr(m['h'],m['w'],4,t='u1')[:,:,3]
            m['weights']=arr(len(m['bones']),m['v']).astype(float)
            assert np.allclose(m['weights'].sum(0),1,atol=.0002)
            assert m['weights'].min()>=0 and (m['weights']>0).sum(0).max()<=4
        for clip in info['clips']:
            info[clip['key']]=arr(clip['n'],len(bones),4,2).astype(float)
        assert not f.read()
    return info

def deform(data,key,kind):
    m=data['meshes'][key]
    verts=m['points']
    bones=data[kind] if isinstance(kind,str) else kind
    out=np.zeros((len(bones),len(verts),2))
    for name,weights in zip(m['bones'],m['weights']):
        index=data['bones'].index(name)
        inv=data['inverse'][index]
        local=verts@inv[:2]+inv[2]
        world=bones[:,index]
        out+=weights[None,:,None]*(local@world[:,:2]+world[:,2,None])
    return out

def area(v,tri):
    a,b,c=tri.T
    p=v[...,a,:]
    q=v[...,b,:]-p
    r=v[...,c,:]-p
    return q[...,0]*r[...,1]-q[...,1]*r[...,0]

def alpha(m,p):
    idx=np.floor(p).astype(int)
    return m['alpha'][idx[...,1].clip(0,m['h']-1),idx[...,0].clip(0,m['w']-1)]>=128

def peak(x):
    j,i=np.unravel_index(np.argmax(x),x.shape)
    return {'max':round(float(x[j,i]),6),'tick':float(j/4),'index':int(i)}

def analyze(data,kind,baseline=None):
    result={}
    for key,m in data['meshes'].items():
        tri=m['tri']
        v=deform(data,key,kind)
        ratio=area(v,tri)/area(m['points'],tri)
        assert np.isfinite(ratio).all()
        center=alpha(m,m['uv'][tri].mean(1))
        rev=ratio<=0
        item={'area_min':round(float(ratio.min()),7),'worst_tick':float(np.argmin(ratio)//len(tri)/4),
            'area_max':round(float(ratio.max()),7),'reversed_samples':int(rev.any(axis=1).sum()),
            'reversed_triangles_over_time':int(rev.sum()),'reversed_opaque_centers_over_time':int(rev[:,center].sum())}
        if baseline:
            base=baseline['meshes'][key]
            assert np.array_equal(base['points'],m['points']) and np.array_equal(base['tri'],tri)
            delta=np.linalg.norm(v-deform(baseline,key,kind),axis=-1)/2
            visible=alpha(m,m['uv'])
            item['vertex_delta_1024']=peak(delta)
            item['opaque_vertex_delta_1024']=peak(np.where(visible,delta,0))
            item['opaque_vertex_mean_1024']=round(float(delta[:,visible].mean()),6)
        result[key]=item
    return result

def compare(data,kind,baseline):
    i=[baseline['bones'].index(n) for n in data['bones']]
    x=data[kind]; y=baseline[kind][:,i]
    diff=np.linalg.norm((x-y)[:,:,2:],axis=-1).max(axis=-1)/2
    res={}
    for name in ('Grip','Steel','Hilt','Head','Buckle','BootL','BootR','UpperR','ForeR'):
        c=diff[:,data['bones'].index(name)]
        res[name]={'peak_1024':round(float(c.max()),6),'time':float(c.argmax()/4),'max_at_keys':round(float(c[::4].max()),6)}
    return res

def endpoints(data):
    # Compare actual poses after reloading the serialized transforms.
    # All numbers reported on the 1024px canvas, including transparent vertices.
    poses=np.concatenate([data['idle'][0:1],data['attack_2'][[0,-1]],data['idle'][-1:]])
    report={}
    for key in data['meshes']:
        points=deform(data,key,poses)
        gaps=np.linalg.norm(points[1:]-points[0],axis=-1).max(axis=1)/2
        report[key]=[round(float(g),7) for g in gaps]
    return report

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('name')
    parser.add_argument('out',type=Path)
    parser.add_argument('--baseline')
    parser.add_argument('--require-positive',action='store_true')
    args=parser.parse_args()
    data=read(args.name)
    ref=read(args.baseline) if args.baseline else None
    report={'pack_sha256':data['sha'],'sample_counts':data['clips']}
    if 'attack_2' in data:
        report['mesh_seam_px_1024_vs_idle001_in_order_first_last_idle_end']=endpoints(data)
    for clip in data['clips']:
        key=clip['key']
        print(key)
        report[key]=analyze(data,key,ref)
        for k,v in report[key].items():
            delta=v.get('opaque_vertex_delta_1024',{}).get('max',0)
            print(k,v['area_min'],v['worst_tick'],v['reversed_samples'],v['reversed_opaque_centers_over_time'],delta)
        if ref:
            report['baseline_sha256']=ref['sha']
            report[key+'_bones']=compare(data,key,ref)
            print(report[key+'_bones']['Steel'])
    with args.out.open('x',encoding='utf8') as f:
        json.dump(report,f,indent=2)
        f.write('\n')
    if args.require_positive and any(m['reversed_samples'] for clip in data['clips'] for m in report[clip['key']].values()):
        raise SystemExit('non-positive skinned triangle area')
