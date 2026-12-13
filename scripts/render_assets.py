#!/usr/bin/env python3
"""Pure Python stdlib PNG asset generator (zero external dependencies).

Generates:
  - assets/icon.png (128x128 RGBA)
  - release_kit/screenshots/cover_gumroad_1280x720.png (1280x720 RGB)
  - release_kit/screenshots/thumb_gumroad_600x600.png (600x600 RGB)
"""

from __future__ import annotations

import math
import struct
import zlib
from pathlib import Path
from typing import Dict, Tuple

ROOT_DIR = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT_DIR / "assets"
SCREENSHOTS_DIR = ROOT_DIR / "release_kit" / "screenshots"

RGB = Tuple[int, int, int]
RGBA = Tuple[float, float, float, float]

FONT_5X7: Dict[str, Tuple[str, ...]] = {
    " ": ("00000", "00000", "00000", "00000", "00000", "00000", "00000"),
    "A": ("01110", "10001", "10001", "11111", "10001", "10001", "10001"),
    "B": ("11110", "10001", "10001", "11110", "10001", "10001", "11110"),
    "C": ("01110", "10001", "10000", "10000", "10000", "10001", "01110"),
    "D": ("11100", "10010", "10001", "10001", "10001", "10010", "11100"),
    "E": ("11111", "10000", "10000", "11110", "10000", "10000", "11111"),
    "F": ("11111", "10000", "10000", "11110", "10000", "10000", "10000"),
    "G": ("01110", "10001", "10000", "10111", "10001", "10001", "01110"),
    "H": ("10001", "10001", "10001", "11111", "10001", "10001", "10001"),
    "I": ("01110", "00100", "00100", "00100", "00100", "00100", "01110"),
    "J": ("00111", "00010", "00010", "00010", "10010", "10010", "01100"),
    "K": ("10001", "10010", "10100", "11000", "10100", "10010", "10001"),
    "L": ("10000", "10000", "10000", "10000", "10000", "10000", "11111"),
    "M": ("10001", "11011", "10101", "10101", "10001", "10001", "10001"),
    "N": ("10001", "11001", "10101", "10011", "10001", "10001", "10001"),
    "O": ("01110", "10001", "10001", "10001", "10001", "10001", "01110"),
    "P": ("11110", "10001", "10001", "11110", "10000", "10000", "10000"),
    "Q": ("01110", "10001", "10001", "10001", "10101", "10010", "01101"),
    "R": ("11110", "10001", "10001", "11110", "10100", "10010", "10001"),
    "S": ("01111", "10000", "10000", "01110", "00001", "00001", "11110"),
    "T": ("11111", "00100", "00100", "00100", "00100", "00100", "00100"),
    "U": ("10001", "10001", "10001", "10001", "10001", "10001", "01110"),
    "V": ("10001", "10001", "10001", "10001", "10001", "01010", "00100"),
    "W": ("10001", "10001", "10001", "10101", "10101", "11011", "10001"),
    "X": ("10001", "10001", "01010", "00100", "01010", "10001", "10001"),
    "Y": ("10001", "10001", "01010", "00100", "00100", "00100", "00100"),
    "Z": ("11111", "00001", "00010", "00100", "01000", "10000", "11111"),
    "0": ("01110", "10001", "10011", "10101", "11001", "10001", "01110"),
    "1": ("00100", "01100", "00100", "00100", "00100", "00100", "01110"),
    "2": ("01110", "10001", "00001", "00110", "01000", "10000", "11111"),
    "3": ("11110", "00001", "00001", "01110", "00001", "00001", "11110"),
    "4": ("00010", "00110", "01010", "10010", "11111", "00010", "00010"),
    "5": ("11111", "10000", "11110", "00001", "00001", "10001", "01110"),
    "6": ("01110", "10000", "11110", "10001", "10001", "10001", "01110"),
    "7": ("11111", "00001", "00010", "00100", "01000", "01000", "01000"),
    "8": ("01110", "10001", "10001", "01110", "10001", "10001", "01110"),
    "9": ("01110", "10001", "10001", "01111", "00001", "00001", "01110"),
    ".": ("00000", "00000", "00000", "00000", "00000", "01100", "01100"),
    ",": ("00000", "00000", "00000", "00000", "00110", "00100", "01000"),
    ":": ("00000", "01100", "01100", "00000", "01100", "01100", "00000"),
    "-": ("00000", "00000", "00000", "11111", "00000", "00000", "00000"),
    "_": ("00000", "00000", "00000", "00000", "00000", "00000", "11111"),
    "+": ("00000", "00100", "00100", "11111", "00100", "00100", "00000"),
    "/": ("00001", "00010", "00010", "00100", "01000", "01000", "10000"),
    "|": ("00100", "00100", "00100", "00100", "00100", "00100", "00100"),
    "&": ("01100", "10010", "10100", "01000", "10101", "10010", "01101"),
    "$": ("00100", "01111", "10100", "01110", "00101", "11110", "00100"),
    "(": ("00010", "00100", "01000", "01000", "01000", "00100", "00010"),
    ")": ("01000", "00100", "00010", "00010", "00010", "00100", "01000"),
    "#": ("01010", "11111", "01010", "01010", "11111", "01010", "00000"),
    "!": ("00100", "00100", "00100", "00100", "00100", "00000", "00100"),
}


def _png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    chunk = chunk_type + data
    crc = zlib.crc32(chunk) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + chunk + struct.pack(">I", crc)


def _encode_png(width: int, height: int, pixels: bytes, color_type: int) -> bytes:
    bpp = 4 if color_type == 6 else 3
    stride = width * bpp
    rows = [b"\x00" + pixels[y * stride : (y + 1) * stride] for y in range(height)]
    ihdr = struct.pack(">IIBBBBB", width, height, 8, color_type, 0, 0, 0)
    compressed = zlib.compress(b"".join(rows), level=6)
    return (
        b"\x89PNG\r\n\x1a\n"
        + _png_chunk(b"IHDR", ihdr)
        + _png_chunk(b"IDAT", compressed)
        + _png_chunk(b"IEND", b"")
    )


def _blend_rgba(dst: RGBA, src: RGBA) -> RGBA:
    sa = src[3]
    da = dst[3]
    out_a = sa + da * (1.0 - sa)
    if out_a <= 1e-9:
        return (0.0, 0.0, 0.0, 0.0)
    return (
        (src[0] * sa + dst[0] * da * (1.0 - sa)) / out_a,
        (src[1] * sa + dst[1] * da * (1.0 - sa)) / out_a,
        (src[2] * sa + dst[2] * da * (1.0 - sa)) / out_a,
        out_a,
    )


def _in_rounded_rect(x: float, y: float, x0: float, y0: float, x1: float, y1: float, r: float) -> bool:
    if x < x0 or x > x1 or y < y0 or y > y1:
        return False
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def _point_to_seg(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    vx, vy = bx - ax, by - ay
    wx, wy = px - ax, py - ay
    den = vx * vx + vy * vy
    if den <= 1e-12:
        return math.hypot(wx, wy)
    t = max(0.0, min(1.0, (wx * vx + wy * vy) / den))
    return math.hypot(px - (ax + t * vx), py - (ay + t * vy))


def render_icon_128(out_path: Path) -> None:
    size = 128
    buf = bytearray(size * size * 4)
    for y in range(size):
        v = (y + 0.5) / size
        for x in range(size):
            u = (x + 0.5) / size
            col: RGBA = (0.0, 0.0, 0.0, 0.0)
            if _in_rounded_rect(u, v, 0.04, 0.04, 0.96, 0.96, 0.22):
                t = max(0.0, min(1.0, 0.45 * u + 0.55 * v))
                col = (15.0 + 22.0 * t, 23.0 + 76.0 * t, 42.0 + 193.0 * t, 1.0)
                if not _in_rounded_rect(u, v, 0.08, 0.08, 0.92, 0.92, 0.18):
                    col = _blend_rgba(col, (147.0, 197.0, 253.0, 0.35))
                # Shield emblem
                if _in_rounded_rect(u, v, 0.20, 0.18, 0.80, 0.78, 0.14):
                    col = _blend_rgba(col, (248.0, 250.0, 252.0, 0.96))
                # Pulse wave inside shield
                segs = [
                    (0.26, 0.50, 0.38, 0.50),
                    (0.38, 0.50, 0.46, 0.32),
                    (0.46, 0.32, 0.55, 0.66),
                    (0.55, 0.66, 0.63, 0.44),
                    (0.63, 0.44, 0.74, 0.44),
                ]
                for ax, ay, bx, by in segs:
                    if _point_to_seg(u, v, ax, ay, bx, by) <= 0.032:
                        col = _blend_rgba(col, (37.0, 99.0, 235.0, 1.0))
                # Emerald MCP badge dot
                if math.hypot(u - 0.76, v - 0.76) <= 0.14:
                    if math.hypot(u - 0.76, v - 0.76) >= 0.11:
                        col = _blend_rgba(col, (15.0, 23.0, 42.0, 1.0))
                    else:
                        col = _blend_rgba(col, (16.0, 185.0, 129.0, 1.0))
            idx = (y * size + x) * 4
            buf[idx] = int(max(0, min(255, round(col[0]))))
            buf[idx + 1] = int(max(0, min(255, round(col[1]))))
            buf[idx + 2] = int(max(0, min(255, round(col[2]))))
            buf[idx + 3] = int(max(0, min(255, round(col[3] * 255.0))))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(_encode_png(size, size, bytes(buf), 6))


class CanvasRGB:
    def __init__(self, width: int, height: int, bg: RGB) -> None:
        self.width = width
        self.height = height
        self.buf = bytearray(bytes(bg) * (width * height))

    def fill_gradient_bg(self, top: RGB, bottom: RGB) -> None:
        w = self.width
        h = self.height
        for y in range(h):
            t = y / max(1, h - 1)
            r = int(top[0] + (bottom[0] - top[0]) * t)
            g = int(top[1] + (bottom[1] - top[1]) * t)
            b = int(top[2] + (bottom[2] - top[2]) * t)
            row = bytes((r, g, b)) * w
            self.buf[y * w * 3 : (y + 1) * w * 3] = row

    def fill_rect(self, x0: int, y0: int, x1: int, y1: int, color: RGB) -> None:
        cx0 = max(0, x0)
        cx1 = min(self.width, x1)
        cy0 = max(0, y0)
        cy1 = min(self.height, y1)
        if cx0 >= cx1 or cy0 >= cy1:
            return
        row = bytes(color) * (cx1 - cx0)
        stride = self.width * 3
        for y in range(cy0, cy1):
            start = y * stride + cx0 * 3
            self.buf[start : start + len(row)] = row

    def stroke_rect(self, x0: int, y0: int, x1: int, y1: int, thickness: int, color: RGB) -> None:
        self.fill_rect(x0, y0, x1, y0 + thickness, color)
        self.fill_rect(x0, y1 - thickness, x1, y1, color)
        self.fill_rect(x0, y0, x0 + thickness, y1, color)
        self.fill_rect(x1 - thickness, y0, x1, y1, color)

    def draw_text(self, x: int, y: int, text: str, scale: int, color: RGB) -> None:
        cursor = x
        upper = text.upper()
        for ch in upper:
            glyph = FONT_5X7.get(ch, FONT_5X7[" "])
            for gy, row_bits in enumerate(glyph):
                for gx, bit in enumerate(row_bits):
                    if bit == "1":
                        px0 = cursor + gx * scale
                        py0 = y + gy * scale
                        self.fill_rect(px0, py0, px0 + scale, py0 + scale, color)
            cursor += 6 * scale


def render_cover_1280x720(out_path: Path) -> None:
    c = CanvasRGB(1280, 720, (15, 23, 42))
    c.fill_gradient_bg((12, 18, 36), (23, 37, 84))

    # Top accent bar & badge
    c.fill_rect(0, 0, 1280, 8, (56, 189, 248))
    c.fill_rect(64, 52, 420, 96, (30, 58, 138))
    c.stroke_rect(64, 52, 420, 96, 2, (96, 165, 250))
    c.draw_text(84, 64, "DEVPULSE LABS // VSIX + PRO KIT", 3, (224, 242, 254))

    # Hero title
    c.draw_text(64, 132, "DEVPULSE MCP &", 7, (248, 250, 252))
    c.draw_text(64, 198, "OPENAPI GUARDIAN", 7, (56, 189, 248))
    c.draw_text(64, 274, "VS CODE + CURSOR + WINDSURF EXTENSION", 3, (148, 163, 184))

    # 4 feature cards
    cards = [
        (64, 344, 592, 486, (16, 185, 129), "1. INSTANT MCP GENERATOR", "24 APIFY & UVX SERVERS PRE-WIRED"),
        (628, 344, 1216, 486, (245, 158, 11), "2. OPENAPI 3.X DIFF AUDIT", "BREAKING CHANGES + IDE DIAGNOSTICS"),
        (64, 510, 592, 652, (56, 189, 248), "3. CSP HEADERS A+ GRADER", "CLOUDFLARE _HEADERS & VERCEL.JSON"),
        (628, 510, 1216, 652, (244, 63, 94), "4. AI-READY + SECRET SCAN", "LLMS.TXT + 14 AI BOTS + ZERO LEAKS"),
    ]
    for x0, y0, x1, y1, accent, title, sub in cards:
        c.fill_rect(x0, y0, x1, y1, (15, 23, 42))
        c.stroke_rect(x0, y0, x1, y1, 2, (51, 65, 85))
        c.fill_rect(x0, y0, x0 + 10, y1, accent)
        c.draw_text(x0 + 28, y0 + 28, title, 3, (248, 250, 252))
        c.draw_text(x0 + 28, y0 + 78, sub, 2, (203, 213, 225))

    # Price pill top right
    c.fill_rect(900, 52, 1216, 108, (16, 185, 129))
    c.draw_text(924, 69, "$29 SOLO | $59 TEAM", 3, (15, 23, 42))

    # Footer bar
    c.draw_text(64, 676, "ZERO NPM DEPS  |  100% LOCAL  |  WHITE-LABEL HTML & SARIF 2.1.0", 2, (148, 163, 184))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(_encode_png(1280, 720, bytes(c.buf), 2))


def render_thumb_600x600(out_path: Path) -> None:
    c = CanvasRGB(600, 600, (15, 23, 42))
    c.fill_gradient_bg((15, 23, 42), (30, 58, 138))
    c.stroke_rect(24, 24, 576, 576, 4, (56, 189, 248))
    c.draw_text(56, 72, "DEVPULSE", 6, (248, 250, 252))
    c.draw_text(56, 136, "GUARDIAN", 6, (56, 189, 248))
    c.fill_rect(56, 212, 544, 220, (16, 185, 129))
    c.draw_text(56, 256, "MCP 24 SERVERS", 4, (224, 242, 254))
    c.draw_text(56, 306, "OPENAPI 3.X DIFF", 4, (224, 242, 254))
    c.draw_text(56, 356, "CSP A+ & LLMS.TXT", 4, (224, 242, 254))
    c.draw_text(56, 406, "SECRET LEAK SCAN", 4, (224, 242, 254))
    c.fill_rect(56, 476, 544, 542, (16, 185, 129))
    c.draw_text(86, 496, "VSIX + PRO $29/$59", 4, (15, 23, 42))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(_encode_png(600, 600, bytes(c.buf), 2))


def main() -> int:
    render_icon_128(ASSETS_DIR / "icon.png")
    render_cover_1280x720(SCREENSHOTS_DIR / "cover_gumroad_1280x720.png")
    render_thumb_600x600(SCREENSHOTS_DIR / "thumb_gumroad_600x600.png")
    print("Rendered assets/icon.png (128x128), cover_gumroad_1280x720.png (1280x720), thumb_gumroad_600x600.png (600x600)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
