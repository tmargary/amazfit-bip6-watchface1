"""Inspect actual Zeus ZAB/ZPK/device contents; never mistake previews for runtime tests."""
import io
import json
import struct
from pathlib import Path
import sys
import zipfile
import zlib


def pixels(png):
    """Width, height and RGBA rows of a PNG written by base/art/canvas.py."""
    width, height = struct.unpack('!2I', png[16:24])
    position, data = 8, b''
    while position < len(png):
        size = struct.unpack('!I', png[position:position+4])[0]
        if png[position+4:position+8] == b'IDAT':
            data += png[position+8:position+8+size]
        position += size + 12
    raw, stride = zlib.decompress(data), width*4 + 1
    return width, height, [raw[y*stride+1:(y+1)*stride] for y in range(height)]


def edge_error(png, packaged):
    """Mean opacity change, 0-255, of soft edge pixels after Zepp's conversion
    to a 256-color TGA. Large values mean visibly jagged edges on the watch."""
    if packaged[1:3] != b'\x01\x01':  # Not converted (tiny images stay PNG).
        return 0
    width, height, rows = pixels(png)
    stride = struct.unpack('<H', packaged[12:14])[0]
    palette = 18 + packaged[0]
    indexes = palette + 1024
    errors = [abs(packaged[palette + packaged[indexes+y*stride+x]*4 + 3] - rows[y][x*4+3])
              for y in range(height) for x in range(width) if 0 < rows[y][x*4+3] < 255]
    return sum(errors)/len(errors) if len(errors) >= 20 else 0


def audit(project, filename):
    source = json.loads((project / 'app.json').read_text(encoding='utf-8'))
    errors = []
    with zipfile.ZipFile(filename) as bundle:
        packages = [n for n in bundle.namelist() if n.endswith('.zpk')]
        if not packages:
            raise ValueError('No ZPK found in ZAB')
        for name in packages:
            with zipfile.ZipFile(io.BytesIO(bundle.read(name))) as package:
                with zipfile.ZipFile(io.BytesIO(package.read('device.zip'))) as device:
                    manifest = json.loads(device.read('app.json'))
                    version = manifest['app']['version']
                    api = manifest['runtime']['apiVersion']
                    print(f'{name}: version {version["name"]}, minimum API {api["minVersion"]}')
                    if version != source['app']['version']:
                        errors.append('Stale package: version does not match app.json')
                    if api['minVersion'].split('.')[0] != '1':
                        errors.append('Legacy WatchFace/hmUI source packaged using the newer runtime path')
                    if manifest['app']['appType'] != 'watchface':
                        errors.append('Package is not a watch face')
                    entry = manifest['module']['watchface']['path']
                    entries = [entry + ext for ext in ('.js', '.bin') if entry + ext in device.namelist()]
                    if not entries:
                        errors.append('Missing compiled watch face entry')
                    elif b'WidgetFactory' not in device.read(entries[0]):
                        errors.append('Compiled entry lacks the legacy widget runtime bootstrap')
                    # Every staged image must reach the package with content.
                    assets = project / 'assets/bip-6'
                    for file in assets.rglob('*.png'):
                        name = 'assets/' + file.relative_to(assets).as_posix()
                        if name not in device.namelist() or not device.getinfo(name).file_size:
                            errors.append(f'Missing packaged resource: {name}')
                            continue
                        change = edge_error(file.read_bytes(), device.read(name))
                        if change > 35:  # Mild cases, up to about 26, are not noticeable.
                            errors.append(f'Packaging damaged soft edges by {change:.0f}/255: {name}. Try a slightly different color')
    if errors:
        raise ValueError('\n'.join(sorted(set(errors))))
    print('PASS: current package version, legacy runtime bootstrap, entry and required device resources.')
    print('Hardware/simulator execution is still required.')


if __name__ == '__main__':
    try:
        project = Path(sys.argv[1])
        filename = max((project / 'dist').glob('*.zab'), key=lambda p: p.stat().st_mtime)
        print(filename)
        audit(project, filename)
    except (ValueError, KeyError, OSError, zipfile.BadZipFile) as error:
        print(f'FAIL: {error}')
        sys.exit(1)
