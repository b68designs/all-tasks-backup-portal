// Robert's Tasks Dashboard — app logic
const AL={'manus-1.6':'Manus 1.6','manus-1.6-lite':'1.6 Lite','manus-1.6-max':'1.6 Max'};
const TL={standard:'Standard',project:'Project',agent_subtask:'Subtask'};
const MST={stopped:{l:'Completed',bc:'bs',dc:'ds'},running:{l:'Running',bc:'br',dc:'dr'},waiting:{l:'Waiting',bc:'bw',dc:'dw'}};
const LC={'JavaScript':'#f1e05a','TypeScript':'#2b7489','Python':'#3572A5','HTML':'#e34c26','CSS':'#563d7c','Shell':'#89e051','Vue':'#41b883','Ruby':'#701516','Go':'#00ADD8','Rust':'#dea584'};

const S={q:'',sort:'newest',view:'grid',filter:{status:null,type:null,agent:null},page:1,ps:60};
const fk=n=>n>=1000?(n/1000).toFixed(1)+'k':String(n);
const fd=d=>{if(!d)return'—';return new Date(d+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};

function initStats(){
  const t=MANUS.length;
  const cr=MANUS.reduce((s,x)=>s+x.credits,0);
  const done=MANUS.filter(x=>x.status==='stopped').length;
  const proj=MANUS.filter(x=>x.type==='project').length;
  const wait=MANUS.filter(x=>x.status==='waiting').length;
  const run=MANUS.filter(x=>x.status==='running').length;
  document.getElementById('ov-total').textContent=t;
  document.getElementById('ov-credits').textContent=fk(cr);
  document.getElementById('ov-done').textContent=done;
  document.getElementById('ov-proj').textContent=proj;
  document.getElementById('nav-task-count').textContent=t;
  document.getElementById('st-total').textContent=t;
  document.getElementById('st-credits').textContent=fk(cr);
  document.getElementById('st-done').textContent=done;
  document.getElementById('st-done-sub').textContent=Math.round(done/t*100)+'% completion';
  document.getElementById('st-wait').textContent=wait;
  document.getElementById('st-wait-sub').textContent=run+' running';
  // sidebar filter counts
  document.getElementById('cc-stopped').textContent=done;
  document.getElementById('cc-waiting').textContent=wait;
  document.getElementById('cc-running').textContent=run;
  document.getElementById('cc-standard').textContent=MANUS.filter(x=>x.type==='standard').length;
  document.getElementById('cc-project').textContent=proj;
  document.getElementById('cc-agent_subtask').textContent=MANUS.filter(x=>x.type==='agent_subtask').length;
  document.getElementById('cc-m16').textContent=MANUS.filter(x=>x.agent==='manus-1.6').length;
  document.getElementById('cc-m16l').textContent=MANUS.filter(x=>x.agent==='manus-1.6-lite').length;
  document.getElementById('cc-m16m').textContent=MANUS.filter(x=>x.agent==='manus-1.6-max').length;
  document.getElementById('sfoot').textContent='Built '+BUILT+' · '+OWNER+' · '+t+' tasks';
  buildChart();
}

function buildChart(){
  const months={};
  MANUS.forEach(t=>{
    if(!t.created)return;
    const m=t.created.slice(0,7);
    months[m]=(months[m]||0)+1;
  });
  const keys=Object.keys(months).sort().slice(-8);
  const max=Math.max(...keys.map(k=>months[k]));
  const cb=document.getElementById('cb');
  cb.innerHTML=keys.map(k=>{
    const h=Math.max(5,Math.round(months[k]/max*55));
    const lbl=new Date(k+'-01T00:00:00').toLocaleDateString('en-US',{month:'short',year:'2-digit'});
    return `<div class="cbc"><div class="cbar" style="height:${h}px;background:var(--amber)" title="${months[k]} tasks in ${lbl}"></div><div class="clbl">${lbl}</div></div>`;
  }).join('');
  document.getElementById('cw-range').textContent='Last '+keys.length+' months';
}

function getFilt(){
  let arr=MANUS.slice();
  const f=S.filter;
  if(f.status)arr=arr.filter(t=>t.status===f.status);
  if(f.type)arr=arr.filter(t=>t.type===f.type);
  if(f.agent)arr=arr.filter(t=>t.agent===f.agent);
  if(S.q){const q=S.q.toLowerCase();arr=arr.filter(t=>t.title.toLowerCase().includes(q));}
  if(S.sort==='newest')arr.sort((a,b)=>(b.created||'').localeCompare(a.created||''));
  else if(S.sort==='oldest')arr.sort((a,b)=>(a.created||'').localeCompare(b.created||''));
  else arr.sort((a,b)=>b.credits-a.credits);
  return arr;
}

function render(){
  const all=getFilt();
  const shown=all.slice(0,S.page*S.ps);
  const tg=document.getElementById('tg');
  const emp=document.getElementById('empty');
  const lmw=document.getElementById('lmw');
  document.getElementById('rc').textContent=shown.length+' / '+all.length;
  if(!all.length){tg.innerHTML='';emp.style.display='block';lmw.style.display='none';return;}
  emp.style.display='none';
  lmw.style.display=shown.length<all.length?'flex':'none';
  if(shown.length<all.length)document.getElementById('lmb').textContent='Load more ('+(all.length-shown.length)+' remaining)';
  tg.className=S.view==='list'?'lv':'';
  if(S.view==='grid'){
    tg.innerHTML=shown.map(t=>mCard(t)).join('');
  }else{
    tg.innerHTML=shown.map(t=>lCard(t)).join('');
  }
  renderPills();
}

function mCard(t){
  const st=MST[t.status]||MST.stopped;
  const isHV=t.credits>=1000;
  return `<div class="tc" onclick="openPanel(${t.num})">
    <div class="ss2"></div>
    <div class="tbadges">
      <span class="b ${st.bc}"><span class="dot ${st.dc}"></span>${st.l}</span>
      ${t.type==='project'?'<span class="b bp">Project</span>':''}
      ${isHV?'<span class="b bhv">★ High Value</span>':''}
    </div>
    <div class="ttitle">${esc(t.title)}</div>
    <div class="tmeta"><span>${AL[t.agent]||t.agent}</span><span>${fk(t.credits)} cr</span><span>${fd(t.created)}</span></div>
  </div>`;
}

function lCard(t){
  const st=MST[t.status]||MST.stopped;
  const isHV=t.credits>=1000;
  return `<div class="lrow2" onclick="openPanel(${t.num})">
    <span class="b ${st.bc}"><span class="dot ${st.dc}"></span>${st.l}</span>
    ${t.type==='project'?'<span class="b bp">Project</span>':''}
    ${isHV?'<span class="b bhv">★ High Value</span>':''}
    <div class="ttitle">${esc(t.title)}</div>
    <span class="tmeta"><span>${AL[t.agent]||t.agent}</span><span>${fk(t.credits)} cr</span><span>${fd(t.created)}</span></span>
  </div>`;
}

function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

function renderPills(){
  const fp=document.getElementById('fp');
  const pills=[];
  if(S.filter.status)pills.push({k:'status',v:MST[S.filter.status].l});
  if(S.filter.type)pills.push({k:'type',v:TL[S.filter.type]||S.filter.type});
  if(S.filter.agent)pills.push({k:'agent',v:AL[S.filter.agent]||S.filter.agent});
  fp.innerHTML=pills.map(p=>`<span class="pill">${p.v}<button class="px" onclick="clearF('${p.k}')">✕</button></span>`).join('');
}

function toggleF(k,v){
  S.filter[k]=S.filter[k]===v?null:v;
  S.page=1;
  updateFilterBtns();
  render();
}
function clearF(k){S.filter[k]=null;S.page=1;updateFilterBtns();render();}
function updateFilterBtns(){
  document.querySelectorAll('.sscroll .fc').forEach(el=>{
    const id=el.id;
    let active=false;
    if(id==='fc-stopped')active=S.filter.status==='stopped';
    else if(id==='fc-waiting')active=S.filter.status==='waiting';
    else if(id==='fc-running')active=S.filter.status==='running';
    else if(id==='fc-standard')active=S.filter.type==='standard';
    else if(id==='fc-project')active=S.filter.type==='project';
    else if(id==='fc-agent_subtask')active=S.filter.type==='agent_subtask';
    else if(id==='fc-m16')active=S.filter.agent==='manus-1.6';
    else if(id==='fc-m16l')active=S.filter.agent==='manus-1.6-lite';
    else if(id==='fc-m16m')active=S.filter.agent==='manus-1.6-max';
    el.className='fc'+(active?' am':'');
  });
}

function onSearch(v){S.q=v;S.page=1;render();}
function onSort(v){S.sort=v;S.page=1;render();}
function setView(v){S.view=v;document.getElementById('vbg').classList.toggle('on',v==='grid');document.getElementById('vbl').classList.toggle('on',v==='list');render();}
function loadMore(){S.page++;render();}

// Detail panel
function openPanel(num){
  const t=MANUS.find(x=>x.num===num);if(!t)return;
  const st=MST[t.status]||MST.stopped;
  document.getElementById('pbody').innerHTML=`
    <div class="ptitle">${esc(t.title)}</div>
    <div class="prow"><span class="prl">Status</span><span class="prv"><span class="b ${st.bc}"><span class="dot ${st.dc}"></span>${st.l}</span></span></div>
    <div class="prow"><span class="prl">Type</span><span class="prv">${TL[t.type]||t.type}</span></div>
    <div class="prow"><span class="prl">Agent</span><span class="prv">${AL[t.agent]||t.agent}</span></div>
    <div class="prow"><span class="prl">Credits</span><span class="prv">${fk(t.credits)} cr</span></div>
    <div class="prow"><span class="prl">Created</span><span class="prv">${fd(t.created)}</span></div>
    <div class="prow"><span class="prl">Task #</span><span class="prv">${t.num}</span></div>
  `;
  document.getElementById('pbtns').innerHTML=`
    <a class="pbtn pri" href="${t.url}" target="_blank" rel="noopener">Open in Manus</a>
    <button class="pbtn sec" onclick="dl(${t.num})">Download JSON</button>
  `;
  document.getElementById('panel').classList.add('open');
}
function closePanel(){document.getElementById('panel').classList.remove('open');}
function dl(num){
  const t=MANUS.find(x=>x.num===num);if(!t)return;
  const b=new Blob([JSON.stringify(t,null,2)],{type:'application/json'});
  const u=URL.createObjectURL(b);const a=document.createElement('a');
  a.href=u;a.download='task_'+String(t.num).padStart(4,'0')+'.json';a.click();URL.revokeObjectURL(u);
}

// GitHub Repos
var ALL_REPOS=null,REPO_FILTER='all';
async function loadRepos(){
  const g=document.getElementById('repos-grid');
  try{
    const r=await fetch('https://api.github.com/users/'+GH_USER+'/repos?per_page=100&sort=updated');
    if(!r.ok)throw new Error('GitHub API error: '+r.status);
    ALL_REPOS=await r.json();
    document.getElementById('repo-total').textContent=ALL_REPOS.length+' repositories';
    document.getElementById('repo-count').textContent=ALL_REPOS.length;
    renderRepos();
  }catch(e){g.innerHTML='<div style="padding:40px;color:var(--red);font-size:13px">'+e.message+'</div>';}
}
function setRF(f){
  REPO_FILTER=f;
  ['all','sources','forked'].forEach(k=>{const b=document.getElementById('rfb-'+k);if(b)b.className='rfb'+(k===f?' on':'');});
  renderRepos();
}
function renderRepos(){
  if(!ALL_REPOS)return;
  const q=(document.getElementById('rsch')?.value||'').toLowerCase();
  let repos=ALL_REPOS.filter(r=>{
    if(REPO_FILTER==='sources'&&r.fork)return false;
    if(REPO_FILTER==='forked'&&!r.fork)return false;
    if(q&&!r.name.toLowerCase().includes(q)&&!(r.description||'').toLowerCase().includes(q))return false;
    return true;
  });
  const g=document.getElementById('repos-grid');
  if(!repos.length){g.innerHTML='<div style="padding:40px;color:var(--muted)">No repositories match</div>';return;}
  g.innerHTML=repos.map(r=>`<a class="repo-card" href="${r.html_url}" target="_blank" rel="noopener">
    <div class="rname">${r.name}${r.private?'<span style="font-size:9px;padding:1px 5px;border-radius:3px;background:rgba(255,255,255,.06);color:var(--muted);margin-left:6px">private</span>':''}${r.fork?'<span style="font-size:9px;padding:1px 5px;border-radius:3px;background:var(--bld);color:var(--bl);margin-left:6px">fork</span>':''}</div>
    <div class="rdesc">${r.description||'<span style="opacity:.35">No description</span>'}</div>
    <div class="rmeta">
      ${r.language?`<span><span class="ldot" style="background:${LC[r.language]||'var(--muted)'}"></span>${r.language}</span>`:'<span style="opacity:.3">—</span>'}
      ${r.stargazers_count?`<span>⭐ ${r.stargazers_count}</span>`:''}
      <span>${new Date(r.updated_at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</span>
      ${r.has_pages?'<span style="color:var(--em)">● Pages</span>':''}
    </div>
  </a>`).join('');
}

// Apps & Portals page (Manus-deployed websites)
function buildAppsPage(){
  // Gather tasks that produced web apps/portals (type=project or high-credit builds with URLs)
  const apps=MANUS.filter(t=>t.type==='project'||t.credits>=500);
  document.getElementById('apps-count').textContent=apps.length;
  const page=document.getElementById('apps-page');
  page.innerHTML=`<div class="rph"><div class="rpt">Apps & Portals <span>${apps.length} items</span></div></div>
    <div class="apps-grid">${apps.map(t=>`<a class="app-card" href="${t.url}" target="_blank" rel="noopener">
      <div class="aname">${esc(t.title)}</div>
      <div class="adesc">${AL[t.agent]||t.agent} · ${fk(t.credits)} credits · ${fd(t.created)}</div>
      <div class="aurl">${t.url}</div>
    </a>`).join('')}</div>`;
}

// Navigation
function showTasks(){
  document.getElementById('repos-page').style.display='none';
  document.getElementById('apps-page').style.display='none';
  ['sbar','cw','fp','tg','lmw'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.display='';});
  document.getElementById('navt').className='nb am';
  document.getElementById('navr').className='nb';
  document.getElementById('nava').className='nb';
  render();
}
function showRepos(){
  ['sbar','cw','fp','tg','lmw','empty'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.display='none';});
  document.getElementById('repos-page').style.display='block';
  document.getElementById('apps-page').style.display='none';
  document.getElementById('navt').className='nb';
  document.getElementById('navr').className='nb am';
  document.getElementById('nava').className='nb';
  if(!ALL_REPOS)loadRepos();
}
function showApps(){
  ['sbar','cw','fp','tg','lmw','empty'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.display='none';});
  document.getElementById('repos-page').style.display='none';
  document.getElementById('apps-page').style.display='block';
  document.getElementById('navt').className='nb';
  document.getElementById('navr').className='nb';
  document.getElementById('nava').className='nb am';
}

// Keyboard shortcuts
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();document.getElementById('search').focus();}
  if(e.key==='Escape')closePanel();
});

// Init
initStats();
buildAppsPage();
render();
