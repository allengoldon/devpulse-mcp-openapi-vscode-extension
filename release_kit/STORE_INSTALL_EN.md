# Store & Installation Guide (English) — DevPulse MCP, OpenAPI Diff & AI-Ready Guardian

## 1. Install the Extension (`.vsix`) in VS Code, Cursor, or Windsurf

### Option A — CLI Install (Recommended)
```bash
# VS Code
code --install-extension devpulse-mcp-openapi-guardian-0.1.0.vsix

# Cursor
cursor --install-extension devpulse-mcp-openapi-guardian-0.1.0.vsix

# Windsurf
windsurf --install-extension devpulse-mcp-openapi-guardian-0.1.0.vsix
```

### Option B — Graphical Install
1. Open the **Extensions** sidebar (`Cmd+Shift+X` on macOS, `Ctrl+Shift+X` on Windows/Linux).
2. Click the **`...`** menu at the top-right of the Extensions pane.
3. Choose **Install from VSIX...** and select `devpulse-mcp-openapi-guardian-0.1.0.vsix`.

---

## 2. Generate Your MCP Config (`.vscode/mcp.json`, Cursor, Claude Desktop, Windsurf)

1. Press `Cmd+Shift+P` / `Ctrl+Shift+P` and run **`DevPulse: Generate MCP Config`**.
2. Choose your target (`VS Code`, `Cursor`, `Claude Desktop`, `Windsurf`, or `All 4 Clients`).
3. Choose a preset (`Core 22 Apify/uvx Servers`, `All 24 Servers`, `9 Zero-Install uvx Stdio Servers`, or a domain pack).
4. Set `APIFY_TOKEN` in your local shell environment (`export APIFY_TOKEN=...`) when using Hosted Apify endpoints, or run `uvx` locally for stdio servers.

---

## 3. Run OpenAPI Diff, CSP Header Grading & AI-Readiness Audits

- **OpenAPI 3.x / Swagger 2.0 Diff**: Open any `openapi*.yaml` / `openapi*.json` file and run **`DevPulse: Audit OpenAPI 3.x Breaking Changes & Schema Diff`**. Findings appear directly in the **Problems** panel with a Markdown migration report.
- **CSP Headers, `llms.txt`, `robots.txt` & Secrets**: Run **`DevPulse: Grade CSP Headers (A+-F), llms.txt & Secret Leaks`** or **`DevPulse: Run Full Workspace Guardian Audit`**.

---

## 4. Activate Your Gumroad Pro License (`$29` Solo / `$59` Team)

1. Run **`DevPulse: Activate / Verify Gumroad Pro License`**.
2. Paste your offline key (`DEVP-PRO-XXXX-XXXX-CCCC`). Verification runs 100% locally via FNV-1a checksum with zero network requests.
3. Run **`DevPulse: Export White-Label Guardian Report & SARIF (Pro)`** to generate `devpulse-reports/DEVPULSE_GUARDIAN_BRIEF.html`, `.md`, and `devpulse-guardian.sarif`.
