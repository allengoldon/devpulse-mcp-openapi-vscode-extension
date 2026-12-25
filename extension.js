"use strict";

var vscode = require("vscode");
var fs = require("fs");
var path = require("path");
var Analyzer = require("./src/analyzer");

var SKIP_DIRS = {
  ".git": true,
  ".venv": true,
  "venv": true,
  "node_modules": true,
  "dist": true,
  "build": true,
  ".next": true,
  "__pycache__": true
};

var SECRET_SCAN_EXTS = {
  ".js": true, ".ts": true, ".tsx": true, ".jsx": true, ".mjs": true, ".cjs": true,
  ".py": true, ".json": true, ".yml": true, ".yaml": true, ".toml": true,
  ".env": true, ".ini": true, ".cfg": true, ".conf": true, ".sh": true,
  ".md": true, ".txt": true, ".html": true, ".xml": true
};

function isDockerfileName(baseName) {
  var low = String(baseName || "").toLowerCase();
  return low === "dockerfile" || low.indexOf("dockerfile.") === 0 || /\.dockerfile$/i.test(low);
}

function getWorkspaceRoot() {
  var folders = vscode.workspace && vscode.workspace.workspaceFolders;
  if (folders && folders.length > 0 && folders[0] && folders[0].uri) {
    return folders[0].uri.fsPath;
  }
  return null;
}

function safeReadText(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch (_err) {
    return null;
  }
}

function collectWorkspaceFiles(rootDir, maxFiles) {
  var results = [];
  var limit = maxFiles || 400;
  function walk(dir, depth) {
    if (results.length >= limit || depth > 5) {
      return;
    }
    var entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (_err) {
      return;
    }
    entries.sort(function (a, b) {
      return a.name.localeCompare(b.name);
    });
    for (var i = 0; i < entries.length; i++) {
      if (results.length >= limit) {
        return;
      }
      var ent = entries[i];
      if (SKIP_DIRS[ent.name]) {
        continue;
      }
      var full = path.join(dir, ent.name);
      var isDir = typeof ent.isDirectory === "function" ? ent.isDirectory() : false;
      var isFile = typeof ent.isFile === "function" ? ent.isFile() : true;
      if (isDir) {
        walk(full, depth + 1);
      } else if (isFile) {
        results.push(full);
      }
    }
  }
  walk(rootDir, 0);
  return results;
}

function findFirstExisting(rootDir, candidates) {
  for (var i = 0; i < candidates.length; i++) {
    var full = path.join(rootDir, candidates[i]);
    if (fs.existsSync(full)) {
      return full;
    }
  }
  return null;
}

function toVscodeSeverity(sev) {
  var s = String(sev || "MEDIUM").toUpperCase();
  var DS = vscode.DiagnosticSeverity || { Error: 0, Warning: 1, Information: 2, Hint: 3 };
  if (s === "CRITICAL" || s === "HIGH" || s === "ERROR") {
    return DS.Error;
  }
  if (s === "MEDIUM" || s === "WARNING") {
    return DS.Warning;
  }
  return DS.Information;
}

function buildDiagnostic(lineOneBased, message, severityStr, codeStr) {
  var lineIdx = Math.max(0, (lineOneBased || 1) - 1);
  var range = new vscode.Range(lineIdx, 0, lineIdx, 120);
  var diag = new vscode.Diagnostic(range, message, toVscodeSeverity(severityStr));
  diag.source = "DevPulse Guardian";
  if (codeStr) {
    diag.code = codeStr;
  }
  return diag;
}

function createTreeItem(label, description, tooltip, commandObj) {
  var collapsible = vscode.TreeItemCollapsibleState ? vscode.TreeItemCollapsibleState.None : 0;
  var item = new vscode.TreeItem(label, collapsible);
  item.description = description || "";
  item.tooltip = tooltip || label;
  if (commandObj) {
    item.command = commandObj;
  }
  return item;
}

function makeSimpleEmitter() {
  var listeners = [];
  if (typeof vscode.EventEmitter === "function") {
    return new vscode.EventEmitter();
  }
  return {
    event: function (fn) {
      listeners.push(fn);
      return { dispose: function () {} };
    },
    fire: function (val) {
      for (var i = 0; i < listeners.length; i++) {
        listeners[i](val);
      }
    },
    dispose: function () {
      listeners = [];
    }
  };
}

function activate(context) {
  var diagnostics = vscode.languages.createDiagnosticCollection("devpulse-guardian");
  var output = vscode.window.createOutputChannel("DevPulse Guardian");
  var statusBar = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment ? vscode.StatusBarAlignment.Left : 1,
    100
  );
  statusBar.command = "devpulse.runFullGuardianScan";
  statusBar.text = "$(shield) DevPulse: Ready";
  statusBar.tooltip = "Click to run DevPulse MCP, OpenAPI Diff & AI-Ready Workspace Guardian";
  statusBar.show();

  var lastAudit = {
    headers: null,
    llms: null,
    robots: null,
    secrets: [],
    dockerfiles: [],
    openApiDiff: null,
    openApiSingle: null
  };

  var summaryEmitter = makeSimpleEmitter();
  var mcpEmitter = makeSimpleEmitter();

  function getStoredLicense() {
    var cfg = vscode.workspace.getConfiguration("devpulse");
    var cfgKey = cfg && typeof cfg.get === "function" ? cfg.get("proLicenseKey", "") : "";
    var stateKey = context && context.globalState && typeof context.globalState.get === "function"
      ? context.globalState.get("devpulse.proLicenseKey", "")
      : "";
    return Analyzer.validateLicenseKey(cfgKey || stateKey);
  }

  var summaryProvider = {
    onDidChangeTreeData: summaryEmitter.event,
    getTreeItem: function (el) { return el; },
    getChildren: function () {
      var lic = getStoredLicense();
      var hdrDesc = lastAudit.headers ? (lastAudit.headers.grade + " (" + lastAudit.headers.score + "/100)") : "Not scanned";
      var llmsDesc = lastAudit.llms ? (lastAudit.llms.score + "/100") : "Not scanned";
      var robotsDesc = lastAudit.robots ? (lastAudit.robots.score + "/100") : "Not scanned";
      var secDesc = String(lastAudit.secrets.length) + " finding(s)";
      var dockerDesc = String(lastAudit.dockerfiles.length) + " finding(s)";
      var apiDesc = lastAudit.openApiDiff
        ? (lastAudit.openApiDiff.verdict + " (" + lastAudit.openApiDiff.stats.breakingCount + " breaking)")
        : (lastAudit.openApiSingle ? (lastAudit.openApiSingle.valid ? "Valid" : "Issues found") : "Not scanned");

      var items = [
        createTreeItem("Getting Started (3-Step Guide)", "Open Walkthrough", "Interactive 3-step guide: Scan repo -> Generate MCP config -> White-Label Pro", {
          command: "devpulse.openWalkthrough",
          title: "Open 3-Step Getting Started Walkthrough"
        }),
        createTreeItem("License Edition", lic.edition, "Click to activate or verify Gumroad Pro license", {
          command: "devpulse.activateProLicense",
          title: "Activate License"
        }),
        createTreeItem("CSP & Security Headers", hdrDesc, "Grade _headers / vercel.json (A+-F)", {
          command: "devpulse.auditWorkspaceSecurity",
          title: "Audit Headers"
        }),
        createTreeItem("AI-Ready llms.txt", llmsDesc, "Audit llms.txt structure & Markdown links", {
          command: "devpulse.auditWorkspaceSecurity",
          title: "Audit llms.txt"
        }),
        createTreeItem("AI Crawler robots.txt", robotsDesc, "Audit 14 AI Search & Training bot policies", {
          command: "devpulse.auditWorkspaceSecurity",
          title: "Audit robots.txt"
        }),
        createTreeItem("Secret-Leak Scanner", secDesc, "Zero-network scan for hardcoded keys/tokens", {
          command: "devpulse.auditWorkspaceSecurity",
          title: "Scan Secrets"
        }),
        createTreeItem("Dockerfile Supply-Chain", dockerDesc, "Offline container audit (:latest, root USER, curl|sh, ENV secrets)", {
          command: "devpulse.auditWorkspaceSecurity",
          title: "Audit Dockerfiles"
        }),
        createTreeItem("OpenAPI 3.x Diff", apiDesc, "Audit OpenAPI 3.x / Swagger 2.0 breaking changes", {
          command: "devpulse.auditOpenApiDiff",
          title: "Audit OpenAPI"
        }),
        createTreeItem("Export White-Label & SARIF", lic.valid ? "Unlocked (Pro)" : "Pro ($29/$59)", "Generate White-Label HTML, MD, SARIF & CI Workflow", {
          command: "devpulse.exportProBriefing",
          title: "Export Briefing"
        })
      ];
      if (!lic.valid) {
        items.push(
          createTreeItem("Upgrade to Pro ($29 / $59)", "Open Gumroad Checkout", Analyzer.GUMROAD_PRO_URL, {
            command: "devpulse.upgradeToPro",
            title: "Upgrade to Pro"
          })
        );
      }
      return items;
    }
  };

  var mcpCatalogProvider = {
    onDidChangeTreeData: mcpEmitter.event,
    getTreeItem: function (el) { return el; },
    getChildren: function () {
      return Analyzer.MCP_SERVER_CATALOG.map(function (srv) {
        var modeTag = srv.uvxPackage ? "Apify + uvx" : "Apify MCP";
        return createTreeItem(
          srv.id,
          modeTag + " · " + srv.category,
          srv.name + "\n" + srv.description,
          {
            command: "devpulse.generateMcpConfig",
            title: "Generate MCP Config"
          }
        );
      });
    }
  };

  function updateStatusBar() {
    var hdr = lastAudit.headers ? lastAudit.headers.grade : "-";
    var sec = lastAudit.secrets.length;
    var dock = lastAudit.dockerfiles.length;
    var brk = lastAudit.openApiDiff ? lastAudit.openApiDiff.stats.breakingCount : 0;
    statusBar.text = "$(shield) DevPulse: CSP " + hdr + " | Secrets " + sec + " | Docker " + dock + " | API Break " + brk;
  }

  async function openMarkdownPreview(title, content) {
    if (vscode.workspace && typeof vscode.workspace.openTextDocument === "function") {
      var doc = await vscode.workspace.openTextDocument({ content: content, language: "markdown" });
      if (vscode.window && typeof vscode.window.showTextDocument === "function") {
        await vscode.window.showTextDocument(doc, { preview: false });
      }
      return doc;
    }
    output.appendLine("=== " + title + " ===");
    output.appendLine(content);
    return null;
  }

  async function cmdGenerateMcpConfig(explicitOptions) {
    var cfg = vscode.workspace.getConfiguration("devpulse");
    var tokenEnv = cfg && typeof cfg.get === "function" ? cfg.get("apifyTokenEnvVar", "APIFY_TOKEN") : "APIFY_TOKEN";
    var mode = cfg && typeof cfg.get === "function" ? cfg.get("mcpTransportMode", "both") : "both";

    var targetChoice = explicitOptions && explicitOptions.target;
    if (!targetChoice) {
      var pickedTarget = await vscode.window.showQuickPick(
        [
          { label: "VS Code (.vscode/mcp.json)", value: "vscode", description: "Native VS Code MCP servers + secure promptString input" },
          { label: "Cursor (.cursor/mcp.json)", value: "cursor", description: "Cursor IDE mcpServers format with ${env:APIFY_TOKEN}" },
          { label: "Claude Desktop (claude_desktop_config.json)", value: "claude", description: "Claude Desktop mcpServers format" },
          { label: "Windsurf (windsurf_mcp_config.json)", value: "windsurf", description: "Windsurf IDE mcpServers format" },
          { label: "All 4 Clients (.vscode, .cursor, Claude, Windsurf)", value: "all_clients", description: "Write all 4 config files into workspace" }
        ],
        { placeHolder: "Select target IDE / AI client for DevPulse MCP config" }
      );
      if (!pickedTarget) {
        return null;
      }
      targetChoice = pickedTarget.value;
    }

    var presetChoice = explicitOptions && explicitOptions.preset;
    if (!presetChoice) {
      var pickedPreset = await vscode.window.showQuickPick(
        [
          { label: "All 23 Live Apify Hosted MCPs", value: "live-23", description: "All 23 public DevPulse Apify Hosted MCPs (incl. Container OSV & RDAP ASN/BGP)" },
          { label: "Core 22 Apify/uvx MCP Servers", value: "core-22", description: "22 pre-wired DevPulse Apify + uvx MCP servers + unified suite" },
          { label: "All 24 Canonical MCP Servers", value: "all-24", description: "Full 24-server catalog including Scholarly & WorldBank radars" },
          { label: "Zero-Install uvx Stdio Pack (11 Servers)", value: "uvx-11", description: "Run locally via uvx without Apify cloud calls" },
          { label: "DevTools & DevSecOps (11 Servers)", value: "devtools-devsecops", description: "OpenAPI diff, Container OSV, RDAP ASN/BGP, CSP headers, llms.txt, LLM FinOps" },
          { label: "Regulatory & KYB Compliance (5 Servers)", value: "regulatory-compliance", description: "Federal Register, SEC EDGAR, OpenFDA, OFAC, ClinicalTrials" },
          { label: "Market & Research Radars (8 Servers)", value: "market-research", description: "Gov tenders, Grants.gov, Form D, HN, Podcast, arXiv, Macro" }
        ],
        { placeHolder: "Select DevPulse MCP server preset" }
      );
      if (!pickedPreset) {
        return null;
      }
      presetChoice = pickedPreset.value;
    }

    var targets = targetChoice === "all_clients" ? ["vscode", "cursor", "claude", "windsurf"] : [targetChoice];
    var fileMap = {
      vscode: path.join(".vscode", "mcp.json"),
      cursor: path.join(".cursor", "mcp.json"),
      claude: "claude_desktop_config.json",
      windsurf: "windsurf_mcp_config.json"
    };

    var rootDir = (explicitOptions && explicitOptions.rootDir) || getWorkspaceRoot();
    var writtenFiles = [];
    var generatedOutputs = [];

    for (var i = 0; i < targets.length; i++) {
      var t = targets[i];
      var res = Analyzer.generateMcpConfig({
        target: t,
        preset: presetChoice,
        mode: (explicitOptions && explicitOptions.mode) || mode,
        tokenEnvVar: tokenEnv
      });
      generatedOutputs.push(res);
      if (rootDir) {
        var relPath = fileMap[t] || (t + "_mcp.json");
        var destPath = path.join(rootDir, relPath);
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.writeFileSync(destPath, res.jsonText, "utf8");
        writtenFiles.push(destPath);
      }
    }

    output.appendLine("[MCP] Generated " + targets.join(", ") + " (" + presetChoice + ") -> " + writtenFiles.join(", "));
    if (writtenFiles.length > 0 && vscode.workspace && typeof vscode.workspace.openTextDocument === "function") {
      var doc = await vscode.workspace.openTextDocument(writtenFiles[0]);
      if (vscode.window && typeof vscode.window.showTextDocument === "function") {
        await vscode.window.showTextDocument(doc, { preview: false });
      }
    } else if (generatedOutputs.length > 0 && vscode.workspace && typeof vscode.workspace.openTextDocument === "function") {
      await vscode.workspace.openTextDocument({ content: generatedOutputs[0].jsonText, language: "json" });
    }

    vscode.window.showInformationMessage(
      "DevPulse generated " + generatedOutputs[0].serverCount + " MCP servers (" + generatedOutputs[0].entryCount + " endpoints) for " + targets.join(", ") + "."
    );
    return { writtenFiles: writtenFiles, generated: generatedOutputs };
  }

  async function cmdAuditOpenApiDiff(explicitArg) {
    var rootDir = (explicitArg && explicitArg.rootDir) || getWorkspaceRoot();
    var baselineText = explicitArg && explicitArg.baselineText;
    var currentText = explicitArg && explicitArg.currentText;
    var currentPath = explicitArg && explicitArg.currentPath;

    if (!currentText) {
      if (explicitArg && explicitArg.fsPath) {
        currentPath = explicitArg.fsPath;
        currentText = safeReadText(currentPath);
      } else if (vscode.window && vscode.window.activeTextEditor && vscode.window.activeTextEditor.document) {
        var activeDoc = vscode.window.activeTextEditor.document;
        var activeName = path.basename(activeDoc.uri.fsPath || "");
        if (/(openapi|swagger).*\.(json|ya?ml)$/i.test(activeName)) {
          currentPath = activeDoc.uri.fsPath;
          currentText = activeDoc.getText();
        }
      }
      if (!currentText && rootDir) {
        currentPath = findFirstExisting(rootDir, [
          "openapi.yaml", "openapi.yml", "openapi.json",
          "openapi_v2.yaml", "openapi_v2.json",
          "examples/openapi_v2.yaml", "docs/openapi.yaml"
        ]);
        if (currentPath) {
          currentText = safeReadText(currentPath);
        }
      }
    }

    if (!currentText) {
      vscode.window.showWarningMessage("No OpenAPI 3.x / Swagger 2.0 specification found in active editor or workspace.");
      return null;
    }

    if (!baselineText && rootDir) {
      var candidateBase = findFirstExisting(rootDir, [
        "openapi_v1.yaml", "openapi_v1.json",
        "openapi.baseline.yaml", "openapi.baseline.json",
        "examples/openapi_v1.yaml"
      ]);
      if (candidateBase && candidateBase !== currentPath) {
        baselineText = safeReadText(candidateBase);
      } else if (vscode.window && typeof vscode.window.showOpenDialog === "function" && !(explicitArg && explicitArg.singleOnly)) {
        var picked = await vscode.window.showOpenDialog({
          canSelectMany: false,
          openLabel: "Select Baseline OpenAPI Spec (Cancel for Single-Spec Validation)",
          filters: { "OpenAPI Spec": ["json", "yaml", "yml"] }
        });
        if (picked && picked.length > 0 && picked[0].fsPath) {
          baselineText = safeReadText(picked[0].fsPath);
        }
      }
    }

    var targetUri = vscode.Uri && vscode.Uri.file
      ? vscode.Uri.file(currentPath || path.join(rootDir || ".", "openapi.yaml"))
      : { fsPath: currentPath || "openapi.yaml" };

    if (baselineText) {
      var diffRes = Analyzer.diffOpenApiSpecs(baselineText, currentText);
      lastAudit.openApiDiff = diffRes;
      if (diffRes.ok) {
        var diags = diffRes.changes.map(function (c) {
          return buildDiagnostic(c.line, "[" + c.code + "] " + c.message, c.severity, c.code);
        });
        diagnostics.set(targetUri, diags);
        var md = Analyzer.formatOpenApiDiffMarkdown(diffRes);
        await openMarkdownPreview("OpenAPI Diff Report", md);
        vscode.window.showInformationMessage(
          "DevPulse OpenAPI Diff: " + diffRes.verdict + " (" + diffRes.stats.breakingCount + " breaking, " + diffRes.stats.nonBreakingCount + " non-breaking)."
        );
      } else {
        vscode.window.showErrorMessage("OpenAPI Diff failed: " + diffRes.error);
      }
      summaryEmitter.fire();
      updateStatusBar();
      return diffRes;
    }

    var singleRes = Analyzer.inspectSingleSpec(currentText);
    lastAudit.openApiSingle = singleRes;
    if (singleRes.ok) {
      var singleDiags = singleRes.issues.map(function (iss) {
        return buildDiagnostic(iss.line, "[" + iss.code + "] " + iss.message, iss.severity, iss.code);
      });
      diagnostics.set(targetUri, singleDiags);
      vscode.window.showInformationMessage(
        "DevPulse OpenAPI Inspection: " + singleRes.title + " (" + singleRes.stats.endpointCount + " endpoints, " + singleRes.stats.issueCount + " issue(s))."
      );
    } else {
      vscode.window.showErrorMessage("OpenAPI Inspection failed: " + singleRes.error);
    }
    summaryEmitter.fire();
    updateStatusBar();
    return singleRes;
  }

  async function cmdAuditWorkspaceSecurity(explicitArg) {
    var rootDir = (explicitArg && explicitArg.rootDir) || getWorkspaceRoot();
    if (!rootDir) {
      vscode.window.showWarningMessage("Open a workspace folder before running DevPulse Security & AI-Readiness audit.");
      return null;
    }

    var cfg = vscode.workspace.getConfiguration("devpulse");
    var minGrade = cfg && typeof cfg.get === "function" ? cfg.get("minHeaderGrade", "B") : "B";
    diagnostics.clear();

    // 1. CSP / Security Headers (_headers or vercel.json)
    var headersPath = findFirstExisting(rootDir, [
      "_headers", "public/_headers", "vercel.json", "headers.txt",
      "examples/_headers", "examples/vercel.json"
    ]);
    var headersRes = null;
    if (headersPath) {
      var hdrText = safeReadText(headersPath);
      headersRes = Analyzer.gradeSecurityHeaders(hdrText, path.basename(headersPath), minGrade);
      var hdrUri = vscode.Uri.file(headersPath);
      diagnostics.set(hdrUri, headersRes.findings.map(function (f) {
        return buildDiagnostic(f.line, "[" + f.ruleId + "] " + f.detail + " Fix: " + f.remediation, f.severity, f.ruleId);
      }));
    } else {
      headersRes = {
        ok: false,
        file: "_headers",
        score: 0,
        grade: "F",
        meetsMinimum: false,
        findings: [{
          ruleId: "HDR-FILE-MISSING",
          severity: "MEDIUM",
          route: "/*",
          line: 1,
          title: "No _headers or vercel.json found",
          detail: "No Cloudflare/Netlify _headers or vercel.json security header config found.",
          remediation: "Generate a hardened _headers or vercel.json template."
        }]
      };
    }

    // 2. AI Readiness (llms.txt & robots.txt)
    var llmsPath = findFirstExisting(rootDir, ["llms.txt", "public/llms.txt", "docs/llms.txt", "examples/llms.txt"]);
    var llmsRes = Analyzer.auditLlmsTxt(llmsPath ? safeReadText(llmsPath) : null, llmsPath ? path.relative(rootDir, llmsPath) : "llms.txt");
    if (llmsPath && llmsRes.findings.length > 0) {
      diagnostics.set(vscode.Uri.file(llmsPath), llmsRes.findings.map(function (f) {
        return buildDiagnostic(f.line, "[" + f.ruleId + "] " + f.detail, f.severity, f.ruleId);
      }));
    }

    var robotsPath = findFirstExisting(rootDir, ["robots.txt", "public/robots.txt", "examples/robots.txt"]);
    var robotsRes = Analyzer.auditRobotsTxt(robotsPath ? safeReadText(robotsPath) : null, robotsPath ? path.relative(rootDir, robotsPath) : "robots.txt");
    if (robotsPath && robotsRes.findings.length > 0) {
      diagnostics.set(vscode.Uri.file(robotsPath), robotsRes.findings.map(function (f) {
        return buildDiagnostic(f.line, "[" + f.ruleId + "] " + f.detail, f.severity, f.ruleId);
      }));
    }

    // 3. Secret-leak & Dockerfile supply-chain scan across workspace files
    var allFiles = collectWorkspaceFiles(rootDir, 350);
    var allSecrets = [];
    var allDockerFindings = [];
    for (var i = 0; i < allFiles.length; i++) {
      var fp = allFiles[i];
      var ext = path.extname(fp).toLowerCase();
      var base = path.basename(fp);
      var isDocker = isDockerfileName(base);
      if (!isDocker && !SECRET_SCAN_EXTS[ext] && base.indexOf(".env") !== 0) {
        continue;
      }
      var content = safeReadText(fp);
      if (!content || content.length > 512 * 1024) {
        continue;
      }
      var rel = path.relative(rootDir, fp);
      if (isDocker) {
        var dockRes = Analyzer.auditDockerfileText(content, rel);
        if (dockRes.findings.length > 0) {
          allDockerFindings = allDockerFindings.concat(dockRes.findings);
          var existingDock = diagnostics.get(vscode.Uri.file(fp)) || [];
          var dockDiags = dockRes.findings.map(function (d) {
            return buildDiagnostic(d.line, "[" + d.ruleId + "] " + d.detail + " Fix: " + d.remediation, d.severity, d.ruleId);
          });
          diagnostics.set(vscode.Uri.file(fp), existingDock.concat(dockDiags));
        }
      }
      var found = Analyzer.scanSecretsInText(content, rel);
      if (found.length > 0) {
        allSecrets = allSecrets.concat(found);
        var existing = diagnostics.get(vscode.Uri.file(fp)) || [];
        var secDiags = found.map(function (s) {
          return buildDiagnostic(s.line, "[" + s.ruleId + "] " + s.detail + " (" + s.remediation + ")", s.severity, s.ruleId);
        });
        diagnostics.set(vscode.Uri.file(fp), existing.concat(secDiags));
      }
    }

    lastAudit.headers = headersRes;
    lastAudit.llms = llmsRes;
    lastAudit.robots = robotsRes;
    lastAudit.secrets = allSecrets;
    lastAudit.dockerfiles = allDockerFindings;

    summaryEmitter.fire();
    updateStatusBar();

    if (!(explicitArg && explicitArg.silentReport)) {
      var reportMd = Analyzer.exportGuardianMarkdownReport(lastAudit, {});
      await openMarkdownPreview("Workspace Security & AI-Readiness Report", reportMd);
    }

    vscode.window.showInformationMessage(
      "DevPulse Guardian: Headers " + headersRes.grade + " (" + headersRes.score + "/100) | llms.txt " + llmsRes.score + "/100 | robots.txt " + robotsRes.score + "/100 | Secrets " + allSecrets.length + " | Dockerfiles " + allDockerFindings.length
    );

    return {
      headers: headersRes,
      llms: llmsRes,
      robots: robotsRes,
      secrets: allSecrets,
      dockerfiles: allDockerFindings
    };
  }

  async function cmdRunFullGuardianScan(explicitArg) {
    var secResult = await cmdAuditWorkspaceSecurity({
      rootDir: explicitArg && explicitArg.rootDir,
      silentReport: true
    });
    var rootDir = (explicitArg && explicitArg.rootDir) || getWorkspaceRoot();
    if (rootDir) {
      var basePath = findFirstExisting(rootDir, ["openapi_v1.yaml", "openapi_v1.json", "examples/openapi_v1.yaml"]);
      var currPath = findFirstExisting(rootDir, ["openapi_v2.yaml", "openapi_v2.json", "openapi.yaml", "openapi.json", "examples/openapi_v2.yaml"]);
      if (currPath) {
        await cmdAuditOpenApiDiff({
          rootDir: rootDir,
          currentPath: currPath,
          currentText: safeReadText(currPath),
          baselineText: basePath && basePath !== currPath ? safeReadText(basePath) : null,
          singleOnly: !basePath || basePath === currPath
        });
      }
    }
    var md = Analyzer.exportGuardianMarkdownReport(lastAudit, {});
    if (!(explicitArg && explicitArg.silentReport)) {
      await openMarkdownPreview("DevPulse Full Workspace Guardian Report", md);
    }
    return { security: secResult, audit: lastAudit, markdown: md };
  }

  async function cmdUpgradeToPro() {
    var url = Analyzer.GUMROAD_PRO_URL;
    var opened = false;
    if (vscode.env && typeof vscode.env.openExternal === "function" && vscode.Uri && typeof vscode.Uri.parse === "function") {
      opened = await vscode.env.openExternal(vscode.Uri.parse(url));
    }
    vscode.window.showInformationMessage("DevPulse Guardian Pro ($29 Solo / $59 Team): " + url);
    return { ok: true, url: url, opened: Boolean(opened) };
  }

  async function cmdOpenWalkthrough() {
    var walkthroughRef = "devpulse-labs.devpulse-mcp-openapi-guardian#devpulse.gettingStarted";
    var executed = false;
    if (vscode.commands && typeof vscode.commands.executeCommand === "function") {
      await vscode.commands.executeCommand("workbench.action.openWalkthrough", walkthroughRef, false);
      executed = true;
    } else {
      vscode.window.showInformationMessage("Open DevPulse Getting Started Walkthrough: " + walkthroughRef);
    }
    return { ok: true, walkthroughId: walkthroughRef, executed: executed };
  }

  function showProWarningWithUpgrade(message) {
    var actionLabel = "Upgrade to Pro ($29/$59)";
    var p = vscode.window.showWarningMessage(message, actionLabel);
    if (p && typeof p.then === "function") {
      return p.then(function (choice) {
        if (choice === actionLabel) {
          return cmdUpgradeToPro();
        }
        return null;
      });
    }
    return p;
  }

  async function cmdActivateProLicense(explicitKey) {
    var rawKey = explicitKey;
    if (!rawKey) {
      rawKey = await vscode.window.showInputBox({
        prompt: "Enter your DevPulse Guardian Pro License Key (DEVP-PRO-XXXX-XXXX-CCCC) — 100% offline verification",
        placeHolder: "DEVP-PRO-XXXX-XXXX-CCCC",
        ignoreFocusOut: true
      });
    }
    if (!rawKey) {
      return null;
    }
    var lic = Analyzer.validateLicenseKey(rawKey);
    if (!lic.valid) {
      showProWarningWithUpgrade(
        "Invalid DevPulse Pro key. Get Solo ($29) or Team 5-Seat ($59) at " + Analyzer.GUMROAD_PRO_URL
      );
      return lic;
    }
    if (context && context.globalState && typeof context.globalState.update === "function") {
      await context.globalState.update("devpulse.proLicenseKey", lic.key);
    }
    summaryEmitter.fire();
    vscode.window.showInformationMessage("DevPulse Pro Activated: " + lic.edition);
    return lic;
  }

  async function cmdExportProBriefing(explicitArg) {
    var rootDir = (explicitArg && explicitArg.rootDir) || getWorkspaceRoot();
    var lic = (explicitArg && explicitArg.licenseKey)
      ? Analyzer.validateLicenseKey(explicitArg.licenseKey)
      : getStoredLicense();

    if (!lic.valid) {
      showProWarningWithUpgrade(
        "Pro License Required for White-Label HTML, SARIF 2.1.0 & CI/CD Export ($29 Solo / $59 Team): " + Analyzer.GUMROAD_PRO_URL
      );
      return { ok: false, error: "PRO_LICENSE_REQUIRED", purchaseUrl: Analyzer.GUMROAD_PRO_URL };
    }

    await cmdRunFullGuardianScan({ rootDir: rootDir, silentReport: true });

    var cfg = vscode.workspace.getConfiguration("devpulse");
    var agencyName = (explicitArg && explicitArg.agencyName) ||
      (cfg && typeof cfg.get === "function" ? cfg.get("agencyName", "") : "") ||
      "DevPulse Security & API Team";

    var brand = {
      agencyName: agencyName,
      clientName: (explicitArg && explicitArg.clientName) || (rootDir ? path.basename(rootDir) : "Workspace"),
      releaseTag: (explicitArg && explicitArg.releaseTag) || "v0.2.1",
      accentColor: (explicitArg && explicitArg.accentColor) || "#2563EB"
    };

    var htmlRes = Analyzer.exportWhiteLabelHtmlBriefing(lastAudit, brand, lic);
    var sarifRes = Analyzer.exportSarifReport(lastAudit, lic);
    var mdText = Analyzer.exportGuardianMarkdownReport(lastAudit, { agencyName: brand.agencyName });

    var written = [];
    if (rootDir && htmlRes.ok && sarifRes.ok) {
      var outDir = path.join(rootDir, "devpulse-reports");
      fs.mkdirSync(outDir, { recursive: true });
      var htmlPath = path.join(outDir, "DEVPULSE_GUARDIAN_BRIEF.html");
      var mdPath = path.join(outDir, "DEVPULSE_GUARDIAN_BRIEF.md");
      var sarifPath = path.join(outDir, "devpulse-guardian.sarif");
      fs.writeFileSync(htmlPath, htmlRes.output, "utf8");
      fs.writeFileSync(mdPath, mdText, "utf8");
      fs.writeFileSync(sarifPath, sarifRes.jsonText, "utf8");
      written.push(htmlPath, mdPath, sarifPath);
    }

    vscode.window.showInformationMessage(
      "DevPulse Pro Briefing exported (" + written.length + " files: White-Label HTML, Markdown & SARIF 2.1.0)."
    );
    return {
      ok: true,
      edition: lic.edition,
      writtenFiles: written,
      html: htmlRes.output,
      sarif: sarifRes.sarif,
      markdown: mdText
    };
  }

  var subs = [
    diagnostics,
    output,
    statusBar,
    vscode.window.registerTreeDataProvider("devpulse.guardianSummary", summaryProvider),
    vscode.window.registerTreeDataProvider("devpulse.mcpCatalog", mcpCatalogProvider),
    vscode.commands.registerCommand("devpulse.generateMcpConfig", cmdGenerateMcpConfig),
    vscode.commands.registerCommand("devpulse.auditOpenApiDiff", cmdAuditOpenApiDiff),
    vscode.commands.registerCommand("devpulse.auditWorkspaceSecurity", cmdAuditWorkspaceSecurity),
    vscode.commands.registerCommand("devpulse.runFullGuardianScan", cmdRunFullGuardianScan),
    vscode.commands.registerCommand("devpulse.activateProLicense", cmdActivateProLicense),
    vscode.commands.registerCommand("devpulse.exportProBriefing", cmdExportProBriefing),
    vscode.commands.registerCommand("devpulse.upgradeToPro", cmdUpgradeToPro),
    vscode.commands.registerCommand("devpulse.openWalkthrough", cmdOpenWalkthrough)
  ];

  if (context && Array.isArray(context.subscriptions)) {
    for (var s = 0; s < subs.length; s++) {
      if (subs[s]) {
        context.subscriptions.push(subs[s]);
      }
    }
  }

  return {
    diagnostics: diagnostics,
    summaryProvider: summaryProvider,
    mcpCatalogProvider: mcpCatalogProvider,
    commands: {
      generateMcpConfig: cmdGenerateMcpConfig,
      auditOpenApiDiff: cmdAuditOpenApiDiff,
      auditWorkspaceSecurity: cmdAuditWorkspaceSecurity,
      runFullGuardianScan: cmdRunFullGuardianScan,
      activateProLicense: cmdActivateProLicense,
      exportProBriefing: cmdExportProBriefing,
      upgradeToPro: cmdUpgradeToPro,
      openWalkthrough: cmdOpenWalkthrough
    }
  };
}

function deactivate() {}

module.exports = {
  activate: activate,
  deactivate: deactivate
};
