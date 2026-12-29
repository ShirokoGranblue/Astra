"""Make a standalone S2 review copy. No writing to the global project tables."""
from pathlib import Path
from zipfile import ZipFile, ZIP_STORED
import csv, io, hashlib, re
D=Path(__file__).resolve().parent
out=D.parents[5]/'docs/review/trial/s2/v005'
media=D.parents[2]/'review/s02_body_v002'
art=D/'canvas'
target=out/'Astra_S2_v003.zip'
rows=list(csv.DictReader((out/'selection.csv').open(encoding='utf-8-sig')))
assert len(rows)==72
gap=D/'torso/horn_gap_canvas.csv'
assert gap.read_bytes()==(D.parent/'v002/torso'/gap.name).read_bytes()
copy=out/gap.name
if not copy.exists():copy.write_bytes(gap.read_bytes())
assert copy.read_bytes()==gap.read_bytes()
def sha(b):return hashlib.sha256(b).hexdigest()
with ZipFile(target,'x',compression=ZIP_STORED) as z:
    for p in sorted(out.iterdir()):
        if p.suffix in ['.md','.csv','.html']:
            b=p.read_bytes()
            for path,folder in [(media,'media'),(art,'canvas')]:
                b=b.replace(('../../../../../'+path.relative_to(D.parents[5]).as_posix()+'/').encode(),(folder+'/').encode())
            z.writestr(p.name,b)
    for path,name in [(media,'media'),(art,'canvas')]:
        for p in sorted(path.iterdir()):
            if p.suffix in ['.png','.mp4']:z.write(p,name+'/'+p.name)
with ZipFile(target) as z:
    assert z.testzip() is None
    names=z.namelist()
    assert len([n for n in names if n.startswith('canvas/')])==144
    for row in rows:
        for k in ('1024','2048'):assert sha(z.read('canvas/'+row['file_'+k]))==row['sha256_'+k]
    html=z.read('index.html').decode()
    assert '../' not in html and "art='canvas/'" in html and "media='media/'" in html
    links=re.findall(r'\]\(([^)]+)\)',z.read('CHECK.md').decode())
    links+=re.findall('(?:href|src)="([^"]+)"',html)
    links+=['media/'+name+'.png' for name in re.findall('data-img="([^"]+)"',html)]
    links+=['media/'+name+'.mp4' for name in re.findall('data-mode="([^"]+)"',html)]
    assert not [n for n in links if n!='#' and n not in names]
    print(len(names),'entries. Colour files, CSV hash list, links and ZIP CRC passed.',len(links),'links')
print(target.stat().st_size,sha(target.read_bytes()))
