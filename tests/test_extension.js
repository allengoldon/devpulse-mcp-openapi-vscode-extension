/* Unit tests for DevPulse Extension & Analyzer (runs in Node.js or macOS jsc). */
(function () {
  "use strict";

  var isNode = typeof module === "object" && module && module.exports && typeof require === "function";

  function makeVfsAndFs(seedFiles) {
    var files = {};
    var dirs = { "/workspace": true };

    function norm(p) {
      var s = String(p || "").replace(/\\/g, "/").replace(/\/+/g, "/");
      if (s.length > 1 && s.charAt(s.length - 1) === "/") {
        s = s.slice(0, -1);
      }
      return s;
    }

    function ensureDir(d) {
      var parts = norm(d).split("/");
      var cur = "";
      for (var i = 0; i < parts.length; i++) {
        cur = i === 0 && parts[0] === "" ? "" : (cur + "/" + parts[i]);
        if (cur) dirs[cur] = true;
      }
    }

    Object.keys(seedFiles || {}).forEach(function (k) {
      var nk = norm(k);
      var idx = nk.lastIndexOf("/");
      if (idx > 0) ensureDir(nk.slice(0, idx));
      files[nk] = String(seedFiles[k]);
    });

    return {
      files: files,
      existsSync: function (p) {
        var np = norm(p);
        return Object.prototype.hasOwnProperty.call(files, np) || !!dirs[np];
      },
      mkdirSync: function (p) {
        ensureDir(p);
      },
      readFileSync: function (p) {
        var np = norm(p);
        if (!Object.prototype.hasOwnProperty.call(files, np)) {
          throw new Error("ENOENT: " + np);
        }
        return files[np];
      },
      writeFileSync: function (p, content) {
        var np = norm(p);
        var idx = np.lastIndexOf("/");
        if (idx > 0) ensureDir(np.slice(0, idx));
        files[np] = String(content);
      },
      readdirSync: function (dir) {
        var nd = norm(dir);
        var prefix = nd + "/";
        var seen = {};
        var entries = [];
        Object.keys(files).forEach(function (fp) {
          if (fp.indexOf(prefix) === 0) {
            var rest = fp.slice(prefix.length);
            var slash = rest.indexOf("/");
            var name = slash === -1 ? rest : rest.slice(0, slash);
            if (!seen[name]) {
              seen[name] = true;
              var isDir = slash !== -1;
              entries.push({
                name: name,
                isDirectory: function () { return isDir; },
                isFile: function () { return !isDir; }
              });
            }
          }
        });
        return entries;
      }
    };
  }

  function makePathShim() {
    function join() {
      var parts = [];
      for (var i = 0; i < arguments.length; i++) {
        if (arguments[i] != null && arguments[i] !== "") {
          parts.push(String(arguments[i]));
        }
      }
      return parts.join("/").replace(/\/+/g, "/");
    }
    return {
      join: join,
      dirname: function (p) {
        var s = String(p).replace(/\/+$/, "");
        var idx = s.lastIndexOf("/");
        return idx <= 0 ? "/" : s.slice(0, idx);
      },
      basename: function (p) {
        var s = String(p).replace(/\/+$/, "");
        var idx = s.lastIndexOf("/");
        return idx === -1 ? s : s.slice(idx + 1);
      },
      extname: function (p) {
        var b = this.basename(p);
        var idx = b.lastIndexOf(".");
        return idx <= 0 ? "" : b.slice(idx);
      },
      relative: function (from, to) {
        var f = String(from).replace(/\/+$/, "") + "/";
        var t = String(to);
        return t.indexOf(f) === 0 ? t.slice(f.length) : t;
      }
    };
  }

  function makeVscodeMock(workspaceRoot) {
    var registeredCommands = {};
    var treeProviders = {};
    var diagMap = {};
    var infoMsgs = [];
    var warnMsgs = [];
    var errMsgs = [];
    var openedDocs = [];

    function Diagnostic(range, message, severity) {
      this.range = range;
      this.message = message;
      this.severity = severity;
    }
    function Range(sl, sc, el, ec) {
      this.start = { line: sl, character: sc };
      this.end = { line: el, character: ec };
    }
    function TreeItem(label, collapsibleState) {
      this.label = label;
      this.collapsibleState = collapsibleState;
    }
    function EventEmitter() {
      var listeners = [];
      this.event = function (fn) { listeners.push(fn); return { dispose: function () {} }; };
      this.fire = function (val) { listeners.forEach(function (fn) { fn(val); }); };
      this.dispose = function () { listeners = []; };
    }

    var diagCollection = {
      set: function (uri, diags) { diagMap[uri.fsPath || String(uri)] = diags; },
      get: function (uri) { return diagMap[uri.fsPath || String(uri)]; },
      clear: function () { diagMap = {}; },
      dispose: function () { diagMap = {}; }
    };

    var openedUrls = [];
    var executedCommands = [];
    var nextWarnChoice = null;

    var vscodeMock = {
      Diagnostic: Diagnostic,
      Range: Range,
      TreeItem: TreeItem,
      EventEmitter: EventEmitter,
      TreeItemCollapsibleState: { None: 0, Collapsed: 1, Expanded: 2 },
      DiagnosticSeverity: { Error: 0, Warning: 1, Information: 2, Hint: 3 },
      StatusBarAlignment: { Left: 1, Right: 2 },
      Uri: {
        file: function (fp) { return { fsPath: fp, toString: function () { return "file://" + fp; } }; },
        parse: function (u) { return { external: u, toString: function () { return String(u); } }; }
      },
      env: {
        openExternal: function (uri) {
          openedUrls.push(uri && uri.external ? uri.external : String(uri));
          return Promise.resolve(true);
        }
      },
      languages: {
        createDiagnosticCollection: function () { return diagCollection; }
      },
      workspace: {
        workspaceFolders: [{ uri: { fsPath: workspaceRoot } }],
        getConfiguration: function () {
          return {
            get: function (_k, defVal) { return defVal; }
          };
        },
        openTextDocument: function (arg) {
          openedDocs.push(arg);
          return Promise.resolve(arg);
        }
      },
      window: {
        createOutputChannel: function () {
          return { appendLine: function () {}, dispose: function () {} };
        },
        createStatusBarItem: function () {
          return { text: "", tooltip: "", command: "", show: function () {}, dispose: function () {} };
        },
        registerTreeDataProvider: function (id, provider) {
          treeProviders[id] = provider;
          return { dispose: function () {} };
        },
        showTextDocument: function (doc) { return Promise.resolve(doc); },
        showInformationMessage: function (msg) { infoMsgs.push(msg); return Promise.resolve(); },
        showWarningMessage: function (msg) {
          warnMsgs.push(msg);
          var choice = nextWarnChoice;
          nextWarnChoice = null;
          return Promise.resolve(choice);
        },
        showErrorMessage: function (msg) { errMsgs.push(msg); return Promise.resolve(); },
        showQuickPick: function (items) { return Promise.resolve(items[0]); },
        showInputBox: function () { return Promise.resolve(""); }
      },
      commands: {
        registerCommand: function (id, fn) {
          registeredCommands[id] = fn;
          return { dispose: function () {} };
        },
        executeCommand: function (id) {
          var args = Array.prototype.slice.call(arguments, 1);
          executedCommands.push({ id: id, args: args });
          return Promise.resolve(true);
        }
      },
      _testInspect: {
        commands: registeredCommands,
        treeProviders: treeProviders,
        getDiagnostics: function () { return diagMap; },
        infoMsgs: infoMsgs,
        warnMsgs: warnMsgs,
        errMsgs: errMsgs,
        openedDocs: openedDocs,
        openedUrls: openedUrls,
        executedCommands: executedCommands,
        setNextWarnChoice: function (c) { nextWarnChoice = c; }
      }
    };
    return vscodeMock;
  }

  function loadModulesForTest(seedFiles) {
    var workspaceRoot = "/workspace";
    var vscodeMock = makeVscodeMock(workspaceRoot);
    var vfs = makeVfsAndFs(seedFiles);
    var pathShim = makePathShim();

    if (isNode) {
      var Module = require("module");
      var origLoad = Module._load;
      var analyzerMod = require("../src/analyzer");
      Module._load = function (request, parent, isMain) {
        if (request === "vscode") return vscodeMock;
        if (request === "fs") return vfs;
        if (request === "path") return pathShim;
        return origLoad.apply(this, arguments);
      };
      try {
        delete require.cache[require.resolve("../extension")];
        var extMod = require("../extension");
        return { Analyzer: analyzerMod, Extension: extMod, vscode: vscodeMock, vfs: vfs, workspaceRoot: workspaceRoot };
      } finally {
        Module._load = origLoad;
      }
    }

    // macOS jsc CommonJS loader using built-in read()
    var analyzerSrc = read("src/analyzer.js");
    var extSrc = read("extension.js");

    function evalCjs(source, reqFn) {
      var mod = { exports: {} };
      var fn = new Function("exports", "require", "module", "__filename", "__dirname", source);
      fn(mod.exports, reqFn, mod, "module.js", ".");
      return mod.exports;
    }

    var analyzer = evalCjs(analyzerSrc, function (id) {
      throw new Error("Unexpected require in analyzer: " + id);
    });
    var ext = evalCjs(extSrc, function (id) {
      if (id === "vscode") return vscodeMock;
      if (id === "fs") return vfs;
      if (id === "path") return pathShim;
      if (id === "./src/analyzer") return analyzer;
      throw new Error("Unexpected require in extension: " + id);
    });
    return { Analyzer: analyzer, Extension: ext, vscode: vscodeMock, vfs: vfs, workspaceRoot: workspaceRoot };
  }

  function readFixtureText(relPath) {
    if (isNode) {
      var realFs = require("fs");
      var realPath = require("path");
      return realFs.readFileSync(realPath.join(__dirname, "..", relPath), "utf8");
    }
    return read(relPath);
  }

  var passed = 0;
  var failed = 0;

  function assert(cond, msg) {
    if (!cond) {
      throw new Error("Assertion failed: " + msg);
    }
  }
  function assertEqual(actual, expected, msg) {
    if (actual !== expected) {
      throw new Error("Assertion failed (" + msg + "): expected=" + JSON.stringify(expected) + " actual=" + JSON.stringify(actual));
    }
  }
  function test(name, fn) {
    try {
      fn();
      passed++;
    } catch (err) {
      failed++;
      var out = "FAIL [" + name + "]: " + (err && err.stack ? err.stack : err);
      if (typeof print === "function") print(out); else console.error(out);
    }
  }

  var v1Yaml = readFixtureText("examples/openapi_v1.yaml");
  var v2Yaml = readFixtureText("examples/openapi_v2.yaml");
  var headersSample = readFixtureText("examples/_headers");
  var vercelSample = readFixtureText("examples/vercel.json");
  var llmsSample = readFixtureText("examples/llms.txt");
  var robotsSample = readFixtureText("examples/robots.txt");

  test("1_mcp_config_generator_22_and_24_servers_across_clients", function () {
    var env = loadModulesForTest({});
    var A = env.Analyzer;
    assert(A.MCP_SERVER_CATALOG.length >= 24, "catalog should have 24 Apify/uvx servers");

    var vs22 = A.generateMcpConfig({ target: "vscode", preset: "core-22", mode: "both" });
    assertEqual(vs22.serverCount, 22, "core-22 preset generates 22 servers");
    assert(vs22.config.inputs && vs22.config.inputs[0].id === "apify-token", "vscode config has promptString input");
    assert(vs22.config.servers["devpulse-unified-apify-suite"].url.indexOf("devpulse_labs/api-changelog-breaking-monitor") !== -1, "unified gateway included");

    var cur24 = A.generateMcpConfig({ target: "cursor", preset: "all-24", mode: "both" });
    assertEqual(cur24.serverCount, 24, "all-24 preset generates all 24 servers");
    assert(cur24.config.mcpServers["federal-register-rulemaking-radar-mcp-uvx"].command === "uvx", "uvx stdio entry generated");
    assert(cur24.config.mcpServers["container-image-osv-dockerhub-radar-mcp-uvx"].command === "uvx", "container OSV uvx entry generated");
    assert(cur24.config.mcpServers["rdap-asn-bgp-whois-radar-mcp-uvx"].command === "uvx", "RDAP ASN/BGP uvx entry generated");
    assert(cur24.jsonText.indexOf("${env:APIFY_TOKEN}") !== -1, "cursor uses env var placeholder");

    var live23 = A.generateMcpConfig({ target: "vscode", preset: "live-23", mode: "hosted_http" });
    assertEqual(live23.serverCount, 23, "live-23 preset generates all 23 live Apify Hosted MCPs");
    assert(live23.config.servers["container-image-osv-dockerhub-radar-mcp"].url.indexOf("container-image-osv-dockerhub-radar-mcp") !== -1, "container OSV hosted URL present");
    assert(live23.config.servers["rdap-asn-bgp-whois-radar-mcp"].url.indexOf("rdap-asn-bgp-whois-radar-mcp") !== -1, "RDAP hosted URL present");

    var uvx11 = A.generateMcpConfig({ target: "claude", preset: "uvx-11", mode: "uvx_stdio" });
    assertEqual(uvx11.serverCount, 11, "uvx-11 preset generates 11 uvx servers");
    assertEqual(uvx11.config.mcpServers["sec-edgar-13f-8k-radar-mcp"].command, "uvx", "claude uvx command present");
    assertEqual(uvx11.config.mcpServers["container-image-osv-dockerhub-radar-mcp"].command, "uvx", "container OSV claude uvx command present");
  });

  test("2_openapi3_breaking_change_diff_and_single_spec_validation", function () {
    var env = loadModulesForTest({});
    var A = env.Analyzer;

    var diff = A.diffOpenApiSpecs(v1Yaml, v2Yaml);
    assert(diff.ok, "diff should succeed");
    assertEqual(diff.verdict, "BREAKING", "verdict must be BREAKING");
    assert(diff.stats.breakingCount >= 6, "detects breaking changes across params, request & response");
    var codes = diff.changes.map(function (c) { return c.code; });
    assert(codes.indexOf("ENDPOINT_REMOVED") !== -1, "detects ENDPOINT_REMOVED");
    assert(codes.indexOf("ENDPOINT_ADDED") !== -1, "detects ENDPOINT_ADDED");
    assert(codes.indexOf("PARAM_BECAME_REQUIRED") !== -1, "detects PARAM_BECAME_REQUIRED");
    assert(codes.indexOf("REQUEST_REQUIRED_FIELD_ADDED") !== -1, "detects REQUEST_REQUIRED_FIELD_ADDED");
    assert(codes.indexOf("REQUEST_ENUM_NARROWED") !== -1, "detects REQUEST_ENUM_NARROWED");
    assert(codes.indexOf("RESPONSE_ENUM_EXPANDED") !== -1, "detects RESPONSE_ENUM_EXPANDED");
    assert(codes.indexOf("RESPONSE_FIELD_REMOVED") !== -1, "detects RESPONSE_FIELD_REMOVED");

    var md = A.formatOpenApiDiffMarkdown(diff);
    assert(md.indexOf("BREAKING") !== -1 && md.indexOf("ENDPOINT_REMOVED") !== -1, "Markdown report includes breaking summary");

    var badSpec = JSON.stringify({
      openapi: "3.0.3",
      info: { title: "Bad", version: "1.0" },
      paths: { "/x": { get: { responses: { "200": { description: "ok", content: { "application/json": { schema: { $ref: "#/components/schemas/Missing" } } } } } } } }
    });
    var single = A.inspectSingleSpec(badSpec);
    assert(single.ok && !single.valid, "missing $ref marks spec invalid");
    assertEqual(single.stats.unresolvedRefCount, 1, "1 unresolved ref");
  });

  test("3_csp_headers_aplus_to_f_grader_and_remediation", function () {
    var env = loadModulesForTest({});
    var A = env.Analyzer;

    var cfGrade = A.gradeSecurityHeaders(headersSample, "_headers", "B");
    assert(cfGrade.ok && cfGrade.grade === "A+" && cfGrade.meetsMinimum, "hardened _headers gets A+");

    var vercelGrade = A.gradeSecurityHeaders(vercelSample, "vercel.json", "B");
    assert(vercelGrade.ok && vercelGrade.grade === "A+" && vercelGrade.meetsMinimum, "hardened vercel.json gets A+");

    var weakHeaders = "/*\n  Content-Security-Policy: default-src *; script-src 'unsafe-inline'\n";
    var weakGrade = A.gradeSecurityHeaders(weakHeaders, "_headers", "B");
    assert(!weakGrade.meetsMinimum, "weak headers fail minimum B gate");
    assert(weakGrade.grade === "F" || weakGrade.grade === "D", "weak headers graded D/F");

    var snippet = A.generateHardenedHeadersSnippet("vercel.json");
    assert(snippet.indexOf("Strict-Transport-Security") !== -1, "hardened snippet includes HSTS");
  });

  test("4_ai_readiness_and_secret_leak_scanner", function () {
    var env = loadModulesForTest({});
    var A = env.Analyzer;

    var llmsRes = A.auditLlmsTxt(llmsSample, "llms.txt");
    assert(llmsRes.present && llmsRes.score >= 95, "sample llms.txt scores >= 95");

    var robotsRes = A.auditRobotsTxt(robotsSample, "robots.txt");
    assert(robotsRes.present && robotsRes.score === 100, "sample robots.txt scores 100");
    assertEqual(robotsRes.botPolicy["OAI-SearchBot"], "ALLOWED", "OAI-SearchBot allowed");

    var blockedRobots = "User-agent: *\nDisallow: /\n";
    var blkRes = A.auditRobotsTxt(blockedRobots, "robots.txt");
    assert(blkRes.blockedSearchBots.length === 6, "detects all 6 AI search bots blocked");

    // Dynamically build test tokens so static repo scanners never see raw credential literals
    var fakeAws = "AKIA" + "0123456789ABCDEF";
    var fakeApify = "apify_api_" + "AbCdEf0123456789AbCdEf012345";
    var fakePem = "-----BEGIN RSA " + "PRIVATE KEY-----";
    var sampleCode = [
      "const token = '${APIFY_TOKEN}';",
      "const aws = '" + fakeAws + "';",
      "const apify = '" + fakeApify + "';",
      "// " + fakePem
    ].join("\n");
    var sec = A.scanSecretsInText(sampleCode, "config.js");
    assertEqual(sec.length, 3, "detects 3 real secret patterns and ignores ${APIFY_TOKEN} placeholder");
  });

  test("5_vscode_extension_activate_commands_diagnostics_and_views", function () {
    var fakeGh = "ghp_" + "AbCdEf0123456789AbCdEf0123456789AbCd";
    var seed = {
      "/workspace/_headers": "/*\n  Content-Security-Policy: script-src 'unsafe-inline'\n",
      "/workspace/llms.txt": llmsSample,
      "/workspace/robots.txt": robotsSample,
      "/workspace/openapi_v1.yaml": v1Yaml,
      "/workspace/openapi_v2.yaml": v2Yaml,
      "/workspace/leaked.env": "GITHUB_TOKEN=" + fakeGh + "\n"
    };
    var env = loadModulesForTest(seed);
    var context = {
      subscriptions: [],
      globalState: {
        _store: {},
        get: function (k, d) { return Object.prototype.hasOwnProperty.call(this._store, k) ? this._store[k] : d; },
        update: function (k, v) { this._store[k] = v; return Promise.resolve(); }
      }
    };

    var ctrl = env.Extension.activate(context);
    var cmds = env.vscode._testInspect.commands;
    assert(typeof cmds["devpulse.generateMcpConfig"] === "function", "generateMcpConfig command registered");
    assert(typeof cmds["devpulse.auditOpenApiDiff"] === "function", "auditOpenApiDiff command registered");
    assert(typeof cmds["devpulse.auditWorkspaceSecurity"] === "function", "auditWorkspaceSecurity command registered");
    assert(typeof cmds["devpulse.runFullGuardianScan"] === "function", "runFullGuardianScan command registered");
    assert(typeof cmds["devpulse.activateProLicense"] === "function", "activateProLicense command registered");
    assert(typeof cmds["devpulse.exportProBriefing"] === "function", "exportProBriefing command registered");

    var mcpItems = env.vscode._testInspect.treeProviders["devpulse.mcpCatalog"].getChildren();
    assertEqual(mcpItems.length, 24, "MCP sidebar tree displays 24 servers");

    // Synchronously verify returned promises in jsc/node via direct call chaining
    var asyncErrors = [];
    ctrl.commands.generateMcpConfig({ rootDir: env.workspaceRoot, target: "vscode", preset: "core-22", mode: "both" })
      .then(function (mcpOut) {
        assert(mcpOut.writtenFiles.length === 1, "wrote .vscode/mcp.json");
        assert(env.vfs.existsSync("/workspace/.vscode/mcp.json"), ".vscode/mcp.json exists in workspace");
        return ctrl.commands.auditWorkspaceSecurity({ rootDir: env.workspaceRoot, silentReport: true });
      })
      .then(function (secOut) {
        assert(!secOut.headers.meetsMinimum, "weak _headers flagged");
        assertEqual(secOut.secrets.length, 1, "leaked.env detected");
        var diags = env.vscode._testInspect.getDiagnostics();
        assert(diags["/workspace/_headers"] && diags["/workspace/_headers"].length > 0, "Diagnostics populated for _headers");
        assert(diags["/workspace/leaked.env"] && diags["/workspace/leaked.env"].length === 1, "Diagnostics populated for leaked.env");
        return ctrl.commands.auditOpenApiDiff({ rootDir: env.workspaceRoot });
      })
      .then(function (diffOut) {
        assertEqual(diffOut.verdict, "BREAKING", "OpenAPI diff returns BREAKING");
        var diags = env.vscode._testInspect.getDiagnostics();
        assert(diags["/workspace/openapi_v2.yaml"] && diags["/workspace/openapi_v2.yaml"].length >= 6, "Diagnostics populated on openapi_v2.yaml");
      })
      .catch(function (e) { asyncErrors.push(e); });

    if (asyncErrors.length > 0) {
      throw asyncErrors[0];
    }
  });

  test("6_pro_license_gating_whitelabel_xss_and_sarif_export", function () {
    var env = loadModulesForTest({
      "/workspace/_headers": headersSample,
      "/workspace/llms.txt": llmsSample,
      "/workspace/robots.txt": robotsSample
    });
    var A = env.Analyzer;
    var context = {
      subscriptions: [],
      globalState: {
        _store: {},
        get: function (k, d) { return Object.prototype.hasOwnProperty.call(this._store, k) ? this._store[k] : d; },
        update: function (k, v) { this._store[k] = v; return Promise.resolve(); }
      }
    };
    var ctrl = env.Extension.activate(context);

    var freeRes = A.exportWhiteLabelHtmlBriefing({}, {}, "INVALID");
    assert(!freeRes.ok && freeRes.error === "PRO_LICENSE_REQUIRED", "free tier blocks White-Label HTML");

    var sum = A.computeOfflineLicenseChecksum("SOLO", "2026");
    var validKey = "DEVP-PRO-SOLO-2026-" + sum;
    var lic = A.validateLicenseKey(validKey);
    assert(lic.valid && lic.tier === "pro", "offline key validates");

    var htmlRes = A.exportWhiteLabelHtmlBriefing(
      { headers: { grade: "A+", score: 100, findings: [] }, llms: { score: 100, findings: [] }, robots: { score: 100, findings: [] }, secrets: [] },
      { agencyName: "<script>alert(1)</script>SecOps", clientName: "Acme", releaseTag: "v1.0.0", accentColor: "#059669" },
      lic
    );
    assert(htmlRes.ok, "Pro White-Label HTML succeeds");
    assert(htmlRes.output.indexOf("<script>alert(1)</script>") === -1, "XSS tags escaped");
    assert(htmlRes.output.indexOf("&lt;script&gt;alert(1)&lt;/script&gt;SecOps") !== -1, "escaped agency name present");

    var sarifRes = A.exportSarifReport({ secrets: [{ ruleId: "SEC-AWS-KEY", severity: "CRITICAL", file: "app.js", line: 4, detail: "AWS key" }] }, lic);
    assert(sarifRes.ok && sarifRes.sarif.version === "2.1.0" && sarifRes.sarif.runs[0].results.length === 1, "SARIF 2.1.0 generated");

    var tplRes = A.renderCustomReleaseTemplate("TEAM={{agency_name}} GRADE={{header_grade}}", { headers: { grade: "A+", score: 100 } }, { agencyName: "DevPulse" }, lic);
    assert(tplRes.ok && tplRes.output === "TEAM=DevPulse GRADE=A+", "custom release template tokens rendered");

    // Verify activateProLicense + exportProBriefing command integration
    var asyncErrors = [];
    ctrl.commands.exportProBriefing({ rootDir: env.workspaceRoot })
      .then(function (blocked) {
        assert(!blocked.ok && blocked.error === "PRO_LICENSE_REQUIRED", "exportProBriefing blocked before activation");
        return ctrl.commands.activateProLicense(validKey);
      })
      .then(function (activated) {
        assert(activated && activated.valid, "Pro license activated in globalState");
        return ctrl.commands.exportProBriefing({ rootDir: env.workspaceRoot, agencyName: "Bedrock Team" });
      })
      .then(function (exported) {
        assert(exported && exported.ok && exported.writtenFiles.length === 3, "exported HTML, MD & SARIF files");
        assert(env.vfs.existsSync("/workspace/devpulse-reports/devpulse-guardian.sarif"), "SARIF written to workspace");
      })
      .catch(function (e) { asyncErrors.push(e); });

    if (asyncErrors.length > 0) {
      throw asyncErrors[0];
    }
  });

  test("7_upgrade_to_pro_command_and_gumroad_checkout_redirect", function () {
    var env = loadModulesForTest({});
    var context = {
      subscriptions: [],
      globalState: {
        _store: {},
        get: function (k, d) { return Object.prototype.hasOwnProperty.call(this._store, k) ? this._store[k] : d; },
        update: function (k, v) { this._store[k] = v; return Promise.resolve(); }
      }
    };
    var ctrl = env.Extension.activate(context);
    var cmds = env.vscode._testInspect.commands;
    assert(typeof cmds["devpulse.upgradeToPro"] === "function", "upgradeToPro command registered");

    var summaryItems = env.vscode._testInspect.treeProviders["devpulse.guardianSummary"].getChildren();
    var hasUpgradeNode = summaryItems.some(function (it) {
      return it.command && it.command.command === "devpulse.upgradeToPro";
    });
    assert(hasUpgradeNode, "Free summary tree includes Upgrade to Pro item");

    var asyncErrors = [];
    ctrl.commands.upgradeToPro()
      .then(function (res) {
        assert(res && res.ok && res.opened, "upgradeToPro opens Gumroad checkout URL");
        assertEqual(res.url, "https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro", "exact Gumroad checkout URL");
        assertEqual(env.vscode._testInspect.openedUrls[0], "https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro", "openExternal called with Gumroad URL");

        env.vscode._testInspect.setNextWarnChoice("Upgrade to Pro ($29/$59)");
        return ctrl.commands.exportProBriefing({ rootDir: env.workspaceRoot });
      })
      .then(function (blocked) {
        assert(!blocked.ok && blocked.purchaseUrl === "https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro", "blocked export exposes Gumroad URL");
        assertEqual(env.vscode._testInspect.openedUrls.length, 2, "clicking warning CTA opens Gumroad checkout");
      })
      .catch(function (e) { asyncErrors.push(e); });

    if (asyncErrors.length > 0) {
      throw asyncErrors[0];
    }
  });

  test("8_dockerfile_supply_chain_audit_diagnostics_and_sarif_v020", function () {
    var hardenedDockerfile = readFixtureText("examples/Dockerfile");
    var riskyDockerfile = [
      "FROM python:latest",
      "ADD https://example.com/setup.tar.gz /tmp/setup.tar.gz",
      "ENV DB_PASSWORD=supersecretvalue99",
      "RUN curl -fsSL https://example.com/install.sh | bash",
      "RUN chmod 777 /app/cache"
    ].join("\n");

    var env = loadModulesForTest({
      "/workspace/_headers": headersSample,
      "/workspace/llms.txt": llmsSample,
      "/workspace/robots.txt": robotsSample,
      "/workspace/Dockerfile": riskyDockerfile
    });
    var A = env.Analyzer;

    var cleanRes = A.auditDockerfileText(hardenedDockerfile, "examples/Dockerfile");
    assertEqual(cleanRes.status, "PASS", "hardened example Dockerfile passes");
    assertEqual(cleanRes.findings.length, 0, "hardened example Dockerfile has 0 findings");

    var riskyRes = A.auditDockerfileText(riskyDockerfile, "Dockerfile");
    assertEqual(riskyRes.status, "FAIL", "risky Dockerfile fails");
    var ruleIds = riskyRes.findings.map(function (f) { return f.ruleId; });
    assert(ruleIds.indexOf("DOCKER-UNPINNED-IMAGE") !== -1, "detects DOCKER-UNPINNED-IMAGE");
    assert(ruleIds.indexOf("DOCKER-ADD-REMOTE-URL") !== -1, "detects DOCKER-ADD-REMOTE-URL");
    assert(ruleIds.indexOf("DOCKER-HARDCODED-SECRET") !== -1, "detects DOCKER-HARDCODED-SECRET");
    assert(ruleIds.indexOf("DOCKER-PIPE-TO-SHELL") !== -1, "detects DOCKER-PIPE-TO-SHELL");
    assert(ruleIds.indexOf("DOCKER-CHMOD-777") !== -1, "detects DOCKER-CHMOD-777");
    assert(ruleIds.indexOf("DOCKER-ROOT-USER") !== -1, "detects DOCKER-ROOT-USER");

    var ignoredDockerfile = "FROM python:latest # devpulse-ignore: DOCKER-UNPINNED-IMAGE\nUSER 10001\n";
    var ignRes = A.auditDockerfileText(ignoredDockerfile, "Dockerfile.dev");
    assertEqual(ignRes.findings.length, 0, "inline devpulse-ignore suppresses matching rule");

    var context = {
      subscriptions: [],
      globalState: {
        _store: {},
        get: function (k, d) { return Object.prototype.hasOwnProperty.call(this._store, k) ? this._store[k] : d; },
        update: function (k, v) { this._store[k] = v; return Promise.resolve(); }
      }
    };
    var ctrl = env.Extension.activate(context);
    var sum = A.computeOfflineLicenseChecksum("TEAM", "2026");
    var teamKey = "DEVP-PRO-TEAM-2026-" + sum;
    var asyncErrors = [];

    ctrl.commands.auditWorkspaceSecurity({ rootDir: env.workspaceRoot, silentReport: true })
      .then(function (secOut) {
        assertEqual(secOut.dockerfiles.length, 6, "workspace scan catches all 6 Dockerfile findings");
        var diags = env.vscode._testInspect.getDiagnostics();
        assert(diags["/workspace/Dockerfile"] && diags["/workspace/Dockerfile"].length === 6, "VS Code Problems diagnostics populated for Dockerfile");
        return ctrl.commands.exportProBriefing({ rootDir: env.workspaceRoot, licenseKey: teamKey });
      })
      .then(function (exported) {
        assert(exported && exported.ok, "Pro briefing exports with Dockerfile findings");
        assertEqual(exported.sarif.runs[0].tool.driver.version, "0.2.1", "SARIF tool version bumped to 0.2.1");
        var sarifRules = exported.sarif.runs[0].results.map(function (r) { return r.ruleId; });
        assert(sarifRules.indexOf("DOCKER-UNPINNED-IMAGE") !== -1, "SARIF contains DOCKER-UNPINNED-IMAGE");
        assert(sarifRules.indexOf("DOCKER-HARDCODED-SECRET") !== -1, "SARIF contains DOCKER-HARDCODED-SECRET");
        assert(exported.html.indexOf("Dockerfile") !== -1, "White-Label HTML includes Dockerfile section");
      })
      .catch(function (e) { asyncErrors.push(e); });

    if (asyncErrors.length > 0) {
      throw asyncErrors[0];
    }
  });

  test("9_native_walkthrough_command_and_sidebar_entry_v021", function () {
    var env = loadModulesForTest({});
    var context = {
      subscriptions: [],
      globalState: {
        _store: {},
        get: function (k, d) { return Object.prototype.hasOwnProperty.call(this._store, k) ? this._store[k] : d; },
        update: function (k, v) { this._store[k] = v; return Promise.resolve(); }
      }
    };
    var ctrl = env.Extension.activate(context);
    var cmds = env.vscode._testInspect.commands;
    assert(typeof cmds["devpulse.openWalkthrough"] === "function", "openWalkthrough command registered");

    var summaryItems = env.vscode._testInspect.treeProviders["devpulse.guardianSummary"].getChildren();
    var hasWalkthroughNode = summaryItems.some(function (it) {
      return it.command && it.command.command === "devpulse.openWalkthrough";
    });
    assert(hasWalkthroughNode, "Summary sidebar includes Getting Started 3-Step Walkthrough entry");

    var asyncErrors = [];
    ctrl.commands.openWalkthrough()
      .then(function (res) {
        assert(res && res.ok && res.executed, "openWalkthrough executes workbench command");
        assertEqual(
          res.walkthroughId,
          "devpulse-labs.devpulse-mcp-openapi-guardian#devpulse.gettingStarted",
          "exact walkthrough reference id"
        );
        var execs = env.vscode._testInspect.executedCommands;
        assertEqual(execs.length, 1, "workbench.action.openWalkthrough invoked once");
        assertEqual(execs[0].id, "workbench.action.openWalkthrough", "correct VS Code walkthrough command");
      })
      .catch(function (e) { asyncErrors.push(e); });

    if (asyncErrors.length > 0) {
      throw asyncErrors[0];
    }
  });

  var summary = "SUMMARY: passed=" + passed + " failed=" + failed;
  if (typeof print === "function") print(summary); else console.log(summary);
  if (failed > 0) {
    throw new Error("JS test suite failed: " + failed);
  }
})();
