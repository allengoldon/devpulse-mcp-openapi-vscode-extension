# Changelog

## [0.2.0] - 2026-12-24
### Added
- **Offline Dockerfile Supply-Chain Hygiene Audit (`auditDockerfileText`)**: Scans workspace `Dockerfile`, `Dockerfile.*`, and `*.dockerfile` files locally with zero external dependencies across 6 DevSecOps rules (`DOCKER-UNPINNED-IMAGE`, `DOCKER-ROOT-USER`, `DOCKER-PIPE-TO-SHELL`, `DOCKER-HARDCODED-SECRET`, `DOCKER-ADD-REMOTE-URL`, `DOCKER-CHMOD-777`) plus `# devpulse-ignore` suppression, populating live IDE Diagnostics in the Problems panel, the Guardian Summary tree, White-Label HTML/Markdown Briefings, and OASIS SARIF 2.1.0 Code Scanning output.
- **23 Live Apify Hosted + 11 `uvx` Canonical MCP Catalog Sync**: Added `container-image-osv-dockerhub-radar-mcp` (Docker Hub v2 + Google OSV & CISA KEV Container Radar) and `rdap-asn-bgp-whois-radar-mcp` (IANA/RIR RDAP + RIPEstat ASN/RPKI & DNS KYB Radar), plus new `live-23` and `uvx-11` quick-pick presets across VS Code, Cursor, Claude Desktop, and Windsurf.
- **Hardened Dockerfile Example & GitHub Actions `v1` PR Gate Template**: Included `examples/Dockerfile` and upgraded the Pro Kit CI workflow template to wire `allengoldon/devpulse-ai-ready-pr-gate@v1` directly into GitHub Code Scanning via SARIF 2.1.0.

## [0.1.0] - 2026-12-11
### Added
- **Zero-dependency CommonJS VS Code / Cursor / Windsurf Extension**: Pure Node.js runtime with zero `node_modules` and zero outbound telemetry.
- **Instant MCP Config Generator**: Generates `.vscode/mcp.json`, `.cursor/mcp.json`, `claude_desktop_config.json`, and `windsurf_mcp_config.json` pre-wired with 24 DevPulse Apify Hosted & `uvx` stdio MCP servers (`core-22`, `all-24`, `uvx-9`, `devtools-devsecops`, `regulatory-finance`, and `research-market` presets).
- **OpenAPI 3.x / Swagger 2.0 Breaking-Change & Schema Diff Audit**: Local `$ref` and `allOf` resolution, line-mapped IDE `Diagnostics` in the Problems panel, and Markdown migration reports.
- **CSP & Security Headers Grader (`A+` to `F`)**: Grades Cloudflare/Netlify `_headers`, `vercel.json`, and `headers.txt` with exact directive diagnostics and copy-paste hardened fixes.
- **AI-Readiness & Secret-Leak Scanner**: Audits `llms.txt` structure and `robots.txt` rules across 14 AI search/training crawlers (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `GPTBot`, etc.), plus workspace secret-leak detection.
- **Pro Kit & Offline Licensing (`DEVP-PRO-XXXX-XXXX-CCCC`)**: Offline FNV-1a license verification unlocking White-Label HTML/Markdown Guardian Briefings, CI/CD workflow + SARIF 2.1.0 export, and custom release note templates.
