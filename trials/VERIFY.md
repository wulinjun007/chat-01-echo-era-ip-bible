# 验证

时间均为上海时间（2026-12-17）。

## 自动测试
- 核心单测 `node tests/core.test.js`：15/15 通过（种子 0 矛盾、规模 20/30/100/10、含错示例逐条命中 6 类规则、版本判级三种情况、四种改编导出、导出按时间排序、无个人信息）
- 本地 UI 测试 `tests/ui.mjs`（Playwright + axe）：15/15 通过
- 线上 UI 测试（同一脚本跑 https://wulinjun007.github.io/chat-01-echo-era-ip-bible/ ，15:20）：15/15 通过
- 含 axe WCAG A/AA 0 违规、390px 宽无横向溢出、无脚本报错

## Top 3 试跑
- t1 TiddlyWiki：ok=true（20 个 tiddler，单文件 2,669 KB，派系过滤返回 5 人）
- t2 ajv：ok=true（20/20 通过，错误样例 4 处字段错误）
- t3 clingo 5.8.3：ok=true（337 条事实，冲突 r1/e901/c09 与 r2/e902/s08）

## 线上 curl HEAD（15:19）
| 路径 | 状态 |
|---|---|
| / | 200 |
| report.md | 200 |
| app.js | 200 |
| lib/core.js | 200 |
| data/seed.js | 200 |
| assets/img-data.js | 200 |
| media/branches.svg | 200 |
| media/repos/01.svg | 200 |
| .nojekyll | 200 |

## 其它
- Pages 只从 gh-pages 分支提供，未使用 Actions；gh-pages 根目录有 .nojekyll
- assets/img-data.js 从 386 KB 降到 289 KB（第 5 轮）
- 首次提交 d0a2173（main 与 gh-pages 相同）；本次提交补充本节
