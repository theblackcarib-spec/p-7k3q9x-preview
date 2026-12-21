/* shared component: 'From request to decision' carousel (home + study). Needs #ctabs, #car, #cprev, #cnext and kayo-face.js */
(()=>{const $=s=>document.querySelector(s);if(!$('#ctabs'))return;
(()=>{const SEC=[
 {k:'trade',name:'Global Trade',acc:'#2f5fb3',concept:0,
  req:{who:'Maya · import manager',av:'M',t:'Are we declaring the right value on our suits? Entry list attached.',file:['ERP','Sample ERP record · 40 entries'],cap:'The deadline comes with it: the next shipment leaves in 21 days.'},
  brief:{t:'None of the 40 entries lists the wool as a separate cost.',src:['Entry list, 40 of 40'],law:['19 U.S.C. 1401a','https://www.law.cornell.edu/uscode/text/19/1401a'],draft:'Hi Maya, thanks for the entry list. I can\'t say yet whether the value\'s right. I need three things from you first…'},
  dec:{who:'Andre · trade consultant',av:'A',t:'Reads the brief, edits the draft, and approves what goes to Maya.',ok:'Approved by Andre · request for 3 records',cap:'Nothing goes out until someone with authority approves it.'},
  cta:['Work the full case in Global Trade','global-trade.html']},
 {k:'audiology',name:'Audiology',acc:'#0b6b62',concept:1,
  req:{who:'Rosa · patient',av:'R',t:'Her follow-up call dropped halfway. Voicemail: "Calling back about my fitting. The left one whistles."',file:['EHR','Sample patient record · voicemail 0:38'],cap:'Her two-week check after the fitting is due this week.'},
  brief:{t:'Known: fitted on 2 Dec, left aid whistling. Unknown: whether it\'s the fit or wax, and when Rosa can come in.',src:['Fitting record','Voicemail'],draft:'Hi Rosa, sorry the call dropped. Could you come in Thursday morning so we can check the left aid?'},
  dec:{who:'Sam · clinic coordinator',av:'S',t:'Checks with the audiologist before rebooking, then sends the invite.',ok:'Rebooked after Dr. Okafor agreed · feedback check, Thursday 10:00',cap:'The coordinator books; the audiologist decides what the visit is.'}},
 {k:'logistics',name:'Logistics',acc:'#9a5212',concept:1,
  req:{who:'Store 14 · receiving',av:'S',t:'Our dock is under repair Tuesday. We can\'t take deliveries until Wednesday.',file:['TMS','Sample dispatch queue · 3 loads'],cap:'Three loads are routed to Store 14 on Tuesday.'},
  brief:{t:'Three loads affected. One is frozen and can\'t wait a day. Next free dock slot: Wednesday 07:00. Driver hours allow it.',src:['Manifest','Dock schedule'],draft:'Frozen load moves to the Store 9 cross-dock Tuesday. Dry loads deliver to Store 14 Wednesday 07:00.'},
  dec:{who:'Ana · dispatcher',av:'A',t:'Checks the plan against the trucks and drivers, then reschedules.',ok:'Rescheduled by Ana · frozen to Store 9, dry Wednesday 07:00',cap:'KAYO proposes the plan; the dispatcher commits the trucks.'}},
 {k:'claims',name:'Insurance claims',acc:'#7a4fc2',concept:1,
  req:{who:'Policyholder · water damage',av:'P',t:'A pipe burst under the kitchen sink. Photos and the repair estimate are attached.',file:['API','Sample claims feed · 6 photos, $8,400 estimate'],cap:'The claim was filed this morning.'},
  brief:{t:'The policy covers sudden escape of water. Missing: a plumber\'s report showing the cause and the date. The photos show two rooms; the estimate covers three.',src:['Policy wording','Photos','Estimate'],draft:'Thanks for the photos. To move your claim forward, please send the plumber\'s report on the burst pipe.'},
  dec:{who:'Priya · adjuster',av:'P',t:'Decides what proof is still needed before anything is paid.',ok:'Requested by Priya · plumber\'s report; claim stays open',cap:'KAYO finds the gap; the adjuster decides what to ask for.'}},
 {k:'legal',name:'Legal intake',acc:'#9a3b4f',concept:1,
  req:{who:'New client · tenancy dispute',av:'N',t:'My landlord kept my deposit and won\'t answer. Can you help?',file:['PDF','Lease · 12 pages'],cap:'Intake form received; no advice given yet.'},
  brief:{t:'The landlord\'s company name matches a party in an existing client matter. Unknown: whether it\'s the same company.',src:['Intake form','Matter list'],draft:'Thank you for reaching out. Before we can discuss your situation, we need to complete a standard check.'},
  dec:{who:'James · attorney',av:'J',t:'Pauses intake until the conflict check clears.',ok:'Paused by James · conflict check opened',cap:'No advice goes out until the lawyer clears the conflict.'}}];
 const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const T=$('#ctabs'),C=$('#car');
 T.innerHTML=SEC.map((s,i)=>`<button type="button" role="tab" id="ct-${s.k}" aria-controls="cp-${s.k}" aria-selected="${i?'false':'true'}" tabindex="${i?-1:0}" style="--acc:${s.acc}">${esc(s.name)}${s.concept?' <small>Concept</small>':''}</button>`).join('');
 C.innerHTML=SEC.map(s=>`<div class="cpanel" role="tabpanel" id="cp-${s.k}" aria-labelledby="ct-${s.k}" style="--acc:${s.acc}">
  <p class="ptag"><b>${esc(s.name)}</b>${s.concept?'<span class="cpt-l">Concept</span>':'<span class="live-l">Open to try</span>'}</p>
  <ol class="st3">
   <li class="sc"><span class="n">1 · The request</span><h3>Work arrives with its files</h3>
    <div class="mini"><div class="who"><span class="av">${esc(s.req.av)}</span>${esc(s.req.who)}</div>${esc(s.req.t)}<div class="att" style="margin-top:8px"><i>${esc(s.req.file[0])}</i>${esc(s.req.file[1])}</div></div>
    <p class="cap">${esc(s.req.cap)}</p></li>
   <li class="sc"><span class="n">2 · The brief</span><h3>KAYO prepares it, with sources</h3>
    <div class="mini"><div class="who"><kayo-face size="26"></kayo-face>KAYO</div>${esc(s.brief.t)}<div class="srcs">${s.brief.src.map(x=>`<span class="src">${esc(x)}</span>`).join('')}${s.brief.law?`<a class="src" href="${s.brief.law[1]}" target="_blank" rel="noopener">${esc(s.brief.law[0])}</a>`:''}</div></div>
    <div class="mini"><div class="who">Draft · editable</div>${esc(s.brief.draft)}</div></li>
   <li class="sc"><span class="n">3 · The decision</span><h3>A person makes the call</h3>
    <div class="mini"><div class="who"><span class="av">${esc(s.dec.av)}</span>${esc(s.dec.who)}</div>${esc(s.dec.t)}</div>
    <div class="signed"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3 3 6-6.5"/></svg><span>${esc(s.dec.ok)}</span></div>
    <p class="cap">${esc(s.dec.cap)}</p></li>
  </ol>${s.cta?`<div class="go"><a class="b pri" href="${s.cta[1]}">${esc(s.cta[0])}</a></div>`:'<p class="cnote">A concept: this field\'s workspace isn\'t open yet.</p>'}</div>`).join('');
 const tabs=[...T.children],panels=[...C.children];let cur=0;
 const show=(i,scroll=true,focus=false)=>{cur=(i+SEC.length)%SEC.length;tabs.forEach((t,j)=>{t.setAttribute('aria-selected',j===cur);t.tabIndex=j===cur?0:-1});
  panels.forEach((p,j)=>{const off=j!==cur;p.inert=off;p.toggleAttribute('inert',off);p.setAttribute('aria-hidden',off)});if(scroll)C.scrollTo({left:panels[cur].offsetLeft-C.offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  if(focus)tabs[cur].focus();{const t=tabs[cur];T.scrollTo({left:t.offsetLeft-T.offsetLeft-8,behavior:'auto'})}};
 tabs.forEach((t,i)=>{t.onclick=()=>show(i);t.onkeydown=e=>{const m={ArrowRight:1,ArrowLeft:-1}[e.key];if(m){e.preventDefault();show(cur+m,true,true)}if(e.key==='Home'){e.preventDefault();show(0,true,true)}if(e.key==='End'){e.preventDefault();show(SEC.length-1,true,true)}}});
 $('#cprev').onclick=()=>show(cur-1);$('#cnext').onclick=()=>show(cur+1);
 let st;C.addEventListener('scroll',()=>{clearTimeout(st);st=setTimeout(()=>{const i=Math.round(C.scrollLeft/C.clientWidth);if(i!==cur)show(i,false)},120)});
 window.carShow=k=>{const i=SEC.findIndex(x=>x.k===k);if(i>=0)show(i)};show(0,false);
 /* plays by itself; Pause/Play always available; holds while hovered, focused or off screen; off under reduced motion */
 const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,nav=$('.carnav');let playing=!RM,hold=false,vis=false,timer;
 const pb=document.createElement('button');pb.type='button';pb.className='b';pb.id='cplay';nav.prepend(pb);
 const label=()=>{pb.textContent=playing?'Pause':'Play';pb.setAttribute('aria-label',playing?'Pause the examples':'Play the examples')};label();
 const tick=()=>{clearTimeout(timer);if(playing)timer=setTimeout(()=>{if(playing&&!hold&&vis&&!document.hidden){const y=scrollY;show(cur+1);if(scrollY!==y)scrollTo(0,y)}tick()},9000)};
 pb.onclick=()=>{playing=!playing;label();tick()};
 const box=$('#how');box.addEventListener('mouseenter',()=>hold=true);box.addEventListener('mouseleave',()=>hold=false);
 box.addEventListener('focusin',()=>hold=true);box.addEventListener('focusout',e=>{if(!box.contains(e.relatedTarget))hold=false});
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{vis=es.some(e=>e.isIntersecting)}).observe(box);else vis=true;
 tick()})();

})();
