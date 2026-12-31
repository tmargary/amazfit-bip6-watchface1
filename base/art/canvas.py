"""RGBA canvas and PNG writer using only the Python standard library."""
import struct
import zlib


class Canvas:
    def __init__(self, w, h, color=(0, 0, 0, 0)):
        self.w, self.h = w, h
        self.data = bytearray(bytes(color) * (w * h))

    def rect(self, x, y, w, h, color):
        for row in range(max(0, y), min(self.h, y + h)):
            left, right = max(0, x), min(self.w, x + w)
            if right > left:
                start = (row * self.w + left) * 4
                self.data[start:start + (right-left)*4] = bytes(color) * (right-left)

    def paste(self, other, x, y):
        for yy in range(other.h):
            for xx in range(other.w):
                offset = (yy * other.w + xx) * 4
                color = other.data[offset:offset+4]
                if color[3]:
                    self.rect(x+xx, y+yy, 1, 1, color)

    def save(self, path):
        def chunk(kind, data):
            return struct.pack('!I', len(data)) + kind + data + struct.pack('!I', zlib.crc32(kind+data))
        raw = b''.join(b'\0' + self.data[y*self.w*4:(y+1)*self.w*4] for y in range(self.h))
        header = struct.pack('!2I5B', self.w, self.h, 8, 6, 0, 0, 0)
        path.parent.mkdir(parents=True, exist_ok=True)
        payload = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', header) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
        temporary = path.with_name(path.stem + '.tmp.png')
        temporary.write_bytes(payload)
        temporary.replace(path)
