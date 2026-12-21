/* <kayo-face state="rest|listening|thinking|done|concerned" size="48" labelled>
   Live KAYO face: light eyes that blink and glance, brows and mouth for expression.
   Calm at rest. State colour + a text label only for real states. Reduced motion: no eye motion, colour/label still change. */
(()=>{
const STATES={
 rest:{c:'var(--kf-rest,#cfe0ff)',l:'',brow:[0,0],mouth:'M-7 9 Q0 12 7 9'},
 listening:{c:'#5aa9ff',l:'Listening',brow:[-2,-2],mouth:'M-6 9 Q0 11 6 9'},
 thinking:{c:'#f0b54a',l:'Thinking',brow:[0,-2],mouth:'M-4 10 Q2 9 6 10'},
 done:{c:'#3ccf8e',l:'Done',brow:[-1,-1],mouth:'M-8 8 Q0 15 8 8'},
 concerned:{c:'#ff8a6a',l:'Needs you',brow:[2,-3],mouth:'M-6 11 Q0 8 6 11'}};
const RM=matchMedia('(prefers-reduced-motion: reduce)');
class KayoFace extends HTMLElement{
 static get observedAttributes(){return['state']}
 connectedCallback(){
  const s=+this.getAttribute('size')||48;
  this.style.display='inline-flex';this.style.alignItems='center';this.style.gap='8px';
  this.innerHTML=`<svg viewBox="-24 -24 48 48" width="${s}" height="${s}" role="img" aria-label="KAYO" style="overflow:visible;flex:none">
   <defs><radialGradient id="kfh${this._id=Math.random().toString(36).slice(2,7)}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#2c4673"/><stop offset="1" stop-color="#0f1b33"/></radialGradient>
   <filter id="kfg${this._id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
   <g class="kf-locs" stroke="#c99a3b" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".95"><path d="M-13 -14 q-5 12 -6 26"/><path d="M-15 -14 q-4 12 -7 22"/><path d="M-11 -14 q-4 12 -3 30"/><path d="M13 -14 q5 12 6 26"/><path d="M15 -14 q4 12 7 22"/><path d="M11 -14 q4 12 3 30"/><path d="M-12 -16 q12 -9 24 0" stroke-width="4"/></g>
   <rect x="-16" y="-18" width="32" height="36" rx="15" fill="url(#kfh${this._id})"/>
   <g class="kf-face" filter="url(#kfg${this._id})">
    <path class="kf-bl" d="M-11 -6 L-4 -6" stroke-linecap="round" stroke-width="1.8" fill="none"/>
    <path class="kf-br" d="M4 -6 L11 -6" stroke-linecap="round" stroke-width="1.8" fill="none"/>
    <g class="kf-eyes"><ellipse class="kf-e" cx="-7.5" cy="0" rx="3.4" ry="3.4"/><ellipse class="kf-e" cx="7.5" cy="0" rx="3.4" ry="3.4"/></g>
    <path class="kf-m" stroke-linecap="round" stroke-width="1.8" fill="none"/>
   </g></svg><span class="kf-label" aria-live="polite" style="font:600 12px/1 Inter,system-ui,sans-serif;letter-spacing:.02em"></span>`;
  this.$=q=>this.querySelector(q);this.apply();
  if(!RM.matches){this._blink();this._glance()}}
 disconnectedCallback(){clearTimeout(this._tb);clearTimeout(this._tg)}
 attributeChangedCallback(){if(this.$)this.apply()}
 apply(){const st=STATES[this.getAttribute('state')]||STATES.rest;
  this.$('.kf-eyes').setAttribute('fill',st.c);
  ['.kf-bl','.kf-br','.kf-m'].forEach(q=>this.$(q).setAttribute('stroke',st.c));
  this.$('.kf-bl').setAttribute('d',`M-11 ${-6+st.brow[0]} L-4 ${-6+st.brow[1]}`);
  this.$('.kf-br').setAttribute('d',`M4 ${-6+st.brow[1]} L11 ${-6+st.brow[0]}`);
  this.$('.kf-m').setAttribute('d',st.mouth);
  const lab=this.$('.kf-label');lab.textContent=this.hasAttribute('labelled')?st.l:'';lab.style.color=st.c;
  this.$('svg').setAttribute('aria-label',st.l?'KAYO, '+st.l.toLowerCase():'KAYO')}
 _blink(){this._tb=setTimeout(()=>{const e=this.$('.kf-eyes');if(!e)return;e.style.transition='transform .09s';e.style.transformOrigin='0 0';e.style.transform='scaleY(.1)';
   setTimeout(()=>{e.style.transform=''},110);this._blink()},3800+Math.random()*3400)}
 _glance(){this._tg=setTimeout(()=>{const e=this.$('.kf-eyes');if(!e)return;const d=[[1.6,0],[-1.6,0],[0,-1.2],[0,1],[0,0]][Math.floor(Math.random()*5)];
   e.style.transition='transform .35s ease';e.style.transform=`translate(${d[0]}px,${d[1]}px)`;setTimeout(()=>{e.style.transform=''},1400);this._glance()},6000+Math.random()*6000)}
}
customElements.define('kayo-face',KayoFace);
})();
