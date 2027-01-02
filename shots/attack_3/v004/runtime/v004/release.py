"""Build the install ZIP from the versioned runtime and validated resource pack."""
import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
FILES = ('Astra.dll', 'Astra.json', 'Astra.pck')
PACK_SHA = '6fae615ccbf2607f88cb9efa3efe6f0869e5bc3a089b8ad83f4eb688262a987c'


def digest(data):
    return hashlib.sha256(data).hexdigest().upper()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, default=HERE/'dist')
    parser.add_argument('--pack', type=Path, required=True, help='Unchanged Astra.pck from the v0.1.8 package')
    parser.add_argument('--check-stage', action='store_true')
    opts = parser.parse_args()
    files = {name: (HERE/'src/bin/Release/net9.0'/name).read_bytes() for name in FILES[:2]}
    files['Astra.pck'] = opts.pack.read_bytes()
    manifest = json.loads(files['Astra.json'].decode('utf-8-sig'))
    if manifest['id'] != 'Astra' or manifest['version'] != '0.1.9' or manifest['affects_gameplay'] is not False:
        raise ValueError('Incorrect mod manifest')
    if digest(files['Astra.pck']).lower() != PACK_SHA:
        raise ValueError('Use the approved combined PCK')
    if opts.check_stage:
        for name, data in files.items():
            if (HERE/'host/game/mods/Astra'/name).read_bytes()!=data:
                raise ValueError(f'Test candidate differs from build: {name}')
    folder = opts.out
    folder.mkdir(exist_ok=True, parents=True)
    zip_path = folder/'Astra-v0.1.9.zip'
    with ZipFile(zip_path, 'x', ZIP_DEFLATED, compresslevel=6) as archive:
        for name,data in files.items():
            item = ZipInfo('Astra/'+name)
            item.create_system = 3
            item.external_attr = 0o100644 << 16
            archive.writestr(item, data, compress_type=ZIP_DEFLATED, compresslevel=6)
    with ZipFile(zip_path) as archive:
        if len(archive.namelist()) != 3 or any(archive.read('Astra/'+name)!=data for name,data in files.items()):
            raise ValueError('Package readback failed')
    with (folder/'SHA256SUMS.txt').open('x', encoding='ascii', newline='\n') as f:
        print(digest(zip_path.read_bytes()), zip_path.name, sep='  ',file=f)
        for name,data in files.items():
            print(digest(data), 'Astra/'+name, sep='  ',file=f)
    print(zip_path.name, zip_path.stat().st_size, digest(zip_path.read_bytes()))


if __name__=='__main__':
    main()
