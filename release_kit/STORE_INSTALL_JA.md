# ストア公開・インストールガイド（日本語）— DevPulse MCP, OpenAPI Diff & AI-Ready Guardian

## 1. VS Code / Cursor / Windsurf へのインストール方法（`.vsix`）

### 方法 A — コマンドラインからインストール（推奨）
```bash
# VS Code
code --install-extension devpulse-mcp-openapi-guardian-0.2.1.vsix

# Cursor
cursor --install-extension devpulse-mcp-openapi-guardian-0.2.1.vsix

# Windsurf
windsurf --install-extension devpulse-mcp-openapi-guardian-0.2.1.vsix
```

### 方法 B — GUI からインストール
1. 拡張機能パネル（macOS: `Cmd+Shift+X` / Windows・Linux: `Ctrl+Shift+X`）を開きます。
2. 右上の **`...`** メニューから **「VSIX からインストール...（Install from VSIX...）」** を選択します。
3. `devpulse-mcp-openapi-guardian-0.2.1.vsix` を指定してインストールし、内蔵の **3ステップ Getting Started ガイド** を進めます。

---

## 2. MCP 設定ファイルの一括生成（`.vscode/mcp.json` / Cursor / Claude / Windsurf）

1. コマンドパレット（`Cmd+Shift+P` / `Ctrl+Shift+P`）で **`DevPulse: Generate MCP Config`** を実行します。
2. 出力先クライアント（VS Code / Cursor / Claude Desktop / Windsurf / 全4種）とプリセット（`All 23 Live Apify`、`Core 22 Apify/uvx`、`All 24`、`Zero-Install uvx 11選` など）を選択します。
3. Apify ホスト型サーバーを利用する場合は環境変数 `APIFY_TOKEN` を設定してください（設定ファイルには安全なプレースホルダのみが書き込まれます）。

---

## 3. OpenAPI 破壊的変更監査・CSP 採点・AI 対応チェック

- **OpenAPI 3.x / Swagger 2.0 差分監査**: `DevPulse: Audit OpenAPI 3.x Breaking Changes & Schema Diff` を実行すると、問題（Problems）パネルに行番号付きで診断結果が表示され、Markdown レポートが生成されます。
- **CSP ヘッダー採点 (`A+`–`F`) & `llms.txt` / `robots.txt` / シークレット検査**: `DevPulse: Run Full Workspace Guardian Audit` でワークスペース全体を一括検査できます。

---

## 4. Gumroad Pro ライセンスの有効化（`$29` 個人 / `$59` チーム5席）

1. コマンドパレットで **`DevPulse: Activate / Verify Gumroad Pro License`** を実行します。
2. 購入したオフラインキー（`DEVP-PRO-XXXX-XXXX-CCCC`）を入力すると、通信ゼロの FNV-1a チェックサム検証で即座に Pro 機能が解放されます。
3. **`DevPulse: Export White-Label Guardian Report & SARIF (Pro)`** でホワイトラベル HTML・Markdown・SARIF 2.1.0 レポートを出力できます。
