# DevPulse MCP, OpenAPI Diff & AI-Ready Workspace Guardian

**Zero-dependency VS Code, Cursor & Windsurf Extension + Gumroad Pro Kit (`$29` Solo Dev / `$59` Team Commercial).**

> **Instant Download, Live Report Previews & Companion CI/CD Gate:**
> - **Upgrade to Pro (`$29` Solo / `$59` Team):** [DevPulse Workspace Guardian Pro (Gumroad)](https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro) · [**Save 60%+ with All-Access Bundle (`$99/$149`)**](https://havsoul.gumroad.com/l/devpulse-all-access-bundle)
> - **Preview Live Printable White-Label Deliverables (`Cmd/Ctrl+P` → PDF):** [DevSecOps & SOC 2 Dossier](https://allengoldon.github.io/previews/devsecops-compliance-dossier.html) · [AI GEO Agency Report](https://allengoldon.github.io/previews/ai-geo-agency-audit-report.html) · [AI FinOps CFO Dossier](https://allengoldon.github.io/previews/ai-finops-cfo-sla-dossier.html)
> - **Technical Playbooks:** [GitHub Actions SARIF, OpenAPI & Dockerfile PR Gate Guide](https://allengoldon.github.io/guides/github-actions-sarif-openapi-dockerfile-pr-gate-guide.html) · [CISA KEV, SBOM & SOC 2 Compliance Playbook](https://allengoldon.github.io/guides/cisa-kev-sbom-soc2-compliance-playbook.html) · [llms.txt & AI Crawler GEO Audit Guide](https://allengoldon.github.io/guides/llms-txt-geo-ai-search-agency-audit-guide.html)
> - **Enforce in GitHub Pull Requests:** [DevPulse AI-Ready PR Gate v0.2.0 (GitHub Marketplace)](https://github.com/marketplace/actions/devpulse-ai-ready-pr-gate) · [All 23 Live Apify Cloud MCPs](https://apify.com/devpulse_labs)

Keep your API contracts safe, your Dockerfiles hardened against supply-chain drift, your HTTP security headers at `A+`, your `llms.txt` / `robots.txt` AI-search ready, your repo free of hardcoded secrets, and your IDE pre-wired with **23 live Apify Hosted & 11 zero-install `uvx` MCP servers** — **100% locally** with zero `node_modules` and zero outbound telemetry.

---

## Core Capabilities Inside Your IDE

1. **Instant MCP Config Generator (`.vscode/mcp.json`, Cursor, Claude Desktop, Windsurf)**
   - Run **`DevPulse: Generate MCP Config`** (`devpulse.generateMcpConfig`).
   - Choose target (`VS Code`, `Cursor`, `Claude Desktop`, `Windsurf`, or all 4) and preset (`All 23 Live Apify Hosted MCPs`, `Core 22`, `All 24 Canonical`, `11 Zero-Install uvx Stdio Servers`, `DevTools & DevSecOps` incl. **Container OSV DockerHub** & **RDAP ASN/BGP**, `Regulatory & Compliance`, `Market & Research`).
   - Uses secure placeholders (`${input:apify-token}`, `${env:APIFY_TOKEN}`, `<YOUR_APIFY_TOKEN>`) — never commits plaintext credentials.

2. **OpenAPI 3.x / Swagger 2.0 Breaking-Change & Schema Diff Audit**
   - Run **`DevPulse: Audit OpenAPI 3.x Breaking Changes & Schema Diff`** (`devpulse.auditOpenApiDiff`).
   - Resolves local `$ref` pointers and `allOf` schemas across JSON & YAML specs.
   - Outputs line-mapped **VS Code Diagnostics** in the Problems panel and a structured **Markdown Migration Report** covering removed endpoints, newly required parameters/properties, request enum narrowing, type flips, and response enum expansions.

3. **CSP & Security Headers (`_headers` / `vercel.json`) `A+`–`F` Grader**
   - Grades Cloudflare/Netlify `_headers`, `vercel.json`, and `headers.txt` across 7 security header categories (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP/CORP`).
   - Flags `'unsafe-inline'`, `'unsafe-eval'`, wildcard `*`, and missing HSTS directly on the offending line.

4. **Offline Dockerfile Supply-Chain Hygiene Audit (`v0.2.0+`)**
   - Automatically scans `Dockerfile`, `Dockerfile.*`, and `*.dockerfile` locally with zero network calls across 6 rules: `DOCKER-UNPINNED-IMAGE` (`:latest` / missing digest), `DOCKER-ROOT-USER`, `DOCKER-PIPE-TO-SHELL` (`curl|sh`), `DOCKER-HARDCODED-SECRET` (`ENV`/`ARG` literals), `DOCKER-ADD-REMOTE-URL`, and `DOCKER-CHMOD-777`, with `# devpulse-ignore` support.
   - Emits line-mapped IDE Diagnostics and native **SARIF 2.1.0** findings for GitHub Code Scanning.

5. **Native 3-Step Getting Started Walkthrough (`NEW in v0.2.1`)**
   - Opens right inside VS Code, Cursor, and Windsurf on first install (or via **`DevPulse: Open 3-Step Getting Started Walkthrough`**): Step 1 scans your repo locally, Step 2 scaffolds `.vscode/mcp.json`, Step 3 previews White-Label HTML/PDF & SARIF deliverables and offline Pro activation.

6. **AI-Readiness (`llms.txt` & `robots.txt`) + Secret-Leak Scanner**
   - Validates `llms.txt` (`# H1`, `> summary`, `## sections`, Markdown links) and checks `robots.txt` across 14 AI search & training crawlers (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `GPTBot`, `ClaudeBot`, etc.).
   - Scans workspace files locally for embedded private keys, AWS/GitHub/OpenAI/Stripe/Google/Apify/Slack tokens.

7. **Gumroad Pro Kit (`$29` Solo Dev / `$59` Team Commercial)**
   - Live Pro Checkout & License Portal: [https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro](https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro) (also runnable via **`DevPulse: Upgrade to Pro`** inside the IDE).
   - Offline FNV-1a license verification (`DEVP-PRO-XXXX-XXXX-CCCC`).
   - Unlocks **White-Label HTML & Markdown Guardian Briefings**, **SARIF 2.1.0** export for GitHub Code Scanning, **CI/CD GitHub Actions workflow templates**, and custom `{{token}}` release-note templates.

---

## Quick Start

- **Source Repository & Releases**: [https://github.com/allengoldon/devpulse-mcp-openapi-vscode-extension](https://github.com/allengoldon/devpulse-mcp-openapi-vscode-extension)

```bash
# Install the local VSIX (v0.2.1) in VS Code, Cursor, or Windsurf
code --install-extension dist/devpulse-mcp-openapi-guardian-0.2.1.vsix
# or in Cursor / Windsurf:
cursor --install-extension dist/devpulse-mcp-openapi-guardian-0.2.1.vsix
windsurf --install-extension dist/devpulse-mcp-openapi-guardian-0.2.1.vsix
```

Then follow the built-in **3-Step Getting Started Walkthrough** (or open the **DevPulse Guardian** Activity Bar view / run **`DevPulse: Run Full Workspace Guardian Audit`**).
