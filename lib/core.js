/* 回响纪元 · 设定检查核心（浏览器与 Node 共用，无依赖）MIT */
(function(g){
function num(d){ if(d===""||d==null) return null; var p=String(d).split("."); return Number(p[0]) + (p[1]?Number(p[1])/100:0); }
function parse(D){
  var W={ meta:D.meta, regions:D.regions, scenes:{}, characters:{}, relations:[], mainlines:{}, events:[], dup:[] };
  function put(map,id,obj,kind){ if(map[id]) W.dup.push({kind:kind,id:id}); map[id]=obj; }
  (D.scenes||[]).forEach(function(l){ var a=l.split("|"); put(W.scenes,a[0],{id:a[0],name:a[1],region:a[2],built:a[3],destroyed:a[4]||"",note:a[5]||""},"场景"); });
  (D.characters||[]).forEach(function(l){ var a=l.split("|"); put(W.characters,a[0],{id:a[0],name:a[1],faction:a[2],born:a[3],died:a[4]||"",ability:a[5],role:a[6],arc:a[7]||""},"角色"); });
  (D.relations||[]).forEach(function(l){ var a=l.split("|"); W.relations.push({a:a[0],b:a[1],type:a[2],firstMet:a[3]||"",note:a[4]||""}); });
  (D.mainlines||[]).forEach(function(l){ var a=l.split("|"); put(W.mainlines,a[0],{id:a[0],name:a[1],lead:a[2],question:a[3]||""},"主线"); });
  var seen={};
  (D.events||[]).forEach(function(l){ var a=l.split("|"); var e={id:a[0],date:a[1],scene:a[2],chars:a[3]?a[3].split(","):[],type:a[4],text:a[5],line:a[6]&&a[6]!=="-"?a[6]:""};
    if(seen[e.id]) W.dup.push({kind:"事件",id:e.id}); seen[e.id]=1; W.events.push(e); });
  return W;
}
function check(D){
  var W=parse(D), out=[];
  function add(rule,level,id,msg,fix){ out.push({rule:rule,level:level,id:id,msg:msg,fix:fix}); }
  W.dup.forEach(function(d){ add("R6","错误",d.id,d.kind+"编号 "+d.id+" 重复","给后登记的那条换一个新编号"); });
  var evById={}; W.events.forEach(function(e){ evById[e.id]=e; });
  var where={}; // char|date -> [{region,eid}]
  W.events.forEach(function(e){
    var t=num(e.date), s=W.scenes[e.scene];
    if(!s) add("R6","错误",e.id,e.id+" 引用了不存在的场景 "+e.scene,"先在场景表登记 "+e.scene+"，或改成已有场景");
    else {
      if(num(s.built)>t) add("R2","错误",e.id,e.id+"（"+e.date+"）发生在 "+s.id+" "+s.name+" 建成（"+s.built+"）之前","把事件挪到 "+s.built+" 之后，或换一个当时已存在的场景");
      if(s.destroyed && t>num(s.destroyed)) add("R2","错误",e.id,e.id+"（"+e.date+"）发生在 "+s.id+" "+s.name+" 毁灭（"+s.destroyed+"）之后","改用对应的废墟场景，或把事件提前");
    }
    e.chars.forEach(function(cid){
      var c=W.characters[cid];
      if(!c){ add("R6","错误",e.id,e.id+" 引用了不存在的角色 "+cid,"先在角色表登记 "+cid); return; }
      if(num(c.born)>t) add("R1","错误",e.id,c.name+"（"+cid+"）在 "+e.date+" 还没出生（生于 "+c.born+"）","调整出生年份或事件日期");
      if(c.died && t>num(c.died)) add("R1","错误",e.id,c.name+"（"+cid+"）在 "+c.died+" 已死亡，却出现在 "+e.id+"（"+e.date+"）","改成回忆/遗物出场，或删掉该角色");
      if(s){ var k=cid+"|"+e.date; (where[k]=where[k]||[]).push({r:s.region,e:e.id}); }
    });
    if(e.type==="织忆"){
      var w=W.characters[e.chars[0]];
      if(!w) add("R4","错误",e.id,e.id+" 是织忆事件，但没有列出织忆者（参与者第一位）","把执行织忆的人放在参与者第一位");
      else if(w.ability!=="织忆") add("R4","错误",e.id,e.id+" 的织忆者 "+w.name+" 没有织忆能力（"+w.faction+"·"+w.ability+"）","换成有织忆能力的角色，或改为借助回响晶的「个人」事件");
    }
    if(e.line && !W.mainlines[e.line]) add("R6","错误",e.id,e.id+" 归属的主线 "+e.line+" 不存在","在主线表登记，或改成已有主线");
  });
  Object.keys(where).forEach(function(k){ var arr=where[k]; var regs={}; arr.forEach(function(x){regs[x.r]=1;}); if(Object.keys(regs).length>1){ var p=k.split("|"); add("R3","错误",arr.map(function(x){return x.e;}).join("+"),W.characters[p[0]].name+" 在 "+p[1]+" 同时出现在 "+Object.keys(regs).map(function(r){return W.regions[r]||r;}).join(" 和 "),"跨区域移动至少隔一个月，改其中一个事件的月份"); } });
  Object.keys(W.mainlines).forEach(function(mid){
    var evs=W.events.filter(function(e){return e.line===mid;});
    if(evs.length<3) add("R5","提醒",mid,"主线 "+mid+" 只有 "+evs.length+" 个事件，撑不起独立发展","至少补到 6 个事件：起因、两次升级、转折、高潮、余波");
    var bad=[]; for(var i=1;i<evs.length;i++){ if(num(evs[i].date)<num(evs[i-1].date)) bad.push(evs[i].id); }
    if(bad.length) add("R5","提醒",mid,"主线 "+mid+" 的事件在表里没有按时间排（"+bad.join("、")+"），导出时已自动按时间排序","在原始数据里把这些事件挪到对应年份的位置，方便人读");
  });
  W.relations.forEach(function(r){
    [r.a,r.b].forEach(function(cid){ if(!W.characters[cid]) add("R6","错误",r.a+"-"+r.b,"关系里引用了不存在的角色 "+cid,"先登记角色"); });
    if(r.firstMet){ var fm=evById[r.firstMet]; if(!fm){ add("R6","错误",r.a+"-"+r.b,"关系的初遇事件 "+r.firstMet+" 不存在","改成已有事件编号"); return; }
      W.events.forEach(function(e){ if(num(e.date)<num(fm.date) && e.chars.indexOf(r.a)>-1 && e.chars.indexOf(r.b)>-1) add("R8","错误",e.id,(W.characters[r.a]||{}).name+" 与 "+(W.characters[r.b]||{}).name+" 在 "+r.firstMet+"（"+fm.date+"）才初遇，但 "+e.id+"（"+e.date+"）已同场","把初遇事件提前，或让两人在 "+e.id+" 不同场"); }); }
  });
  var used={}; W.events.forEach(function(e){ used[e.scene]=(used[e.scene]||0)+1; e.chars.forEach(function(c){ used[c]=(used[c]||0)+1; }); });
  Object.keys(W.scenes).forEach(function(id){ if(!used[id]) add("R9","提醒",id,"场景 "+id+" "+W.scenes[id].name+" 还没有任何事件","保留为待用场景，或在扩展版里安排事件"); });
  Object.keys(W.characters).forEach(function(id){ if((used[id]||0)<3) add("R9","提醒",id,"角色 "+W.characters[id].name+" 只出场 "+(used[id]||0)+" 次","出场少于 3 次的角色，成长弧很难立住"); });
  return { world:W, issues:out, errors:out.filter(function(x){return x.level==="错误";}).length, warns:out.filter(function(x){return x.level==="提醒";}).length,
    counts:{ 角色:Object.keys(W.characters).length, 场景:Object.keys(W.scenes).length, 事件:W.events.length, 主线:Object.keys(W.mainlines).length, 关系:W.relations.length } };
}
function withBugs(D){
  var X=JSON.parse(JSON.stringify(D));
  X.events.push("E901|405.01|S06|C09|个人|卡缪在回声巷留下最后一张字条|M09");
  X.events.push("E902|350.02|S08|C13|个人|老贝在废墟上搭起第一间棚屋|M07");
  X.events.push("E903|403.08|S11|C01,C06|个人|艾萝去营地听小铃唱歌|M05");
  X.events.push("E904|403.09|S09|C02|织忆|赛恩替伊莎织回一段记忆|M02");
  X.events.push("E905|402.02|S09|C02,C14|个人|赛恩在白棚门口和伊莎吵了一架|-");
  X.events.push("E906|404.03|S04|C21|个人|一个陌生人在晶市打听艾萝|-");
  return X;
}
var BUG_EXPECT={ R1:1, R2:1, R3:1, R4:1, R6:1, R8:1 };
function snapshot(D){ var W=parse(D), m={}; ["scenes","characters","mainlines"].forEach(function(k){ Object.keys(W[k]).forEach(function(id){ m[id]=JSON.stringify(W[k][id]); }); }); W.events.forEach(function(e){ m[e.id]=JSON.stringify(e); }); W.relations.forEach(function(r){ m["REL:"+r.a+"-"+r.b]=JSON.stringify(r); }); return m; }
var CANON=["born","died","date","scene","chars","ability","region","built","destroyed","firstMet"];
function diff(base, cur, ver){
  var a=snapshot(base), b=snapshot(cur), added=[], removed=[], canon=[], text=[];
  Object.keys(b).forEach(function(k){ if(!(k in a)) added.push(k); else if(a[k]!==b[k]){ var x=JSON.parse(a[k]), y=JSON.parse(b[k]); var hit=CANON.filter(function(f){ return JSON.stringify(x[f])!==JSON.stringify(y[f]); }); (hit.length?canon:text).push(k+(hit.length?"（"+hit.join("、")+"）":"")); } });
  Object.keys(a).forEach(function(k){ if(!(k in b)) removed.push(k); });
  var v=(ver||"0.1.0").split(".").map(Number), bump="无变化";
  if(removed.length||canon.length){ v=[v[0]+1,0,0]; bump="主版本（删改了既定设定，下游作品要复核）"; }
  else if(added.length){ v=[v[0],v[1]+1,0]; bump="次版本（只新增）"; }
  else if(text.length){ v=[v[0],v[1],v[2]+1]; bump="修订（只改了描述文字）"; }
  return { added:added, removed:removed, canon:canon, text:text, next:v.join("."), bump:bump };
}
function adapt(D, mid, fmt){
  var W=parse(D), m=W.mainlines[mid]; if(!m) return "";
  var evs=W.events.filter(function(e){return e.line===mid;}).map(function(e,i){return [e,i];}).sort(function(a,b){return (num(a[0].date)-num(b[0].date))||(a[1]-b[1]);}).map(function(x){return x[0];});
  function who(e){ return e.chars.map(function(c){return (W.characters[c]||{name:c}).name;}).join("、")||"（无具名角色）"; }
  function sc(e){ return (W.scenes[e.scene]||{name:e.scene}).name; }
  var L=["# "+m.id+" "+m.name+" · "+({novel:"小说章节大纲",comic:"漫画分页",game:"游戏任务链",drama:"短剧分集"})[fmt], "核心问题："+m.question, "设定版本：V"+W.meta.version+"　事件数："+evs.length, ""];
  evs.forEach(function(e,i){
    var n=i+1, hot=(e.type==="高潮"||e.type==="冲突");
    if(fmt==="novel") L.push("第"+n+"章　"+e.text.split(/[，：。]/)[0]+"\n- 时间地点：回纪"+e.date+"，"+sc(e)+"\n- 视角人物："+who(e).split("、")[0]+"\n- 本章事件（"+e.id+"）："+e.text+"\n- 章末钩子："+(hot?"冲突结果先不揭晓":"留一个与下一章相关的细节")+"\n");
    if(fmt==="comic") L.push("P"+String(n).padStart(2,"0")+"（"+e.id+"）"+(hot?"跨页大格":"4–5 格")+"\n- 场景："+sc(e)+"　出场："+who(e)+"\n- 关键画面："+e.text+"\n- 记忆可视化：回响晶发光处用金色网点，其余保持单色\n");
    if(fmt==="game") L.push("任务 "+m.id+"-"+String(n).padStart(2,"0")+"（"+e.id+"）"+(e.type==="高潮"?"【Boss/抉择】":"")+"\n- 地点："+sc(e)+"　NPC："+who(e)+"\n- 目标："+e.text+"\n- 记忆机制："+(e.type==="织忆"?"玩家操作织忆小游戏":"可拾取回响晶碎片，解锁背景")+"\n- 失败/超时：退回上一个存档点，NPC 对话改变\n");
    if(fmt==="drama"){ if(i%2===0) L.push("第"+(Math.floor(i/2)+1)+"集（约 90 秒）"); L.push("- "+e.id+"｜"+sc(e)+"｜"+who(e)+"："+e.text+(hot?"　← 本集卡点":"")); if(i%2===1||i===evs.length-1) L.push(""); }
  });
  return L.join("\n");
}
var API={ num:num, parse:parse, check:check, withBugs:withBugs, BUG_EXPECT:BUG_EXPECT, diff:diff, adapt:adapt };
if (typeof module!=="undefined") module.exports=API; else g.EchoCore=API;
})(typeof window!=="undefined"?window:globalThis);
