"""End-to-end automated verification for DevPulse MCP, OpenAPI Diff & AI-Ready Guardian VSIX + Gumroad #17 Kit."""

from __future__ import annotations

import hashlib
import json
import subprocess
import sys
import unittest
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = PROJECT_ROOT / "scripts"
DIST_DIR = PROJECT_ROOT / "dist"
RELEASE_DIR = PROJECT_ROOT / "release_kit"

if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import build_dist  # noqa: E402


class TestDevPulseVsCodeExtensionAndPackaging(unittest.TestCase):
    def test_js_extension_and_analyzer_suite_passes(self) -> None:
        runtime_kind, base_cmd = build_dist.detect_js_runtime()
        proc = subprocess.run(
            base_cmd + ["tests/test_extension.js"],
            cwd=str(PROJECT_ROOT),
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(
            proc.returncode,
            0,
            msg=f"JS suite failed via {runtime_kind}:\nSTDOUT:\n{proc.stdout}\nSTDERR:\n{proc.stderr}",
        )
        self.assertIn("SUMMARY: passed=9 failed=0", proc.stdout)

    def test_zero_external_npm_dependencies_and_manifest(self) -> None:
        pkg = build_dist.validate_package_json()
        preflight = build_dist.run_marketplace_preflight(pkg)
        self.assertEqual(preflight["status"], "PASS")
        self.assertEqual(preflight["version"], "0.2.1")
        self.assertEqual(preflight["walkthrough_steps"], 3)
        self.assertFalse(pkg.get("dependencies"))
        self.assertFalse((PROJECT_ROOT / "node_modules").exists())
        self.assertEqual(pkg["main"], "./extension.js")
        self.assertEqual(pkg["version"], "0.2.1")
        self.assertEqual(pkg["galleryBanner"], {"color": "#0f172a", "theme": "dark"})
        self.assertEqual(pkg["homepage"], "https://github.com/allengoldon/devpulse-mcp-openapi-vscode-extension")
        self.assertEqual(pkg["repository"]["url"], "https://github.com/allengoldon/devpulse-mcp-openapi-vscode-extension")
        self.assertGreaterEqual(len(pkg["activationEvents"]), 8)
        cmd_ids = [c["command"] for c in pkg["contributes"]["commands"]]
        self.assertGreaterEqual(len(cmd_ids), 8)
        self.assertIn("devpulse.upgradeToPro", cmd_ids)
        self.assertIn("devpulse.openWalkthrough", cmd_ids)
        self.assertIn("devpulse-guardian", [v["id"] for v in pkg["contributes"]["viewsContainers"]["activitybar"]])
        walkthroughs = pkg["contributes"]["walkthroughs"]
        self.assertEqual(walkthroughs[0]["id"], "devpulse.gettingStarted")
        self.assertEqual(len(walkthroughs[0]["steps"]), 3)

    def test_pure_python_png_asset_dimensions(self) -> None:
        self.assertEqual(build_dist.read_png_dimensions(PROJECT_ROOT / "assets" / "icon.png"), (128, 128))
        self.assertEqual(
            build_dist.read_png_dimensions(RELEASE_DIR / "screenshots" / "cover_gumroad_1280x720.png"),
            (1280, 720),
        )
        self.assertEqual(
            build_dist.read_png_dimensions(RELEASE_DIR / "screenshots" / "thumb_gumroad_600x600.png"),
            (600, 600),
        )

    def test_trilingual_store_guides_and_gumroad_listing(self) -> None:
        listing = (RELEASE_DIR / "GUMROAD_LISTING.md").read_text(encoding="utf-8")
        self.assertIn("$29", listing)
        self.assertIn("$59", listing)
        self.assertIn("#17", listing)

        en_guide = (RELEASE_DIR / "STORE_INSTALL_EN.md").read_text(encoding="utf-8")
        ja_guide = (RELEASE_DIR / "STORE_INSTALL_JA.md").read_text(encoding="utf-8")
        de_guide = (RELEASE_DIR / "STORE_INSTALL_DE.md").read_text(encoding="utf-8")
        publish_checklist = (RELEASE_DIR / "OPEN_VSX_AND_MARKETPLACE_PUBLISH_CHECKLIST.md").read_text(encoding="utf-8")
        quick_3min = (RELEASE_DIR / "OPEN_VSX_AND_VS_MARKETPLACE_3MIN_GUIDE.md").read_text(encoding="utf-8")
        self.assertIn("--install-extension", en_guide)
        self.assertIn("devpulse-mcp-openapi-guardian-0.2.1.vsix", en_guide)
        self.assertIn("devpulse-mcp-openapi-guardian-0.2.1.vsix", ja_guide)
        self.assertIn("devpulse-mcp-openapi-guardian-0.2.1.vsix", de_guide)
        self.assertRegex(ja_guide, r"[\u3040-\u30ff\u4e00-\u9fff]")
        self.assertRegex(de_guide, r"[äöüÄÖÜß]")
        for tok in ("ovsx", "vsce", "OVSX_PAT", "VSCE_PAT", "devpulse-mcp-openapi-guardian-0.2.1.vsix"):
            self.assertIn(tok, publish_checklist)
            self.assertIn(tok, quick_3min)

        gumroad_url = "https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro"
        self.assertIn(gumroad_url, (PROJECT_ROOT / "src" / "analyzer.js").read_text(encoding="utf-8"))
        self.assertIn(gumroad_url, (PROJECT_ROOT / "README.md").read_text(encoding="utf-8"))
        self.assertIn(gumroad_url, listing)

        for p in PROJECT_ROOT.rglob("*"):
            if p.resolve() != Path(__file__).resolve() and p.is_file() and p.suffix.lower() in (".js", ".json", ".md", ".py"):
                txt = p.read_text(encoding="utf-8", errors="ignore")
                self.assertNotIn("creem", txt.lower())
                self.assertNotIn("openapi-payload-diff-inspector-pro", txt)

    def test_offline_license_validation_and_public_repo_hygiene(self) -> None:
        # Turnkey license batch generator and private key pools must NOT reside in the public repo
        self.assertFalse((SCRIPTS_DIR / "generate_license_batch.py").exists())
        self.assertFalse((PROJECT_ROOT / ".local_keys").exists())
        listing_txt = (RELEASE_DIR / "GUMROAD_LISTING.md").read_text(encoding="utf-8")
        self.assertNotIn("generate_license_batch.py", listing_txt)

        # Verify offline JS license validator directly (accepts valid checksum, rejects tampered/malformed)
        runtime_kind, base_cmd = build_dist.detect_js_runtime()
        if runtime_kind == "node":
            js_code = (
                "const A=require('./src/analyzer');"
                "for (const [s1,s2] of [['SOLO','2026'],['TEAM','8899']]) {"
                "  const c=A.computeOfflineLicenseChecksum(s1,s2);"
                "  const k=`DEVP-PRO-${s1}-${s2}-${c}`;"
                "  if(!A.validateLicenseKey(k).valid) throw new Error('valid failed: '+k);"
                "  const bad=`DEVP-PRO-${s1}-${s2}-${c==='FFFF'?'0000':'FFFF'}`;"
                "  if(A.validateLicenseKey(bad).valid) throw new Error('tampered accepted: '+bad);"
                "}"
                "if(A.validateLicenseKey('INVALID-KEY').valid) throw new Error('invalid accepted');"
                "console.log('LICENSE_VALIDATOR_OK');"
            )
            cmd = base_cmd + ["-e", js_code]
        else:
            js_code = (
                "load('src/analyzer.js');"
                "var pairs=[['SOLO','2026'],['TEAM','8899']];"
                "for(var i=0;i<pairs.length;i++){"
                "  var s1=pairs[i][0], s2=pairs[i][1];"
                "  var c=globalThis.DevPulseAnalyzer.computeOfflineLicenseChecksum(s1,s2);"
                "  var k='DEVP-PRO-'+s1+'-'+s2+'-'+c;"
                "  if(!globalThis.DevPulseAnalyzer.validateLicenseKey(k).valid) throw new Error(k);"
                "  var bad='DEVP-PRO-'+s1+'-'+s2+'-'+(c==='FFFF'?'0000':'FFFF');"
                "  if(globalThis.DevPulseAnalyzer.validateLicenseKey(bad).valid) throw new Error(bad);"
                "}"
                "if(globalThis.DevPulseAnalyzer.validateLicenseKey('INVALID-KEY').valid) throw new Error('bad');"
                "print('LICENSE_VALIDATOR_OK');"
            )
            cmd = base_cmd + ["-e", js_code]

        proc = subprocess.run(cmd, cwd=str(PROJECT_ROOT), capture_output=True, text=True, check=True)
        self.assertIn("LICENSE_VALIDATOR_OK", proc.stdout)

    def test_deterministic_vsix_opc_and_gumroad_bundle_packaging(self) -> None:
        m1 = build_dist.build_all()
        m2 = build_dist.build_all()
        self.assertEqual(m1["vsix_sha256"], m2["vsix_sha256"])
        self.assertEqual(m1["bundle_sha256"], m2["bundle_sha256"])

        vsix_path = DIST_DIR / m1["vsix_file"]
        bundle_path = DIST_DIR / m1["bundle_file"]
        self.assertTrue(vsix_path.is_file())
        self.assertTrue(bundle_path.is_file())

        # Verify OPC VSIX structure & XML manifests
        with zipfile.ZipFile(vsix_path, "r") as zf:
            names = set(zf.namelist())
            for req in (
                "[Content_Types].xml",
                "extension.vsixmanifest",
                "extension/package.json",
                "extension/extension.js",
                "extension/src/analyzer.js",
                "extension/assets/icon.png",
                "extension/assets/sidebar-icon.svg",
                "extension/walkthrough/step1-scan.md",
                "extension/walkthrough/step2-mcp.md",
                "extension/walkthrough/step3-pro.md",
                "extension/README.md",
                "extension/CHANGELOG.md",
                "extension/LICENSE",
            ):
                self.assertIn(req, names)

            ct_root = ET.fromstring(zf.read("[Content_Types].xml"))
            self.assertTrue(ct_root.tag.endswith("Types"))
            vsix_root = ET.fromstring(zf.read("extension.vsixmanifest"))
            self.assertTrue(vsix_root.tag.endswith("PackageManifest"))

            expected = {entry["path"]: entry for entry in m1["vsix_files"]}
            for name in names:
                raw = zf.read(name)
                self.assertEqual(hashlib.sha256(raw).hexdigest(), expected[name]["sha256"])

        # Verify Gumroad Pro Kit ZIP structure & SHA256SUMS.txt
        with zipfile.ZipFile(bundle_path, "r") as zf:
            bnames = set(zf.namelist())
            for req in (
                m1["vsix_file"],
                "PRO_ACTIVATION.md",
                "configs/.vscode/mcp.json",
                "configs/.cursor/mcp.json",
                "configs/claude_desktop_config.json",
                "configs/windsurf_mcp_config.json",
                "templates/hardened_headers/_headers",
                "templates/hardened_headers/vercel.json",
                "templates/github_actions/devpulse-guardian.yml",
                "release_kit/GUMROAD_LISTING.md",
                "release_kit/STORE_INSTALL_EN.md",
                "release_kit/STORE_INSTALL_JA.md",
                "release_kit/STORE_INSTALL_DE.md",
            ):
                self.assertIn(req, bnames)

            vscode_mcp = json.loads(zf.read("configs/.vscode/mcp.json").decode("utf-8"))
            self.assertGreaterEqual(len(vscode_mcp["servers"]), 24)

        sums_text = (DIST_DIR / "SHA256SUMS.txt").read_text(encoding="utf-8")
        self.assertIn(m1["vsix_sha256"], sums_text)
        self.assertIn(m1["bundle_sha256"], sums_text)

        # Verify strict public vs. private release asset separation
        public_sums_path = DIST_DIR / "SHA256SUMS.public.txt"
        self.assertTrue(public_sums_path.is_file())
        public_sums_lines = [ln.strip() for ln in public_sums_path.read_text(encoding="utf-8").splitlines() if ln.strip()]
        self.assertEqual(public_sums_lines, [f"{m1['vsix_sha256']}  {m1['vsix_file']}"])
        self.assertNotIn("pro-kit", public_sums_path.read_text(encoding="utf-8").lower())
        self.assertNotIn("gumroad", public_sums_path.read_text(encoding="utf-8").lower())

        self.assertEqual(
            m1["public_release_assets"],
            [f"dist/{m1['vsix_file']}", "dist/SHA256SUMS.public.txt"],
        )
        self.assertIn(f"dist/{m1['bundle_file']}", m1["private_gumroad_assets"])
        self.assertIn("release_kit/GUMROAD_LISTING.md", m1["private_gumroad_assets"])

    def test_public_release_asset_guard_cli_and_leak_blocking(self) -> None:
        m = build_dist.build_all()
        vsix_path = DIST_DIR / m["vsix_file"]
        bundle_path = DIST_DIR / m["bundle_file"]
        public_sums_path = DIST_DIR / "SHA256SUMS.public.txt"
        full_sums_path = DIST_DIR / "SHA256SUMS.txt"
        listing_path = RELEASE_DIR / "GUMROAD_LISTING.md"

        # 1. Clean CLI check passes and emits strictly public assets
        proc_ok = subprocess.run(
            [sys.executable, "-B", str(SCRIPTS_DIR / "build_dist.py"), "--public-release-assets"],
            cwd=str(PROJECT_ROOT),
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc_ok.returncode, 0, msg=proc_ok.stderr)
        payload = json.loads(proc_ok.stdout)
        self.assertEqual(payload["status"], "PASS")
        pub_assets = payload["public_github_release"]["public_release_assets"]
        self.assertEqual(len(pub_assets), 2)
        self.assertTrue(any(p.endswith(".vsix") for p in pub_assets))
        self.assertTrue(any(p.endswith("SHA256SUMS.public.txt") for p in pub_assets))
        for p in pub_assets:
            self.assertNotIn("pro-kit", p.lower())
            self.assertNotIn("gumroad", p.lower())

        # 2. Leak attempts MUST raise ValueError in Python API and exit non-zero via CLI
        with self.assertRaises(ValueError):
            build_dist.validate_public_release_assets([vsix_path, bundle_path, public_sums_path])
        with self.assertRaises(ValueError):
            build_dist.validate_public_release_assets([vsix_path, listing_path, public_sums_path])
        with self.assertRaises(ValueError):
            # Full SHA256SUMS.txt mentions pro-kit & ../assets/ -> MUST be rejected!
            build_dist.validate_public_release_assets([vsix_path, full_sums_path])

        proc_blocked = subprocess.run(
            [
                sys.executable,
                "-B",
                str(SCRIPTS_DIR / "build_dist.py"),
                "--public-release-assets",
                "--check-asset",
                str(vsix_path),
                "--check-asset",
                str(bundle_path),
                "--check-asset",
                str(public_sums_path),
            ],
            cwd=str(PROJECT_ROOT),
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertNotEqual(proc_blocked.returncode, 0)
        self.assertIn("pro-kit", proc_blocked.stderr.lower())


if __name__ == "__main__":
    unittest.main()
