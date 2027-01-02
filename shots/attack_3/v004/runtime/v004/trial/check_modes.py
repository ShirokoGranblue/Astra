"""Compare actual single-card timing at 60 Hz across the game's three speed settings."""
import csv
import json
import re
import sys
from pathlib import Path

folder = Path(sys.argv[1])
results = []
for name in ('normal', 'fast', 'instant', 'mixed'):
    info = json.loads((folder / (name+'.json')).read_text(encoding='utf8'))
    events = (folder / (name+'_events.txt')).read_text(encoding='utf8')
    assert info['mode'].lower() == ('fast' if name == 'mixed' else name)
    assert 'v0.1.9 ready local Ironclad' in events and 'percent=120' in events
    with (folder / (name+'_draws.csv')).open(encoding='utf8') as stream:
        draws = list(csv.DictReader(stream))
    with (folder / (name+'_frames.csv')).open(encoding='utf8') as stream:
        movie = [int(r['index']) for r in csv.DictReader(stream)]
    assert movie == sorted(movie) and len(movie) == info['frames']
    hits = sorted(info['visible_upper_draws'] + info['visible_main_draws'])
    assert set(hits).issubset(movie)
    assert len(hits) == len(re.findall(r'^ASTRA \d+ swing pending=\d+ timing=normal ', events, re.M))
    print(name, len(hits), 'visible contacts, all retained in the movie')
    if info['mixed']:
        assert draws[-1]['clip'] == 'die_1' and int(draws[-1]['cel']) == 71
        continue

    cards = [int(t) for t in re.findall(r'^ASTRA_DRIVER (\d+) request StrikeIronclad ', events, re.M)]
    assert len(cards) == 2
    # Align to the two single Strikes, before the separate multihit card.
    for card, clip, hit in zip(cards, ('attack_2','attack_3'), hits[:2]):
        assert draws[hit]['clip'] == clip
        end = next(i for i in range(hit+1, len(draws)) if draws[i]['clip'] == 'idle')
        contact = int(draws[hit]['us']) - 1000*card
        idle = int(draws[end]['us']) - 1000*card
        ideal = (14/69,72/69) if clip == 'attack_2' else (.155,.155+58/96)
        # Allow cold card setup and two draw intervals. Compare the exact
        # controller timing separately with parity/run.ps1.
        assert max(abs(a/1e6-b) for a,b in zip((contact,idle),ideal)) < .067
        results.append((name,clip,hit,end,contact/1000,idle/1000))
for clip in ('attack_2','attack_3'):
    for col in (4,5):
        column = [row[col] for row in results if row[1]==clip]
        assert max(column) - min(column) <= 2*1000/60, (clip,col,column)
with (folder/'modes.csv').open('x',newline='',encoding='utf8') as stream:
    writer = csv.writer(stream,lineterminator='\n')
    writer.writerow(['mode','clip','contact_draw','idle_draw','request_to_contact_ms','request_to_idle_ms'])
    writer.writerows(results)
