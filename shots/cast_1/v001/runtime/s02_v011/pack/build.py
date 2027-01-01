"""Merge two approved Godot 4.5.1 archives and check a cold load."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import struct
import subprocess
import tempfile
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[5]
BASE = REPO / 'shots/attack_2/v001/runtime/s01_v005/dist/Astra-v0.1.5.zip'
CAST = REPO / 'shots/cast_1/v001/review/s02_return_v011/game/resources/AstraTrialDriver.pck'
RELEASE = HERE.parent / 'dist/Astra-v0.1.6.zip'
OUTPUT = HERE.parent / '.local/pack/Astra.pck'
EDITOR = REPO / 'output/godot_pilot_v001/editor/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
BASE_HASH = '1a7860a8af815b30bf90b5cba74b10bc0e5b0cabcb6b04a527d03882b48b098b'
CAST_HASH = '6c154fa8924044fcda343ae40d845fc61417a49ab78fdbf11bafe2e04b792786'
RELEASE_HASH = 'ef94318bbaf3b7a3affcf4a7f748548fed6d18f7ce0c7a9f191f23e9df76caba'
OLD = 'mods/AstraTrialDriver/'
NEW = 'mods/Astra/cast_1/'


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


def inputs(base, cast):
    base_raw = read_archive(base)
    require(digest(base_raw) == BASE_HASH, 'Expected Astra 0.1.5')
    files = unpack(base_raw)
    require(len(files) == 389 and not any(key.startswith(NEW) for key in files), 'Unexpected base assets')
    raw = read_archive(cast)
    source_hash = digest(raw)
    if source_hash == RELEASE_HASH:
        # Repository checkouts can reuse only the 28 approved assets in the published ZIP.
        files.update({k:v for k,v in unpack(raw).items() if k.startswith(NEW)})
    else:
        require(source_hash == CAST_HASH, 'Expected the approved cast_1 v011 pack or v0.1.6 release')
        rig = unpack(raw)
        scene = rig.pop(OLD+'Starlight.tscn')
        old = ('res://'+OLD).encode()
        require(len(rig) == 27 and scene.count(old) == scene.count(b'res://') == 27, 'Unexpected dependencies')
        for path, data in rig.items():
            require(path.startswith(OLD) and path.endswith('.res'), 'Unexpected texture ' + path)
            require(scene.count(('res://'+path+'"').encode()) == 1, 'Missing texture reference ' + path)
            files[NEW+path.removeprefix(OLD)] = data
        files[NEW+'Starlight.tscn'] = scene.replace(old, ('res://'+NEW).encode())
    require(len({n.casefold() for n in files}) == 417, 'Output collision')
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', type=Path, default=BASE)
    parser.add_argument('--cast', type=Path, default=CAST if CAST.is_file() else RELEASE)
    parser.add_argument('--godot', type=Path, default=EDITOR)
    parser.add_argument('--verify', action='store_true', help='Verify existing output without writing the package')
    parser.add_argument('--output', type=Path, default=OUTPUT)
    args = parser.parse_args()
    release = args.output.resolve()
    require(args.verify or not release.exists(), 'Output exists. Use --verify or a new --output.')
    files = inputs(args.base, args.cast)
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

        def godot(mode):
            project = run/mode
            project.mkdir()
            (project/'project.godot').write_text('config_version=5\n', encoding='utf8')
            (project/'hashes.json').write_text(json.dumps(hashes,sort_keys=True), encoding='utf8')
            shutil.copyfile(HERE/'merge.gd', project/'merge.gd')
            proc = subprocess.run([args.godot.resolve(), '--headless', '--path', project, '--log-file', run/(mode+'.log'),
                                   '--script', 'res://merge.gd', '--', mode, candidate.as_posix(), source.as_posix()],
                                  env=env, cwd=project, capture_output=True, timeout=90)
            log = (proc.stdout + proc.stderr).decode('utf8', errors='replace')
            # Windows may deny access to its certificate store in the offline test sandbox.
            checked = log.replace('ERROR: Failed to read the root certificate store.', '')
            require(proc.returncode == 0 and f'ASTRA_OK {mode}' in log and 'ERROR:' not in checked, log[:2000])
            print(log.strip())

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
