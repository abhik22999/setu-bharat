/* SETU Bharat concept prototype · Team Nexus · HDFC Life Aspire 3.0
   Static, no backend, no data leaves the device. All people and numbers are fictional. */
(function(){
"use strict";

/* ---------- storage (safe) ---------- */
const store={get(k,d){try{const v=localStorage.getItem("setu_"+k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem("setu_"+k,v)}catch(e){}}};

/* ---------- state ---------- */
const S={
  lang:store.get("lang","en"),
  themePref:store.get("themepref","auto"),theme:"light",
  size:store.get("size","std"),voice:store.get("voice","0")==="1",
  view:(location.hash||"").slice(1),entered:false,p:{step:0,role:null},
  persona:"ramesh",
  j:null,          // journey for current persona
  lead:"ramesh",
  lite:{checks:[true,true,false],choice:false},
  claim:0,menu:false,edit:null,guide:store.get("guide","1")==="1"
};
const PERSONAS={
  ramesh:{name:"Abhay",place:"Jalgaon",type:"Salaried",color:"#0b3b78",nominee:"Sunita",
    inp:{age:34,income:8,dep:3,exp:34000,years:15,loans:25,goals:20,sav:10},
    covers:[{k:"c_term",amt:13,st:"verified"},{k:"c_pmjjby",amt:2,st:"pending"},{k:"c_employer",amt:10,st:"conditional"},{k:"c_pmsby",amt:2,st:"notlife"}]},
  imran:{name:"Imran",place:"Indore",type:"Self-employed",color:"#7a3db8",nominee:"Shabana",
    inp:{age:39,income:9,dep:4,exp:37500,years:16,loans:25,goals:20,sav:15},
    covers:[{k:"c_term",amt:8,st:"verified"},{k:"c_pmjjby",amt:2,st:"pending"},{k:"c_pmsby",amt:2,st:"notlife"}]},
  neha:{name:"Neha",place:"Lucknow",type:"First job",color:"#1f8a4c",nominee:"Asha",
    inp:{age:27,income:6,dep:2,exp:20000,years:12,loans:4,goals:0,sav:2},
    covers:[{k:"c_employer",amt:5,st:"conditional"},{k:"c_pmsby",amt:2,st:"notlife"}]}
};
function newJourney(p){
  const P=PERSONAS[p];
  return {persona:p,step:0,consent:false,inp:Object.assign({},P.inp),covers:P.covers.map(c=>Object.assign({},c)),
    choice:null,eb:{sel:null,result:null,tries:0,cleared:false,text:""},voice:false,issued:false,notnow:false,nomineeSent:false,events:[]};
}
S.j=newJourney("ramesh");

/* ---------- i18n ---------- */
const L=()=>window.STR[S.lang]||window.STR.en;
function t(k,vars){let s=(L()[k]!==undefined?L()[k]:(window.STR.en[k]!==undefined?window.STR.en[k]:k));if(vars)for(const v in vars)s=s.split("{"+v+"}").join(vars[v]);return s}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const rs=n=>"₹"+Math.round(n).toLocaleString("en-IN");
const fl=n=>"₹"+(Math.round(n*10)/10).toLocaleString("en-IN")+" "+t("lakh");

/* ---------- icons ---------- */
const I={
 home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
 wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h.01"/>',
 pencil:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
 down:'<path d="M6 9l6 6 6-6"/>',
 book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>',
 coins:'<circle cx="9" cy="9" r="6"/><path d="M15.5 9.5a6 6 0 1 1-6 6"/>',
 hand:'<path d="M9 11V5a2 2 0 0 1 4 0v6M13 10V4a2 2 0 0 1 4 0v8M9 11a2 2 0 0 0-4 0v2a8 8 0 0 0 8 8h1a7 7 0 0 0 7-7v-3a2 2 0 0 0-4 0"/>',
 globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
 swap:'<path d="M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/>',
 chev:'<path d="M9 18l6-6-6-6"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 flag:'<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
 msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
 layers:'<path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
 user:'<path d="M20 21a8 8 0 1 0-16 0"/><circle cx="12" cy="7" r="4"/>',
 brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>',
 chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
 leaf:'<path d="M11 20A7 7 0 0 1 4 13c0-6 7-10 16-10 0 9-4 16-10 16"/><path d="M4 20c4-4 7-6 11-8"/>',
 heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
 check:'<path d="M20 6L9 17l-5-5"/>',
 x:'<path d="M18 6L6 18M6 6l12 12"/>',
 shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
 alert:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
 vol:'<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
 mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3"/>',
 bank:'<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>',
 doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
 phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
 cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
 spark:'<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/>'
};
const ic=(n,extra="")=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${I[n]}</svg>`;

/* ---------- engine (same formula as the deck) ---------- */
const RATE=[[18,88],[25,92],[30,105],[35,130],[40,184],[45,247],[50,345],[55,470],[60,640]]; // ₹ per ₹1 lakh a year, non-smoker, cover to 60 (indicative, from public C2P quotes)
function ratePerLakh(age){for(let i=0;i<RATE.length-1;i++){const[a1,r1]=RATE[i],[a2,r2]=RATE[i+1];if(age<=a2)return r1+(r2-r1)*Math.max(0,age-a1)/(a2-a1)}return 640}
function pv(annual,years,r=0.06){return annual*(1-Math.pow(1+r,-years))/r}
function model(j){
  const i=j.inp, annual=i.exp*12/1e5, pvExp=pv(annual,i.years);
  const required=Math.max(0,Math.round(i.loans+pvExp+i.goals-i.sav));
  const verified=j.covers.filter(c=>c.st==="verified").reduce((a,c)=>a+c.amt,0);
  const believed=j.covers.reduce((a,c)=>a+c.amt,0);
  const gap=Math.max(0,required-verified);
  const score=required?Math.min(100,Math.round(verified/required*100)):100;
  return {annual,pvExp,required,verified,believed,gap,score};
}
function premium(age,sa,to65){const a=ratePerLakh(age)*sa*(to65?1.32:1);return{annual:a,monthly:Math.round(a*1.04/12/10)*10}}
function options(j){
  const m=model(j),inc=j.inp.income*1e5,out=[];
  if(m.gap<=0||j.inp.age>60)return{m,list:out};
  const mk=(id,sa,to65,title,desc)=>{const p=premium(j.inp.age,sa,to65),ratio=p.annual/inc;
    if(ratio>0.10)return; out.push({id,sa,to65,title,desc,p,ratio,afford:ratio<=0.06?"ok":"stretch",after:Math.min(100,Math.round((m.verified+sa)/m.required*100))})};
  const full=Math.max(10,Math.ceil(m.gap/5)*5);
  mk("full",full,false,"opt_full","opt_full_d");
  if(j.inp.age<=55)mk("long",full,true,"opt_long","opt_long_d");
  const small=Math.max(10,Math.round(m.gap*0.6/5)*5);
  if(small<full)mk("small",small,false,"opt_small","opt_small_d");
  return{m,list:out};
}
const scoreColor=s=>s>=80?"var(--green)":s>=40?"var(--amber)":"var(--red)";

/* ---------- voice ---------- */
function speak(text){
  const lg=window.LANGS.find(l=>l.code===S.lang);
  if(!("speechSynthesis" in window)){toast(t("voice_na"));return}
  const vs=speechSynthesis.getVoices();const v=vs.find(x=>x.lang&&x.lang.replace("_","-").toLowerCase().startsWith(lg.code))||null;
  if(!v&&S.lang!=="en"){toast(t("voice_na"));return}
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lg.bcp;if(v)u.voice=v;u.rate=.95;speechSynthesis.speak(u);
}
if("speechSynthesis" in window){speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{}}
function listen(cb){
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!R){toast(t("voice_na"));return}
  const lg=window.LANGS.find(l=>l.code===S.lang);const r=new R();r.lang=lg.bcp;r.interimResults=false;
  r.onresult=e=>cb(e.results[0][0].transcript);r.onerror=()=>toast(t("voice_na"));
  try{r.start();toast("🎙️ …")}catch(e){toast(t("voice_na"))}
}

/* ---------- explain-back check (demo rules; production uses an AI model locked to approved wording) ---------- */
function gradeOwnWords(txt){
  const s=(txt||"").toLowerCase();
  const wrong=["money back","get back","refund","return my","returns my","all my money","वापस","परत","ফেরত","திரும்ப","తిరిగి","ಹಿಂದ","પાછ","തിരികെ","ਵਾਪਸ","ଫେରି"];
  const right=["die","death","only if","nothing","no return","family","मृत्यु","मौत","सिर्फ़","सिर्फ","केवल","परिवार","कुटुंब","फक्त","मृत्यू","নমিনি","মৃত্যু","পরিবার","இறந்","குடும்ப","మరణ","కుటుంబ","ಮರಣ","ಕುಟುಂಬ","મૃત્યુ","પરિવાર","മരിച്ച","കുടുംബ","ਮੌਤ","ਪਰਿਵਾਰ","ମୃତ୍ୟୁ","ପରିବାର"];
  const neg=/\b(no|not|never)\b|नहीं|नाही|না|இல்லை|లేదు|ಇಲ್ಲ|ના|ഇല്ല|ਨਹੀਂ|ନା/;
  if(wrong.some(w=>s.includes(w))&&!neg.test(s))return"wrong";
  if(right.some(w=>s.includes(w))||neg.test(s))return"ok";
  return"unsure";
}

/* ---------- toast ---------- */
let tt;function toast(m){const el=document.getElementById("toast");el.textContent=m;el.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>el.classList.remove("show"),2600)}

/* ---------- chrome ---------- */
function setFont(){const lg=window.LANGS.find(l=>l.code===S.lang);const link=document.getElementById("scriptfont");
  link.href=lg&&lg.font?`https://fonts.googleapis.com/css2?family=${lg.font}:wght@400;600;700&display=swap`:"";
  document.body.style.fontFamily=lg&&lg.font?`"Poppins","${lg.font.replace(/\+/g," ")}","Noto Sans",system-ui,sans-serif`:"";}
/* ---------- roles and sections ---------- */
const ROLES=[
 {id:"customer",icon:"user",grp:1,desc:"r_customer"},
 {id:"rural",icon:"leaf",grp:1,desc:"r_rural"},
 {id:"nominee",icon:"heart",grp:1,desc:"r_nominee"},
 {id:"advisor",icon:"brief",grp:2,d:"Copilot for agents and bank RMs: warm leads, Fair-Sale Guard"},
 {id:"leader",icon:"chart",grp:2,d:"Pilot dashboard, Gate 2 and the AI Trust Report"},
 {id:"about",icon:"layers",grp:2,d:"For judges and partners: architecture and what is real"}];
const roleDesc=r=>r.desc?t(r.desc):r.d;
// [label, icon, target index, show on mobile bar]
const SECS={
 customer:()=>[[t("nav_customer"),"shield",0,1],["Insights","chart",1,1],["Live engine","target",2,0],["Explore","spark",3,1]],
 rural:()=>[[t("nav_rural"),"leaf",0,1],["Economics","chart",1,1]],
 nominee:()=>[[t("nav_nominee"),"heart",0,1],["Service promise","flag",1,1]],
 advisor:()=>[["Lead queue","users",0,1],["Household","user",1,1],["Why this plan","list",2,0],["Fair-Sale","shield",3,1],["Objections","msg",4,0],["Next action","spark",5,1]],
 leader:()=>[["Overview","target",0,1],["Outcomes by arm","chart",1,1],["Gate 2","flag",2,1],["AI Trust","shield",3,1],["Scale","layers",4,0]],
 about:()=>[["Design rule","spark",0,1],["Architecture","layers",1,1],["Real vs simulated","list",2,1],["Privacy","lock",3,1]]};
const VIEWS=ROLES.map(r=>r.id);
const LOGO=`<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#0b3b78"/><rect x="1" y="1" width="62" height="62" rx="15" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2"/><path d="M10 42c8-16 36-16 44 0" fill="none" stroke="#e9b949" stroke-width="5.5" stroke-linecap="round"/><path d="M18 42v-8M32 42V28M46 42v-8" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M8 46h48" stroke="#e3262e" stroke-width="5" stroke-linecap="round"/></svg>`;

function seg(act,cur,opts){return `<div class="seg">${opts.map(([v,l,i])=>`<button class="${cur===v?"on":""}" data-act="${act}" data-v="${v}">${i?ic(i):""}${esc(l)}</button>`).join("")}</div>`}
function settingsHTML(){
  return `<div class="set"><div class="setl">${ic("globe")}${esc(t("p_lang"))}</div>
   <select class="sel" data-langsel aria-label="Language">${window.LANGS.map(l=>`<option value="${l.code}" ${l.code===S.lang?"selected":""}>${l.native}${l.code!=="en"?" · "+l.name:""}</option>`).join("")}</select></div>
  <div class="set"><div class="setl">${ic("sun")}${esc(t("p_theme"))}</div>${seg("setth",S.themePref,[["light",t("th_light")],["dark",t("th_dark")],["auto",t("th_auto")]])}</div>
  <div class="set"><div class="setl">${ic("doc")}${esc(t("p_size"))}</div>${seg("setsz",S.size,[["std",t("sz_std")],["lg",t("sz_lg")]])}</div>
  <div class="set row between" data-act="voicetog" style="cursor:pointer"><div class="setl" style="margin:0">${ic("vol")}${esc(t("p_voice"))}</div><span class="toggle ${S.voice?"on":""}"></span></div>`;
}

/* ---------- portal ---------- */
function renderPortal(){
  const st=S.p.step,sel=S.p.role;
  const dots=`<div class="pdots">${[0,1,2].map(i=>`<i class="${i<=st?"on":""}"></i>`).join("")}</div><div class="pstep">${esc(t("step_of",{n:st+1}))}</div>`;
  let body="";
  if(st===0){
    const card=r=>`<button class="rolecard ${sel===r.id?"on":""}" data-role="${r.id}"><span class="rico">${ic(r.icon)}</span><span class="rtx"><b>${esc(t("nav_"+r.id))}</b><small>${esc(roleDesc(r))}</small></span><span class="rch">${ic("chev")}</span></button>`;
    body=`<h1 class="ph">${esc(t("p_who"))}</h1>
     <div class="pgrp">${esc(t("p_g1"))}</div><div class="rolegrid">${ROLES.filter(r=>r.grp===1).map(card).join("")}</div>
     <div class="pgrp">${esc(t("p_g2"))}</div><div class="rolegrid">${ROLES.filter(r=>r.grp===2).map(card).join("")}</div>`;
  }else if(st===1){
    body=`<h1 class="ph">${esc(t("p_lang"))}</h1><p class="muted small" style="margin:0 0 14px">${esc(t("p_lang_note"))}${["advisor","leader","about"].includes(sel)?" Staff screens are in English; customer screens follow this language.":""}</p>
     <div class="plang">${window.LANGS.map(l=>`<button class="${S.lang===l.code?"on":""}" data-plang="${l.code}"><b>${l.native}</b><small>${l.name}</small>${S.lang===l.code?`<span class="tick">${ic("check")}</span>`:""}</button>`).join("")}</div>`;
  }else{
    const r=ROLES.find(x=>x.id===sel)||ROLES[0];
    body=`<h1 class="ph">${esc(t("p_prefs"))}</h1>
     <div class="psum"><span class="rico">${ic(r.icon)}</span><div><b>${esc(t("nav_"+r.id))}</b><small>${esc((window.LANGS.find(l=>l.code===S.lang)||{}).native||"")}</small></div><button class="btn ghost" data-act="p-goto" data-v="0">${esc(t("switch_role"))}</button></div>
     <div class="pset">${settingsHTML().replace(/<div class="set"><div class="setl">[\s\S]*?<\/select><\/div>/,"")}</div>`;
  }
  const foot=`<div class="pfoot">${st>0?`<button class="btn sec" data-act="p-back">${ic("back")}${esc(t("back"))}</button>`:"<span></span>"}
    ${st<2?`<button class="btn nav" data-act="p-next" ${st===0&&!sel?"disabled":""}>${esc(t("p_continue"))}${ic("arrow")}</button>`:`<button class="btn pri glow" data-act="p-enter">${esc(t("p_enter"))}${ic("arrow")}</button>`}</div>`;
  return `<section class="hero"><div class="hero-in">
     <div class="hbrand">${LOGO}<div><b>SETU Bharat</b><small>${esc(t("app_tag"))}</small></div></div>
     <div class="hcopy"><div class="eyebrow">HDFC Life Aspire 3.0 · Team Nexus</div><h2>${esc(t("welcome_title"))}</h2><p>${esc(t("welcome_body"))}</p></div>
     <div class="hstats"><div><b>11</b><span>Indian languages</span></div><div><b>6</b><span>stakeholder views</span></div><div><b>0</b><span>data leaves your device</span></div></div>
     <div class="hfoot">${ic("info")}<span>${esc(t("disclaimer"))}</span></div></div></section>
   <section class="ppanel"><div class="ppanel-in"><div class="ptop">${dots}</div><div class="pbody">${body}</div>${foot}</div></section>`;
}

/* ---------- shell ---------- */
function shellChrome(){
  const r=ROLES.find(x=>x.id===S.view)||ROLES[0];
  const menu=S.menu?`<div class="rmenu" role="menu">${ROLES.map(x=>`<button role="menuitem" class="${x.id===S.view?"on":""}" data-view="${x.id}"><span class="rico sm">${ic(x.icon)}</span><span><b>${esc(t("nav_"+x.id))}</b><small>${esc(roleDesc(x))}</small></span></button>`).join("")}<button class="rback" data-act="portal">${ic("swap")}${esc(t("switch_role"))}: back to start</button></div>`:"";
  document.getElementById("sidebar").innerHTML="";
  document.getElementById("appbar").innerHTML=`<div class="tb">
   <button class="tbrand" data-act="portal" aria-label="SETU Bharat home">${LOGO}<span><b>SETU Bharat</b><small>${esc(t("app_tag"))}</small></span></button>
   <div class="tbrole"><button class="rolebtn" data-act="rolemenu" aria-haspopup="menu" aria-expanded="${S.menu}"><span class="rico sm">${ic(r.icon)}</span><span class="rl"><small>Viewing as</small><b>${esc(t("nav_"+r.id))}</b></span>${ic("down")}</button>${menu}</div>
   <div class="tbsp"></div>
   <span class="chip info tbchip">${ic("info")}Concept prototype · fictional data</span>
   <select class="sel tblang" data-langsel aria-label="Language">${window.LANGS.map(l=>`<option value="${l.code}" ${l.code===S.lang?"selected":""}>${l.native}</option>`).join("")}</select>
   <button class="iconbtn tbglobe" data-act="open-sheet" aria-label="${esc(t("settings"))}">${ic("gear")}</button>
   <button class="iconbtn" data-act="theme" aria-label="Switch light or dark mode">${ic(S.theme==="dark"?"sun":"moon")}</button></div>`;
  document.getElementById("bottomnav").innerHTML="";
  const sh=document.getElementById("sheet");
  sh.innerHTML=`<div class="grab"></div><div class="row between" style="margin-bottom:10px"><h3 style="margin:0">${esc(t("settings"))}</h3><button class="iconbtn sm" data-act="close-sheet" aria-label="Close">${ic("x")}</button></div>${settingsHTML()}
   <button class="btn sec block" data-act="portal" style="margin-top:6px">${ic("swap")}${esc(t("switch_role"))}</button>`;
}
function secTargets(){return [...document.querySelectorAll("#app .phone, #app .card")].filter(el=>!el.parentElement.closest(".card,.phone"))}
function spy(){const tg=secTargets();if(!tg.length)return;const secs=SECS[S.view]?SECS[S.view]():[];let cur=0;
  secs.forEach(([,,idx],k)=>{const el=tg[idx];if(el&&el.getBoundingClientRect().top<(innerWidth<1024?90:130))cur=k});
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=secs.length-1;
  document.querySelectorAll("[data-sec]").forEach(b=>b.classList.toggle("on",+b.dataset.sec===cur));}
function applyPrefs(){
  S.theme=S.themePref==="auto"?((window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"):S.themePref;
  const h=document.documentElement;h.lang=S.lang;h.dataset.theme=S.theme;h.dataset.size=S.size;
  const mc=document.querySelector('meta[name=theme-color]');if(mc)mc.content=S.theme==="dark"?"#070b14":"#061a3a";
  setFont();
}

/* ---------- CUSTOMER ---------- */
const STEPS=["step1","step2","step3","step4","step5","step6","step7"];
function gauge(score,size=220,label){size=Math.max(size,190);
  const L=Math.PI*90;
  return `<div class="sarch" style="width:${size}px"><svg viewBox="0 0 220 128" aria-label="Suraksha Score ${score}%"><path class="trk" d="M20 112 A90 90 0 0 1 200 112"/><path class="arc" d="M20 112 A90 90 0 0 1 200 112" stroke="${scoreColor(score)}" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-off="${L*(1-score/100)}"/><path class="deck" d="M6 120 H214"/></svg><div class="val"><b data-count="${score}">0%</b>${label?`<span>${label}</span>`:""}</div></div>`;
}
function realityBar(m){
  const mx=Math.max(m.required,m.believed,1),pc=v=>Math.min(100,v/mx*100);
  return `<div class="reality"><div class="rtrack"><i class="rbel" style="width:${pc(m.believed)}%"></i><i class="rver" style="width:${pc(m.verified)}%"></i><i class="rneed" style="left:${pc(m.required)}%"></i></div>
  <div class="rlegend"><span><i class="k ver"></i>${esc(t("verified"))} <b>${fl(m.verified)}</b></span><span><i class="k bel"></i>${esc(t("believed"))} <b>${fl(m.believed)}</b></span><span><i class="k need"></i>${esc(t("need"))} <b>${fl(m.required)}</b></span></div></div>`;
}
function archArt(){return `<svg class="art" viewBox="0 0 320 120" aria-hidden="true"><path d="M30 104 A150 150 0 0 1 290 104" fill="none" stroke="#f2b231" stroke-width="12" stroke-linecap="round"/><path d="M14 110H306" stroke="#0a2756" stroke-width="6" stroke-linecap="round"/><path d="M88 110V84M160 110V72M232 110V84" stroke="#0a2756" stroke-width="5" stroke-linecap="round" opacity=".35"/><g fill="#0a2756"><circle cx="132" cy="70" r="9"/><rect x="122" y="80" width="20" height="26" rx="9"/><circle cx="188" cy="70" r="9"/><rect x="178" y="80" width="20" height="26" rx="9"/></g><g fill="#e3262e"><circle cx="160" cy="82" r="7"/><rect x="152" y="90" width="16" height="16" rx="7"/></g></svg>`}
function phoneHead(){
  const j=S.j;
  const prog=j.step===0?"":`<div class="progress">${STEPS.map((s,i)=>`<i class="${i<j.step?"on":""}"></i>`).join("")}</div><div class="steplabel">${j.step}/7 · ${esc(t(STEPS[j.step-1]))}</div>`;
  return `<div class="phone-head"><div class="row between"><div class="row">${ic("shield",'style="width:20px;height:20px"')}<b>SETU Bharat</b></div><button class="listen" data-act="listen">${ic("vol")}${esc(t("listen"))}</button></div>${prog}</div>`;
}
function custBody(){
  const j=S.j,P=PERSONAS[j.persona],m=model(j);
  switch(j.step){
  case 0: return `
    ${archArt()}
    <h1>${esc(t("welcome_title"))}</h1><p class="muted">${esc(t("welcome_body"))}</p>
    <div class="lbl2">${esc(t("try_as"))}</div>
    <div class="pcards">${Object.entries(PERSONAS).map(([k,p])=>`<button class="pcard ${j.persona===k?"on":""}" data-persona="${k}"><span class="av" style="background:${p.color}">${p.name[0]}</span><span><b>${p.name}</b><small>${p.place} · ${p.type}</small></span></button>`).join("")}</div>
    <button class="langchip" data-act="langpick">${ic("globe")}<span>${esc(t("choose_lang"))}</span><b>${(window.LANGS.find(l=>l.code===S.lang)||{}).native}</b>${ic("chev")}</button>
    <div class="consent ${j.consent?"on":""}" data-act="consent" role="switch" aria-checked="${j.consent}"><span class="toggle ${j.consent?"on":""}"></span><span>${esc(t("consent_label"))}<br><span class="small muted">${esc(t("consent_note"))}</span></span></div>
    <div class="foot"><button class="btn pri block" data-act="next" ${j.consent?"":"disabled"}>${esc(t("start"))}${ic("arrow")}</button></div>`;
  case 1:{const i=j.inp;
    const F=[["age","user",21,60,1,v=>v],["income","wallet",2,50,0.5,v=>fl(v)],["dep","users",0,6,1,v=>v],["exp","home",5000,150000,1000,v=>rs(v)],["years","cal",5,30,1,v=>v],["loans","bank",0,200,1,v=>fl(v)],["goals","book",0,100,1,v=>fl(v)],["sav","coins",0,100,1,v=>fl(v)]];
    const lab={dep:"dependants",exp:"expenses",sav:"savings"};
    return `<div class="who"><span class="av" style="background:${P.color}">${P.name[0]}</span><span><b>${P.name}</b><small>${P.place} · ${P.type}</small></span></div>
    <h2>${esc(t("step1"))}</h2><p class="small muted">${esc(t("prefilled"))}</p>
    <div class="facts">${F.map(([k,icn,mn,mx,st,fmt])=>{const L2=t(lab[k]||k),open=S.edit===k;return `<div class="fact ${open?"open":""}"><button class="frow" data-act="editrow" data-k="${k}">${ic(icn)}<span>${esc(L2)}</span><b>${fmt(i[k])}</b><em>${open?esc(t("done")):esc(t("edit"))}</em></button>${open?`<div class="field"><label class="sr">${esc(L2)}<b>${fmt(i[k])}</b></label><input type="range" min="${mn}" max="${mx}" step="${st}" value="${i[k]}" data-inp="${k}" aria-label="${esc(L2)}"></div>`:""}</div>`}).join("")}</div>
    ${navBtns()}`;}
  case 2:{const row=c=>{const st={verified:["ok","check",t("verified")],pending:["warn","alert",t("pending")],conditional:["warn","alert",t("conditional")],notlife:["bad","x",t("not_life")]}[c.st];
      const note=c.k==="c_employer"?t("cond_note"):c.k==="c_pmsby"?t("pmsby_note"):(c.k==="c_pmjjby"&&c.st==="verified")?t("verified_ok"):"";
      return `<div class="cover ${c.st!=="verified"?"x":""}"><div class="ico" style="background:var(--chip-${st[0]==="ok"?"ok":st[0]==="warn"?"warn":"bad"})">${ic(c.k==="c_term"?"shield":c.k==="c_employer"?"brief":c.k==="c_pmjjby"?"bank":"alert")}</div><div style="flex:1"><div class="row between"><b>${esc(t(c.k))}</b><span class="amt">${fl(c.amt)}</span></div><span class="chip ${st[0]}">${ic(st[1])}${esc(st[2])}</span>${note?`<p>${esc(note)}</p>`:""}
      ${c.k==="c_pmjjby"&&c.st==="pending"?`<button class="btn sec" style="margin-top:8px;padding:8px 12px;font-size:13px" data-act="verify">${ic("bank")}${esc(t("verify_btn"))}</button>`:""}</div></div>`};
    return `<h2>${esc(t("step2"))}</h2>${realityBar(m)}
    ${j.covers.map(row).join("")}${navBtns()}`;}
  case 3: return `<h2>${esc(t("step3"))}</h2>${gauge(m.score,240,"")}
    <p class="small muted" style="text-align:center;margin:2px 0 12px">${esc(t("score_caption"))}</p>${realityBar(m)}
    <div class="trio"><div><b>${fl(m.required)}</b><span>${esc(t("need"))}</span></div><div><b>${fl(m.verified)}</b><span>${esc(t("have"))}</span></div><div class="gapc"><b>${fl(m.gap)}</b><span>${esc(t("gap"))}</span></div></div>
    <details class="calc"><summary>${esc(t("how_calc"))}</summary>${waterfall(j,m)}</details>
    <p class="small muted" style="margin-top:10px">${esc(t("benchmark"))}</p>${navBtns()}`;
  case 4:{const o=options(j);let body="";
    if(o.m.gap<=0) body=`<div class="callout ok">${ic("check")}<span>${esc(t("well_covered"))}</span></div>`;
    else if(!o.list.length) body=`<div class="callout warn">${ic("alert")}<span>${esc(t("none_fit"))}</span></div>`;
    else body=o.list.map(p=>`<div class="plan ${j.choice===p.id?"on":""}" data-plan="${p.id}" role="button" tabindex="0"><div class="row between"><b>${esc(t(p.title))} · ${fl(p.sa)}</b><span class="chip ${p.afford==="ok"?"ok":"warn"}">${esc(p.afford==="ok"?t("afford_ok"):t("afford_stretch"))}</span></div>
      <div class="small muted">${esc(t(p.desc))}</div><div class="row between" style="margin-top:6px"><div class="price">${rs(p.p.monthly)} <small>${esc(t("per_month"))}</small></div><div class="small" style="text-align:right">${esc(t("score_after"))}<br><b style="color:${scoreColor(p.after)}">${p.after}%</b></div></div><div class="minibar"><i style="width:${p.after}%;background:${scoreColor(p.after)}"></i></div></div>`).join("")+`<p class="small muted">${esc(t("indicative"))}</p>`;
    return `<h2>${esc(t("step4"))}</h2>${body}
    <div class="foot"><button class="btn sec" data-act="back">${ic("back")}${esc(t("back"))}</button><button class="btn pri" data-act="next" ${j.choice?"":"disabled"}>${esc(t("choose"))}</button></div>
    <button class="btn ghost block" data-act="notnow" style="margin-top:6px">${esc(t("not_now"))}</button>`;}
  case 5:{const e=j.eb;const res=e.result?`<div class="callout ${e.result==="ok"?"ok":"warn"}" style="margin-top:10px">${ic(e.result==="ok"?"check":"alert")}<span>${esc(t(e.result==="ok"?"eb_ok":e.result==="wrong"?"eb_wrong":"eb_unsure"))}</span></div>
      ${e.result!=="ok"&&!e.cleared?`<button class="btn sec block" style="margin-top:8px" data-act="advisor-clarify">${ic("users")}Advisor explained it (simulated)</button>`:""}`:"";
    return `<h2>${esc(t("step5"))}</h2><p class="small muted">${esc(t("eb_intro"))}</p>
    <div class="callout info" style="margin:10px 0">${ic("spark")}<b>${esc(t("eb_q"))}</b></div>
    ${["eb_a1","eb_a2","eb_a3"].map((k,i)=>`<button class="choice ${e.sel===i?"on":""}" data-eb="${i}">${esc(t(k))}</button>`).join("")}
    <div class="small muted" style="margin-top:8px">${esc(t("own_words"))}</div>
    <div class="ownwords"><input id="ownw" value="${esc(e.text)}" placeholder="…"><button class="btn sec" data-act="mic" aria-label="${esc(t("speak"))}" style="padding:10px">${ic("mic")}</button><button class="btn nav" data-act="grade" style="padding:10px 14px">${esc(t("check"))}</button></div>
    ${res}${navBtns(!(e.result==="ok"||e.cleared))}`;}
  case 6:{const ch=options(j).list.find(p=>p.id===j.choice);const after=ch?ch.after:m.score;
    return `<h2>${esc(t("step6"))}</h2>
    <button class="btn ${j.voice?"sec":"pri"} block" data-act="voice" ${j.voice?"disabled":""}>${ic("mic")}${esc(t("consent_rec"))}</button>
    ${j.voice?`<div class="callout ok" style="margin-top:10px">${ic("check")}<span>${esc(t("consent_done"))}</span></div>`:""}
    ${j.voice?`<div class="callout info" style="margin-top:10px">${ic("doc")}<span>${esc(t("issue"))}</span></div>${gauge(after,200,"")}<p class="small muted" style="text-align:center;margin-top:-4px">${esc(t("score_now"))}</p>
      <button class="btn sec block" data-act="nominee" ${j.nomineeSent?"disabled":""}>${ic("heart")}${esc(t("nominee_invite"))}</button>${j.nomineeSent?`<div class="callout ok" style="margin-top:10px">${ic("check")}<span>${esc(t("nominee_sent"))}</span></div>`:""}`:""}
    ${navBtns(!j.voice)}`;}
  case 7:{
    return `<div class="kicker">${P.name} · ${P.place}</div><h2>${esc(t("step7"))}</h2>${gauge(m.score,190,"")}
    ${j.notnow?`<div class="callout info">${ic("info")}<span>${esc(t("not_now_done"))}</span></div>`:""}
    ${j.covers.map(c=>`<div class="cover ${c.st!=="verified"?"x":""}"><div class="ico" style="background:var(--chip-${c.st==="verified"?"ok":c.st==="notlife"?"bad":"warn"})">${ic(c.st==="verified"?"check":"alert")}</div><div style="flex:1"><div class="row between"><b>${esc(t(c.k))}</b><span class="amt">${fl(c.amt)}</span></div><span class="chip ${c.st==="verified"?"ok":c.st==="notlife"?"bad":"warn"}">${esc(c.st==="verified"?t("verified"):c.st==="notlife"?t("not_life"):c.st==="pending"?t("pending"):t("conditional"))}</span>${c.newp?` <span class="chip ok">★ SETU</span> <span class="chip info">${ic("cal")}${esc(t("renewal"))}: ${rs(c.newp)} ${esc(t("per_month"))}</span>`:""}</div></div>`).join("")}
    <h3 style="margin-top:14px">${esc(t("life_event"))}</h3>
    <div class="row wrap"><button class="pill" data-ev="baby">${esc(t("ev_baby"))}</button><button class="pill" data-ev="loan">${esc(t("ev_loan"))}</button><button class="pill" data-ev="job">${esc(t("ev_job"))}</button></div>
    ${j.events.length?`<div class="callout ${m.score>=80?"ok":"warn"}" style="margin-top:10px">${ic("spark")}<span>${esc(t("recheck"))}: <b>${m.score}%</b> · ${esc(t("gap"))}: <b>${fl(m.gap)}</b></span></div>`:""}
    <div class="foot"><button class="btn sec" data-act="restart">${esc(t("restart"))}</button></div>`;}
  }
}
function navBtns(disableNext){return `<div class="foot"><button class="btn sec" data-act="back">${ic("back")}${esc(t("back"))}</button><button class="btn pri" data-act="next" ${disableNext?"disabled":""}>${esc(t("next"))}${ic("arrow")}</button></div>`}
function waterfall(j,m){
  const rows=[[t("loans"),j.inp.loans,""],[t("pv_label"),m.pvExp,""],[t("goals"),j.inp.goals,""],[t("less_savings"),-j.inp.sav,"neg"],[t("required"),m.required,"tot"],[t("less_verified"),-m.verified,"neg"],[t("gap"),m.gap,"gap"]];
  const max=Math.max(...rows.map(r=>Math.abs(r[1])),1);
  return `<div class="wf">${rows.map(r=>`<div class="wfrow"><div>${esc(r[0])}<div class="wfbar ${r[2]}" style="width:${Math.max(2,Math.abs(r[1])/max*100)}%"></div></div><b>${r[1]<0?"−":""}${fl(Math.abs(r[1]))}</b></div>`).join("")}</div>
  <p class="small muted">Cover needed = loans + present value of family expenses (${j.inp.years} yrs at 6%) + children's goals − savings. Suraksha Score = verified, affordable, eligible cover ÷ cover needed (capped at 100%).</p>`;
}
const GUIDE=[
 ["Meet {n} from {p}","{intro} Like most Tier 2/3 families, they believe they are well covered.","Turn on consent, then tap Start.","Opt-in only: no cold calls, clean under the 2027 bank-selling rules."],
 ["SETU fills in the basics","With consent, SETU starts from what the bank and the family already know. No long forms: they only fix what is wrong.","Tap any line to change it, then Next.","Faster checks lower the cost of every assessment."],
 ["What they think they have, and what is real","{n} counts {b} of cover. Office cover stops with a job change and accident cover is not life cover, so neither counts.","Tap Verify on PMJJBY to confirm it from the bank.","Counting only verified cover stops over-selling and under-selling."],
 ["One number the family understands","Suraksha Score = verified cover ÷ what the family needs. The gap is shown before any product is named.","Open How we calculated this to see the maths.","The score is the brand idea: Sar Utha Ke Jiyo, made measurable."],
 ["Only plans they can afford","Anything above 10% of income is hidden, and each plan shows the score it reaches. Not now is a valid answer.","Pick a plan, or choose Not now.","Suitable sales stay in force and lift persistency."],
 ["Proof of understanding before consent","One plain question in their language. A wrong answer does not block them: the advisor explains first.","Choose an answer, or type one in your own words.","Explain-back cuts mis-selling complaints."],
 ["Consent, cover, and the nominee is told","Voice consent with a summary in their language. The nominee learns their role, never the amounts.","Record consent, then tell the nominee.","Every sale is auditable; claims start faster."],
 ["The Passport keeps cover current","A new baby or a new loan changes the need. SETU re-checks the score so cover keeps up with life.","Tap a life event to see the score re-checked.","Life-event top-ups grow premium from existing customers."]];
const INTRO={ramesh:"34, earns ₹8 lakh a year, wife and two children, a ₹25 lakh home loan.",imran:"39, runs a shop with uneven income and a business loan.",neha:"27, first job, supports her parents."};
function custSide(){
  const j=S.j,m=model(j),P=PERSONAS[j.persona],g=GUIDE[j.step];
  const f=x=>x.replace("{n}",P.name).replace("{p}",P.place).replace("{intro}",INTRO[j.persona]).replace("{b}",fl(m.believed));
  const track=["Consent","Family","Cover","Score","Plans","Understanding","Consent and issue","Passport"];
  return `<div class="gcard">
   <div class="gstep">${j.step===0?"Demo guide":"Step "+j.step+" of 7"}</div>
   <h2>${esc(f(g[0]))}</h2><p>${esc(f(g[1]))}</p>
   <div class="gdo">${ic("hand")}<span>${esc(g[2])}</span></div>
   ${j.step>=2?realityBar(m):""}
   <div class="gwhy"><b>Why it matters for HDFC Life:</b> ${esc(g[3])}</div>
   <ol class="gtrack">${track.map((x,i)=>`<li class="${i<j.step?"done":i===j.step?"cur":""}"><i>${i<j.step?ic("check"):i}</i>${x}</li>`).join("")}</ol>
  </div>
  <div class="gmore"><span>See the same family from another seat</span><div class="row wrap"><button class="pill" data-view="advisor">${ic("brief")}Advisor</button><button class="pill" data-view="leader">${ic("chart")}Leadership</button><button class="pill" data-view="nominee">${ic("heart")}Nominee</button><button class="pill" data-view="about">${ic("layers")}How it works</button></div></div>`;
}
function guideMini(){
  const j=S.j,g=GUIDE[j.step];
  if(!S.guide)return `<button class="gshow" data-act="guidetog">${ic("info")}Show demo tips</button>`;
  return `<div class="gmini"><div class="row between"><span class="gstep">${j.step===0?"Demo guide":"Step "+j.step+" of 7"}</span><button class="linkbtn" data-act="guidetog">Hide</button></div><div class="gdo">${ic("hand")}<span>${esc(g[2])}</span></div></div>`;
}
function renderCustomer(){return `<div class="view cust2"><section class="stage">${guideMini()}<div class="device"><div class="phone">${phoneHead()}<div class="phone-body">${custBody()}</div></div></div></section><aside class="side guide">${custSide()}</aside></div>`}

/* ---------- ADVISOR ---------- */
const LEADS=[
 {id:"ramesh",tag:"Warm · gap check done",src:"Home-loan opt-in, Jalgaon branch"},
 {id:"imran",tag:"Specialist · self-employed",src:"Agency lead, Indore"},
 {id:"neha",tag:"Warm · first job",src:"Digital, Lucknow"},
 {id:"prakash",tag:"Human review · affordability",src:"Bank RM, Dhule"}
];
function leadJourney(id){
  if(id===S.j.persona)return S.j;
  if(id==="prakash"){const j=newJourney("ramesh");Object.assign(j,{step:4,consent:true});j.inp=Object.assign({},j.inp,{age:46,income:4.2,loans:18,goals:25,exp:26000});j.covers=[{k:"c_pmjjby",amt:2,st:"verified"}];return j}
  const j=newJourney(id);j.consent=true;j.step=3;return j;
}
function renderAdvisor(){
  const id=S.lead,jj=leadJourney(id),j=Object.assign({},jj,{covers:jj.covers.filter(c=>!c.newp)}),m=model(j),o=options(j);
  const P=id==="prakash"?{name:"Prakash",place:"Dhule",type:"Salaried",color:"#b06a00",nominee:"Meena"}:PERSONAS[id];
  const sel=o.list.find(p=>p.id===jj.choice)||o.list[0];
  const pend=j.covers.some(c=>c.st==="pending");
  const ebState=j.eb.result==="ok"?"ok":j.eb.result?(j.eb.cleared?"ok":"warn"):"no";
  const checks=[
    ["Data consent recorded (purpose-limited)",j.consent?"ok":"no"],
    ["Existing cover verified with consent",pend?"warn":"ok"],
    ["Only eligible, affordable plans shown","ok"],
    ["Affordability within limits",!sel?"warn":sel.afford==="ok"?"ok":"warn"],
    ["Explain-back passed"+(j.eb.result&&j.eb.result!=="ok"?(j.eb.cleared?" after advisor clarified":" · clarification needed"):""),ebState],
    ["Voice consent with local-language summary",jj.voice?"ok":"no"],
    ["Seller tagged · Advisor A-1042","ok"]
  ];
  const issued=jj.issued;
  const highRisk=!issued&&(sel&&sel.afford!=="ok")||P.type==="Self-employed"||(j.eb.result&&j.eb.result!=="ok"&&!j.eb.cleared)||!o.list.length;
  const objections=[["“I already have office cover.”","Office cover stops if you change jobs, so your score counts only cover that stays with you."],["“Insurance is money wasted.”",`A pure term plan is low-cost protection: about ${sel?rs(sel.p.monthly):"a few hundred rupees"} a month protects ${sel?fl(sel.sa):"your family"}.`],["“I'll think about it later.”","That's fine. We save your Passport and check again at your next life event. No pressure to buy today."]];
  return `<div class="view grid" style="grid-template-columns:300px 1fr;align-items:start" id="advgrid">
  <div class="card"><div class="kicker">SETU copilot · warm leads</div><h3>Today's queue</h3>
   ${LEADS.map(l=>{const p=l.id==="prakash"?{name:"Prakash",place:"Dhule",color:"#b06a00"}:PERSONAS[l.id];return `<div class="lead ${S.lead===l.id?"on":""}" data-lead="${l.id}"><div class="avatar" style="background:${p.color}">${p.name[0]}</div><div><b>${p.name} · ${p.place}</b><div class="small muted">${l.src}</div><span class="chip ${l.tag.startsWith("Human")?"bad":l.tag.startsWith("Specialist")?"warn":"info"}">${l.tag}</span></div></div>`}).join("")}
   <p class="small muted" style="margin-top:8px">Leads arrive only after a customer opts in and completes a gap check. The originating channel keeps the lead.</p></div>
  <div class="grid">
   <div class="card"><div class="row between wrap"><div><div class="kicker">Household card</div><h2>${P.name} · ${P.place} · ${P.type}</h2><div class="small muted">Age ${j.inp.age} · income ${fl(j.inp.income)} a year · ${j.inp.dep} dependants · nominee ${P.nominee}</div></div>
     <span class="chip ${issued?"ok":highRisk?"bad":"ok"}">${ic(issued||!highRisk?"check":"alert")}${issued?"Policy issued · score "+m.score+"% → "+(sel?sel.after:100)+"%":highRisk?"Human review before issue":"Standard path"}</span></div>
     <div class="grid g4" style="margin-top:12px">
      <div class="kpi"><b>${fl(m.required)}</b><span>Cover needed</span></div><div class="kpi"><b>${fl(m.verified)}</b><span>Verified cover</span></div>
      <div class="kpi"><b style="color:var(--red)">${fl(m.gap)}</b><span>Gap</span></div><div class="kpi"><b style="color:${scoreColor(m.score)}">${m.score}%</b><span>Suraksha Score</span></div></div>
     ${m.believed>m.verified?`<div class="callout warn" style="margin-top:10px">${ic("alert")}<span>Customer believes they hold ${fl(m.believed)}. Only ${fl(m.verified)} is verified life cover; employer and accident-only cover are shown separately.</span></div>`:""}
   </div>
   <div class="grid g2">
    <div class="card"><div class="kicker">Why this plan (explainable)</div>
     ${sel?`<h3>${esc(window.STR.en[sel.title])} · ${fl(sel.sa)} · ${rs(sel.p.monthly)} a month</h3><ul class="small" style="padding-left:18px;margin:6px 0">
       <li>Closes ${Math.min(100,Math.round(sel.sa/Math.max(1,m.gap)*100))}% of the gap; score moves ${m.score}% → ${sel.after}%</li>
       <li>Premium is ${(sel.ratio*100).toFixed(1)}% of income (${sel.afford==="ok"?"within the 6% comfort limit":"6–10%: advisor review required"})</li>
       <li>Pure term: no maturity benefit (explain-back checks this)</li>
       <li>Indicative premium; final price after underwriting</li></ul>`:`<div class="callout warn">${ic("alert")}<span>No affordable eligible plan. Offer the PMJJBY → Saral Jeevan Bima ladder and record an honest no-purchase outcome.</span></div>`}
     <div class="small muted">Generated from approved wording only. The LLM never sets the amount.</div></div>
    <div class="card"><div class="kicker">Fair-Sale Guard</div>${checks.map(([lab,st])=>`<div class="check"><span class="dot ${st}">${ic(st==="ok"?"check":st==="warn"?"alert":"x")}</span>${lab}</div>`).join("")}</div>
   </div>
   <div class="grid g2">
    <div class="card"><div class="kicker">Objection replies · approved phrase library</div>${objections.map(([q,a])=>`<div class="obj"><b>${q}</b><p>${a}</p></div>`).join("")}</div>
    <div class="card"><div class="kicker">Next best action</div>
     <div class="callout ${highRisk?"bad":"ok"}">${ic(highRisk?"alert":"spark")}<span>${issued?"Policy issued. Next: nominee readiness check and a Bima Jeevit reminder before the first renewal.":highRisk?"Route to a specialist or underwriter before issue. Do not push a larger cover.":"Book a 10-minute call; share the illustration in the customer's language on WhatsApp."}</span></div>
     <table class="t" style="margin-top:10px"><tr><td>Lead score</td><td class="r"><b>${id==="ramesh"?82:id==="imran"?64:id==="neha"?58:41}/100</b></td></tr><tr><td>Lapse risk if sold</td><td class="r">${id==="prakash"?"High":id==="imran"?"Medium":"Low"}</td></tr><tr><td>Persistency-linked bonus</td><td class="r">Paid on gap closed + 13M</td></tr></table>
     <p class="small muted" style="margin-top:8px">Incentives pay for gap closed and cover kept, not for policy count.</p></div>
   </div>
  </div></div>`;
}

/* ---------- LEADERSHIP ---------- */
function renderLeader(){
  const arms=[["A · current journey","#9aa7bd",{conv:15.2,adeq:38,comp:3.1,early:86,nop:0}],["B · copilot + Fair-Sale Guard","#4d8ae0",{conv:19.1,adeq:52,comp:2.4,early:88,nop:6}],["C · full SETU journey","#e3262e",{conv:20.4,adeq:64,comp:1.9,early:90,nop:11}]];
  const bar=(k,max,unit)=>`<div class="barset">${arms.map(a=>`<div class="row" style="gap:8px"><div class="bar" style="width:${a[2][k]/max*100}%;background:${a[1]}"></div><span class="small"><b>${a[2][k]}${unit}</b></span></div>`).join("")}</div>`;
  return `<div class="view stack">
  <div class="card"><div class="row between wrap"><div><div class="kicker">Pilot dashboard · M3–M8 · simulated data</div><h1>Six Tier 2/3 cities, three randomised arms</h1><p class="muted small">Branches randomised by cluster; ~20,400 advised households per arm (61,200 total). Figures are illustrative, consistent with the deck's planning model.</p></div>
   <span class="chip ok">${ic("check")}Gate 2 (M8): on track</span></div>
   <div class="grid g4" style="margin-top:12px">
    <div class="kpi"><b>11,159</b><span>Policies issued (pilot)</span><div class="d">Plan: 11,000–12,000</div></div>
    <div class="kpi"><b>₹220</b><span>Cost per completed assessment</span><div class="d">Falls as self-service grows</div></div>
    <div class="kpi"><b>81%</b><span>Explain-back passed first time (arm C)</span><div class="d">Wrong answers → advisor clarifies</div></div>
    <div class="kpi"><b>11%</b><span>Honest no-purchase outcomes (arm C)</span><div class="d">Audited on a sample</div></div></div></div>
  <div class="grid g2">
   <div class="card"><h3>Outcomes by arm</h3><div class="legend">${arms.map(a=>`<span><i style="background:${a[1]}"></i>${a[0]}</span>`).join("")}</div>
    <div class="bars" style="margin-top:12px">
     <div class="barrow"><div class="lbl"><span>Advice-to-policy conversion</span><span class="muted">primary · powered</span></div>${bar("conv",25,"%")}</div>
     <div class="barrow"><div class="lbl"><span>Buyers reaching Suraksha Score ≥80%</span><span class="muted">north star</span></div>${bar("adeq",80,"%")}</div>
     <div class="barrow"><div class="lbl"><span>Early premium collection</span><span class="muted">directional; 13M from M16</span></div>${bar("early",100,"%")}</div>
     <div class="barrow"><div class="lbl"><span>Honest no-purchase outcomes recorded</span><span class="muted">audited · not a sales target</span></div>${bar("nop",15,"%")}</div>
     <div class="barrow"><div class="lbl"><span>Complaints per 1,000 policies</span><span class="muted">guardrail · lower is better</span></div>${bar("comp",4,"")}</div>
    </div></div>
   <div class="card"><h3>Gate 2 checklist (M8)</h3>
    ${[["Adequate-cover policies: arms B+C above arm A","ok"],["Conversion lift A → B+C statistically significant","ok"],["Complaints −25% vs arm A (achieved −31%)","ok"],["Early persistency directional, B+C ≥ A","ok"],["No critical AI incident; kill switch unused","ok"],["Cost per policy within expense-cap path","warn"]].map(([l,s])=>`<div class="check"><span class="dot ${s}">${ic(s==="ok"?"check":"alert")}</span>${l}</div>`).join("")}
    <p class="small muted" style="margin-top:8px">Decision rule: go / fix / stop. Spending stops at M8 if the gate fails.</p>
    <h3 style="margin-top:12px">Year-1 funnel (plan)</h3>
    <div class="funnel">${[["10 lakh","households reached","#0b3b78",100],["2.5 lakh","gap checks","#3f6aa8",82],["1 lakh","advised","#e3262e",64],["20,000","policies (2% of reached)","#b07800",46]].map(f=>`<div style="background:${f[2]};width:${f[3]}%"><b>${f[0]}</b>${f[1]}</div>`).join("")}</div></div>
  </div>
  <div class="grid g2">
   <div class="card"><h3>AI Trust Report (6-monthly)</h3><table class="t">
    <tr><th>Control</th><th class="r">Result</th></tr>
    <tr><td>Answers outside approved wording, caught before display</td><td class="r">0.3%</td></tr>
    <tr><td>Advisor overrides of AI suggestions</td><td class="r">7%</td></tr>
    <tr><td>Bias tests: income band, gender, language, city tier</td><td class="r"><span class="chip ok">Passed</span></td></tr>
    <tr><td>Consent withdrawals honoured within 24 h</td><td class="r">100%</td></tr>
    <tr><td>High-risk sales reviewed by a human</td><td class="r">100%</td></tr>
    <tr><td>LLM decisions on cover, underwriting or claims</td><td class="r"><b>0</b> (by design)</td></tr></table></div>
   <div class="card"><h3>Scale view</h3><table class="t">
    <tr><th></th><th class="r">Y1</th><th class="r">Y2</th><th class="r">Y3</th></tr>
    <tr><td>Policies</td><td class="r">20,000</td><td class="r">85,000</td><td class="r">2.25 L</td></tr>
    <tr><td>APE (₹ cr)</td><td class="r">30</td><td class="r">122</td><td class="r">271.5</td></tr>
    <tr><td>Cost per completed assessment</td><td class="r">₹220</td><td class="r">~₹120</td><td class="r">~₹70</td></tr>
    <tr><td>Languages live</td><td class="r">3</td><td class="r">10</td><td class="r">10+</td></tr></table>
    <p class="small muted" style="margin-top:8px">Planning case from the deck (Annexure A2). Fully loaded 3-year surplus ~₹53 cr at the 24.7% proxy margin.</p></div>
  </div></div>`;
}

/* ---------- RURAL (SETU Lite) ---------- */
function renderRural(){
  const need=12,have=2,after=S.lite.choice?Math.min(100,Math.round((have+10)/need*100)):Math.round(have/need*100);
  return `<div class="view lite stack">
  <div class="phone"><div class="phone-head"><div class="row between"><div><b>${esc(t("lite_title"))}</b><div class="small" style="opacity:.85">${esc(t("lite_sub"))}</div></div><button class="listen" data-act="listen-lite">${ic("vol")}${esc(t("listen"))}</button></div></div>
  <div class="phone-body"><div class="kicker">Savita · Vidarbha · farm family</div>${gauge(after,160,"")}
   <h3>${esc(t("ladder"))}</h3><div class="ladder">
    <div class="rung"><div class="n" style="background:var(--green)">1</div><div>${esc(t("l1"))}</div></div>
    <div class="rung" style="border-color:${S.lite.choice?"var(--green)":"var(--red)"};cursor:pointer" data-act="lite-choose"><div class="n" style="background:${S.lite.choice?"var(--green)":"var(--red)"}">2</div><div style="flex:1">${esc(t("l2"))}<div class="small muted">≈ ₹4,000 a year · ₹2,000 × 2</div></div>${S.lite.choice?ic("check",'style="width:20px;color:var(--green)"'):""}</div>
    <div class="rung"><div class="n" style="background:var(--muted)">3</div><div>${esc(t("l3"))}</div></div></div>
   <div class="callout info" style="margin-top:12px">${ic("cal")}<span><b>${esc(t("pay_when"))}</b><br>${esc(t("lite_note"))}</span></div>
   <div class="big" style="margin-top:12px"><button class="bigbtn" data-act="listen-lite">${ic("vol")}${esc(t("listen"))}</button><button class="bigbtn" data-act="call">${ic("phone")}SETU · 1800-XXX</button></div>
   <h3 style="margin-top:14px">${esc(t("agent_check"))}</h3>
   ${["ac1","ac2","ac3"].map((k,i)=>`<div class="check" data-lite="${i}" style="cursor:pointer"><span class="dot ${S.lite.checks[i]?"ok":"no"}">${ic(S.lite.checks[i]?"check":"x")}</span>${esc(t(k))}</div>`).join("")}
  </div></div>
  <div class="card"><div class="kicker">Why SETU Lite</div><h2>Built for a farm family, not a city salary</h2>
   ${[["vol","Voice-first, in the family's language","Every screen can be heard; no reading needed."],["cal","Premium timed to harvest","Half-yearly, due after kharif and rabi, not monthly."],["users","Assisted by a partner agent","A Bima Sakhi or partner agent runs the check on her phone."],["shield","Ladder, not a hard sell","Start with what fits; step up after a good season."]].map(r=>`<div class="feat">${ic(r[0])}<div><b>${r[1]}</b><span>${r[2]}</span></div></div>`).join("")}
   <table class="t" style="margin-top:12px"><tr><th>Rural unit economics (Annexure A3)</th><th class="r">Per policy</th></tr><tr><td>Annual premium</td><td class="r">~₹4,000</td></tr><tr><td>Value of new business</td><td class="r">~₹600</td></tr><tr><td>Fully loaded cost</td><td class="r">~₹720</td></tr></table>
   <p class="small muted" style="margin-top:8px">Low bandwidth, runs on the agent's phone. The M24 gate stops rural scale-up if direct costs are not covered.</p></div></div>`;
}

/* ---------- NOMINEE ---------- */
function renderNominee(){
  const P=PERSONAS[S.j.persona];const steps=["t1","t2","t3","t4"];const times=["Day 0 · 10:05","Day 0 · 18:40 (< 24 h)","Day 3","Day 9"];
  return `<div class="view lite stack"><div class="phone"><div class="phone-head"><div class="row between"><b>${esc(t("nom_title"))}</b><button class="listen" data-act="listen-nom">${ic("vol")}${esc(t("listen"))}</button></div></div>
  <div class="phone-body"><div class="callout ok">${ic("heart")}<span><b>${esc(P.nominee)}</b> · ${esc(t("nom_role",{name:P.name}))}</span></div>
  <h3 style="margin-top:14px">${esc(t("nom_steps"))}</h3>
  ${["n1","n2","n3","n4"].map((k,i)=>`<div class="rung" style="margin-bottom:8px"><div class="n" style="background:var(--navy)">${i+1}</div><div>${esc(t(k))}</div></div>`).join("")}
  <div class="callout info">${ic("lock")}<span>${esc(t("nom_privacy"))}</span></div>
  <h3 style="margin-top:14px">${esc(t("tracker"))}</h3>
  <div class="track">${steps.map((k,i)=>`<div class="${i<S.claim?"on":""}"><i></i><b>${esc(t(k))}</b><div class="small muted">${i<S.claim?times[i]:""}</div></div>`).join("")}</div>
  <div class="foot"><button class="btn nav" data-act="claim">${S.claim<4?"▶ "+esc(t(steps[S.claim])):"↺ "+esc(t("restart"))}</button></div>
  </div></div>
  <div class="card"><div class="kicker">Service promise</div><h2>The family is never left guessing</h2>
   ${[["check","Nominee readiness at issue","The nominee is told their role the day the policy is issued."],["cal","Registered and checklisted in 24 hours","Claim registered and documents checklisted within a day."],["phone","One number, their language","WhatsApp or call; every update in the nominee's language."],["lock","Privacy kept","The nominee sees the steps, never the policy amounts."],["shield","No AI-only rejection, ever","Every adverse decision is made and explained by a person."]].map(r=>`<div class="feat">${ic(r[0])}<div><b>${r[1]}</b><span>${r[2]}</span></div></div>`).join("")}
   <p class="small muted" style="margin-top:8px">Settlement time depends on the claim. Tap the tracker button to step through a demo claim.</p></div></div>`;
}

/* ---------- ABOUT ---------- */
function renderAbout(){
  const layers=[["Channels","HDFC Bank app and branch, agents, web and WhatsApp, brokers","Existing"],["Consent & data","Consent manager, purpose limits, minimum data","New"],["Gap rules engine","Versioned formula, signed off by actuarial and compliance","New"],["Indic GenAI layer","Answers locked to approved wording; 10+ languages","New"],["HDFC Life core","SETU, PASA, CRM, quote and underwriting engines, models","Existing"],["Human & audit","Advisor confirms; high-risk sales go to a human","New"],["GALAXY 2.0","Model registry, risk tiers, drift and bias monitoring","Existing"]];
  return `<div class="view stack">
  <div class="card"><div class="kicker">The design rule</div><h1>Rules engine computes · GenAI explains · advisor confirms · customer decides</h1>
   <p class="muted">SETU Bharat changes the goal from maximising policies sold to maximising suitable, understood and sustained household protection.</p></div>
  <div class="grid g2">
   <div class="card"><h3>Architecture: reuse what exists, build only the missing layers</h3><div class="arch">${layers.map(l=>`<div><b>${l[0]}</b><span class="small">${l[1]}</span><span class="chip ${l[2]==="New"?"bad":"ok"}">${l[2]}</span></div>`).join("")}</div></div>
   <div class="card"><h3>What is real in this prototype, and what is simulated</h3><table class="t">
    <tr><th>Feature</th><th class="r">Status</th></tr>
    <tr><td>Gap formula, Suraksha Score, eligibility and affordability filters</td><td class="r"><span class="chip ok">Working</span></td></tr>
    <tr><td>Believed vs verified cover; conditional and accident-only cover excluded</td><td class="r"><span class="chip ok">Working</span></td></tr>
    <tr><td>11 interface languages; read-aloud where the device has a voice</td><td class="r"><span class="chip ok">Working</span></td></tr>
    <tr><td>Explain-back check</td><td class="r"><span class="chip warn">Rules demo</span></td></tr>
    <tr><td>Bank auto-debit verification, voice consent, policy issue, claims</td><td class="r"><span class="chip info">Simulated</span></td></tr>
    <tr><td>Pilot dashboard figures</td><td class="r"><span class="chip info">Illustrative</span></td></tr></table>
    <p class="small muted" style="margin-top:8px">In production, explain-back uses an AI model locked to compliance-approved wording, and every language passes a native-speaker review before going live.</p></div>
  </div>
  <div class="grid g3">
   <div class="card"><h3>${ic("lock",'style="width:16px;vertical-align:-3px"')} Privacy by design</h3><p class="small muted">No login, no personal data collected, nothing leaves this device. Consent defaults to No. Government records are never assumed; cover is verified only with the customer's consent.</p></div>
   <div class="card"><h3>${ic("users",'style="width:16px;vertical-align:-3px"')} Built for every stakeholder</h3><p class="small muted">Customers, HDFC Life advisors and bank RMs, leadership and compliance, rural partner agents, and nominees each see the same household from their own seat.</p></div>
   <div class="card"><h3>${ic("spark",'style="width:16px;vertical-align:-3px"')} Try the key moment</h3><p class="small muted">As Abhay, verify PMJJBY on the cover screen: the believed ₹27 lakh becomes ₹15 lakh verified, and the score moves from 17% to 20%.</p><button class="btn pri" data-view="customer" style="margin-top:6px">Open the customer journey</button></div>
  </div></div>`;
}

/* ---------- render ---------- */
const INTROS={
 advisor:["The advisor's copilot","Agents and bank RMs see only families who opted in and finished a gap check. Each lead shows the real gap, a plan that fits, and the fair-sale checks before any sale.","Pick a lead on the left to see that household."],
 leader:["Is it working? The pilot dashboard","Six cities, three randomised arms: today's journey, copilot only, and the full SETU journey. HDFC Life scales only if the month-8 gate is met.","Compare the red bars (full SETU) with the grey bars (today)."],
 rural:["SETU Lite for rural families","Voice-first and run on a Bima Sakhi or partner agent's phone. Families climb a protection ladder and pay after harvest.","Tap Listen, or tick the agent checklist."],
 nominee:["What the nominee sees","The nominee learns their role and the claim steps in their language, never the policy amounts.","Tap the tracker button to step through a demo claim."],
 about:["How SETU works","Rules compute, AI explains, the advisor confirms and the family decides. This page shows what is real in the prototype and what is simulated.","Start with the customer journey to see it in action."]};
function introHTML(v){const x=INTROS[v];if(!x)return "";return `<div class="intro"><div><h1>${esc(x[0])}</h1><p>${esc(x[1])}</p></div><div class="gdo">${ic("hand")}<span>${esc(x[2])}</span></div></div>`}
function render(){
  applyPrefs();
  const portal=document.getElementById("portal"),shell=document.getElementById("shell");
  if(!S.entered){portal.hidden=false;shell.hidden=true;portal.dataset.step=S.p.step;portal.innerHTML=renderPortal();document.title="SETU Bharat · Concept prototype";return}
  portal.hidden=true;shell.hidden=false;shellChrome();
  const app=document.getElementById("app");const v=S.view;
  app.innerHTML=introHTML(v)+(v==="advisor"?renderAdvisor():v==="leader"?renderLeader():v==="rural"?renderRural():v==="nominee"?renderNominee():v==="about"?renderAbout():renderCustomer());
  document.title="SETU Bharat · "+t("nav_"+v);
  const ag=document.getElementById("advgrid");if(ag&&innerWidth<900)ag.style.gridTemplateColumns="1fr";
  requestAnimationFrame(()=>{document.querySelectorAll(".gauge .arc,.sarch .arc").forEach(a=>{a.style.strokeDashoffset=a.dataset.off});
    document.querySelectorAll("[data-count]").forEach(el=>{const to=+el.dataset.count,t0=performance.now();const step=n=>{const p=Math.min(1,(n-t0)/1000);el.textContent=Math.round(to*(1-Math.pow(1-p,3)))+"%";if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)});spy()});
}
function go(view){
  closeSheet();
  if(view==="portal"){S.entered=false;S.p={step:0,role:VIEWS.includes(S.view)?S.view:null};history.replaceState(null,"",location.pathname+location.search);render();window.scrollTo(0,0);return}
  S.view=VIEWS.includes(view)?view:"customer";S.entered=true;history.replaceState(null,"","#"+S.view);render();window.scrollTo({top:0,behavior:"smooth"})}
function openSheet(){document.getElementById("sheet").hidden=false;document.getElementById("scrim").hidden=false;requestAnimationFrame(()=>document.body.classList.add("sheet-open"))}
function closeSheet(){document.body.classList.remove("sheet-open");const sh=document.getElementById("sheet"),sc=document.getElementById("scrim");if(sh)sh.hidden=true;if(sc)sc.hidden=true}
function rerenderKeepSheet(){const open=document.body.classList.contains("sheet-open");render();if(open&&S.entered)openSheet()}
function speakScreen(){const h=document.querySelector(".phone-body h2,.phone-head b");if(h)speak(h.textContent)}

/* ---------- events ---------- */
document.addEventListener("click",e=>{
  if(S.menu&&!e.target.closest(".tbrole")){S.menu=false;shellChrome()}
  const el=e.target.closest("[data-view],[data-lang],[data-persona],[data-act],[data-plan],[data-eb],[data-ev],[data-lead],[data-lite],[data-role],[data-plang],[data-sec]");if(!el)return;
  const d=el.dataset,j=S.j;
  if(d.view){S.menu=false;go(d.view);return}
  if(d.role){S.p.role=d.role;render();setTimeout(()=>{if(!S.entered&&S.p.step===0){S.p.step=1;render()}},220);return}
  if(d.plang){S.lang=d.plang;store.set("lang",S.lang);render();return}
  if(d.sec!==undefined){const tg=secTargets()[SECS[S.view]()[+d.sec][2]];if(tg){const off=innerWidth<1024?70:84;window.scrollTo({top:tg.getBoundingClientRect().top+scrollY-off,behavior:"smooth"})}return}
  if(d.lang){S.lang=d.lang;store.set("lang",S.lang);render();return}
  if(d.persona){S.persona=d.persona;S.j=newJourney(d.persona);S.lead=d.persona;render();return}
  if(d.plan){j.choice=d.plan;render();return}
  if(d.eb){j.eb.sel=+d.eb;j.eb.result=["wrong","ok","unsure"][+d.eb];j.eb.tries++;j.eb.cleared=false;render();return}
  if(d.lead){S.lead=d.lead;render();return}
  if(d.lite){S.lite.checks[+d.lite]=!S.lite.checks[+d.lite];render();return}
  if(d.ev){const i=j.inp;if(d.ev==="baby"){i.dep++;i.goals+=15;i.years+=3}if(d.ev==="loan"){i.loans+=20}if(d.ev==="job"){j.covers=j.covers.filter(c=>c.k!=="c_employer");toast("Employer cover removed. It was never counted, so the verified score is unchanged.")}
    j.events.push(d.ev);if(d.ev!=="job")toast(t("recheck"));render();return}
  switch(d.act){
    case "p-next":if(S.p.step===0&&!S.p.role)break;S.p.step=Math.min(2,S.p.step+1);render();break;
    case "p-back":S.p.step=Math.max(0,S.p.step-1);render();break;
    case "p-goto":S.p.step=+d.v;render();break;
    case "p-enter":go(S.p.role||"customer");break;
    case "portal":S.menu=false;go("portal");break;
    case "rolemenu":S.menu=!S.menu;shellChrome();break;
    case "editrow":S.edit=S.edit===d.k?null:d.k;render();break;
    case "guidetog":S.guide=!S.guide;store.set("guide",S.guide?"1":"0");render();break;
    case "theme":S.themePref=S.theme==="dark"?"light":"dark";store.set("themepref",S.themePref);rerenderKeepSheet();break;
    case "setth":S.themePref=d.v;store.set("themepref",d.v);rerenderKeepSheet();break;
    case "setsz":S.size=d.v;store.set("size",d.v);rerenderKeepSheet();break;
    case "voicetog":S.voice=!S.voice;store.set("voice",S.voice?"1":"0");rerenderKeepSheet();if(S.voice)speak(t("p_voice"));break;
    case "open-sheet":openSheet();break;
    case "langpick":if(innerWidth<1024)openSheet();else{const ls=document.querySelector(".sidebar [data-langsel]");if(ls){ls.focus();ls.classList.add("flash");setTimeout(()=>ls.classList.remove("flash"),1200)}}break;
    case "close-sheet":closeSheet();break;
    case "consent":j.consent=!j.consent;render();break;
    case "next":S.edit=null;
      if(j.step===4&&j.choice){j.step=5}
      else if(j.step===6){const ch=options(j).list.find(p=>p.id===j.choice);if(ch&&!j.issued){j.covers.push({k:"c_term",amt:ch.sa,st:"verified",newp:ch.p.monthly});j.issued=true}j.step=7}
      else j.step=Math.min(7,j.step+1);
      render();window.scrollTo({top:0,behavior:"smooth"});if(S.voice)setTimeout(speakScreen,400);break;
    case "back":j.step=Math.max(0,j.step-1);render();if(S.voice)setTimeout(speakScreen,400);break;
    case "restart":S.j=newJourney(j.persona);render();break;
    case "verify":j.covers.forEach(c=>{if(c.k==="c_pmjjby")c.st="verified"});toast(t("verified_ok"));render();break;
    case "notnow":j.notnow=true;j.step=7;render();break;
    case "grade":{const v=document.getElementById("ownw").value;j.eb.text=v;j.eb.result=gradeOwnWords(v);j.eb.sel=null;j.eb.tries++;j.eb.cleared=false;render();break}
    case "mic":listen(txt=>{j.eb.text=txt;j.eb.result=gradeOwnWords(txt);j.eb.tries++;render()});break;
    case "advisor-clarify":j.eb.cleared=true;toast("Clarification logged in the consent record");render();break;
    case "voice":j.voice=true;render();break;
    case "nominee":j.nomineeSent=true;render();break;
    case "listen":{const m=model(j);const txt=j.step===0?t("welcome_title")+". "+t("welcome_body"):j.step===3?`${t("step3")}: ${m.score}%. ${t("score_caption")}. ${t("gap")}: ${m.gap} ${t("lakh")}.`:j.step===5?t("eb_q"):document.querySelector(".phone-body h2")?.textContent||t("app_tag");speak(txt);break}
    case "listen-lite":speak(t("l1")+". "+t("l2")+". "+t("lite_note"));break;
    case "listen-nom":speak(t("nom_role",{name:PERSONAS[S.j.persona].name})+" "+t("n1")+". "+t("n2")+". "+t("n3"));break;
    case "lite-choose":S.lite.choice=!S.lite.choice;render();break;
    case "call":toast("Demo: this would connect to the SETU helpline");break;
    case "claim":S.claim=S.claim>=4?0:S.claim+1;render();break;
  }
});
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.inp;if(!k)return;S.j.inp[k]=+e.target.value;
  const v=+e.target.value,txt=k==="exp"?rs(v):["income","loans","goals","sav"].includes(k)?fl(v):v;
  const fact=e.target.closest(".fact");if(fact){const b=fact.querySelector(".frow b");if(b)b.textContent=txt}
  const side=document.querySelector(".side");if(side)side.innerHTML=custSide();});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.dataset&&e.target.dataset.plan){S.j.choice=e.target.dataset.plan;render()}});
document.addEventListener("change",e=>{if(e.target.matches("[data-langsel]")){S.lang=e.target.value;store.set("lang",S.lang);rerenderKeepSheet()}});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSheet();if(e.key==="Enter"&&e.target.matches(".sbrand"))go("portal")});
window.addEventListener("hashchange",()=>{const v=location.hash.slice(1);if(VIEWS.includes(v)&&(v!==S.view||!S.entered)){S.view=v;S.entered=true;render()}else if(!v&&S.entered){go("portal")}});
window.addEventListener("resize",()=>{const ag=document.getElementById("advgrid");if(ag)ag.style.gridTemplateColumns=innerWidth<900?"1fr":"300px 1fr"});
window.addEventListener("scroll",()=>{if(S.entered)spy()},{passive:true});
if(window.matchMedia)matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(S.themePref==="auto")render()});
if(VIEWS.includes(S.view))S.entered=true;else S.view="customer";
render();
})();
