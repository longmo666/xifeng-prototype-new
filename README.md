# 西凤原型门户

四端是 Vue 2 多页工程的独立入口。门户首页只负责选择端。

- 安装依赖：在本目录执行 `npm ci`。
- 本地开发：`npm run serve`。
- 离线预览：`npm run build` 后双击本目录的 `index.html`。发布时上传完整的 `dist/`。
- 导航回归：构建后执行 `npm run test:navigation`，需 Python 3、Playwright 和本机 Chrome。
- 共享批注服务：执行 `npm run serve:shared`，生产环境通过 `/api/annotations` 访问。
- 生产部署：Nginx 与 systemd 模板位于 `deploy/`；批注数据独立保存于 `/var/lib/xifeng-portal/annotations.json`。

页面位置和新增栏目的步骤见 [目录与维护约定](docs/structure.md)。
