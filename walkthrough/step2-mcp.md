## 2. Generate Safe `.vscode/mcp.json` in One Click

Click **Generate MCP Config** to scaffold ready-to-use Model Context Protocol configs for **VS Code**, **Cursor**, **Claude Desktop**, or **Windsurf** (or all 4 at once).

### Available Presets
- **All 23 Live Apify Hosted MCPs (`live-23`)**: Instant hosted endpoints including Container Image OSV DockerHub, CISA KEV, OFAC Sanctions, RDAP ASN/BGP, AI Site SEO & `llms.txt`, and API Changelog Monitor.
- **Zero-Install `uvx` Stdio Pack (`uvx-11`)**: 11 MCP servers that run locally via `uvx` with zero Apify cloud calls.
- **Domain Packs**: `devtools-devsecops`, `regulatory-compliance`, and `market-research`.

### Credential Hygiene Built In
Generated files use `${input:apify-token}` (VS Code) or `${env:APIFY_TOKEN}` (Cursor / Claude / Windsurf) — plaintext secrets are **never** written to disk.
