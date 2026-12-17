// 回响纪元 · 站点构建脚本（零依赖）：node _build.mjs
// 生成 index.html、media/repos/*.svg、media/branches.svg
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const wr = (p, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), s); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const D = require("./data/seed.js");
const C = require("./lib/core.js");
const W = C.parse(D);
const repos = JSON.parse(rd("data/repos-ranked.json"));

const FONT = `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei', sans-serif`;
const MONO = `'SF Mono', ui-monospace, Menlo, Consolas, monospace`;

const STATUS_CLASS = (s) => s === "实测通过" ? "ok" : s === "官方演示可见" ? "info" : "neutral";

function fmtStars(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}

/* ---------------- repo SVG scorecards ---------------- */
function wrapChars(s, maxW, fs) {
  const lines = []; let cur = "", curW = 0;
  for (const ch of String(s)) {
    const w = /[\u2E80-\u9FFF\uFF00-\uFFEF\u3000-\u303F]/.test(ch) ? fs : fs * 0.56;
    if (curW + w > maxW && cur) { lines.push(cur); cur = ch; curW = w; }
    else { cur += ch; curW += w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

function scorecardSvg(r) {
  const rows = [["业务适配", r.fit, 40], ["协同", r.col, 30], ["追踪恢复", r.run, 20], ["维护许可", r.mt, 10]];
  const statusColor = r.status === "实测通过" ? "#30d158" : r.status === "官方演示可见" ? "#64d2ff" : "#a0a0ae";
  const mechLines = wrapChars(r.mech, 296, 13).slice(0, 4);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 360" width="760" height="360" font-family="${FONT}" role="img" aria-label="${esc("#" + r.rank + " " + r.name + " 评分卡，总分 " + r.total + "，状态 " + r.status)}">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17171f"/><stop offset="1" stop-color="#0b0b10"/></linearGradient>
  <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffcf7a"/><stop offset="1" stop-color="#f59a2e"/></linearGradient>
</defs>
<rect width="760" height="360" rx="26" fill="url(#bg)"/>
<rect x="0.5" y="0.5" width="759" height="359" rx="25.5" fill="none" stroke="#ffffff" stroke-opacity=".1"/>
<text x="32" y="42" font-family="${MONO}" font-size="12" fill="#8e8e9a" letter-spacing="1.5">#${String(r.rank).padStart(2, "0")} · 仓库评分卡</text>
<circle cx="640" cy="37" r="4" fill="${statusColor}"/>
<text x="652" y="42" font-size="13" font-weight="600" fill="${statusColor}">${esc(r.status)}</text>
<text x="32" y="86" font-size="29" font-weight="700" fill="#f5f5f7" letter-spacing="-.3">${esc(r.name)}</text>
<text x="32" y="113" font-size="12.5" fill="#8e8e9a">★ ${esc(fmtStars(r.stars))}　·　${esc(r.lic)}　·　最新提交 ${esc(r.sha)}　${esc(r.date)}（上海）</text>
<text x="690" y="100" text-anchor="end" font-size="58" font-weight="700" fill="#ffb84d" font-variant-numeric="tabular-nums" letter-spacing="-2.5">${r.total}</text>
<text x="698" y="100" font-size="12" fill="#8e8e9a">/100</text>
<text x="728" y="118" text-anchor="end" font-size="10.5" fill="#8e8e9a">总分</text>
<line x1="32" y1="132" x2="728" y2="132" stroke="#ffffff" stroke-opacity=".08"/>
${rows.map((row, i) => {
  const y = 178 + i * 36;
  const pct = row[1] / row[2];
  return `<text x="32" y="${y + 4}" font-size="13" fill="#c7c7d1">${row[0]}</text>
<rect x="112" y="${y - 6}" width="212" height="8" rx="4" fill="#ffffff" fill-opacity=".09"/>
<rect x="112" y="${y - 6}" width="${(212 * pct).toFixed(1)}" height="8" rx="4" fill="url(#bar)"/>
<text x="372" y="${y + 4}" text-anchor="end" font-size="12.5" fill="#8e8e9a" font-family="${MONO}">${row[1]}/${row[2]}</text>`;
}).join("\n")}
<line x1="400" y1="152" x2="400" y2="316" stroke="#ffffff" stroke-opacity=".08"/>
<text x="428" y="172" font-size="11.5" font-weight="600" fill="#ffcf7a" letter-spacing="1">可移植机制</text>
${mechLines.map((l, i) => `<text x="428" y="${198 + i * 22}" font-size="13" fill="#d6d6de">${esc(l)}</text>`).join("\n")}
<text x="32" y="330" font-size="11" fill="#8e8e9a">回响纪元 · GitHub 仓库调研 · 核验 2026-12-17 · 评分含主观判断</text>
</svg>`;
}

for (const r of repos) {
  wr(`media/repos/${String(r.rank).padStart(2, "0")}.svg`, scorecardSvg(r));
}

/* ---------------- branches.svg ---------------- */
const BRANCH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 430" width="1000" height="430" font-family="${FONT}" role="img" aria-label="三分支流程：写入设定后进入规则检查，分为正常、超时、人工退回三条去向">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14141c"/><stop offset="1" stop-color="#0a0a0f"/></linearGradient>
  <marker id="ar" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8e8e9a"/></marker>
</defs>
<rect width="1000" height="430" rx="26" fill="url(#bg)"/>
<rect x="0.5" y="0.5" width="999" height="429" rx="25.5" fill="none" stroke="#ffffff" stroke-opacity=".1"/>
<text x="36" y="42" font-family="${MONO}" font-size="11.5" fill="#8e8e9a" letter-spacing="1.5">BRANCH FLOW · 写入后的三条去向</text>
<text x="36" y="416" font-size="11.5" fill="#8e8e9a">超时阈值 2 秒为建议值 · 三条去向都会写入版本记录</text>
<rect x="36" y="176" width="186" height="80" rx="18" fill="#ffffff" fill-opacity=".045" stroke="#ffffff" stroke-opacity=".14"/>
<text x="129" y="208" text-anchor="middle" font-size="16.5" font-weight="700" fill="#f5f5f7">写入 / 修改设定</text>
<text x="129" y="232" text-anchor="middle" font-size="11.5" fill="#8e8e9a">新增事件、改角色、导入 JSON</text>
<rect x="286" y="176" width="176" height="80" rx="18" fill="#ffffff" fill-opacity=".045" stroke="#ffb84d" stroke-opacity=".45"/>
<text x="374" y="208" text-anchor="middle" font-size="16.5" font-weight="700" fill="#ffd88a">跑 8 类规则</text>
<text x="374" y="232" text-anchor="middle" font-size="11.5" fill="#8e8e9a">R1–R9 全量检查</text>
<path d="M222 216H280" stroke="#8e8e9a" stroke-width="1.6" fill="none" marker-end="url(#ar)"/>
<path d="M462 216C500 216 500 74 530 74" stroke="#30d158" stroke-opacity=".6" stroke-width="1.6" fill="none"/>
<path d="M462 216H524" stroke="#ff9f0a" stroke-opacity=".6" stroke-width="1.6" fill="none"/>
<path d="M462 216C500 216 500 358 530 358" stroke="#ff5d55" stroke-opacity=".6" stroke-width="1.6" fill="none"/>
<circle cx="530" cy="74" r="3.5" fill="#30d158"/><circle cx="526" cy="216" r="3.5" fill="#ff9f0a"/><circle cx="530" cy="358" r="3.5" fill="#ff5d55"/>
<g>
  <rect x="548" y="30" width="416" height="88" rx="18" fill="#30d158" fill-opacity=".07" stroke="#30d158" stroke-opacity=".3"/>
  <text x="572" y="62" font-size="16" font-weight="700" fill="#7ee787">正常</text>
  <text x="572" y="85" font-size="12.5" fill="#d6d6de">0 处矛盾 → 存为基线</text>
  <text x="572" y="103" font-size="11.5" fill="#8e8e9a">按改动类型自动升版本号，生成版本记录</text>
</g>
<g>
  <rect x="548" y="172" width="416" height="88" rx="18" fill="#ff9f0a" fill-opacity=".07" stroke="#ff9f0a" stroke-opacity=".3"/>
  <text x="572" y="204" font-size="16" font-weight="700" fill="#ffb84d">超时</text>
  <text x="572" y="227" font-size="12.5" fill="#d6d6de">检查超过 2 秒（建议值）</text>
  <text x="572" y="245" font-size="11.5" fill="#8e8e9a">只跑本次改动涉及的事件，标「部分检查」，下次全量补跑</text>
</g>
<g>
  <rect x="548" y="314" width="416" height="88" rx="18" fill="#ff5d55" fill-opacity=".07" stroke="#ff5d55" stroke-opacity=".3"/>
  <text x="572" y="346" font-size="16" font-weight="700" fill="#ff8a80">人工退回</text>
  <text x="572" y="369" font-size="12.5" fill="#d6d6de">改了既定设定 / 软设定冲突</text>
  <text x="572" y="387" font-size="11.5" fill="#8e8e9a">升主版本，退回作者确认；下游改编稿列入复核清单</text>
</g>
</svg>`;
wr("media/branches.svg", BRANCH_SVG);

/* ---------------- repo blocks ---------------- */
const top3 = [...repos].sort((a, b) => a.rank - b.rank).slice(0, 3);

const podium = `<div class="podium">${top3.map((r) => {
  const c = Math.round(r.total);
  return `<article class="podium-card card reveal" style="--d:${(r.rank - 1) * 70}ms">
  <div class="pod-rank"><span>NO.${String(r.rank).padStart(2, "0")}</span><span class="chip ${STATUS_CLASS(r.status)}">${esc(r.status)}</span></div>
  <div class="pod-main">
    <div class="pod-info">
      <h3><a href="https://github.com/${esc(r.name)}" target="_blank" rel="noopener">${esc(r.name)}</a></h3>
      <p>${esc(r.mech)}</p>
      <div class="pod-scores">
        ${[["适配", r.fit, 40], ["协同", r.col, 30], ["追踪", r.run, 20], ["维护", r.mt, 10]].map(([k, v, m]) => `<span title="${k} ${v}/${m}"><i>${k}</i><b>${v}</b><em>/${m}</em></span>`).join("")}
      </div>
    </div>
    <div class="ring" style="--p:${c}"><span><b>${c}</b><i>总分</i></span></div>
  </div>
</article>`;
}).join("\n")}</div>`;

const repoRows = repos.map((r) => {
  const licShort = esc(r.lic).replace(/（.*?）/g, "");
  const licNote = esc(r.lic).match(/（(.*?)）/);
  return `<tr>
  <td class="c-rank">${String(r.rank).padStart(2, "0")}</td>
  <td class="c-name"><a href="https://github.com/${esc(r.name)}" target="_blank" rel="noopener">${esc(r.name)}</a></td>
  <td class="c-commit"><code>${esc(r.sha)}</code><small>${esc(r.date)}</small></td>
  <td class="c-num" title="${r.stars} stars">${fmtStars(r.stars)}</td>
  <td class="c-lic"><span title="${esc(r.lic)}">${licShort}${licNote ? `<small>${licNote[1]}</small>` : ""}</span></td>
  <td class="c-sub">${r.fit}</td><td class="c-sub">${r.col}</td><td class="c-sub">${r.run}</td><td class="c-sub">${r.mt}</td>
  <td class="c-total"><b>${r.total}</b><span class="mini-bar" aria-hidden="true"><i style="width:${r.total}%"></i></span></td>
  <td><span class="chip ${STATUS_CLASS(r.status)}">${esc(r.status)}</span></td>
  <td class="c-mech">${esc(r.mech)}</td>
</tr>`;
}).join("\n");

const repoCards = `<div class="rcg">${repos.map((r) => `<figure class="rc card">
  <img loading="lazy" src="media/repos/${String(r.rank).padStart(2, "0")}.svg" alt="${esc(r.name)} 评分卡">
  <figcaption><b>${esc(r.name)}</b> · ${esc(r.note)}</figcaption>
</figure>`).join("\n")}</div>`;

/* ---------------- rules ---------------- */
const RULES = [
  ["R1", "生卒", "角色在事件发生时已出生、未死亡", "卡缪 404.10 坠亡，405 年就不能再出场"],
  ["R2", "场景存续", "事件发生时场景已建成、未毁灭", "沉钟港 357.12 毁灭，之后的事件要用「沉钟港废墟」"],
  ["R3", "分身", "同一角色同一个月不能出现在两个区域", "艾萝 403.08 在镜湖被院长召见，同月不能在荒原"],
  ["R4", "能力", "织忆事件的第一位参与者必须有织忆能力", "空白者赛恩不能主持织忆"],
  ["R5", "主线时序", "主线事件在表里乱序、或少于 3 个事件时提醒（导出会自动按时间排）", "只提醒，不算矛盾"],
  ["R6", "编号引用", "编号不重复，引用的角色、场景、主线、事件都存在", "引用了不存在的 C21"],
  ["R8", "初遇", "两人登记了初遇事件，之前就不能同场", "赛恩与伊莎 402.08 才初遇"],
  ["R9", "闲置", "场景没用到、角色出场少于 3 次（只提醒）", "S19、S20、S26 暂无事件"]
];
const rulesHtml = `<div class="rule-cards">${RULES.map((r, i) => `<article class="rule-card card reveal" style="--d:${(i % 4) * 50}ms">
  <div class="rule-code">${r[0]}</div>
  <h4>${r[1]}</h4>
  <p>${r[2]}</p>
  <p class="rule-eg"><span>例</span>${r[3]}</p>
</article>`).join("\n")}</div>`;

/* ---------------- risks ---------------- */
const RISKS = [
  [1, "写故事占用求职准备时间", "高", "每周给 IP 设上限（建议值 3 小时），主线任务优先"],
  [2, "作品集里放 IP 内容，面试官看不出与座舱的关系", "高", "只展示「设定检查台」这个工具，讲数据建模和规则设计"],
  [3, "世界观太宏大，永远写不完", "中", "以 10 条主线为边界，先把 M01 写成可读样章"],
  [4, "原创性被质疑（记忆交易题材常见）", "中", "保留起草记录和版本记录，作为原创时间证据"],
  [5, "与对话 02「雾山书港」同为记忆题材，两个 IP 撞设定", "中", "明确分工：01 是史诗奇幻，02 是现实向日常；不共用角色和规则"],
  [6, "AI 生成插图被当成正式美术", "中", "所有 AI 图都标「AI 生成」，正式美术另行委托"],
  [7, "授权方式没定就公开", "中", "仓库是公开的，故事设定暂按保留所有权利处理，等你确认"],
  [8, "检查台只查硬设定，被误以为「没矛盾 = 写得好」", "中", "页面写明软设定要人看"],
  [9, "数据只存本地浏览器，换电脑就丢", "中", "定期用「下载 JSON」备份，或放进私有仓库"],
  [10, "版本号规则过严，小改也升主版本", "低", "规则可调；先用一段时间再改"],
  [11, "改编导出被当成成稿", "低", "导出文件开头写明是草稿"],
  [12, "把时间花在工具上而不是故事上", "中", "工具已够用，下一步只写内容"],
  [13, "座舱面试问「最近做了什么」时讲故事 IP，显得不聚焦", "高", "统一口径：做了一个规则检查工具，方法可迁移到座舱状态冲突检查"],
  [14, "可反哺：规则检查 ≈ HMI 状态冲突检查", "机会", "把 R1–R8 的思路用到座舱场景（如「倒车时不能弹出视频」）做一个小样例"],
  [15, "可反哺：编号体系 ≈ HMI 需求追踪编号", "机会", "面试时用同一套编号 + 版本判级讲需求变更管理"],
  [16, "公开仓库里的个人信息", "低", "已检查：仓库内无手机号、微信、地址"],
  [17, "长期不更新，站点变成死页", "低", "版本记录里写清最后更新日期"],
  [18, "第三方依赖失效", "低", "页面零依赖，纯静态"],
  [19, "售卖设定库的需求未验证", "中", "不定价；如要试，先找 3 位写作者试用（建议值）"],
  [20, "与游戏交互设计旧身份绑定过深", "低", "副线定位为写作爱好 + 工具能力展示"]
];
const LV = { "高": ["high", "先处理 · 会拖累主线"], "中": ["mid", "排期处理 · 设边界"], "低": ["low", "记录在案 · 低成本维护"], "机会": ["opp", "可反哺 HMI 主线"] };
const riskSummary = Object.keys(LV).map((k) => {
  const n = RISKS.filter((r) => r[2] === k).length;
  return `<div class="risk-stat risk-${LV[k][0]}"><span>${k}</span><b data-count="${n}">${n}</b><i>${k === "机会" ? "项机会" : "项风险"}</i></div>`;
}).join("");
const riskGroups = Object.keys(LV).map((k) => {
  const items = RISKS.filter((r) => r[2] === k);
  return `<section class="risk-group risk-${LV[k][0]} reveal">
  <header class="risk-head"><span class="risk-badge">${k}</span><h3>${LV[k][1]}</h3><span class="risk-count">${items.length} 项</span></header>
  <div class="risk-list">${items.map((r) => `<article class="risk-row">
    <span class="risk-num">${String(r[0]).padStart(2, "0")}</span>
    <h4>${esc(r[1])}</h4>
    <p><span>对策</span>${esc(r[3])}</p>
  </article>`).join("\n")}</div>
</section>`;
}).join("\n");

/* ---------------- models ---------------- */
const MODELS = [
  ["第一性原理", "把「IP 资产」拆到最小单位：一条带编号的设定"],
  ["逆向思维", "先想改编方会在哪里出错，再决定要查哪些规则"],
  ["单一事实来源", "所有设定只在 seed.js 里写一次，页面和导出都从这里读"],
  ["约束满足", "矛盾检查就是一组「不能同时成立」的约束"],
  ["语义化版本", "删改既定设定升主版本，新增升次版本"],
  ["帕累托 80/20", "8 类硬规则覆盖了大部分可机器查的错误"],
  ["红队", "故意写错 6 条，确认检查器能报"],
  ["最小可行产品", "先做 100 个事件的种子库，不追求 1,000 个"],
  ["可组合性", "事件可以被任意主线、任意改编格式引用"],
  ["冗余即风险", "同一设定写两遍迟早不一致"],
  ["边界清晰", "工具只管硬设定，软设定留给人"],
  ["复利", "每次新增都过检查，设定库越大越可信"],
  ["可逆性", "基线和恢复按钮让每次试改都能撤回"],
  ["地图不是疆域", "设定库是骨架，不等于好故事"],
  ["机会成本", "每周投入有上限，主线优先"],
  ["时间线思维", "所有事件放在同一条回纪时间轴上比较"],
  ["人物弧光", "每个角色都写成「起点 → 转折 → 终点」三段"],
  ["契诃夫之枪", "闲置场景提醒：登记了就要用，不用就删"],
  ["信息密度", "事件一句话写清谁、在哪、做了什么"],
  ["飞轮", "改编作品回传引用 → 设定库更准 → 改编更顺"]
];
const modelsHtml = `<div class="model-grid">${MODELS.map((m, i) => `<article class="model-card card reveal" style="--d:${(i % 5) * 40}ms">
  <span class="model-n">${String(i + 1).padStart(2, "0")}</span>
  <h4>${esc(m[0])}</h4>
  <p>${esc(m[1])}</p>
</article>`).join("\n")}</div>
<div class="extra-models">
  <article class="extra-card card"><span>额外模型 01</span><h4>故事圣经（Story Bible）</h4><p>影视行业的设定总册，本站是它的可检查版本。</p></article>
  <article class="extra-card card"><span>额外模型 02</span><h4>正史分级（Canon tiers）</h4><p>正史 / 外传 / 平行三级，等有改编作品时再引入。</p></article>
  <article class="extra-card card"><span>额外模型 03</span><h4>可追溯性矩阵</h4><p>每个改编作品引用了哪些编号，像需求追踪一样管理。</p></article>
</div>`;

/* ---------------- global context ---------------- */
const WORKS = [
  ["《暖暖内含光》", "Eternal Sunshine of the Spotless Mind", "2004 · 电影", "记忆清除诊所，按片段定向抹除", "亲密关系里的遗忘；本站把记忆写成可抽取、计价、纳税的制度资源"],
  ["《记忆碎片》", "Memento", "2000 · 电影", "短期记忆丧失，用照片、字条、纹身外置记忆", "个人记忆的不可靠；本站用编号与检查器维护集体档案的可靠"],
  ["《末世纪暴潮》", "Strange Days", "1995 · 电影", "SQUID 设备录制并回放他人感官记忆，黑市交易", "近未来黑色电影；本站把同一母题放进史诗奇幻，凝成实体「回响晶」"],
  ["《记忆警察》", "The Memory Police", "1994 · 小说（2019 英译）", "物品及其记忆被系统性「消失」", "寓言体；本站写记忆如何被抽取、收税，以及一场失控的集体抽取"],
  ["《勿忘我》", "Remember Me", "2013 · 游戏", "2084 巴黎，记忆可买卖，可「重混」他人记忆", "动作冒险；本站把记忆冲突写成 8 类可机器检查的硬规则"],
  ["《人生切割术》", "Severance", "2022– · 剧集", "手术分离工作记忆与生活记忆", "职场惊悚；本站追问：记忆被收税后，人还剩下什么"],
  ["《副本》", "Altered Carbon", "2002 小说 · 2018 剧集", "意识与记忆存于皮质栈，可换体移植", "赛博朋克；本站的记忆不可复制，只能抽取、编织、交易"],
  ["《头脑特工队》", "Inside Out", "2015 · 动画电影", "记忆以发光球体储存，情绪决定色彩", "心理学寓言；回响晶也是「记忆球」，但带编号、价格与权力"],
  ["《红辣椒》", "Paprika", "1993 小说 · 2006 电影", "梦境装置让记忆与梦境被侵入", "梦境与现实的边界；本站用档案、残卷和编号推进侦探线"],
  ["《去月球》", "To the Moon", "2011 · 游戏", "为临终者重编记忆以完成愿望", "情感向叙事；本站关心改写记忆对下游事实的连锁影响"]
];
const worksHtml = WORKS.map((w) => `<tr>
  <td class="gw-title"><b>${esc(w[0])}</b><small>${esc(w[1])}</small></td>
  <td class="gw-year">${esc(w[2])}</td>
  <td>${esc(w[3])}</td>
  <td>${esc(w[4])}</td>
</tr>`).join("\n");

const TOOLS = [
  ["World Anvil", "https://www.worldanvil.com", "在线世界观百科", "结构化模板、地图、时间线、家族树", "强在「写得全、可发布」；不内置矛盾检查与版本判级"],
  ["Kanka", "https://kanka.io", "开源在线战役百科", "实体互链、关系图、时间线；免费档宽松", "数据模型最接近（03 节已调研）；许可带 Commons Clause"],
  ["Campfire Writing", "https://campfirewriting.com", "模块化写作套件", "角色 / 地点 / 时间线 / 关系网模块 + 手稿", "面向小说创作流程；不把设定规则交给程序检查"],
  ["Aeon Timeline", "https://www.aeon-timeline.com", "时间线专精软件", "复杂多线时间线、虚构历法、依赖关系", "时间线更深；本站只保留「年.月」和 8 条硬规则"],
  ["Plottr", "https://plottr.com", "可视化大纲 / 系列圣经", "30+ 故事结构模板、系列设定集", "解决「怎么排章节」；本站解决「设定别自相矛盾」"],
  ["Scrivener", "https://www.literatureandlatte.com/scrivener", "长篇写作软件", "手稿、资料夹、快照", "单机写作；设定一致性靠作者自己"],
  ["Obsidian（+ Dataview）", "https://obsidian.md", "本地 Markdown 知识库", "双链、字段查询、离线", "能复用本站字段名；规则要自己写；本站开箱即查"],
  ["回响纪元检查台（本站）", "", "零依赖静态网页", "8 类硬规则、版本自动判级、4 种改编导出", "只查硬设定；软设定、台词、画面留给人"]
];
const toolsHtml = TOOLS.map((t) => `<tr${t[0].startsWith("回响纪元") ? ' class="is-self"' : ""}>
  <td class="gt-name">${t[1] ? `<a href="${t[1]}" target="_blank" rel="noopener">${esc(t[0])}</a>` : `<b>${esc(t[0])}</b>`}</td>
  <td>${esc(t[2])}</td>
  <td>${esc(t[3])}</td>
  <td>${esc(t[4])}</td>
</tr>`).join("\n");

/* ---------------- de-AI rounds ---------------- */
const ROUNDS = [
  ["R1", "2026-12-17 15:08", "检查台的 6 个页签按钮带了 aria-selected，却没有 role=\"tab\"，读屏软件不知道这是一组页签", "UI 测试里的 axe 检查报 aria-allowed-attr 6 处、aria-required-children 1 处", "按钮加 role=\"tab\"，6 个面板加 role=\"tabpanel\"", "重跑 tests/ui.mjs，axe WCAG A/AA 0 违规"],
  ["R2", "2026-12-17 15:08", "顶部导航直接用完整章节标题，1360px 宽也只显示到第 7 节，后面被截断", "看 01-hero.png 截图，导航停在「07 对照 HMI 主线的…」", "导航改用 2–4 字短名（方案 / AI 思维 / 仓库 / 第一性 / 检查台 / 100× / 风险 / 模型 / 去 AI 味 / 验证），章节标题不变", "新截图里 10 个入口一行放下"],
  ["R3", "2026-12-17 15:08", "含错示例故意写错 6 条，检查台却报「10 处矛盾」，其中 4 条是同一个原因（新事件追加在表尾，主线顺序乱了）重复报。另外改编导出按表里的顺序输出，追加的事件会排到结局后面——这是真 bug", "看 02-tool-bugs.png，R5 连续 4 条几乎一样；再导出 M09 短剧，E901 出现在最后一集", "改编导出先按日期排序；R5 从「错误」降为每条主线最多 1 条「提醒」", "含错示例现在报 6 处矛盾，正好对应 6 条错事件（R1/R2/R3/R4/R6/R8 各 1）；node 单测和 UI 测试同步更新并通过"],
  ["R4", "2026-12-17 15:08", "仓库表的「状态」列被挤成一字一行（「源码或文档可见」竖着排），「可移植机制」列也只剩 5 个字宽", "截取 #s03 表格，20 行里有 17 行状态列竖排", "仓库表单独加 .repo 样式：最小宽度 1320px，状态、日期、仓库名不换行，机制列最小 300px，窄屏横向滚动", "重新截图，状态列一行显示；390px 宽仍无页面级横向溢出"],
  ["R5", "2026-12-17 15:08", "两张 AI 图以 base64 内嵌，合计 386 KB，地图那张占一半，但在页面里只显示约 500px 宽；另外规则表里 R5 的说明还停留在改动前（写着「按时间排列」，实际已改成只提醒）", "ls 看 assets/img-data.js 大小；对照 R3 的改动重读规则表", "地图缩到 900px、质量 55 重新编码；规则表 R5 改为「乱序或少于 3 个事件时提醒，导出自动按时间排」", "img-data.js 体积下降（见 #verify）；页面规则表与 lib/core.js 行为一致"],
  ["R6", "2026-12-17 23:10", "旧版「暗房档案·铜版」只有单一暖褐风格，信息以大段文字和长表格为主；仓库表要横向滚 1320px，第一屏只有标题和一张图", "对照 appleslides.com 的便当格与 Apple Keynote 的信息层级逐屏走查", "重建令牌（曜黑 #050507 + 琥珀 #FFB84D + 蓝 #64D2FF + 玻璃卡片 + 28px 超级圆角），把 01/02/04/06/07/08 的长表格改成便当卡、阶梯卡与数据芯片；仓库表精简为 12 列并保留全部字段", "1440px 与 390px 逐节截图检查；第一屏可见标题、核心数字、主图与两个行动入口"],
  ["R7", "2026-12-17 23:10", "100 个事件、20 名角色、12 条关系放在表格里要逐行读，看不出结构；用户要求「图片可视化一点，人眼快速查阅」", "对 seed.js 做数据盘点：97 个事件归属 10 条主线、3 个前史事件；17 人入网、3 人无关系；402–406 年集中了 84 个事件", "新增 #atlas 世界图谱：分段放大时间轴（100 个事件全部落点、11 条泳道、按主线筛选、悬停详情）、17 节点人物关系网（12 条边带关系标签、悬停高亮）、20 张角色卡（派系筛选）、30 个场景卡（标出已毁 / 闲置）", "UI 测试新增断言：时间线圆点 100、关系边 12、角色卡 20、场景卡 30；截图检查文字不重叠、390px 下横向滚动只发生在图卡内部"],
  ["R8", "2026-12-17 23:10", "上一版动效只有平滑滚动，缺少界面反馈；改版容易滑向「AI 味」：紫色渐变、图标三栏卡、空泛口号", "对照 GitHub 高星设计规范与组件库（shadcn/ui、Radix Primitives、Vercel Geist、GitHub Primer、Motion）及 Apple HIG 的动效与可访问性条款逐项自查", "统一缓动 cubic-bezier(.16,1,.3,1)、时长 180–700ms、按压 scale(.97)、滚动显现 stagger 40–70ms、卡片指针聚光、数字等宽；不使用紫色渐变与 emoji，全部用具体编号与数据说话；尊重 prefers-reduced-motion；新增 #global 全球坐标", "axe WCAG A/AA 0 违规；390px 无页面级横向溢出；reduced-motion 下无位移动画；UI 测试全部通过"]
];
const roundsHtml = ROUNDS.map((r, i) => `<article class="round card reveal" style="--d:${(i % 3) * 40}ms">
  <div class="round-head"><span class="round-id">${r[0]}</span><time>${r[1]}</time></div>
  <dl>
    <div><dt>问题</dt><dd>${esc(r[2])}</dd></div>
    <div><dt>怎么发现</dt><dd>${esc(r[3])}</dd></div>
    <div><dt>怎么改</dt><dd>${esc(r[4])}</dd></div>
    <div><dt>怎么验证</dt><dd>${esc(r[5])}</dd></div>
  </dl>
</article>`).join("\n");

/* ---------------- template ---------------- */
let html = rd("_template.html");
const MAP = {
  "{{REPO_PODIUM}}": podium,
  "{{REPO_TABLE}}": repoRows,
  "{{REPO_CARDS}}": repoCards,
  "{{RULES}}": rulesHtml,
  "{{RISK_SUMMARY}}": riskSummary,
  "{{RISK_GROUPS}}": riskGroups,
  "{{MODELS}}": modelsHtml,
  "{{GLOBAL_WORKS}}": worksHtml,
  "{{GLOBAL_TOOLS}}": toolsHtml,
  "{{ROUNDS}}": roundsHtml
};
for (const [k, v] of Object.entries(MAP)) {
  if (!html.includes(k)) console.warn("placeholder missing:", k);
  html = html.split(k).join(v);
}
wr("index.html", html);
console.log("built index.html", Buffer.byteLength(html), "bytes;", repos.length, "scorecards");
