#!/usr/bin/env python3
"""Generate the Green Circle TD app icon (1024x1024 PNG) with no third-party deps.

Draws a dark rounded background with a glowing green ring and a small inner dot,
echoing the in-game "green circle" tower motif.
"""
import math
import struct
import zlib
import sys

S = 1024  # icon size


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def build_pixels():
    bg_top = (18, 26, 22)
    bg_bottom = (12, 16, 19)
    green = (82, 217, 116)
    green_bright = (150, 245, 175)

    cx = cy = S / 2
    ring_r = S * 0.32
    ring_w = S * 0.055
    dot_r = S * 0.10

    rows = []
    for y in range(S):
        row = bytearray()
        vt = y / S
        for x in range(S):
            # Vertical gradient background.
            r, g, b = lerp(bg_top, bg_bottom, vt)
            dx = x - cx
            dy = y - cy
            dist = math.hypot(dx, dy)

            # Glowing ring.
            ring_d = abs(dist - ring_r)
            if ring_d < ring_w:
                t = 1 - (ring_d / ring_w)
                col = lerp(green, green_bright, t)
                r, g, b = lerp((r, g, b), col, min(1.0, t + 0.25))
            else:
                # Soft outer glow.
                glow = max(0.0, 1 - ring_d / (ring_w * 3))
                if glow > 0:
                    r, g, b = lerp((r, g, b), green, glow * 0.35)

            # Inner dot.
            if dist < dot_r:
                t = 1 - dist / dot_r
                r, g, b = lerp((r, g, b), green_bright, 0.85 * t + 0.15)

            row += bytes((r, g, b))
        rows.append(bytes(row))
    return rows


def write_png(path, rows):
    def chunk(tag, data):
        c = tag + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xffffffff)

    raw = bytearray()
    for row in rows:
        raw.append(0)  # filter type 0
        raw += row

    sig = b"\x89PNG\r\n\x1a\n"
    ihdr = struct.pack(">IIBBBBB", S, S, 8, 2, 0, 0, 0)  # 8-bit, truecolor RGB
    idat = zlib.compress(bytes(raw), 9)
    with open(path, "wb") as f:
        f.write(sig)
        f.write(chunk(b"IHDR", ihdr))
        f.write(chunk(b"IDAT", idat))
        f.write(chunk(b"IEND", b""))


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "icon_1024.png"
    write_png(out, build_pixels())
    print("wrote", out)
