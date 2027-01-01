"""Append the native attack_3 v004 character to Astra 0.1.6 and cold-load the result."""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
import tempfile
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[5]
BASE = REPO / 'shots/cast_1/v001/runtime/s02_v011/dist/Astra-v0.1.6.zip'
RIG = HERE.parents[2] / 'godot'
OUTPUT = HERE.parent / '.local/pack/Astra.pck'
EDITOR = REPO / 'output/godot_pilot_v001/editor/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
BASE_HASH = 'ef94318bbaf3b7a3affcf4a7f748548fed6d18f7ce0c7a9f191f23e9df76caba'
SCENE_HASH = '844e34131adfd2ffbd3e3e8f8fe113972f2a73628ebb8db7e480a9c626489df2'
TEXTURE_HASH = 'c6d7d2c2db73805cadd8dbd0eb7b42a0313050ca3e8878e04d38344c6b92aa16'
NEW = 'mods/Astra/attack_3/'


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


def portable(data):
    """Keep the imported WebP verbatim. A game PCK does not mount the editor's import cache."""
    width, height = struct.unpack_from('<II', data, 8)
    encoding, w, h, mipmaps, fmt, size = struct.unpack_from('<IHHIII', data, 36)
    require((encoding,w,h,mipmaps,fmt,size) == (2,width,height,0,5,len(data)-56), 'Unexpected texture format')
    require(data[56:60] == b'RIFF' and data[64:72] == b'WEBPVP8L', 'Expected lossless WebP')
    payload = struct.pack('<HHIIII', 0, 3, fmt, 1, width, height) + data[52:]
    encoded = base64.b64encode(payload).decode('ascii')
    return ('[gd_resource type="PortableCompressedTexture2D" format=3]\n\n[resource]\n'
            f'_data = PackedByteArray("{encoded}")\nsize_override = Vector2({width}, {height})\n').encode()


def inputs(base, rig):
    base_raw = read_archive(base)
    require(digest(base_raw) == BASE_HASH, 'Expected Astra 0.1.6')
    files = unpack(base_raw)
    require(len(files) == 417 and not any(key.startswith(NEW) for key in files), 'Unexpected base assets')
    scene = (rig/'character/Astra.tscn').read_bytes()
    require(digest(scene) == SCENE_HASH, 'Expected attack_3 v004')
    refs = re.findall(rb'res://character/art/([a-zA-Z0-9_]+)\.png"', scene)
    require(len(set(refs)) == scene.count(b'res://') == 61, 'Unexpected dependencies')
    signatures = []
    for ref in sorted(refs):
        stem = ref.decode('ascii')
        imports = (rig/'character/art'/(stem+'.png.import')).read_text(encoding='utf8')
        path = re.search(r'^path="res://(\.godot/imported/[\w.-]+\.ctex)"', imports, re.MULTILINE)
        require(path, 'Missing imported texture '+stem)
        data = (rig/path[1]).read_bytes()
        require(data.startswith(b'GST2'), 'Invalid texture '+stem)
        name = stem+'.ctex'
        signatures.append(name+' '+digest(data)+'\n')
        target = NEW+'art/'+stem+'.tres'
        files[target] = portable(data)
        scene = scene.replace(b'res://character/art/'+ref+b'.png"', ('res://'+target+'"').encode())
    require(digest(''.join(sorted(signatures)).encode()) == TEXTURE_HASH, 'Unexpected texture bytes')
    files[NEW+'Astra.tscn'] = scene
    require(len({n.casefold() for n in files}) == 479, 'Output collision')
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', type=Path, default=BASE)
    parser.add_argument('--rig', type=Path, default=RIG)
    parser.add_argument('--godot', type=Path, default=EDITOR)
    parser.add_argument('--verify', action='store_true', help='Verify existing output without writing the package')
    parser.add_argument('--output', type=Path, default=OUTPUT)
    args = parser.parse_args()
    release = args.output.resolve()
    require(args.verify or not release.exists(), 'Output exists. Use --verify or a new --output.')
    files = inputs(args.base, args.rig)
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
