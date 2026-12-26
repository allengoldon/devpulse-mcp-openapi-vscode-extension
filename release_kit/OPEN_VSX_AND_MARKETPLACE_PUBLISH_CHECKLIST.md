# Open VSX & VS Code Marketplace One-Click Publish Checklist

> Artifact: `dist/devpulse-mcp-openapi-guardian-0.2.1.vsix` · Publisher: `devpulse-labs` · Repo: `https://github.com/allengoldon/devpulse-mcp-openapi-vscode-extension`

---

## 1. Local Pre-Flight Verification (Run First)

From `devpulse-mcp-openapi-vscode-extension/`:

```bash
python3 -B scripts/build_dist.py --preflight
python3 -B scripts/build_dist.py
python3 -B scripts/build_dist.py --public-release-assets
python3 -B -m unittest discover -s tests -t tests -v
```

Confirm:
- `dist/devpulse-mcp-openapi-guardian-0.2.1.vsix` is built cleanly (`0` external `node_modules`).
- `dist/SHA256SUMS.public.txt` contains ONLY the `.vsix` SHA-256 (published to GitHub Release as `SHA256SUMS.txt`); never attach `pro-kit` ZIPs or `GUMROAD_LISTING.md` to public GitHub Releases.
- `dist/SHA256SUMS.txt` (local private manifest) matches `.vsix` and Gumroad `#17` Pro Kit `.zip`.
- `package.json` `homepage` and `repository.url` both point to `https://github.com/allengoldon/devpulse-mcp-openapi-vscode-extension`.

---

## 2. Publish to Open VSX Registry (Serves Cursor, Windsurf, VSCodium, Gitpod)

### A. Required Token (`OVSX_PAT`)
1. Sign in to [https://open-vsx.org](https://open-vsx.org) with GitHub account (`allengoldon`).
2. Complete the **Eclipse Foundation Publisher Agreement** once under Settings → Publisher Agreements.
3. Generate an Access Token at [https://open-vsx.org/user-settings/tokens](https://open-vsx.org/user-settings/tokens) and export it in your shell (never commit tokens):
   ```bash
   export OVSX_PAT="<YOUR_OPEN_VSX_ACCESS_TOKEN>"
   ```

### B. One-Command Namespace + VSIX Publish
```bash
# First publish only: claim namespace devpulse-labs
npx --yes ovsx create-namespace devpulse-labs -p "$OVSX_PAT"

# Publish pre-built VSIX
npx --yes ovsx publish dist/devpulse-mcp-openapi-guardian-0.2.1.vsix -p "$OVSX_PAT"
```
- Verify live listing: `https://open-vsx.org/extension/devpulse-labs/devpulse-mcp-openapi-guardian`

---

## 3. Publish to Visual Studio Code Marketplace (Official Microsoft VS Code)

### A. Required Token (`VSCE_PAT`)
1. Sign in to [https://dev.azure.com](https://dev.azure.com) (same Microsoft account as Marketplace publisher).
2. Create a **Personal Access Token (PAT)**:
   - **Organization**: `All accessible organizations`
   - **Scopes**: Custom defined → **Marketplace → Manage**
3. Create publisher `devpulse-labs` once at [https://marketplace.visualstudio.com/manage](https://marketplace.visualstudio.com/manage).
4. Export token in shell:
   ```bash
   export VSCE_PAT="<YOUR_AZURE_DEVOPS_MARKETPLACE_PAT>"
   ```

### B. One-Command VSIX Publish
```bash
npx --yes @vscode/vsce publish \
  --packagePath dist/devpulse-mcp-openapi-guardian-0.2.1.vsix \
  -p "$VSCE_PAT"
```
- Verify live listing: `https://marketplace.visualstudio.com/items?itemName=devpulse-labs.devpulse-mcp-openapi-guardian`

---

## 4. Post-Publish Checks
- Install from Marketplace / Open VSX inside VS Code / Cursor / Windsurf and verify the 3-step Getting Started Walkthrough opens cleanly and **`DevPulse: Upgrade to Pro ($29 Solo / $59 Team)`** opens `https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro`.
- Confirm GitHub Release `v0.2.1` at `https://github.com/allengoldon/devpulse-mcp-openapi-vscode-extension/releases` hosts ONLY `devpulse-mcp-openapi-guardian-0.2.1.vsix` and the VSIX-only `SHA256SUMS.txt` (staged from `dist/SHA256SUMS.public.txt`; `0` paid Pro Kit ZIPs or `GUMROAD_LISTING.md`).
