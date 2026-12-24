/* DevPulse MCP, OpenAPI Diff & AI-Ready Workspace Guardian — Core Analyzer
 * Zero external dependencies. Runs in Node.js CommonJS and macOS JavaScriptCore (jsc).
 */
(function (root) {
  "use strict";

  var DEVPULSE_PUBLISHER = "devpulse_labs";
  var GITHUB_ORG_BASE = "https://github.com/allengoldon/";
  var APIFY_HOSTED_BASE = "https://mcp.apify.com/?actors=";
  var GUMROAD_PRO_URL = "https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro";

  var MCP_SERVER_CATALOG = [
    {
      id: "api-changelog-breaking-monitor",
      name: "API Changelog & Breaking Monitor MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/api-changelog-breaking-monitor",
      githubUrl: GITHUB_ORG_BASE + "api-changelog-breaking-monitor",
      uvxPackage: null,
      core22: true,
      description: "Stateful OpenAPI 3.x / Swagger 2.0 breaking-change diff, GitHub Releases & changelog monitor."
    },
    {
      id: "ai-site-seo-llms-audit-mcp",
      name: "AI Site Readiness (llms.txt), SEO & TLS Auditor MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/ai-site-seo-llms-audit-mcp",
      githubUrl: GITHUB_ORG_BASE + "ai-site-seo-llms-audit-mcp",
      uvxPackage: null,
      core22: true,
      description: "Audit live /llms.txt, AI crawler /robots.txt policies, XML sitemaps, JSON-LD & TLS chains."
    },
    {
      id: "container-image-osv-dockerhub-radar-mcp",
      name: "Docker Hub v2 + Google OSV & CISA KEV Container Radar MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/container-image-osv-dockerhub-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "container-image-osv-dockerhub-radar-mcp",
      uvxPackage: "container-image-osv-dockerhub-radar-mcp",
      core22: true,
      apifyLive: true,
      description: "Multi-arch amd64/arm64 audit, digest drift vs :latest, Dockerfile & CycloneDX/SPDX SBOM CVE/KEV scoring."
    },
    {
      id: "website-tech-stack-headers-mcp",
      name: "Website Tech Stack, CSP Headers (A+-F) & AI Readiness MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/website-tech-stack-headers-mcp",
      githubUrl: GITHUB_ORG_BASE + "website-tech-stack-headers-mcp",
      uvxPackage: "website-tech-stack-headers-mcp",
      core22: true,
      description: "Deterministic 80+ framework/CDN/WAF detector, CSP/HSTS A+-F grader & AI-readiness MCP."
    },
    {
      id: "domain-tls-dns-security-mcp",
      name: "Domain TLS/SSL, DNS (SPF/DMARC/CAA) & Headers Radar MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/domain-tls-dns-security-mcp",
      githubUrl: GITHUB_ORG_BASE + "domain-tls-dns-security-mcp",
      uvxPackage: null,
      core22: true,
      description: "Live HTTPS certificate chain, DoH SPF/DMARC/CAA verification & security header scoring."
    },
    {
      id: "rdap-asn-bgp-whois-radar-mcp",
      name: "IANA/RIR RDAP + RIPEstat ASN/RPKI & DNS KYB Radar MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/rdap-asn-bgp-whois-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "rdap-asn-bgp-whois-radar-mcp",
      uvxPackage: "rdap-asn-bgp-whois-radar-mcp",
      core22: true,
      apifyLive: true,
      description: "Domain & IP KYB trust scoring (0-100), RPKI route origin validation, ASN ownership & DNS posture."
    },
    {
      id: "package-supply-chain-intel-mcp",
      name: "npm & PyPI Supply Chain Health & OSV CVE Intel MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/package-supply-chain-intel-mcp",
      githubUrl: GITHUB_ORG_BASE + "package-supply-chain-intel-mcp",
      uvxPackage: null,
      core22: true,
      description: "Evaluate npm & PyPI package supply-chain health, download velocity & OSV CVEs."
    },
    {
      id: "cisa-kev-nvd-radar-mcp",
      name: "CISA KEV & NVD CVE Security Intelligence Radar MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/cisa-kev-nvd-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "cisa-kev-nvd-radar-mcp",
      uvxPackage: null,
      core22: true,
      description: "Track CISA Known Exploited Vulnerabilities & NVD CVSS advisories."
    },
    {
      id: "github-repo-adoption-health-mcp",
      name: "GitHub, npm, PyPI & deps.dev OSS Adoption & Health Radar MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/github-repo-adoption-health-mcp",
      githubUrl: GITHUB_ORG_BASE + "github-repo-adoption-health-mcp",
      uvxPackage: "github-repo-adoption-health-mcp",
      core22: true,
      description: "Score OSS adoption velocity, release cadence, bus-factor resilience & maintainer speed."
    },
    {
      id: "llm-api-pricing-context-radar-mcp",
      name: "Official OpenRouter & LiteLLM Model Pricing & FinOps Radar MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/llm-api-pricing-context-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "llm-api-pricing-context-radar-mcp",
      uvxPackage: "llm-api-pricing-context-radar-mcp",
      core22: true,
      description: "Compare LLM API pricing, context windows, capabilities & 10K-call workload FinOps costs."
    },
    {
      id: "saas-ai-statuspage-incident-radar-mcp",
      name: "Cloud, AI & SaaS Statuspage Outage & SLA Radar MCP",
      category: "devtools-devsecops",
      apifyActor: "devpulse_labs/saas-ai-statuspage-incident-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "saas-ai-statuspage-incident-radar-mcp",
      uvxPackage: "saas-ai-statuspage-incident-radar-mcp",
      core22: true,
      description: "Monitor official Statuspage v2 outages, degraded components & 30-day SLA cadence."
    },
    {
      id: "federal-register-rulemaking-radar-mcp",
      name: "Federal Register Rulemaking, EO & Deadline Radar MCP",
      category: "regulatory-compliance",
      apifyActor: "devpulse_labs/federal-register-rulemaking-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "federal-register-rulemaking-radar-mcp",
      uvxPackage: "federal-register-rulemaking-radar-mcp",
      core22: true,
      description: "Monitor US Federal Register rules, Executive Orders, CFR citations & comment deadlines."
    },
    {
      id: "sec-edgar-13f-8k-radar-mcp",
      name: "SEC EDGAR 8-K, 10-K, 13F, Form 4 & XBRL Radar MCP",
      category: "regulatory-compliance",
      apifyActor: "devpulse_labs/sec-edgar-13f-8k-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "sec-edgar-13f-8k-radar-mcp",
      uvxPackage: "sec-edgar-13f-8k-radar-mcp",
      core22: true,
      description: "Zero-PII US SEC EDGAR 8-K/10-K/13F/Form 4 filings & XBRL financial fundamentals."
    },
    {
      id: "openfda-regulatory-radar-mcp",
      name: "OpenFDA Medical Device Recall, 510(k) & Drug Radar MCP",
      category: "regulatory-compliance",
      apifyActor: "devpulse_labs/openfda-regulatory-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "openfda-regulatory-radar-mcp",
      uvxPackage: "openfda-regulatory-radar-mcp",
      core22: true,
      description: "Track FDA medical device recalls, 510(k) clearances & drug enforcement actions."
    },
    {
      id: "ofac-sanctions-kyb-radar-mcp",
      name: "OFAC Sanctions & Global Trade Compliance KYB Radar MCP",
      category: "regulatory-compliance",
      apifyActor: "devpulse_labs/ofac-sanctions-kyb-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "ofac-sanctions-kyb-radar-mcp",
      uvxPackage: null,
      core22: true,
      description: "Screen B2B vendors against US Treasury OFAC SDN & Trade.gov Consolidated Screening List."
    },
    {
      id: "clinical-trials-biotech-radar-mcp",
      name: "ClinicalTrials.gov v2 & OpenFDA Biotech Radar MCP",
      category: "regulatory-compliance",
      apifyActor: "devpulse_labs/clinical-trials-biotech-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "clinical-trials-biotech-radar-mcp",
      uvxPackage: null,
      core22: true,
      description: "Track Phase 1-4 clinical trials, sponsor pipelines & primary completion milestones."
    },
    {
      id: "global-tender-radar-mcp",
      name: "Global Public Procurement & Tender Radar MCP",
      category: "market-research",
      apifyActor: "devpulse_labs/global-tender-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "global-tender-radar-mcp",
      uvxPackage: null,
      core22: true,
      description: "Monitor UK Find a Tender (OCDS) & World Bank public procurement notices."
    },
    {
      id: "grants-gov-funding-radar-mcp",
      name: "US Grants.gov & USASpending Federal Funding Radar MCP",
      category: "market-research",
      apifyActor: "devpulse_labs/grants-gov-funding-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "grants-gov-funding-radar-mcp",
      uvxPackage: null,
      core22: true,
      description: "Discover active federal grant opportunities, deadlines & award funding flows."
    },
    {
      id: "us-startup-funding-radar-mcp",
      name: "US Startup Funding (Form D) & Corporate Triggers MCP",
      category: "market-research",
      apifyActor: "devpulse_labs/us-startup-funding-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "us-startup-funding-radar-mcp",
      uvxPackage: null,
      core22: true,
      description: "Track SEC Form D startup financings & Form 8-K corporate trigger signals."
    },
    {
      id: "hn-signal-radar-mcp",
      name: "Hacker News & Show HN Pain-Point & Launch Radar MCP",
      category: "market-research",
      apifyActor: "devpulse_labs/hn-signal-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "hn-signal-radar-mcp",
      uvxPackage: null,
      core22: true,
      description: "Surface developer pain points, Show HN launches & B2B trend signals."
    },
    {
      id: "podcast-rss-intel-mcp",
      name: "Podcast RSS & Apple iTunes Show & Guest Intel MCP",
      category: "market-research",
      apifyActor: "devpulse_labs/podcast-rss-intel-mcp",
      githubUrl: GITHUB_ORG_BASE + "podcast-rss-intel-mcp",
      uvxPackage: null,
      core22: true,
      description: "Extract structured show metadata, episode feeds & guest outreach intelligence."
    },
    {
      id: "rd-topic-radar-mcp",
      name: "Global R&D Topic Radar (arXiv + GitHub + OpenAlex) MCP",
      category: "market-research",
      apifyActor: "devpulse_labs/rd-topic-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "rd-topic-radar-mcp",
      uvxPackage: null,
      core22: true,
      description: "Cross-source R&D signal ranking across arXiv preprints, GitHub velocity & OpenAlex."
    },
    {
      id: "scholarly-openalex-crossref-radar-mcp",
      name: "Zero-CAPTCHA Academic Papers, Citations & Funder Radar MCP",
      category: "market-research",
      apifyActor: "devpulse_labs/scholarly-openalex-crossref-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "scholarly-openalex-crossref-radar-mcp",
      uvxPackage: "scholarly-openalex-crossref-radar-mcp",
      core22: false,
      apifyLive: true,
      description: "Query official OpenAlex & Crossref APIs for citations, FWCI, OA PDFs & funders."
    },
    {
      id: "worldbank-macro-fx-country-radar-mcp",
      name: "Official World Bank Macro + ECB FX Market-Sizing Radar MCP",
      category: "market-research",
      apifyActor: "devpulse_labs/worldbank-macro-fx-country-radar-mcp",
      githubUrl: GITHUB_ORG_BASE + "worldbank-macro-fx-country-radar-mcp",
      uvxPackage: "worldbank-macro-fx-country-radar-mcp",
      core22: false,
      apifyLive: false,
      description: "Combine World Bank macro indicators & ECB FX rates for B2B SaaS market sizing."
    }
  ];

  var AI_SEARCH_BOTS = [
    "OAI-SearchBot",
    "ChatGPT-User",
    "PerplexityBot",
    "Perplexity-User",
    "Claude-SearchBot",
    "Claude-User"
  ];

  var AI_TRAINING_BOTS = [
    "GPTBot",
    "ClaudeBot",
    "Google-Extended",
    "Applebot-Extended",
    "CCBot",
    "Bytespider",
    "Amazonbot",
    "Meta-ExternalAgent"
  ];

  var ALL_AI_BOTS = AI_SEARCH_BOTS.concat(AI_TRAINING_BOTS);

  var GRADE_ORDER = ["A+", "A", "B", "C", "D", "F"];

  function isPlainObject(v) {
    return !!v && typeof v === "object" && !Array.isArray(v);
  }

  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function gradeMeetsMinimum(grade, minimum) {
    var gIdx = GRADE_ORDER.indexOf(String(grade || "F").toUpperCase());
    var mIdx = GRADE_ORDER.indexOf(String(minimum || "B").toUpperCase());
    if (gIdx === -1 || mIdx === -1) {
      return false;
    }
    return gIdx <= mIdx;
  }

  /* --------------------------------------------------------------------------
   * 1. MCP Config Generator (VS Code, Cursor, Claude Desktop, Windsurf)
   * ------------------------------------------------------------------------ */

  function selectMcpServers(preset) {
    var p = String(preset || "all-24").toLowerCase();
    if (p === "core-22" || p === "22") {
      return MCP_SERVER_CATALOG.filter(function (s) { return !!s.core22; });
    }
    if (p === "live-23" || p === "23" || p === "apify-live") {
      return MCP_SERVER_CATALOG.filter(function (s) { return s.apifyLive !== false; });
    }
    if (p === "uvx-11" || p === "uvx-9" || p === "uvx") {
      return MCP_SERVER_CATALOG.filter(function (s) { return !!s.uvxPackage; });
    }
    if (p === "devtools-devsecops" || p === "regulatory-compliance" || p === "market-research") {
      return MCP_SERVER_CATALOG.filter(function (s) { return s.category === p; });
    }
    return MCP_SERVER_CATALOG.slice();
  }

  function generateMcpConfig(options) {
    var opts = options || {};
    var target = String(opts.target || "vscode").toLowerCase();
    var preset = String(opts.preset || "core-22").toLowerCase();
    var mode = String(opts.mode || "both").toLowerCase();
    var tokenEnv = String(opts.tokenEnvVar || "APIFY_TOKEN").trim() || "APIFY_TOKEN";
    var servers = Array.isArray(opts.servers) ? opts.servers : selectMcpServers(preset);

    var authHeaderForTarget = function () {
      if (target === "vscode") {
        return "Bearer ${input:apify-token}";
      }
      if (target === "claude") {
        return "Bearer <YOUR_" + tokenEnv + ">";
      }
      return "Bearer ${env:" + tokenEnv + "}";
    };

    var map = {};
    var actorSlugs = [];
    for (var i = 0; i < servers.length; i++) {
      var srv = servers[i];
      actorSlugs.push(srv.apifyActor);
      var useUvx = !!srv.uvxPackage && (mode === "uvx_stdio" || (mode === "both" && target !== "vscode_http_only"));
      if (mode === "uvx_stdio" && !srv.uvxPackage) {
        // Fallback to hosted HTTP if server has no uvx package
        useUvx = false;
      }
      if (useUvx && mode === "uvx_stdio") {
        map[srv.id] = {
          command: "uvx",
          args: ["--from", "git+" + srv.githubUrl, srv.uvxPackage, "--mcp"]
        };
        if (target === "vscode") {
          map[srv.id].type = "stdio";
        }
      } else if (mode === "both" && srv.uvxPackage) {
        // Include both hosted Apify entry and local zero-install uvx stdio entry
        var hostedEntry = {
          url: APIFY_HOSTED_BASE + srv.apifyActor,
          headers: {
            Authorization: authHeaderForTarget()
          }
        };
        if (target === "vscode") {
          hostedEntry.type = "http";
        }
        map[srv.id] = hostedEntry;

        var uvxEntry = {
          command: "uvx",
          args: ["--from", "git+" + srv.githubUrl, srv.uvxPackage, "--mcp"]
        };
        if (target === "vscode") {
          uvxEntry.type = "stdio";
        }
        map[srv.id + "-uvx"] = uvxEntry;
      } else {
        var httpEntry = {
          url: APIFY_HOSTED_BASE + srv.apifyActor,
          headers: {
            Authorization: authHeaderForTarget()
          }
        };
        if (target === "vscode") {
          httpEntry.type = "http";
        }
        map[srv.id] = httpEntry;
      }
    }

    // Add unified gateway entry aggregating the selected Apify actors
    var unifiedEntry = {
      url: APIFY_HOSTED_BASE + actorSlugs.join(","),
      headers: {
        Authorization: authHeaderForTarget()
      }
    };
    if (target === "vscode") {
      unifiedEntry.type = "http";
    }
    map["devpulse-unified-apify-suite"] = unifiedEntry;

    var payload;
    if (target === "vscode") {
      payload = {
        inputs: [
          {
            type: "promptString",
            id: "apify-token",
            description: "Apify Personal API Token (" + tokenEnv + ") for DevPulse Hosted MCP Gateway",
            password: true
          }
        ],
        servers: map
      };
    } else {
      payload = {
        mcpServers: map
      };
    }

    return {
      ok: true,
      target: target,
      preset: preset,
      mode: mode,
      serverCount: servers.length,
      entryCount: Object.keys(map).length,
      jsonText: JSON.stringify(payload, null, 2) + "\n",
      config: payload
    };
  }

  /* --------------------------------------------------------------------------
   * 2. OpenAPI 3.x / Swagger 2.0 Parser, $ref / allOf Resolver & Diff Engine
   * ------------------------------------------------------------------------ */

  function splitInlineList(inner) {
    var parts = [];
    var current = "";
    var quote = null;
    var depth = 0;
    for (var i = 0; i < inner.length; i++) {
      var ch = inner.charAt(i);
      if (quote) {
        current += ch;
        if (ch === quote && inner.charAt(i - 1) !== "\\") {
          quote = null;
        }
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        current += ch;
      } else if (ch === "[" || ch === "{") {
        depth++;
        current += ch;
      } else if (ch === "]" || ch === "}") {
        depth = Math.max(0, depth - 1);
        current += ch;
      } else if (ch === "," && depth === 0) {
        parts.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    if (current.trim().length > 0) {
      parts.push(current.trim());
    }
    return parts;
  }

  function parseScalar(raw) {
    var s = String(raw || "").trim();
    if (s === "" || s === "null" || s === "~") {
      return null;
    }
    if (s === "true") {
      return true;
    }
    if (s === "false") {
      return false;
    }
    if (/^-?\d+$/.test(s)) {
      return parseInt(s, 10);
    }
    if (/^-?\d+\.\d+$/.test(s)) {
      return parseFloat(s);
    }
    if ((s.charAt(0) === '"' && s.charAt(s.length - 1) === '"') || (s.charAt(0) === "'" && s.charAt(s.length - 1) === "'")) {
      return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'");
    }
    if (s.charAt(0) === "[" && s.charAt(s.length - 1) === "]") {
      var arrInner = s.slice(1, -1).trim();
      if (!arrInner) {
        return [];
      }
      return splitInlineList(arrInner).map(parseScalar);
    }
    if (s.charAt(0) === "{" && s.charAt(s.length - 1) === "}") {
      var objInner = s.slice(1, -1).trim();
      var out = {};
      if (!objInner) {
        return out;
      }
      var pairs = splitInlineList(objInner);
      for (var i = 0; i < pairs.length; i++) {
        var idx = pairs[i].indexOf(":");
        if (idx !== -1) {
          var k = String(parseScalar(pairs[i].slice(0, idx).trim()));
          var v = parseScalar(pairs[i].slice(idx + 1).trim());
          out[k] = v;
        }
      }
      return out;
    }
    return s;
  }

  function stripYamlComment(line) {
    var quote = null;
    for (var i = 0; i < line.length; i++) {
      var ch = line.charAt(i);
      if (quote) {
        if (ch === quote && line.charAt(i - 1) !== "\\") {
          quote = null;
        }
      } else {
        if (ch === '"' || ch === "'") {
          quote = ch;
        } else if (ch === "#" && (i === 0 || /\s/.test(line.charAt(i - 1)))) {
          return line.slice(0, i);
        }
      }
    }
    return line;
  }

  function findColonOutsideQuotes(text) {
    var quote = null;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (quote) {
        if (ch === quote && text.charAt(i - 1) !== "\\") {
          quote = null;
        }
      } else {
        if (ch === '"' || ch === "'") {
          quote = ch;
        } else if (ch === ":" && (i + 1 === text.length || /\s/.test(text.charAt(i + 1)))) {
          return i;
        }
      }
    }
    return -1;
  }

  function parseYamlSubset(text) {
    var rawLines = String(text || "").replace(/\r\n/g, "\n").split("\n");
    var tokens = [];
    for (var i = 0; i < rawLines.length; i++) {
      var cleaned = stripYamlComment(rawLines[i]).replace(/\s+$/, "");
      if (!cleaned.trim() || cleaned.trim() === "---" || cleaned.trim() === "...") {
        continue;
      }
      var indent = cleaned.match(/^\s*/)[0].length;
      tokens.push({ indent: indent, content: cleaned.trim(), line: i + 1 });
    }
    if (tokens.length === 0) {
      throw new Error("Empty YAML input");
    }

    function parseBlock(idx, minIndent) {
      if (idx >= tokens.length) {
        return { value: null, nextIdx: idx };
      }
      var tok = tokens[idx];
      if (tok.content.indexOf("- ") === 0 || tok.content === "-") {
        var arr = [];
        var listIndent = tok.indent;
        while (idx < tokens.length && tokens[idx].indent === listIndent && (tokens[idx].content.indexOf("- ") === 0 || tokens[idx].content === "-")) {
          var afterDash = tokens[idx].content === "-" ? "" : tokens[idx].content.slice(2).trim();
          if (!afterDash) {
            idx++;
            if (idx < tokens.length && tokens[idx].indent > listIndent) {
              var nested = parseBlock(idx, tokens[idx].indent);
              arr.push(nested.value);
              idx = nested.nextIdx;
            } else {
              arr.push(null);
            }
          } else {
            var cIdx = findColonOutsideQuotes(afterDash);
            if (cIdx !== -1) {
              var itemObj = {};
              var itemKey = String(parseScalar(afterDash.slice(0, cIdx).trim()));
              var itemRest = afterDash.slice(cIdx + 1).trim();
              var itemIndent = listIndent + 2;
              idx++;
              if (itemRest) {
                itemObj[itemKey] = parseScalar(itemRest);
              } else if (idx < tokens.length && tokens[idx].indent > itemIndent) {
                var valBlock = parseBlock(idx, tokens[idx].indent);
                itemObj[itemKey] = valBlock.value;
                idx = valBlock.nextIdx;
              } else {
                itemObj[itemKey] = null;
              }
              if (idx < tokens.length && tokens[idx].indent >= itemIndent && tokens[idx].content.indexOf("- ") !== 0) {
                var extra = parseBlock(idx, tokens[idx].indent);
                if (isPlainObject(extra.value)) {
                  var eks = Object.keys(extra.value);
                  for (var k = 0; k < eks.length; k++) {
                    itemObj[eks[k]] = extra.value[eks[k]];
                  }
                }
                idx = extra.nextIdx;
              }
              arr.push(itemObj);
            } else {
              arr.push(parseScalar(afterDash));
              idx++;
            }
          }
        }
        return { value: arr, nextIdx: idx };
      }

      var obj = {};
      var mapIndent = tok.indent;
      while (idx < tokens.length && tokens[idx].indent === mapIndent) {
        var cur = tokens[idx];
        if (cur.content.indexOf("- ") === 0 || cur.content === "-") {
          break;
        }
        var colon = findColonOutsideQuotes(cur.content);
        if (colon === -1) {
          throw new Error("YAML syntax error on line " + cur.line + ": expected key: value");
        }
        var key = String(parseScalar(cur.content.slice(0, colon).trim()));
        var rest = cur.content.slice(colon + 1).trim();
        idx++;
        if (rest) {
          obj[key] = parseScalar(rest);
        } else if (idx < tokens.length && tokens[idx].indent > mapIndent) {
          var child = parseBlock(idx, tokens[idx].indent);
          obj[key] = child.value;
          idx = child.nextIdx;
        } else {
          obj[key] = {};
        }
      }
      return { value: obj, nextIdx: idx };
    }

    return parseBlock(0, tokens[0].indent).value;
  }

  function parseSpecText(input) {
    if (isPlainObject(input)) {
      return { ok: true, format: "object", spec: input };
    }
    var raw = String(input || "").trim();
    if (!raw) {
      return { ok: false, error: "Empty specification input." };
    }
    if (raw.charAt(0) === "{" || raw.charAt(0) === "[") {
      try {
        var parsedJson = JSON.parse(raw);
        if (!isPlainObject(parsedJson)) {
          return { ok: false, error: "Root JSON specification must be an object." };
        }
        return { ok: true, format: "json", spec: parsedJson };
      } catch (err) {
        return { ok: false, error: "Invalid JSON: " + err.message };
      }
    }
    try {
      var parsedYaml = parseYamlSubset(raw);
      if (!isPlainObject(parsedYaml)) {
        return { ok: false, error: "Root YAML specification must be a mapping." };
      }
      return { ok: true, format: "yaml", spec: parsedYaml };
    } catch (yamlErr) {
      return { ok: false, error: "Unable to parse OpenAPI JSON/YAML: " + yamlErr.message };
    }
  }

  function detectSpecFormat(spec) {
    if (!isPlainObject(spec)) {
      return "unknown";
    }
    if (typeof spec.openapi === "string") {
      return "openapi-" + spec.openapi;
    }
    if (String(spec.swagger || "") === "2.0") {
      return "swagger-2.0";
    }
    return "unknown";
  }

  function resolvePointer(rootSpec, ref, seen) {
    if (typeof ref !== "string" || ref.indexOf("#/") !== 0) {
      return null;
    }
    var visited = seen || {};
    if (visited[ref]) {
      return null;
    }
    visited[ref] = true;
    var parts = ref.slice(2).split("/").map(function (p) {
      return p.replace(/~1/g, "/").replace(/~0/g, "~");
    });
    var cur = rootSpec;
    for (var i = 0; i < parts.length; i++) {
      if (!isPlainObject(cur) && !Array.isArray(cur)) {
        return null;
      }
      cur = cur[parts[i]];
      if (cur === undefined) {
        return null;
      }
    }
    if (isPlainObject(cur) && typeof cur.$ref === "string") {
      return resolvePointer(rootSpec, cur.$ref, visited);
    }
    return cur;
  }

  function resolveSchema(rootSpec, schema, depth) {
    if (!isPlainObject(schema)) {
      return null;
    }
    var d = depth || 0;
    if (d > 12) {
      return schema;
    }
    var target = schema;
    if (typeof schema.$ref === "string") {
      var deref = resolvePointer(rootSpec, schema.$ref, {});
      if (!isPlainObject(deref)) {
        return { _unresolvedRef: schema.$ref };
      }
      target = deref;
    }
    if (Array.isArray(target.allOf)) {
      var merged = {
        type: target.type || "object",
        properties: {},
        required: Array.isArray(target.required) ? target.required.slice() : []
      };
      for (var i = 0; i < target.allOf.length; i++) {
        var part = resolveSchema(rootSpec, target.allOf[i], d + 1);
        if (!isPlainObject(part)) {
          continue;
        }
        if (part._unresolvedRef) {
          merged._unresolvedRef = part._unresolvedRef;
        }
        if (part.type && !merged.type) {
          merged.type = part.type;
        }
        if (isPlainObject(part.properties)) {
          var pKeys = Object.keys(part.properties);
          for (var j = 0; j < pKeys.length; j++) {
            merged.properties[pKeys[j]] = part.properties[pKeys[j]];
          }
        }
        if (Array.isArray(part.required)) {
          for (var r = 0; r < part.required.length; r++) {
            if (merged.required.indexOf(part.required[r]) === -1) {
              merged.required.push(part.required[r]);
            }
          }
        }
      }
      if (isPlainObject(target.properties)) {
        var ownKeys = Object.keys(target.properties);
        for (var k = 0; k < ownKeys.length; k++) {
          merged.properties[ownKeys[k]] = target.properties[ownKeys[k]];
        }
      }
      return merged;
    }
    return target;
  }

  function findLineInText(rawText, needle, fallbackLine) {
    if (!rawText || !needle) {
      return fallbackLine || 1;
    }
    var lines = String(rawText).split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].indexOf(needle) !== -1) {
        return i + 1;
      }
    }
    return fallbackLine || 1;
  }

  function collectUnresolvedRefs(rootSpec, node, pathPrefix, out) {
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) {
        collectUnresolvedRefs(rootSpec, node[i], pathPrefix + "[" + i + "]", out);
      }
      return;
    }
    if (!isPlainObject(node)) {
      return;
    }
    if (typeof node.$ref === "string") {
      if (node.$ref.indexOf("#/") !== 0 || resolvePointer(rootSpec, node.$ref, {}) === null) {
        out.push({ path: pathPrefix, ref: node.$ref });
      }
    }
    var keys = Object.keys(node);
    for (var k = 0; k < keys.length; k++) {
      collectUnresolvedRefs(rootSpec, node[keys[k]], pathPrefix + "." + keys[k], out);
    }
  }

  function inspectSingleSpec(input) {
    var parsed = parseSpecText(input);
    if (!parsed.ok) {
      return { ok: false, valid: false, error: parsed.error };
    }
    var spec = parsed.spec;
    var rawText = typeof input === "string" ? input : JSON.stringify(spec, null, 2);
    var fmt = detectSpecFormat(spec);
    var unresolved = [];
    collectUnresolvedRefs(spec, spec, "$", unresolved);

    var issues = [];
    if (fmt === "unknown") {
      issues.push({
        code: "MISSING_OPENAPI_VERSION",
        severity: "HIGH",
        line: 1,
        message: "Missing 'openapi' (3.x) or 'swagger: \"2.0\"' version field."
      });
    }
    if (!isPlainObject(spec.paths) || Object.keys(spec.paths).length === 0) {
      issues.push({
        code: "MISSING_PATHS",
        severity: "HIGH",
        line: findLineInText(rawText, "paths", 1),
        message: "OpenAPI specification has no 'paths' operations defined."
      });
    }
    for (var u = 0; u < unresolved.length; u++) {
      issues.push({
        code: "UNRESOLVED_REF",
        severity: "HIGH",
        line: findLineInText(rawText, unresolved[u].ref, 1),
        message: "Unresolved $ref pointer '" + unresolved[u].ref + "' at " + unresolved[u].path
      });
    }

    var endpointCount = 0;
    var httpMethods = ["get", "post", "put", "patch", "delete", "options", "head", "trace"];
    if (isPlainObject(spec.paths)) {
      var paths = Object.keys(spec.paths);
      for (var p = 0; p < paths.length; p++) {
        var pathItem = spec.paths[paths[p]];
        if (!isPlainObject(pathItem)) {
          continue;
        }
        for (var m = 0; m < httpMethods.length; m++) {
          if (isPlainObject(pathItem[httpMethods[m]])) {
            endpointCount++;
            var op = pathItem[httpMethods[m]];
            if (!isPlainObject(op.responses) || Object.keys(op.responses).length === 0) {
              issues.push({
                code: "OPERATION_NO_RESPONSES",
                severity: "MEDIUM",
                line: findLineInText(rawText, paths[p], 1),
                message: httpMethods[m].toUpperCase() + " " + paths[p] + " defines no responses."
              });
            }
          }
        }
      }
    }

    return {
      ok: true,
      valid: issues.filter(function (i) { return i.severity === "HIGH"; }).length === 0,
      format: parsed.format,
      specFormat: fmt,
      title: isPlainObject(spec.info) && spec.info.title ? String(spec.info.title) : "Untitled API",
      version: isPlainObject(spec.info) && spec.info.version ? String(spec.info.version) : "0.0.0",
      stats: {
        endpointCount: endpointCount,
        unresolvedRefCount: unresolved.length,
        issueCount: issues.length
      },
      issues: issues
    };
  }

  function extractSchemaType(rootSpec, schema) {
    var resolved = resolveSchema(rootSpec, schema, 0);
    if (!isPlainObject(resolved)) {
      return "unknown";
    }
    if (resolved.type) {
      if (resolved.type === "array" && isPlainObject(resolved.items)) {
        return "array<" + extractSchemaType(rootSpec, resolved.items) + ">";
      }
      return String(resolved.type);
    }
    if (isPlainObject(resolved.properties)) {
      return "object";
    }
    return "unknown";
  }

  function extractSchemaProperties(rootSpec, schema) {
    var resolved = resolveSchema(rootSpec, schema, 0);
    if (!isPlainObject(resolved)) {
      return { properties: {}, required: {} };
    }
    var reqMap = {};
    if (Array.isArray(resolved.required)) {
      for (var i = 0; i < resolved.required.length; i++) {
        reqMap[String(resolved.required[i])] = true;
      }
    }
    var props = isPlainObject(resolved.properties) ? resolved.properties : {};
    return { properties: props, required: reqMap, raw: resolved };
  }

  function getOperationRequestSchema(rootSpec, op) {
    if (!isPlainObject(op)) {
      return null;
    }
    // OpenAPI 3.x requestBody
    if (isPlainObject(op.requestBody)) {
      var rb = op.requestBody;
      if (typeof rb.$ref === "string") {
        rb = resolvePointer(rootSpec, rb.$ref, {}) || rb;
      }
      if (isPlainObject(rb.content)) {
        var mediaTypes = ["application/json", "application/merge-patch+json", "multipart/form-data"];
        for (var i = 0; i < mediaTypes.length; i++) {
          if (isPlainObject(rb.content[mediaTypes[i]]) && rb.content[mediaTypes[i]].schema) {
            return rb.content[mediaTypes[i]].schema;
          }
        }
        var firstKey = Object.keys(rb.content)[0];
        if (firstKey && isPlainObject(rb.content[firstKey]) && rb.content[firstKey].schema) {
          return rb.content[firstKey].schema;
        }
      }
    }
    // Swagger 2.0 body parameter
    if (Array.isArray(op.parameters)) {
      for (var p = 0; p < op.parameters.length; p++) {
        var param = op.parameters[p];
        if (isPlainObject(param) && typeof param.$ref === "string") {
          param = resolvePointer(rootSpec, param.$ref, {}) || param;
        }
        if (isPlainObject(param) && param.in === "body" && param.schema) {
          return param.schema;
        }
      }
    }
    return null;
  }

  function getOperationResponseSchema(rootSpec, op, status) {
    if (!isPlainObject(op) || !isPlainObject(op.responses) || !isPlainObject(op.responses[status])) {
      return null;
    }
    var resp = op.responses[status];
    if (typeof resp.$ref === "string") {
      resp = resolvePointer(rootSpec, resp.$ref, {}) || resp;
    }
    if (isPlainObject(resp.content)) {
      if (isPlainObject(resp.content["application/json"]) && resp.content["application/json"].schema) {
        return resp.content["application/json"].schema;
      }
      var firstKey = Object.keys(resp.content)[0];
      if (firstKey && isPlainObject(resp.content[firstKey]) && resp.content[firstKey].schema) {
        return resp.content[firstKey].schema;
      }
    }
    if (resp.schema) {
      return resp.schema;
    }
    return null;
  }

  function collectParamsMap(rootSpec, pathItem, op) {
    var out = {};
    var sources = [];
    if (isPlainObject(pathItem) && Array.isArray(pathItem.parameters)) {
      sources = sources.concat(pathItem.parameters);
    }
    if (isPlainObject(op) && Array.isArray(op.parameters)) {
      sources = sources.concat(op.parameters);
    }
    for (var i = 0; i < sources.length; i++) {
      var p = sources[i];
      if (isPlainObject(p) && typeof p.$ref === "string") {
        p = resolvePointer(rootSpec, p.$ref, {}) || p;
      }
      if (!isPlainObject(p) || p.in === "body" || !p.name) {
        continue;
      }
      var key = String(p.in || "query") + ":" + String(p.name);
      out[key] = p;
    }
    return out;
  }

  function diffSchemaProperties(oldSpec, newSpec, oldSchema, newSchema, direction, pathLabel, rawNewText, fallbackLine, changes, depth) {
    var d = depth || 0;
    if (d > 6) {
      return;
    }
    var oRes = resolveSchema(oldSpec, oldSchema, 0);
    var nRes = resolveSchema(newSpec, newSchema, 0);
    if (!isPlainObject(oRes) || !isPlainObject(nRes)) {
      return;
    }

    // Check enum narrowing (request) or expansion (response)
    if (Array.isArray(oRes.enum) && Array.isArray(nRes.enum)) {
      var oSet = oRes.enum.map(String);
      var nSet = nRes.enum.map(String);
      if (direction === "request") {
        var removedEnums = oSet.filter(function (v) { return nSet.indexOf(v) === -1; });
        if (removedEnums.length > 0) {
          changes.push({
            code: "REQUEST_ENUM_NARROWED",
            breaking: true,
            severity: "ERROR",
            endpoint: pathLabel,
            line: findLineInText(rawNewText, removedEnums[0], fallbackLine),
            message: pathLabel + " request enum removed allowed values: " + removedEnums.join(", ")
          });
        }
      } else {
        var addedEnums = nSet.filter(function (v) { return oSet.indexOf(v) === -1; });
        if (addedEnums.length > 0) {
          changes.push({
            code: "RESPONSE_ENUM_EXPANDED",
            breaking: true,
            severity: "ERROR",
            endpoint: pathLabel,
            line: findLineInText(rawNewText, addedEnums[0], fallbackLine),
            message: pathLabel + " response enum added new values (" + addedEnums.join(", ") + "), risking client switch breakage."
          });
        }
      }
    }

    var oPropsObj = extractSchemaProperties(oldSpec, oRes);
    var nPropsObj = extractSchemaProperties(newSpec, nRes);
    var oProps = oPropsObj.properties;
    var nProps = nPropsObj.properties;
    var allPropNames = {};
    Object.keys(oProps).forEach(function (k) { allPropNames[k] = true; });
    Object.keys(nProps).forEach(function (k) { allPropNames[k] = true; });

    var propNames = Object.keys(allPropNames).sort();
    for (var i = 0; i < propNames.length; i++) {
      var prop = propNames[i];
      var inOld = Object.prototype.hasOwnProperty.call(oProps, prop);
      var inNew = Object.prototype.hasOwnProperty.call(nProps, prop);
      var line = findLineInText(rawNewText, prop, fallbackLine);

      if (!inOld && inNew) {
        if (direction === "request" && nPropsObj.required[prop]) {
          changes.push({
            code: "REQUEST_REQUIRED_FIELD_ADDED",
            breaking: true,
            severity: "ERROR",
            endpoint: pathLabel,
            field: prop,
            line: line,
            message: pathLabel + " added new required request property '" + prop + "'."
          });
        } else if (direction === "response") {
          changes.push({
            code: "RESPONSE_FIELD_ADDED",
            breaking: false,
            severity: "INFO",
            endpoint: pathLabel,
            field: prop,
            line: line,
            message: pathLabel + " added response property '" + prop + "'."
          });
        }
        continue;
      }

      if (inOld && !inNew) {
        if (direction === "response") {
          changes.push({
            code: "RESPONSE_FIELD_REMOVED",
            breaking: true,
            severity: "ERROR",
            endpoint: pathLabel,
            field: prop,
            line: fallbackLine,
            message: pathLabel + " removed response property '" + prop + "'."
          });
        } else {
          changes.push({
            code: "REQUEST_FIELD_REMOVED",
            breaking: false,
            severity: "WARNING",
            endpoint: pathLabel,
            field: prop,
            line: fallbackLine,
            message: pathLabel + " removed request property '" + prop + "'."
          });
        }
        continue;
      }

      // Present in both
      if (direction === "request" && !oPropsObj.required[prop] && nPropsObj.required[prop]) {
        changes.push({
          code: "REQUEST_FIELD_BECAME_REQUIRED",
          breaking: true,
          severity: "ERROR",
          endpoint: pathLabel,
          field: prop,
          line: line,
          message: pathLabel + " request property '" + prop + "' changed from optional to required."
        });
      }

      var oType = extractSchemaType(oldSpec, oProps[prop]);
      var nType = extractSchemaType(newSpec, nProps[prop]);
      if (oType !== nType && oType !== "unknown" && nType !== "unknown") {
        changes.push({
          code: direction === "request" ? "REQUEST_TYPE_CHANGED" : "RESPONSE_TYPE_CHANGED",
          breaking: true,
          severity: "ERROR",
          endpoint: pathLabel,
          field: prop,
          line: line,
          message: pathLabel + " " + direction + " property '" + prop + "' changed type from '" + oType + "' to '" + nType + "'."
        });
      } else {
        diffSchemaProperties(oldSpec, newSpec, oProps[prop], nProps[prop], direction, pathLabel + "." + prop, rawNewText, line, changes, d + 1);
      }
    }
  }

  function diffOpenApiSpecs(oldInput, newInput) {
    var parsedOld = parseSpecText(oldInput);
    if (!parsedOld.ok) {
      return { ok: false, error: "Baseline spec error: " + parsedOld.error };
    }
    var parsedNew = parseSpecText(newInput);
    if (!parsedNew.ok) {
      return { ok: false, error: "Current spec error: " + parsedNew.error };
    }

    var oldSpec = parsedOld.spec;
    var newSpec = parsedNew.spec;
    var rawNewText = typeof newInput === "string" ? newInput : JSON.stringify(newSpec, null, 2);
    var oldPaths = isPlainObject(oldSpec.paths) ? oldSpec.paths : {};
    var newPaths = isPlainObject(newSpec.paths) ? newSpec.paths : {};
    var httpMethods = ["get", "post", "put", "patch", "delete", "options", "head"];
    var changes = [];

    var allPathKeys = {};
    Object.keys(oldPaths).forEach(function (k) { allPathKeys[k] = true; });
    Object.keys(newPaths).forEach(function (k) { allPathKeys[k] = true; });

    var pathKeys = Object.keys(allPathKeys).sort();
    for (var pi = 0; pi < pathKeys.length; pi++) {
      var pathStr = pathKeys[pi];
      var oPath = isPlainObject(oldPaths[pathStr]) ? oldPaths[pathStr] : {};
      var nPath = isPlainObject(newPaths[pathStr]) ? newPaths[pathStr] : {};
      var pathLine = findLineInText(rawNewText, pathStr, 1);

      for (var mi = 0; mi < httpMethods.length; mi++) {
        var method = httpMethods[mi];
        var oOp = isPlainObject(oPath[method]) ? oPath[method] : null;
        var nOp = isPlainObject(nPath[method]) ? nPath[method] : null;
        var label = method.toUpperCase() + " " + pathStr;

        if (oOp && !nOp) {
          changes.push({
            code: "ENDPOINT_REMOVED",
            breaking: true,
            severity: "ERROR",
            endpoint: label,
            line: pathLine,
            message: "Removed endpoint " + label + "."
          });
          continue;
        }
        if (!oOp && nOp) {
          changes.push({
            code: "ENDPOINT_ADDED",
            breaking: false,
            severity: "INFO",
            endpoint: label,
            line: pathLine,
            message: "Added new endpoint " + label + "."
          });
          continue;
        }
        if (!oOp || !nOp) {
          continue;
        }

        // Compare parameters
        var oParams = collectParamsMap(oldSpec, oPath, oOp);
        var nParams = collectParamsMap(newSpec, nPath, nOp);
        var paramKeys = {};
        Object.keys(oParams).forEach(function (k) { paramKeys[k] = true; });
        Object.keys(nParams).forEach(function (k) { paramKeys[k] = true; });

        var pNames = Object.keys(paramKeys).sort();
        for (var k = 0; k < pNames.length; k++) {
          var pKey = pNames[k];
          var opOld = oParams[pKey];
          var opNew = nParams[pKey];
          if (opOld && !opNew) {
            changes.push({
              code: "PARAM_REMOVED",
              breaking: true,
              severity: "ERROR",
              endpoint: label,
              line: pathLine,
              message: label + " removed parameter '" + opOld.name + "' (" + opOld.in + ")."
            });
          } else if (!opOld && opNew && opNew.required) {
            changes.push({
              code: "REQUIRED_PARAM_ADDED",
              breaking: true,
              severity: "ERROR",
              endpoint: label,
              line: findLineInText(rawNewText, opNew.name, pathLine),
              message: label + " added new required parameter '" + opNew.name + "' (" + opNew.in + ")."
            });
          } else if (opOld && opNew && !opOld.required && opNew.required) {
            changes.push({
              code: "PARAM_BECAME_REQUIRED",
              breaking: true,
              severity: "ERROR",
              endpoint: label,
              line: findLineInText(rawNewText, opNew.name, pathLine),
              message: label + " parameter '" + opNew.name + "' changed from optional to required."
            });
          }
        }

        // Request body schema diff
        var oReqSchema = getOperationRequestSchema(oldSpec, oOp);
        var nReqSchema = getOperationRequestSchema(newSpec, nOp);
        if (oReqSchema && nReqSchema) {
          diffSchemaProperties(oldSpec, newSpec, oReqSchema, nReqSchema, "request", label, rawNewText, pathLine, changes, 0);
        }

        // Response schema diff
        var oResps = isPlainObject(oOp.responses) ? oOp.responses : {};
        var nResps = isPlainObject(nOp.responses) ? nOp.responses : {};
        var oStatusKeys = Object.keys(oResps);
        for (var si = 0; si < oStatusKeys.length; si++) {
          var status = oStatusKeys[si];
          if (!Object.prototype.hasOwnProperty.call(nResps, status)) {
            changes.push({
              code: "RESPONSE_STATUS_REMOVED",
              breaking: true,
              severity: "ERROR",
              endpoint: label,
              line: pathLine,
              message: label + " removed response status '" + status + "'."
            });
            continue;
          }
          var oRespSchema = getOperationResponseSchema(oldSpec, oOp, status);
          var nRespSchema = getOperationResponseSchema(newSpec, nOp, status);
          if (oRespSchema && nRespSchema) {
            diffSchemaProperties(oldSpec, newSpec, oRespSchema, nRespSchema, "response", label + " [" + status + "]", rawNewText, pathLine, changes, 0);
          }
        }
      }
    }

    var breakingCount = changes.filter(function (c) { return c.breaking; }).length;
    var nonBreakingCount = changes.length - breakingCount;
    var verdict = breakingCount > 0 ? "BREAKING" : (changes.length > 0 ? "NON_BREAKING" : "IDENTICAL");

    return {
      ok: true,
      verdict: verdict,
      oldSpecFormat: detectSpecFormat(oldSpec),
      newSpecFormat: detectSpecFormat(newSpec),
      title: (isPlainObject(newSpec.info) && newSpec.info.title) || (isPlainObject(oldSpec.info) && oldSpec.info.title) || "API Spec",
      oldVersion: (isPlainObject(oldSpec.info) && oldSpec.info.version) || "0.0.0",
      newVersion: (isPlainObject(newSpec.info) && newSpec.info.version) || "0.0.0",
      stats: {
        totalChanges: changes.length,
        breakingCount: breakingCount,
        nonBreakingCount: nonBreakingCount
      },
      changes: changes
    };
  }

  function formatOpenApiDiffMarkdown(diffResult) {
    if (!diffResult || !diffResult.ok) {
      return "# OpenAPI Diff Error\n\n" + (diffResult ? diffResult.error : "Unknown error") + "\n";
    }
    var lines = [
      "# DevPulse OpenAPI Breaking-Change Audit",
      "",
      "- **API**: " + diffResult.title + " (`" + diffResult.oldVersion + "` -> `" + diffResult.newVersion + "`)",
      "- **Verdict**: **" + diffResult.verdict + "**",
      "- **Breaking Changes**: `" + diffResult.stats.breakingCount + "` | **Non-Breaking / Warnings**: `" + diffResult.stats.nonBreakingCount + "`",
      "",
      "| Severity | Code | Endpoint | Line | Detail |",
      "|---|---|---|---:|---|"
    ];
    if (diffResult.changes.length === 0) {
      lines.push("| INFO | NO_CHANGES | - | - | No schema or contract differences detected. |");
    } else {
      for (var i = 0; i < diffResult.changes.length; i++) {
        var c = diffResult.changes[i];
        lines.push("| " + c.severity + " | `" + c.code + "` | `" + c.endpoint + "` | " + c.line + " | " + c.message + " |");
      }
    }
    lines.push("");
    lines.push("> Generated 100% locally by DevPulse MCP, OpenAPI Diff & AI-Ready Guardian.");
    return lines.join("\n") + "\n";
  }

  /* --------------------------------------------------------------------------
   * 3. CSP & Security Headers (_headers / vercel.json) A+-F Grader
   * ------------------------------------------------------------------------ */

  function scoreToGrade(score, criticalCspFlaw) {
    if (criticalCspFlaw && score >= 85) {
      return "B";
    }
    if (score >= 95) return "A+";
    if (score >= 85) return "A";
    if (score >= 70) return "B";
    if (score >= 55) return "C";
    if (score >= 40) return "D";
    return "F";
  }

  function parseHeadersText(text, fileName) {
    var name = String(fileName || "_headers").toLowerCase();
    var raw = String(text || "");
    if (!raw.trim()) {
      return { ok: false, format: name, blocks: [], error: "Empty headers file." };
    }

    if (name.indexOf("vercel.json") !== -1 || name.slice(-5) === ".json") {
      try {
        var parsed = JSON.parse(raw);
        if (!isPlainObject(parsed)) {
          return { ok: false, format: "vercel.json", blocks: [], error: "Expected JSON object in vercel.json." };
        }
        var rules = Array.isArray(parsed.headers) ? parsed.headers : [];
        var jsonBlocks = [];
        for (var i = 0; i < rules.length; i++) {
          var rule = rules[i];
          if (!isPlainObject(rule)) continue;
          var route = String(rule.source || ("rule[" + i + "]"));
          var hdrMap = {};
          var lineMap = {};
          var items = Array.isArray(rule.headers) ? rule.headers : [];
          for (var j = 0; j < items.length; j++) {
            if (isPlainObject(items[j]) && items[j].key != null) {
              var k = String(items[j].key).trim().toLowerCase();
              hdrMap[k] = String(items[j].value || "").trim();
              lineMap[k] = findLineInText(raw, String(items[j].key), findLineInText(raw, route, 1));
            }
          }
          if (Object.keys(hdrMap).length > 0) {
            jsonBlocks.push({
              route: route,
              routeLine: findLineInText(raw, route, 1),
              headers: hdrMap,
              headerLines: lineMap
            });
          }
        }
        if (jsonBlocks.length === 0) {
          return { ok: false, format: "vercel.json", blocks: [], error: "No 'headers' route rules found in vercel.json." };
        }
        return { ok: true, format: "vercel.json", blocks: jsonBlocks };
      } catch (err) {
        return { ok: false, format: "vercel.json", blocks: [], error: "Invalid JSON: " + err.message };
      }
    }

    var lines = raw.split(/\r?\n/);
    var blocks = [];
    var currentRoute = "/*";
    var currentRouteLine = 1;
    var currentHeaders = {};
    var currentLines = {};

    for (var li = 0; li < lines.length; li++) {
      var orig = lines[li];
      var trimmed = orig.trim();
      if (!trimmed || trimmed.charAt(0) === "#" || trimmed.toUpperCase().indexOf("HTTP/") === 0) {
        continue;
      }
      var isIndented = /^\s/.test(orig);
      if (!isIndented && trimmed.indexOf(":") === -1 && (trimmed.charAt(0) === "/" || trimmed.indexOf("http://") === 0 || trimmed.indexOf("https://") === 0)) {
        if (Object.keys(currentHeaders).length > 0) {
          blocks.push({ route: currentRoute, routeLine: currentRouteLine, headers: currentHeaders, headerLines: currentLines });
          currentHeaders = {};
          currentLines = {};
        }
        currentRoute = trimmed;
        currentRouteLine = li + 1;
        continue;
      }
      var colonIdx = trimmed.indexOf(":");
      if (colonIdx !== -1) {
        var hk = trimmed.slice(0, colonIdx).trim().toLowerCase();
        var hv = trimmed.slice(colonIdx + 1).trim();
        if (Object.prototype.hasOwnProperty.call(currentHeaders, hk)) {
          currentHeaders[hk] = hk === "content-security-policy" ? (currentHeaders[hk] + "; " + hv) : (currentHeaders[hk] + ", " + hv);
        } else {
          currentHeaders[hk] = hv;
          currentLines[hk] = li + 1;
        }
      }
    }
    if (Object.keys(currentHeaders).length > 0) {
      blocks.push({ route: currentRoute, routeLine: currentRouteLine, headers: currentHeaders, headerLines: currentLines });
    }
    if (blocks.length === 0) {
      return { ok: false, format: "_headers", blocks: [], error: "No HTTP headers found." };
    }
    return { ok: true, format: "_headers", blocks: blocks };
  }

  function parseCspDirectives(csp) {
    var directives = {};
    var parts = String(csp || "").split(";");
    for (var i = 0; i < parts.length; i++) {
      var tokens = parts[i].trim().split(/\s+/).filter(Boolean);
      if (tokens.length === 0) continue;
      directives[tokens[0].toLowerCase()] = tokens.slice(1).map(function (t) { return t.toLowerCase(); });
    }
    return directives;
  }

  function gradeHeaderBlock(block) {
    var route = block.route || "/*";
    var headers = block.headers || {};
    var hLines = block.headerLines || {};
    var routeLine = block.routeLine || 1;
    var score = 0;
    var findings = [];
    var criticalCspFlaw = false;

    function addFinding(ruleId, severity, headerName, title, detail, remediation) {
      findings.push({
        ruleId: ruleId,
        severity: severity,
        route: route,
        line: hLines[headerName] || routeLine,
        title: title,
        detail: detail,
        remediation: remediation
      });
    }

    // 1. Content-Security-Policy (35 pts)
    var csp = headers["content-security-policy"] || "";
    if (!csp) {
      criticalCspFlaw = true;
      addFinding(
        "HDR-CSP-MISSING",
        "HIGH",
        "content-security-policy",
        "Missing Content-Security-Policy",
        "Route '" + route + "' has no Content-Security-Policy header.",
        "Add: Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
      );
    } else {
      var dirs = parseCspDirectives(csp);
      var cspPts = 15;
      var defaultSrc = dirs["default-src"] || [];
      var scriptSrc = dirs["script-src"] || defaultSrc;
      var objectSrc = dirs["object-src"] || defaultSrc;
      var baseUri = dirs["base-uri"] || [];
      var frameAncestors = dirs["frame-ancestors"] || [];

      if (defaultSrc.indexOf("'none'") !== -1 || defaultSrc.indexOf("'self'") !== -1) {
        cspPts += 5;
      } else if (defaultSrc.indexOf("*") !== -1 || defaultSrc.indexOf("http:") !== -1) {
        criticalCspFlaw = true;
        addFinding("HDR-CSP-WILDCARD-DEFAULT", "HIGH", "content-security-policy", "Overly broad CSP default-src", "default-src in '" + route + "' allows wildcard or http:.", "Restrict default-src to 'none' or 'self'.");
      }

      if (scriptSrc.indexOf("'unsafe-inline'") !== -1 || scriptSrc.indexOf("'unsafe-eval'") !== -1) {
        criticalCspFlaw = true;
        cspPts -= 12;
        addFinding("HDR-CSP-UNSAFE-SCRIPT", "HIGH", "content-security-policy", "Unsafe directive in script-src", "script-src in '" + route + "' uses 'unsafe-inline' or 'unsafe-eval'.", "Use nonces/hashes and remove 'unsafe-inline'/'unsafe-eval'.");
      } else if (scriptSrc.indexOf("*") !== -1 || scriptSrc.indexOf("http:") !== -1) {
        criticalCspFlaw = true;
        cspPts -= 10;
        addFinding("HDR-CSP-WILDCARD-SCRIPT", "HIGH", "content-security-policy", "Wildcard or HTTP script-src", "script-src allows '*' or 'http:'.", "Pin script-src to 'self' and explicit HTTPS origins.");
      } else {
        cspPts += 5;
      }

      if (objectSrc.indexOf("'none'") !== -1) {
        cspPts += 4;
      } else {
        addFinding("HDR-CSP-OBJECT-SRC", "LOW", "content-security-policy", "Missing object-src 'none'", "Route '" + route + "' does not disable legacy plugins via object-src 'none'.", "Add object-src 'none'.");
      }

      if (baseUri.indexOf("'self'") !== -1 || baseUri.indexOf("'none'") !== -1) {
        cspPts += 3;
      } else {
        addFinding("HDR-CSP-BASE-URI", "LOW", "content-security-policy", "Missing base-uri restriction", "Route '" + route + "' lacks base-uri 'self' or 'none'.", "Add base-uri 'self'.");
      }

      if (frameAncestors.indexOf("'none'") !== -1 || frameAncestors.indexOf("'self'") !== -1) {
        cspPts += 3;
      }
      score += Math.max(0, Math.min(35, cspPts));
    }

    // 2. Strict-Transport-Security (15 pts)
    var hsts = headers["strict-transport-security"] || "";
    if (!hsts) {
      addFinding("HDR-HSTS-MISSING", "MEDIUM", "strict-transport-security", "Missing Strict-Transport-Security", "Route '" + route + "' omits HSTS.", "Add: Strict-Transport-Security: max-age=31536000; includeSubDomains; preload");
    } else {
      var m = /max-age\s*=\s*(\d+)/i.exec(hsts);
      var maxAge = m ? parseInt(m[1], 10) : 0;
      if (maxAge >= 31536000) {
        score += 12 + (hsts.toLowerCase().indexOf("includesubdomains") !== -1 ? 3 : 0);
      } else if (maxAge > 0) {
        score += 6;
        addFinding("HDR-HSTS-SHORT", "LOW", "strict-transport-security", "Short HSTS max-age", "max-age=" + maxAge + " is below 31536000.", "Increase max-age to 31536000; includeSubDomains.");
      } else {
        addFinding("HDR-HSTS-ZERO", "MEDIUM", "strict-transport-security", "Invalid HSTS max-age", "HSTS disables HTTPS pinning.", "Set max-age=31536000; includeSubDomains.");
      }
    }

    // 3. X-Content-Type-Options (10 pts)
    if ((headers["x-content-type-options"] || "").toLowerCase() === "nosniff") {
      score += 10;
    } else {
      addFinding("HDR-XCTO-MISSING", "MEDIUM", "x-content-type-options", "Missing X-Content-Type-Options: nosniff", "Route '" + route + "' lacks MIME-sniffing protection.", "Add: X-Content-Type-Options: nosniff");
    }

    // 4. X-Frame-Options (10 pts)
    var xfo = (headers["x-frame-options"] || "").toUpperCase();
    if (xfo === "DENY" || xfo === "SAMEORIGIN") {
      score += 10;
    } else {
      addFinding("HDR-XFO-MISSING", "MEDIUM", "x-frame-options", "Missing X-Frame-Options", "Route '" + route + "' lacks clickjacking frame guard.", "Add: X-Frame-Options: DENY");
    }

    // 5. Referrer-Policy (10 pts)
    var rp = (headers["referrer-policy"] || "").toLowerCase();
    if (rp.indexOf("no-referrer") !== -1 || rp.indexOf("strict-origin") !== -1 || rp === "same-origin") {
      score += 10;
    } else {
      addFinding("HDR-REFERRER-MISSING", "LOW", "referrer-policy", "Weak or missing Referrer-Policy", "Route '" + route + "' leaks full URLs in Referer headers.", "Add: Referrer-Policy: strict-origin-when-cross-origin");
    }

    // 6. Permissions-Policy (10 pts)
    if (headers["permissions-policy"]) {
      score += 10;
    } else {
      addFinding("HDR-PERMISSIONS-MISSING", "LOW", "permissions-policy", "Missing Permissions-Policy", "Route '" + route + "' does not restrict browser APIs.", "Add: Permissions-Policy: camera=(), microphone=(), geolocation=()");
    }

    // 7. Cross-Origin Isolation COOP/CORP (10 pts)
    if (headers["cross-origin-opener-policy"] || headers["cross-origin-resource-policy"]) {
      score += 10;
    } else {
      addFinding("HDR-COOP-MISSING", "LOW", "cross-origin-opener-policy", "Missing COOP / CORP isolation header", "Route '" + route + "' lacks Cross-Origin-Opener-Policy.", "Add: Cross-Origin-Opener-Policy: same-origin");
    }

    var finalScore = Math.max(0, Math.min(100, score));
    return {
      route: route,
      score: finalScore,
      grade: scoreToGrade(finalScore, criticalCspFlaw),
      criticalCspFlaw: criticalCspFlaw,
      findings: findings
    };
  }

  function gradeSecurityHeaders(text, fileName, minGrade) {
    var parsed = parseHeadersText(text, fileName);
    if (!parsed.ok) {
      return {
        ok: false,
        file: fileName || "_headers",
        format: parsed.format,
        score: 0,
        grade: "F",
        meetsMinimum: false,
        routes: [],
        findings: [{
          ruleId: "HDR-PARSE-ERROR",
          severity: "HIGH",
          route: "/*",
          line: 1,
          title: "Invalid headers file",
          detail: parsed.error,
          remediation: "Provide valid Cloudflare _headers or vercel.json headers rules."
        }]
      };
    }

    var routes = [];
    var allFindings = [];
    var worstIdx = 0;
    var sumScore = 0;

    for (var i = 0; i < parsed.blocks.length; i++) {
      var res = gradeHeaderBlock(parsed.blocks[i]);
      routes.push(res);
      sumScore += res.score;
      var idx = GRADE_ORDER.indexOf(res.grade);
      if (idx > worstIdx) {
        worstIdx = idx;
      }
      for (var j = 0; j < res.findings.length; j++) {
        allFindings.push(res.findings[j]);
      }
    }

    var avgScore = Math.round(sumScore / routes.length);
    var overallGrade = GRADE_ORDER[worstIdx];
    var minReq = minGrade || "B";

    return {
      ok: true,
      file: fileName || parsed.format,
      format: parsed.format,
      score: avgScore,
      grade: overallGrade,
      minimumRequired: minReq,
      meetsMinimum: gradeMeetsMinimum(overallGrade, minReq),
      routes: routes,
      findings: allFindings
    };
  }

  function generateHardenedHeadersSnippet(format) {
    if (String(format || "").toLowerCase() === "vercel.json") {
      return JSON.stringify({
        headers: [
          {
            source: "/(.*)",
            headers: [
              { key: "Content-Security-Policy", value: "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'" },
              { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
              { key: "X-Content-Type-Options", value: "nosniff" },
              { key: "X-Frame-Options", value: "DENY" },
              { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
              { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
              { key: "Cross-Origin-Opener-Policy", value: "same-origin" }
            ]
          }
        ]
      }, null, 2) + "\n";
    }
    return [
      "/*",
      "  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
      "  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload",
      "  X-Content-Type-Options: nosniff",
      "  X-Frame-Options: DENY",
      "  Referrer-Policy: strict-origin-when-cross-origin",
      "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
      "  Cross-Origin-Opener-Policy: same-origin",
      ""
    ].join("\n");
  }

  /* --------------------------------------------------------------------------
   * 4. AI-Readiness Scanner (llms.txt & robots.txt)
   * ------------------------------------------------------------------------ */

  function auditLlmsTxt(text, filePath) {
    if (text == null || String(text).trim() === "") {
      return {
        present: false,
        file: filePath || "llms.txt",
        score: 0,
        hasH1: false,
        hasBlockquoteSummary: false,
        h2Sections: 0,
        markdownLinks: 0,
        findings: [{
          ruleId: "AI-LLMS-MISSING",
          severity: "MEDIUM",
          line: 1,
          title: "Missing or empty llms.txt",
          detail: "No valid llms.txt found to guide LLM agents to canonical documentation.",
          remediation: "Create llms.txt with '# Project', '> Summary', '## Docs', and Markdown links."
        }]
      };
    }

    var raw = String(text);
    var lines = raw.split(/\r?\n/);
    var trimmed = lines.map(function (l) { return l.trim(); });
    var nonEmpty = trimmed.filter(Boolean);

    var hasH1 = nonEmpty.slice(0, 5).some(function (l) { return l.indexOf("# ") === 0 && l.length > 2; });
    var hasSummary = nonEmpty.some(function (l) { return l.indexOf("> ") === 0 && l.length > 3; });
    var h2Sections = nonEmpty.filter(function (l) { return l.indexOf("## ") === 0 && l.length > 3; }).length;
    var linkMatches = raw.match(/\[[^\]]+\]\((?:https?:\/\/|\.?\/)[^)]+\)/g) || [];
    var mdLinks = linkMatches.length;

    var score = 20;
    var findings = [];

    if (hasH1) {
      score += 20;
    } else {
      findings.push({ ruleId: "AI-LLMS-NO-H1", severity: "LOW", line: 1, title: "llms.txt missing top-level H1", detail: "Start llms.txt with '# Project Name'.", remediation: "Add '# Project Name' at line 1." });
    }
    if (hasSummary) {
      score += 15;
    } else {
      findings.push({ ruleId: "AI-LLMS-NO-SUMMARY", severity: "LOW", line: 2, title: "llms.txt missing blockquote summary", detail: "Missing '> summary' line below H1.", remediation: "Add '> Concise summary for AI agents.'." });
    }
    if (h2Sections >= 2) {
      score += 20;
    } else if (h2Sections === 1) {
      score += 10;
    } else {
      findings.push({ ruleId: "AI-LLMS-NO-SECTIONS", severity: "LOW", line: 3, title: "llms.txt missing H2 sections", detail: "Add '## Docs' or '## API' headings.", remediation: "Organize links under '## ' sections." });
    }
    if (mdLinks >= 3) {
      score += 25;
    } else if (mdLinks >= 1) {
      score += 12;
      findings.push({ ruleId: "AI-LLMS-FEW-LINKS", severity: "INFO", line: 4, title: "llms.txt has few canonical links", detail: "Only " + mdLinks + " Markdown link(s) found.", remediation: "Add links to docs, OpenAPI schema, and quickstart." });
    } else {
      findings.push({ ruleId: "AI-LLMS-NO-LINKS", severity: "MEDIUM", line: 4, title: "llms.txt has no Markdown links", detail: "No '[Title](https://...)' links found.", remediation: "Add Markdown links to canonical documentation." });
    }

    return {
      present: true,
      file: filePath || "llms.txt",
      score: Math.min(100, score),
      hasH1: hasH1,
      hasBlockquoteSummary: hasSummary,
      h2Sections: h2Sections,
      markdownLinks: mdLinks,
      findings: findings
    };
  }

  function auditRobotsTxt(text, filePath) {
    if (text == null || String(text).trim() === "") {
      return {
        present: false,
        file: filePath || "robots.txt",
        score: 0,
        sitemaps: [],
        botPolicy: {},
        findings: [{
          ruleId: "AI-ROBOTS-MISSING",
          severity: "MEDIUM",
          line: 1,
          title: "Missing robots.txt",
          detail: "No robots.txt found to declare explicit AI search vs training rules.",
          remediation: "Add robots.txt allowing OAI-SearchBot/PerplexityBot/Claude-SearchBot and declaring Sitemap."
        }]
      };
    }

    var lines = String(text).split(/\r?\n/);
    var blocks = {};
    var currentAgents = [];
    var sitemaps = [];

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].split("#")[0].trim();
      if (!line) continue;
      var colon = line.indexOf(":");
      if (colon === -1) continue;
      var key = line.slice(0, colon).trim().toLowerCase();
      var val = line.slice(colon + 1).trim();
      if (key === "user-agent") {
        var agentKey = val.toLowerCase();
        if (!blocks[agentKey]) {
          blocks[agentKey] = { allow: [], disallow: [], line: i + 1 };
        }
        currentAgents = [agentKey];
      } else if (key === "allow" && currentAgents.length > 0) {
        blocks[currentAgents[0]].allow.push(val);
      } else if (key === "disallow" && currentAgents.length > 0) {
        blocks[currentAgents[0]].disallow.push(val);
      } else if (key === "sitemap" && val) {
        sitemaps.push(val);
      }
    }

    var wildcard = blocks["*"] || { allow: [], disallow: [], line: 1 };
    var botPolicy = {};
    var blockedSearchBots = [];

    for (var b = 0; b < ALL_AI_BOTS.length; b++) {
      var bot = ALL_AI_BOTS[b];
      var bRule = blocks[bot.toLowerCase()] || wildcard;
      var status = "ALLOWED";
      if (bRule.disallow.indexOf("/") !== -1 && bRule.allow.indexOf("/") === -1) {
        status = "DISALLOWED";
      } else if (bRule.disallow.length > 0) {
        status = "PARTIAL";
      }
      botPolicy[bot] = status;
      if (AI_SEARCH_BOTS.indexOf(bot) !== -1 && status === "DISALLOWED") {
        blockedSearchBots.push(bot);
      }
    }

    var score = 100;
    var findings = [];
    if (blockedSearchBots.length > 0) {
      score -= 40;
      findings.push({
        ruleId: "AI-ROBOTS-SEARCH-BLACKOUT",
        severity: "HIGH",
        line: wildcard.line || 1,
        title: "AI search bots blocked in robots.txt",
        detail: "Blocked search bots: " + blockedSearchBots.join(", "),
        remediation: "Explicitly add 'User-agent: <Bot> / Allow: /' for AI answer engines."
      });
    }
    if (sitemaps.length === 0) {
      score -= 15;
      findings.push({
        ruleId: "AI-ROBOTS-NO-SITEMAP",
        severity: "LOW",
        line: 1,
        title: "robots.txt omits Sitemap directive",
        detail: "No 'Sitemap: https://...' entry declared.",
        remediation: "Add 'Sitemap: https://yourdomain.com/sitemap.xml'."
      });
    }

    return {
      present: true,
      file: filePath || "robots.txt",
      score: Math.max(0, score),
      sitemaps: sitemaps,
      blockedSearchBots: blockedSearchBots,
      botPolicy: botPolicy,
      findings: findings
    };
  }

  /* --------------------------------------------------------------------------
   * 5. Workspace Secret-Leak Scanner
   * ------------------------------------------------------------------------ */

  var SECRET_RULES = [
    {
      ruleId: "SEC-PRIVATE-KEY",
      severity: "CRITICAL",
      title: "Embedded private key block",
      regex: new RegExp("-----BEGIN [A-Z0-9 ]*PRIVATE " + "KEY-----"),
      remediation: "Remove private key material and load credentials from a secret manager."
    },
    {
      ruleId: "SEC-AWS-KEY",
      severity: "CRITICAL",
      title: "Hardcoded AWS Access Key ID",
      regex: /\bAKIA[0-9A-Z]{16}\b/,
      remediation: "Revoke AWS key and use OIDC or environment secrets."
    },
    {
      ruleId: "SEC-GITHUB-TOKEN",
      severity: "CRITICAL",
      title: "Hardcoded GitHub Personal Access Token",
      regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b/,
      remediation: "Revoke token and inject via ${{ secrets.GITHUB_TOKEN }}."
    },
    {
      ruleId: "SEC-OPENAI-KEY",
      severity: "CRITICAL",
      title: "Hardcoded API sk- secret token",
      regex: /\bsk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{24,}\b/,
      remediation: "Move secret token to environment variables."
    },
    {
      ruleId: "SEC-GOOGLE-KEY",
      severity: "HIGH",
      title: "Hardcoded Google API Key",
      regex: /\bAIza[0-9A-Za-z_-]{30,}\b/,
      remediation: "Move key to secrets storage and restrict HTTP referrers."
    },
    {
      ruleId: "SEC-STRIPE-KEY",
      severity: "CRITICAL",
      title: "Hardcoded Stripe live key",
      regex: /\b(?:sk|rk)_live_[0-9a-zA-Z]{20,}\b/,
      remediation: "Rotate Stripe live key and load via environment variables."
    },
    {
      ruleId: "SEC-APIFY-TOKEN",
      severity: "CRITICAL",
      title: "Hardcoded Apify API token",
      regex: /\bapify_api_[A-Za-z0-9]{24,}\b/,
      remediation: "Use ${APIFY_TOKEN} or ${input:apify-token} placeholder instead of literal token."
    },
    {
      ruleId: "SEC-SLACK-TOKEN",
      severity: "HIGH",
      title: "Hardcoded Slack token",
      regex: /\bxox[baprs]-[0-9A-Za-z-]{20,}\b/,
      remediation: "Revoke Slack token and load from secrets."
    },
    {
      ruleId: "SEC-GENERIC-ASSIGNMENT",
      severity: "HIGH",
      title: "Suspicious hardcoded credential assignment",
      regex: /\b(?:api_key|apikey|secret_key|client_secret|auth_token|access_token|private_key|db_password|password)\b\s*[:=]\s*["']([A-Za-z0-9_/+=-]{14,})["']/i,
      remediation: "Replace literal secret assignment with environment variable lookup."
    }
  ];

  var PLACEHOLDER_HINTS = ["your_", "example", "placeholder", "changeme", "replace_me", "dummy", "sample", "<your", "${", "{{", "xxxx"];

  function isPlaceholderToken(val) {
    var low = String(val || "").toLowerCase();
    for (var i = 0; i < PLACEHOLDER_HINTS.length; i++) {
      if (low.indexOf(PLACEHOLDER_HINTS[i]) !== -1) {
        return true;
      }
    }
    return false;
  }

  function scanSecretsInText(text, filePath) {
    var lines = String(text || "").split(/\r?\n/);
    var findings = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      for (var r = 0; r < SECRET_RULES.length; r++) {
        var rule = SECRET_RULES[r];
        var m = rule.regex.exec(line);
        if (!m) continue;
        var matchedToken = m[1] || m[0];
        if (isPlaceholderToken(matchedToken)) {
          continue;
        }
        var redacted = matchedToken.length > 8 ? (matchedToken.slice(0, 4) + "..." + matchedToken.slice(-4)) : "***";
        findings.push({
          ruleId: rule.ruleId,
          severity: rule.severity,
          file: filePath || "unknown",
          line: i + 1,
          column: m.index + 1,
          title: rule.title,
          redactedMatch: redacted,
          detail: rule.title + " detected (" + redacted + ") at line " + (i + 1) + ".",
          remediation: rule.remediation
        });
      }
    }
    return findings;
  }

  /* --------------------------------------------------------------------------
   * 5b. Offline Dockerfile Supply-Chain Hygiene Scanner (v0.2.0)
   * ------------------------------------------------------------------------ */

  var DOCKER_SENSITIVE_KEY_RE = /(?:PASSWORD|PASSWD|SECRET|API_KEY|APIKEY|ACCESS_TOKEN|AUTH_TOKEN|PRIVATE_KEY|JWT_SECRET|CLIENT_SECRET)/i;
  var DOCKER_PLACEHOLDER_RE = /(?:^\s*$|\$\{|\$[A-Z_]|YOUR_|EXAMPLE|PLACEHOLDER|CHANGEME|DUMMY|TEST_|REPLACE_ME|<[^>]+>)/i;
  var DOCKER_PIPE_SHELL_RE = /\b(?:curl|wget)\b[^\n|]*\|\s*(?:sudo\s+)?(?:sh|bash|zsh|ash|dash)\b/i;
  var DOCKER_CHMOD_777_RE = /\bchmod\s+(?:-R\s+)?(?:0?777|a\+rwx)\b/;

  function isDockerRuleIgnored(line, ruleId) {
    if (!line || line.indexOf("devpulse-ignore") === -1) {
      return false;
    }
    var m = /devpulse-ignore\s*:\s*([A-Za-z0-9_,\-\s]+)/.exec(line);
    if (!m) {
      return true;
    }
    var parts = m[1].split(",");
    var target = String(ruleId || "").toUpperCase();
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].trim().toUpperCase() === target) {
        return true;
      }
    }
    return false;
  }

  function auditDockerfileText(text, filePath) {
    var relFile = filePath || "Dockerfile";
    if (text == null || String(text).trim() === "") {
      return {
        present: false,
        file: relFile,
        score: 100,
        status: "SKIPPED",
        criticalOrHighCount: 0,
        findings: []
      };
    }

    var lines = String(text).split(/\r?\n/);
    var findings = [];
    var hasFrom = false;
    var finalUser = null;
    var lastFromLine = 1;

    for (var i = 0; i < lines.length; i++) {
      var rawLine = lines[i];
      var stripped = rawLine.trim();
      if (!stripped || stripped.charAt(0) === "#") {
        continue;
      }
      var upper = stripped.toUpperCase();
      var lineNo = i + 1;

      if (upper.indexOf("FROM ") === 0) {
        hasFrom = true;
        lastFromLine = lineNo;
        var fromParts = stripped.split(/\s+/);
        var imgToken = "";
        for (var p = 1; p < fromParts.length; p++) {
          if (fromParts[p].indexOf("--") === 0) {
            continue;
          }
          imgToken = fromParts[p];
          break;
        }
        if (imgToken && imgToken.toLowerCase() !== "scratch" && imgToken.charAt(0) !== "$") {
          var hasDigest = imgToken.toLowerCase().indexOf("@sha256:") !== -1;
          var slashIdx = imgToken.lastIndexOf("/");
          var tail = slashIdx === -1 ? imgToken : imgToken.slice(slashIdx + 1);
          var colonIdx = tail.indexOf(":");
          var hasColon = colonIdx !== -1;
          var tag = hasColon ? tail.slice(colonIdx + 1).toLowerCase() : "";
          if (!hasDigest && (!hasColon || tag === "latest")) {
            if (!isDockerRuleIgnored(rawLine, "DOCKER-UNPINNED-IMAGE")) {
              findings.push({
                ruleId: "DOCKER-UNPINNED-IMAGE",
                severity: "HIGH",
                file: relFile,
                line: lineNo,
                title: "Unpinned or mutable :latest container base image",
                detail: "Base image '" + imgToken + "' is unpinned or uses mutable ':latest' tag.",
                remediation: "Pin an immutable version tag and/or '@sha256:<digest>' for reproducible builds."
              });
            }
          }
        }
      } else if (upper.indexOf("USER ") === 0) {
        var userParts = stripped.split(/\s+/);
        if (userParts.length >= 2) {
          finalUser = userParts[1].split(":")[0].trim().toLowerCase();
        }
      } else if (upper.indexOf("ADD ") === 0) {
        var addParts = stripped.split(/\s+/);
        var hasRemoteUrl = false;
        for (var a = 1; a < addParts.length; a++) {
          var lowTok = addParts[a].toLowerCase();
          if (lowTok.indexOf("http://") === 0 || lowTok.indexOf("https://") === 0) {
            hasRemoteUrl = true;
            break;
          }
        }
        if (hasRemoteUrl && !isDockerRuleIgnored(rawLine, "DOCKER-ADD-REMOTE-URL")) {
          findings.push({
            ruleId: "DOCKER-ADD-REMOTE-URL",
            severity: "MEDIUM",
            file: relFile,
            line: lineNo,
            title: "Dockerfile ADD fetches unverified remote URL",
            detail: "Dockerfile uses 'ADD' with a remote HTTP(S) URL without integrity verification.",
            remediation: "Use 'curl -fsSL' with SHA-256 checksum verification in a 'RUN' layer instead of 'ADD <url>'."
          });
        }
      } else if (upper.indexOf("ENV ") === 0 || upper.indexOf("ARG ") === 0) {
        var directive = upper.slice(0, 3);
        var rest = stripped.slice(4).trim();
        var pairRe = /([A-Za-z_][A-Za-z0-9_]*)\s*(?:=|\s+)\s*([^\s]+)/g;
        var pm;
        while ((pm = pairRe.exec(rest)) !== null) {
          var k = pm[1];
          var v = pm[2].replace(/^['"]|['"]$/g, "");
          if (DOCKER_SENSITIVE_KEY_RE.test(k) && !DOCKER_PLACEHOLDER_RE.test(v) && v.length >= 6) {
            if (!isDockerRuleIgnored(rawLine, "DOCKER-HARDCODED-SECRET")) {
              findings.push({
                ruleId: "DOCKER-HARDCODED-SECRET",
                severity: "CRITICAL",
                file: relFile,
                line: lineNo,
                title: "Hardcoded secret embedded in Dockerfile " + directive,
                detail: "Sensitive " + directive + " variable '" + k + "' embeds a hardcoded literal value in image layers.",
                remediation: "Inject secrets at runtime via environment/secret mounts (--mount=type=secret) rather than Dockerfile layers."
              });
            }
          }
        }
      } else if (upper.indexOf("RUN ") === 0) {
        if (DOCKER_PIPE_SHELL_RE.test(stripped) && !isDockerRuleIgnored(rawLine, "DOCKER-PIPE-TO-SHELL")) {
          findings.push({
            ruleId: "DOCKER-PIPE-TO-SHELL",
            severity: "HIGH",
            file: relFile,
            line: lineNo,
            title: "Remote script piped directly to shell",
            detail: "Unverified remote script piped directly into a shell (curl|sh or wget|bash).",
            remediation: "Download the artifact, verify its SHA-256 checksum, and then execute it explicitly."
          });
        }
        if (DOCKER_CHMOD_777_RE.test(stripped) && !isDockerRuleIgnored(rawLine, "DOCKER-CHMOD-777")) {
          findings.push({
            ruleId: "DOCKER-CHMOD-777",
            severity: "MEDIUM",
            file: relFile,
            line: lineNo,
            title: "World-writable chmod 777 permission in container layer",
            detail: "World-writable 'chmod 777' permission inside container layer.",
            remediation: "Grant least-privilege permissions (e.g., chmod 755 or 644) owned by a non-root user."
          });
        }
      }
    }

    if (hasFrom && (finalUser === null || finalUser === "root" || finalUser === "0")) {
      var rootIgnored = false;
      for (var j = 0; j < lines.length; j++) {
        if (isDockerRuleIgnored(lines[j], "DOCKER-ROOT-USER")) {
          rootIgnored = true;
          break;
        }
      }
      if (!rootIgnored) {
        findings.push({
          ruleId: "DOCKER-ROOT-USER",
          severity: "MEDIUM",
          file: relFile,
          line: lastFromLine,
          title: "Container runs as root in final stage",
          detail: "Container runs as 'root' (missing non-root 'USER' instruction in final build stage).",
          remediation: "Add a dedicated unprivileged user (USER appuser or numeric UID >= 1000) before ENTRYPOINT/CMD."
        });
      }
    }

    var critHigh = 0;
    var penalty = 0;
    for (var f = 0; f < findings.length; f++) {
      var sev = findings[f].severity;
      if (sev === "CRITICAL") {
        critHigh++;
        penalty += 35;
      } else if (sev === "HIGH") {
        critHigh++;
        penalty += 25;
      } else {
        penalty += 15;
      }
    }
    var status = critHigh > 0 ? "FAIL" : (findings.length > 0 ? "WARN" : "PASS");
    return {
      present: true,
      file: relFile,
      score: Math.max(0, 100 - penalty),
      status: status,
      criticalOrHighCount: critHigh,
      findings: findings
    };
  }

  /* --------------------------------------------------------------------------
   * 6. Offline Gumroad #17 Pro Licensing & White-Label / SARIF Exports
   * ------------------------------------------------------------------------ */

  function fnv1a32(text) {
    var h = 0x811c9dc5;
    var s = String(text || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  function computeOfflineLicenseChecksum(seg1, seg2) {
    var s1 = String(seg1 || "").toUpperCase();
    var s2 = String(seg2 || "").toUpperCase();
    var h = fnv1a32("DEVP-PRO-V1:" + s1 + "-" + s2);
    var folded = (h ^ (h >>> 16)) & 0xffff;
    var hex = folded.toString(16).toUpperCase();
    while (hex.length < 4) {
      hex = "0" + hex;
    }
    return hex;
  }

  function validateLicenseKey(rawKey) {
    var normalized = String(rawKey || "").trim().toUpperCase();
    var m = /^DEVP-PRO-([A-Z0-9]{4})-([A-Z0-9]{4})-([0-9A-F]{4})$/.exec(normalized);
    if (!m) {
      return { valid: false, tier: "free", edition: "Free Core", key: normalized };
    }
    var expected = computeOfflineLicenseChecksum(m[1], m[2]);
    if (m[3] !== expected) {
      return { valid: false, tier: "free", edition: "Free Core", key: normalized };
    }
    var edition = m[1] === "TEAM" ? "Team Commercial (5 Seats · $59)" : "Solo Dev Lifetime ($29)";
    return {
      valid: true,
      tier: "pro",
      edition: edition,
      prefix: m[1],
      key: normalized
    };
  }

  function exportGuardianMarkdownReport(auditBundle, options) {
    var b = auditBundle || {};
    var opts = options || {};
    var agency = opts.agencyName ? String(opts.agencyName) : "DevPulse Guardian";
    var lines = [
      "# " + agency + " — Workspace Guardian Report",
      "",
      "- **Header Grade**: `" + (b.headers ? b.headers.grade + " (" + b.headers.score + "/100)" : "N/A") + "`",
      "- **llms.txt Score**: `" + (b.llms ? b.llms.score + "/100" : "N/A") + "`",
      "- **robots.txt AI Score**: `" + (b.robots ? b.robots.score + "/100" : "N/A") + "`",
      "- **Secret-Leak Findings**: `" + (Array.isArray(b.secrets) ? b.secrets.length : 0) + "`",
      "- **Dockerfile Findings**: `" + (Array.isArray(b.dockerfiles) ? b.dockerfiles.length : 0) + "`",
      "- **OpenAPI Verdict**: `" + (b.openApiDiff ? b.openApiDiff.verdict : "N/A") + "`",
      ""
    ];
    if (b.headers && Array.isArray(b.headers.findings) && b.headers.findings.length > 0) {
      lines.push("## Security Header Findings");
      b.headers.findings.forEach(function (f) {
        lines.push("- **[" + f.severity + "] " + f.ruleId + "** (`" + f.route + "` L" + f.line + "): " + f.detail);
      });
      lines.push("");
    }
    if (Array.isArray(b.secrets) && b.secrets.length > 0) {
      lines.push("## Secret-Leak Findings");
      b.secrets.forEach(function (s) {
        lines.push("- **[" + s.severity + "] " + s.ruleId + "** (`" + s.file + ":" + s.line + "`): " + s.detail);
      });
      lines.push("");
    }
    if (Array.isArray(b.dockerfiles) && b.dockerfiles.length > 0) {
      lines.push("## Dockerfile Supply-Chain Findings");
      b.dockerfiles.forEach(function (d) {
        lines.push("- **[" + d.severity + "] " + d.ruleId + "** (`" + d.file + ":" + d.line + "`): " + d.detail);
      });
      lines.push("");
    }
    if (b.openApiDiff && b.openApiDiff.ok) {
      lines.push(formatOpenApiDiffMarkdown(b.openApiDiff));
    }
    return lines.join("\n") + "\n";
  }

  function exportWhiteLabelHtmlBriefing(auditBundle, brandOptions, license) {
    var lic = isPlainObject(license) ? license : validateLicenseKey(license);
    if (!lic.valid) {
      return { ok: false, error: "PRO_LICENSE_REQUIRED", purchaseUrl: GUMROAD_PRO_URL };
    }
    var brand = brandOptions || {};
    var agency = escapeHtml(brand.agencyName || "DevPulse Guardian Team");
    var client = escapeHtml(brand.clientName || "Workspace Audit");
    var releaseTag = escapeHtml(brand.releaseTag || "v0.2.0");
    var accent = /^#[0-9a-fA-F]{6}$/.test(String(brand.accentColor || "")) ? brand.accentColor : "#2563EB";
    var b = auditBundle || {};
    var headerGrade = b.headers ? escapeHtml(b.headers.grade + " (" + b.headers.score + "/100)") : "N/A";
    var llmsScore = b.llms ? escapeHtml(String(b.llms.score) + "/100") : "N/A";
    var robotsScore = b.robots ? escapeHtml(String(b.robots.score) + "/100") : "N/A";
    var secretCount = Array.isArray(b.secrets) ? b.secrets.length : 0;
    var dockerCount = Array.isArray(b.dockerfiles) ? b.dockerfiles.length : 0;
    var openApiVerdict = b.openApiDiff ? escapeHtml(b.openApiDiff.verdict) : "N/A";

    var rows = [];
    var pushRow = function (cat, sev, loc, msg) {
      rows.push("<tr><td>" + escapeHtml(cat) + "</td><td><strong>" + escapeHtml(sev) + "</strong></td><td><code>" + escapeHtml(loc) + "</code></td><td>" + escapeHtml(msg) + "</td></tr>");
    };
    if (b.headers && Array.isArray(b.headers.findings)) {
      b.headers.findings.forEach(function (f) { pushRow("CSP/Headers", f.severity, f.route + ":L" + f.line, f.detail); });
    }
    if (b.llms && Array.isArray(b.llms.findings)) {
      b.llms.findings.forEach(function (f) { pushRow("llms.txt", f.severity, "llms.txt:L" + f.line, f.detail); });
    }
    if (b.robots && Array.isArray(b.robots.findings)) {
      b.robots.findings.forEach(function (f) { pushRow("robots.txt", f.severity, "robots.txt:L" + f.line, f.detail); });
    }
    if (Array.isArray(b.secrets)) {
      b.secrets.forEach(function (s) { pushRow("Secrets", s.severity, s.file + ":L" + s.line, s.detail); });
    }
    if (Array.isArray(b.dockerfiles)) {
      b.dockerfiles.forEach(function (d) { pushRow("Dockerfile", d.severity, d.file + ":L" + d.line, d.detail); });
    }
    if (b.openApiDiff && Array.isArray(b.openApiDiff.changes)) {
      b.openApiDiff.changes.forEach(function (c) { pushRow("OpenAPI", c.severity, c.endpoint + ":L" + c.line, c.message); });
    }

    var html = [
      "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">",
      "<title>" + agency + " — Guardian Brief (" + releaseTag + ")</title>",
      "<style>body{font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;max-width:960px;margin:32px auto;padding:0 20px;color:#0f172a;}",
      ".hdr{border-left:6px solid " + accent + ";padding:12px 18px;background:#f8fafc;border-radius:6px;}",
      ".grid{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin:20px 0;}",
      ".card{border:1px solid #cbd5e1;border-radius:8px;padding:12px;background:#fff;}",
      ".k{font-size:12px;color:#475569;text-transform:uppercase;}.v{font-size:20px;font-weight:700;color:" + accent + ";margin-top:4px;}",
      "table{width:100%;border-collapse:collapse;margin-top:16px;}th,td{border:1px solid #e2e8f0;padding:8px 10px;text-align:left;font-size:13px;}th{background:#f1f5f9;}",
      "</style></head><body>",
      "<div class=\"hdr\"><h1>" + agency + " · Workspace Guardian Briefing</h1>",
      "<p>Target: <strong>" + client + "</strong> · Release: <code>" + releaseTag + "</code> · License: " + escapeHtml(lic.edition) + "</p></div>",
      "<div class=\"grid\">",
      "<div class=\"card\"><div class=\"k\">CSP Headers</div><div class=\"v\">" + headerGrade + "</div></div>",
      "<div class=\"card\"><div class=\"k\">llms.txt</div><div class=\"v\">" + llmsScore + "</div></div>",
      "<div class=\"card\"><div class=\"k\">AI robots.txt</div><div class=\"v\">" + robotsScore + "</div></div>",
      "<div class=\"card\"><div class=\"k\">Secret Leaks</div><div class=\"v\">" + secretCount + "</div></div>",
      "<div class=\"card\"><div class=\"k\">Dockerfile</div><div class=\"v\">" + dockerCount + "</div></div>",
      "<div class=\"card\"><div class=\"k\">OpenAPI Diff</div><div class=\"v\">" + openApiVerdict + "</div></div>",
      "</div>",
      "<table><thead><tr><th>Domain</th><th>Severity</th><th>Location</th><th>Detail</th></tr></thead><tbody>",
      rows.length > 0 ? rows.join("\n") : "<tr><td colspan=\"4\">All workspace checks passed with zero findings.</td></tr>",
      "</tbody></table></body></html>"
    ].join("\n");

    return { ok: true, output: html };
  }

  function exportSarifReport(auditBundle, license) {
    var lic = isPlainObject(license) ? license : validateLicenseKey(license);
    if (!lic.valid) {
      return { ok: false, error: "PRO_LICENSE_REQUIRED", purchaseUrl: GUMROAD_PRO_URL };
    }
    var b = auditBundle || {};
    var results = [];
    var toSarifLevel = function (sev) {
      var s = String(sev || "MEDIUM").toUpperCase();
      if (s === "CRITICAL" || s === "HIGH" || s === "ERROR") return "error";
      if (s === "MEDIUM" || s === "WARNING") return "warning";
      return "note";
    };

    if (b.headers && Array.isArray(b.headers.findings)) {
      b.headers.findings.forEach(function (f) {
        results.push({
          ruleId: f.ruleId,
          level: toSarifLevel(f.severity),
          message: { text: f.detail },
          locations: [{ physicalLocation: { artifactLocation: { uri: b.headers.file || "_headers" }, region: { startLine: f.line || 1 } } }]
        });
      });
    }
    if (Array.isArray(b.secrets)) {
      b.secrets.forEach(function (s) {
        results.push({
          ruleId: s.ruleId,
          level: "error",
          message: { text: s.detail },
          locations: [{ physicalLocation: { artifactLocation: { uri: s.file || "unknown" }, region: { startLine: s.line || 1 } } }]
        });
      });
    }
    if (Array.isArray(b.dockerfiles)) {
      b.dockerfiles.forEach(function (d) {
        results.push({
          ruleId: d.ruleId,
          level: toSarifLevel(d.severity),
          message: { text: d.detail },
          locations: [{ physicalLocation: { artifactLocation: { uri: d.file || "Dockerfile" }, region: { startLine: d.line || 1 } } }]
        });
      });
    }
    if (b.openApiDiff && Array.isArray(b.openApiDiff.changes)) {
      b.openApiDiff.changes.forEach(function (c) {
        results.push({
          ruleId: c.code,
          level: toSarifLevel(c.severity),
          message: { text: c.message },
          locations: [{ physicalLocation: { artifactLocation: { uri: "openapi.yaml" }, region: { startLine: c.line || 1 } } }]
        });
      });
    }

    var sarif = {
      $schema: "https://json.schemastore.org/sarif-2.1.0.json",
      version: "2.1.0",
      runs: [
        {
          tool: {
            driver: {
              name: "DevPulse MCP, OpenAPI Diff & AI-Ready Guardian",
              version: "0.2.0",
              informationUri: GUMROAD_PRO_URL
            }
          },
          results: results
        }
      ]
    };
    return { ok: true, sarif: sarif, jsonText: JSON.stringify(sarif, null, 2) + "\n" };
  }

  function renderCustomReleaseTemplate(templateStr, auditBundle, brandOptions, license) {
    var lic = isPlainObject(license) ? license : validateLicenseKey(license);
    if (!lic.valid) {
      return { ok: false, error: "PRO_LICENSE_REQUIRED", purchaseUrl: GUMROAD_PRO_URL };
    }
    var b = auditBundle || {};
    var brand = brandOptions || {};
    var tokens = {
      "{{agency_name}}": String(brand.agencyName || "DevPulse Guardian"),
      "{{client_name}}": String(brand.clientName || "Workspace"),
      "{{release_tag}}": String(brand.releaseTag || "v0.2.0"),
      "{{header_grade}}": b.headers ? String(b.headers.grade) : "N/A",
      "{{header_score}}": b.headers ? String(b.headers.score) : "0",
      "{{llms_score}}": b.llms ? String(b.llms.score) : "0",
      "{{robots_score}}": b.robots ? String(b.robots.score) : "0",
      "{{secret_count}}": String(Array.isArray(b.secrets) ? b.secrets.length : 0),
      "{{dockerfile_count}}": String(Array.isArray(b.dockerfiles) ? b.dockerfiles.length : 0),
      "{{openapi_verdict}}": b.openApiDiff ? String(b.openApiDiff.verdict) : "N/A",
      "{{breaking_count}}": b.openApiDiff ? String(b.openApiDiff.stats.breakingCount) : "0"
    };
    var out = String(templateStr || "");
    var keys = Object.keys(tokens);
    for (var i = 0; i < keys.length; i++) {
      out = out.split(keys[i]).join(tokens[keys[i]]);
    }
    return { ok: true, output: out };
  }

  var api = {
    DEVPULSE_PUBLISHER: DEVPULSE_PUBLISHER,
    GUMROAD_PRO_URL: GUMROAD_PRO_URL,
    MCP_SERVER_CATALOG: MCP_SERVER_CATALOG,
    AI_SEARCH_BOTS: AI_SEARCH_BOTS,
    AI_TRAINING_BOTS: AI_TRAINING_BOTS,
    ALL_AI_BOTS: ALL_AI_BOTS,
    selectMcpServers: selectMcpServers,
    generateMcpConfig: generateMcpConfig,
    parseSpecText: parseSpecText,
    inspectSingleSpec: inspectSingleSpec,
    diffOpenApiSpecs: diffOpenApiSpecs,
    formatOpenApiDiffMarkdown: formatOpenApiDiffMarkdown,
    parseHeadersText: parseHeadersText,
    gradeSecurityHeaders: gradeSecurityHeaders,
    gradeMeetsMinimum: gradeMeetsMinimum,
    generateHardenedHeadersSnippet: generateHardenedHeadersSnippet,
    auditLlmsTxt: auditLlmsTxt,
    auditRobotsTxt: auditRobotsTxt,
    scanSecretsInText: scanSecretsInText,
    auditDockerfileText: auditDockerfileText,
    fnv1a32: fnv1a32,
    computeOfflineLicenseChecksum: computeOfflineLicenseChecksum,
    validateLicenseKey: validateLicenseKey,
    exportGuardianMarkdownReport: exportGuardianMarkdownReport,
    exportWhiteLabelHtmlBriefing: exportWhiteLabelHtmlBriefing,
    exportSarifReport: exportSarifReport,
    renderCustomReleaseTemplate: renderCustomReleaseTemplate
  };

  if (typeof module === "object" && module && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.DevPulseAnalyzer = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
