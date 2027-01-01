"""Check visible game frames from the isolated driver, then sample at 60 and 30 Hz."""
import csv
import hashlib
import itertools
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
FF = ['ffmpeg','-nostdin','-n','-v','error']
BYTES = 1280*720*4

def readback(path, n, rate):
    meta = subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries',
                                    'frame=best_effort_timestamp_time','-of','json',str(path)])
    frames = json.loads(meta)['frames']
    assert len(frames)==n and all(abs(i/rate-float(r['best_effort_timestamp_time']))<.0001
                                  for i,r in enumerate(frames))
    raw = subprocess.check_output(FF+['-i',str(path),'-fps_mode','passthrough','-f','framehash',
                                      '-hash','sha256','-'],text=True)
    return [x.split(',')[-1].strip() for x in raw.splitlines() if x and x[0]!='#']

def encode(source, rows, name, dst):
    video, slow = dst/(name+'.mp4'), dst/(name+'_half.mp4')
    stamps = [int(r['us']) for r in rows]
    order = []
    j = 0
    for i in range(round((stamps[-1]-stamps[0])*60/1e6)+1):
        while j+1<len(rows) and (stamps[j]+stamps[j+1]-2*stamps[0])*60<=2*i*1e6:
            j += 1
        order.append(j)
    with subprocess.Popen(FF+['-f','rawvideo','-s','1280x720','-pix_fmt','rgba','-r','60','-i','pipe:0',
                          '-c:v','libx264','-threads','3','-preset','veryfast','-crf','18',
                          '-pix_fmt','yuv420p','-movflags','+faststart',str(video)],stdin=subprocess.PIPE) as proc:
        with proc.stdin, source.open('rb') as fp:
            j = -1
            for index in order:
                while j<index:
                    image = fp.read(BYTES)
                    j += 1
                assert len(image)==BYTES
                proc.stdin.write(image)
        assert proc.wait()==0
    subprocess.run(FF+['-i',str(video),'-an','-c:v','copy','-bsf:v',
                   'setts=pts=2*PTS:dts=2*DTS:duration=2*DURATION','-movflags','+faststart',str(slow)],check=True)
    hashes = readback(video,len(order),60)
    assert len(hashes)==len(order) and hashes==readback(slow,len(order),30)
    with (dst/(name+'_frames.csv')).open('x',encoding='utf8',newline='') as stream:
        writer = csv.writer(stream,lineterminator='\n')
        writer.writerow(['frame',*rows[0].keys(),'sha256_yuv420p'])
        writer.writerows([i,*rows[index].values(),hashes[i]] for i,index in enumerate(order))
    return len(order)

def main(take, dst):
    run = ROOT/'host/runs'/take
    config = json.loads((run/'config.json').read_bytes())
    archive = ROOT/'dist/Astra-v0.1.6.zip'
    assert config['archive_sha256']==hashlib.sha256(archive.read_bytes()).hexdigest()
    name = 'mixed' if config['mixed'] else config['mode'].lower()
    folder, = (run/'AstraCastRelease016').glob('film_*')
    with (folder/'frames.csv').open(encoding='utf8') as fp:
        rows = list(csv.DictReader(fp))
    assert rows and len(rows)*BYTES==(folder/'capture.rgba').stat().st_size
    stamps = [int(r['us']) for r in rows]
    assert all(int(row['index'])==i for i,row in enumerate(rows))
    gaps = [b-a for a,b in zip(stamps,stamps[1:])]
    assert min(gaps)>0
    log=(run/'events.log').read_text(encoding='utf8')
    assert 'new singleplayer run shouldSave=false' in log and 'done hp=' in log
    assert 'ASTRA_FILM failed' not in log and 'failed ' not in log
    assert ('\nASTRA ' in log)==config['trace']
    ids = [int(k) for k,_ in itertools.groupby(r['cast_id'] for r in rows if r['clip']=='cast_1')]
    states = [k for k,_ in itertools.groupby(r['state'] or r['clip'] for r in rows)]
    assert 'attack_2' in states and 'hold' in states
    holds = [r for r in rows if r['state']=='hold']
    assert all(r['lids']=='44' and 48<=int(r['fingers'])<=50 for r in holds)
    if name in ('fast','normal'):
        fast = name=='fast'
        assert ids==([1,2,3] if fast else [1,2]), ids
        assert states==['idle']+['raise','close','hold','lower','idle']*(1 if fast else 2)+['attack_2','idle'], states
        assert ('done hp=80 enemy=34' if fast else 'done hp=80 enemy=36') in log
        if not fast: assert 'ironclad block=0->5' in log
    else:
        assert 'attack_3' in states and 'die_1' in states
        assert 'ironclad died' in log and 'hit coveredByCast' in log
        assert 'death start source=cast_1' in log and 'ironclad hp=79->0' in log
        assert all(r['host_visible']==r['visual_visible']=='1' for r in rows)
        terminal=[int(r['cel']) for r in rows if r['clip']=='die_1']
        assert terminal[0]==0 and terminal[-1]==71 and terminal==sorted(terminal)
        assert rows[-1]['clip']=='die_1'
    dst.mkdir(parents=True,exist_ok=True)
    report = dict(config,samples=len(rows),max_gap_us=max(gaps),signals=ids,phases=states,held_samples=len(holds))
    if name!='mixed':
        report['frames'] = encode(folder/'capture.rgba',rows,name,dst)
    # Include all original draw times, even those not on the 60 Hz grid.
    with (dst/(name+'_draws.csv')).open('x',encoding='utf8',newline='') as stream:
        writer=csv.DictWriter(stream,fieldnames=list(rows[0]),lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    with (dst/(name+'.json')).open('x',encoding='utf8') as fp:
        json.dump(report,fp,indent=2)
        fp.write('\n')
    with (dst/(name+'_events.txt')).open('x',encoding='utf8') as fp:
        for line in log.splitlines():
            if not line.startswith(('ASTRA ', 'ASTRA_DRIVER ', 'ASTRA_FILM ', '[Astra] v')): continue
            if ' enter node=' in line or ' play type=' in line: continue
            if ' die frame=' in line and not (' frame=0 ' in line or ' frame=71 ' in line): continue
            fp.write(line+'\n')
    print(name, report)

if __name__=='__main__':
    main(sys.argv[1],Path(sys.argv[2]))
