# Open VSX & VS Marketplace 3 分钟上架指引（`v0.2.1`）

> **产物已 100% 预检通过**：`dist/devpulse-mcp-openapi-guardian-0.2.1.vsix`（零 `node_modules` · 内置 3 步首次安装 Walkthrough · `galleryBanner` / `icon` / `LICENSE` / `CHANGELOG` / `README` 零死链全通过）。  
> **Publisher ID**：`devpulse-labs` · **Pro 变现直达**：`https://havsoul.gumroad.com/l/devpulse-mcp-openapi-guardian-pro`（`$29` Solo / `$59` Team）

---

## 第一步 · 90 秒上架 Open VSX（直达 Cursor / Windsurf / VSCodium 全局搜索）

1. 用 GitHub 账号（`allengoldon`）登录 [open-vsx.org](https://open-vsx.org)，在 **Settings → Publisher Agreements** 点 1 次签署 Eclipse 发布协议（仅首次需要）。
2. 在 [open-vsx.org/user-settings/tokens](https://open-vsx.org/user-settings/tokens) 生成 1 个 Access Token，在终端粘贴并执行：

```bash
# 在 devpulse-mcp-openapi-vscode-extension/ 仓库根目录执行
export OVSX_PAT="<粘贴 Open VSX Token>"
npx --yes ovsx create-namespace devpulse-labs -p "$OVSX_PAT"   # 仅首次需要
npx --yes ovsx publish dist/devpulse-mcp-openapi-guardian-0.2.1.vsix -p "$OVSX_PAT"
```

- **核验链接**：`https://open-vsx.org/extension/devpulse-labs/devpulse-mcp-openapi-guardian`

---

## 第二步 · 90 秒上架 Visual Studio Marketplace（直达微软官方 VS Code 市场）

1. 登录 [marketplace.visualstudio.com/manage](https://marketplace.visualstudio.com/manage) 创建 Publisher `devpulse-labs`（仅首次需要）。
2. 打开 [dev.azure.com](https://dev.azure.com) → 右上角 **User Settings → Personal Access Tokens → New Token**：
   - **Organization**：选 `All accessible organizations`
   - **Scopes**：选 `Custom defined` → 勾选 **Marketplace → Manage**
3. 复制 PAT 并在终端执行：

```bash
# 在 devpulse-mcp-openapi-vscode-extension/ 仓库根目录执行
export VSCE_PAT="<粘贴 Azure DevOps Marketplace PAT>"
npx --yes @vscode/vsce publish --packagePath dist/devpulse-mcp-openapi-guardian-0.2.1.vsix -p "$VSCE_PAT"
```

- **核验链接**：`https://marketplace.visualstudio.com/items?itemName=devpulse-labs.devpulse-mcp-openapi-guardian`

---

## 30 秒收尾自查

- [ ] 在 Cursor / VS Code 商店搜索 `DevPulse MCP` 确认图标与 3 步 Getting Started Walkthrough 正常展示；
- [ ] 在 Gumroad `#17` 商品页替换最新 `dist/devpulse-mcp-openapi-guardian-pro-kit-v0.2.1.zip`（SHA-256 见本地私有 `dist/SHA256SUMS.txt`）；
- [ ] 核对 GitHub Release 仅挂载免费 `.vsix` 与纯 VSIX 校验 `SHA256SUMS.txt`（由 `dist/SHA256SUMS.public.txt` 生成，严禁上传 `pro-kit` ZIP 或 `GUMROAD_LISTING.md`）；
- [ ] 两个 PAT 仅存终端临时环境变量，**切勿写入仓库文件**。
