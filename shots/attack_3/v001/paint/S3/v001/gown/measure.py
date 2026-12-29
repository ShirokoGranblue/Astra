"""Measure cloth and boot motion only. Crop coordinates x=464,y=440, 660x520."""
from pathlib import Path
import cv2 as cv, numpy as np, json
root=Path(__file__).resolve().parent
pts=dict(
 belt=(450,44),waist=(388,81),flower=(426,66),rflower=(469,66),
 crest=(222,242),lip=(149,310),low=(130,395),tip=(180,375),roll=(245,335),end=(294,302),
 below=(177,454),white=(241,474),turn=(245,402),ripple=(292,399),pleat=(339,387),under=(406,401),
 inner=(426,372),mid=(210,260),seal=(210,296),aura=(273,270),top=(293,237),
 knee=(346,306),farKnee=(483,306),front=(396,181),far=(490,178),
 outer=(527,181),leaf=(596,373),corner=(543,421),farBack=(524,396),
 jewel=(403,259),foil=(458,259),hstar=(408,216),dstar=(456,217),medal=(342,229),farMedal=(507,226),
 star=(555,291),boot=(313,436),farBoot=(481,437))
def img(i):
 a=cv.imdecode(np.frombuffer((root.parents[3]/f'raw/s03_t02/src_{i:04}.png').read_bytes(),np.uint8),cv.IMREAD_GRAYSCALE)
 return a[440:960,464:1124].copy()
lk=np.array(list(pts.values()),np.float32)
measure=[]
for n in range(72):
 a=img(n)
 if n:
  lk,status,_=cv.calcOpticalFlowPyrLK(prev,a,lk,None,winSize=(31,31),maxLevel=2)
  assert status.all()
 measure.append({k:[round(float(x),3) for x in pair] for k,pair in zip(pts,lk)})
 prev=a
for k in pts:
 print(k,' '.join(f'{i}:{round(measure[i][k][0])},{round(measure[i][k][1])}' for i in [0,5,8,10,12,15,17,19,22,25,30,40,52,71]))
target=root/'cloth.json'
if target.exists():assert json.loads(target.read_text('utf-8'))==measure
else:target.write_text(json.dumps(measure,indent=1),'utf-8')
