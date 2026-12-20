/* Shared header, footer, theme and language control for the w7 site mockup. */
(function(){
const here=(document.body.dataset.page||'home');
const NAV=[['home','index.html','Workspaces'],['trade','global-trade.html','Global Trade'],['hearing','hearing.html','The Hearing'],['movement','../../r4/movement.html','The Movement'],['shape','shape.html','Shape the platform'],['seat','seat.html','Take your seat']];
const LANGS=['English','Español','Français','Português','العربية','中文','日本語','Deutsch','Kreyòl ayisyen','Kiswahili'];
fetch('../../r4/logodefs.html').then(r=>r.ok?r.text():'').then(t=>{if(t){const d=document.createElement('div');d.innerHTML=t;document.body.prepend(d.firstElementChild||d)}}).catch(()=>{});
const h=document.createElement('header');h.className='site';
h.innerHTML='<div class="pbar">Preview mockup · practice data only · nothing here is connected, sent or filed</div><div class="wrap hb">'+
 '<a class="brand" href="index.html" aria-label="Dashboarding.ai home"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#clock"/></svg><b>Dashboarding<i>.ai</i></b></a>'+
 '<nav class="mnav" id="mnav" aria-label="Main">'+NAV.map(n=>'<a href="'+n[1]+'"'+(n[0]===here?' aria-current="page"':'')+'>'+n[2]+'</a>').join('')+'</nav>'+
 '<div class="lang"><button type="button" class="ctl" id="langb" aria-haspopup="true" aria-expanded="false" aria-label="Language: English"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span class="t">English</span></button>'+
 '<div class="pop" id="langp" hidden><input type="search" placeholder="Search languages" aria-label="Search languages" autocomplete="off"><ul></ul><p class="ln">This mockup is in English only. Translations come with the build.</p></div></div>'+
 '<button type="button" class="ctl" id="thm" aria-label="Switch to day mode"><span class="t">Day</span></button>'+
 '<button type="button" class="ctl burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="mnav"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>';
document.body.prepend(h);
const f=document.createElement('footer');f.className='sfoot';
f.innerHTML='<div class="wrap"><nav aria-label="Footer">'+NAV.map(n=>'<a href="'+n[1]+'">'+n[2]+'</a>').join('')+'</nav><p>Dashboarding.ai · Preview mockup. Companies, people and numbers in the practice case are fictional. KAYO prepares the work; a person with authority makes every decision.</p></div>';
document.body.append(f);
const root=document.documentElement;
function setMode(m){root.dataset.mode=m;const b=document.getElementById('thm');b.querySelector('.t').textContent=m==='night'?'Day':'Night';b.setAttribute('aria-label',m==='night'?'Switch to day mode':'Switch to night mode');try{localStorage.setItem('w7mode',m)}catch(e){}}
let m='night';try{m=localStorage.getItem('w7mode')||'night'}catch(e){}setMode(m);
document.getElementById('thm').onclick=()=>setMode(root.dataset.mode==='night'?'day':'night');
const lb=document.getElementById('langb'),lp=document.getElementById('langp'),ul=lp.querySelector('ul'),q=lp.querySelector('input');
function drawL(){const v=q.value.toLowerCase();ul.innerHTML=LANGS.filter(l=>l.toLowerCase().includes(v)).map(l=>'<li><button type="button">'+l+'</button></li>').join('');ul.querySelectorAll('button').forEach(b=>b.onclick=()=>{lp.querySelector('.ln').textContent=b.textContent==='English'?'English is the only language in this mockup.':b.textContent+' isn\'t available in this mockup yet. The page stays in English.';})}
lb.onclick=()=>{const o=lp.hidden;lp.hidden=!o;lb.setAttribute('aria-expanded',String(o));if(o){drawL();q.focus()}};
q.oninput=drawL;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!lp.hidden){lp.hidden=true;lb.setAttribute('aria-expanded','false');lb.focus()}});
document.addEventListener('click',e=>{if(!lp.hidden&&!e.target.closest('.lang')){lp.hidden=true;lb.setAttribute('aria-expanded','false')}});
const bg=document.getElementById('burger'),nv=document.getElementById('mnav');bg.onclick=()=>{const o=!nv.classList.contains('open');nv.classList.toggle('open',o);bg.setAttribute('aria-expanded',String(o))};
})();
