# 回响纪元 · 原创故事 IP 设定库与矛盾检查台

线上：https://wulinjun007.github.io/chat-01-echo-era-ip-bible/

- 20 名角色 / 30 个场景 / 100 个事件 / 10 条主线 / 12 条关系，全部带编号（data/seed.js）
- 8 类硬设定检查（lib/core.js，浏览器与 Node 共用）
- 新增事件、版本判级、四种改编草稿导出（app.js）
- 完整报告：report.md；五轮修改记录：iterations/ROUND_LOG.md

本地测试：`node tests/core.test.js`；UI 测试需要 playwright-core：`node tests/ui.mjs http://127.0.0.1:8761/ screenshots`

授权：代码（*.js、*.css、*.html 结构、tests、trials）MIT；故事设定内容（data/seed.js 中的角色、场景、事件、主线文字）© guoc vxd007，保留所有权利，授权方式待定。图片 media/*-ai.jpg 与 assets/img-data.js 为 AI 生成。
