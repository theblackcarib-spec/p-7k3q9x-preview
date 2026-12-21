/* <kayo-face state="rest|listening|thinking|draftready|done|concerned" size="48" labelled>
   The approved KAYO robot (r4 model), head only, no frame. The locs glow in the state colour
   (approved palette); the visor shows KAYO's light eyes, drawn live: blink, glance, expression.
   Calm at rest. Non-rest states show a text label and are set only by real events.
   Reduced motion: no blink or glance; image, eyes and label still change. */
(()=>{
const BASE=(document.currentScript&&document.currentScript.src)?document.currentScript.src.replace(/[^/]*$/,''):'';
const S={
 rest:      {img:'idle',  l:'',               E:{open:1,happy:.35,smile:.7,concern:0,lx:0,ly:0}},
 listening: {img:'listen',l:'Listening',      E:{open:1,happy:.5,smile:.6,concern:0,lx:0,ly:-.1}},
 thinking:  {img:'think', l:'Thinking',       E:{open:.8,happy:.2,smile:.3,concern:0,lx:.45,ly:-.45}},
 draftready:{img:'done',  l:'Draft ready',    E:{open:1,happy:.5,smile:.75,concern:0,lx:0,ly:.2}},
 done:      {img:'done',  l:'Done',           E:{open:1,happy:.45,smile:.7,concern:0,lx:0,ly:0}},
 concerned: {img:'alert', l:'Needs attention',E:{open:1,happy:.1,smile:0,concern:.8,lx:0,ly:.15}}};
['idle','listen','think','done','alert'].forEach(n=>{const i=new Image();i.src=BASE+'kayo-'+n+'.png'});
const RM=matchMedia('(prefers-reduced-motion: reduce)');
class KayoFace extends HTMLElement{
 static get observedAttributes(){return['state']}
 connectedCallback(){
  if(this._built)return;this._built=1;
  const w=+this.getAttribute('size')||48,h=Math.round(w*.85);
  this.style.display='inline-flex';this.style.alignItems='center';this.style.gap='8px';this.style.verticalAlign='middle';
  this.innerHTML=`<span class="kf-box" role="img" aria-label="KAYO" style="position:relative;display:block;flex:none;width:${w}px;height:${h}px">
    <img alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none">
    <canvas width="256" height="200" style="position:absolute;left:19.75%;top:35.6%;width:60.5%;height:55.3%;pointer-events:none"></canvas></span>
   <span class="kf-label" aria-live="polite" style="font:600 12px/1 Inter,system-ui,sans-serif;letter-spacing:.02em;color:var(--ink,#17294a)"></span>`;
  this.img=this.querySelector('img');this.cv=this.querySelector('canvas');this.g=this.cv.getContext('2d');
  this.E=Object.assign({},this.st().E);this.blinkAt=0;this.look=[0,0];this.lookUntil=0;
  this.apply();
  const loop=t=>{if(!this.isConnected)return;this.step(t/1000);this.raf=requestAnimationFrame(loop)};this.raf=requestAnimationFrame(loop)}
 disconnectedCallback(){cancelAnimationFrame(this.raf);this._built=0}
 attributeChangedCallback(){if(this.img)this.apply()}
 st(){return S[this.getAttribute('state')]||S.rest}
 apply(){const st=this.st();this.img.src=BASE+'kayo-'+st.img+'.png';
  const lab=this.querySelector('.kf-label');lab.textContent=this.hasAttribute('labelled')?st.l:'';
  this.querySelector('.kf-box').setAttribute('aria-label',st.l?'KAYO, '+st.l.toLowerCase():'KAYO');
  if(RM.matches){Object.assign(this.E,st.E);this.draw(1)}}
 step(t){const st=this.st(),E=this.E,k=RM.matches?1:.12;
  for(const key in st.E)E[key]+=(st.E[key]-E[key])*k;
  let bl=1;if(!RM.matches){
   if(t>this.blinkAt)this.blinkAt=t+2.2+Math.random()*3.8;const d=this.blinkAt-t;if(d<.14)bl=Math.abs(d-.07)/.07;
   if(t>this.lookUntil){this.look=Math.random()<.5?[0,0]:[[.5,0],[-.5,0],[0,-.4],[0,.35]][Math.floor(Math.random()*4)];this.lookUntil=t+2+Math.random()*4}}
  this.draw(bl)}
 draw(bl){const g=this.g,W=256,H=200,E=this.E,lxT=E.lx+(RM.matches?0:this.look[0]),lyT=E.ly+(RM.matches?0:this.look[1]);
  this._lx=(this._lx??lxT)+(lxT-(this._lx??lxT))*.15;this._ly=(this._ly??lyT)+(lyT-(this._ly??lyT))*.15;
  g.clearRect(0,0,W,H);
  const grd=g.createRadialGradient(W*.5,H*.42,10,W*.5,H*.5,W*.62);grd.addColorStop(0,'rgba(120,108,98,.62)');grd.addColorStop(.75,'rgba(70,62,56,.55)');grd.addColorStop(1,'rgba(50,44,40,0)');
  g.fillStyle=grd;g.beginPath();g.ellipse(W/2,H/2,W/2-4,H/2-4,0,0,Math.PI*2);g.fill();
  const open=E.open*bl,eyeY=H*.42+this._ly*10,ex=W*.21,lx=this._lx*12;
  g.shadowColor='rgba(255,214,140,1)';g.shadowBlur=22;g.fillStyle='#fffaf0';g.strokeStyle='#fff3d6';g.lineCap='round';
  for(const s of[-1,1]){const x=W/2+s*ex+lx;
   if(E.happy>.75&&open>.5){g.lineWidth=9;g.beginPath();g.arc(x,eyeY+8,16,Math.PI*1.15,Math.PI*1.85);g.stroke()}
   else{const h=Math.max(2,22*open);g.beginPath();g.ellipse(x,eyeY,20,h*1.1,s*E.concern*.25,0,Math.PI*2);g.fill()}
   if(E.concern>.2){g.lineWidth=5;g.globalAlpha=E.concern;g.beginPath();g.moveTo(x-16,eyeY-32+s*-6);g.lineTo(x+16,eyeY-32+s*6);g.stroke();g.globalAlpha=1}}
  const my=H*.73+this._ly*6,mw=40,cu=(E.smile-E.concern*1.2)*16;g.lineWidth=7;g.beginPath();
  g.moveTo(W/2-mw+lx*.6,my-cu*.3);g.quadraticCurveTo(W/2+lx*.6,my+cu,W/2+mw+lx*.6,my-cu*.3);g.stroke();g.shadowBlur=0}
}
customElements.define('kayo-face',KayoFace);
})();
