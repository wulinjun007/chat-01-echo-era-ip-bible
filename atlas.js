/* 回响纪元 · 世界图谱（时间线 / 关系网 / 角色 / 场景）与页面动效 · 零依赖 */
(function(){
"use strict";
var C=window.EchoCore, D=window.ECHO_SEED, doc=document;
var reduce=!!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function $(s,r){ return (r||doc).querySelector(s); }
function $$(s,r){ return [].slice.call((r||doc).querySelectorAll(s)); }
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];}); }
function svg(tag,attrs){ var e=doc.createElementNS("http://www.w3.org/2000/svg",tag); if(attrs) for(var k in attrs){ e.setAttribute(k,attrs[k]); } return e; }
var FC={"织忆院":"#ffb84d","空白者":"#64d2ff","收割者":"#ff5d55","回声民":"#5ee6a8","灰脊商会":"#e0b25c","晶市":"#7dd3fc","白棚":"#d8d8e2","镜湖议会":"#d8d8e2","沉钟幸存者":"#b8b8c4","活体回响":"#ff9fd0","拾页书坊":"#d8d8e2"};
var TYPE_C={"个人":"#8e8e9a","冲突":"#ff9f0a","高潮":"#ff5d55","织忆":"#64d2ff","历史":"#5ee6a8"};
var FONT=" -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";
var MONO="'SF Mono', ui-monospace, Menlo, Consolas, monospace";
function fcOf(f){ return FC[f]||"#b8b8c4"; }
function safe(fn){ try{ fn(); }catch(e){} }

var W=null, charUse={}, sceneUse={};
if(C && D){
  W=C.parse(D);
  W.events.forEach(function(e){ sceneUse[e.scene]=(sceneUse[e.scene]||0)+1; e.chars.forEach(function(c){ charUse[c]=(charUse[c]||0)+1; }); });
}

function placeTip(tip,host,clientX,clientY){
  var hb=host.getBoundingClientRect();
  var x=clientX-hb.left+16, y=clientY-hb.top+18;
  if(x+300>hb.width) x=clientX-hb.left-300-16;
  if(x<6) x=6;
  if(y+150>hb.height) y=Math.max(4,y-160);
  tip.style.left=x+"px"; tip.style.top=Math.max(4,y)+"px";
}

/* ===================== 1. 事件时间线 ===================== */
function renderTimeline(){
  var host=$("#tl"); if(!host || !W) return;
  var pre=W.events.filter(function(e){ return !e.line; });
  var lanes=[{id:"_",code:"00",name:"前史 · 未归属",events:pre}];
  Object.keys(W.mainlines).forEach(function(id){ lanes.push({id:id,code:id,name:W.mainlines[id].name,events:W.events.filter(function(e){ return e.line===id; })}); });
  lanes.forEach(function(l){ l.events.sort(function(a,b){ return C.num(a.date)-C.num(b.date); }); });

  var WIDTH=1200, x0=166, x1=1166, top=52, laneH=36, leftW=158;
  var H=top+lanes.length*laneH+14;
  var segs=[[-50,300,0,.19],[300,399,.19,.40],[399,402,.40,.56],[402,407,.56,1]];
  function frac(ds){
    var p=String(ds).split("."), y=+p[0], m=+(p[1]||1);
    var n=y+(m-1)/12, s=segs[segs.length-1];
    for(var i=0;i<segs.length;i++){ if(n>=segs[i][0] && n<segs[i][1]){ s=segs[i]; break; } }
    var f=s[2]+(n-s[0])/(s[1]-s[0])*(s[3]-s[2]);
    f=Math.max(0,Math.min(1,f));
    return x0+f*(x1-x0);
  }
  var root=svg("svg",{viewBox:"0 0 "+WIDTH+" "+H, role:"img","aria-label":"事件时间线：10 条主线加前史泳道，共 100 个事件，时间跨度回纪 0 至 406 年"});
  root.style.fontFamily=FONT;

  /* lane stripes */
  lanes.forEach(function(l,i){ root.appendChild(svg("rect",{x:8,y:top+i*laneH,width:WIDTH-16,height:laneH,rx:10,fill:i%2?"#ffffff":"#000000", "fill-opacity":i%2?".022":".12"})); });

  /* ticks (分段比例尺) */
  [0,100,200,399,402,403,404,405,406].forEach(function(y){
    var x=frac(y+".01");
    root.appendChild(svg("line",{x1:x,x2:x,y1:42,y2:H-8,stroke:"#ffffff","stroke-opacity":".07"}));
    var t=svg("text",{x:x,y:18,fill:"#8e8e9a","font-size":"11","font-family":MONO,"text-anchor":"middle"});
    t.textContent=String(y); root.appendChild(t);
  });
  /* markers */
  [[301,"301 记忆税","#ffb84d"],[357,"357 大遗忘","#ff5d55"]].forEach(function(mk){
    var x=frac(mk[0]+".01");
    root.appendChild(svg("line",{x1:x,x2:x,y1:40,y2:H-8,stroke:mk[2],"stroke-opacity":".45","stroke-dasharray":"3 4"}));
    var t=svg("text",{x:x+5,y:38,fill:mk[2],"font-size":"10.5","font-weight":"600"});
    t.textContent=mk[1]; root.appendChild(t);
  });

  /* lanes */
  lanes.forEach(function(lane,li){
    var g=svg("g",{class:"tl-lane","data-line":lane.id});
    var cy=top+li*laneH+laneH/2;
    var hit=svg("rect",{x:8,y:top+li*laneH,width:leftW-8,height:laneH,fill:"transparent",style:"cursor:pointer"});
    hit.addEventListener("click",function(){ applyFilter(lane.id); });
    g.appendChild(hit);
    var code=svg("text",{x:18,y:cy+4,fill:"#ffb84d","font-size":"10","font-family":MONO,"font-weight":"700","letter-spacing":".04em"});
    code.textContent=lane.code; g.appendChild(code);
    var nm=svg("text",{x:lane.id==="_"?44:49,y:cy+4,fill:"#e8e8f0","font-size":"12.5"});
    nm.textContent=lane.id==="_"?"前史":lane.name; g.appendChild(nm);
    var cnt=svg("text",{x:leftW-6,y:cy+4,fill:"#8e8e9a","font-size":"10","font-family":MONO,"text-anchor":"end"});
    cnt.textContent=String(lane.events.length); g.appendChild(cnt);

    lane.events.forEach(function(e,idx){
      var x=frac(e.date), jitter=((idx%5)-2)*3.1;
      var dot=svg("circle",{cx:x.toFixed(1),cy:(cy+jitter).toFixed(1),r:"4.6",fill:TYPE_C[e.type]||"#8e8e9a",class:"tl-dot","data-eid":e.id,"data-line":lane.id,stroke:"rgba(5,5,7,.85)","stroke-width":"1"});
      var tt=svg("title"); tt.textContent=e.id+" "+e.date+" "+e.text; dot.appendChild(tt);
      dot.addEventListener("pointerenter",function(ev){ tip.innerHTML=tipHtml(e); tip.classList.add("show"); tip.dataset.pin=""; placeTip(tip,host,ev.clientX,ev.clientY); });
      dot.addEventListener("pointermove",function(ev){ placeTip(tip,host,ev.clientX,ev.clientY); });
      dot.addEventListener("pointerleave",function(){ if(tip.dataset.pin!==e.id){ tip.classList.remove("show"); } });
      dot.addEventListener("click",function(ev){ ev.stopPropagation(); tip.innerHTML=tipHtml(e); tip.classList.add("show"); tip.dataset.pin=e.id; placeTip(tip,host,ev.clientX,ev.clientY); });
      g.appendChild(dot);
    });
    root.appendChild(g);
  });

  host.innerHTML="";
  var tip=doc.createElement("div"); tip.className="tip"; tip.setAttribute("aria-hidden","true");
  host.appendChild(root); host.appendChild(tip);
  function tipHtml(e){
    var sc=W.scenes[e.scene]?W.scenes[e.scene].name:e.scene;
    var who=e.chars.map(function(c){ return W.characters[c]?W.characters[c].name:c; }).join("、")||"无具名角色";
    var line=e.line&&W.mainlines[e.line]?e.line+" "+W.mainlines[e.line].name:"未归属主线";
    return "<div class='tt-top'><span class='tt-id'>"+esc(e.id)+"</span><span class='tt-date'>回纪 "+esc(e.date)+"</span><span class='tt-type'>"+esc(e.type)+"</span></div><p class='tt-text'>"+esc(e.text)+"</p><p class='tt-meta'>"+esc(sc)+" · "+esc(who)+" · "+esc(line)+"</p>";
  }
  root.addEventListener("click",function(){ tip.classList.remove("show"); tip.dataset.pin=""; });

  /* filter chips */
  var fhost=$("#tl-filter"), cur="";
  if(fhost){
    var defs=[{id:"",code:"全部",name:"",n:W.events.length},{id:"_",code:"00",name:"前史",n:pre.length}]
      .concat(Object.keys(W.mainlines).map(function(id){ return {id:id,code:id,name:W.mainlines[id].name,n:W.events.filter(function(e){ return e.line===id; }).length}; }));
    fhost.innerHTML=defs.map(function(d){ return "<button type='button' class='fchip"+(d.id===""?" on":"")+"' data-line='"+d.id+"' aria-pressed='"+(d.id===""?"true":"false")+"'>"+esc(d.code==="全部"?"全部":d.code)+" "+esc(d.name)+"<small>"+d.n+"</small></button>"; }).join("");
    applyFilter("");
    $$(".fchip",fhost).forEach(function(b){ b.addEventListener("click",function(){ applyFilter(b.dataset.line); }); });
  }
  function applyFilter(id){
    cur=id;
    if(fhost) $$(".fchip",fhost).forEach(function(b){ var on=b.dataset.line===id; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on?"true":"false"); });
    $$(".tl-lane",root).forEach(function(g){ g.classList.toggle("dim",!!id && g.dataset.line!==id); });
  }
}

/* ===================== 2. 人物关系网 ===================== */
function renderGraph(){
  var host=$("#relgraph"); if(!host || !W) return;
  var WIDTH=1200, H=624;
  var POS={
    C09:[150,128], C01:[300,192], C18:[160,282], C04:[408,112], C15:[432,292], C14:[546,122],
    C02:[766,206], C13:[934,112], C17:[986,274],
    C11:[142,468], C03:[264,492], C20:[152,554], C08:[392,540],
    C05:[776,478], C06:[884,536],
    C07:[1052,432], C16:[1080,540]
  };
  var ZONES=[
    {x:28,y:38,w:592,h:306,label:"织忆院 · 学徒线",color:"#ffb84d"},
    {x:690,y:38,w:482,h:306,label:"沉钟海岸 · 空白者",color:"#64d2ff"},
    {x:28,y:388,w:506,h:226,label:"收割者",color:"#ff5d55"},
    {x:676,y:388,w:252,h:226,label:"回声民",color:"#5ee6a8"},
    {x:956,y:366,w:216,h:248,label:"风蚀荒原 · 商道",color:"#e0b25c"}
  ];
  var CURVE={"C08|C11":-120};
  var root=svg("svg",{viewBox:"0 0 "+WIDTH+" "+H,class:"rel-svg",role:"group","aria-label":"人物关系网：17 个角色节点与 12 条带标签的关系边，悬停或点按节点查看详情"});
  root.style.fontFamily=FONT;

  ZONES.forEach(function(z){
    root.appendChild(svg("rect",{x:z.x,y:z.y,width:z.w,height:z.h,rx:22,fill:"#ffffff","fill-opacity":".018",stroke:"#ffffff","stroke-opacity":".07"}));
    var dot=svg("circle",{cx:z.x+20,cy:z.y+22,r:3.5,fill:z.color,"fill-opacity":".9"}); root.appendChild(dot);
    var lb=svg("text",{x:z.x+30,y:z.y+26,fill:z.color,"fill-opacity":".85","font-size":"10.5","font-weight":"600","letter-spacing":".1em"});
    lb.textContent=z.label; root.appendChild(lb);
  });

  var edgeLayer=svg("g"), labelLayer=svg("g"), nodeLayer=svg("g");
  root.appendChild(edgeLayer); root.appendChild(labelLayer); root.appendChild(nodeLayer);

  W.relations.forEach(function(rl){
    var p0=POS[rl.a], p1=POS[rl.b]; if(!p0||!p1) return;
    var key=[rl.a,rl.b].sort().join("|");
    var mx=(p0[0]+p1[0])/2, my=(p0[1]+p1[1])/2, dx=p1[0]-p0[0], dy=p1[1]-p0[1], len=Math.sqrt(dx*dx+dy*dy)||1;
    var px=-dy/len, py=dx/len, k=CURVE[key]!=null?CURVE[key]:18;
    var cx=mx+px*k, cy=my+py*k;
    var d="M"+p0[0]+" "+p0[1]+" Q"+cx.toFixed(1)+" "+cy.toFixed(1)+" "+p1[0]+" "+p1[1];
    edgeLayer.appendChild(svg("path",{d:d,class:"rel-edge","data-key":key}));
    var lx=0.25*p0[0]+0.5*cx+0.25*p1[0], ly=0.25*p0[1]+0.5*cy+0.25*p1[1];
    if(key==="C04|C15"){ lx+=14; }
    if(key==="C08|C11"){ ly+=4; }
    var w=rl.type.length*11.5+16;
    var lg=svg("g",{class:"rel-edge-label","data-key":key});
    lg.appendChild(svg("rect",{x:(lx-w/2).toFixed(1),y:(ly-9.5).toFixed(1),width:w.toFixed(1),height:"19",rx:"9.5"}));
    var tx=svg("text",{x:lx.toFixed(1),y:(ly+4).toFixed(1),"text-anchor":"middle"});
    tx.textContent=rl.type; lg.appendChild(tx); labelLayer.appendChild(lg);
  });

  Object.keys(W.characters).forEach(function(id){
    var c=W.characters[id], p=POS[id]; if(!p) return;
    var r=15+Math.min(9,(charUse[id]||0)*.7);
    var g=svg("g",{class:"rel-node","data-id":id,tabindex:"0",role:"button","aria-label":c.name+"，"+c.faction+"，"+c.role+"。按回车查看详情"});
    g.appendChild(svg("circle",{cx:p[0],cy:p[1],r:r.toFixed(1),fill:fcOf(c.faction),stroke:"rgba(5,5,7,.85)","stroke-width":"2.5"}));
    var short=c.name.split("·")[0];
    var t1=svg("text",{x:p[0],y:p[1]+3.6,"text-anchor":"middle","font-size":short.length>=3?"10":"11.5","font-weight":"700",fill:"#140d04"});
    t1.textContent=short; g.appendChild(t1);
    var sub=id+" · "+(c.ability==="无"?c.role:c.ability);
    var t2=svg("text",{x:p[0],y:(p[1]+r+14).toFixed(1),"text-anchor":"middle","font-size":"10","font-family":MONO,fill:"#8e8e9a"});
    t2.textContent=sub; g.appendChild(t2);
    nodeLayer.appendChild(g);
  });

  var tip=doc.createElement("div"); tip.className="tip"; tip.setAttribute("aria-hidden","true"); host.innerHTML=""; host.appendChild(root); host.appendChild(tip);
  var pinned=null;
  function focusNode(id){
    root.classList.add("has-focus");
    var neigh={}; neigh[id]=1;
    W.relations.forEach(function(rl){ if(rl.a===id) neigh[rl.b]=1; if(rl.b===id) neigh[rl.a]=1; });
    $$(".rel-node",root).forEach(function(n){ n.classList.toggle("hot",!!neigh[n.dataset.id]); });
    $$(".rel-edge",root).forEach(function(e){ var k=e.dataset.key.split("|"); e.classList.toggle("hot",k.indexOf(id)>-1); });
    $$(".rel-edge-label",root).forEach(function(e){ var k=e.dataset.key.split("|"); e.classList.toggle("hot",k.indexOf(id)>-1); });
  }
  function clearFocus(){ if(pinned) return; root.classList.remove("has-focus"); $$(".hot",root).forEach(function(n){ n.classList.remove("hot"); }); tip.classList.remove("show"); }
  function nodeTip(c,id){
    return "<div class='tt-top'><span class='tt-id'>"+esc(c.id)+"</span><span class='tt-date'>"+esc(c.faction)+"</span><span class='tt-type'>出场 "+(charUse[id]||0)+" 次</span></div><p class='tt-text'><b>"+esc(c.name)+"</b> · "+esc(c.role)+"</p><p class='tt-meta'>生于 "+esc(c.born)+(c.died?" · 卒于 "+esc(c.died):"")+" · "+esc(c.ability)+"<br>成长弧："+esc(c.arc)+"</p>";
  }
  $$(".rel-node",root).forEach(function(g){
    var id=g.dataset.id, c=W.characters[id];
    g.addEventListener("pointerenter",function(ev){ focusNode(id); tip.innerHTML=nodeTip(c,id); tip.classList.add("show"); placeTip(tip,host,ev.clientX,ev.clientY); });
    g.addEventListener("pointermove",function(ev){ if(pinned) return; placeTip(tip,host,ev.clientX,ev.clientY); });
    g.addEventListener("pointerleave",function(){ if(!pinned) clearFocus(); });
    g.addEventListener("focus",function(){ focusNode(id); tip.innerHTML=nodeTip(c,id); tip.classList.add("show"); var b=g.getBoundingClientRect(); placeTip(tip,host,b.left+b.width/2,b.top+b.height/2); });
    g.addEventListener("blur",function(){ if(!pinned) clearFocus(); });
    g.addEventListener("click",function(ev){ ev.stopPropagation(); if(pinned===id){ pinned=null; clearFocus(); } else { pinned=id; focusNode(id); tip.innerHTML=nodeTip(c,id); tip.classList.add("show"); placeTip(tip,host,ev.clientX,ev.clientY); } });
    g.addEventListener("keydown",function(ev){ if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); g.dispatchEvent(new MouseEvent("click",{bubbles:true})); } });
  });
  root.addEventListener("click",function(){ pinned=null; clearFocus(); });
}

/* ===================== 3. 角色名录 ===================== */
function renderRoster(){
  var host=$("#roster"); if(!host || !W) return;
  var main=["织忆院","空白者","收割者","回声民"];
  var chars=Object.keys(W.characters).map(function(id){ return W.characters[id]; });
  var defs=[{k:"全部",label:"全部",n:chars.length}].concat(main.map(function(f){ return {k:f,label:f,n:chars.filter(function(c){ return c.faction===f; }).length}; }))
    .concat([{k:"其他",label:"其他",n:chars.filter(function(c){ return main.indexOf(c.faction)<0; }).length}]);
  var fhost=$("#roster-filter");
  if(fhost) fhost.innerHTML=defs.map(function(d){ return "<button type='button' class='fchip"+(d.k==="全部"?" on":"")+"' data-f='"+esc(d.k)+"' aria-pressed='"+(d.k==="全部"?"true":"false")+"'>"+esc(d.label)+"<small>"+d.n+"</small></button>"; }).join("");
  host.innerHTML=chars.map(function(c){
    var life="回纪 "+c.born+" 生"+(c.died?" · "+c.died+" 卒":"");
    var segs=String(c.arc||"").split("→").map(function(s){ return s.trim(); }).filter(Boolean);
    var arc=segs.map(function(s,i){ return (i?"<span class='arc-arrow'>→</span>":"")+"<span class='arc-seg'>"+esc(s)+"</span>"; }).join("");
    return "<article class='char-card' data-faction='"+esc(c.faction)+"' style='--fc:"+fcOf(c.faction)+"'>"+
      "<div class='char-top'><span class='char-id'>"+esc(c.id)+"</span><span class='char-abil'>"+(c.ability==="无"?"无能力":esc(c.ability))+" · 出场 "+(charUse[c.id]||0)+"</span></div>"+
      "<h4 class='char-name'>"+esc(c.name)+"</h4><p class='char-role'>"+esc(c.role)+" · "+esc(c.faction)+"</p>"+
      "<p class='char-life'>"+esc(life)+"</p><div class='char-arc'>"+arc+"</div></article>";
  }).join("");
  if(fhost) $$(".fchip",fhost).forEach(function(b){ b.addEventListener("click",function(){
    var k=b.dataset.f;
    $$(".fchip",fhost).forEach(function(x){ var on=x===b; x.classList.toggle("on",on); x.setAttribute("aria-pressed",on?"true":"false"); });
    $$(".char-card",host).forEach(function(card){
      var f=card.dataset.faction;
      var show=k==="全部"||(k==="其他"?main.indexOf(f)<0:f===k);
      card.hidden=!show;
    });
  }); });
}

/* ===================== 4. 场景地图 ===================== */
function renderScenes(){
  var host=$("#scene-atlas"); if(!host || !W) return;
  var order=["N","C","S","W","U"], scenes=[];
  order.forEach(function(rk){ Object.keys(W.scenes).forEach(function(id){ var s=W.scenes[id]; if(s.region===rk) scenes.push(s); }); });
  var fhost=$("#scene-filter");
  if(fhost){
    var defs=[{k:"全部",label:"全部",n:scenes.length}].concat(order.map(function(rk){ return {k:rk,label:W.regions[rk],n:scenes.filter(function(s){ return s.region===rk; }).length}; }));
    fhost.innerHTML=defs.map(function(d){ return "<button type='button' class='fchip"+(d.k==="全部"?" on":"")+"' data-r='"+esc(d.k)+"' aria-pressed='"+(d.k==="全部"?"true":"false")+"'>"+esc(d.label)+(d.k==="全部"?"":" "+d.k)+"<small>"+d.n+"</small></button>"; }).join("");
  }
  host.innerHTML=scenes.map(function(s){
    var used=sceneUse[s.id]||0, destroyed=!!s.destroyed, idle=!used&&!destroyed;
    var chip=destroyed?"<span class='chip bad sm'>已毁</span>":(used===0?"<span class='chip warn sm'>闲置</span>":"");
    var dates="建成 "+s.built+(s.destroyed?" · 毁于 "+s.destroyed:"");
    return "<article class='scene-item"+(destroyed?" destroyed":"")+(used===0?" idle":"")+"' data-region='"+esc(s.region)+"'>"+
      "<div class='si-top'><span class='si-id'>"+esc(s.id)+"</span><span class='si-reg'>"+esc(W.regions[s.region])+"</span>"+chip+"</div>"+
      "<h4 class='si-name'>"+esc(s.name)+"</h4><p class='si-dates'>"+esc(dates)+"</p><p class='si-note'>"+esc(s.note)+"</p></article>";
  }).join("");
  if(fhost) $$(".fchip",fhost).forEach(function(b){ b.addEventListener("click",function(){
    var k=b.dataset.r;
    $$(".fchip",fhost).forEach(function(x){ var on=x===b; x.classList.toggle("on",on); x.setAttribute("aria-pressed",on?"true":"false"); });
    $$(".scene-item",host).forEach(function(c){ c.hidden=!(k==="全部"||c.dataset.region===k); });
  }); });
}

/* ===================== 5. 页面动效与导航 ===================== */
function initSite(){
  var header=$(".top"), bar=$("#top-progress"), navLinks=$$(".nav a");
  var secs=navLinks.map(function(a){ return $(a.getAttribute("href")); }).filter(Boolean);
  function onScroll(){
    var y=window.scrollY||window.pageYOffset||0;
    if(header) header.classList.toggle("scrolled",y>10);
    if(bar){ var max=doc.documentElement.scrollHeight-window.innerHeight; bar.style.width=(max>0?Math.min(100,y/max*100):0)+"%"; }
    var probe=y+window.innerHeight*0.34, cur=-1;
    secs.forEach(function(s,i){ if(s.getBoundingClientRect().top+y<=probe) cur=i; });
    navLinks.forEach(function(a,i){ if(i===cur) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current"); });
  }
  var ticking=false;
  window.addEventListener("scroll",function(){ if(!ticking){ ticking=true; window.requestAnimationFrame(function(){ onScroll(); ticking=false; }); } },{passive:true});
  window.addEventListener("resize",onScroll);
  onScroll();

  var rev=$$(".reveal");
  if(!("IntersectionObserver" in window) || reduce){ rev.forEach(function(el){ el.classList.add("in"); }); }
  else {
    var io=new IntersectionObserver(function(entries){ entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } }); },{threshold:.06,rootMargin:"0px 0px -5% 0px"});
    rev.forEach(function(el){ io.observe(el); });
  }

  if("IntersectionObserver" in window && !reduce){
    var cio=new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(!en.isIntersecting) return; var el=en.target; cio.unobserve(el);
        var target=parseFloat(el.getAttribute("data-count")); if(isNaN(target)) return;
        var t0=null, dur=850;
        function step(ts){ if(!t0) t0=ts; var p=Math.min(1,(ts-t0)/dur), e=1-Math.pow(1-p,3); el.textContent=String(Math.round(target*e)); if(p<1) window.requestAnimationFrame(step); else el.textContent=String(target); }
        window.requestAnimationFrame(step);
      });
    },{threshold:.5});
    $$("[data-count]").forEach(function(el){ cio.observe(el); });
  }

  if(!reduce && window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches){
    doc.addEventListener("pointermove",function(e){
      var card=e.target && e.target.closest ? e.target.closest(".card") : null;
      if(!card) return;
      var r=card.getBoundingClientRect();
      card.style.setProperty("--mx",(e.clientX-r.left)+"px");
      card.style.setProperty("--my",(e.clientY-r.top)+"px");
    },{passive:true});
  }
}

function init(){
  safe(initSite);
  safe(renderTimeline);
  safe(renderGraph);
  safe(renderRoster);
  safe(renderScenes);
}
if(doc.readyState!=="loading") init(); else doc.addEventListener("DOMContentLoaded",init);
})();
