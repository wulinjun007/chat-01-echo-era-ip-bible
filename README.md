# 回响纪元 · 原创故事 IP 设定库与矛盾检查台

线上：https://wulinjun007.github.io/chat-01-echo-era-ip-bible/

- 20 名角色 / 30 个场景 / 100 个事件 / 10 条主线 / 12 条关系，全部带编号（data/seed.js）
- 8 类硬设定检查（lib/core.js，浏览器与 Node 共用）
- 新增事件、版本判级、四种改编草稿导出（app.js，含 8 格实时规则状态网格）
- #atlas 世界图谱：100 个事件时间线（按主线筛选、悬停详情）、17 节点人物关系网、20 张角色卡、30 个场景卡（atlas.js 由 seed.js 实时渲染）
- #global 全球坐标：10 部记忆题材作品与 7 个世界观 / 写作工具的对照
- 视觉系统：曜黑 × 琥珀晶光 × 玻璃便当格（Apple Keynote / appleslides 风格，零第三方依赖）
- 完整报告：report.md；八轮修改记录：iterations/ROUND_LOG.md

## 构建

页面与 SVG 都由脚本生成，改完模板 / 数据后运行：

```bash
node _build.mjs
```

- `_template.html`：页面模板（含 `{{...}}` 占位符）
- `_build.mjs`：生成 `index.html`、`media/repos/01–20.svg`、`media/branches.svg`
- `styles.css`：样式与动效（支持 `prefers-reduced-motion`）
- `atlas.js`：世界图谱与页面交互；`app.js`：设定检查台

## 本地测试

```bash
node tests/core.test.js
node tests/ui.mjs http://127.0.0.1:8761/ screenshots
```

UI 测试需要 Playwright（本地或全局安装均可解析）；axe-core 通过 `require.resolve("axe-core/axe.min.js")` 或环境变量 `AXE_PATH` 提供：

```bash
AXE_PATH=/path/to/axe.min.js node tests/ui.mjs http://127.0.0.1:8761/ screenshots
```

## 授权

代码（*.js、*.css、*.html 结构、tests、trials）MIT；故事设定内容（data/seed.js 中的角色、场景、事件、主线文字）© guoc vxd007，保留所有权利，授权方式待定。图片 media/*-ai.jpg 与 assets/img-data.js 为 AI 生成。
