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

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[5]
BASE = REPO / 'shots/hurt_1/v001/game/v005/dist/Astra/Astra.pck'
ATTACK = HERE.parents[1] / 's01_v004/work/b02/Astra.pck'
EDITOR = REPO / 'output/godot_pilot_v001/editor/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
BASE_HASH = '8bbe60fbea90eed3860130ff1bd6705bd836fddf0cf9e6b76dbb41f32781f2c5'
ATTACK_HASH = '3759e38df868f84026cc48ab65d18661f842b849af63240342ec0b19dc3b4b8b'
PREFIX = 'mods/Astra/'
UPPER = PREFIX + 'uppercut/'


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


def inputs(base, attack):
    base_raw = base.read_bytes()
    attack_raw = attack.read_bytes()
    require(digest(base_raw) == BASE_HASH, 'Expected Astra 0.1.4')
    require(digest(attack_raw) == ATTACK_HASH, 'Expected attack_2 b02')
    files = unpack(base_raw)
    rig = unpack(attack_raw)
    require(len(files) == 326 and len(rig) == 63, 'Wrong inventory')
    require(set(files) & set(rig) == {PREFIX+'AstraVisuals.tscn'}, 'Unexpected original collision')
    for path, data in rig.items():
        require(path.startswith(PREFIX), 'Unexpected input ' + path)
        key = UPPER + path.removeprefix(PREFIX)
        if key == UPPER+'AstraVisuals.tscn':
            # Only the scene's 61 external texture paths change. Keep the
            # animation tracks, textures and shader as authored.
            old = ('res://'+PREFIX+'art/').encode()
            require(data.count(old) == data.count(b'res://') == 61, 'Unexpected dependencies')
            data = data.replace(old, ('res://'+UPPER+'art/').encode())
        files[key] = data
    require(len({n.casefold() for n in files}) == 389, 'Output collision')
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', type=Path, default=BASE)
    parser.add_argument('--attack', type=Path, default=ATTACK)
    parser.add_argument('--godot', type=Path, default=EDITOR)
    parser.add_argument('--verify', action='store_true', help='Verify existing output without writing the package')
    parser.add_argument('--output', type=Path, default=HERE/'out/Astra.pck')
    args = parser.parse_args()
    release = args.output.resolve()
    require(args.verify or not release.exists(), 'Output exists. Use --verify or a new --output.')
    files = inputs(args.base, args.attack)
    hashes = {'res://'+key:digest(value) for key,value in files.items()}
    with tempfile.TemporaryDirectory(dir=HERE, prefix='.build-') as tmp:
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
            require(proc.returncode == 0 and f'ASTRA_OK {mode}' in log and 'ERROR:' not in log, log[:2000])
            print(log.strip())

        if not args.verify:
            for name,data in files.items():
                destination = source/name
                destination.parent.mkdir(parents=True,exist_ok=True)
                destination.write_bytes(data)
            godot('merge')
        raw = candidate.read_bytes()
        require(unpack(raw) == files, 'Output paths or bytes differ')
        godot('verify')
        if not args.verify:
            release.parent.mkdir(parents=True,exist_ok=True)
            with release.open('xb') as out:
                out.write(raw)
            require(digest(release.read_bytes()) == digest(raw), 'Copy failed')
    print(f'Files {len(files)}, bytes {len(raw)}, SHA256 {digest(raw)}')


if __name__ == '__main__':
    main()
