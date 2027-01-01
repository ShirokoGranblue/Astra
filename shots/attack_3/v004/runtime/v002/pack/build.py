"""Fit the released uppercut to the v004 skeleton without changing the other tracks."""
import argparse
import hashlib
import json
import os
import re
from pathlib import Path
import shutil
import struct
import subprocess
import tempfile
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[5]
BASE = HERE.parents[1]/'v001/dist/Astra-v0.1.7.zip'
OUTPUT = HERE.parent / '.local/pack/Astra.pck'
EDITOR = REPO / 'output/godot_pilot_v001/editor/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
BASE_HASH = '3470a3fad726ed320f2820906eaf4cc689c66d914e96de78679c0a36d44fd83f'
SCENE = 'mods/Astra/attack_3/Astra.tscn'


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def unpack(raw):
    """Read only plain Godot v3 archives. Never trust paths from the directory."""
    *header, base, pos = struct.unpack_from('<4sIIIIIQQ', raw)
    require(header == [b'GDPC', 3, 4, 5, 1, 2] and 104 <= base < pos < len(raw), 'Unexpected PCK format')
    count, = struct.unpack_from('<I', raw, pos)
    limit = pos
    pos += 4
    end = base
    files = {}
    names = set()
    for _ in range(count):
        length, = struct.unpack_from('<I', raw, pos)
        pos += 4
        name = raw[pos:pos+length].rstrip(b'\0').decode('utf8')
        pos += length
        offset, size, checksum, flags = struct.unpack_from('<QQ16sI', raw, pos)
        pos += 36
        start = base + offset
        require(flags == 0 and end <= start < start+size <= limit, 'Invalid entry ' + name)
        end = start + size
        require(not any(c in name for c in '\\:\0') and all(s not in ('', '.', '..') for s in name.split('/')), 'Invalid path')
        require(name.casefold() not in names, 'Duplicate entry ' + name)
        names.add(name.casefold())
        data = raw[start:end]
        require(hashlib.md5(data).digest() == checksum, 'Godot entry mismatch ' + name)
        files[name] = data
    require(pos == len(raw), 'Unexpected trailing entries')
    return files


def read_archive(path):
    if path.suffix.lower() == '.zip':
        with ZipFile(path) as package:
            return package.read('Astra/Astra.pck')
    return path.read_bytes()


def join_scene(original, serialized):
    """Godot generates random texture IDs. Splice only the baked clip, by path."""
    def textures(text):
        pairs = re.findall(r'^\[ext_resource type="Texture2D" path="([^"]+)" id="([^"]+)"\]', text, re.M)
        require(len(pairs) == 61, 'Missing rig textures')
        return dict(pairs)

    scene = original.decode()
    ids = textures(scene)
    mapping = {key:ids[path] for path,key in textures(serialized).items()}
    start = serialized.index('[sub_resource type="Animation" id="Animation_shared_upper"]')
    anim = serialized[start:serialized.index('\n[',start)].rstrip()
    anim = re.sub(r'ExtResource\("([^"]+)"\)',lambda m:f'ExtResource("{mapping[m[1]]}")',anim)
    where = scene.index('[sub_resource type="AnimationLibrary"')
    scene = scene[:where]+anim+'\n\n'+scene[where:]
    scene = scene.replace('&"attack_3": SubResource', '&"attack_2": SubResource("Animation_shared_upper"),\n&"attack_3": SubResource',1)
    scene = scene.replace('load_steps=76 ', 'load_steps=77 ',1)

    # Visible on uppercut keys 12-39 only. Broaden the vertical weights to
    # keep the underarm triangles facing forward through the raised elbow.
    start = scene.index('[node name="Underarm_Skin"')
    end = scene.index('\n[node',start)
    mesh = scene[start:end]
    coords = list(map(float,re.search(r'polygon = PackedVector2Array\(([^)]+)\)',mesh)[1].split(',')))
    names = re.findall(r'/(\w+)", PackedFloat32Array',mesh)
    require(names == ['SideR','ArmPitR','SideChestR','StrapR'], 'Unexpected underarm weights')
    weights = [[],[],[],[]]
    for x,y in zip(coords[::2],coords[1::2],strict=True):
        u = min(1,max(0,(x-852)/64))
        v = min(1,max(0,(y-515)/62))
        v = v*v*(3-2*v)
        for group,value in zip(weights,[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],strict=True):
            group.append(format(value,'.9g'))
    values = iter(weights)
    mesh = re.sub(r'PackedFloat32Array\([^)]+\)', lambda _: 'PackedFloat32Array('+', '.join(next(values))+')',mesh)
    return (scene[:start]+mesh+scene[end:]).encode()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', type=Path, default=BASE)
    parser.add_argument('--godot', type=Path, default=EDITOR)
    parser.add_argument('--verify', action='store_true', help='Verify existing output without writing the package')
    parser.add_argument('--output', type=Path, default=OUTPUT)
    args = parser.parse_args()
    release = args.output.resolve()
    require(args.verify or not release.exists(), 'Output exists. Use --verify or a new --output.')
    base = read_archive(args.base)
    require(digest(base) == BASE_HASH, 'Expected Astra v0.1.7')
    files = unpack(base)
    require(len(files) == 479, 'Incorrect base inventory')
    hashes = {'res://'+key:digest(value) for key,value in files.items()}
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUTPUT.parent, prefix='.build-') as tmp:
        run = Path(tmp)
        source = run/'assets'
        candidate = release if args.verify else run/'Astra.pck'
        env = os.environ.copy()
        for name in ('APPDATA','LOCALAPPDATA','TEMP','TMP','DOTNET_CLI_HOME'):
            (run/name).mkdir()
            env[name] = str(run/name)
        env['DOTNET_CLI_TELEMETRY_OPTOUT'] = '1'

        baseline = run/'base.pck'
        baseline.write_bytes(base)
        joined = run/'joined.tscn'

        def godot(mode):
            pack, dest = (baseline,joined) if mode=='retarget' else (candidate,source)
            project = run/mode
            project.mkdir()
            (project/'project.godot').write_text('config_version=5\n', encoding='utf8')
            (project/'hashes.json').write_text(json.dumps(hashes,sort_keys=True), encoding='utf8')
            shutil.copyfile(HERE/'merge.gd', project/'merge.gd')
            proc = subprocess.run([args.godot.resolve(), '--headless', '--path', project, '--log-file', run/(mode+'.log'),
                                   '--script', 'res://merge.gd', '--', mode, pack.as_posix(), dest.as_posix()],
                                  env=env, cwd=project, capture_output=True, timeout=90)
            log = (proc.stdout + proc.stderr).decode('utf8', errors='replace')
            # Windows may deny access to its certificate store in the offline test sandbox.
            checked = log.replace('ERROR: Failed to read the root certificate store.', '')
            require(proc.returncode == 0 and f'ASTRA_OK {mode}' in log and 'ERROR:' not in checked, log[:2000])
            print(log.strip())

        godot('retarget')
        files[SCENE] = join_scene(files[SCENE], joined.read_text(encoding='utf8'))
        hashes['res://'+SCENE] = digest(files[SCENE])
        if not args.verify:
            for name,data in files.items():
                destination = source/name
                destination.parent.mkdir(parents=True,exist_ok=True)
                destination.write_bytes(data)
            godot('merge')
        raw = candidate.read_bytes()
        require(unpack(raw) == files, 'Output paths or bytes differ')
        require(b'AstraTrialDriver' not in raw, 'Unexpected trial dependency')
        godot('verify')
        if not args.verify:
            release.parent.mkdir(parents=True,exist_ok=True)
            with release.open('xb') as out:
                out.write(raw)
            require(digest(release.read_bytes()) == digest(raw), 'Copy failed')
    print(f'Files {len(files)}, bytes {len(raw)}, SHA256 {digest(raw)}')


if __name__ == '__main__':
    main()
