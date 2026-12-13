#!/usr/bin/env python3
"""Deterministic Offline Pro License Key Batch Generator (Gumroad #17).

Bit-aligned with validateLicenseKey() and computeOfflineLicenseChecksum() in src/analyzer.js.
Never commit generated key pools (.local_keys/) to public git repositories.
"""

from __future__ import annotations

import argparse
import csv
import re
import secrets
import sys
from pathlib import Path

SEG_ALPHABET = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ"
KEY_REGEX = re.compile(r"^DEVP-PRO-([A-Z0-9]{4})-([A-Z0-9]{4})-([0-9A-F]{4})$")
SEG_CHARS_REGEX = re.compile(r"[^A-Z0-9]")


def fnv1a32(text: str) -> int:
    """Exact 32-bit FNV-1a mirror of fnv1a32() in src/analyzer.js."""
    h = 0x811C9DC5
    for ch in text:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


def compute_offline_license_checksum(seg1: str, seg2: str) -> str:
    """Exact mirror of computeOfflineLicenseChecksum() in src/analyzer.js."""
    s1 = str(seg1 or "").upper()
    s2 = str(seg2 or "").upper()
    h = fnv1a32(f"DEVP-PRO-V1:{s1}-{s2}")
    folded = (h ^ (h >> 16)) & 0xFFFF
    return f"{folded:04X}"


def normalize_segment(raw: str, pad_char: str = "X") -> str:
    """Normalize a 4-character alphanumeric license segment ([A-Z0-9]{4})."""
    cleaned = SEG_CHARS_REGEX.sub("", str(raw or "").upper())
    return cleaned[:4].ljust(4, pad_char)


def build_key(seg1: str, seg2: str) -> str:
    """Build a single offline-verifiable DEVP-PRO-XXXX-XXXX-CCCC license key."""
    s1 = normalize_segment(seg1, "X")
    s2 = normalize_segment(seg2, "0")
    checksum = compute_offline_license_checksum(s1, s2)
    return f"DEVP-PRO-{s1}-{s2}-{checksum}"


def verify_key(raw_key: str) -> bool:
    """Verify format and FNV-1a folded checksum identically to JS validateLicenseKey()."""
    normalized = str(raw_key or "").strip().upper()
    match = KEY_REGEX.match(normalized)
    if not match:
        return False
    expected = compute_offline_license_checksum(match.group(1), match.group(2))
    return match.group(3) == expected


def generate_batch(count: int, prefix: str = "SOLO") -> list[str]:
    """Generate `count` unique offline-verified Pro license keys using CSPRNG."""
    if count < 1 or count > 10000:
        raise ValueError("count must be between 1 and 10000")
    s1 = normalize_segment(prefix, "X")
    seen: set[str] = set()
    keys: list[str] = []
    while len(keys) < count:
        s2 = "".join(secrets.choice(SEG_ALPHABET) for _ in range(4))
        key = build_key(s1, s2)
        if key not in seen:
            seen.add(key)
            keys.append(key)
    return keys


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate offline-verified DevPulse Guardian Pro license keys"
    )
    parser.add_argument("--count", type=int, default=200, help="Number of unique keys (1-10000)")
    parser.add_argument("--prefix", type=str, default="SOLO", help="4-char prefix (e.g. SOLO, TEAM)")
    parser.add_argument("--out", type=Path, default=None, help="Output file (.txt or .csv)")
    args = parser.parse_args()

    keys = generate_batch(args.count, prefix=args.prefix)
    if args.out is not None:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        if args.out.suffix.lower() == ".csv":
            with args.out.open("w", encoding="utf-8", newline="") as fh:
                writer = csv.writer(fh)
                writer.writerow(["license_key"])
                for key in keys:
                    writer.writerow([key])
        else:
            args.out.write_text("\n".join(keys) + "\n", encoding="utf-8")
        print(f"Generated {len(keys)} keys -> {args.out}")
    else:
        for key in keys[:10]:
            print(key)
    return 0


if __name__ == "__main__":
    sys.exit(main())
