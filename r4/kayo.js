import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const box=$('#kayo'),cv=$('#kc'),cap=$('#kcap'),back=$('#kback'),handle=$('#khandle');
const ST={idle:['Ready','#d7a54a',.35],listen:['Listening','#2fb3a3',1],think:['Thinking','#8b5cf6',1],speak:['Speaking','#e0a93a',1.1],done:['Done','#43b56b',1],alert:['Needs attention','#e0663a',1.2]};
const CARAMEL=new T.Color('#d49a5f');
const store=window.DBS||{get(){return null},set(){}};
/* ---------- the parts of the page that must work even with no 3D ---------- */
let hidden=store.get('kayo-off')==='1',side='right',busy=false;
function stopVoice(){try{speechSynthesis.cancel()}catch(e){}speaking=false}
function setHiddenUI(h){box.style.display=h?'none':'block';{const kh=document.getElementById('khandle');if(kh)kh.hidden=h}back.style.display=h?'inline-flex':'none';store.set('kayo-off',h?'1':'0')}
function off(){if(hidden)return;hidden=true;stopVoice();closeAsk();cap.classList.remove('on');setState('idle');
 const fallback=setTimeout(()=>{finishOff()},reduced||!ready?0:4200);
 if(reduced||!ready){return}
 side=boxCenter()<innerWidth/2?'left':'right';exitDoor(()=>{clearTimeout(fallback);finishOff()})}
function finishOff(){walk=null;doorG&&(doorG.visible=false);restoreCanvas();setHiddenUI(true);if(root){root.position.set(0,0,0);root.rotation.y=0;fadeTo(1)}busy=false}
function on(){if(!hidden)return;hidden=false;setHiddenUI(false);if(reduced||!ready){setState('idle');return}enterDoor()}
$('#khide').onclick=off;back.onclick=on;
const boxCenter=()=>{const r=box.getBoundingClientRect();return r.left+r.width/2};
/* size: Default / Smaller, remembered */
function setSize(s){box.classList.toggle('small',s==='small');$('#ksize').textContent=s==='small'?'+':'−';$('#ksize').setAttribute('aria-label',s==='small'?'Make KAYO larger':'Make KAYO smaller');store.set('kayo-size',s);size()}
$('#ksize').onclick=()=>setSize(box.classList.contains('small')?'default':'small');
/* ---------- 3D ---------- */
let ready=false,R,S,cam,hemi,root,mesh,bones={},rest={},U,face,fctx,ftex,doorG,doorPanel,occ;
const PHONE=matchMedia('(max-width:700px)').matches;let calm=PHONE;
let state='idle',speaking=false,nod=0,gest=0,walk=null,lastIdle=0,blinkAt=2,lookYou=0;
const E={open:1,happy:.35,mouth:0,smile:.7,concern:0,lx:0,ly:0},tgt={yaw:0,pitch:0,happy:.35,smile:.7,concern:0,lx:0,ly:0};
let glow=new T.Color(ST.idle[1]),glowAmt=ST.idle[2],gTarget=new T.Color(ST.idle[1]),gAmtT=ST.idle[2];
const WU=2*5.1*Math.tan(11*Math.PI/180); // world units visible over canvas height at z=0
let baseW=0,extra=0;
function size(){if(!R)return;const w=box.clientWidth,h=box.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
try{
 R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'});
 R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
 S=new T.Scene();cam=new T.PerspectiveCamera(22,1,.05,50);cam.position.set(0,1.02,5.1);cam.lookAt(0,.92,0);
 hemi=new T.HemisphereLight(0xfff4e6,0x6b5a48,1.5);S.add(hemi);
 const key=new T.DirectionalLight(0xffffff,1.9);key.position.set(1.5,2.5,3);S.add(key);
 const rim=new T.DirectionalLight(0xffe2b8,1.2);rim.position.set(-2,2,-2);S.add(rim);
 new ResizeObserver(size).observe(box);size();
}catch(e){R=null}
if(!R){box.style.display='none';back.style.display='none'}
else new GLTFLoader().load('kayo.glb',g=>{
 root=g.scene;S.add(root);root.updateMatrixWorld(true);
 root.traverse(n=>{if(n.isSkinnedMesh)mesh=n;if(n.isBone){bones[n.name]=n;rest[n.name]=n.quaternion.clone()}});
 mesh.frustumCulled=false;
 const geo=mesh.geometry,pos=geo.attributes.position,ji=geo.attributes.skinIndex,jw=geo.attributes.skinWeight;
 const C=(a,i,k)=>[a.getX,a.getY,a.getZ,a.getW][k].call(a,i);
 const names=mesh.skeleton.bones.map(b=>b.name),hb=['Head','head_end','headfront'].map(n=>names.indexOf(n));
 const c=new T.Vector3(0,1.40,.10),v=new T.Vector3(),aL=new Float32Array(pos.count);
 for(let i=0;i<pos.count;i++){let w=0;for(let k=0;k<4;k++)if(hb.includes(C(ji,i,k)))w+=C(jw,i,k);
  v.fromBufferAttribute(pos,i);mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);
  const dx=v.x-c.x,dy=(v.y-c.y)*.85,dz=v.z-c.z,d=Math.hypot(dx,dy,dz);
  let L=(w>.5&&d>.28)?1:0;if(v.z>.30&&Math.abs(v.x)<.24&&v.y>1.22&&v.y<1.6)L=0;
  if(w<=.5&&v.y>.95&&Math.abs(v.x)>.16&&v.z<.25&&Math.abs(v.x)<.42&&d>.25)L=.8;aL[i]=L}
 geo.setAttribute('aLoc',new T.BufferAttribute(aL,1));
 const m=mesh.material=mesh.material.clone();m.transparent=true;
 U={uLoc:{value:glow},uGlow:{value:glowAmt},uTint:{value:CARAMEL},uT:{value:0}};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aLoc;varying float vLoc;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLoc=aLoc;vP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLoc;varying vec3 vP;uniform vec3 uLoc;uniform float uGlow;uniform vec3 uTint;uniform float uT;')
   .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(uTint,vec3(1.0),vLoc);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,uLoc,.55),vLoc);')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat fl=.75+.25*sin(uT*2.2+vP.y*40.0+vP.x*25.0);totalEmissiveRadiance+=uLoc*uGlow*vLoc*fl*.9;')};
 /* live face */
 const fc=document.createElement('canvas');fc.width=256;fc.height=200;fctx=fc.getContext('2d');ftex=new T.CanvasTexture(fc);ftex.colorSpace=T.SRGBColorSpace;
 const fg=new T.PlaneGeometry(.40,.31,12,1);const p=fg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,-x*x*1.4)}
 face=new T.Mesh(fg,new T.MeshBasicMaterial({map:ftex,transparent:true,toneMapped:false,depthWrite:false}));face.renderOrder=10;
 const head=bones.Head;head.updateMatrixWorld(true);const wq=new T.Quaternion();head.getWorldQuaternion(wq);
 face.position.copy(head.worldToLocal(new T.Vector3(0,1.305,.452)));face.quaternion.copy(wq.invert());const ws=new T.Vector3();head.getWorldScale(ws);face.scale.set(1/ws.x,1/ws.y,1/ws.z);head.add(face);
 buildDoor();ready=true;
 setSize(store.get('kayo-size')||(PHONE?'small':'default'));
 if(hidden){setHiddenUI(true)}else{setHiddenUI(false);setState('idle')}
 setTimeout(()=>typeof yieldCheck==='function'&&yieldCheck(),50);
 if(!calm)setTimeout(()=>!calm&&notice('Regulatory watch','A sample notice arrived. It touches none of your saved products. No action needed.'),15000);
},undefined,()=>{box.style.display='none';back.style.display='none'});

/* ---------- the door: frame, hinged panel, and an invisible wall so KAYO vanishes inside ---------- */
function buildDoor(){doorG=new T.Group();doorG.visible=false;S.add(doorG);
 const gold=new T.MeshStandardMaterial({color:0xc9a24e,metalness:.7,roughness:.35}),car=new T.MeshStandardMaterial({color:0xc98a4f,roughness:.45,metalness:.1});
 const W=.62,H=1.5,t=.05;
 const fr=(w,h,x,y)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,.08),gold);m.position.set(x,y,0);doorG.add(m)};
 fr(t,H+t,-W/2,H/2);fr(t,H+t,W/2,H/2);fr(W+t,t,0,H+t/2);
 const dark=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({color:0x1a1410}));dark.position.set(0,H/2,-.35);doorG.add(dark);
 const hinge=new T.Group();hinge.position.set(-W/2,0,.02);doorG.add(hinge);
 doorPanel=new T.Mesh(new T.BoxGeometry(W-.02,H-.02,.04),car);doorPanel.position.set((W-.02)/2,H/2,0);hinge.add(doorPanel);
 const knob=new T.Mesh(new T.SphereGeometry(.025,12,12),gold);knob.position.set(W-.1,H/2,.04);hinge.add(knob);
 doorG.userData.hinge=hinge;
 const wall=new T.Shape();wall.moveTo(-3,-1);wall.lineTo(3,-1);wall.lineTo(3,4);wall.lineTo(-3,4);wall.lineTo(-3,-1);
 const hole=new T.Path();hole.moveTo(-W/2,0);hole.lineTo(-W/2,H);hole.lineTo(W/2,H);hole.lineTo(W/2,0);hole.lineTo(-W/2,0);wall.holes.push(hole);
 occ=new T.Mesh(new T.ShapeGeometry(wall),new T.MeshBasicMaterial({colorWrite:false}));occ.renderOrder=-1;doorG.add(occ)}
function fadeTo(a){if(!mesh)return;mesh.material.opacity=a;face&&(face.material.opacity=a)}
/* widen the canvas toward the nearest screen edge so the door can stand there, keeping KAYO in place */
function widenFor(sd){const r=box.getBoundingClientRect();baseW=r.width;extra=Math.max(80,sd==='right'?innerWidth-r.right+70:r.left+70);
 box.style.top=r.top+'px';box.style.bottom='auto';box.style.right='auto';box.style.width=(baseW+extra)+'px';box.style.left=(sd==='right'?r.left:r.left-extra)+'px';
 size();const k=WU/box.clientHeight,shift=(sd==='right'?1:-1)*extra/2*k;cam.position.x=shift;cam.lookAt(shift,.92,0);
 const dx=(sd==='right'?1:-1)*(baseW/2+extra-70)*k;doorG.position.set(dx,0,-.15);doorG.rotation.y=0;return dx}
function restoreCanvas(){box.classList.remove('walking');if(!baseW)return;const r=box.getBoundingClientRect();if(box.style.left&&side==='left')box.style.left=(r.left+extra)+'px';box.style.width='';baseW=0;extra=0;cam.position.x=0;cam.lookAt(0,.92,0);size()}
function exitDoor(done){busy=true;box.classList.add('walking');const dx=widenFor(side);doorG.visible=true;doorG.userData.hinge.rotation.y=0;walk={mode:'out',t:0,dx,done}}
function enterDoor(){busy=true;box.classList.add('walking');const dx=widenFor(side);doorG.visible=true;doorG.userData.hinge.rotation.y=0;root.position.set(dx,0,-.7);root.rotation.y=Math.PI;fadeTo(1);setState('idle');walk={mode:'in',t:0,dx,done:()=>{doorG.visible=false;restoreCanvas();busy=false;walk=null}};
 setTimeout(()=>{if(walk&&walk.mode==='in'){walk.done();root.position.set(0,0,0);root.rotation.y=0}},6000)}

/* ---------- face ---------- */
function drawFace(){const g=fctx,W=256,H=200;g.clearRect(0,0,W,H);
 const grd=g.createRadialGradient(W*.5,H*.42,10,W*.5,H*.5,W*.62);grd.addColorStop(0,'rgba(120,108,98,.62)');grd.addColorStop(.75,'rgba(70,62,56,.55)');grd.addColorStop(1,'rgba(50,44,40,0)');
 g.fillStyle=grd;g.beginPath();g.ellipse(W/2,H/2,W/2-4,H/2-4,0,0,Math.PI*2);g.fill();
 const eyeY=H*.42+E.ly*10,ex=W*.21,lx=E.lx*12;
 g.shadowColor='rgba(255,214,140,1)';g.shadowBlur=22;g.fillStyle='#fffaf0';g.strokeStyle='#fff3d6';g.lineCap='round';
 for(const s of[-1,1]){const x=W/2+s*ex+lx;
  if(E.happy>.75&&E.open>.5){g.lineWidth=9;g.beginPath();g.arc(x,eyeY+8,16,Math.PI*1.15,Math.PI*1.85);g.stroke()}
  else{const h=Math.max(2,22*E.open);g.beginPath();g.ellipse(x,eyeY,20,h*1.1,s*E.concern*.25,0,Math.PI*2);g.fill()}
  if(E.concern>.2){g.lineWidth=5;g.globalAlpha=E.concern;g.beginPath();g.moveTo(x-16,eyeY-32+s*-6);g.lineTo(x+16,eyeY-32+s*6);g.stroke();g.globalAlpha=1}}
 const my=H*.73+E.ly*6,mw=40;g.lineWidth=7;g.beginPath();
 if(E.mouth>.08){g.fillStyle='#fff6e2';g.ellipse(W/2+lx*.6,my,mw*.55,4+E.mouth*15,0,0,Math.PI*2);g.fill()}
 else{const cu=(E.smile-E.concern*1.2)*16;g.moveTo(W/2-mw+lx*.6,my-cu*.3);g.quadraticCurveTo(W/2+lx*.6,my+cu,W/2+mw+lx*.6,my-cu*.3);g.stroke()}
 g.shadowBlur=0;ftex.needsUpdate=true}

/* ---------- states, speech, notices ---------- */
function setState(s){state=s;const d=ST[s];gTarget.set(d[1]);gAmtT=d[2];$('#kstate span').textContent=d[0];$('#kstate').style.setProperty('--sc',d[1]);
 tgt.concern=s==='alert'?1:0;tgt.happy=s==='done'?1:(s==='idle'?.35:.5);tgt.smile=s==='alert'?.1:.75}
function caption(t,ms){cap.textContent=t;cap.classList.add('on');clearTimeout(cap._t);if(ms)cap._t=setTimeout(()=>cap.classList.remove('on'),ms)}
function say(text,voice){if(hidden)return;setState('think');setTimeout(()=>{if(hidden)return;setState('speak');caption(text);speaking=true;
 const end=()=>{speaking=false;setState('done');setTimeout(()=>{if(state==='done')setState('idle')},2400);setTimeout(()=>cap.classList.remove('on'),6000)};
 if(voice&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.onend=end;u.onerror=end;speechSynthesis.speak(u)}else setTimeout(end,Math.max(2200,text.length*55))},700)}
function notice(title,text,crit){if(hidden)return;const n=$('#knote');n.className='knote on'+(crit?' crit':'');n.innerHTML=`<button type="button" aria-label="Dismiss">×</button><b>${title}</b><span>${text}</span>`;n.querySelector('button').onclick=()=>n.className='knote';nod=1;if(!crit)setTimeout(()=>{n.className='knote'},9000)}
/* ---------- Ask KAYO: type or talk; nothing listens until Talk is pressed ---------- */
const ask=$('#kask'),askp=$('#kaskp');
/* focus returns to whichever control opened Ask, if it is still visible and usable; the edge handle is only the fallback (Dot 12:00) */
let opener=null;function usable(el){if(!el||!el.isConnected||el.hidden||el.disabled)return false;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return false;let n=el;while(n&&n!==document.body){if(n.hidden||getComputedStyle(n).display==='none')return false;n=n.parentElement}const r=el.getBoundingClientRect();if(r.width<1||r.height<1)return false;if(r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight)return false;const x=Math.min(Math.max(r.left+r.width/2,0),innerWidth-1),y=Math.min(Math.max(r.top+r.height/2,0),innerHeight-1),hit=document.elementFromPoint(x,y);return !!hit&&(hit===el||el.contains(hit))}
function refocus(){const o=opener;opener=null;const t=usable(o)?o:(usable(handle)?handle:(usable(ask)?ask:null));if(t)t.focus({preventScroll:true})}
function openAsk(){calm=false;box.classList.remove('aside');{const r=box.getBoundingClientRect();box.classList.toggle('side-l',r.left+r.width/2<innerWidth/2)}askp.hidden=false;ask.setAttribute('aria-expanded','true');$('#kq').focus();lookYou=2;tgt.pitch=-.06;requestAnimationFrame(makeRoom)}
/* the open conversation is part of KAYO: the page gains room below so nothing ends up stuck under the panel */
function makeRoom(){if(docked||askp.hidden)return;const r=askp.getBoundingClientRect(),b=box.getBoundingClientRect();const top=Math.min(r.top,b.top);document.body.style.paddingBottom=Math.max(0,Math.ceil(innerHeight-top)+8)+'px'}
function closeAsk(){if(docked){closeDocked();return}askp.hidden=true;document.body.style.paddingBottom='';holdYield=false;ask.setAttribute('aria-expanded','false');setTimeout(()=>typeof yieldCheck==='function'&&yieldCheck(),60);;if(state==='listen')setState('idle')}
ask.onclick=()=>{if(askp.hidden){opener=ask;openAsk()}else{closeAsk();refocus()}};
const ANS=[[/price|cost|pay|pack|\$/i,'Practice for free. When you\'re ready for client work, a starter pack is 3 cases for $50, and unused cases carry over for 12 months. You bill your clients directly.'],
 [/sample|demo|try|case/i,'Pick Global Trade, choose your role, then press Try this sample case. It runs in place, and nothing is sent anywhere.'],
 [/field|industr|health|bank|legal|construct/i,'Global Trade is open now. For other industries, open Browse all industries. Fields still in development let you help shape them.'],
 [/who|what are you|kayo/i,'I\'m KAYO: Knowledge Activates Your Ownership. I read the rules, prepare the work and show every source. Then I stop, and you decide.'],
 [/sign|account|seat|join/i,'Take Your Seat lets you start or sign in. Shape the platform is for helping decide what we build next.']];
function answer(q){const a=(ANS.find(([r])=>r.test(q))||[0,'In this preview I can point you around the page: pricing, the sample case, fields, or how to start. Ask me one of those.'])[1];closeAsk();say(a,false)/* public read-aloud OFF: unverified whether answer text leaves the device (Dot 07:48) */}
$('#kform').onsubmit=e=>{e.preventDefault();const q=$('#kq').value.trim();if(q){$('#kq').value='';answer(q)}};
/* public Ask KAYO is text only: no microphone, no speech recognition (Dot, 07:43). Voice, if it comes later, is signed-in only, off by default, with who processes the audio shown beside the mic before it starts. */
/* ---------- drag; keyboard users use the Smaller and Off buttons instead ---------- */
let drag=null;
cv.addEventListener('pointerdown',e=>{if(busy)return;drag={x:e.clientX,y:e.clientY,r:box.getBoundingClientRect(),moved:false};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5)drag.moved=true;if(!drag.moved)return;box.classList.add('drag');
 box.style.left=Math.max(0,Math.min(innerWidth-drag.r.width,drag.r.left+dx))+'px';box.style.top=Math.max(0,Math.min(innerHeight-drag.r.height,drag.r.top+dy))+'px';box.style.right='auto';box.style.bottom='auto'});
cv.addEventListener('pointercancel',()=>{if(drag){drag=null;box.classList.remove('drag');setTimeout(yieldCheck,60)}});cv.addEventListener('pointerup',()=>{const was=drag&&drag.moved;if(was){holdYield=false;setTimeout(yieldCheck,60)}box.classList.toggle('side-l',box.getBoundingClientRect().left+box.offsetWidth/2<innerWidth/2);drag=null;box.classList.remove('drag');if(!was&&!hidden)openAsk()});
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea'))lookYou=1.5;if(e.key==='Escape'&&docked){closeDocked();return}if(e.key==='Escape'&&!askp.hidden){closeAsk();requestAnimationFrame(refocus)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&walk){const d=walk.done;walk=null;if(hidden)finishOff();else{d&&d();root&&root.position.set(0,0,0);root&&(root.rotation.y=0)}}});

/* ---------- frame loop ---------- */
const qa=new T.Quaternion(),qp=new T.Quaternion(),qw=new T.Quaternion(),ax=new T.Vector3();
function rotW(name,axis,ang){const b=bones[name];if(!b||!ang)return;b.parent.getWorldQuaternion(qp);b.getWorldQuaternion(qw);qa.setFromAxisAngle(ax.copy(axis),ang);qw.premultiply(qa);b.quaternion.copy(qp.invert().multiply(qw));b.updateMatrixWorld(true)}
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),lerp=(a,b,t)=>a+(b-a)*t;
const clk=new T.Clock();
function frame(){requestAnimationFrame(frame);if(!ready||document.hidden||box.style.display==='none')return;
 const dt=Math.min(clk.getDelta(),.05),t=clk.elapsedTime;U.uT.value=t;
 glow.lerp(gTarget,dt*3);glowAmt=lerp(glowAmt,gAmtT,dt*3);U.uGlow.value=glowAmt*(state==='alert'?(.8+.2*Math.sin(t*3)):1);
 if(state==='idle'&&!walk&&!calm&&t-lastIdle>4+Math.random()*4){lastIdle=t;const r=Math.random();
  if(lookYou>0||r<.35){tgt.yaw=0;tgt.pitch=-.05;tgt.lx=0;tgt.ly=0}else if(r<.7){tgt.yaw=box.getBoundingClientRect().left>innerWidth/2?-.45:.45;tgt.pitch=.04;tgt.lx=tgt.yaw<0?-.8:.8;tgt.ly=.2}else{tgt.yaw=.1;tgt.pitch=-.02;tgt.lx=.3;tgt.ly=-.2}}
 if(state==='listen'||state==='speak'||lookYou>.3){tgt.yaw=0;tgt.lx=0;tgt.ly=-.1}
 lookYou=Math.max(0,lookYou-dt);
 if(t>blinkAt)blinkAt=t+2.2+Math.random()*3.8;const bl=blinkAt-t<.14?Math.abs((blinkAt-t)-.07)/.07:1;
 for(const k of['happy','smile','concern','lx','ly'])E[k]=lerp(E[k],tgt[k],dt*4);E.open=state==='think'?.55*bl:bl;
 E.mouth=speaking?Math.max(0,.25+.55*Math.abs(Math.sin(t*11))*Math.abs(Math.sin(t*3.7+1))):lerp(E.mouth,0,dt*10);
 if(state==='think'){tgt.lx=Math.sin(t*1.3)*.6;tgt.ly=-.6}
 drawFace();
 for(const n in rest)bones[n].quaternion.copy(rest[n]);root.updateMatrixWorld(true);
 const br=Math.sin(t*1.6);
 rotW('Spine',X,.012*br);rotW('Spine01',X,.008*br);
 rotW('LeftArm',Z,-.42+.02*br);rotW('RightArm',Z,.42-.02*br);rotW('LeftForeArm',X,-.12);rotW('RightForeArm',X,-.12);
 nod=Math.max(0,nod-dt*1.4);gest=Math.max(0,gest-dt*.8);
 const g=gest>0?Math.sin((1-gest)*Math.PI):0;if(gest>0){rotW('RightArm',Z,-.9*g);rotW('RightArm',X,-.5*g)}
 const yaw=lerp(face.userData.yaw||0,walk?0:tgt.yaw,dt*3),pitch=lerp(face.userData.pitch||0,tgt.pitch+(state==='alert'?.08:0),dt*3);face.userData.yaw=yaw;face.userData.pitch=pitch;
 rotW('neck',Y,yaw*.4);rotW('Head',Y,yaw*.6);rotW('Head',X,pitch+Math.sin(nod*Math.PI*2)*.12*nod+.015*Math.sin(t*.9));rotW('Head',Z,.03*Math.sin(t*.55)+(state==='alert'?.06:0));
 if(walk)stepWalk(dt);else root.position.y=.004*br;
 R.render(S,cam)}
/* walk cycle and door choreography */
function legs(ph,amt){const s=Math.sin(ph)*amt;rotW('LeftUpLeg',X,.45*s);rotW('RightUpLeg',X,-.45*s);rotW('LeftLeg',X,-.35*Math.max(0,-s));rotW('RightLeg',X,-.35*Math.max(0,s));rotW('LeftArm',X,-.3*s);rotW('RightArm',X,.3*s);root.position.y=Math.abs(Math.sin(ph))*.012*amt}
const hingeOpen=a=>{doorG.userData.hinge.rotation.y=-a*1.45};
function stepWalk(dt){const w=walk;w.t+=dt;const T0=w.t,dir=Math.sign(w.dx);
 if(w.mode==='out'){
  const d1=.45,walkT=Math.max(.9,Math.abs(w.dx)/.55);
  if(T0<d1){root.rotation.y=dir*Math.PI/2*(T0/d1);hingeOpen(Math.min(1,T0/d1))}
  else if(T0<d1+walkT){const p=(T0-d1)/walkT;root.rotation.y=dir*Math.PI/2;root.position.x=w.dx*p;legs(T0*7,1);hingeOpen(1)}
  else if(T0<d1+walkT+.35){const p=(T0-d1-walkT)/.35;root.rotation.y=dir*Math.PI/2+(Math.PI-dir*Math.PI/2)*p;root.position.x=w.dx;legs(T0*7,.6)}
  else if(T0<d1+walkT+1.25){const p=(T0-d1-walkT-.35)/.9;root.rotation.y=Math.PI;root.position.set(w.dx,0,-.7*p);legs(T0*7,1);if(p>.6)fadeTo(1-(p-.6)/.4)}
  else if(T0<d1+walkT+1.75){hingeOpen(1-(T0-d1-walkT-1.25)/.5);fadeTo(0)}
  else{const d=w.done;walk=null;d&&d()}}
 else{const walkT=Math.max(.9,Math.abs(w.dx)/.55);
  if(T0<.45){hingeOpen(T0/.45)}
  else if(T0<1.3){const p=(T0-.45)/.85;root.rotation.y=0;root.position.set(w.dx,0,-.7*(1-p));legs(T0*7,1)}
  else if(T0<1.65){const p=(T0-1.3)/.35;root.rotation.y=-Math.sign(w.dx)*Math.PI/2*p;legs(T0*7,.6)}
  else if(T0<1.65+walkT){const p=(T0-1.65)/walkT;root.rotation.y=-Math.sign(w.dx)*Math.PI/2;root.position.set(w.dx*(1-p),0,0);legs(T0*7,1);hingeOpen(Math.max(0,1-p*2))}
  else if(T0<2.0+walkT){const p=(T0-1.65-walkT)/.35;root.rotation.y=-Math.sign(w.dx)*Math.PI/2*(1-p);root.position.set(0,0,0)}
  else{root.rotation.y=0;const d=w.done;walk=null;d&&d();setState('done');setTimeout(()=>setState('idle'),1400)}}}
frame();
addEventListener('modechange',()=>{if(hemi)hemi.intensity=document.documentElement.dataset.mode==='night'?1.1:1.5});
/* phones: KAYO yields to the opening content instead of the text shrinking */
const HERO='#typedH,.prod,.sent,#gtTile,#browse,.tctl,#main a,#main button,#main input,#main select,#main textarea,#main iframe,.ind li,header a,header button,footer a,footer button,footer input,footer select';let userPlaced=false;
let holdYield=false;
function kRect(){/* the whole widget: KAYO, his control bar, his caption and the Ask panel when open */
 const els=[box,document.getElementById('kbar'),document.getElementById('kcap'),askp&&!askp.hidden?askp:null].filter(Boolean);
 let L=1e9,T=1e9,R=-1e9,B=-1e9;const tx=box.classList.contains('aside')?box.offsetWidth:0;
 els.forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return;L=Math.min(L,r.left-tx);T=Math.min(T,r.top);R=Math.max(R,r.right-tx);B=Math.max(B,r.bottom)});
 return {left:L-4,top:T-4,right:R+4,bottom:B+4}}
function dockHome(){/* a dragged KAYO goes back to his corner before he yields */
 if(box.style.left||box.style.top){box.style.left='';box.style.top='';box.style.right='';box.style.bottom='';box.style.width='';box.classList.remove('side-l')}}
function yieldCheck(){if(hidden||box.style.display==='none'||walk||(typeof drag!=='undefined'&&drag)||holdYield||(askp&&!askp.hidden))return;
 const test=k=>{let hit=false;document.querySelectorAll(HERO).forEach(el=>{if(box.contains(el))return;const r=el.getBoundingClientRect();if(r.width&&r.bottom>0&&r.top<innerHeight&&r.right>k.left&&r.left<k.right&&r.bottom>k.top&&r.top<k.bottom)hit=true});return hit};
 if(test(kRect())){dockHome();box.classList.add('aside')}else{const was=box.classList.contains('aside');if(was){box.classList.remove('aside');if(test(kRect()))box.classList.add('aside')}}
 handle.hidden=!!hidden;if(box.classList.contains('aside')&&box.contains(document.activeElement))handle.focus({preventScroll:true})}
function hitsControls(){const k=kRect();let hit=false;document.querySelectorAll(HERO).forEach(el=>{if(box.contains(el))return;const r=el.getBoundingClientRect();if(r.width&&r.bottom>0&&r.top<innerHeight&&r.right>k.left&&r.left<k.right&&r.bottom>k.top&&r.top<k.bottom)hit=true});return hit}
function placeClear(){/* bring KAYO back somewhere that covers no control: try his corner, then the other corners */
 const w=box.offsetWidth,h=box.offsetHeight,hdr=(document.querySelector('header')||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom,m=10;
 const spots=[null,[m,innerHeight-h-m-14],[innerWidth-w-m,hdr+m],[m,hdr+m]];
 for(const s of spots){if(s){box.style.left=s[0]+'px';box.style.top=s[1]+'px';box.style.right='auto';box.style.bottom='auto';box.classList.toggle('side-l',s[0]<innerWidth/2)}else dockHome();
  if(!hitsControls())return true}
 dockHome();return false}
let docked=false,dockHolder=null;
function openDocked(){/* no clear spot: KAYO stays at the edge; the conversation docks at the bottom and the page makes room for it */
 docked=true;dockHolder=askp.parentNode;document.body.appendChild(askp);askp.classList.add('docked');askp.hidden=false;ask.setAttribute('aria-expanded','true');
 requestAnimationFrame(()=>{document.body.style.paddingBottom=askp.offsetHeight+'px';handle.style.bottom=(askp.offsetHeight+12)+'px'});$('#kq').focus()}
function closeDocked(){if(!docked)return;docked=false;handle.style.bottom='';askp.classList.remove('docked');askp.hidden=true;document.body.style.paddingBottom='';if(dockHolder)dockHolder.appendChild(askp);ask.setAttribute('aria-expanded','false');setTimeout(yieldCheck,0);handle.hidden=!!hidden;requestAnimationFrame(refocus)}
handle.addEventListener('click',()=>{opener=handle;if(!askp.hidden&&!docked){askp.hidden=true;ask.setAttribute('aria-expanded','false');document.body.style.paddingBottom=''}if(docked){$('#kq').focus();return}calm=false;box.classList.add('aside');holdYield=false;openDocked()});/* Ask from the edge always opens the docked panel, at every width (Dot 08:03); the handle stays put outside the panel and is where focus returns */
addEventListener('scroll',()=>{holdYield=false;yieldCheck()},{passive:true});new MutationObserver(()=>requestAnimationFrame(yieldCheck)).observe(document.getElementById('main')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-expanded','aria-pressed']});addEventListener('resize',()=>{yieldCheck();makeRoom()});handle.hidden=!!hidden;setTimeout(yieldCheck,300);

window.KAYO={gesture(){if(!calm)gest=1},notice,say:t=>say(t,false),off,on};

document.getElementById('kclose').addEventListener('click',()=>{if(docked){closeDocked()}else{closeAsk();requestAnimationFrame(refocus)}});
