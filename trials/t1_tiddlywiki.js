// T1：把 20 个角色写成 TiddlyWiki tiddler，用官方 CLI 构建单文件 HTML
const fs=require("fs"), path=require("path"), {execSync}=require("child_process");
const D=require("../data/seed.js"), C=require("../lib/core.js");
const W=C.parse(D), dir=path.join(__dirname,"out/tw");
fs.rmSync(dir,{recursive:true,force:true}); execSync("npx tiddlywiki "+dir+" --init server",{stdio:"pipe"});
const td=path.join(dir,"tiddlers"); fs.mkdirSync(td,{recursive:true});
Object.values(W.characters).forEach(c=>{ fs.writeFileSync(path.join(td,c.id+".tid"),
 "title: "+c.id+" "+c.name+"\ntags: 角色 "+c.faction+"\nfaction: "+c.faction+"\nborn: "+c.born+"\nability: "+c.ability+"\n\n"+c.arc+"\n"); });
fs.writeFileSync(path.join(td,"织忆院成员.tid"),"title: 织忆院成员\n\n<$list filter=\"[faction[织忆院]]\"><$view field=\"title\"/>;</$list>\n");
const t0=Date.now(); execSync("npx tiddlywiki "+dir+" --render '[[织忆院成员]]' members.html text/plain && npx tiddlywiki "+dir+" --build index",{stdio:"pipe"});
const html=fs.readFileSync(path.join(dir,"output/index.html"),"utf8"), mem=fs.readFileSync(path.join(dir,"output/members.html"),"utf8");
const res={ ok: html.includes("艾萝·维斯") && /C04 奥德琳/.test(mem) && !/C02 赛恩/.test(mem), tiddlers:20, html_kb:Math.round(html.length/1024), members_filter_output: mem.trim().split(";").filter(Boolean), ms:Date.now()-t0 };
fs.writeFileSync(path.join(__dirname,"t1_result.json"),JSON.stringify(res,null,1)); console.log(JSON.stringify(res));
