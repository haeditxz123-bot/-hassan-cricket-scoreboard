(()=> {
"use strict";
const API="https://sportscore.com/api/v1", $=id=>document.getElementById(id), cfg=window.CRICKET_CONFIG||{};
let matches=[],selected=null,detail=null,cloud=null,listTimer=null,detailTimer=null,loading=false;
const today=()=>new Date().toISOString().slice(0,10);
$("fixtureDate").value=today();
function unwrapList(j){if(Array.isArray(j))return j;return j?.matches||j?.data?.matches||j?.fixtures||j?.data||[]}
function unwrapMatch(j){return j?.match||j?.data?.match||j?.data||j}
function getId(m){return String(m.id||m.match_id||m.fixture_id||m.slug||`${m.home||m.home_team}-${m.away||m.away_team}-${m.time||m.date||""}`)}
function teams(m){return {home:m.home||m.home_team?.name||m.home_team||m.team_home?.name||"Team A",away:m.away||m.away_team?.name||m.away_team||m.team_away?.name||"Team B"}}
function comp(m){return String(m.competition||m.competition_name||m.league?.name||m.tournament||m.series||"Cricket").toLowerCase()}
function format(m){return String(m.format||m.match_type||m.cricket?.format||m.type||"").toLowerCase()}
function category(m){const c=comp(m),f=format(m),s=String(m.slug||"").toLowerCase();
 if(c.includes("pakistan super league")||c.includes("psl")||s.includes("pakistan-super-league"))return "psl";
 if(c.includes("indian premier league")||c.includes("ipl")||s.includes("indian-premier-league"))return "ipl";
 if(f.includes("test")||c.includes("test match"))return "test";
 if(f.includes("odi")||f.includes("one day")||c.includes("one day international"))return "odi";
 if(f.includes("t20i")||c.includes("t20 international")||c.includes("international t20"))return "t20i";
 if(c.includes("international")||m.international===true)return "international";
 if(f.includes("t20")||c.includes("big bash")||c.includes("hundred")||c.includes("domestic"))return "domestic";
 return "other";
}
function status(m){let s=String(m.status||m.state||"upcoming").toLowerCase();if(["live","inplay","in_progress","1st innings","2nd innings","innings break"].some(x=>s.includes(x)))return "live";if(["finished","complete","completed","result","ended"].some(x=>s.includes(x)))return "finished";return "upcoming"}
function score(m,side){const raw=m[side+"_score"]||m[side==="home"?"homeScore":"awayScore"]||m.score?.[side]||"";const cr=m.cricket?.[side]||m.scores?.[side]||{};const text=String(raw||"");const mm=text.match(/(\d+)\s*\/\s*(\d+)/);return {text:text||((cr.runs!==undefined)?`${cr.runs}/${cr.wickets??0}`:"—"),runs:cr.runs??(mm?Number(mm[1]):null),wickets:cr.wickets??(mm?Number(mm[2]):null),overs:cr.overs??m[side+"_overs"]??""}}
function dateLabel(m){const v=m.time||m.start_time||m.date||m.datetime; if(!v)return "Date not supplied";const d=new Date(v);return Number.isNaN(d.getTime())?String(v):d.toLocaleString()}
async function getJson(url){const r=await fetch(url,{headers:{"Accept":"application/json"},cache:"no-store"});if(!r.ok)throw new Error(`API ${r.status}`);return r.json()}
async function loadMatches(){
 if(loading)return;loading=true;$("mcNotice").textContent="Refreshing fixtures…";$("mcNotice").className="status warn";
 try{
  const date=$("fixtureDate").value||today();
  const urls=[`${API}/cricket/live/`,`${API}/fixtures/?sport=cricket&date=${encodeURIComponent(date)}&limit=100`];
  const [live,day]=await Promise.all(urls.map(getJson));
  const all=[...unwrapList(live),...unwrapList(day)];
  const map=new Map();all.forEach(m=>{if(m&&typeof m==="object")map.set(getId(m),m)});
  matches=[...map.values()];
  renderList();
  $("lastUpdated").textContent="Updated "+new Date().toLocaleTimeString();
  $("mcNotice").textContent=matches.length?`Loaded ${matches.length} live and date fixtures. Select any match for details.`:"No matches returned for this date. Try another date or refresh later.";
  $("mcNotice").className=matches.length?"status ok":"status warn";
 }catch(e){$("mcNotice").textContent="Could not load cricket feed: "+e.message+". Check internet or try again."; $("mcNotice").className="status bad"}
 finally{loading=false}
}
function filtered(){const c=$("competition").value,s=$("matchStatus").value,q=$("searchMatches").value.trim().toLowerCase();return matches.filter(m=>(c==="all"||category(m)===c||(c==="international"&&["test","odi","t20i"].includes(category(m))))&&(s==="all"||status(m)===s)&&(!q||(`${teams(m).home} ${teams(m).away} ${comp(m)} ${m.slug||""}`).toLowerCase().includes(q))).sort((a,b)=>({live:0,upcoming:1,finished:2}[status(a)]-{live:0,upcoming:1,finished:2}[status(b)]))}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderList(){const arr=filtered();$("matchCount").textContent=arr.length+" MATCHES";$("matchList").innerHTML=arr.length?arr.map(m=>{const t=teams(m),a=score(m,"home"),b=score(m,"away"),st=status(m),id=getId(m);return `<button class="match-card ${selected&&getId(selected)===id?"selected":""}" data-id="${esc(id)}"><div class="match-top"><span>${esc(m.competition||m.competition_name||"Cricket")} · ${esc(format(m)||"Format not supplied")}</span><span class="pill-status ${st}">${st.toUpperCase()}</span></div><div class="match-teams"><div class="match-team"><b>${esc(t.home)}</b><span>${esc(a.text)}</span></div><div class="match-vs">VS</div><div class="match-team right"><b>${esc(t.away)}</b><span>${esc(b.text)}</span></div></div><div class="match-bottom"><span>${esc(dateLabel(m))}</span><span>${esc(m.venue||m.status_note||"")}</span></div></button>`}).join(""):`<p class="small">No matches match these filters. Change date or filters.</p>`;
 $("matchList").querySelectorAll(".match-card").forEach(b=>b.addEventListener("click",()=>selectMatch(matches.find(m=>getId(m)===b.dataset.id)||arr.find(m=>getId(m)===b.dataset.id))));
}
async function fetchDetail(m){const id=m.id||m.match_id||m.fixture_id,slug=m.slug;const param=id?`id=${encodeURIComponent(id)}`:`slug=${encodeURIComponent(slug||"")}`;return unwrapMatch(await getJson(`${API}/match/?sport=cricket&${param}`))}
function scorecardText(d){const c=d.cricket_commentary||d.commentary||{},inn=c.innings||[];const out=[];inn.slice(-2).forEach(i=>{(i.overs||[]).slice(-3).forEach(o=>{const balls=o.balls||[];out.push(`Over ${o.over}: `+balls.map(b=>b.runs??b.result??"·").join(" · "))})});return out}
function renderDetail(d,m){
 const t=teams(d),a=score(d,"home"),b=score(d,"away"),st=status(d);
 $("detailStatus").textContent=st.toUpperCase();
 const comments=scorecardText(d);
 $("matchDetail").innerHTML=`<h3 class="detail-title">${esc(t.home)} vs ${esc(t.away)}</h3><div class="detail-score"><div class="detail-side"><b>${esc(t.home)}</b><strong>${esc(a.text)}</strong><span>${a.overs?esc(a.overs)+" overs":""}</span></div><div class="detail-side"><b>${esc(t.away)}</b><strong>${esc(b.text)}</strong><span>${b.overs?esc(b.overs)+" overs":""}</span></div></div><div class="detail-meta"><div><b>Competition:</b> ${esc(d.competition||m.competition||"Not supplied")}</div><div><b>Format:</b> ${esc(d.format||d.match_type||m.format||"Not supplied")}</div><div><b>Status:</b> ${esc(d.status||m.status||"Not supplied")}</div><div><b>Date:</b> ${esc(dateLabel(d))}</div><div><b>Venue:</b> ${esc(d.venue||"Not supplied")}</div><div><b>Result:</b> ${esc(d.result||d.status_note||"")}</div></div>${comments.length?`<div class="detail-commentary"><h3>Recent ball-by-ball feed (when supplied)</h3><ul>${comments.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:`<p class="small">Ball-by-ball / individual player figures are not supplied for every match by the data provider.</p>`}`;
 $("selectForScoreboard").disabled=false;$("copyMatchOverlay").disabled=false;
}
function findInnings(d){const arr=d.cricket_commentary?.innings||d.commentary?.innings||d.cricket?.innings||[];return arr.length?arr[arr.length-1]:null}
function toScoreState(d,m){
 const t=teams(d),a=score(d,"home"),b=score(d,"away"),inn=findInnings(d);
 let batting=inn?.team==="away"?"B":inn?.team==="home"?"A":(status(d)==="live"&&Number(b.runs||0)>0&&Number(a.runs||0)>0?"B":"A");
 let current=batting==="B"?b:a,other=batting==="B"?a:b;
 const ballsFeed=inn?.overs||[];const lastOver=ballsFeed[ballsFeed.length-1];const prev=ballsFeed[ballsFeed.length-2];
 const fmtOver=o=>(o?.balls||[]).map(x=>x.runs===0?"0":((x.extras?.type||x.extra||x.runs)??"·")).join(" · ")||"· · · · · ·";
 const s={matchTitle:`${d.competition||m.competition||"CRICKET"} · ${d.format||d.match_type||m.format||"MATCH"}`,status:status(d)==="live"?"LIVE":status(d)==="finished"?"COMPLETED":"UPCOMING",teamA:t.home,teamB:t.away,labelA:"BATTING",labelB:"BOWLING",innings:inn?.inning===2?"2nd Innings":"1st Innings",battingTeam:batting,runs:current.runs??0,wickets:current.wickets??0,overs:String(current.overs||"0.0"),target:"",crr:"",rrr:"",striker:"",strikerPhoto:"",strikerRuns:0,strikerBalls:0,striker4s:0,striker6s:0,nonStriker:"",nonPhoto:"",nonRuns:0,nonBalls:0,non4s:0,non6s:0,bowler:"",bowlerPhoto:"",bowlerFigures:"0/0",bowlerOvers:"0.0",economy:"0.00",bowlingTeam:batting==="B"?t.home:t.away,currentOver:fmtOver(lastOver),previousOver:fmtOver(prev),fours:0,sixes:0,accent:"#f5c542",panelColor:"#111c2e",textColor:"#ffffff",corners:"12",providerMatchId:getId(m),providerSlug:m.slug||d.slug||"",provider:"SportScore"};
 // Only use target/players if the feed explicitly includes them.
 const target=d.target||d.cricket?.target;if(target!==undefined)s.target=target;
 const battingObj=(d.scorecard?.innings||d.cricket_scorecard?.innings||[]).slice(-1)[0];
 const players=battingObj?.batters||battingObj?.batsmen||[];
 if(players.length){const p=players.filter(x=>x.name||x.player?.name);const x=p[0],y=p[1];if(x){s.striker=x.name||x.player?.name;s.strikerRuns=x.runs??0;s.strikerBalls=x.balls??0;s.striker4s=x.fours??0;s.striker6s=x.sixes??0}if(y){s.nonStriker=y.name||y.player?.name;s.nonRuns=y.runs??0;s.nonBalls=y.balls??0;s.non4s=y.fours??0;s.non6s=y.sixes??0}}
 const bowlers=battingObj?.bowlers||[];if(bowlers[0]){const x=bowlers[0];s.bowler=x.name||x.player?.name||"";s.bowlerFigures=`${x.wickets??0}/${x.runs??0}`;s.bowlerOvers=x.overs??"0.0";s.economy=x.economy??"0.00"}
 return s;
}
async function selectMatch(m){
 if(!m)return;selected=m;renderList();$("matchDetail").innerHTML='<p class="small">Loading match details…</p>';$("selectForScoreboard").disabled=true;$("copyMatchOverlay").disabled=true;
 try{detail=await fetchDetail(m);renderDetail(detail,m);if(detailTimer)clearInterval(detailTimer);if(status(detail)==="live")detailTimer=setInterval(async()=>{try{detail=await fetchDetail(selected);renderDetail(detail,selected)}catch(e){}},30000)}
 catch(e){detail=m;renderDetail(m,m);$("matchDetail").innerHTML+=`<p class="small">Detailed feed unavailable (${esc(e.message)}); showing fixture summary.</p>`}
}

// CREX URL helper: stores a user-supplied CREX link as a reference only.
// It deliberately does not scrape CREX or call undocumented/private endpoints.
const CREX_STORAGE_KEY = "hassanCrexMatchUrl";
function validCrexUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && (u.hostname === "crex.com" || u.hostname.endsWith(".crex.com"));
  } catch (e) { return false; }
}
function refreshCrexControls() {
  const value = localStorage.getItem(CREX_STORAGE_KEY) || "";
  const input = $("crexMatchUrl"), open = $("openCrexUrl"), clear = $("clearCrexUrl"), statusEl = $("crexUrlStatus");
  if (value) {
    input.value = value; open.disabled = false; clear.disabled = false;
    statusEl.textContent = "CREX link saved on this device. Open CREX to view the match; live score is still supplied by the selected score provider.";
  } else {
    open.disabled = true; clear.disabled = true; statusEl.textContent = "No CREX link saved.";
  }
}
$("saveCrexUrl").addEventListener("click", () => {
  const value = $("crexMatchUrl").value.trim();
  if (!validCrexUrl(value)) { $("crexUrlStatus").textContent = "Please enter a valid HTTPS link from crex.com."; return; }
  localStorage.setItem(CREX_STORAGE_KEY, value); refreshCrexControls();
});
$("openCrexUrl").addEventListener("click", () => {
  const value = localStorage.getItem(CREX_STORAGE_KEY);
  if (value && validCrexUrl(value)) window.open(value, "_blank", "noopener,noreferrer");
});
$("clearCrexUrl").addEventListener("click", () => {
  localStorage.removeItem(CREX_STORAGE_KEY); $("crexMatchUrl").value = ""; refreshCrexControls();
});
refreshCrexControls();

async function initCloud(){if(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&window.supabase){cloud=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY)}}
async function sendToScoreboard(){
 if(!selected||!detail)return;const s=toScoreState(detail,selected);localStorage.setItem("hassanCricketState",JSON.stringify(s));
 if(cloud){try{const {error}=await cloud.from("cricket_matches").upsert({match_id:cfg.MATCH_ID||"hassan-live-match",state:s,updated_at:new Date().toISOString()});if(error)throw error;$("mcNotice").textContent="Match sent to scoreboard and cloud overlay."; $("mcNotice").className="status ok"}catch(e){$("mcNotice").textContent="Saved locally, but cloud sync failed: "+e.message;$("mcNotice").className="status bad"}}
 else{$("mcNotice").textContent="Saved in this browser. Use the match-specific overlay URL for Prism/OBS on another device.";$("mcNotice").className="status warn"}
 location.href="index.html";
}
function overlayUrl(){const id=selected?.id||selected?.match_id||selected?.fixture_id;const slug=selected?.slug||detail?.slug;const u=new URL("overlay.html",location.href);if(id)u.searchParams.set("match",id);else if(slug)u.searchParams.set("slug",slug);return u.href}
$("selectForScoreboard").addEventListener("click",sendToScoreboard);
$("copyMatchOverlay").addEventListener("click",async()=>{const u=overlayUrl();try{await navigator.clipboard.writeText(u);$("copyMatchOverlay").textContent="Copied ✓"}catch(e){prompt("Copy this overlay URL:",u)}});
$("refreshMatches").addEventListener("click",loadMatches);
["competition","matchStatus","searchMatches"].forEach(id=>$(id).addEventListener("input",renderList));
$("fixtureDate").addEventListener("change",loadMatches);
initCloud();loadMatches();listTimer=setInterval(loadMatches,60000);
})();