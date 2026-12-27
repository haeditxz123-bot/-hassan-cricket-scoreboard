const fields=["matchTitle","status","teamA","teamB","labelA","labelB","innings","battingTeam","runs","wickets","overs","target","crr","rrr","striker","strikerPhoto","strikerRuns","strikerBalls","striker4s","striker6s","nonStriker","nonPhoto","nonRuns","nonBalls","non4s","non6s","bowler","bowlerPhoto","bowlerFigures","bowlerOvers","economy","bowlingTeam","currentOver","previousOver","fours","sixes","accent","panelColor","textColor","corners"];
const $=id=>document.getElementById(id),cfg=window.CRICKET_CONFIG||{};
const defaults={matchTitle:"INTERNATIONAL · T20",status:"LIVE",teamA:"TEAM A",teamB:"TEAM B",labelA:"BATTING",labelB:"BOWLING",innings:"1st Innings",battingTeam:"A",runs:0,wickets:0,overs:"0.0",target:"",crr:"",rrr:"",striker:"Batter 1",strikerPhoto:"",strikerRuns:0,strikerBalls:0,striker4s:0,striker6s:0,nonStriker:"Batter 2",nonPhoto:"",nonRuns:0,nonBalls:0,non4s:0,non6s:0,bowler:"Bowler",bowlerPhoto:"",bowlerFigures:"0/0",bowlerOvers:"0.0",economy:"0.00",bowlingTeam:"TEAM B",currentOver:"· · · · · ·",previousOver:"· · · · · ·",fours:0,sixes:0,accent:"#f5c542",panelColor:"#111c2e",textColor:"#ffffff",corners:"12"};
let state={...defaults},client=null;
function readForm(){fields.forEach(k=>{const el=$(k);if(el)state[k]=el.value})}
function fillForm(){fields.forEach(k=>{const el=$(k);if(el&&state[k]!==undefined)el.value=state[k]})}
function num(k){return Math.max(0,Number(state[k])||0)}
function balls(s){const p=String(s||"0.0").split(".");return (Number(p[0])||0)*6+(Number(p[1])||0)}
function render(){
 const b=balls(state.overs),crr=state.crr||(b?(num("runs")/b*6).toFixed(2):"0.00"),bat=state.battingTeam==="B"?state.teamB:state.teamA,bowl=state.battingTeam==="B"?state.teamA:state.teamB;
 const v={vTitle:state.matchTitle,vStatus:state.status,vLabelA:state.labelA,vLabelB:state.labelB,vTeamA:bat,vTeamB:bowl,vScore:`${num("runs")}/${num("wickets")}`,vOvers:`(${state.overs} ov)`,vTarget:state.target?`TARGET ${state.target}`:"",vCrr:crr,vRrr:state.rrr||"—",vFours:num("fours"),vSixes:num("sixes"),vStriker:state.striker,vStrikerStats:`${num("strikerRuns")} (${num("strikerBalls")}) · ${num("striker4s")}/${num("striker6s")}`,vNon:state.nonStriker,vNonStats:`${num("nonRuns")} (${num("nonBalls")}) · ${num("non4s")}/${num("non6s")}`,vBowler:state.bowler,vBowlerStats:`${state.bowlerFigures} · ${state.bowlerOvers} ov · Econ ${state.economy}`,vCurrent:state.currentOver,vPrevious:state.previousOver};
 Object.entries(v).forEach(([id,val])=>{const e=$(id);if(e)e.textContent=val??""});
 const sb=$("scoreboard");if(sb){sb.style.setProperty("--accent",state.accent);sb.style.setProperty("--panel",state.panelColor);sb.style.setProperty("--ink",state.textColor);sb.style.setProperty("--corner",state.corners+"px")}
 [["vStrikerPhoto","strikerPhoto"],["vNonPhoto","nonPhoto"],["vBowlerPhoto","bowlerPhoto"]].forEach(([id,k])=>{const im=$(id);if(im){im.src=state[k]||"avatar.svg";im.onerror=()=>im.src="avatar.svg"}});
}
function localSave(){localStorage.setItem("hassanCricketState",JSON.stringify(state))}
async function cloudSave(){if(!client)return;const {error}=await client.from("cricket_matches").upsert({match_id:cfg.MATCH_ID||"hassan-live-match",state,updated_at:new Date().toISOString()});if(error)throw error}
function setStatus(m,k="ok"){$("connection").textContent=m;$("connection").className="status "+k}
async function publish(){readForm();render();localSave();try{await cloudSave();setStatus(client?"Saved locally + published to cloud":"Saved in this browser only",client?"ok":"warn")}catch(e){setStatus("Local save OK; cloud error: "+e.message,"bad")}}
async function init(){
 try{const saved=localStorage.getItem("hassanCricketState");if(saved)state={...defaults,...JSON.parse(saved)}}catch(e){}
 fillForm();render();
 if(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&window.supabase){
  client=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
  const {data,error}=await client.from("cricket_matches").select("state").eq("match_id",cfg.MATCH_ID||"hassan-live-match").maybeSingle();
  if(data?.state){state={...defaults,...data.state};fillForm();render();localSave()}
  if(error)setStatus("Cloud setup error: "+error.message,"bad");else setStatus("Cloud connected · live publishing ready","ok");
 }else setStatus("Local mode · automatic overlay links still fetch selected matches directly","warn");
}
$("save").addEventListener("click",publish);
$("reset").addEventListener("click",()=>{if(!confirm("Reset scoreboard to demo values?"))return;state={...defaults};fillForm();publish()});
fields.forEach(k=>$(k).addEventListener("change",()=>{readForm();render();localSave()}));
$("copyOverlay").addEventListener("click",async()=>{const u=new URL("overlay.html",location.href).href;try{await navigator.clipboard.writeText(u);$("copyOverlay").textContent="Copied ✓"}catch(e){prompt("Copy overlay URL:",u)}});
$("overlayAddress").textContent=new URL("overlay.html",location.href).href;
init();