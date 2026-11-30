var D = window.D;
var EXAM = new Date("2026-12-13T09:00:00+08:00");
var STARTD = new Date("2026-11-30T00:00:00+08:00");
var EBB=[1,2,4,7,15,30];
var KEY="alv2_v1";
var S = load();

function load(){ try{ var o=JSON.parse(localStorage.getItem(KEY)); if(o&&o.v) return o; }catch(e){} 
  return {v:1, set:{n:15,t:60}, words:{}, days:{}, mocks:[], wrongs:[], t0:today()}; }
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function pad(n){ return n<10? "0"+n : ""+n; }
function today(){ var d=new Date(); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function addDay(s,n){ var p=s.split("-").map(Number); var d=new Date(p[0],p[1]-1,p[2]); d.setDate(d.getDate()+n);
  return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function diffDay(a,b){ var p=a.split("-").map(Number), q=b.split("-").map(Number);
  return Math.round((new Date(q[0],q[1]-1,q[2])-new Date(p[0],p[1]-1,p[2]))/86400000); }
function rnd(seed){ var x=Math.sin(seed*9301+49297)*233280; return x-Math.floor(x); }
function hash(s){ var h=0; for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))%99991; return h; }

var SCHED=[
 {i:1,date:"2026-11-30",w:"一",noon:"写作专项：建议信＋通知各默写 1 遍，再限时写 1 篇",night:"精听 2025.6 听力 Q1—10，背 20 个高频听写词"},
 {i:2,date:"2026-12-01",w:"二",noon:"写作：再背 2 个模板，限时写 2 篇，按格式清单自检",night:"英译汉：三步排除法＋高频词前半"},
 {i:3,date:"2026-12-02",w:"三",noon:"翻译：历年段落限时做 2 段，先写后对",night:"高频词后半＋五个必译点，精听 1 套"},
 {i:4,date:"2026-12-03",w:"四",noon:"阅读：同义替换 25 组＋秒杀四步法，做 2025.6 阅读 Q36—45",night:"阅读错题回炉，手抄同义替换表",paper:"2025.6 阅读"},
 {i:5,date:"2026-12-04",w:"五",noon:"阅读第 2 套（2024.12 Q36—45），精读词形五步法",night:"词形变化：2024.6 / 2023.12 词形题，总结后缀",paper:"2024.12 阅读"},
 {i:6,date:"2026-12-05",w:"六",noon:"匹配四步＋填表，做 2023.12 真题 Q46—55",night:"语法 Q21—30（2023.6），错题按考点归类",paper:"2023.12 / 2023.6"},
 {i:7,date:"2026-12-06",w:"日",noon:"语法第 2 套（2022.12 Q21—35）＋简答 Q56—60",night:"精听；D3—D8 错题只看错因",paper:"2022.12"},
 {i:8,date:"2026-12-07",w:"一",noon:"分项混合：各题型各做一组，找出仍薄弱的 2 项",night:"默写 4 个模板＋翻译骨架句"},
 {i:9,date:"2026-12-08",w:"二",noon:"预测卷（一）整套计时 120′",night:"对答案，只改写作与翻译",paper:"预测卷（一）",mock:1},
 {i:10,date:"2026-12-09",w:"三",noon:"押题卷（一）整套计时 120′",night:"对答案＋错题归因，圈反复错的考点",paper:"押题卷（一）",mock:1},
 {i:11,date:"2026-12-10",w:"四",noon:"2025.12 真题整套计时 120′，练先写作文/翻译",night:"三套卷错题汇总，排最后两天优先级",paper:"2025.12 真题",mock:1},
 {i:12,date:"2026-12-11",w:"五",noon:"只看 D11—D13 错题，重做一遍，不刷新题",night:"五个最有用页速览＋涂卡规范"},
 {i:13,date:"2026-12-12",w:"六",noon:"默写模板＋翻译骨架句；脑内推演考场流程",night:"备齐证件文具，22:30 前睡，不熬夜"},
 {i:14,date:"2026-12-13",w:"日",noon:"考试日：只看动作卡与模板，不翻难题",night:"考完当晚不复盘，先休息"}
];

var TAGW={A:0,机:0,十:1,断:2,"四":3,九:4};
var POOL=[["A","A级核心"],["十","十月新学"],["机","机务航空"],["断","九月中断"],["四","四级补充"],["九","九月已学"]];

function wordPool(){
  var filt=S.wf||"ALL";
  return D.w.filter(function(w){ return filt==="ALL" || w[2]===filt; });
}
function wstate(w){ return S.words[w] || (S.words[w]={st:0,last:"",next:"",wrong:0}); }
function mastered(w){ return wstate(w).st>=5; }

function newToday(){
  var t=today(), rec=dayRec();
  if(rec.nw && rec.nw.length){ return rec.nw; }
  var n=S.set.n||15, pool=wordPool().filter(function(w){ return !S.words[w]; });
  pool.sort(function(a,b){
    var wa=TAGW[a[2]], wb=TAGW[b[2]];
    if(wa===undefined) wa=9; if(wb===undefined) wb=9;
    if(wa!==wb) return wa-wb;
    return rnd(hash(today()+a[0]))-rnd(hash(today()+b[0]));
  });
  rec.nw = pool.slice(0,n).map(function(x){ return x; });
  save();
  return rec.nw;
}
function dueToday(){
  var t=today();
  return wordPool().filter(function(w){ var s=S.words[w]; return s && s.st<5 && s.next && s.next<=t; });
}

function dayRec(){ var t=today(); if(!S.days[t]) S.days[t]={a:0,b:0,c:0,d:0,e:0,ok:0}; return S.days[t]; }
function fiveDone(){ var r=dayRec(); return (r.a&&r.b&&r.c&&r.d&&r.e)?1:0; }
function streak(){
  var n=0, d=today();
  if(!(S.days[d]&&S.days[d].ok)) d=addDay(d,-1);
  while(S.days[d]&&S.days[d].ok){ n++; d=addDay(d,-1); }
  return n;
}

function schedFor(t){ for(var i=0;i<SCHED.length;i++){ if(SCHED[i].date===t) return SCHED[i]; } return null; }

/* ---------- 今日 ---------- */
function renderToday(){
  var t=today(), sc=schedFor(t), r=dayRec();
  document.getElementById("todayTag").textContent = sc? ("D"+sc.i+" · "+sc.date.slice(5)) : "不在冲刺窗口";
  document.getElementById("todayPos").textContent = sc? "周"+sc.w : "";
  document.getElementById("todaySched").innerHTML = sc? 
    '<div class="prow cur"><div class="ph"><span class="d">D'+sc.i+'</span><span>'+sc.date+'（周'+sc.w+'）</span></div>'+
    '<div class="ln"><i>下午</i>'+sc.noon+'</div><div class="ln"><i>晚上</i>'+sc.night+'</div>'+
    (sc.paper? '<div class="pp">纸卷：'+sc.paper+'</div>':'')+'</div>' : '<div class="card muted">今天不在 11-30 至 12-13 的窗口内。</div>';

  var nw=newToday(), du=dueToday();
  var ph=D.ph[ (sc? (sc.i-1) : 0) % D.ph.length ];
  var pa=D.pa[ (sc? (sc.i-1) : 0) % D.pa.length ];
  var gr=D.g[ (sc? (sc.i-1) : 0) % D.g.length ];
  var items=[
    {k:"a",tt:"① 新词 "+nw.length+" 个",sm:nw.slice(0,6).map(function(x){return x[0]}).join(" / ")+(nw.length>6?" …":""),go:"去闯关|word"},
    {k:"b",tt:"② 复习轮 "+du.length+" 个",sm:du.length? "到期的词已排好，答错归零、明天重现":"今天没有到期词（先做新词）",go:"去背|word"},
    {k:"c",tt:"③ 短语 2 条",sm:"<b>"+ph[0]+"</b> "+ph[1]+"；延伸："+D.ph[(sc?sc.i:0)%D.ph.length][0],go:""},
    {k:"d",tt:"④ 句型 1 个",sm:"<b>"+pa[0]+"</b> "+pa[1],go:""},
    {k:"e",tt:"⑤ 语法 1 点",sm:"<b>"+gr.d+"</b> — 看公式与标志词，做 1 道自测",go:"去看|gram"}
  ];
  var html="";
  items.forEach(function(it){
    html+='<div class="task"><span class="mk'+(r[it.k]?" on":"")+'" data-k="'+it.k+'">✓</span><div class="tx">'+
      '<div class="tt">'+it.tt+(it.go? '<span class="go" data-go="'+it.go.split("|")[1]+'">'+it.go.split("|")[0]+' →</span>':"")+'</div>'+
      '<div class="sm">'+it.sm+'</div></div></div>';
  });
  document.getElementById("taskCard").innerHTML=html;
  var mks=document.querySelectorAll("#taskCard .mk");
  for(var i=0;i<mks.length;i++) mks[i].onclick=function(e){ var k=e.target.getAttribute("data-k"); var rr=dayRec(); rr[k]=rr[k]?0:1; save(); renderToday(); };
  var gos=document.querySelectorAll("#taskCard .go");
  for(var j=0;j<gos.length;j++) gos[j].onclick=function(e){ switchTab(e.target.getAttribute("data-go")); };

  var btn=document.getElementById("btnCheck");
  btn.disabled = !fiveDone() || r.ok;
  btn.textContent = r.ok? "今天已打卡 ✓" : (fiveDone()? "确认今日已学完" : "五项未做完，不能打卡");
  document.getElementById("sStreak").textContent=streak();
  document.getElementById("sWord").textContent=Object.keys(S.words).filter(mastered).length;
  document.getElementById("sLeft").textContent=Math.max(0,diffDay(t,"2026-12-13"));
  tickClock();
}

function tickClock(){
  var now=new Date(), ms=EXAM-now;
  var dd=Math.floor(ms/86400000), hh=Math.floor(ms/3600000)%24, mm=Math.floor(ms/60000)%60, ss=Math.floor(ms/1000)%60;
  document.getElementById("cdDays").innerHTML=(ms>0?dd:0)+"<small>天</small>";
  document.getElementById("cdClock").textContent=ms>0?("剩 "+pad(hh)+":"+pad(mm)+":"+pad(ss)):"已开考";
  var pct=Math.max(0,Math.min(100,(now-STARTD)/(EXAM-STARTD)*100));
  document.getElementById("cdBar").style.width=pct.toFixed(1)+"%";
  var hr=now.getHours(), nd=document.getElementById("notice"), cls="", txt="";
  if(ms<=0){ cls="warn"; txt="<b>考试日</b>：只看动作卡和模板。"; }
  else if(hr>=23||hr<6){ cls="warn"; txt="<b>已过 23:00</b>：只用纸笔＋小夜灯，别开新任务。"; }
  else if(hr>=18){ cls="warn"; txt="<b>现在有电</b>：电脑、手机、小夜灯插上充满，23:00 后没得充。"; }
  else { txt="现在是<b>"+(hr<14?"白天":(hr<17?"输出段":"记忆准备"))+"</b>：按今日五项走，别自创计划。"; }
  nd.className="notice "+cls; nd.innerHTML=txt;
}
setInterval(tickClock,1000);

/* ---------- 冲刺 ---------- */
function renderSched(){
  var t=today(), html="";
  SCHED.forEach(function(s){
    var cls="prow";
    if(s.date===t) cls+=" cur"; else if(s.date<t) cls+=" past";
    html+="<div class=\""+cls+"\"><div class=\"ph\"><span class=\"d\">D"+s.i+"</span><span>"+s.date.slice(5)+" 周"+s.w+"</span>"+
      (s.mock? '<span class="chip">整套计时</span>':"")+(s.date<t? '<span class="r">已过</span>':"")+"</span></div>"+
      "<div class=\"ln\"><i>下午</i>"+s.noon+"</div><div class=\"ln\"><i>晚上</i>"+s.night+"</div>"+
      (s.paper? "<div class=\"pp\">纸卷："+s.paper+"</div>":"")+"</div>";
  });
  document.getElementById("schedList").innerHTML=html;
  var rows=[["2026.6 真题","D1","整套计时摸底（你在 11-28 没做，作废）"],
    ["2025.12 真题","D11","压轴整套计时"],
    ["2025.6 / 2024.12","D4—D5","拆成阅读素材，不整套"],
    ["2023.12 / 2023.6 / 2022.12","D6—D7","拆成语法、匹配素材"],
    ["预测卷（一）","D9","模考一"],["押题卷（一）","D10","模考二"],
    ["预测卷（二）/ 押题卷（二）","备用","哪套掉到 55 以下就用它补"]];
  document.getElementById("paperBox").innerHTML=rows.map(function(r){
    return "<div class=\"rec\"><b>"+r[0]+"</b> <span class=\"muted\">"+r[1]+" · "+r[2]+"</span></div>";
  }).join("")+"<div class=\"muted\" style=\"margin-top:8px\">另有旧工作台的 22 套电子真题（2024.12—2013.6），只当对答案与加练，不进主计划。</div>";
}

/* ---------- 背词 ---------- */
function renderWord(){
  var cnt=Object.keys(S.words).filter(function(w){return S.words[w].st>0;});
  var ms=Object.keys(S.words).filter(mastered).length;
  document.getElementById("wProg").textContent=ms+" / "+D.w.length+" 已掌握";
  var chips=POOL.map(function(p){ return "<span class=\"chip"+( (S.wf||"ALL")===p[0]?" on":"")+"\" data-f=\""+p[0]+"\">"+p[1]+"</span>"; }).join("")
    + "<span class=\"chip\" data-f=\"ALL\">全部</span>";
  document.getElementById("wFilter").innerHTML=chips;
  var cs=document.querySelectorAll("#wFilter .chip");
  for(var i=0;i<cs.length;i++) cs[i].onclick=function(e){ S.wf=e.target.getAttribute("data-f"); quiz.w=null; save(); renderWord(); };
  if(!quiz.w){ nextQ(); }
}
var quiz={w:null,ok:false,opts:[]};
function nextQ(){
  var t=today(), due=dueToday(), pool=due.length?due:newToday();
  if(!pool.length){ pool=wordPool().filter(function(w){ return !mastered(w); }); }
  if(!pool.length){ quiz.w=null; renderQ("本组词都掌握了","换筛选或明天再来",[]); return; }
  var pick=pool[Math.floor(rnd(hash(t+pool.length+Math.random()))*pool.length)];
  quiz.w=pick; quiz.ok=false;
  var all=wordPool(), opts=[pick[1]];
  while(opts.length<4 && all.length>3){
    var o=all[Math.floor(Math.random()*all.length)];
    if(o[1]!==pick[1] && opts.indexOf(o[1])<0) opts.push(o[1]);
  }
  opts.sort(function(){ return Math.random()-0.5; });
  quiz.opts=opts;
  renderQ(pick[0], "点一个意思，立刻判分", opts);
}
function renderQ(word,meta,opts){
  document.getElementById("qWord").textContent=word||"—";
  document.getElementById("qMeta").textContent=meta;
  document.getElementById("qOpts").innerHTML=opts.map(function(o,i){ return "<button class=\"opt\" data-i=\""+i+"\">"+o+"</button>"; }).join("");
  var bs=document.querySelectorAll("#qOpts .opt");
  for(var i=0;i<bs.length;i++) bs[i].onclick=function(e){
    if(quiz.ok) return;
    quiz.ok=true;
    var chosen=e.target.textContent, w=quiz.w, s=wstate(w[0]);
    var right = chosen===w[1];
    for(var j=0;j<bs.length;j++){ if(bs[j].textContent===w[1]) bs[j].className="opt ok"; }
    if(!right) e.target.className="opt no";
    if(right){ s.st=Math.min(5,s.st+1); s.next=addDay(today(), EBB[Math.min(s.st,EBB.length-1)]); }
    else { s.st=0; s.wrong++; s.next=addDay(today(),1); }
    s.last=today(); save();
    document.getElementById("qMeta").textContent = right? "对了。已推到 "+s.next+" 再复习" : "错了。归零，明天重现";
  };
}
document.getElementById("btnNext").onclick=function(){ nextQ(); };

/* ---------- 语法 ---------- */
function renderGram(){
  var html="";
  D.g.forEach(function(g,i){
    html+="<details class=\"fold\"><summary>"+(i+1)+". "+g.d+"</summary><div class=\"in\">"+
      g.f.map(function(f){ return "<div>· "+f+"</div>"; }).join("")+
      (g.e? "<div style=\"margin-top:8px\">"+(g.e[0]||"")+"</div>":"")+
      (g.p&&g.p.length? "<div style=\"margin-top:8px\"><b>自测</b>："+g.p[0]+"</div>":"")+
      "</div></details>";
  });
  document.getElementById("gramList").innerHTML=html;
}

/* ---------- 记录 ---------- */
function renderRec(){
  document.getElementById("mDate").value=today();
  document.getElementById("mockCount").textContent=S.mocks.length+" 次";
  document.getElementById("mockList").innerHTML=S.mocks.length? S.mocks.slice().reverse().map(function(m,i){
    return "<div class=\"rec\"><div class=\"h\"><span>"+m.date+"</span><span>"+m.weak+" 最弱</span><span class=\"x\" data-i=\""+(S.mocks.length-1-i)+"\">删</span></div><b>"+m.total+" 分</b></div>";
  }).join("") : "<div class=\"muted\" style=\"margin-top:8px\">还没有模考记录。D9、D10、D11 各该记一次。</div>";
  bindDel("mockList", S.mocks);

  document.getElementById("wrongCount").textContent=S.wrongs.length+" 条";
  document.getElementById("wrongList").innerHTML=S.wrongs.length? S.wrongs.slice().reverse().map(function(r,i){
    return "<div class=\"rec\"><div class=\"h\"><span>"+r.date.slice(5)+"</span><span>"+r.src+"</span><span>"+r.why+"</span><span class=\"x\" data-i=\""+(S.wrongs.length-1-i)+"\">删</span></div>"+r.note+"</div>";
  }).join("") : "<div class=\"muted\" style=\"margin-top:8px\">空的。今天做错的题，今晚写一句进来。</div>";
  bindDel("wrongList", S.wrongs);

  var cells="", d0=today();
  for(var i=13;i>=0;i--){ var d=addDay(d0,-i); var on=S.days[d]&&S.days[d].ok;
    cells+="<div class=\"hc"+(on?" on":"")+"\">"+d.slice(8)+"</div>"; }
  document.getElementById("heat").innerHTML=cells;
  var okc=0; for(var k in S.days){ if(S.days[k].ok) okc++; }
  document.getElementById("heatTag").textContent="累计打卡 "+okc+" 天";
  document.getElementById("setN").value=S.set.n; document.getElementById("setT").value=S.set.t;
}
function bindDel(id, arr){
  var xs=document.querySelectorAll("#"+id+" .x");
  for(var i=0;i<xs.length;i++) xs[i].onclick=function(e){
    var idx=Number(e.target.getAttribute("data-i")); arr.splice(idx,1); save();
    renderRec();
  };
}

document.getElementById("btnCheck").onclick=function(){
  if(!fiveDone()) return; var r=dayRec(); if(r.ok) return;
  r.ok=1; save(); renderToday(); renderRec();
  alert("打卡成功。连续 "+streak()+" 天。");
};
document.getElementById("btnMock").onclick=function(){
  var d=document.getElementById("mDate").value, t=Number(document.getElementById("mTotal").value);
  if(!d||!t){ alert("日期和总分都要填"); return; }
  S.mocks.push({date:d,total:t,weak:document.getElementById("mWeak").value}); save();
  document.getElementById("mTotal").value=""; renderRec();
};
document.getElementById("btnWrong").onclick=function(){
  var src=document.getElementById("wSrc").value.trim(), note=document.getElementById("wNote").value.trim();
  if(!src&&!note){ alert("至少写题号或一句话"); return; }
  S.wrongs.push({date:today(),src:src||"—",why:document.getElementById("wWhy").value,note:note}); save();
  document.getElementById("wSrc").value=""; document.getElementById("wNote").value=""; renderRec();
};
document.getElementById("btnSet").onclick=function(){
  var n=Number(document.getElementById("setN").value), t=Number(document.getElementById("setT").value);
  if(n>=10&&n<=30) S.set.n=n; if(t>=60&&t<=85) S.set.t=t; save(); renderRec(); renderToday(); alert("已保存");
};
document.getElementById("btnExport").onclick=function(){
  var txt=JSON.stringify(S); if(navigator.clipboard){
    navigator.clipboard.writeText(txt).then(function(){ alert("备份已复制，粘到备忘录或发给自己。"); });
  } else { window.prompt("复制这段：", txt); }
};
document.getElementById("btnImport").onclick=function(){
  var txt=window.prompt("粘贴备份内容："); if(!txt) return;
  try{ var o=JSON.parse(txt); if(!o.words) throw 0; S=o; save(); boot(); alert("已恢复"); }catch(e){ alert("这段不是有效备份"); }
};
document.getElementById("btnReset").onclick=function(){
  if(confirm("清空本机所有进度？建议先复制备份。")){ S={v:1,set:{n:15,t:60},words:{},days:{},mocks:[],wrongs:[],t0:today()}; save(); boot(); }
};

/* ---------- 计时 ---------- */
var tmId=null, tmLeft=1800;
var PH=[[0,"0—5 分钟：认卷，只找五个部分的起始页码"],[5,"5—20 分钟：听力 Section A 5 题，音频只放一遍"],
        [20,"20—28 分钟：对答案，每题写一句错因"],[28,"28—30 分钟：写下明天第一步，合书"]];
function openTm(){
  document.getElementById("mask").classList.add("on"); tmLeft=1800;
  document.getElementById("tmBig").textContent="30:00"; document.getElementById("tmBar").style.width="0%";
  document.getElementById("tmPhase").textContent=PH[0][1];
  clearInterval(tmId);
  tmId=setInterval(function(){
    tmLeft--;
    if(tmLeft<=0){ clearInterval(tmId); document.getElementById("tmBig").textContent="00:00";
      document.getElementById("tmPhase").textContent="时间到。打勾，合书，今天到此为止。"; return; }
    document.getElementById("tmBig").textContent=pad(Math.floor(tmLeft/60))+":"+pad(tmLeft%60);
    document.getElementById("tmBar").style.width=((1800-tmLeft)/1800*100).toFixed(1)+"%";
    var t=PH[0][1]; for(var i=0;i<PH.length;i++){ if(1800-tmLeft>=PH[i][0]*60) t=PH[i][1]; }
    document.getElementById("tmPhase").textContent=t;
  },1000);
}
document.getElementById("btn30").onclick=openTm;
document.getElementById("tmStop").onclick=function(){ clearInterval(tmId); document.getElementById("mask").classList.remove("on"); };

/* ---------- 页签 ---------- */
var TABS=["today","sprint","word","gram","rec"];
function switchTab(t){
  for(var i=0;i<TABS.length;i++){ document.getElementById("t-"+TABS[i]).hidden=(TABS[i]!==t); }
  var bs=document.querySelectorAll(".nav button");
  for(var j=0;j<bs.length;j++){ bs[j].classList.toggle("on", bs[j].getAttribute("data-t")===t); }
  if(t==="sprint") renderSched(); if(t==="word") renderWord(); if(t==="gram") renderGram(); if(t==="rec") renderRec();
  window.scrollTo({top:0,behavior:"smooth"});
}
var nb=document.querySelectorAll(".nav button");
for(var i=0;i<nb.length;i++) nb[i].onclick=function(e){ switchTab(e.currentTarget.getAttribute("data-t")); };

function boot(){ renderToday(); renderSched(); renderRender(); }
function renderRender(){ renderWord(); renderGram(); renderRec(); }
boot();
