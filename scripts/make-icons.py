#!/usr/bin/env python3
"""Generate PNG app icons without third-party libraries."""
from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


def png(width: int, height: int, rgba: bytes) -> bytes:
    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw = b"".join(b"\x00" + rgba[y * width * 4 : (y + 1) * width * 4] for y in range(height))
    return b"".join(
        [
            b"\x89PNG\r\n\x1a\n",
            chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)),
            chunk(b"IDAT", zlib.compress(raw, 9)),
            chunk(b"IEND", b""),
        ]
    )


def lerp(a: int, b: int, t: float) -> int:
    return int(a + (b - a) * t)


def draw_icon(size: int) -> bytes:
    pixels = bytearray(size * size * 4)
    cx = cy = (size - 1) / 2
    r_outer = size * 0.46
    r_inner = size * 0.34

    def setp(x: int, y: int, r: int, g: int, b: int, a: int = 255) -> None:
        i = (y * size + x) * 4
        pixels[i : i + 4] = bytes((r, g, b, a))

    for y in range(size):
        for x in range(size):
            dx = x - cx
            dy = y - cy
            dist = (dx * dx + dy * dy) ** 0.5
            # charcoal rounded square background
            nx = abs(dx) / (size * 0.48)
            ny = abs(dy) / (size * 0.48)
            corner = max(nx, ny)
            if corner > 1:
                setp(x, y, 0, 0, 0, 0)
                continue
            bg_t = y / size
            setp(x, y, lerp(28, 18, bg_t), lerp(22, 16, bg_t), lerp(16, 12, bg_t), 255)

            # honey hexagon
            ax, ay = abs(dx), abs(dy)
            hex_d = max(ax * 0.8660254 + ay * 0.5, ay)
            if hex_d < r_outer:
                t = hex_d / r_outer
                setp(x, y, lerp(240, 196, t), lerp(176, 122, t), lerp(42, 18, t), 255)
            if hex_d < r_inner:
                setp(x, y, 42, 32, 22, 255)

            # simple bee body
            body_rx = size * 0.13
            body_ry = size * 0.18
            if (dx / body_rx) ** 2 + ((dy + size * 0.01) / body_ry) ** 2 <= 1:
                stripe = int((dy + size) / (size * 0.045)) % 2 == 0
                if stripe:
                    setp(x, y, 240, 184, 48, 255)
                else:
                    setp(x, y, 36, 28, 18, 255)

            # wings
            wing_l = ((dx + size * 0.12) / (size * 0.11)) ** 2 + ((dy + size * 0.08) / (size * 0.07)) ** 2
            wing_r = ((dx - size * 0.12) / (size * 0.11)) ** 2 + ((dy + size * 0.08) / (size * 0.07)) ** 2
            if wing_l <= 1 or wing_r <= 1:
                setp(x, y, 255, 244, 214, 230)

            # head
            if dx * dx + (dy + size * 0.18) ** 2 <= (size * 0.055) ** 2:
                setp(x, y, 36, 28, 18, 255)

    return png(size, size, bytes(pixels))


def main() -> None:
    PUBLIC.mkdir(exist_ok=True)
    (PUBLIC / "apple-touch-icon.png").write_bytes(draw_icon(180))
    (PUBLIC / "icon-192.png").write_bytes(draw_icon(192))
    (PUBLIC / "icon-512.png").write_bytes(draw_icon(512))
    (PUBLIC / "favicon.png").write_bytes(draw_icon(32))
    print("wrote icons")


if __name__ == "__main__":
    main()
