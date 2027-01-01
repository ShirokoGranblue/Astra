"""Reconcile rendered pixels with the packaged rig at each source key."""
import argparse
import hashlib
import json
from pathlib import Path
import sys

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'meshcheck'))
from analyze import read


def picture(path):
    image = cv2.imdecode(np.fromfile(path, np.uint8),cv2.IMREAD_UNCHANGED)
    assert image.shape == (768,1024,4) and image[:, :, 3].max() == 255
    return image


def compare(old, final):
    result = {}
    for folder,clip,count,cache in (('idle','idle',96,'rc2'),('upper','attack_2',73,'rc2'),('slash','attack_3',94,'rc2_slash')):
        data = read(cache)
        assert data['sha'].lower() == hashlib.sha256((ROOT/'.local/pack/Astra.pck').read_bytes()).hexdigest()
        def bone(name):
            return data[clip][::4,data['bones'].index(name),2:]/2
        blade = bone('Steel')
        lengths = np.linalg.norm(blade[:,1]-blade[:,0],axis=1)
        gap = np.linalg.norm(blade[:,0]-bone('Grip')[:,1],axis=1)
        assert gap.max()<.01
        summary = {
            'keys':count, 'blade_length_range':[float(lengths.min()),float(lengths.max())],
            'max_guard_grip_gap':float(gap.max()), 'sha_changed_vs_rc1':[],
            'boots':{},'edge_deltas':{},'min_sword_alpha_fraction':1.0,
        }
        for side in ('BootR','BootL'):
            foot = bone(side)[:,1]
            summary['boots'][side]={'min':foot.min(axis=0).tolist(),'max':foot.max(axis=0).tolist(),
                                  'first':foot[0].tolist(),'last':foot[-1].tolist()}
        prev = None
        for index in range(count):
            path = Path(folder)/f'{index:03d}.png'
            image = picture(final/path)
            digest = hashlib.sha256((final/path).read_bytes()).hexdigest()
            if digest!=hashlib.sha256((old/path).read_bytes()).hexdigest():
                summary['sha_changed_vs_rc1'].append(index)
            alpha = image[:,:,3]
            assert not (alpha[0].any() or alpha[-1].any() or alpha[:,0].any() or alpha[:,-1].any())
            # The sharp tip tapers to less than a pixel. Sample inside the blade.
            t = np.linspace(.06,.97,96)[:,None]
            x,y = np.rint((1-t)*blade[index,0]+t*blade[index,1]).astype(int).T
            coverage = float((alpha[y,x]>=32).mean())
            summary['min_sword_alpha_fraction'] = min(summary['min_sword_alpha_fraction'],coverage)
            if index==0 and folder=='idle':
                first = image
            if (folder=='upper' and index in (0,72)) or (folder=='slash' and index==93):
                assert np.array_equal(first,image)
            if prev is not None and (index<6 or index>=count-7):
                summary['edge_deltas'][index] = round(float(cv2.absdiff(image,prev).mean()),5)
            prev = image
        assert summary['sha_changed_vs_rc1']==(list(range(66,72)) if folder=='upper' else [])
        result[folder] = summary
    return result


if __name__=='__main__':
    ap = argparse.ArgumentParser()
    for name in ('before','after','output'):
        ap.add_argument(name,type=Path)
    args=ap.parse_args()
    results=compare(args.before,args.after)
    with args.output.open('x',encoding='utf8') as file:
        json.dump(results,file,indent=2)
        file.write('\n')
    for key,entry in results.items():
        print(key,entry['max_guard_grip_gap'],entry['min_sword_alpha_fraction'],entry['sha_changed_vs_rc1'])
