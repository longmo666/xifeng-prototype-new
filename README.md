# 西凤原型门户

四端是 Vue 2 多页工程的独立入口。门户首页只负责选择端。

- 安装依赖：在本目录执行 `npm ci`。
- 本地开发：`npm run serve`。
- 离线预览：`npm run build` 后双击本目录的 `index.html`。发布时上传完整的 `dist/`。
- 导航回归：构建后执行 `npm run test:navigation`，需 Python 3、Playwright 和本机 Chrome。
- 共享批注服务：执行 `npm run serve:shared`，生产环境通过 `/api/annotations` 访问。
- 生产部署：Nginx 与 systemd 模板位于 `deploy/`；批注数据独立保存于 `/var/lib/xifeng-portal/annotations.json`。
- Web 原型共享配置与业务记录：共享服务需要 Node 24，使用同源 `/api/crm-workspace` 和批注文件同目录的 `crm.sqlite`。生产数据不随代码发布替换。分享普通页面链接即可查看；编辑者首次保存时输入 `CRM_EDITOR_KEY`，生产从 `/etc/xifeng-portal/crm-editor.env` 加载，密钥不要放入链接或仓库。并发编辑冲突时会拒绝旧版本，请刷新后重试。
- 老版浏览器第一次打开共享版可选择“迁移”，在原电脑输入编辑密钥即可导入配置及记录。本机副本保留；共享库已有不同的同名配置时不会静默覆盖。直接打开文件或 `npm run serve` 仍是独立离线预览，不共享修改。要在本地测试跨浏览器共享，先构建，再设置 `CRM_EDITOR_KEY` 并运行 `npm run serve:shared`。

页面位置和新增栏目的步骤见 [目录与维护约定](docs/structure.md)。
