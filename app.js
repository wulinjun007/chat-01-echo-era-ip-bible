/* 回响纪元 · 设定检查台 */
(function(){
var C=window.EchoCore, SEED=window.ECHO_SEED, KEY="echo-era-data-v1", BKEY="echo-era-base-v1";
function load(){ try{ var s=localStorage.getItem(KEY); if(s) return JSON.parse(s); }catch(e){} return JSON.parse(JSON.stringify(SEED)); }
var D=load(), $=function(s){return document.querySelector(s);}, el=function(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e;};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];});}
function save(){ try{localStorage.setItem(KEY,JSON.stringify(D));}catch(e){} }

var RULES=[["R1","生卒"],["R2","场景存续"],["R3","分身"],["R4","能力"],["R5","主线时序"],["R6","编号引用"],["R8","初遇"],["R9","闲置"]];

function stats(r){ var c=r.counts, keys=[["角色","角色"],["场景","场景"],["事件","事件"],["主线","主线"],["关系","关系"]];
  $("#tw-stats").innerHTML=keys.map(function(x){return "<span class='tstat'><i>"+x[0]+"</i><b>"+c[x[1]]+"</b></span>";}).join("")
    +"<span class='tstat "+(r.errors?"bad":"good")+"'><i>检查</i><b>"+r.errors+"</b>处矛盾</span>"
    +"<span class='tstat "+(r.warns?"warn":"good")+"'><i>提醒</i><b>"+r.warns+"</b>条</span>"; }

function renderRuleGrid(r){ var box=$("#rule-grid"); if(!box) return;
  var map={}; r.issues.forEach(function(i){ (map[i.rule]=map[i.rule]||[]).push(i); });
  box.innerHTML=RULES.map(function(x){ var arr=map[x[0]]||[]; var err=0; arr.forEach(function(i){ if(i.level==="错误") err++; });
    var warn=arr.length-err; var cls=err?"is-err":(warn?"is-warn":"is-ok");
    var st=err?(err+" 处错误"):(warn?(warn+" 条提醒"):"通过");
    return "<div class='rule-tile "+cls+"'><span class='rt-code'>"+x[0]+"</span><span class='rt-name'>"+x[1]+"</span><span class='rt-state'>"+st+"</span></div>"; }).join(""); }

function runCheck(){ var r=C.check(D); stats(r); renderRuleGrid(r); var box=$("#tw-issues"); box.innerHTML="";
  if(!r.issues.length){ box.appendChild(el("p","ok","没有发现矛盾，也没有提醒。")); return r; }
  var names={R1:"生卒",R2:"场景存续",R3:"分身",R4:"能力",R5:"主线时序",R6:"编号引用",R8:"初遇",R9:"闲置"};
  r.issues.forEach(function(i){ var li=el("div","iss "+(i.level==="错误"?"err":"warn"));
    li.innerHTML="<div class='iss-top'><span class='tag'>"+i.rule+" "+names[i.rule]+"</span><span class='lvl'>"+(i.level==="错误"?"错误":"提醒")+"</span><span class='iid'>"+esc(i.id)+"</span></div><p>"+esc(i.msg)+"</p><p class='fix'><span>改法</span>"+esc(i.fix)+"</p>"; box.appendChild(li); });
  return r; }
function nm(W,id){ return (W.characters[id]||W.scenes[id]||{name:id}).name; }
function renderLib(){ var W=C.parse(D), kind=$("#lib-kind").value, q=$("#lib-q").value.trim(), rows=[], head=[];
  if(kind==="characters"){ head=["编号","姓名","派系","生","卒","能力","成长弧"]; rows=Object.values(W.characters).map(function(c){return [c.id,c.name,c.faction,c.born,c.died||"—",c.ability,c.arc];}); }
  if(kind==="scenes"){ head=["编号","场景","区域","建成","毁灭","说明"]; rows=Object.values(W.scenes).map(function(s){return [s.id,s.name,W.regions[s.region],s.built,s.destroyed||"—",s.note];}); }
  if(kind==="events"){ head=["编号","回纪","场景","人物","类型","事件","主线"]; rows=W.events.map(function(e){return [e.id,e.date,nm(W,e.scene),e.chars.map(function(c){return nm(W,c);}).join("、")||"—",e.type,e.text,e.line||"—"];}); }
  if(kind==="mainlines"){ head=["编号","主线","主角","核心问题","事件数"]; rows=Object.values(W.mainlines).map(function(m){return [m.id,m.name,nm(W,m.lead),m.question,W.events.filter(function(e){return e.line===m.id;}).length];}); }
  if(kind==="relations"){ head=["甲","乙","关系","初遇事件"]; rows=W.relations.map(function(r){return [nm(W,r.a),nm(W,r.b),r.type,r.firstMet||"—"];}); }
  if(q) rows=rows.filter(function(r){return r.join(" ").indexOf(q)>-1;});
  $("#lib-count").textContent=rows.length+" 条";
  $("#lib-table").innerHTML="<thead><tr>"+head.map(function(h){return "<th>"+h+"</th>";}).join("")+"</tr></thead><tbody>"+rows.map(function(r){return "<tr>"+r.map(function(x){return "<td>"+esc(x)+"</td>";}).join("")+"</tr>";}).join("")+"</tbody>"; }
function fillForm(){ var W=C.parse(D);
  $("#ev-scene").innerHTML=Object.values(W.scenes).map(function(s){return "<option value='"+s.id+"'>"+s.id+" "+esc(s.name)+"</option>";}).join("");
  $("#ev-chars").innerHTML=Object.values(W.characters).map(function(c){return "<label><input type='checkbox' value='"+c.id+"'>"+esc(c.name)+"</label>";}).join("");
  var ml="<option value='-'>不归属主线</option>"+Object.values(W.mainlines).map(function(m){return "<option value='"+m.id+"'>"+m.id+" "+esc(m.name)+"</option>";}).join("");
  $("#ev-line").innerHTML=ml; $("#ad-line").innerHTML=ml.replace("<option value='-'>不归属主线</option>","");
}
function nextId(){ var max=0; D.events.forEach(function(l){ var n=parseInt(l.split("|")[0].slice(1),10); if(n<900&&n>max) max=n; }); return "E"+String(max+1).padStart(3,"0"); }
function addEvent(ev){ ev.preventDefault();
  var date=$("#ev-date").value.trim(), text=$("#ev-text").value.trim().replace(/\|/g,"／");
  if(!/^-?\d+\.(0[1-9]|1[0-2])$/.test(date)){ $("#ev-msg").textContent="日期写成「年.月」，月份两位，比如 403.07"; return; }
  if(text.length<6){ $("#ev-msg").textContent="事件描述至少写 6 个字"; return; }
  var chars=[].slice.call(document.querySelectorAll("#ev-chars input:checked")).map(function(i){return i.value;});
  var w=$("#ev-weaver").value; if($("#ev-type").value==="织忆" && w) chars=[w].concat(chars.filter(function(c){return c!==w;}));
  var id=nextId(), line=[id,date,$("#ev-scene").value,chars.join(","),$("#ev-type").value,text,$("#ev-line").value].join("|");
  var t=C.num(date), pos=D.events.length; for(var i=0;i<D.events.length;i++){ if(C.num(D.events[i].split("|")[1])>t){ pos=i; break; } }
  D.events.splice(pos,0,line); save();
  var r=runCheck(), mine=r.issues.filter(function(x){return x.id.indexOf(id)>-1 && x.level==="错误";});
  $("#ev-msg").innerHTML=mine.length? "已加入 "+id+"，但有 "+mine.length+" 处矛盾：<br>"+mine.map(function(x){return "· "+esc(x.msg);}).join("<br>") : "已加入 "+id+"，没有引入新矛盾。";
  renderLib(); }
function renderVersion(){ var base; try{ base=JSON.parse(localStorage.getItem(BKEY)||"null"); }catch(e){} if(!base) base=SEED;
  var d=C.diff(base,D,(base.meta||{}).version), out=$("#ver-out");
  var lines=["## V"+d.next+"（"+new Date().toISOString().slice(0,10)+"）","- 级别："+d.bump];
  if(d.added.length) lines.push("- 新增："+d.added.join("、")); if(d.removed.length) lines.push("- 删除："+d.removed.join("、"));
  if(d.canon.length) lines.push("- 改动既定设定："+d.canon.join("、")); if(d.text.length) lines.push("- 改描述："+d.text.join("、"));
  if(d.bump==="无变化") lines=["与基线 V"+((base.meta||{}).version||"0.1.0")+" 相比没有变化。新增一个事件后再来看。"];
  out.value=lines.join("\n"); }
function setBase(){ var b=JSON.parse(JSON.stringify(D)); var d=C.diff(JSON.parse(localStorage.getItem(BKEY)||"null")||SEED,D,(D.meta||{}).version); if(d.bump!=="无变化"){ b.meta.version=d.next; D.meta.version=d.next; save(); } localStorage.setItem(BKEY,JSON.stringify(b)); renderVersion(); runCheck(); $("#ver-msg").textContent="已把当前设定存为基线 V"+b.meta.version; }
function renderAdapt(){ $("#ad-out").value=C.adapt(D,$("#ad-line").value,$("#ad-fmt").value); }
function dl(name,text){ var a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"})); a.download=name; a.click(); setTimeout(function(){URL.revokeObjectURL(a.href);},500); }
function showPane(btn){ var tabs=[].slice.call(document.querySelectorAll(".tw-tabs button"));
  tabs.forEach(function(x){ var on=x===btn; x.setAttribute("aria-selected",on?"true":"false"); x.tabIndex=on?0:-1; });
  [].forEach.call(document.querySelectorAll(".tw-pane"),function(p){p.hidden=p.id!==btn.dataset.pane;});
  if(btn.dataset.pane==="p-ver") renderVersion(); if(btn.dataset.pane==="p-raw") $("#raw").value=JSON.stringify(D,null,1); }
function tabs(){ var tabs=[].slice.call(document.querySelectorAll(".tw-tabs button"));
  tabs.forEach(function(b,i){ b.onclick=function(){ showPane(b); };
    b.onkeydown=function(ev){ var k=ev.key, n=-1;
      if(k==="ArrowRight") n=(i+1)%tabs.length; else if(k==="ArrowLeft") n=(i-1+tabs.length)%tabs.length; else if(k==="Home") n=0; else if(k==="End") n=tabs.length-1;
      if(n>-1){ ev.preventDefault(); showPane(tabs[n]); tabs[n].focus(); } }; }); }
function init(){ if(!C||!SEED) return; tabs(); fillForm(); runCheck(); renderLib(); renderAdapt();
  $("#btn-check").onclick=runCheck;
  $("#btn-bugs").onclick=function(){ D=C.withBugs(SEED); save(); fillForm(); var r=runCheck(); renderLib(); $("#chk-msg").textContent="已载入含 6 条故意写错事件（E901–E906）的示例：检查出 "+r.errors+" 处矛盾，另有主线排序提醒。"; };
  $("#btn-reset").onclick=function(){ if(!confirm("恢复成 V0.1.0 种子数据？你在本机做的修改会被覆盖。")) return; D=JSON.parse(JSON.stringify(SEED)); save(); fillForm(); runCheck(); renderLib(); $("#chk-msg").textContent="已恢复种子数据。"; };
  $("#lib-kind").onchange=renderLib; $("#lib-q").oninput=renderLib;
  $("#ev-form").onsubmit=addEvent;
  $("#ev-type").onchange=function(){ $("#ev-weaver-wrap").hidden=this.value!=="织忆"; };
  var W=C.parse(D); $("#ev-weaver").innerHTML="<option value=''>选择织忆者</option>"+Object.values(W.characters).map(function(c){return "<option value='"+c.id+"'>"+esc(c.name)+"（"+c.ability+"）</option>";}).join("");
  $("#btn-base").onclick=setBase; $("#btn-ver-copy").onclick=function(){ $("#ver-out").select(); document.execCommand("copy"); $("#ver-msg").textContent="已复制"; };
  $("#ad-line").onchange=renderAdapt; $("#ad-fmt").onchange=renderAdapt; $("#btn-ad-dl").onclick=function(){ dl("回响纪元-"+$("#ad-line").value+"-"+$("#ad-fmt").value+".md",$("#ad-out").value); };
  $("#btn-raw-apply").onclick=function(){ try{ var x=JSON.parse($("#raw").value); if(!x.events||!x.characters) throw new Error("缺少 events 或 characters"); D=x; save(); fillForm(); runCheck(); renderLib(); $("#raw-msg").textContent="已应用"; }catch(e){ $("#raw-msg").textContent="JSON 有误："+e.message; } };
  $("#btn-raw-dl").onclick=function(){ dl("回响纪元-设定库-V"+D.meta.version+".json",JSON.stringify(D,null,1)); };
}
if(document.readyState!=="loading") init(); else document.addEventListener("DOMContentLoaded",init);
})();
