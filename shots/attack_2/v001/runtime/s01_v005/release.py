"""Build the install ZIP from the tested, three-file staging directory."""
import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
FILES = ('Astra.dll', 'Astra.json', 'Astra.pck')
PACK_SHA = '1a7860a8af815b30bf90b5cba74b10bc0e5b0cabcb6b04a527d03882b48b098b'


def digest(data):
    return hashlib.sha256(data).hexdigest().upper()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, default=HERE/'dist')
    parser.add_argument('--pack', type=Path, default=HERE/'pack/out/Astra.pck')
    parser.add_argument('--check-stage', action='store_true')
    opts = parser.parse_args()
    files = {name: (HERE/'src/bin/Release/net9.0'/name).read_bytes() for name in FILES[:2]}
    files['Astra.pck'] = opts.pack.read_bytes()
    manifest = json.loads(files['Astra.json'].decode('utf-8-sig'))
    if manifest['id'] != 'Astra' or manifest['version'] != '0.1.5' or manifest['affects_gameplay'] is not False:
        raise ValueError('Incorrect mod manifest')
    if digest(files['Astra.pck']).lower() != PACK_SHA:
        raise ValueError('Use the approved combined PCK')
    if opts.check_stage:
        for name, data in files.items():
            if (HERE/'host/game/mods/Astra'/name).read_bytes()!=data:
                raise ValueError(f'Test candidate differs from build: {name}')
    folder = opts.out
    folder.mkdir(exist_ok=True, parents=True)
    zip_path = folder/'Astra-v0.1.5.zip'
    with ZipFile(zip_path, 'x', ZIP_DEFLATED, compresslevel=6) as archive:
        for name,data in files.items():
            archive.writestr('Astra/'+name, data)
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
