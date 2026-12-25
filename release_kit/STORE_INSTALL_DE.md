# Store- & Installationsanleitung (Deutsch) — DevPulse MCP, OpenAPI Diff & AI-Ready Guardian

## 1. Installation der Erweiterung (`.vsix`) in VS Code, Cursor oder Windsurf

### Option A — Installation per CLI (Empfohlen)
```bash
# VS Code
code --install-extension devpulse-mcp-openapi-guardian-0.2.1.vsix

# Cursor
cursor --install-extension devpulse-mcp-openapi-guardian-0.2.1.vsix

# Windsurf
windsurf --install-extension devpulse-mcp-openapi-guardian-0.2.1.vsix
```

### Option B — Installation über die Oberfläche
1. Öffnen Sie die Erweiterungsansicht (`Cmd+Shift+X` unter macOS, `Ctrl+Shift+X` unter Windows/Linux).
2. Klicken Sie oben rechts auf **`...`** und wählen Sie **„Aus VSIX installieren...“ (Install from VSIX...)**.
3. Wählen Sie `devpulse-mcp-openapi-guardian-0.2.1.vsix` aus und starten Sie den integrierten **3-Schritte-Schnellstart-Walkthrough**.

---

## 2. MCP-Konfiguration sofort erzeugen (`.vscode/mcp.json`, Cursor, Claude, Windsurf)

1. Öffnen Sie die Befehlspalette (`Cmd+Shift+P` / `Ctrl+Shift+P`) und starten Sie **`DevPulse: Generate MCP Config`**.
2. Wählen Sie das Zielformat (`VS Code`, `Cursor`, `Claude Desktop`, `Windsurf` oder alle 4 gleichzeitig) sowie ein Preset (`All 23 Live Apify`, `Core 22 Apify/uvx`, `All 24`, `11 uvx Stdio` usw.).
3. Setzen Sie bei Bedarf die Umgebungsvariable `APIFY_TOKEN` lokal — es werden niemals Klartext-Tokens in Dateien gespeichert.

---

## 3. OpenAPI-Diff, CSP-Bewertung (`A+`–`F`) & KI-Readiness prüfen

- **OpenAPI 3.x / Swagger 2.0 Prüfung**: Führen Sie **`DevPulse: Audit OpenAPI 3.x Breaking Changes & Schema Diff`** aus, um Breaking Changes inkl. `$ref`/`allOf`-Auflösung direkt im **Problems**-Panel und als Markdown-Bericht anzuzeigen.
- **CSP-Header, `llms.txt`, `robots.txt` & Secret-Scan**: Nutzen Sie **`DevPulse: Run Full Workspace Guardian Audit`** für die vollständige lokale Prüfung Ihres Repositories.

---

## 4. Gumroad-Pro-Lizenz aktivieren (`$29` Solo / `$59` Team 5 Plätze)

1. Starten Sie **`DevPulse: Activate / Verify Gumroad Pro License`**.
2. Geben Sie Ihren Offline-Schlüssel (`DEVP-PRO-XXXX-XXXX-CCCC`) ein. Die Prüfung erfolgt zu 100 % lokal per FNV-1a-Prüfsumme.
3. Mit **`DevPulse: Export White-Label Guardian Report & SARIF (Pro)`** exportieren Sie White-Label-HTML, Markdown und SARIF 2.1.0 für CI/CD.
