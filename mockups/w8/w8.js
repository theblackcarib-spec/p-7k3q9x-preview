const HDR=`<div class="wrap hb">
 <a class="brand" href="index.html" aria-label="Dashboarding.ai home"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#clock"/></svg><b>Dashboarding<i>.ai</i></b></a>
 <nav class="main" aria-label="Main"><a href="../../r4/movement.html">The Movement</a><a href="hearing.html">The Hearing</a><a href="shape.html">Shape the platform</a></nav>
 <div class="tools">
  <div class="lang" id="lang"><button type="button" class="ctl" aria-haspopup="true" aria-expanded="false" aria-label="Language: English"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span class="t">English</span></button>
   <div class="pop"><input type="search" placeholder="Search languages" aria-label="Search languages" autocomplete="off"><ul></ul></div></div>
  <button type="button" class="ctl" id="thm" aria-label="Switch to night"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"></svg></button>
  <a class="seat" href="seat.html">Take your seat</a>
  <button type="button" class="ctl burger" id="burger" aria-expanded="false" aria-controls="sheet" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
 </div></div>
 <div class="wrap sheet" id="sheet"><a href="../../r4/movement.html">The Movement</a><a href="hearing.html">The Hearing</a><a href="shape.html">Shape the platform</a><a href="seat.html">Take your seat</a><button type="button" class="sthm" id="sthm">Switch to night</button></div>
`;

const $=s=>document.querySelector(s);
(function(){const h=document.getElementById('hdr');h.innerHTML=HDR;const pg=document.body.dataset.page;h.querySelectorAll('a').forEach(a=>{const f=a.getAttribute('href')||'';if((pg==='hearing'&&f==='hearing.html')||(pg==='shape'&&f==='shape.html')||(pg==='seat'&&f==='seat.html'))a.setAttribute('aria-current','page')})})();
fetch('../../r4/logodefs.html').then(r=>r.ok?r.text():'').then(t=>{if(t){const d=document.createElement('div');d.innerHTML=t;document.body.prepend(d.firstElementChild||d);tick()}}).catch(()=>{});
/* live clock logo (r4): Earth with day/night, sun and moon, hour and minute hands */
const proj=(lon,lat)=>{const l=lon*Math.PI/180,r=16.4*2*Math.sin((90-lat)*Math.PI/360);return[50+r*Math.sin(l),50+r*Math.cos(l)]};
function tick(){const d=new Date(),utc=d.getUTCHours()+d.getUTCMinutes()/60,doy=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5,dec=23.44*Math.sin(2*Math.PI*(doy-81)/365);
 let sl=-(utc-12)*15;sl=((sl+540)%360)-180;const s=proj(sl,dec),a=proj(sl+180,-dec),g=id=>document.getElementById(id);if(!g('day'))return;
 g('day').setAttribute('cx',s[0]);g('day').setAttribute('cy',s[1]);g('night').setAttribute('cx',a[0]);g('night').setAttribute('cy',a[1]);
 const an=Math.atan2(s[0]-50,s[1]-50);g('sunG').setAttribute('transform',`translate(${50+Math.sin(an)*24} ${50+Math.cos(an)*24})`);g('moonG').setAttribute('transform',`translate(${50-Math.sin(an)*24} ${50-Math.cos(an)*24})`);
 const ph=((d-Date.UTC(2000,0,6,18,14))/864e5/29.530588)%1;g('moonShade').setAttribute('cx',(Math.cos(ph*2*Math.PI)*2.6*(ph<.5?1:-1)).toFixed(2));
 g('hH').setAttribute('transform',`rotate(${(d.getHours()%12+d.getMinutes()/60)*30} 50 50)`);g('hM').setAttribute('transform',`rotate(${d.getMinutes()*6} 50 50)`)}
setInterval(tick,30000);
/* theme */
const SUN='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',MOON='<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>';
function setMode(m,save){document.documentElement.dataset.mode=m;const b=$('#thm');b.querySelector('svg').innerHTML=m==='day'?MOON:SUN;b.setAttribute('aria-label',m==='day'?'Switch to night':'Switch to day');if(save)try{localStorage.setItem('w8mode',m)}catch(e){}}
let m0='day';try{m0=localStorage.getItem('w8mode')||(matchMedia('(prefers-color-scheme: dark)').matches?'night':'day')}catch(e){}setMode(m0);
$('#thm').onclick=()=>setMode(document.documentElement.dataset.mode==='day'?'night':'day',true);
{const st=$('#sthm');if(st){st.onclick=()=>{$('#thm').click();st.textContent=document.documentElement.dataset.mode==='day'?'Switch to night':'Switch to day'};new MutationObserver(()=>{st.textContent=document.documentElement.dataset.mode==='day'?'Switch to night':'Switch to day'}).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']});st.textContent=document.documentElement.dataset.mode==='day'?'Switch to night':'Switch to day'}}
$('#burger').onclick=()=>{const o=$('#sheet').classList.toggle('open');$('#burger').setAttribute('aria-expanded',o)};
/* language */
const L=[['en','English','English',''],['es','Español','Spanish','espanol'],['fr','Français','French','francais'],['pt','Português','Portuguese','portugues'],['ar','العربية','Arabic','arabi'],['yo','Yorùbá','Yoruba','yoruba'],['sw','Kiswahili','Swahili',''],['ht','Kreyòl ayisyen','Haitian Creole','kreyol'],['hi','हिन्दी','Hindi',''],['zh','中文','Chinese','mandarin'],['ja','日本語','Japanese',''],['de','Deutsch','German','']];
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const lang=$('#lang'),lul=lang.querySelector('ul'),lin=lang.querySelector('input'),lbt=lang.querySelector('.ctl');
const lrender=q=>{q=fold(q||'');lul.innerHTML=L.filter(l=>!q||fold(l[1]+' '+l[2]+' '+l[3]).includes(q)).map(l=>`<li><button type="button" ${l[0]==='en'?'aria-current="true"':'aria-disabled="true"'} lang="${l[0]}"><span>${l[1]}${l[1]!==l[2]?' · '+l[2]:''}</span><small>${l[0]==='en'?'Current':'Not available yet'}</small></button></li>`).join('')||'<li style="padding:8px 12px;font-size:14px;color:var(--soft)">No match</li>'};
lrender();lbt.onclick=()=>{const o=lang.classList.toggle('open');lbt.setAttribute('aria-expanded',o);if(o)lin.focus()};lin.oninput=()=>lrender(lin.value);
lang.addEventListener('keydown',e=>{if(e.key==='Escape'){lang.classList.remove('open');lbt.setAttribute('aria-expanded','false');lbt.focus()}});
document.addEventListener('click',e=>{if(!lang.contains(e.target)){lang.classList.remove('open');lbt.setAttribute('aria-expanded','false')}});

/* shared case state: tab only, no draft text, no URL */
function caseState(){try{return JSON.parse(sessionStorage.getItem('w8case')||'{}')}catch(e){return{}}}
function saveCase(p){try{sessionStorage.setItem('w8case',JSON.stringify(Object.assign(caseState(),p)))}catch(e){}}

/* shared demo entry list: 40 entries, $6,020,000, 11 liquidated */
var ENTRIES=(()=>{const d=[-2300,1400,-900,2600,-1700,600,-400,1900,-2100,500];const r=[];let sum=0;for(let i=0;i<40;i++){let v=150500+d[i%10]+(i%2?100:-100);if(i===39)v=6020000-sum;sum+=v;r.push(['VQ-'+String(i+1).padStart(4,'0'),'$'+v.toLocaleString('en-US'),'None',i<11?'Liquidated':'Unliquidated'])}return r})();
