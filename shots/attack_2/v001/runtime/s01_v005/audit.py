"""Check two native-mode trial logs against the post-draw frame samples."""
import argparse
import csv
import re
import statistics
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CONTACT = {'attack_2': 14, 'attack_3': 29}  # zero-based sprite indices
PARTS = ('film','bash','end')


def read_frames(folder, part):
    table, = folder.glob(part+'_*/frames.csv')
    with table.open(encoding='utf-8-sig') as f:
        rows = list(csv.DictReader(f))
    assert rows[0]['clip']==rows[-1]['clip']=='idle'
    assert all(r['clip'] and int(r['cel'])>=0 and int(r['index'])==j for j,r in enumerate(rows))
    assert all(int(a['us'])<int(b['us']) for a,b in zip(rows,rows[1:]))
    return rows


def check(take, mode):
    folder = ROOT/'host/runs'/take
    lines = (folder/'events.log').read_text(encoding='utf-8-sig')
    assert '[Astra] v0.1.5 ready' in lines and 'failed' not in lines
    assert 'new singleplayer run shouldSave=false' in lines and 'room speed='+mode in lines
    assert 'assets validated=327' in lines and 'attack_2 bones=96 tracks=489 speed=1.15' in lines
    def timestamps(pattern):
        return [int(t) for t in re.findall(r'^ASTRA(?:_DRIVER)? (\d+) '+pattern,lines,re.M)]
    triggers=timestamps(r'trigger (?:Attack|heavyAttack)')
    hits=re.findall(r'^ASTRA (\d+) contact (attack_[23])/(\d+)',lines,re.M)
    damage=timestamps(r'enemy1 hp=')
    chosen=re.findall(r'swing pending=\d+ fast=(\w+) clip=(attack_[23])',lines)
    assert len(triggers)==len(hits)==len(damage)==len(chosen)==9
    assert all((x=='True')==(mode=='Fast') for x,_ in chosen)
    assert {c for _,c in chosen}==set(CONTACT)
    assert len(timestamps('onhit '))==len(timestamps('return hit='))==2
    assert 'probe reward layers=1 actors=1 surfaces=1' in lines and 'probe menu layers=0 actors=0 surfaces=0' in lines
    detach,=timestamps('detached')
    assert timestamps('native CombatWon')[0]<timestamps('returning to menu')[0]<=detach<=timestamps('player-tree-exited')[0]
    changes=re.findall(r'^ASTRA_DRIVER \d+ ((?:ironclad|enemy1) (?:block|hp)=.+)',lines,re.M)
    assert 'enemy1 hp=7->0' in changes
    result=[]
    for part,num in zip(PARTS,(6,1,2)):
        frames=read_frames(folder/'AstraLocalTrial_v001',part)
        draws=[(j,r) for j,r in enumerate(frames)
               if int(r['cel'])==CONTACT.get(r['clip']) and (r['clip'],r['cel'])!=(frames[j-1]['clip'],frames[j-1]['cel'])]
        assert len(draws)==num
        for j,r in draws:
            i=len(result)
            when,motion,pose=hits[i]
            assert motion==r['clip']==chosen[i][1]
            assert int(pose)==(14 if motion=='attack_2' else 30)
            assert 0<=int(when)-triggers[i]<500 and -1<=int(r['us'])/1000-int(when)<150
            first=next(k for k,x in enumerate(frames) if int(x['us'])>=damage[i]*1000)
            result.append(dict(mode=mode,hit=i+1,part=part,action=motion,trigger_ms=triggers[i],
                contact_ms=when,hp_ms=damage[i],contact_minus_hp_ms=int(when)-damage[i],
                draw_index=j,draw_us=r['us'],draw_offset=j-first))
    offsets=[row['contact_minus_hp_ms'] for row in result]
    print(mode, 'uppercuts', sum(r['action']=='attack_2' for r in result), 'offsets', offsets,
          'mean absolute ms',round(statistics.mean(map(abs,offsets)),2))
    return changes,result


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--fast',default='f01')
    p.add_argument('--normal',default='n01')
    p.add_argument('--save',type=Path)
    args=p.parse_args()
    fast,a=check(args.fast,'Fast')
    normal,b=check(args.normal,'Normal')
    assert fast==normal
    if args.save:
        with args.save.open('x',encoding='utf-8',newline='') as f:
            writer=csv.DictWriter(f,list(a[0]))
            writer.writeheader()
            writer.writerows(a+b)
