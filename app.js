const $ = (id) => document.getElementById(id);
const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset()*60000).toISOString().slice(0,10);
$("matchDate").value = localDate;
for(let y=today.getFullYear();y>=today.getFullYear()-2;y--){
  const opt=document.createElement("option"); opt.value=y; opt.textContent=y; $("season").appendChild(opt);
}
let selectedLeagueId = null;

function toast(message){
  const el=$("toast"); el.textContent=message; el.classList.add("show");
  setTimeout(()=>el.classList.remove("show"),3500);
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function api(endpoint, params={}){
  const qs=new URLSearchParams({endpoint,...params});
  const r=await fetch(`/api/football?${qs}`);
  const data=await r.json();
  if(!r.ok) throw new Error(data.error || "Gagal mengambil data.");
  if(data.errors && Object.keys(data.errors).length) throw new Error(JSON.stringify(data.errors));
  return data.response || [];
}
function fmtTime(iso){
  try{return new Date(iso).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Jakarta"})+" WIB";}
  catch{return "-";}
}
function statusText(f){
  const s=f.fixture.status;
  if(s.short==="NS") return fmtTime(f.fixture.date);
  if(["FT","AET","PEN"].includes(s.short)) return "Selesai";
  if(s.elapsed) return `${s.elapsed}' · ${s.long}`;
  return s.long || s.short;
}
async function searchFixtures(){
  const btn=$("searchBtn"); btn.disabled=true; btn.textContent="Memuat...";
  $("fixtures").innerHTML='<div class="empty">Mengambil data pertandingan...</div>';
  try{
    const date=$("matchDate").value;
    if(!date) throw new Error("Pilih tanggal pertandingan.");
    const leagueName=$("leagueSearch").value.trim();
    let fixtures=[];
    if(leagueName){
      const leagues=await api("leagues",{search:leagueName,season:$("season").value});
      if(!leagues.length) throw new Error("Liga tidak ditemukan. Coba nama liga atau negara lain.");
      const league=leagues[0].league;
      selectedLeagueId=league.id;
      fixtures=await api("fixtures",{date,league:league.id,season:$("season").value,timezone:"Asia/Jakarta"});
    }else{
      fixtures=await api("fixtures",{date,timezone:"Asia/Jakarta"});
    }
    renderFixtures(fixtures);
  }catch(e){$("fixtures").innerHTML=`<div class="empty">${esc(e.message)}</div>`;toast(e.message);}
  finally{btn.disabled=false;btn.textContent="Cari pertandingan";}
}
function renderFixtures(fixtures){
  $("fixtureCount").textContent=`${fixtures.length} pertandingan`;
  if(!fixtures.length){$("fixtures").innerHTML='<div class="empty">Tidak ada pertandingan yang ditemukan pada tanggal ini.</div>';return;}
  $("fixtures").innerHTML=fixtures.map(f=>{
    const h=f.teams.home,a=f.teams.away, status=statusText(f);
    const score=(f.goals.home==null||f.goals.away==null)?"vs":`${f.goals.home} - ${f.goals.away}`;
    return `<article class="fixture">
      <div><div class="fixture-league">${esc(f.league.name)} · ${esc(f.league.country)}</div>
      <div class="fixture-teams"><img src="${esc(h.logo)}" alt=""><span>${esc(h.name)}</span><b>vs</b><img src="${esc(a.logo)}" alt=""><span>${esc(a.name)}</span></div>
      <div class="fixture-meta">${esc(status)} · ${esc(f.fixture.venue?.name||"Venue belum tersedia")}</div></div>
      <div><div class="fixture-score">${esc(score)}</div><button class="details-btn" data-fixture="${f.fixture.id}" data-home="${h.id}" data-away="${a.id}" data-hname="${esc(h.name)}" data-aname="${esc(a.name)}" data-hlogo="${esc(h.logo)}" data-alogo="${esc(a.logo)}" data-league="${f.league.id}" data-season="${f.league.season}">Analisis statistik</button></div>
    </article>`;
  }).join("");
  document.querySelectorAll(".details-btn").forEach(b=>b.addEventListener("click",()=>loadAnalysis(b)));
}
function getStat(stats,name){
  const found=(stats||[]).find(x=>x.type===name);
  return found?.value ?? "-";
}
async function loadAnalysis(btn){
  const panel=$("analysisPanel"); panel.classList.remove("hidden");
  $("matchTitle").textContent=`${btn.dataset.hname} vs ${btn.dataset.aname}`;
  $("teamCompare").innerHTML='<div class="empty">Mengambil statistik dan lima pertandingan terakhir...</div>';
  panel.scrollIntoView({behavior:"smooth",block:"start"});
  try{
    const league=btn.dataset.league, season=btn.dataset.season;
    const [homeRecent,awayRecent,homeStats,awayStats]=await Promise.all([
      api("fixtures",{team:btn.dataset.home,last:5}),
      api("fixtures",{team:btn.dataset.away,last:5}),
      api("teams/statistics",{league,season,team:btn.dataset.home}),
      api("teams/statistics",{league,season,team:btn.dataset.away})
    ]);
    const card=(name,logo,recent,stats)=>`
      <div class="team-card"><div class="team-card-head"><img src="${logo}" alt=""><span>${esc(name)}</span></div>
      <div class="metric"><span>Posisi klasemen</span><b>${stats?.league?.standings?.[0]?.[0]?.rank ?? "-"}</b></div>
      <div class="metric"><span>Rata-rata gol cetak</span><b>${stats?.goals?.for?.average?.total ?? "-"}</b></div>
      <div class="metric"><span>Rata-rata gol kebobolan</span><b>${stats?.goals?.against?.average?.total ?? "-"}</b></div>
      <div class="metric"><span>Total menang</span><b>${stats?.fixtures?.wins?.total?.total ?? "-"}</b></div>
      <div class="metric"><span>Total seri</span><b>${stats?.fixtures?.draws?.total?.total ?? "-"}</b></div>
      <div class="metric"><span>Total kalah</span><b>${stats?.fixtures?.loses?.total?.total ?? "-"}</b></div>
      <div class="metric"><span>Lima hasil terakhir</span><b class="form">${recent.slice().reverse().map(x=>{const t=x.teams;const hg=x.goals.home,ag=x.goals.away;if(hg===ag)return "D";const won=(t.home.id===Number(btn.dataset.home)?hg>ag:ag>hg);return won?"W":"L";}).join(" ")||"-"}</b></div>
      <div class="metric"><span>Clean sheet</span><b>${stats?.clean_sheet?.total ?? "-"}</b></div>
      </div>`;
    $("teamCompare").innerHTML=card(btn.dataset.hname,btn.dataset.hlogo,homeRecent,homeStats)+card(btn.dataset.aname,btn.dataset.alogo,awayRecent,awayStats);
  }catch(e){$("teamCompare").innerHTML=`<div class="empty">${esc(e.message)}<br>Data statistik mungkin belum tersedia untuk liga atau musim ini.</div>`;toast(e.message);}
}
async function loadStandings(){
  const id=$("standingsLeague").value.trim();
  if(!id){toast("Masukkan ID liga terlebih dahulu.");return;}
  $("standings").innerHTML='<div class="empty">Memuat klasemen...</div>';
  try{
    const data=await api("standings",{league:id,season:$("season").value});
    const rows=data?.[0]?.league?.standings?.[0]||[];
    if(!rows.length){$("standings").innerHTML='<div class="empty">Klasemen belum tersedia untuk liga dan musim tersebut.</div>';return;}
    $("standings").innerHTML=rows.map(t=>`<div class="standing"><b>${t.rank}</b><img src="${esc(t.team.logo)}" alt=""><span>${esc(t.team.name)}</span><b>${t.points}</b></div>`).join("");
  }catch(e){$("standings").innerHTML=`<div class="empty">${esc(e.message)}</div>`;toast(e.message);}
}
$("searchBtn").addEventListener("click",searchFixtures);
$("todayBtn").addEventListener("click",()=>{$("matchDate").value=localDate;searchFixtures();});
$("standingsBtn").addEventListener("click",loadStandings);
$("closeAnalysis").addEventListener("click",()=>$("analysisPanel").classList.add("hidden"));
