/* <kayo-face state="rest|listening|thinking|draftready|done|concerned" size="48" labelled>
   Live KAYO face, unframed. Expression lives in the lids and the gaze, not glowing dots.
   Calm at rest. Non-rest states show colour + a text label and are set only by real events.
   Reduced motion: no blink or glance; colour, label and lids still change. */
(()=>{
const S={
 rest:      {c:'#9fbfff',l:'',            lid:.34,slant:0,gaze:[0,0],     brow:[0,0],  mouth:'M-6 9.5 Q0 11.5 6 9.5'},
 listening: {c:'#5aa9ff',l:'Listening',   lid:.12,slant:0,gaze:[0,0],     brow:[-2,-2],mouth:'M-5 9.5 Q0 11 5 9.5'},
 thinking:  {c:'#f0b54a',l:'Thinking',    lid:.42,slant:0,gaze:[1.4,-1.2],brow:[0,-2], mouth:'M-4 10 Q1 9.4 5 10'},
 draftready:{c:'#7fd1ff',l:'Draft ready', lid:.26,slant:0,gaze:[0,.6],    brow:[-1,-1],mouth:'M-6 9 Q0 12 6 9'},
 done:      {c:'#3ccf8e',l:'Done',        lid:.3, slant:0,gaze:[0,0],     brow:[-1,-1],mouth:'M-6 9 Q0 11.5 6 9'},
 concerned: {c:'#ff8a6a',l:'Needs you',   lid:.36,slant:1,gaze:[0,.4],    brow:[2,-3], mouth:'M-5 11 Q0 9 5 11'}};
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const HEAD='#1a2d55';
class KayoFace extends HTMLElement{
 static get observedAttributes(){return['state']}
 connectedCallback(){
  if(this._built)return;this._built=1;
  const s=+this.getAttribute('size')||48,id=this._id=Math.random().toString(36).slice(2,7);
  this.style.display='inline-flex';this.style.alignItems='center';this.style.gap='8px';
  const eye=(cx,k)=>`<g transform="translate(${cx} 0)"><clipPath id="kc${k}${id}"><path d="M-4.6 0 Q0 -4.4 4.6 0 Q0 4 -4.6 0Z"/></clipPath>
    <g clip-path="url(#kc${k}${id})"><rect x="-5" y="-5" width="10" height="10" fill="#e9f0ff"/>
     <g class="kf-iris"><circle r="2.5" class="kf-ic"/><circle r="1.05" fill="#0b1426"/><circle cx=".8" cy="-.8" r=".45" fill="#fff"/></g>
     <rect class="kf-lid" x="-6" y="-5" width="12" height="4" fill="${HEAD}"/></g>
    <path d="M-4.6 0 Q0 -4.4 4.6 0" fill="none" stroke="#0b1426" stroke-width=".7" opacity=".6"/></g>`;
  this.innerHTML=`<svg viewBox="-24 -24 48 48" width="${s}" height="${s}" role="img" aria-label="KAYO" style="overflow:visible;flex:none">
   <defs><radialGradient id="kfh${id}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#2c4673"/><stop offset="1" stop-color="#0f1b33"/></radialGradient></defs>
   <g stroke="#c99a3b" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".95">${[[-13,-5,-6,26],[-15,-4,-7,22],[-11,-4,-3,30],[13,5,6,26],[15,4,7,22],[11,4,3,30]].map(([x,a,b,l])=>`<path d="M${x} -14 q${a} 12 ${b} ${l}"/>`).join('')}<path d="M-12 -16 q12 -9 24 0" stroke-width="4"/></g>
   <rect x="-16" y="-18" width="32" height="36" rx="15" fill="url(#kfh${id})"/>
   <path class="kf-bl" stroke-linecap="round" stroke-width="1.7" fill="none"/><path class="kf-br" stroke-linecap="round" stroke-width="1.7" fill="none"/>
   <g>${eye(-7,'l')}</g><g>${eye(7,'r')}</g>
   <path class="kf-m" stroke-linecap="round" stroke-width="1.7" fill="none"/></svg>
   <span class="kf-label" aria-live="polite" style="font:600 12px/1 Inter,system-ui,sans-serif;letter-spacing:.02em"></span>`;
  this.$=q=>this.querySelector(q);this.$$=q=>this.querySelectorAll(q);this.apply();
  if(!RM.matches){this._blink();this._glance()}}
 disconnectedCallback(){clearTimeout(this._tb);clearTimeout(this._tg)}
 attributeChangedCallback(){if(this.$)this.apply()}
 st(){return S[this.getAttribute('state')]||S.rest}
 lids(h){const st=this.st();this.$$('.kf-lid').forEach((r,i)=>{r.setAttribute('height',.6+h*9.4);r.setAttribute('transform',st.slant?`rotate(${i?-14:14})`:'')})}
 gaze(g){this.$$('.kf-iris').forEach(e=>{e.style.transition=RM.matches?'none':'transform .35s ease';e.style.transform=`translate(${g[0]}px,${g[1]}px)`})}
 apply(){const st=this.st();
  this.$$('.kf-ic').forEach(e=>e.setAttribute('fill',st.c));
  ['.kf-bl','.kf-br','.kf-m'].forEach(q=>this.$(q).setAttribute('stroke',st.c));
  this.$('.kf-bl').setAttribute('d',`M-11 ${-7+st.brow[0]} L-4 ${-7+st.brow[1]}`);
  this.$('.kf-br').setAttribute('d',`M4 ${-7+st.brow[1]} L11 ${-7+st.brow[0]}`);
  this.$('.kf-m').setAttribute('d',st.mouth);
  this.lids(st.lid);this.gaze(st.gaze);
  const lab=this.$('.kf-label');lab.textContent=this.hasAttribute('labelled')?st.l:'';lab.style.color='var(--ink,#17294a)';
  this.$('svg').setAttribute('aria-label',st.l?'KAYO, '+st.l.toLowerCase():'KAYO')}
 _blink(){this._tb=setTimeout(()=>{if(!this.isConnected)return;this.lids(1);setTimeout(()=>this.lids(this.st().lid),120);this._blink()},3800+Math.random()*3400)}
 _glance(){this._tg=setTimeout(()=>{if(!this.isConnected)return;const b=this.st().gaze,d=[[1.4,0],[-1.4,0],[0,-1],[0,.9]][Math.floor(Math.random()*4)];
   this.gaze([b[0]+d[0],b[1]+d[1]]);setTimeout(()=>this.gaze(this.st().gaze),1500);this._glance()},6000+Math.random()*6000)}
}
customElements.define('kayo-face',KayoFace);
})();
