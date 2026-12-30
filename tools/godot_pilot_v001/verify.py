"""Cross-check lab imports, recorded viewport cels and the encoded previews."""
from pathlib import Path
from collections import Counter
import csv
import json
import hashlib
import cv2 as cv
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "output/godot_pilot_v001"
ART = ROOT / "lab/mods/Astra"
REVIEW = ROOT / "docs/review/trial/godot/v001"
CAPTURE = OUT / "film01"
cv.setNumThreads(2)

def read_csv(path):
    with path.open(encoding="utf-8-sig") as stream:
        return list(csv.DictReader(stream))

def pixels(path):
    return cv.imdecode(np.frombuffer(path.read_bytes(), dtype=np.uint8), cv.IMREAD_UNCHANGED)

def geometry():
    slots = read_csv(REVIEW / "sources.csv")
    assert len(slots) == 207
    alpha = []
    for item in slots:
        file = ROOT / item["lab_png"]
        assert hashlib.sha256(file.read_bytes()).hexdigest() == item["sha256_1024"]
        settings = Path(str(file)+".import").read_text()
        assert "compress/mode=0" in settings and "mipmaps/generate=false" in settings
        assert "process/fix_alpha_border=true" in settings and "process/premult_alpha=false" in settings
        pic = pixels(file)
        assert pic.shape == (768, 1024, 4)
        x,y,w,h = cv.boundingRect((pic[:,:,3]>=8).astype(np.uint8))
        alpha.append((x,y,x+w,y+h))
        for zoom in (0.55,0.80):
            assert 75 < 600 + (y-672)*zoom and 600 + (y+h-672)*zoom < 626
            assert 0 < 640+(x-448)*zoom and 640+(x+w-448)*zoom < 1280
    return dict(textures=len(slots), crop_bounds=[fn(k) for fn,k in zip([min,min,max,max],zip(*alpha))],
                phase_distribution=Counter(json.loads((ART/'phase_map.json').read_bytes())))

def timeline():
    captured = read_csv(CAPTURE/'timeline.csv')
    assert len(captured) == 840
    hits = []
    for i,row in enumerate(captured):
        assert int(row["frame"]) == i
        if i<384:
            key = ('idle',(31+i//4)%96)
        elif 477<=i<549 or 642<=i<646 or i>=739:
            start = 739 if i>=739 else 642 if i>=642 else 477
            key = ('idle',(i-start)//4)
        else:
            start,phase = (384,32) if i<477 else (549,79) if i<642 else (646,1)
            n = i-start
            key = (f'in_{phase:03d}',n) if n<6 else ('attack_3',n-6)
            assert float(row['tick']) == n
        assert (row["clip"],int(row["index"])) == key
        if key==("attack_3",29):
            hits.append(i)
    assert hits==[419,584,681]
    return dict(exposures=len(captured),main_contacts=hits)

def video(name,rate):
    stream = cv.VideoCapture(str(REVIEW/(name+'.mp4')))
    assert stream.isOpened() and abs(stream.get(cv.CAP_PROP_FPS)-rate)<.001
    max_error = 0.
    for i in range(840):
        ok,encoded = stream.read()
        assert ok and encoded.shape==(720,1280,3)
        raw = pixels(CAPTURE/(f'{i:04d}.png'))
        # Ignore the static header and control strip. Use the recorded stage.
        error = cv.absdiff(raw[222:620,315:940,:3], encoded[222:620,315:940]).mean()
        assert error<4, (name,i,error)
        max_error=max(max_error,float(error))
    assert not stream.read()[0]
    stream.release()
    return dict(fps=rate,frames=840,seconds=840/rate,max_stage_mae=round(max_error,4))

if __name__=='__main__':
    result = dict(source=geometry(),captured=timeline())
    for name,rate in [('normal',96),('half',48)]:
        result[name]=video(name,rate)
    print(result)
    (REVIEW/'validation.json').write_text(json.dumps(result,indent=2)+'\n')
