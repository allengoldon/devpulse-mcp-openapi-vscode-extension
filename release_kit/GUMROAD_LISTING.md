# Gumroad Product Listing Kit (#17) — DevPulse MCP, OpenAPI Diff & AI-Ready Workspace Guardian ($29 / $59)

> Gumroad Product #17 · Zero fixed cost, automatic global VAT/sales tax via Merchant of Record, instant offline license delivery (`DEVP-PRO-XXXX-XXXX-CCCC`).

---

## 1. Gumroad Product Identity, Assets & Pricing

- **Product Name**: `DevPulse MCP, OpenAPI Diff & AI-Ready Workspace Guardian (VS Code / Cursor / Windsurf VSIX + Pro Kit)`
- **Suggested URL Slug**: `devpulse-mcp-openapi-guardian-pro` (`https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro`)
- **Primary Deliverable VSIX**: `dist/devpulse-mcp-openapi-guardian-0.2.0.vsix`
- **Gumroad Pro Bundle ZIP**: `dist/devpulse-mcp-openapi-guardian-pro-kit-v0.2.0.zip`
- **Checksums**: `dist/SHA256SUMS.txt`
- **Cover Image (`1280x720`)**: `release_kit/screenshots/cover_gumroad_1280x720.png`
- **Thumbnail Image (`600x600`)**: `release_kit/screenshots/thumb_gumroad_600x600.png`
- **Extension Icon (`128x128`)**: `assets/icon.png`
- **Pricing Tiers**:
  - **Solo Dev License — `$29` one-time**: 1 developer, installable `.vsix` for VS Code, Cursor & Windsurf + pre-wired MCP configs (24 Apify/uvx servers) + offline `DEVP-PRO-SOLO-XXXX-CCCC` license key unlocking White-Label HTML/Markdown Guardian Briefings, SARIF 2.1.0 export, and custom `{{token}}` release templates.
  - **Team Commercial Pack (5 Seats) — `$59` one-time**: 5 independent offline Pro license keys (`DEVP-PRO-TEAM-XXXX-CCCC`), commercial team redistribution inside internal repos, GitHub Actions SARIF workflow templates, and hardened `_headers`/`vercel.json`/`llms.txt`/`robots.txt` team baselines.

---

## 2. Primary English Sales Copy (`en` — Copy-Paste to Gumroad)

**Wire 22+ Apify & `uvx` MCP servers, catch OpenAPI 3.x breaking changes in the Problems panel, grade CSP headers `A+`–`F`, and audit `llms.txt` / `robots.txt` / secret leaks — 100% locally inside VS Code, Cursor & Windsurf.**

Most developer governance tools scatter across 4 SaaS subscriptions, require uploading unreleased OpenAPI specs or `.env` files to third-party servers, or force you to hand-edit fragile JSON configs for every AI coding IDE.

**DevPulse MCP, OpenAPI Diff & AI-Ready Workspace Guardian** is a **zero-dependency** (`0 node_modules`) extension + Pro Kit that runs strictly inside your IDE and local CI pipeline.

### What You Get Immediately
1. **1-Click MCP Config Generator (`.vscode/mcp.json`, Cursor, Claude Desktop, Windsurf)**:
   - Pre-wired with **22+ DevPulse Apify Hosted & `uvx` stdio MCP servers** (OpenAPI Monitor, CSP Headers & Tech Stack, `llms.txt` AI Audit, OSV CVE Supply Chain, LLM FinOps Pricing, SEC EDGAR, Federal Register, OpenFDA, OFAC KYB, Gov Tenders, and more).
   - Safe credential placeholders (`${input:apify-token}`, `${env:APIFY_TOKEN}`) — never commits raw keys.
2. **OpenAPI 3.x / Swagger 2.0 Breaking-Change & Schema Diff Audit**:
   - Local `$ref` and `allOf` resolution across JSON & YAML specs.
   - Line-mapped **VS Code Diagnostics** in your Problems panel + Markdown migration brief.
3. **CSP & HTTP Security Headers (`_headers` / `vercel.json`) `A+`–`F` Grader**:
   - Audits `Content-Security-Policy`, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `COOP/CORP` with copy-paste hardened fixes.
4. **AI-Readiness (`llms.txt` & `robots.txt`) + Secret-Leak Scanner**:
   - Checks `llms.txt` structure and `robots.txt` policies for 14 AI search & training crawlers (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `GPTBot`, `ClaudeBot`) plus local secret-leak scanning.
5. **Pro Kit Unlocks (`$29` Solo / `$59` Team 5-Seat)**:
   - White-Label HTML & Markdown Guardian Briefings, SARIF 2.1.0 security reports, GitHub Actions workflow templates, and 100% offline FNV-1a license verification (`DEVP-PRO-XXXX-XXXX-CCCC`).

---

## 3. Japanese & German Value Propositions (`日本語` / `Deutsch`)

- **日本語**: VS Code / Cursor / Windsurf で即動作する依存ゼロ拡張機能（`.vsix`）＋ 24種 MCP 設定一括生成、OpenAPI 3.x 破壊的変更診断、CSP `A+`–`F` 採点、`llms.txt` / `robots.txt` AI検索対応監査、シークレット漏洩スキャン。個人買い切り **`$29`** / チーム5席 **`$59`**。
- **Deutsch**: Abhängigkeitsfreie VS Code / Cursor / Windsurf Erweiterung (`.vsix`) + Pro-Kit: MCP-Konfigurationsgenerator für 24 Apify/uvx-Server, OpenAPI-3.x-Breaking-Change-Diagnose, CSP-A+-bis-F-Bewertung (`_headers` / `vercel.json`), `llms.txt`/`robots.txt` KI-Audit & Secret-Scanner. Einzellizenz **`$29`** / Team 5 Plätze **`$59`**.

---

## 4. Operator Setup: Generating Offline License Keys

> Never commit `.local_keys/` to git.

```bash
python3 -B scripts/generate_license_batch.py --count 200 --prefix SOLO --out .local_keys/gumroad_solo_200.txt
python3 -B scripts/generate_license_batch.py --count 100 --prefix TEAM --out .local_keys/gumroad_team_100.txt
```
