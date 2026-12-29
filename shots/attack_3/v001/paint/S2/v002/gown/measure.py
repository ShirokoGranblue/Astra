"""S02 t04 landmarks in a local x=460 y=400 crop. Positions only."""
import cv2 as cv, numpy as np, json
from pathlib import Path
root = Path(__file__).resolve().parent
names = dict(belt=(425,54),top=(374,107),waist_l=(406,90),waist_r=(448,90),
             elbow=(164,396),tip=(123,417),blue=(145,468),back=(194,501),pleat=(263,435),
             fold=(144,345),edge=(207,297),low=(220,336),star=(282,312),hi=(305,275),
             corner=(300,338),tube=(247,375),upper=(290,238),ribbon_l=(357,259),ribbon_r=(486,259),
             sash=(432,246),sash_tip=(433,290),knee_l=(349,336),knee_r=(473,336),
             inner=(374,395),right=(526,329),rp=(550,429),rb=(485,456),hem=(421,422))
xy=np.array(list(names.values()), np.float32)
out=[]
for n in range(72):
    img=cv.imdecode(np.frombuffer((root.parents[3]/f'raw/s02_t04/src_{n:04}.png').read_bytes(),np.uint8),cv.IMREAD_GRAYSCALE)[400:980,460:1100]
    if n:
        xy,status,_=cv.calcOpticalFlowPyrLK(last,img,xy,None,winSize=(29,29),maxLevel=2)
        assert status.all()
    last=img
    out.append({k:[round(float(x),3) for x in v] for k,v in zip(names,xy)})
for k in names:
    print(k,' '.join(f'{round(t[k][0])},{round(t[k][1])}' for t in [*out[::6],out[-1]]))
target=root/'tracked.json'
if target.exists():
    if out!=json.loads(target.read_text(encoding='utf8')):
        raise ValueError('Measurements differ from the saved sequence. Keep this version and review the source.')
    print('Matched all 72 saved landmark sets.')
else:
    with target.open('x',encoding='utf8') as file:
        json.dump(out,file,ensure_ascii=False,indent=1)
