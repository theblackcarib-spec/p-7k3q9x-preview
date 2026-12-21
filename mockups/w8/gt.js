(function(){
const R=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const greet=()=>{try{const h=new Date().getHours();return h<5?'Good evening':h<12?'Good morning':h<18?'Good afternoon':'Good evening'}catch(e){return 'Welcome'}};
$('#hello').textContent=greet();
/* findings: in the DOM at once; motion is CSS only */
const LAW='<a href="https://www.law.cornell.edu/uscode/text/19/1401a" target="_blank" rel="noopener">19 U.S.C. 1401a(h)(1)(A)</a>';
const F=[['ok','I reviewed the 40 entries Maya sent. None of them lists the wool as a separate cost.','Source: entry list, 40 of 40 · declared total $6,020,000'],
 ['ok','Vellin Quay buys the wool from Bellavern and ships it to Loomhaven at no charge. Wool supplied that way can belong in the declared value.','Source: Maya\'s message · rule: '+LAW],
 ['q','Still to check: whether the wool, and the freight from Genoa to Loomhaven, were already counted in Loomhaven\'s price.','Needs Bellavern\'s invoices and the freight bills · KAYO\'s view, not a determination']];
$('#finds').innerHTML=F.map((f,i)=>`<li class="find" tabindex="-1" id="f${i}" style="--d:${i}"><span class="ic ${f[0]==='q'?'q':''}" aria-hidden="true">${f[0]==='q'?'?':'✓'}</span><div>${f[1]}<small>${f[2]}</small></div></li>`).join('');
/* evidence with a way back */

function setEv(o,focus){const d=$('#evd'),b=$('#evb');d.hidden=!o;b.setAttribute('aria-expanded',o);b.textContent=o?'Hide the evidence':'See the evidence';
 if(o&&!d.innerHTML){d.innerHTML=`<div class="evhd"><h3 class="eyb" id="evh" tabindex="-1">Entry list · 40 entries</h3><button type="button" class="b sm" id="evtop">Show the brief</button></div><div class="etw" tabindex="0" role="region" aria-labelledby="evh"><table class="et" role="table"><thead><tr><th scope="col">Entry</th><th scope="col">Declared value</th><th scope="col">Wool cost shown</th><th scope="col">Entry status</th></tr></thead><tbody>${ENTRIES.map(r=>'<tr role="row">'+r.map((c,i)=>i?'<td role="cell"><span class="cl">'+['Entry','Declared value','Wool cost shown','Entry status'][i]+' </span>'+c+'</td>':'<th scope="row" role="rowheader">'+c+'</th>').join('')+'</tr>').join('')}</tbody><tfoot><tr role="row"><th scope="row" role="rowheader">Total, 40 entries</th><td role="cell"><span class="cl">Declared value </span>$6,020,000</td><td role="cell"><span class="cl">Wool cost shown </span>Not listed separately</td><td role="cell"><span class="cl">Entry status </span>11 liquidated</td></tr></tfoot></table></div><p class="note2">All 40 declare Loomhaven's invoice only.</p><p><button type="button" class="b" id="evback">Back to KAYO's brief</button></p>`;
  $('#evtop')&&($('#evtop').onclick=()=>$('#evback').click());$('#evback').onclick=()=>{setEv(false);$('#f0').focus()}}
 saveCase({evidence:o});if(o&&focus)$('#evh').focus()}
$('#evb').onclick=()=>setEv($('#evd').hidden,true);
/* Ask KAYO chips: optional, never gate progress */
const QA={free:['What do we still need to check about freight?','Whether the freight from Genoa to Loomhaven is already inside the wool price. Bellavern\'s invoices and the freight bills would show it.','Based on: Maya\'s message; the entry list. Neither shows freight terms.'],
 why:['Why does the wool matter?','Materials a buyer supplies free to the factory can be part of the value declared at entry. The entries show only Loomhaven\'s sewing invoice.','Based on: 19 U.S.C. 1401a(h)(1)(A), <a href="https://www.law.cornell.edu/uscode/text/19/1401a" target="_blank" rel="noopener">read the statute</a>']};
function chips(keys){$('#askk').innerHTML=keys.filter(k=>!asked.has(k)).slice(0,3).map(k=>`<button type="button" class="chip" data-k="${k}">${QA[k][0]}</button>`).join('');
 $('#askk').querySelectorAll('.chip').forEach(c=>c.onclick=()=>{const k=c.dataset.k;asked.add(k);const q=QA[k];c.remove();$('#askk').insertAdjacentHTML('beforebegin',`<div class="qa" tabindex="-1" id="qa-${k}"><b>${q[0]}</b>${q[1]}<small>${q[2]}</small></div>`);$('#qa-'+k).focus()})}
const asked=new Set();
/* progress */
function prog(step){const order=['brief','reply','wait','check'];if(step==='check'){$('#prog').querySelectorAll('li').forEach(li=>{li.classList.add('done');li.removeAttribute('aria-current')});if(!$('#upnext'))$('#prog').insertAdjacentHTML('afterend','<p class="upnext" id="upnext">Up next: Check the evidence</p>');return}const i=order.indexOf(step);$('#prog').querySelectorAll('li').forEach((li,j)=>{li.classList.toggle('done',j<i);if(j===i)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')})}
/* reply */
const DRAFT="Hi Maya,\n\nThanks for the entry list. I can't say yet whether the value's right. I need three things from you first:\n\n1. Bellavern's wool invoices\n2. The freight bills for shipping the wool from Genoa to Loomhaven\n3. The record of which wool lots went into each shipment\n\nOnce I have those, I'll tell you what belongs in the value before the next shipment goes out.\n\nAndre";
function reply(mode,text){$('#rch').hidden=true;
 const t=text!=null?text:(mode==='kayo'?DRAFT:'');
 $('#rbody').innerHTML=`${mode==='kayo'?'<p class="kdraft"><kayo-face size="32" state="draftready" labelled></kayo-face><span class="tag2">Drafted by KAYO · edit freely</span></p>':'<p class="kdraft"><span class="tag2">Writing your own reply</span></p>'}<label class="sr" for="rta">Your reply to Maya</label><textarea class="rta" id="rta">${esc(t)}</textarea><div class="acts"><button type="button" class="b pri" id="rrev">Review and send</button><button type="button" class="b" id="rcan">Start again</button></div><div id="rap"></div>`;
 $('#rta').focus();
 {const init=t,back=()=>{$('#rbody').innerHTML='';$('#rch').hidden=false;$('#wmr').focus()},chg=()=>$('#rta').value!==init;
  $('#rta').addEventListener('input',()=>{$('#rcan').textContent=chg()?'Discard reply':'Start again';const kf=$('#rbody .kdraft kayo-face'),tg=$('#rbody .kdraft .tag2');if(kf&&mode==='kayo'){kf.setAttribute('state',chg()?'rest':'draftready');tg.textContent=chg()?"KAYO's draft · edited by you":'Drafted by KAYO · edit freely'}});
  $('#rcan').onclick=()=>{if(!chg())return back();if($('#dcf'))return;
   $('#rcan').insertAdjacentHTML('afterend','<div class="dcf" id="dcf" role="alertdialog" aria-labelledby="dcft"><p id="dcft">Discard your edits to this reply?</p><button type="button" class="b" id="dcy">Discard</button><button type="button" class="b pri" id="dcn">Keep editing</button></div>');
   $('#rrev').hidden=true;$('#rcan').hidden=true;$('#dcn').focus();$('#dcn').onclick=()=>{$('#dcf').remove();$('#rrev').hidden=false;$('#rcan').hidden=false;$('#rta').focus()};$('#dcy').onclick=back}}
 $('#rrev').onclick=()=>{const v=$('#rta').value;if(!v.trim()){$('#rap').innerHTML='<p class="note2" role="status">Write your reply first.</p>';$('#rta').focus();return}
  $('#rap').innerHTML=`<div class="appr"><h3 id="aph" tabindex="-1">Send to Maya</h3><p class="note2" style="margin:0">To: Maya, import manager · Vellin Quay Apparel (sample client)</p><p class="note2" style="margin:8px 0 4px">Exactly what Maya will receive:</p><blockquote class="sendq" style="white-space:pre-wrap">${esc(v)}</blockquote><fieldset class="rq"><legend>Records you're asking Maya for</legend>${Object.keys(RECS).map(k=>`<label><input type="checkbox" value="${k}" ${v===DRAFT?'checked':''}> ${RECS[k][0]}</label>`).join('')}<p class="note2" style="margin:6px 0 0">Tick what your message asks for. Nothing is ticked for you unless you sent KAYO's draft unchanged.</p></fieldset><div class="acts"><button type="button" class="b pri" id="snd">Send to Maya</button><button type="button" class="b" id="ked">Keep editing</button></div></div>`;
  $('#aph').focus();$('#ked').onclick=()=>{$('#rap').innerHTML='';$('#rta').focus()};
  $('#rta').addEventListener('input',()=>{if($('#snd')){$('#rap').innerHTML='<p class="note2" role="status">Your reply changed. Review it again before sending.</p>'}},{once:true});
  $('#snd').onclick=()=>{const sent=v;ASKED=[...document.querySelectorAll('.rq input:checked')].map(i=>i.value);$('#t-reply').innerHTML=`<div class="rcard"><div class="mh"><span class="mav" aria-hidden="true">A</span><div><h2 class="kt">Andre's reply to Maya</h2><span>Approved by Andre</span></div></div><blockquote style="white-space:pre-wrap">${esc(sent)}</blockquote><p class="pconf" role="status">Practice only. Nothing was sent.</p></div>`;wait()}}}
$('#wmr').onclick=()=>reply('own');$('#dwk').onclick=()=>reply('kayo');
/* waiting, then Maya replied: only what Andre actually asked for */
const RECS={inv:["Bellavern's wool invoices",'Bellavern wool invoices.pdf'],frt:['Freight bills, Genoa to Loomhaven','Freight bills, Genoa to Loomhaven.pdf'],map:['Wool-to-shipment record','Wool to shipment map.xlsx']};
let ASKED=[];
function wait(){prog('wait');saveCase({step:'wait'});
 const items=ASKED.length?ASKED.map(k=>`<li>${RECS[k][0]}<span class="s need">Asked for</span></li>`).join(''):'<li>No specific records named in your message<span class="s need">Waiting</span></li>';
 $('#thread').insertAdjacentHTML('beforeend',`<li class="turn k" id="t-wait"><div class="kcard"><h2 class="kt" tabindex="-1" id="wth">Waiting for Maya's reply</h2><ul class="trackr">${items}</ul><div class="acts"><button type="button" class="b pri" id="cont">Continue to Maya's reply</button></div></div></li>`);
 $('#wth').focus();$('#cont').onclick=replied}
function replied(){saveCase({step:'replied'});
 const got=ASKED,miss=Object.keys(RECS).filter(k=>!got.includes(k));
 if(!got.length){
  $('#t-wait').remove();
  $('#thread').insertAdjacentHTML('beforeend',`<li class="turn m" id="t-maya2"><div class="mcard"><div class="mh"><span class="mav" aria-hidden="true">M</span><div><h2 class="kt" tabindex="-1" id="m2h">Maya replied</h2><span>Maya, import manager</span></div></div><blockquote>Happy to help. Which records do you need from us exactly?</blockquote></div></li>
  <li class="turn a" id="t-reply2"><div class="rcard"><h2 class="kt">Reply to Maya</h2><div class="acts"><button type="button" class="b" id="again">Write another reply</button></div></div></li>`);
  $('#again').onclick=()=>{$('#t-reply2').remove();$('#t-maya2').remove();$('#thread').insertAdjacentHTML('beforeend','<li class="turn a" id="t-reply"><div class="rcard"><h2 class="kt">Reply to Maya</h2><div class="acts" id="rch"><button type="button" class="b" id="wmr">Write my reply</button><button type="button" class="b" id="dwk">Draft with KAYO</button></div><div id="rbody"></div></div></li>');const old=document.querySelectorAll('#t-reply');if(old.length>1)old[0].id='t-reply-sent';$('#wmr').onclick=()=>reply('own');$('#dwk').onclick=()=>reply('kayo');$('#wmr').focus()};
  $('#m2h').focus();return}
 prog('check');
 const SAY={inv:"Bellavern's invoices for the wool",frt:'the freight bills from Genoa',map:'our list of which wool went into each shipment'};
 const names=got.map(k=>SAY[k]);
 const said=got.length===3?"Here are all three.":got.length===1?(got[0]==='map'?`Here's ${names[0]}.`:`Here are ${names[0]}.`):`Here are ${names[0]} and ${names[1]}.`;
 const extra=got.includes('frt')?' The freight is billed separately from the wool.':'';
 $('#t-wait').innerHTML=`<div class="kcard"><h2 class="kt">Records from Maya</h2><ul class="trackr">${got.map(k=>`<li>${RECS[k][0]}<span class="s got">Received</span></li>`).join('')}${miss.map(k=>`<li>${RECS[k][0]}<span class="s need">Not asked for</span></li>`).join('')}</ul></div>`;
 const F2=[];
 if(got.includes('inv'))F2.push(['ok','The wool cost is now documented','Source: Bellavern wool invoices']);else F2.push(['q','The wool cost is still undocumented','Needs Bellavern\'s invoices, which weren\'t requested']);
 if(got.includes('frt'))F2.push(['q','Freight is billed separately from the wool','Source: freight bills · whether it belongs in the value needs your review']);
 if(got.includes('map'))F2.push(['ok','Each shipment can now be matched to its wool lots','Source: wool-to-shipment record']);
 if(miss.length)F2.push(['q','Still missing: '+miss.map(k=>RECS[k][0]).join('; '),'Ask Maya for these before you decide']);
 $('#thread').insertAdjacentHTML('beforeend',`<li class="turn m" id="t-maya2"><div class="mcard"><div class="mh"><span class="mav" aria-hidden="true">M</span><div><h2 class="kt" tabindex="-1" id="m2h">Maya replied</h2><span>Maya, import manager</span></div></div><blockquote>${said}${extra}</blockquote><p class="att">${got.map(k=>`<span>${RECS[k][1]}</span>`).join('')}</p></div></li>
 <li class="turn k"><div class="kcard"><div class="kh"><kayo-face class="kfx" size="44"></kayo-face><div><h2 class="kt">Here's what changed</h2><span>KAYO · from the records Maya sent</span></div></div><ul class="finds">${F2.map((f,i)=>`<li class="find" style="--d:${i}"><span class="ic ${f[0]==='q'?'q':''}" aria-hidden="true">${f[0]==='q'?'?':'✓'}</span><div>${f[1]}<small>${f[2]}</small></div></li>`).join('')}</ul></div></li>`);
 $('#recs').insertAdjacentHTML('beforeend',got.map(k=>`<li>${RECS[k][1]}<small>Received · from Maya</small></li>`).join(''));
 $('#m2h').focus()}
/* restore: evidence from home, step from this tab (never draft text) */
const CS=caseState();prog('brief');
if(CS.evidence){setEv(true,false);requestAnimationFrame(()=>requestAnimationFrame(()=>{$('#evh').scrollIntoView({block:'start'});$('#evh').focus({preventScroll:true})}))}
/* resizable panes */
const W=$('#wsx'),LIM={l:[200,380],r:[220,400]},DEF={l:260,r:300};
let lay=DEF;try{lay=Object.assign({},DEF,JSON.parse(localStorage.getItem('w8layout')||'{}'))}catch(e){}
function apply(){const max=W.clientWidth-420-16;let l=Math.min(Math.max(lay.l,LIM.l[0]),LIM.l[1]),r=Math.min(Math.max(lay.r,LIM.r[0]),LIM.r[1]);if(l+r>max){const k=max/(l+r);l=Math.max(LIM.l[0],l*k);r=Math.max(LIM.r[0],r*k)}
 W.style.setProperty('--l',l+'px');W.style.setProperty('--r',r+'px');$('#h1').setAttribute('aria-valuenow',Math.round(l));$('#h1').setAttribute('aria-valuetext',Math.round(l)+' pixels');$('#h2').setAttribute('aria-valuenow',Math.round(r));$('#h2').setAttribute('aria-valuetext',Math.round(r)+' pixels')}
function save(){try{localStorage.setItem('w8layout',JSON.stringify(lay))}catch(e){}}
function bind(h,k,sign){h.addEventListener('pointerdown',e=>{e.preventDefault();h.setPointerCapture(e.pointerId);h.classList.add('drag');const x0=e.clientX,v0=lay[k];
  const mv=ev=>{lay[k]=v0+sign*(ev.clientX-x0);apply()};const up=()=>{h.classList.remove('drag');h.removeEventListener('pointermove',mv);save()};h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up,{once:true})});
 h.addEventListener('keydown',e=>{const d={ArrowLeft:-16,ArrowRight:16}[e.key];if(d){e.preventDefault();lay[k]+=sign*d;apply();save()}else if(e.key==='Home'){lay[k]=LIM[k][0];apply();save()}else if(e.key==='End'){lay[k]=LIM[k][1];apply();save()}})}
bind($('#h1'),'l',1);bind($('#h2'),'r',-1);
$('#reset').onclick=()=>{lay=Object.assign({},DEF);apply();save()};apply();addEventListener('resize',apply);
/* trade flow overlay */
const TOPL=84,P=(lon,lat)=>[lon+180,TOPL-lat];
const PL={vq:[-74,40.7,'Vellin Quay Apparel, US','Vellin Quay, US'],bv:[8.05,45.57,'Bellavern Wool Mill, Italy','Bellavern, Italy'],gn:[8.93,44.41,'Genoa','Genoa'],lh:[106.68,20.86,'Loomhaven Stitchworks, Vietnam','Loomhaven, Vietnam']};
const CH=[
 {t:'Wool bought',d:'Vellin Quay pays Bellavern for the wool.',x:'A payment, not a shipment.',routes:[['pay','vq','bv']],pins:['vq','bv']},
 {t:'Wool shipped to the factory',d:'The wool ships from Genoa to Loomhaven, at no charge to Loomhaven.',x:'A shipment. Loomhaven never pays for the wool.',routes:[['ship','gn','lh']],pins:['gn','lh']},
 {t:'Sewing paid for',d:'Vellin Quay pays Loomhaven for cutting and sewing only.',x:'A payment. This is the only invoice the broker sees.',routes:[['pay','vq','lh']],pins:['vq','lh']},
 {t:'Suits entered in the US',d:'The finished suits ship to the US, and the broker declares Loomhaven\'s invoice. The US entries don\'t show a separate wool cost.',x:'',routes:[['ship','lh','vq']],pins:['lh','vq'],hot:'vq',entries:true}];
let cur=0,lastFocus=null;const land=window.LANDR||'';
function arc(a,b){const [x1,y1]=P(PL[a][0],PL[a][1]),[x2,y2]=P(PL[b][0],PL[b][1]);const mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,k=-.18;return `M${x1.toFixed(2)} ${y1.toFixed(2)} Q${(mx-dy*k).toFixed(2)} ${(my+dx*k).toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`}
function draw(){const c=CH[cur];const VW=360,VH=142;let h=`<defs><pattern id="dots" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r=".42" fill="#5f86c9" opacity=".55"/></pattern>
  <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#20304a"/><stop offset="1" stop-color="#16233a"/></linearGradient>
  <linearGradient id="sw" x1="0" x2="1"><stop offset="0" stop-color="#5fd0ff" stop-opacity="0"/><stop offset=".85" stop-color="#5fd0ff" stop-opacity=".08"/><stop offset="1" stop-color="#9fe6ff" stop-opacity=".3"/></linearGradient>
  <filter id="glow" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".9"/></filter><clipPath id="landc"><path d="${land}"/></clipPath></defs>
  <rect width="${VW}" height="${VH}" fill="#0a1220"/>
  <g stroke="#1b2a40" stroke-width=".35">${[30,60,90,120,150,180,210,240,270,300,330].map(x=>`<line x1="${x}" y1="0" x2="${x}" y2="${VH}"/>`).join('')}${[-30,0,30,60].map(l=>`<line x1="0" y1="${TOPL-l}" x2="${VW}" y2="${TOPL-l}" ${l===0?'stroke="#26405f" stroke-dasharray="2 2"':''}/>`).join('')}</g>`;
 if(land)h+=`<path d="${land}" fill="none" stroke="#3f7fd0" stroke-width="1.6" opacity=".45" filter="url(#glow)"/><path d="${land}" fill="url(#lg)"/><rect width="${VW}" height="${VH}" fill="url(#dots)" clip-path="url(#landc)"/><path d="${land}" fill="none" stroke="#6f9be0" stroke-width=".32"/>`;
 if(!R)h+=`<rect class="sweep" x="-60" y="0" width="60" height="${VH}" fill="url(#sw)"/>`;
 CH.forEach((cc,i)=>{if(i<cur)cc.routes.forEach(r=>h+=`<path class="rt ${r[0]} dim" d="${arc(r[1],r[2])}"/>`)});
 c.routes.forEach((r,i)=>{const d=arc(r[1],r[2]);if(r[0]==='pay'&&!R){h+=`<mask id="pm${cur}${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="142"><path class="rt mk draw" d="${d}"/></mask><path class="rt pay" d="${d}" mask="url(#pm${cur}${i})"/>`}else h+=`<path class="rt ${r[0]} ${R?'':'draw'}" d="${d}"/>`});
 Object.keys(PL).forEach(k=>{const [x,y]=P(PL[k][0],PL[k][1]);const on=c.pins.includes(k);h+=`<circle class="pin ${c.hot===k&&!R?'hot':''}" cx="${x}" cy="${y}" r="2.4" opacity="${on?1:.35}"/>`;
  if(k!=='gn'||on){const left=k==='vq'||k==='lh';const dy=k==='gn'?9:k==='lh'?-5:k==='bv'?-4.5:-2;h+=`<text class="plab ${on?'':'dim'}" x="${left?x-4:x+4.5}" y="${y+dy}" text-anchor="${left?'end':'start'}">${PL[k][matchMedia('(max-width: 760px)').matches?3:2]}</text>`}});
 $('#map').setAttribute('viewBox','0 0 360 142');$('#map').innerHTML='<title id="mapt">Map of the trade flow. The steps are described beside it.</title>'+h;
 $('#map').querySelectorAll('.rt.draw').forEach(p=>p.style.setProperty('--len',p.getTotalLength()));
 $('#chn').textContent=`Step ${cur+1} of ${CH.length}`;$('#cht').textContent=c.t;$('#chd').textContent=c.d;
 $('#chx').textContent=c.x;$('#chx').hidden=!c.x;
 $('#chp').disabled=cur===0;$('#chnx').textContent=c.entries?'Open the 40 entries':'Next';
 $('#chl').innerHTML=CH.map((cc,i)=>`<li ${i===cur?'aria-current="step"':''}>${i+1}. ${cc.t}</li>`).join('')}
function open(){lastFocus=document.activeElement;cur=0;$('#ov').hidden=false;document.body.style.overflow='hidden';draw();$('#ovt').setAttribute('tabindex','-1');$('#ovt').focus()}
function close(){$('#ov').hidden=true;document.body.style.overflow='';if(lastFocus)lastFocus.focus()}
$('#flowb').onclick=open;$('#ovx').onclick=close;
$('#chp').onclick=()=>{if(cur>0){cur--;draw()}};$('#chnx').onclick=()=>{if(cur<CH.length-1){cur++;draw();$('#cht').setAttribute('tabindex','-1')}else{close();setEv(true,true)}};
$('#ov').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}if(e.key==='Tab'){const f=[...$('#ov').querySelectorAll('button:not([disabled])')];const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')close()});
})();

/* expand workspace: keeps case state, Escape or the same button returns */
(function(){const b=$('#expand'),w=document.querySelector('.wsx-wrap');if(!b)return;
 const set=o=>{w.classList.toggle('full',o);document.body.classList.toggle('wsfull',o);b.setAttribute('aria-pressed',o);b.textContent=o?'Exit full screen':'Expand workspace';if(o)w.scrollTop=0};
 b.onclick=()=>set(!w.classList.contains('full'));addEventListener('keydown',e=>{if(e.key==='Escape'&&w.classList.contains('full')&&$('#ov').hidden){set(false);b.focus()}})})();

/* show / hide the side panes (buttons, keyboard native) */
(function(){const W=$('#wsx');let p={l:1,r:1};try{p=Object.assign(p,JSON.parse(localStorage.getItem('w8panes')||'{}'))}catch(e){}
 const set=(k,on,save)=>{p[k]=on?1:0;W.classList.toggle('no'+k,!on);const b=$('#tg'+k),pane=$(k==='l'?'#pl':'#pr');pane.hidden=!on;$(k==='l'?'#h1':'#h2').hidden=!on;
  b.setAttribute('aria-expanded',on);b.textContent=(on?'Hide ':'Show ')+(k==='l'?'cases':'side panel');if(save)try{localStorage.setItem('w8panes',JSON.stringify(p))}catch(e){}};
 set('l',!!p.l);set('r',!!p.r);$('#tgl').onclick=()=>set('l',!p.l,1);$('#tgr').onclick=()=>set('r',!p.r,1)})();
/* every card in the conversation can collapse; header button, keyboard native */
(function(){let n=0,booted=false,keepOpen=false;try{keepOpen=localStorage.getItem('w8cards')==='open'}catch(e){}
 const setC=(b,body,t,open)=>{b.setAttribute('aria-expanded',open);body.hidden=!open;b.setAttribute('aria-label',(open?'Collapse ':'Expand ')+t);const h=b.closest('.kcard,.mcard,.rcard');const cs=h&&h.querySelector(':scope > .csum');if(cs)cs.hidden=open};
 const all=open=>document.querySelectorAll('#thread .cxb').forEach(b=>{const body=document.getElementById(b.getAttribute('aria-controls'));setC(b,body,b.getAttribute('aria-label').replace(/^(Collapse|Expand) /,''),open)});
 const ca=$('#cardsAll'),ko=$('#keepOpen');if(ko){ko.checked=keepOpen;ko.onchange=()=>{keepOpen=ko.checked;try{localStorage.setItem('w8cards',keepOpen?'open':'closed')}catch(e){}if(keepOpen)all(true)}}
 if(ca)ca.onclick=()=>{const anyClosed=[...document.querySelectorAll('#thread .cxb')].some(b=>b.getAttribute('aria-expanded')==='false');all(anyClosed);ca.textContent=anyClosed?'Collapse all':'Expand all'};
 const enh=card=>{if(card.dataset.cx)return;const head=card.querySelector(':scope > .kh, :scope > .mh')||card.querySelector(':scope > h2.kt');if(!head)return;
  const rest=[...card.children].filter(c=>c!==head);if(!rest.length)return;card.dataset.cx=1;const body=document.createElement('div');body.className='cbody';body.id='cb'+(++n);rest.forEach(c=>body.appendChild(c));card.appendChild(body);
  const t=(head.querySelector('h2')||head).textContent.trim();const b=document.createElement('button');b.type='button';b.className='cxb';b.setAttribute('aria-expanded','true');b.setAttribute('aria-controls',body.id);b.setAttribute('aria-label','Collapse '+t);
  b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>';
  b.onclick=()=>setC(b,body,t,b.getAttribute('aria-expanded')!=='true');
  if(head.tagName==='H2'){const w=document.createElement('div');w.className='cxh';head.replaceWith(w);w.append(head,b)}else{head.classList.add('cxh');head.appendChild(b)}
  const src=body.querySelector('.find div')||body.querySelector('blockquote')||body.querySelector('.trackr li');let sum=card.querySelector('#finds')?'None of the 40 entries lists the wool separately · 1 thing still to check':src?(src.tagName==='BLOCKQUOTE'?src.textContent.replace(/^\s*Hi [^,]+,\s*/,'').replace(/\s+/g,' ').trim():src.childNodes[0].textContent.trim()):'';
  if(!sum&&card.classList.contains('rcard'))sum='Not started: write your own, or draft with KAYO';
  if(sum){const p=document.createElement('p');p.className='csum';p.textContent=sum.length>120?sum.slice(0,117)+'…':sum;p.hidden=true;card.insertBefore(p,body)}
  if(!booted&&!keepOpen&&!(body.querySelector('#evd:not([hidden])')))setC(b,body,t,false)};
 const run=()=>document.querySelectorAll('#thread .kcard, #thread .mcard, #thread .rcard').forEach(enh);run();booted=true;new MutationObserver(run).observe($('#thread'),{childList:true,subtree:true})})();
/* keep the workspace bar (Show cases / Show side panel) reachable under the sticky header */
(function(){const h=document.querySelector('header');if(!h)return;const set=()=>document.documentElement.style.setProperty('--hdrh',h.getBoundingClientRect().height+'px');set();addEventListener('resize',set)})();

/* phone: secondary workspace controls live behind one menu button; focus targets clear the sticky header + bar */
(function(){const b=$('#wsopt'),c=$('#wsctl'),bar=document.querySelector('.wsx-bar');if(!b)return;
 const set=o=>{b.setAttribute('aria-expanded',o);c.classList.toggle('open',o)};b.onclick=()=>set(b.getAttribute('aria-expanded')!=='true');
 c.addEventListener('click',e=>{if(e.target.closest('button')&&matchMedia('(max-width: 760px)').matches){set(false);b.focus()}});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&c.classList.contains('open')){set(false);b.focus()}});
 const pad=()=>{const h=(document.querySelector('header')?.getBoundingClientRect().height||0)+(bar?.getBoundingClientRect().height||0)+12;document.documentElement.style.scrollPaddingTop=h+'px'};pad();addEventListener('resize',pad);new ResizeObserver(pad).observe(bar)})();

/* never restore an approval or receipt from the back/forward cache: a page shown from bfcache reloads, which starts the reply over */
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
