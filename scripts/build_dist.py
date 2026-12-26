#!/usr/bin/env python3
"""Deterministic VSIX OPC + Gumroad #17 Pro Kit builder (Python stdlib only)."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from typing import Any, Dict, List, Sequence, Tuple

ROOT_DIR = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = ROOT_DIR / "scripts"
DIST_DIR = ROOT_DIR / "dist"
FIXED_ZIP_DT = (2026, 12, 25, 0, 0, 0)

EXTENSION_FILES = (
    "package.json",
    "extension.js",
    "src/analyzer.js",
    "assets/icon.png",
    "assets/sidebar-icon.svg",
    "walkthrough/step1-scan.md",
    "walkthrough/step2-mcp.md",
    "walkthrough/step3-pro.md",
    "README.md",
    "CHANGELOG.md",
    "LICENSE",
)

ALLOWED_MARKETPLACE_CATEGORIES = {
    "Programming Languages",
    "Snippets",
    "Linters",
    "Themes",
    "Debuggers",
    "Formatters",
    "Keymaps",
    "SCM Providers",
    "Other",
    "Extension Packs",
    "Language Packs",
    "Data Science",
    "Machine Learning",
    "Visualization",
    "Notebooks",
    "Education",
    "Testing",
    "Chat",
    "AI",
}

FORBIDDEN_README_TOKENS = (
    "cr" + "eem.io",
    "openapi-payload-diff-" + "inspector-pro",
    "/guides/github-actions-sarif-pr-gate",
    "/guides/cisa-kev-sbom-soc2-checklist",
    "/guides/llms-txt-geo-audit-checklist",
)

PUBLIC_RELEASE_FORBIDDEN_TOKENS = (
    "pro-kit",
    "gumroad_listing",
    "gumroad",
    ".local_keys",
    "generate_license_batch",
    "license_key",
    "keys.txt",
    "keys.csv",
)

SHA256_LINE_RE = re.compile(r"^([0-9a-f]{64})  (.+)$")


def read_png_dimensions(path: Path) -> Tuple[int, int]:
    raw = path.read_bytes()
    if len(raw) < 24 or raw[:8] != b"\x89PNG\r\n\x1a\n" or raw[12:16] != b"IHDR":
        raise ValueError(f"Invalid PNG file: {path}")
    width, height = struct.unpack(">II", raw[16:24])
    return int(width), int(height)


def detect_js_runtime() -> Tuple[str, List[str]]:
    for candidate in (
        shutil.which("node"),
        "/opt/homebrew/bin/node",
        "/usr/local/bin/node",
    ):
        if candidate and Path(candidate).is_file():
            return ("node", [candidate])

    for candidate in (
        "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc",
        "/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc",
    ):
        if Path(candidate).is_file():
            return ("jsc", [candidate])

    raise RuntimeError("No JavaScript runtime (node or macOS jsc) found")


def run_analyzer_export(mode: str, arg1: str = "") -> str:
    runtime_kind, cmd_base = detect_js_runtime()
    analyzer_path = str(ROOT_DIR / "src" / "analyzer.js")
    if runtime_kind == "node":
        snippet = (
            "const A = require(process.argv[1]);"
            "const mode = process.argv[2];"
            "const a1 = process.argv[3] || '';"
            "if (mode === 'mcp') { console.log(A.generateMcpConfig({target:a1, preset:'all-24', mode:'both'}).jsonText); }"
            "else if (mode === 'headers') { console.log(A.generateHardenedHeadersSnippet(a1)); }"
        )
        proc = subprocess.run(
            cmd_base + ["-e", snippet, analyzer_path, mode, arg1],
            cwd=str(ROOT_DIR),
            capture_output=True,
            text=True,
            check=True,
        )
        return proc.stdout
    # jsc path
    if mode == "mcp":
        js = f"load({json.dumps(analyzer_path)}); print(globalThis.DevPulseAnalyzer.generateMcpConfig({{target:{json.dumps(arg1)}, preset:'all-24', mode:'both'}}).jsonText);"
    else:
        js = f"load({json.dumps(analyzer_path)}); print(globalThis.DevPulseAnalyzer.generateHardenedHeadersSnippet({json.dumps(arg1)}));"
    proc = subprocess.run(
        cmd_base + ["-e", js],
        cwd=str(ROOT_DIR),
        capture_output=True,
        text=True,
        check=True,
    )
    return proc.stdout


def validate_package_json() -> Dict[str, Any]:
    pkg_path = ROOT_DIR / "package.json"
    pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
    if pkg.get("dependencies"):
        raise ValueError("package.json must have zero external npm runtime dependencies")
    if (ROOT_DIR / "node_modules").exists():
        raise ValueError("node_modules directory is forbidden in zero-dependency extension")
    for field in ("name", "displayName", "description", "version", "publisher", "license", "icon", "main"):
        if not pkg.get(field):
            raise ValueError(f"package.json missing required field: {field}")
    if not pkg.get("engines", {}).get("vscode"):
        raise ValueError("package.json missing engines.vscode")
    if not pkg.get("activationEvents"):
        raise ValueError("package.json missing activationEvents")
    contributes = pkg.get("contributes", {})
    if len(contributes.get("commands", [])) < 5:
        raise ValueError("package.json must contribute DevPulse commands")
    if not contributes.get("views") or not contributes.get("menus"):
        raise ValueError("package.json must contribute views and menus")
    return pkg


def run_marketplace_preflight(pkg: Dict[str, Any] | None = None) -> Dict[str, Any]:
    """Validate Open VSX & Visual Studio Marketplace pre-publish contract."""
    pkg = pkg or validate_package_json()
    errors: List[str] = []
    version = str(pkg["version"])
    name = str(pkg["name"])
    expected_vsix = f"{name}-{version}.vsix"

    # 1. Icon check (128x128 PNG, <= 1 MB)
    icon_rel = str(pkg.get("icon", ""))
    icon_path = ROOT_DIR / icon_rel
    if not icon_path.is_file():
        errors.append(f"Missing icon file: {icon_rel}")
    else:
        dims = read_png_dimensions(icon_path)
        if dims != (128, 128):
            errors.append(f"Icon dimensions {dims} != (128, 128)")
        if icon_path.stat().st_size > 1024 * 1024:
            errors.append(f"Icon exceeds 1MB Marketplace limit: {icon_path.stat().st_size}")

    # 2. Categories & keywords
    categories = pkg.get("categories", [])
    if not isinstance(categories, list) or not categories:
        errors.append("package.json categories must be a non-empty list")
    else:
        invalid_cats = [c for c in categories if c not in ALLOWED_MARKETPLACE_CATEGORIES]
        if invalid_cats:
            errors.append(f"Invalid Marketplace categories: {invalid_cats}")

    keywords = pkg.get("keywords", [])
    if not isinstance(keywords, list) or not (1 <= len(keywords) <= 30):
        errors.append(f"package.json keywords must contain 1..30 items, got {len(keywords) if isinstance(keywords, list) else type(keywords)}")
    elif len(set(keywords)) != len(keywords):
        errors.append("package.json keywords contains duplicate entries")

    # 3. galleryBanner
    banner = pkg.get("galleryBanner")
    if not isinstance(banner, dict):
        errors.append("package.json missing galleryBanner object")
    else:
        color = str(banner.get("color", ""))
        theme = str(banner.get("theme", ""))
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
            errors.append(f"galleryBanner.color must be #RRGGBB hex, got {color!r}")
        if theme not in ("dark", "light"):
            errors.append(f"galleryBanner.theme must be 'dark' or 'light', got {theme!r}")

    # 4. License, URLs, CHANGELOG
    license_path = ROOT_DIR / "LICENSE"
    if not license_path.is_file() or license_path.stat().st_size == 0:
        errors.append("Missing or empty LICENSE file")

    for url_label, url_val in (
        ("homepage", pkg.get("homepage", "")),
        ("repository.url", pkg.get("repository", {}).get("url", "")),
        ("bugs.url", pkg.get("bugs", {}).get("url", "")),
    ):
        if not isinstance(url_val, str) or not url_val.startswith("https://"):
            errors.append(f"package.json {url_label} must be an https:// URL, got {url_val!r}")

    changelog_path = ROOT_DIR / "CHANGELOG.md"
    if not changelog_path.is_file():
        errors.append("Missing CHANGELOG.md")
    else:
        changelog_text = changelog_path.read_text(encoding="utf-8")
        if f"## [{version}]" not in changelog_text:
            errors.append(f"CHANGELOG.md missing heading '## [{version}]'")

    # 5. README zero dead relative links & zero forbidden legacy slugs
    readme_path = ROOT_DIR / "README.md"
    if not readme_path.is_file() or readme_path.stat().st_size == 0:
        errors.append("Missing or empty README.md")
    else:
        readme_text = readme_path.read_text(encoding="utf-8")
        readme_low = readme_text.lower()
        for bad_tok in FORBIDDEN_README_TOKENS:
            if bad_tok in readme_low:
                errors.append(f"README.md contains forbidden/dead token: {bad_tok}")
        if expected_vsix not in readme_text:
            errors.append(f"README.md does not reference current VSIX {expected_vsix}")
        for rel_target in re.findall(r"\]\((?!https?://|#|mailto:)([^)]+)\)", readme_text):
            cleaned = rel_target.split("#", 1)[0].strip()
            if cleaned and not (ROOT_DIR / cleaned).exists():
                errors.append(f"README.md broken relative link: {rel_target}")

    # 6. Native contributes.walkthroughs validation
    contributes = pkg.get("contributes", {})
    declared_cmds = {c["command"] for c in contributes.get("commands", []) if isinstance(c, dict) and c.get("command")}
    walkthroughs = contributes.get("walkthroughs", [])
    if not isinstance(walkthroughs, list) or not walkthroughs:
        errors.append("package.json missing contributes.walkthroughs")
    else:
        steps = walkthroughs[0].get("steps", [])
        if len(steps) < 3:
            errors.append(f"Expected >= 3 walkthrough steps, got {len(steps)}")
        for step in steps:
            media_md = step.get("media", {}).get("markdown", "")
            if not media_md:
                errors.append(f"Walkthrough step {step.get('id')} missing media.markdown")
            else:
                if not (ROOT_DIR / media_md).is_file():
                    errors.append(f"Missing walkthrough media file: {media_md}")
                if media_md not in EXTENSION_FILES:
                    errors.append(f"Walkthrough media file not listed in EXTENSION_FILES: {media_md}")
            desc = str(step.get("description", ""))
            for cmd_ref in re.findall(r"command:([A-Za-z0-9_.-]+)", desc):
                if cmd_ref not in declared_cmds:
                    errors.append(f"Walkthrough step {step.get('id')} references undeclared command: {cmd_ref}")
            for ev in step.get("completionEvents", []):
                if isinstance(ev, str) and ev.startswith("onCommand:"):
                    cmd_id = ev.split(":", 1)[1]
                    if cmd_id not in declared_cmds:
                        errors.append(f"Walkthrough completionEvent references undeclared command: {cmd_id}")

    # 7. Release kit docs version parity (zero stale 0.1.0 / mismatched VSIX refs)
    release_docs = (
        "release_kit/GUMROAD_LISTING.md",
        "release_kit/OPEN_VSX_AND_MARKETPLACE_PUBLISH_CHECKLIST.md",
        "release_kit/OPEN_VSX_AND_VS_MARKETPLACE_3MIN_GUIDE.md",
        "release_kit/STORE_INSTALL_EN.md",
        "release_kit/STORE_INSTALL_JA.md",
        "release_kit/STORE_INSTALL_DE.md",
    )
    for rel_doc in release_docs:
        doc_path = ROOT_DIR / rel_doc
        if not doc_path.is_file():
            errors.append(f"Missing release_kit doc: {rel_doc}")
            continue
        doc_txt = doc_path.read_text(encoding="utf-8")
        if expected_vsix not in doc_txt:
            errors.append(f"{rel_doc} does not reference {expected_vsix}")

    # 8. Public repository hygiene (no turnkey license keygen or local key pools tracked/present)
    if (ROOT_DIR / "scripts" / "generate_license_batch.py").exists():
        errors.append("Turnkey license generator scripts/generate_license_batch.py must not live inside public repo")
    if (ROOT_DIR / ".local_keys").exists():
        errors.append("Private key pool directory .local_keys/ must not exist inside public repo")

    if errors:
        raise ValueError("Marketplace preflight failed:\n- " + "\n- ".join(errors))

    return {
        "status": "PASS",
        "version": version,
        "vsix_expected": expected_vsix,
        "categories_count": len(categories),
        "keywords_count": len(keywords),
        "walkthrough_steps": len(walkthroughs[0]["steps"]),
        "gallery_banner": banner,
    }


def validate_public_release_assets(
    asset_paths: Sequence[str | Path],
    *,
    expected_vsix_name: str | None = None,
) -> Dict[str, Any]:
    """Fail-closed guard ensuring public GitHub Releases only ship free .vsix + VSIX-only SHA256SUMS."""
    if not asset_paths:
        raise ValueError("Public release asset list cannot be empty")

    resolved: List[Path] = [Path(p) for p in asset_paths]
    errors: List[str] = []
    vsix_assets: List[Path] = []
    checksum_assets: List[Path] = []

    for path in resolved:
        raw_str = str(path).replace("\\", "/")
        low = raw_str.lower()
        name = path.name
        name_low = name.lower()

        for bad_tok in PUBLIC_RELEASE_FORBIDDEN_TOKENS:
            if bad_tok in low:
                errors.append(f"Blocked paid/private asset from public release ({bad_tok!r}): {raw_str}")

        if name_low.endswith(".zip"):
            errors.append(f"ZIP archives are forbidden in public GitHub Releases: {raw_str}")
            continue
        if name_low.endswith(".md"):
            errors.append(f"Markdown listing/guide files are forbidden as public GitHub Release assets: {raw_str}")
            continue

        if name_low.endswith(".vsix"):
            vsix_assets.append(path)
        elif name in ("SHA256SUMS.public.txt", "SHA256SUMS.txt"):
            checksum_assets.append(path)
        else:
            errors.append(f"Unexpected asset type for public GitHub Release: {raw_str}")

    if len(vsix_assets) != 1:
        errors.append(f"Public GitHub Release must include exactly 1 .vsix asset, got {len(vsix_assets)}")
    if len(checksum_assets) != 1:
        errors.append(f"Public GitHub Release must include exactly 1 public SHA256SUMS file, got {len(checksum_assets)}")

    if not errors:
        vsix_path = vsix_assets[0]
        checksum_path = checksum_assets[0]
        if expected_vsix_name and vsix_path.name != expected_vsix_name:
            errors.append(f"Expected VSIX asset {expected_vsix_name}, got {vsix_path.name}")
        if not vsix_path.is_file() or vsix_path.stat().st_size == 0:
            errors.append(f"Missing or empty VSIX asset: {vsix_path}")
        if not checksum_path.is_file() or checksum_path.stat().st_size == 0:
            errors.append(f"Missing or empty public checksum asset: {checksum_path}")

        if not errors:
            actual_vsix_sha = hashlib.sha256(vsix_path.read_bytes()).hexdigest()
            lines = [ln.strip() for ln in checksum_path.read_text(encoding="utf-8").splitlines() if ln.strip()]
            if len(lines) != 1:
                errors.append(
                    f"Public checksum file {checksum_path.name} must contain exactly 1 VSIX-only line, got {len(lines)}"
                )
            for ln in lines:
                ln_low = ln.lower()
                for bad_tok in PUBLIC_RELEASE_FORBIDDEN_TOKENS:
                    if bad_tok in ln_low:
                        errors.append(f"Public checksum file leaks forbidden reference ({bad_tok!r}): {ln}")
                if ".zip" in ln_low or "../" in ln_low:
                    errors.append(f"Public checksum file must not reference archives or relative repo paths: {ln}")
                m = SHA256_LINE_RE.match(ln)
                if not m:
                    errors.append(f"Malformed SHA-256 line in {checksum_path.name}: {ln}")
                else:
                    digest, target_name = m.group(1), m.group(2)
                    if target_name != vsix_path.name:
                        errors.append(f"Public checksum targets {target_name!r}, expected {vsix_path.name!r}")
                    if digest != actual_vsix_sha:
                        errors.append(f"Public checksum digest {digest} != actual VSIX SHA-256 {actual_vsix_sha}")

    if errors:
        raise ValueError("Public release asset guard blocked potential revenue leak:\n- " + "\n- ".join(errors))

    vsix_path = vsix_assets[0]
    checksum_path = checksum_assets[0]
    return {
        "status": "PASS",
        "vsix_asset": str(vsix_path),
        "vsix_name": vsix_path.name,
        "vsix_sha256": hashlib.sha256(vsix_path.read_bytes()).hexdigest(),
        "checksum_asset": str(checksum_path),
        "github_release_checksum_name": "SHA256SUMS.txt",
        "public_release_assets": [str(vsix_path), str(checksum_path)],
    }


def get_release_asset_manifests(
    pkg: Dict[str, Any] | None = None,
    *,
    override_public_assets: Sequence[str | Path] | None = None,
) -> Dict[str, Any]:
    """Return strictly separated public GitHub Release vs. private Gumroad upload manifests."""
    pkg = pkg or validate_package_json()
    name = str(pkg["name"])
    version = str(pkg["version"])
    vsix_name = f"{name}-{version}.vsix"
    bundle_name = f"{name}-pro-kit-v{version}.zip"

    public_candidates: Sequence[str | Path] = (
        override_public_assets
        if override_public_assets is not None
        else (DIST_DIR / vsix_name, DIST_DIR / "SHA256SUMS.public.txt")
    )
    public_verified = validate_public_release_assets(public_candidates, expected_vsix_name=vsix_name)

    private_gumroad_assets = [
        str(DIST_DIR / bundle_name),
        str(ROOT_DIR / "release_kit" / "GUMROAD_LISTING.md"),
        str(DIST_DIR / "SHA256SUMS.txt"),
    ]
    return {
        "schema": "DEVPULSE_RELEASE_ASSET_SPLIT_V1",
        "status": "PASS",
        "version": version,
        "public_github_release": public_verified,
        "private_gumroad_only": {
            "warning": "NEVER upload these assets to public GitHub Releases; upload exclusively to Gumroad #17.",
            "assets": private_gumroad_assets,
        },
    }


def _xml_escape(text: str) -> str:
    return (
        str(text)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def build_content_types_xml() -> bytes:
    xml = """<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension=".json" ContentType="application/json" />
  <Default Extension=".js" ContentType="application/javascript" />
  <Default Extension=".md" ContentType="text/markdown" />
  <Default Extension=".png" ContentType="image/png" />
  <Default Extension=".svg" ContentType="image/svg+xml" />
  <Default Extension=".vsixmanifest" ContentType="text/xml" />
  <Default Extension=".txt" ContentType="text/plain" />
  <Default Extension="" ContentType="application/octet-stream" />
</Types>
"""
    ET.fromstring(xml)
    return xml.encode("utf-8")


def build_vsix_manifest_xml(pkg: Dict[str, Any]) -> bytes:
    name = _xml_escape(pkg["name"])
    publisher = _xml_escape(pkg["publisher"])
    version = _xml_escape(pkg["version"])
    display_name = _xml_escape(pkg["displayName"])
    description = _xml_escape(pkg["description"])
    vscode_engine = _xml_escape(pkg["engines"]["vscode"])
    tags = _xml_escape(",".join(pkg.get("keywords", [])))
    categories = _xml_escape(",".join(pkg.get("categories", [])))
    repo_url = _xml_escape(pkg.get("repository", {}).get("url", ""))
    bugs_url = _xml_escape(pkg.get("bugs", {}).get("url", ""))
    banner = pkg.get("galleryBanner", {})
    banner_color = _xml_escape(banner.get("color", "#0f172a"))
    banner_theme = _xml_escape(banner.get("theme", "dark"))

    xml = f"""<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011" xmlns:d="http://schemas.microsoft.com/developer/vsx-schema-design/2011">
  <Metadata>
    <Identity Language="en-US" Id="{name}" Version="{version}" Publisher="{publisher}" />
    <DisplayName>{display_name}</DisplayName>
    <Description xml:space="preserve">{description}</Description>
    <Tags>{tags}</Tags>
    <Categories>{categories}</Categories>
    <GalleryFlags>Public</GalleryFlags>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="{vscode_engine}" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionDependencies" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionPack" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionKind" Value="ui,workspace" />
      <Property Id="Microsoft.VisualStudio.Services.Links.Source" Value="{repo_url}" />
      <Property Id="Microsoft.VisualStudio.Services.Links.Support" Value="{bugs_url}" />
      <Property Id="Microsoft.VisualStudio.Services.Branding.Color" Value="{banner_color}" />
      <Property Id="Microsoft.VisualStudio.Services.Branding.Theme" Value="{banner_theme}" />
    </Properties>
    <License>extension/LICENSE</License>
    <Icon>extension/assets/icon.png</Icon>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code" Version="{vscode_engine}" />
  </Installation>
  <Dependencies />
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" d:Source="File" Path="extension/package.json" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Content.Details" d:Source="File" Path="extension/README.md" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Content.Changelog" d:Source="File" Path="extension/CHANGELOG.md" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Content.License" d:Source="File" Path="extension/LICENSE" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Icons.Default" d:Source="File" Path="extension/assets/icon.png" Addressable="true" />
  </Assets>
</PackageManifest>
"""
    ET.fromstring(xml)
    return xml.encode("utf-8")


def write_zip_bytes(zf: zipfile.ZipFile, arcname: str, data: bytes) -> Dict[str, Any]:
    info = zipfile.ZipInfo(filename=arcname, date_time=FIXED_ZIP_DT)
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o100644 << 16
    zf.writestr(info, data)
    return {
        "path": arcname,
        "size_bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
    }


def build_github_workflow_template() -> str:
    return """name: DevPulse AI-Ready, OpenAPI & Dockerfile PR Gate

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read
  security-events: write
  pull-requests: write

jobs:
  guardian:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run DevPulse AI-Ready & DevSecOps PR Gate (v1)
        uses: allengoldon/devpulse-ai-ready-pr-gate@v1
        with:
          check-dockerfile: 'true'
          sarif-file: 'devpulse-reports/devpulse-guardian.sarif'
          fail-on-error: 'true'
      - name: Upload DevPulse SARIF 2.1.0 to GitHub Code Scanning
        if: always() && hashFiles('devpulse-reports/devpulse-guardian.sarif') != ''
        uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: devpulse-reports/devpulse-guardian.sarif
"""


def build_pro_activation_doc(version: str = "0.2.1") -> str:
    return f"""# DevPulse Guardian Pro Kit Activation ($29 Solo / $59 Team)

1. Install `devpulse-mcp-openapi-guardian-{version}.vsix` in VS Code, Cursor, or Windsurf.
2. Open Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`).
3. Run **`DevPulse: Activate / Verify Gumroad Pro License`**.
4. Enter your offline key (`DEVP-PRO-XXXX-XXXX-CCCC`) from your Gumroad receipt.
5. Run **`DevPulse: Export White-Label Guardian Report & SARIF (Pro)`** to export:
   - `devpulse-reports/DEVPULSE_GUARDIAN_BRIEF.html`
   - `devpulse-reports/DEVPULSE_GUARDIAN_BRIEF.md`
   - `devpulse-reports/devpulse-guardian.sarif`
"""


def build_all() -> Dict[str, Any]:
    if not (ROOT_DIR / "assets" / "icon.png").is_file() or not (ROOT_DIR / "release_kit" / "screenshots" / "cover_gumroad_1280x720.png").is_file():
        subprocess.run([sys.executable, "-B", str(SCRIPTS_DIR / "render_assets.py")], check=True)

    icon_dims = read_png_dimensions(ROOT_DIR / "assets" / "icon.png")
    cover_dims = read_png_dimensions(ROOT_DIR / "release_kit" / "screenshots" / "cover_gumroad_1280x720.png")
    thumb_dims = read_png_dimensions(ROOT_DIR / "release_kit" / "screenshots" / "thumb_gumroad_600x600.png")
    if icon_dims != (128, 128):
        raise ValueError(f"Expected 128x128 icon.png, got {icon_dims}")
    if cover_dims != (1280, 720):
        raise ValueError(f"Expected 1280x720 cover_gumroad_1280x720.png, got {cover_dims}")
    if thumb_dims != (600, 600):
        raise ValueError(f"Expected 600x600 thumb_gumroad_600x600.png, got {thumb_dims}")

    pkg = validate_package_json()
    preflight = run_marketplace_preflight(pkg)
    version = pkg["version"]
    name = pkg["name"]

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    vsix_name = f"{name}-{version}.vsix"
    vsix_path = DIST_DIR / vsix_name

    vsix_entries: List[Tuple[str, bytes]] = [
        ("[Content_Types].xml", build_content_types_xml()),
        ("extension.vsixmanifest", build_vsix_manifest_xml(pkg)),
    ]
    for rel in EXTENSION_FILES:
        src = ROOT_DIR / rel
        if not src.is_file():
            raise FileNotFoundError(f"Missing extension file: {src}")
        vsix_entries.append((f"extension/{rel}", src.read_bytes()))

    vsix_entries.sort(key=lambda item: item[0])
    vsix_manifest_files: List[Dict[str, Any]] = []
    with zipfile.ZipFile(vsix_path, "w") as zf:
        for arcname, raw in vsix_entries:
            vsix_manifest_files.append(write_zip_bytes(zf, arcname, raw))

    vsix_bytes = vsix_path.read_bytes()
    vsix_sha256 = hashlib.sha256(vsix_bytes).hexdigest()

    # Build Gumroad #17 Pro Kit Bundle ZIP
    bundle_name = f"{name}-pro-kit-v{version}.zip"
    bundle_path = DIST_DIR / bundle_name

    bundle_entries: List[Tuple[str, bytes]] = [
        (vsix_name, vsix_bytes),
        ("README.md", (ROOT_DIR / "README.md").read_bytes()),
        ("CHANGELOG.md", (ROOT_DIR / "CHANGELOG.md").read_bytes()),
        ("LICENSE", (ROOT_DIR / "LICENSE").read_bytes()),
        ("PRO_ACTIVATION.md", build_pro_activation_doc(version).encode("utf-8")),
        ("release_kit/GUMROAD_LISTING.md", (ROOT_DIR / "release_kit" / "GUMROAD_LISTING.md").read_bytes()),
        ("release_kit/STORE_INSTALL_EN.md", (ROOT_DIR / "release_kit" / "STORE_INSTALL_EN.md").read_bytes()),
        ("release_kit/STORE_INSTALL_JA.md", (ROOT_DIR / "release_kit" / "STORE_INSTALL_JA.md").read_bytes()),
        ("release_kit/STORE_INSTALL_DE.md", (ROOT_DIR / "release_kit" / "STORE_INSTALL_DE.md").read_bytes()),
        ("configs/.vscode/mcp.json", run_analyzer_export("mcp", "vscode").encode("utf-8")),
        ("configs/.cursor/mcp.json", run_analyzer_export("mcp", "cursor").encode("utf-8")),
        ("configs/claude_desktop_config.json", run_analyzer_export("mcp", "claude").encode("utf-8")),
        ("configs/windsurf_mcp_config.json", run_analyzer_export("mcp", "windsurf").encode("utf-8")),
        ("templates/hardened_headers/_headers", run_analyzer_export("headers", "_headers").encode("utf-8")),
        ("templates/hardened_headers/vercel.json", run_analyzer_export("headers", "vercel.json").encode("utf-8")),
        ("templates/github_actions/devpulse-guardian.yml", build_github_workflow_template().encode("utf-8")),
    ]

    for ex_file in sorted((ROOT_DIR / "examples").iterdir()):
        if ex_file.is_file():
            bundle_entries.append((f"examples/{ex_file.name}", ex_file.read_bytes()))

    bundle_entries.sort(key=lambda item: item[0])
    bundle_manifest_files: List[Dict[str, Any]] = []
    with zipfile.ZipFile(bundle_path, "w") as zf:
        for arcname, raw in bundle_entries:
            bundle_manifest_files.append(write_zip_bytes(zf, arcname, raw))

    bundle_bytes = bundle_path.read_bytes()
    bundle_sha256 = hashlib.sha256(bundle_bytes).hexdigest()

    icon_sha = hashlib.sha256((ROOT_DIR / "assets" / "icon.png").read_bytes()).hexdigest()
    cover_sha = hashlib.sha256((ROOT_DIR / "release_kit" / "screenshots" / "cover_gumroad_1280x720.png").read_bytes()).hexdigest()
    thumb_sha = hashlib.sha256((ROOT_DIR / "release_kit" / "screenshots" / "thumb_gumroad_600x600.png").read_bytes()).hexdigest()

    sums_lines = [
        f"{vsix_sha256}  {vsix_name}",
        f"{bundle_sha256}  {bundle_name}",
        f"{icon_sha}  ../assets/icon.png",
        f"{cover_sha}  ../release_kit/screenshots/cover_gumroad_1280x720.png",
        f"{thumb_sha}  ../release_kit/screenshots/thumb_gumroad_600x600.png",
    ]
    sums_path = DIST_DIR / "SHA256SUMS.txt"
    sums_path.write_text("\n".join(sums_lines) + "\n", encoding="utf-8")

    # Public GitHub Release checksum file: strictly VSIX-only (zero paid Pro Kit references)
    public_sums_path = DIST_DIR / "SHA256SUMS.public.txt"
    public_sums_path.write_text(f"{vsix_sha256}  {vsix_name}\n", encoding="utf-8")
    public_guard = validate_public_release_assets(
        [vsix_path, public_sums_path],
        expected_vsix_name=vsix_name,
    )

    manifest = {
        "schema": "DEVPULSE_VSIX_DIST_MANIFEST_V2",
        "name": name,
        "publisher": pkg["publisher"],
        "version": version,
        "zero_runtime_dependencies": True,
        "marketplace_preflight": preflight,
        "vsix_file": vsix_name,
        "vsix_sha256": vsix_sha256,
        "vsix_size_bytes": len(vsix_bytes),
        "vsix_files": vsix_manifest_files,
        "public_sha256sums_file": public_sums_path.name,
        "public_release_assets": [
            f"dist/{vsix_name}",
            f"dist/{public_sums_path.name}",
        ],
        "public_release_guard": public_guard["status"],
        "bundle_file": bundle_name,
        "bundle_sha256": bundle_sha256,
        "bundle_size_bytes": len(bundle_bytes),
        "bundle_files": bundle_manifest_files,
        "private_gumroad_assets": [
            f"dist/{bundle_name}",
            "release_kit/GUMROAD_LISTING.md",
            "dist/SHA256SUMS.txt",
        ],
        "assets": {
            "icon_128x128": list(icon_dims),
            "cover_1280x720": list(cover_dims),
            "thumb_600x600": list(thumb_dims),
        },
    }
    (DIST_DIR / "package_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return manifest


def main() -> int:
    parser = argparse.ArgumentParser(description="Build & preflight-validate DevPulse VS Code Extension VSIX + Pro Kit")
    parser.add_argument("--preflight", action="store_true", help="Run Open VSX & VS Marketplace preflight checks only")
    parser.add_argument(
        "--public-release-assets",
        action="store_true",
        help="Validate and emit ONLY safe public GitHub Release assets (.vsix + SHA256SUMS.public.txt)",
    )
    parser.add_argument(
        "--check-asset",
        action="append",
        default=None,
        help="Optional candidate asset path(s) to validate under --public-release-assets (fails if any paid asset leaks)",
    )
    args = parser.parse_args()

    if args.preflight:
        report = run_marketplace_preflight()
        print(json.dumps(report, indent=2))
        return 0

    if args.public_release_assets:
        try:
            report = get_release_asset_manifests(override_public_assets=args.check_asset)
        except ValueError as exc:
            print(str(exc), file=sys.stderr)
            return 1
        print(json.dumps(report, indent=2))
        return 0

    manifest = build_all()
    print(
        f"Built {manifest['vsix_file']} ({manifest['vsix_size_bytes']} B, sha256={manifest['vsix_sha256'][:12]}...) "
        f"+ {manifest['bundle_file']} ({manifest['bundle_size_bytes']} B, sha256={manifest['bundle_sha256'][:12]}...) "
        f"[preflight={manifest['marketplace_preflight']['status']} public_guard={manifest['public_release_guard']}]"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
