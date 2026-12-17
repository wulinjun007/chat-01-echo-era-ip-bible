// UI 测试：node tests/ui.mjs <url> <outdir>
// 依赖：playwright（本地或全局 `npm root -g`）；axe-core 通过模块解析或环境变量 AXE_PATH 提供
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const require = createRequire(import.meta.url);
function loadPlaywright(){
  try { return require("playwright"); } catch(e){}
  try { return require("playwright-core"); } catch(e){}
  try { const root = execSync("npm root -g",{encoding:"utf8"}).trim(); return require(path.join(root,"playwright")); } catch(e){}
  throw new Error("找不到 playwright：请 npm i -D playwright 或全局安装");
}
function loadAxe(){
  const cands = [];
  if (process.env.AXE_PATH) cands.push(process.env.AXE_PATH);
  try { cands.push(require.resolve("axe-core/axe.min.js")); } catch(e){}
  for (const c of cands) { if (c && fs.existsSync(c)) return fs.readFileSync(c,"utf8"); }
  return null;
}
const { chromium } = loadPlaywright();
const url = process.argv[2] || "http://127.0.0.1:8761/", out = process.argv[3] || "screenshots";
fs.mkdirSync(out,{recursive:true});
const b = await chromium.launch();
const res = []; const t = (name, ok, info="") => { res.push({ name, ok: !!ok, info }); };
const ctx = await b.newContext({ viewport:{ width:1440, height:900 } });
const p = await ctx.newPage(); const errs=[]; p.on("pageerror", e=>errs.push(String(e))); p.on("console", m=>{ if(m.type()==="error") errs.push(m.text()); });
p.on("dialog", d=>d.accept());
await p.goto(url, { waitUntil:"networkidle" }); await p.evaluate(()=>localStorage.clear()); await p.reload({ waitUntil:"networkidle" }); await p.waitForTimeout(600);

const st = await p.textContent("#tw-stats"); t("种子数据 0 处矛盾", /0处矛盾/.test(st), st);
t("种子数据 3 条提醒", (await p.$$(".iss.warn")).length===3);
t("规则网格 8 格：7 通过 + 1 提醒", (await p.$$(".rule-tile")).length===8 && (await p.$$(".rule-tile.is-ok")).length===7 && (await p.$$(".rule-tile.is-warn")).length===1);
t("两张 AI 图已加载", await p.evaluate(()=>[...document.querySelectorAll("img[data-img]")].every(i=>i.complete&&i.naturalWidth>0)));
t("AI 生成标注 ≥2", (await p.$$(".ai")).length>=2);

t("时间线：100 个事件圆点、11 条泳道", (await p.$$(".tl-dot")).length===100 && (await p.$$(".tl-lane")).length===11);
await p.locator("#tl-filter .fchip[data-line=M01]").click();
const dim = await p.$$eval(".tl-lane.dim", els=>els.map(e=>e.dataset.line).sort().join(","));
t("时间线按 M01 筛选：其余 10 条泳道变暗", dim==="M02,M03,M04,M05,M06,M07,M08,M09,M10,_", dim);
await p.locator("#tl-filter .fchip[data-line='']").click();

t("关系网：17 个节点、12 条边", (await p.$$(".rel-node")).length===17 && (await p.$$(".rel-edge")).length===12);
const node = p.locator('.rel-node[data-id="C01"]');
await node.scrollIntoViewIfNeeded(); await p.waitForTimeout(850);
await node.hover({ force:true }); await p.waitForTimeout(200);
t("关系网悬停 C01 高亮 3 条关系", (await p.$$(".rel-edge.hot")).length===3 && (await p.$$(".rel-node.hot")).length===4);
await p.mouse.move(5,5);

const allChars = await p.$$eval(".char-card", els=>els.length);
await p.locator("#roster-filter .fchip[data-f='空白者']").click();
const visChars = await p.$$eval(".char-card", els=>els.filter(e=>!e.hidden).length);
await p.locator("#roster-filter .fchip[data-f='全部']").click();
const backChars = await p.$$eval(".char-card", els=>els.filter(e=>!e.hidden).length);
t("角色卡 20 张，按空白者筛选剩 2 张", allChars===20 && visChars===2 && backChars===20, `${allChars}/${visChars}/${backChars}`);
t("场景卡 30 张：3 个闲置、1 个已毁", (await p.$$(".scene-item")).length===30 && (await p.$$(".scene-item.idle")).length===3 && (await p.$$(".scene-item.destroyed")).length===1);
await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(500);
await p.screenshot({ path: out+"/01-hero.png" });

await p.locator("#btn-bugs").scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await p.click("#btn-bugs");
const st2 = await p.textContent("#tw-stats"); t("含错示例：6 条错事件报 6 处矛盾", /6处矛盾/.test(st2), st2);
const rules = await p.$$eval(".iss.err .tag", els=>[...new Set(els.map(e=>e.textContent.split(" ")[0]))].sort().join(",")); t("覆盖 R1 R2 R3 R4 R6 R8", rules==="R1,R2,R3,R4,R6,R8", rules);
const errTiles = await p.$$eval(".rule-tile.is-err", els=>els.map(e=>e.querySelector(".rt-code").textContent).sort().join(","));
t("规则网格同步标红 6 类规则", errTiles==="R1,R2,R3,R4,R6,R8", errTiles);
await p.locator("#tool").scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
await p.screenshot({ path: out+"/02-tool-bugs.png" });
await p.click("#btn-reset"); t("恢复后 0 处矛盾", /0处矛盾/.test(await p.textContent("#tw-stats")));
await p.click("button[data-pane=p-add]"); await p.fill("#ev-date","403.08"); await p.selectOption("#ev-scene","S11"); await p.check("#ev-chars input[value=C01]"); await p.fill("#ev-text","艾萝偷偷去营地听小铃唱歌"); await p.click("#ev-form button[type=submit]");
const m1 = await p.textContent("#ev-msg"); t("新增冲突事件被当场指出（R3 分身）", /E101/.test(m1) && /同时出现/.test(m1), m1.slice(0,80));
await p.click("button[data-pane=p-ver]"); const v = await p.inputValue("#ver-out"); t("版本记录判为次版本 0.2.0", /V0\.2\.0/.test(v) && /次版本/.test(v), v.split("\n")[0]);
await p.click("button[data-pane=p-lib]"); await p.selectOption("#lib-kind","events"); await p.fill("#lib-q","卡缪"); const rows = await p.$$eval("#lib-table tbody tr", r=>r.length); t("设定库搜索「卡缪」有结果", rows>=8, rows+" 行");
await p.click("button[data-pane=p-ad]"); await p.selectOption("#ad-line","M01"); await p.selectOption("#ad-fmt","drama"); const ad = await p.inputValue("#ad-out"); t("改编导出：M01 短剧分集", /第1集/.test(ad) && /E017/.test(ad), ad.split("\n")[0]);
const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#btn-ad-dl")]); t("改编草稿可下载", /\.md$/.test(dl.suggestedFilename()), dl.suggestedFilename());

await p.locator("#tab-chk").focus(); await p.keyboard.press("ArrowRight");
const kb = await p.evaluate(()=>({ sel:document.querySelector("#tab-lib").getAttribute("aria-selected"), hidden:document.querySelector("#p-lib").hidden, focus:document.activeElement.id }));
t("页签支持方向键切换", kb.sel==="true" && kb.hidden===false && kb.focus==="tab-lib", JSON.stringify(kb));
if (kb.sel==="true") await p.locator("#tab-chk").click();

const axeSrc = loadAxe();
if (axeSrc) {
  await p.evaluate(axeSrc); const ax = await p.evaluate(async()=> (await axe.run(document,{ runOnly:["wcag2a","wcag2aa"] })).violations.map(v=>v.id+":"+v.nodes.length));
  t("axe WCAG A/AA 无违规", ax.length===0, ax.join(" "));
} else {
  t("axe WCAG A/AA 无违规（未找到 axe-core，跳过）", true, "skip: 设置 AXE_PATH 或安装 axe-core");
}

const mctx = await b.newContext({ viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true }); const m = await mctx.newPage();
await m.goto(url,{ waitUntil:"networkidle" }); await m.waitForTimeout(600);
const ov = await m.evaluate(()=>document.documentElement.scrollWidth - innerWidth); t("390px 宽无横向溢出", ov<=1, "溢出 "+ov+"px");
const tlInner = await m.evaluate(()=>{ const s=document.querySelector("#viz-timeline .viz-scroll"); return s.scrollWidth>s.clientWidth; });
t("390px 时间线在卡片内横向滚动", tlInner);
await m.evaluate(()=>window.scrollTo(0,0)); await m.waitForTimeout(300); await m.screenshot({ path: out+"/03-mobile.png" });

const rctx = await b.newContext({ viewport:{ width:1280, height:800 }, reducedMotion:"reduce" }); const rp = await rctx.newPage();
await rp.goto(url,{ waitUntil:"networkidle" }); await rp.waitForTimeout(300);
const rm = await rp.evaluate(()=>{ const rev=[...document.querySelectorAll(".reveal")]; const hidden=rev.filter(e=>parseFloat(getComputedStyle(e).opacity)<0.99).length; const hero=document.querySelector(".hero-visual"); const cs=getComputedStyle(hero); return { hidden, anim:parseFloat(cs.animationDuration), tf:cs.transform }; });
t("减少动态偏好：内容立即可见且无位移动画", rm.hidden===0 && rm.anim<0.01, JSON.stringify(rm));
t("无脚本报错", errs.length===0, errs.join(" | ").slice(0,200));

await b.close();
const pass = res.filter(r=>r.ok).length; fs.writeFileSync(out+"/ui_result.json", JSON.stringify({ url, pass, total: res.length, res }, null, 1));
res.forEach(r=>console.log((r.ok?"PASS ":"FAIL ")+r.name+(r.info?"  · "+r.info:""))); console.log(pass+"/"+res.length);
process.exit(pass===res.length?0:1);
