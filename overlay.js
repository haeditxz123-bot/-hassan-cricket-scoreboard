(()=> {
"use strict";
const cfg=window.CRICKET_CONFIG||{},$=id=>document.getElementById(id);let client=null;
function show(s){
 const o=String(s.overs||"0.0").split("."),b=(Number(o[0])||0)*6+(Number(o[1])||0),r=Number(s.runs)||0,crr=s.crr||(b?(r/b*6).toFixed(2):"0.00");
 const bat=s.battingTeam==="B"?s.teamB:s.teamA,bowl=s.battingTeam==="B"?s.teamA:s.teamB;
 const v={vTitle:s.matchTitle,vStatus:s.status,vLabelA:s.labelA,vLabelB:s.labelB,vTeamA:bat,vTeamB:bowl,vScore:`${s.runs??0}/${s.wickets??0}`,vOvers:`(${s.overs||"0.0"} ov)`,vTarget:s.target?`TARGET ${s.target}`:"",vCrr:crr,vRrr:s.rrr||"—",vFours:s.fours??0,vSixes:s.sixes??0,vStriker:s.striker||"—",vStrikerStats:`${s.strikerRuns??0} (${s.strikerBalls??0}) · ${s.striker4s??0}/${s.striker6s??0}`,vNon:s.nonStriker||"—",vNonStats:`${s.nonRuns??0} (${s.nonBalls??0}) · ${s.non4s??0}/${s.non6s??0}`,vBowler:s.bowler||"—",vBowlerStats:`${s.bowlerFigures||"0/0"} · ${s.bowlerOvers||"0.0"} ov · Econ ${s.economy||"0.00"}`,vCurrent:s.currentOver||"· · · · · ·",vPrevious:s.previousOver||"· · · · · ·"};
 Object.entries(v).forEach(([id,x])=>{const e=$(id);if(e)e.textContent=x??""});
 const sb=$("scoreboard");if(sb){sb.style.setProperty("--accent",s.accent||"#f5c542");sb.style.setProperty("--panel",s.panelColor||"#111c2e");sb.style.setProperty("--ink",s.textColor||"#fff");sb.style.setProperty("--corner",(s.corners??12)+"px")}
 [["vStrikerPhoto","strikerPhoto"],["vNonPhoto","nonPhoto"],["vBowlerPhoto","bowlerPhoto"]].forEach(([id,k])=>{const e=$(id);if(e){e.src=s[k]||"avatar.svg";e.onerror=()=>e.src="avatar.svg"}});
 $("offline").style.display="none";
}
function getMatchParam(){const q=new URLSearchParams(location.search);return {id:q.get("match"),slug:q.get("slug")}}
async function liveMatch(){
 const p=getMatchParam();if(!p.id&&!p.slug)return false;
 const arg=p.id?`id=${encodeURIComponent(p.id)}`:`slug=${encodeURIComponent(p.slug)}`;
 const res=await fetch(`https://sportscore.com/api/v1/match/?sport=cricket&${arg}`,{cache:"no-store"});if(!res.ok)throw new Error("Match feed "+res.status);
 const j=await res.json(),d=j.match||j.data?.match||j.data||j,home=d.home||d.home_team?.name||d.home_team||"Team A",away=d.away||d.away_team?.name||d.away_team||"Team B";
 const hs=d.home_score||d.homeScore||d.cricket?.home?.runs+"/"+(d.cricket?.home?.wickets??0),as=d.away_score||d.awayScore||d.cricket?.away?.runs+"/"+(d.cricket?.away?.wickets??0);
 const parse=(x)=>{const m=String(x??"").match(/(\d+)\s*\/\s*(\d+)/);return m?{runs:+m[1],wickets:+m[2]}:{runs:0,wickets:0}};
 const h=parse(hs),a=parse(as),inn=d.cricket_commentary?.innings||d.commentary?.innings||[],last=inn[inn.length-1],bat=last?.team==="away"?"B":last?.team==="home"?"A":(a.runs>0&&h.runs>0?"B":"A"),cur=bat==="B"?d.cricket?.away:d.cricket?.home,overs=cur?.overs??(bat==="B"?d.away_overs:d.home_overs)??"0.0",score=bat==="B"?a:h,balls=last?.overs||[],lo=balls[balls.length-1],po=balls[balls.length-2],fmt=o=>(o?.balls||[]).map(x=>x.runs??"·").join(" · ")||"· · · · · ·";
 const s={matchTitle:`${d.competition||"CRICKET"} · ${d.format||d.match_type||"MATCH"}`,status:String(d.status||"LIVE").toUpperCase(),teamA:home,teamB:away,battingTeam:bat,runs:cur?.runs??score.runs,wickets:cur?.wickets??score.wickets,overs:String(overs),currentOver:fmt(lo),previousOver:fmt(po),accent:"#f5c542",panelColor:"#111c2e",textColor:"#ffffff",corners:12};
 show(s);return true;
}
async function init(){
 const p=getMatchParam();
 if(p.id||p.slug){const run=async()=>{try{await liveMatch()}catch(e){$("offline").textContent="Live match feed unavailable. Retrying…";$("offline").style.display="block"}};await run();setInterval(run,30000);return}
 if(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&window.supabase){client=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);const id=cfg.MATCH_ID||"hassan-live-match";const {data}=await client.from("cricket_matches").select("state").eq("match_id",id).maybeSingle();if(data?.state)show(data.state);client.channel("scoreboard-live").on("postgres_changes",{event:"*",schema:"public",table:"cricket_matches",filter:"match_id=eq."+id},p=>{if(p.new?.state)show(p.new.state)}).subscribe()}
 else{const poll=()=>{try{const s=JSON.parse(localStorage.getItem("hassanCricketState")||"null");if(s)show(s)}catch(e){}};poll();setInterval(poll,1000)}
}
init();
})();