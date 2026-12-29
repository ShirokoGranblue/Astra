"""Make a standalone S3 review copy. No writing to the global project tables."""
from pathlib import Path
from zipfile import ZipFile, ZIP_STORED
import csv, io, hashlib, re
D=Path(__file__).resolve().parent
out=D.parents[5]/'docs/review/trial/s3/v002'
media=D.parents[2]/'review/s03_body_v001'
art=D/'canvas'
target=out/'Astra_S3_0000-0071_v001.zip'
rows=list(csv.DictReader((out/'selection.csv').open(encoding='utf-8-sig')))
assert len(rows)==72
entry=D/'entry/canvas'
extras=list(csv.DictReader((out/'entry4.csv').open(encoding='utf-8-sig')))
assert len(extras)==22
def sha(b):return hashlib.sha256(b).hexdigest()
with ZipFile(target,'x',compression=ZIP_STORED) as z:
    for p in sorted(out.iterdir()):
        if p.suffix in ['.md','.csv','.html']:
            b=p.read_bytes()
            b=b.replace(b"const root='../../../../../shots/attack_3/v001/'",b"// Review paths are relative to index.html")
            b=b.replace(b"media=root+'review/s03_body_v001/'",b"media='media/'").replace(b"art=root+'paint/S3/v001/canvas/'",b"art='canvas/'")
            for path,folder in [(media,'media'),(art,'canvas')]:
                b=b.replace(('../../../../../'+path.relative_to(D.parents[5]).as_posix()+'/').encode(),(folder+'/').encode())
            z.writestr(p.name,b)
    for path,name in [(media,'media'),(art,'canvas'),(entry,'entry4')]:
        for p in sorted(path.iterdir()):
            if p.suffix not in ['.png','.mp4']:continue
            if p.name.startswith('src_') or p.stem in ('scale','key_upper','source_arm'):continue
            z.write(p,name+'/'+p.name)
with ZipFile(target) as z:
    assert z.testzip() is None
    names=z.namelist()
    assert len([n for n in names if n.startswith('canvas/')])==144
    for row in rows:
        for k in ('1024','2048'):assert sha(z.read('canvas/'+row['file_'+k]))==row['sha256_'+k]
    for row in extras:assert sha(z.read('entry4/'+row['file']))==row['sha256']
    html=z.read('index.html').decode()
    assert '../' not in html and "art='canvas/'" in html and "media='media/'" in html
    links=re.findall(r'\]\(([^)]+)\)',z.read('CHECK.md').decode())
    links+=re.findall('(?:href|src)="([^"]+)"',html)
    links+=['media/'+name+'.png' for name in re.findall('data-img="([^"]+)"',html)]
    links+=['media/'+name+'.mp4' for name in re.findall('data-mode="([^"]+)"',html)]
    assert not [n for n in links if n!='#' and n not in names]
    print(len(names),'entries. Colour files, CSV hash list, links and ZIP CRC passed.',len(links),'links')
print(target.stat().st_size,sha(target.read_bytes()))
