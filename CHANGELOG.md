# Changelog

## [0.1.0] - 2026-12-11
### Added
- **Zero-dependency CommonJS VS Code / Cursor / Windsurf Extension**: Pure Node.js runtime with zero `node_modules` and zero outbound telemetry.
- **Instant MCP Config Generator**: Generates `.vscode/mcp.json`, `.cursor/mcp.json`, `claude_desktop_config.json`, and `windsurf_mcp_config.json` pre-wired with 24 DevPulse Apify Hosted & `uvx` stdio MCP servers (`core-22`, `all-24`, `uvx-9`, `devtools-devsecops`, `regulatory-finance`, and `research-market` presets).
- **OpenAPI 3.x / Swagger 2.0 Breaking-Change & Schema Diff Audit**: Local `$ref` and `allOf` resolution, line-mapped IDE `Diagnostics` in the Problems panel, and Markdown migration reports.
- **CSP & Security Headers Grader (`A+` to `F`)**: Grades Cloudflare/Netlify `_headers`, `vercel.json`, and `headers.txt` with exact directive diagnostics and copy-paste hardened fixes.
- **AI-Readiness & Secret-Leak Scanner**: Audits `llms.txt` structure and `robots.txt` rules across 14 AI search/training crawlers (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `GPTBot`, etc.), plus workspace secret-leak detection.
- **Pro Kit & Offline Licensing (`DEVP-PRO-XXXX-XXXX-CCCC`)**: Offline FNV-1a license verification unlocking White-Label HTML/Markdown Guardian Briefings, CI/CD workflow + SARIF 2.1.0 export, and custom release note templates.
