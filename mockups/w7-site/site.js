/* Shared header, footer, theme and language control for the w7 site mockup. */
(function(){
const here=(document.body.dataset.page||'home');
const NAV=[['home','index.html','Workspaces'],['trade','global-trade.html','Global Trade'],['hearing','hearing.html','The Hearing'],['movement','../../r4/movement.html','The Movement'],['shape','shape.html','Shape the platform'],['seat','seat.html','Take your seat']];
fetch('../../r4/logodefs.html').then(r=>r.ok?r.text():'').then(t=>{if(t){const d=document.createElement('div');d.innerHTML=t;document.body.prepend(d.firstElementChild||d)}}).catch(()=>{});
const h=document.createElement('header');h.className='site';
const fz=(location.pathname.match(/\/s(\d)-([0-9a-f]{7})\//)||[]);const ver=fz[2]?'Frozen preview · build '+fz[2]+' · not yet verified':'Working draft · not frozen · may change';
h.innerHTML='<div class="pbar">'+ver+' · preview mockup · practice data only · nothing here is connected, sent or filed</div><div class="wrap hb">'+
 '<a class="brand" href="index.html" aria-label="Dashboarding.ai home"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#clock"/></svg><b>Dashboarding<i>.ai</i></b></a>'+
 '<nav class="mnav" id="mnav" aria-label="Main">'+NAV.map(n=>'<a href="'+n[1]+'"'+(n[0]===here?' aria-current="page"':'')+'>'+n[2]+(n[0]==='movement'?'<small class="nd">Why people stay in command</small>':'')+'</a>').join('')+'</nav>'+
 '<span class="ctl langl" role="note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span class="t">English only<span class="fn2"> for now</span></span></span>'+
 '<button type="button" class="ctl" id="thm" aria-label="Switch to day mode"><span class="t">Day</span></button>'+
 '<button type="button" class="ctl burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="mnav"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>';
document.body.prepend(h);
const f=document.createElement('footer');f.className='sfoot';
f.innerHTML='<div class="wrap"><nav aria-label="Footer">'+NAV.map(n=>'<a href="'+n[1]+'">'+n[2]+'</a>').join('')+'<a href="intake.html">Requests</a><a href="proposal.html">Proposal</a><a href="clients.html">Clients</a><a href="network.html">Network</a><a href="team.html">Team</a><a href="data.html">Your data</a></nav><p class="keeps"><b>What this preview keeps:</b> your day or night choice, in this browser until you clear it. Your practice sign-up role, setup answers, workspace slide and any security pause, only for this browser session. Nothing is sent anywhere.</p><p>Dashboarding.ai · Preview mockup. Companies, people and numbers in the practice case are fictional. KAYO prepares the work; a person with authority makes every decision.</p></div>';
document.body.append(f);
const root=document.documentElement;
function setMode(m){root.dataset.mode=m;const b=document.getElementById('thm');b.querySelector('.t').textContent=m==='night'?'Day':'Night';b.setAttribute('aria-label',m==='night'?'Switch to day mode':'Switch to night mode');try{localStorage.setItem('w7mode',m)}catch(e){}}
let m='night';try{m=localStorage.getItem('w7mode')||'night'}catch(e){}setMode(m);
document.getElementById('thm').onclick=()=>setMode(root.dataset.mode==='night'?'day':'night');
const bg=document.getElementById('burger'),nv=document.getElementById('mnav');bg.onclick=()=>{const o=!nv.classList.contains('open');nv.classList.toggle('open',o);bg.setAttribute('aria-expanded',String(o))};
})();

/* Security pause: one workspace-wide state. Blocks send and share controls on every page until both steps on Your data are done. */
(function(){const SEND='[data-a=ok],#snd,#shr,#rsf,#rsb,#rfb,#dir li button,#mga,#reas';
 const on=()=>{try{return !!sessionStorage.getItem('w7pause')}catch(e){return false}};
 if(on()&&document.body.dataset.page!=='data'){const m=document.createElement('p');m.className='pausebar';m.setAttribute('role','status');m.innerHTML='Sending and exports are paused until you secure your account. <a href="data.html#d5">Finish the two steps on Your data</a>.';const mn=document.getElementById('main');if(mn)mn.prepend(m)}
 document.addEventListener('click',e=>{if(!on())return;const b=e.target.closest(SEND);if(!b||b.closest('[data-page=data]'))return;if(document.body.dataset.page==='data')return;
  e.preventDefault();e.stopImmediatePropagation();let n=b.nextElementSibling;if(!(n&&n.classList.contains('paused'))){n=document.createElement('p');n.className='paused';n.setAttribute('role','status');b.after(n)}n.textContent='Paused: sending is off until you secure your account. Nothing was sent.'},true)})();
