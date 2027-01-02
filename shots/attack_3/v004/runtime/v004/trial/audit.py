"""Check visible swing frames from the isolated driver, then sample at 60 and 30 Hz."""
import csv
import hashlib
import itertools
import json
from pathlib import Path
import subprocess
import sys
import numpy as np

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
    # A draw can fall between two 60 Hz samples. Keep each impact on the
    # nearest output frame without moving the play request or the idle exit.
    contacts = [i for i,r in enumerate(rows)
                if (r['clip'],float(r['tick'])) in {('attack_2',14),('attack_3',35)}]
    for index in contacts:
        if index in order:
            continue
        frame = round((stamps[index]-stamps[0])*60/1e6)
        assert order[frame] not in contacts and 0 < frame < len(order)-1
        assert order[frame-1] <= index <= order[frame+1]
        order[frame] = index
    assert set(contacts).issubset(order)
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
    import re
    run = ROOT/'host/runs'/take
    config = json.loads((run/'config.json').read_bytes())
    archive = ROOT/'dist/Astra-v0.1.9.zip'
    assert config['archive_sha256']==hashlib.sha256(archive.read_bytes()).hexdigest()
    name = 'mixed' if config['mixed'] else config['mode'].lower()
    folder, = (run/'AstraSeamRelease018').glob('film_*')
    with (folder/'frames.csv').open(encoding='utf8') as fp:
        rows = list(csv.DictReader(fp))
    assert rows and len(rows)*BYTES==(folder/'capture.rgba').stat().st_size
    stamps = [int(r['us']) for r in rows]
    assert all(int(row['index'])==i for i,row in enumerate(rows))
    gaps = [b-a for a,b in zip(stamps,stamps[1:])]
    assert min(gaps)>0
    log=(run/'events.log').read_text(encoding='utf8')
    assert f"room speed={config['mode']}" in log
    assert 'new singleplayer run shouldSave=false' in log and 'done hp=' in log
    assert 'ASTRA_FILM failed' not in log and 'failed ' not in log and 'removed invalid' not in log
    assert re.search(r'ASTRA_FILM rig=\w+ bones=96 animation=attack_3\w* tracks=489',log) and 'v0.1.9 ready' in log
    phases = [k for k,_ in itertools.groupby(r['clip'] for r in rows)]
    print(name,'phases',phases)
    if config['mixed']:
        assert phases==['idle','attack_2','idle','cast_1','idle','hurt_1','idle','attack_3','die_1'], phases
        assert int(rows[-1]['cel'])==71
    else:
        assert phases==['idle','attack_2','idle','attack_3','idle','attack_2','idle','attack_3','idle'], phases
    assert all(r['host_visible']==r['visual_visible']=='1' for r in rows)
    assert all(r['rig'] and r['active_animation'].startswith(r['clip']) for r in rows if r['clip'] in ['idle','attack_2','attack_3'])
    # The trial character's light costume stands out against the dark battle
    # backdrop. Detect blank compositing even if the engine reports Visible.
    images = np.memmap(folder/'capture.rgba', dtype=np.uint8, mode='r', shape=(len(rows),720,1280,4))
    pixels = [int((image[265:497,170:485,2]>144).sum()) for image,r in zip(images,rows)
              if r['clip'] in ['idle','attack_2','attack_3']]
    assert min(pixels)>500, ('blank actor?', min(pixels), pixels.index(min(pixels)))
    hits = 1 if config['mixed'] else 4 if config['boomerang'] else 3
    scored = [r for r in rows if r['clip']=='attack_3' and abs(float(r['tick'])-35)<.0001]
    end = [r for r in rows if r['clip']=='attack_3' and float(r['tick'])>=34]
    assert len(scored)==hits, scored
    assert all(0<=int(r['arm_error_mpx'])<=10 and 0<=int(r['pauldron_error_mpx'])<=10 for r in end)
    assert sum('enemy hp=' in line for line in log.splitlines())==hits+(1 if config['mixed'] else 2)
    times = lambda label:[int(x) for x in re.findall(r'^ASTRA (\d+) '+label,log,re.M)]
    triggers = times(r'swing .*clip=attack_3')
    strikes = times(r'contact attack_3/030')
    upper_triggers = times(r'swing .*clip=attack_2')
    upper_strikes = times(r'contact attack_2/014')
    upper_scored = [r for r in rows if r['clip']=='attack_2' and abs(float(r['tick'])-14)<.0001]
    assert len(upper_scored)==(1 if config['mixed'] else 2)
    shown = sorted(upper_scored+scored, key=lambda r:int(r['us']))
    requests = re.findall(r'^ASTRA_DRIVER (\d+) request (\w+) type=Attack',log,re.M)
    assert [c[1] for c in requests]==['StrikeIronclad','StrikeIronclad']+(
        [] if config['mixed'] else ['Anger','SwordBoomerang' if config['boomerang'] else 'TwinStrike'])
    first_contact_ms = [round(int(r['us'])/1000-int(c[0]),2) for c,r in zip(requests,shown)]
    assert all(0<=t<=500 for t in first_contact_ms), first_contact_ms
    damage = [int(d) for d in re.findall(r'^ASTRA_DRIVER (\d+) enemy hp=',log,re.M)]
    assert len(damage)==len(shown)
    if config['trace']:
        assert len(triggers)==len(strikes)==hits, (triggers,strikes)
        assert len(upper_triggers)==len(upper_strikes)==len(upper_scored)
        assert len(re.findall(r'^ASTRA \d+ start attack_2 .*from=0\.00 rate=1\.15',log,re.M))==len(upper_scored)
        assert all('timing=normal' in line for line in log.splitlines() if ' swing pending=' in line)
    report = dict(config,take=take,samples=len(rows),max_gap_us=max(gaps),phases=phases,rigs=sorted({r['rig'] for r in rows if r['rig']}),visible_main_draws=[int(r['index']) for r in scored],
                  slash_trigger_to_contact_ms=[b-a for a,b in zip(triggers,strikes)],post_contact_samples=len(end),
                  upper_trigger_to_contact_ms=[b-a for a,b in zip(upper_triggers,upper_strikes)],
                  attacks=[c[1] for c in requests],request_to_first_contact_draw_ms=first_contact_ms,
                  visible_upper_draws=[int(r['index']) for r in upper_scored],
                  minimum_light_pixels_in_battle_crop=min(pixels),
                  draw_minus_hp_ms=[round(int(r['us'])/1000-d,2) for r,d in zip(shown,damage)],
                  max_arm_error_mpx=max(int(r['arm_error_mpx']) for r in end),
                  max_pauldron_error_mpx=max(int(r['pauldron_error_mpx']) for r in end))
    print(report,flush=True)
    dst.mkdir(parents=True,exist_ok=True)
    with (dst/(name+'_draws.csv')).open('x',encoding='utf8',newline='') as stream:
        writer=csv.DictWriter(stream,fieldnames=list(rows[0]),lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    with (dst/(name+'_events.txt')).open('x',encoding='utf8') as fp:
        for line in log.splitlines():
            if not line.startswith(('ASTRA ', 'ASTRA_DRIVER ', 'ASTRA_FILM ', '[Astra] v')): continue
            if ' enter node=' in line or ' play type=' in line: continue
            fp.write(line+'\n')
    keyframes=[int(r['index']) for r in scored]
    if config['mixed']:
        keyframes = [next(int(r['index']) for r in rows if r['clip']==clip) for clip in ['idle','cast_1','hurt_1']] + keyframes
    if len(keyframes)==3:
        keyframes.append(next(int(r['index']) for r in end if 61<float(r['tick'])<92.5))
    keyframes.extend([int(end[-1]['index']), int(rows[-1]['index'])])
    expression='+'.join(f'eq(n,{n})' for n in keyframes)
    subprocess.run(FF+['-f','rawvideo','-s','1280x720','-pix_fmt','rgba','-r','60','-i',str(folder/'capture.rgba'),
                       '-vf',f"select='{expression}',crop=416:324:122:208,scale=416:-2,tile=3x2:padding=3",
                       '-frames:v','1',str(dst/(name+'_contact.png'))],check=True)
    report['frames'] = encode(folder/'capture.rgba',rows,name,dst)
    with (dst/(name+'.json')).open('x',encoding='utf8') as fp:
        json.dump(report,fp,indent=2)
        fp.write('\n')
    print(name, report)

if __name__=='__main__':
    main(sys.argv[1],Path(sys.argv[2]))
