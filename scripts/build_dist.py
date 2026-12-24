#!/usr/bin/env python3
"""Deterministic VSIX OPC + Gumroad #17 Pro Kit builder (Python stdlib only)."""

from __future__ import annotations

import hashlib
import json
import os
import shutil
import struct
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from typing import Any, Dict, List, Tuple

ROOT_DIR = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = ROOT_DIR / "scripts"
DIST_DIR = ROOT_DIR / "dist"
FIXED_ZIP_DT = (2026, 12, 11, 0, 0, 0)

EXTENSION_FILES = (
    "package.json",
    "extension.js",
    "src/analyzer.js",
    "assets/icon.png",
    "assets/sidebar-icon.svg",
    "README.md",
    "CHANGELOG.md",
    "LICENSE",
)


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
      <Property Id="Microsoft.VisualStudio.Services.Branding.Color" Value="#0f172a" />
      <Property Id="Microsoft.VisualStudio.Services.Branding.Theme" Value="dark" />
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


def build_pro_activation_doc(version: str = "0.2.0") -> str:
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

    manifest = {
        "schema": "DEVPULSE_VSIX_DIST_MANIFEST_V1",
        "name": name,
        "publisher": pkg["publisher"],
        "version": version,
        "zero_runtime_dependencies": True,
        "vsix_file": vsix_name,
        "vsix_sha256": vsix_sha256,
        "vsix_size_bytes": len(vsix_bytes),
        "vsix_files": vsix_manifest_files,
        "bundle_file": bundle_name,
        "bundle_sha256": bundle_sha256,
        "bundle_size_bytes": len(bundle_bytes),
        "bundle_files": bundle_manifest_files,
        "assets": {
            "icon_128x128": list(icon_dims),
            "cover_1280x720": list(cover_dims),
            "thumb_600x600": list(thumb_dims),
        },
    }
    (DIST_DIR / "package_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return manifest


def main() -> int:
    manifest = build_all()
    print(
        f"Built {manifest['vsix_file']} ({manifest['vsix_size_bytes']} B, sha256={manifest['vsix_sha256'][:12]}...) "
        f"+ {manifest['bundle_file']} ({manifest['bundle_size_bytes']} B, sha256={manifest['bundle_sha256'][:12]}...)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
