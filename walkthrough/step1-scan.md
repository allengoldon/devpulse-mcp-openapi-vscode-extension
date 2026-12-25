## 1. Run a 100% Local Workspace Guardian Scan

Click **Run Full Workspace Guardian Audit** to inspect your repository completely offline — zero network requests, zero `node_modules`, zero source uploads.

### What Gets Checked in ~1 Second
- **OpenAPI 3.x / Swagger 2.0 Diff**: Resolves local `$ref` & `allOf` schemas and highlights breaking changes right in your **Problems** panel.
- **Dockerfile Supply-Chain Hygiene**: Catches `:latest` / unpinned base images, root `USER`, `curl | sh`, hardcoded `ENV`/`ARG` secrets, `ADD` remote URLs, and `chmod 777` (supports `# devpulse-ignore`).
- **CSP & HTTP Security Headers (`A+`–`F`)**: Grades `_headers` and `vercel.json` across 7 security headers with copy-paste fixes.
- **AI-Readiness & Secret Leaks**: Audits `llms.txt`, `robots.txt` (14 AI search & training crawlers), and hardcoded API tokens.

> **Tip**: Try it right away on the bundled `examples/` folder (`examples/openapi_v1.yaml`, `examples/openapi_v2.yaml`, `examples/Dockerfile`, `examples/_headers`).
