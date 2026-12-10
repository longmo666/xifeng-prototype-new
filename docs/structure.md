# 目录与维护约定

依赖和构建由门户统一管理。`vue.config.js` 为首页和四端分别生成入口。各端不导入其他端的组件、数据、路由或样式。

| 目录 | 维护内容 |
| --- | --- |
| `src/views/home/` | 门户首页和一级入口清单，不注册业务栏目 |
| `web/src/views/prototype/` | Web 原型 |
| `web/src/views/figma_history/` | 历史 Figma 文件及链接 |
| `sfa/src/views/` | 访销端的 `prototype/`、`icons/`、`slices/`；`prototype/preview/` 保存移动访销快照 |
| `dealer/src/views/` | 经销商端的 `prototype/`、`icons/`、`slices/`；`prototype/preview/` 保存经销商快照 |
| `terminal/src/views/` | 终端的 `prototype/`、`icons/`、`slices/`；`prototype/preview/` 保存终端快照 |
| `shared/` | 公共页头、导航外观、样式和 Vue 挂载；不存放业务内容或栏目清单 |
| `public/` | HTML 构建模板和公共导航图标 |
| `tests/` | 导航回归 |
| `dist/` | 构建产物，不直接修改 |

每端有自己的 `src/main.js` 和 `src/router/index.js`。已有栏目只改该端 `src/views/<栏目>/index.vue`。栏目专属图片、切图、子组件就近放在 `assets/`、`components/`；同一端多个栏目需要复用时，才放到本端的 `src/assets/` 或 `src/components/`。

历史 Figma 栏目中的 `figma-make-crm/` 保留原型独立的 React/Vite 源码和锁文件，不加入门户依赖。`preview/` 保存对应版本的静态预览，由门户构建复制到 `history/figma-make-crm/`。更新历史快照时同步替换预览资源，并验证直接打开门户首页后的点击、刷新和返回。

三个小程序的原型快照由同一历史 Figma 源码构建，分别复制到 `dealer/src/views/prototype/preview/`、`sfa/src/views/prototype/preview/`和 `terminal/src/views/prototype/preview/`。各端的「原型」页面只引用本端快照，并通过 `miniapp` 参数直达对应小程序页面。

新增栏目时，在目标端创建页面，并在该端路由表登记路径、标题和图标。不修改其他端的路由，不将跨端同名栏目合成公共业务组件。

根 `index.html` 和 `pages/*.html` 仅兼容旧收藏，不承载业务逻辑。旧栏目地址 `pages/<端>.html?section=<栏目>` 对应新的 `<端>.html#/<栏目>`。
