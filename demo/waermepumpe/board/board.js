/* LW-8 live control board: the unit heats a small simulated house, and the board shows what its controller does.
   Weather, house, heat pump and controller are computed in the browser. */
(function(){
'use strict';
const T={
 de:{kick:'Live-Simulation',title:'Die Steuerplatine im Betrieb',sub:'Lass es draußen kalt werden, mach das Fenster auf oder zieh ein Kabel. Die Platine regelt nach, und du siehst jedes Signal.',
  think:'Was gerade passiert',room:'Raumtemperatur',out:'Außen',target:'Ziel 21 °C',
  cold:'Kälteeinbruch',win:'Fenster auf',ppl:'12 Gäste',fix:'Alles zurücksetzen',cables:'Kabel ziehen',cab:['Außenfühler','Raumfühler','Vorlauf'],
  speed:['1 s = 20 min','1 s = 5 min','Pause'],close:'Schließen',outs:['Verdichter','Ventilator','Ventil'],off:'aus',val:['Vorlauf','Heizleistung','Strom','Arbeitszahl'],
  run:h=>h?`Verdichter läuft mit ${h} Hz.`:'Verdichter macht Pause.',
  s:{cab:'Ein Fühler fehlt. Die Platine rechnet mit einem Ersatzwert.',win:'Das Fenster ist offen. Der Verdichter legt nach.',ppl:'Die Gäste heizen mit. Der Verdichter nimmt zurück.',up:v=>`Draußen wird es kälter, jetzt ${v}. Die Leistung steigt.`,dn:v=>`Draußen wird es milder, jetzt ${v}. Die Leistung sinkt.`,sun:'Die Sonne hilft mit. Weniger Strom reicht.',cool:v=>`Der Raum hat ${v}. Die Platine heizt nach.`,warm:v=>`Der Raum hat ${v}. Die Platine bremst.`,ok:v=>`Der Raum hat ${v}. Alles ruhig.`},
  ev:{cold:'Es wird kalt. Die Front kommt in 2 Stunden.',win:'Jemand hat das Fenster aufgemacht.',ppl:'12 Gäste kommen. Jeder heizt mit.'},
  note:'Simulation. Die LW-8 ist ein erfundenes Beispielprodukt.',tap:'Tippe ein Bauteil an'},
 en:{kick:'Live simulation',title:'The control board at work',sub:'Make it cold outside, open the window or pull a cable. The board reacts, and you can see every signal.',
  think:'What is happening',room:'Room temperature',out:'Outside',target:'Target 21 °C',
  cold:'Cold snap',win:'Open window',ppl:'12 guests',fix:'Reset everything',cables:'Pull a cable',cab:['Outside','Room','Flow'],
  speed:['1 s = 20 min','1 s = 5 min','Paused'],close:'Close',outs:['Compressor','Fan','Valve'],off:'off',val:['Flow','Heat output','Power','COP'],
  run:h=>h?`Compressor running at ${h} Hz.`:'Compressor is resting.',
  s:{cab:'A sensor is missing. The board uses a fallback value.',win:'The window is open. The compressor adds power.',ppl:'The guests add heat. The compressor eases off.',up:v=>`It is getting colder outside, now ${v}. Output goes up.`,dn:v=>`It is getting milder outside, now ${v}. Output goes down.`,sun:'The sun is helping. Less power is enough.',cool:v=>`The room is at ${v}. The board adds heat.`,warm:v=>`The room is at ${v}. The board slows down.`,ok:v=>`The room is at ${v}. All calm.`},
  ev:{cold:'It is getting cold. The front arrives in 2 hours.',win:'Somebody opened the window.',ppl:'12 guests arrive. Each one adds heat.'},
  note:'Simulation. The LW-8 is an invented example product.',tap:'Tap a component'}};
let lang='de';const t=()=>T[lang],nf=(v,d)=>{let s=v.toFixed(d==null?1:d).replace('-','−');return lang==='de'?s.replace('.',','):s},deg=v=>nf(Math.abs(v)<.05?0:v)+' °C',deg0=v=>nf(Math.round(v)||0,0)+' °C';

/* ------------------------------------------------ simulation (same equations as in training) */
const DT=1/12,sg=x=>1/(1+Math.exp(-x)),cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const CT=[.4564,1.911,1.5713,.3026,.0157,.3809,.2589,.308,.342,-1.4037]; // controller tuning: heating curve, room correction, compressor, fan, valve
const W={fr:[],win:[],ppl:[],t0:0};
const ck=h=>((h%24)+24)%24;
function To(h){let v=-1+2.6*Math.sin((h-9)/24*2*Math.PI)+1.1*Math.sin(h/17+1);for(const f of W.fr)v+=f.d*(sg((h-f.at)/f.w*3)-sg((h-f.at-f.ln)/f.w*3));return cl(v,-20,18)}
function sun(h){const c=ck(h);return c>8&&c<17?3*Math.max(0,Math.sin((c-8)/9*Math.PI))*cl(.45+.3*Math.sin(h/5.3)+.2*Math.sin(h/2.1),0,1):0}
const ev=(L,h)=>L.some(e=>h>e.at&&h<e.at+e.ln)?1:0;
function plant(s,u,o,S,w,p){let [Tr,Tm,Tw,hz]=s;hz+=.6*(u[0]-hz);const fan=.15+.85*u[1],v=u[2],on=sg((hz-.18)/.025),h=hz*on,vo=.22+.5*h+.006*(o+5),vf=Math.exp(-Math.pow((v-vo)/.24,2));
 let cap=11.5*(1+.015*(o-7))*h*(.55+.45*vf);const UA=1.25*Math.pow(fan,.6),Te=o-.72*cap/UA,Tc=Tw+3+.5*cap,cop=Math.min(.47*(Tc+273.15)/Math.max(12,Tc-Te),7.5)*(.6+.4*vf);cap*=1-.006*Math.max(0,o-Te-5);
 const Pe=cap/cop+on*.16*fan*fan*fan+.03,sh=6+(vo-v)*28,Qw=.5*(Tw-Tr),Qm=.9*(Tr-Tm),Ql=(.16+.14*w)*(Tr-o);
 return{s:[Tr+DT*(Qw-Qm-Ql+.6*S+.25+1.1*p)/1.1,Tm+DT*(Qm+.4*S-.03*(Tm-o))/8,Tw+DT*(cap-Qw)/2.6,hz],Q:cap,Pe,Te,Tc,cop,sh,h,fan:fan*on,v}}
const cable=[1,1,1]; // outside, room, flow
function ctl(c,h){const p=CT,o=cable[0]?To(h):0,Tr=cable[1]?c.s[0]:21;if(cable[2])c.lw=c.s[2];const e=21+p[1]+p[0]*(21-o)+p[2]*3*(21-Tr)-c.lw,hz=cl(p[3]*e+p[4]*(21-o)/5+p[9],0,1);return[hz,cl(p[5]+p[6]*hz,0,1),cl(p[7]+p[8]*hz,0,1)]}
const sim={h:6,acc:0,A:null,hist:[]};
function step(){const h=sim.h,c=sim.A,r=plant(c.s,ctl(c,h),To(h),sun(h),ev(W.win,h),ev(W.ppl,h));c.s=r.s;c.o=r;sim.h+=DT;sim.hist.push([c.s[0],To(h)]);if(sim.hist.length>145)sim.hist.shift()}
function reset(){sim.h=6;W.fr=[];W.win=[];W.ppl=[];cable.fill(1);sim.hist=[];sim.acc=0;sim.A={s:[21,21,21+.45*(21-To(6)),.3],lw:30,o:null};for(let i=0;i<288;i++)step()}
function chal(k){const h=sim.h;if(k==='cold')W.fr.push({at:h+2,d:-13,w:.5,ln:12});if(k==='win')W.win.push({at:h,ln:1.5});if(k==='ppl')W.ppl.push({at:h,ln:3.5});if(k==='fix'){cable.fill(1);W.fr=[];W.win=[];W.ppl=[]}}
function status(){const s=t().s,h=sim.h,o=To(h),d=o-To(h-1),r=sim.A.s[0];if(cable.includes(0))return s.cab;if(ev(W.win,h))return s.win;if(d<-1)return s.up(deg0(o));if(d>1)return s.dn(deg0(o));if(ev(W.ppl,h)&&r>21.1)return s.ppl;if(r<20.7)return s.cool(deg(r));if(r>21.3)return sun(h)>.8?s.sun:s.warm(deg(r));return s.ok(deg(r))}
/* ------------------------------------------------ DOM */
const CSS=`#lb{position:fixed;inset:0;z-index:30;background:#05070a;color:#eef1f4;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}
#lb canvas.g{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none}
#lb button{font:600 14px system-ui;cursor:pointer;color:#eef1f4}
#lb button:focus-visible{outline:2px solid #ffb089;outline-offset:2px}
#lbX{position:absolute;right:16px;top:max(14px,env(safe-area-inset-top,0px));z-index:5;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(16,21,27,.8);font-size:17px!important}
#lbL{position:absolute;right:70px;top:max(14px,env(safe-area-inset-top,0px));z-index:3;height:44px;padding:0 14px;border-radius:22px;border:1px solid rgba(255,255,255,.14);background:rgba(16,21,27,.8)}
#lbA{position:absolute;right:132px;top:max(14px,env(safe-area-inset-top,0px));z-index:3;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(16,21,27,.8)}
#lbP{position:absolute;left:20px;top:20px;bottom:20px;width:392px;z-index:2;display:flex;flex-direction:column;gap:12px;overflow:auto;overscroll-behavior:contain;padding:20px;border-radius:20px;background:rgba(13,17,22,.84);border:1px solid rgba(255,255,255,.1);scrollbar-width:thin}
#lbP>*{flex:none}#lbP h2{margin:0;font-family:Archivo,system-ui,sans-serif;font-weight:800;font-stretch:112%;font-size:27px;line-height:1.08;letter-spacing:-.025em;text-wrap:balance}#lbP p{margin:0;color:#b9c3cd}
#lbP .k{display:flex;justify-content:space-between;align-items:center;color:#ff8a54;font-weight:700;font-size:13px}
#lbSp{border:0;background:none;color:#9aa5b1!important;font-variant-numeric:tabular-nums;padding:6px 0;min-height:32px}
#lb .th{border-radius:14px;padding:13px 14px;background:linear-gradient(135deg,rgba(255,106,43,.2),rgba(255,106,43,.06))}
#lb .th small,#lb .cap{display:block;color:#9aa5b1;font-size:12.5px}#lb .th b{display:block;font-size:17px;line-height:1.3;min-height:2.6em;margin-top:3px}#lb .th span{font-size:13px;color:#ffb089}
#lb #lbC{position:static;inset:auto;cursor:default;touch-action:auto;width:100%;height:118px;display:block;margin-top:4px}
#lb .bt{display:grid;grid-template-columns:1fr 1fr;gap:8px}#lb .bt button,#lb .cb button{border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.06);border-radius:12px;min-height:44px;padding:0 10px}
#lb .bt button:hover,#lb .cb button:hover{background:rgba(255,255,255,.12)}#lb .cb{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#lb .cb button{font-size:13px;padding:0 2px}#lb .cb button[aria-pressed=true]{background:#3a1512;border-color:#ff5a4a;color:#ffb3a8}
#lbN{font-size:12px;color:#8a95a1!important}
#lb .tg3{position:absolute;z-index:1;pointer-events:none;transform:translate(-50%,-100%);white-space:nowrap;font:600 12px system-ui;color:#ffd9c6;text-align:center;text-shadow:0 0 8px #000,0 0 3px #000}#lb .tg3 b{display:block;font-size:16px;color:#fff;font-variant-numeric:tabular-nums}
#lbM{position:absolute;z-index:2;left:calc(50% + 206px);transform:translateX(-50%);bottom:26px;max-width:min(520px,calc(100% - 460px));padding:11px 18px;border-radius:14px;background:rgba(13,17,22,.9);border:1px solid rgba(255,255,255,.12);text-align:center;transition:opacity .3s}#lbM b{display:block}#lbM.off{opacity:0}
#lb .vals{display:grid;grid-template-columns:repeat(4,auto);gap:2px 14px;font-size:12.5px;color:#9aa5b1;font-variant-numeric:tabular-nums}#lb .vals b{display:block;color:#eef1f4;font-size:16px;white-space:nowrap}
@media (max-width:820px){#lbP{left:0;right:0;bottom:0;top:auto;width:auto;height:52%;border-radius:20px 20px 0 0;border-width:1px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));gap:11px;background:rgba(13,17,22,.93)}#lbP h2{font-size:21px}#lbP .in{font-size:14px}#lb .th b{font-size:16px}
#lbM{left:50%;bottom:calc(52% + 10px);max-width:calc(100% - 24px);width:max-content;font-size:13px;padding:8px 14px}#lb .tg3{font-size:11px}#lb .tg3 b{font-size:14px}#lb #lbC{height:100px}}
@media (prefers-reduced-motion:reduce){#lbM{transition:none}}`;
let el=null,$={},raf=0,open=false,speed=0,msgT=0;
function h(tag,a,...k){const e=document.createElement(tag);for(const q in a||{})q==='on'?e.onclick=a[q]:q in e&&q!=='role'?e[q]=a[q]:e.setAttribute(q,a[q]);e.append(...k.filter(x=>x!=null));return e}
function dom(){if(!document.getElementById('lbcss')){const s=h('style',{id:'lbcss'});s.textContent=CSS;document.head.append(s)}
 const B=(k,cls)=>$[k]=h('button',{on:()=>press(k),className:cls||''});
 el=h('div',{id:'lb',role:'dialog','aria-modal':'true'},$.cv=h('canvas',{className:'g'}),$.x=h('button',{id:'lbX',on:close},'✕'),$.lg=h('button',{id:'lbL',on:()=>{const l=lang==='de'?'en':'de';if(window.__demo)window.__demo.setLang(l);setLang(l)}}),
  $.snd=h('button',{id:'lbA','aria-label':'Ton / Sound',on:()=>sound(!(au&&au.on))},'🔇'),
  $.p=h('section',{id:'lbP'},h('div',{className:'k'},$.kick=h('span'),$.sp=h('button',{id:'lbSp',on:()=>{speed=(speed+1)%3;texts()}})),$.ti=h('h2'),$.in=h('p',{className:'in'}),
   h('div',{className:'th'},$.thk=h('small'),$.th=h('b'),$.th2=h('span')),
   h('div',{className:'bt'},B('cold'),B('win'),B('ppl'),B('fix')),
   h('div',{},$.chc=h('div',{className:'cap'}),$.ch=h('canvas',{id:'lbC'})),
   $.sc=h('div',{className:'vals'}),
   h('div',{},$.cabc=h('div',{className:'cap',style:'margin-bottom:5px'}),$.cb=h('div',{className:'cb'},...[0,1,2].map(i=>h('button',{on:()=>{cable[i]^=1;texts();C.idle=0}})))),
   $.no=h('p',{id:'lbN'})),
  $.m=h('div',{id:'lbM',className:'off','aria-live':'polite'}));
 $.tags=[0,1,2].map(()=>h('div',{className:'tg3'}));el.append(...$.tags);document.body.append(el)}
let au=null;
function sound(on){if(on&&!au){const c=new(window.AudioContext||window.webkitAudioContext)(),g=c.createGain(),f=c.createBiquadFilter(),o=[1,2.01,3].map((m,i)=>{const q=c.createOscillator(),k=c.createGain();q.type=i?'sine':'triangle';k.gain.value=[.5,.22,.1][i];q.connect(k).connect(f);q.start();return q});f.type='lowpass';f.frequency.value=500;g.gain.value=0;f.connect(g).connect(c.destination);au={c,g,f,o,on:false}}if(!au)return;au.on=on;on?au.c.resume():au.g.gain.setTargetAtTime(0,au.c.currentTime,.1);$.snd.setAttribute('aria-pressed',on);$.snd.textContent=on?'🔊':'🔇'}
function hum(){if(!au||!au.on)return;const h=sim.A.o.h,n=au.c.currentTime,z=speed===2?0:h;au.g.gain.setTargetAtTime(z>.03?.05:0,n,.2);au.o.forEach((q,i)=>q.frequency.setTargetAtTime((52+95*h)*[1,2.01,3][i],n,.15));au.f.frequency.setTargetAtTime(300+900*h,n,.2)}
function chime(){if(!au||!au.on)return;const c=au.c,n=c.currentTime;[660,880].forEach((z,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=z;g.gain.setValueAtTime(0,n+i*.12);g.gain.linearRampToValueAtTime(.07,n+i*.12+.01);g.gain.exponentialRampToValueAtTime(.0005,n+i*.12+.7);o.connect(g).connect(c.destination);o.start(n+i*.12);o.stop(n+i*.12+.8)})}
function say(b,s,ms){if(b)chime();$.m.className=b?'':'off';if(b){$.m.textContent='';$.m.append(h('b',{textContent:b}));if(s)$.m.append(s)}msgT=ms||4200}
function press(k){chal(k);if(t().ev[k])say(t().ev[k]);else if(k==='fix')say('');texts()}
function texts(){const u=t();el.setAttribute('aria-label',u.title);$.kick.textContent=u.kick;$.sp.textContent=u.speed[speed];$.ti.textContent=u.title;$.in.textContent=u.sub;$.thk.textContent=u.think;for(const k of['cold','win','ppl','fix'])$[k].textContent=u[k];$.cabc.textContent=u.cables;[...$.cb.children].forEach((b,i)=>{b.textContent=u.cab[i];b.setAttribute('aria-pressed',cable[i]?'false':'true')});$.no.textContent=u.note;$.x.setAttribute('aria-label',u.close);$.lg.textContent=lang==='de'?'EN':'DE';$.chc.textContent=`${u.room}, ${u.target}`;ui(true)}
function setLang(l){lang=l==='en'?'en':'de';if(el)texts()}
let uiT=0;
function ui(force){const u=t(),A=sim.A,o=A.o;if(!o)return;const hz=o.h>.03?Math.round(20+90*o.h):0;
 $.tags.forEach((e,i)=>{e.textContent=u.outs[i];e.append(h('b',{textContent:i===0?(hz?hz+' Hz':u.off):i===1?(hz?Math.round(o.fan*620)+(lang==='de'?' U/min':' rpm'):u.off):Math.round(o.v*100)+' %'}))});
 if(!force&&uiT>0)return;uiT=.55;$.th.textContent=status();$.th2.textContent=u.run(hz);
 $.sc.textContent='';[deg0(A.s[2]),nf(o.Q)+' kW',nf(o.Pe)+' kW',hz?nf(o.Q/o.Pe):'–'].forEach((v,i)=>$.sc.append(h('span',{textContent:u.val[i]},h('b',{textContent:v}))))}
function chart(){const c=$.ch,w=c.clientWidth,H=c.clientHeight;if(!w)return;const r=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(w*r)||c.height!==Math.round(H*r)){c.width=w*r;c.height=H*r}const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,H);
 const D=sim.hist,n=145,now=w-6,px=i=>(i-(D.length-1))/(n-1)*now+now,u=t();let m=1;D.forEach(d=>{m=Math.max(m,Math.abs(d[0]-21)*1.15)});const Y=v=>16+(H-32)*(.5-(v-21)/m/2),Yo=v=>H-4-(v+20)/38*(H-8);
 x.fillStyle='rgba(255,255,255,.05)';x.fillRect(0,Y(21.5),w,Y(20.5)-Y(21.5));
 x.lineWidth=1.3;x.strokeStyle='rgba(200,214,228,.45)';x.beginPath();D.forEach((d,i)=>i?x.lineTo(px(i),Yo(d[1])):x.moveTo(px(i),Yo(d[1])));x.stroke();
 [[0,'#ff6a2b',2.6]].forEach(([j,col,lw])=>{x.strokeStyle=col;x.lineWidth=lw;x.lineJoin='round';x.beginPath();D.forEach((d,i)=>i?x.lineTo(px(i),Y(d[j])):x.moveTo(px(i),Y(d[j])));x.stroke();x.fillStyle=col;x.beginPath();x.arc(now,Y(D[D.length-1][j]),3.2,0,7);x.fill()});
 x.font='600 11.5px system-ui';x.textAlign='left';x.fillStyle='#ff8a54';x.fillText(deg(sim.A.s[0]),2,11);x.fillStyle='#aeb9c4';x.textAlign='right';x.fillText(`${u.out} ${deg0(To(sim.h))}`,w-1,11);
 x.fillStyle='#8a95a1';x.fillText(String(Math.floor(ck(sim.h))).padStart(2,'0')+':'+String(Math.floor(ck(sim.h)%1*12)*5).padStart(2,'0'),now-5,H-4)}

/* ------------------------------------------------ 3D */
let R=null,vw=1,vh=1;
const col=x=>new THREE.Color(x).convertSRGBToLinear(),X=x=>(x-320)/40,Z=y=>(y-200)/40;
/* nets: points in board units (640 x 400), colour, and what drives them */
const NET=[
 {p:[[498,122],[470,122],[470,262],[254,262],[210,306],[210,340]],c:0xff7a30,w:5,k:'u'},
 {p:[[498,138],[482,138],[482,274],[280,274],[254,300],[254,340]],c:0xff7a30,w:5,k:'v'},
 {p:[[498,154],[494,158],[494,286],[306,286],[298,294],[298,340]],c:0xff7a30,w:5,k:'w'},
 {p:[[78,340],[78,300],[92,286],[112,286]],c:0xffb347,w:5,k:'dc'},{p:[[166,286],[176,286],[190,272],[190,244],[176,230]],c:0xffb347,w:5,k:'dc'},
 {p:[[150,204],[150,180],[126,156],[126,40],[140,26],[440,26],[462,48],[498,48]],c:0xffb347,w:6,k:'dc'},
 {p:[[330,104],[330,122],[362,154],[362,250],[342,270],[342,340]],c:0xffb347,w:4,k:'fan'},
 {p:[[416,238],[416,300],[430,314],[430,340]],c:0x7fe3ff,w:3,k:'eev'},{p:[[428,238],[428,290],[436,298],[436,330]],c:0x7fe3ff,w:3,k:'eev'},
 {p:[[520,196],[452,196],[444,188],[352,188]],c:0x49b6ff,w:2.6,k:'s0'},{p:[[520,212],[448,212],[440,204],[440,178],[352,178]],c:0x49b6ff,w:2.6,k:'s4'},{p:[[520,228],[444,228],[434,218],[434,168],[352,168]],c:0x49b6ff,w:2.6,k:'s2'},{p:[[520,244],[440,244],[428,232],[428,160],[352,160]],c:0x49b6ff,w:2.6,k:'s1'},
 {p:[[540,300],[540,284],[526,270],[456,270],[446,260],[310,260],[310,250]],c:0x9d8bff,w:2.6,k:'s3'},{p:[[552,300],[552,278],[534,260],[458,260],[450,252],[322,252],[322,248]],c:0x9d8bff,w:2.6,k:'s3'},
 {p:[[300,160],[300,136],[316,120],[440,120],[448,112],[498,112]],c:0xff9a5a,w:2.6,k:'pwm'},{p:[[308,160],[308,140],[320,128],[444,128],[460,100],[498,100]],c:0xff9a5a,w:2.6,k:'pwm'},{p:[[316,160],[316,146],[326,136],[448,136],[464,88],[498,88]],c:0xff9a5a,w:2.6,k:'pwm'},
 {p:[[290,160],[290,124],[300,114],[316,114],[316,104]],c:0xffb347,w:2.4,k:'fan'},{p:[[352,214],[372,214],[380,222],[396,222]],c:0x7fe3ff,w:2.6,k:'eev'},{p:[[352,222],[368,222],[376,230],[396,230]],c:0x7fe3ff,w:2.6,k:'eev'},
 {p:[[262,210],[240,210],[228,222],[228,236]],c:0x62ff9a,w:2.4,k:'led'},{p:[[262,160],[240,138],[240,104]],c:0xff9a5a,w:2.4,k:'pwm'}];
const COMP=[]; // pickable boxes: id, box
function tex(){const k=3.2,w=640*k,hh=400*k,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d');x.scale(k,k);x.lineCap=x.lineJoin='round';return[c,x]};
 const[c,x]=mk(),[m,y]=mk(),[b,z]=mk();x.fillStyle='#050b0b';x.fillRect(0,0,640,400);y.fillStyle='rgb(0,110,20)';y.fillRect(0,0,640,400);z.fillStyle='#555';z.fillRect(0,0,640,400);
 let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
 // copper pour and dense signal traces under the mask
 const tr=(p,wd,cc)=>{for(const[q,st,f]of[[x,cc||'#11302b',1],[z,'#8a8a8a',1],[y,'rgb(0,90,70)',1]]){q.strokeStyle=st;q.lineWidth=wd*f;q.beginPath();p.forEach((a,i)=>i?q.lineTo(...a):q.moveTo(...a));q.stroke()}};
 const via=(a,d,r)=>{for(const[q,o,i]of[[x,'#d8aa4e','#05080a'],[y,'rgb(0,60,255)','rgb(0,200,0)'],[z,'#aaa','#000']]){q.fillStyle=o;q.beginPath();q.arc(a,d,r,0,7);q.fill();q.fillStyle=i;q.beginPath();q.arc(a,d,r*.45,0,7);q.fill()}};
 for(let side=0;side<4;side++)for(let i=0;i<22;i++){const o=-42+i*4,l1=14+rnd()*26+Math.abs(o)*.5,l2=10+rnd()*70,g=(o<0?-1:1)*(8+Math.abs(o)*.9);let p=[[o,46],[o,46+l1],[o+g,46+l1+Math.abs(g)],[o+g,46+l1+Math.abs(g)+l2]].map(([a,d])=>side===0?[306+a,204+d]:side===1?[306+a,204-d]:side===2?[306+d,204+a]:[306-d,204+a]);if(p.some(q=>q[0]<12||q[0]>628||q[1]<12||q[1]>388))continue;tr(p,1.1);via(p[3][0],p[3][1],1.5)}
 for(let i=0;i<46;i++){const a=rnd()<.5,X0=16+rnd()*600,Y0=16+rnd()*366,n=3+rnd()*6|0,L=20+rnd()*90;for(let j=0;j<n;j++){const o=j*3.2,p=a?[[X0,Y0+o],[X0+L-o,Y0+o],[X0+L+14-o,Y0+14+o],[X0+L+14-o,Y0+40]]:[[X0+o,Y0],[X0+o,Y0+L-o],[X0+14+o,Y0+L+14-o],[X0+44,Y0+L+14-o]];if(p.some(q=>q[0]<12||q[0]>628||q[1]<12||q[1]>388))continue;tr(p,.9,'#0d2622');via(p[0][0],p[0][1],1.2)}}
 for(let i=0;i<64;i++){via(14+i*9.72,11,1.5);via(14+i*9.72,389,1.5);if(i<38){via(11,20+i*9.72,1.5);via(629,20+i*9.72,1.5)}}
 NET.forEach(n=>{tr(n.p,n.w+2,'#17423a');[n.p[0],n.p[n.p.length-1]].forEach(q=>via(q[0],q[1],n.w*.6+1))});
 const pad=(a,d,w2,h2)=>{for(const[q,st]of[[x,'#d8aa4e'],[y,'rgb(0,70,255)'],[z,'#bbb']]){q.fillStyle=st;q.fillRect(a,d,w2,h2)}};
 for(let i=0;i<22;i++){const o=262+i*4;pad(o,154,2,8);pad(o,246,2,8);pad(256,161+i*4,8,2);pad(348,161+i*4,8,2)}
 for(let i=0;i<18;i++){pad(516+i*6,386,3.6,10)}
 const tx=(s2,a,d,z2,al)=>{x.font=`600 ${z2||9}px system-ui,sans-serif`;x.textAlign=al||'left';x.fillStyle='#dfe9e6';x.fillText(s2,a,d)};
 [['C1',46,24],['C2',102,24],['C3',46,178],['L1',182,214],['F1',112,274],['K1',214,42],['K2',300,42],['K3',386,42],['U1',502,26],['X2',556,182],['U3',398,194],['X3',522,292],['H1–H3',206,232],['X1',56,322]].forEach(q=>tx(...q));tx('LW-8 CTRL',20,200,11);tx('Rev. D · AXIOM.studios',20,210,6.5);['L','N','PE','U','V','W','FAN','4WV','EEV','NTC'].forEach((q,i)=>tx(q,78+i*44,385,7,'center'));tx('U2 CONTROL',306,262,7,'center');
 x.strokeStyle='rgba(223,233,230,.7)';x.lineWidth=.8;[[258,156,96,96],[212,48,62,60],[298,48,62,60],[384,48,62,60],[500,32,122,136]].forEach(q=>x.strokeRect(...q));
 return[c,m,b].map((q,i)=>{const e=new THREE.CanvasTexture(q);e.anisotropy=8;if(i===0)e.encoding=THREE.sRGBEncoding;return e})}
function ribbon(){const P=[],U=[],C=[],I=[],ix=[];NET.forEach((n,k)=>{const c=col(n.c),p=[];n.p.forEach((q,i)=>{if(i===0||i===n.p.length-1){p.push(q);return}const a=n.p[i-1],b=n.p[i+1],f=(o)=>{const d=Math.hypot(o[0]-q[0],o[1]-q[1]),r=Math.min(4,d*.45);return[q[0]+(o[0]-q[0])/d*r,q[1]+(o[1]-q[1])/d*r]};p.push(f(a),f(b))});let L=0;
 for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;if(i)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);for(const sd of[-1,1]){P.push(X(p[i][0]+nx*n.w*.5*sd),.062,Z(p[i][1]+ny*n.w*.5*sd));U.push(L/40,sd);C.push(c.r,c.g,c.b);I.push(k)}if(i){const v=P.length/3;ix.push(v-4,v-3,v-2,v-3,v-1,v-2)}}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('net',new THREE.Float32BufferAttribute(I,1));g.setIndex(ix);
 const m=new THREE.ShaderMaterial({uniforms:{L:{value:new Float32Array(NET.length)},F:{value:new Float32Array(NET.length)}},vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  vertexShader:`attribute float net;uniform float L[${NET.length}];uniform float F[${NET.length}];varying vec2 u;varying vec3 c;varying float l;varying float f;void main(){u=uv;c=color;int i=int(net+.5);l=L[i];f=F[i];gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 u;varying vec3 c;varying float l;varying float f;void main(){float q=fract(u.x*.45-f);float p=exp(-pow((q-.5)*7.,2.));float e=1.-pow(abs(u.y),3.);gl_FragColor=vec4(c*e*l*(.22+2.6*p),1.);}`});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o}
function build(){
 const r=new THREE.WebGLRenderer({canvas:$.cv,antialias:false,powerPreference:'high-performance'});if(!r.capabilities.isWebGL2)throw new Error('webgl2');
 r.setClearColor(col(0x05070a),1);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,4,90);sc.fog=new THREE.FogExp2(0x030507,.012);
 {const e=new THREE.Scene();e.background=new THREE.Color(0);e.add(new THREE.Mesh(new THREE.SphereGeometry(40,24,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,color:new THREE.Color().setRGB(.11,.13,.165)})));const bx=(a,b,c,w,hh,d,i,cc)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),new THREE.MeshBasicMaterial({color:col(cc).multiplyScalar(i)}));m.position.set(a,b,c);e.add(m)};bx(0,9,-3,10,.2,1.6,9,0xffffff);bx(-9,4,2,.2,4,2.6,9,0x9cc4ff);bx(9,2.5,-2,.2,3,4,8,0xff9a62);bx(0,3,-9,12,.5,.2,4,0xbcd2ff);const p=new THREE.PMREMGenerator(r);sc.environment=p.fromScene(e,.03).texture;p.dispose()}
 const key=new THREE.DirectionalLight(0xffe3c8,1.15);key.position.set(-6,13,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-10,right:10,top:8,bottom:-8,far:30});key.shadow.bias=-.0015;key.shadow.normalBias=.06;key.shadow.radius=3;sc.add(key);
 const glow=new THREE.PointLight(0xff7a3a,1.2,9,2);glow.position.set(X(306),2.6,Z(204));sc.add(glow);
 const M=(c,ro,me,x)=>new THREE.MeshStandardMaterial(Object.assign({color:col(c),roughness:ro,metalness:me},x||{}));
 const mt={blk:M(0x15181c,.42,.1),chip:M(0x0e1114,.28,.25),alu:M(0x59626c,.38,.95),gold:M(0xe0b04c,.25,1),cop:M(0xc9713a,.3,1),blue:M(0x12407c,.36,.05),grn:M(0x0c5a35,.42,.05),ste:M(0xcfd6dc,.22,1),wht:M(0x3a4048,.45,.05),sleeve:M(0x10222f,.38,.1),glass:M(0xe9f4f4,.1,0,{transparent:true,opacity:.35})};
 const g=new THREE.Group();sc.add(g);
 const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(p||g).add(o);return o};
 const bx=(x,y,w,d,hh,m,y0)=>{const s=.04,sh=new THREE.Shape(),a=w/40,b=d/40,q=Math.min(.07,a/5,b/5);sh.moveTo(-a/2+q,-b/2);sh.lineTo(a/2-q,-b/2);sh.quadraticCurveTo(a/2,-b/2,a/2,-b/2+q);sh.lineTo(a/2,b/2-q);sh.quadraticCurveTo(a/2,b/2,a/2-q,b/2);sh.lineTo(-a/2+q,b/2);sh.quadraticCurveTo(-a/2,b/2,-a/2,b/2-q);sh.lineTo(-a/2,-b/2+q);sh.quadraticCurveTo(-a/2,-b/2,-a/2+q,-b/2);const e=Math.min(s,hh/4),G=new THREE.ExtrudeGeometry(sh,{depth:hh-2*e,bevelEnabled:true,bevelSize:0,bevelThickness:e,bevelOffset:-e*.6,bevelSegments:2,curveSegments:4});G.rotateX(-Math.PI/2);return add(G,m,X(x+w/2),(y0||.05)+e,Z(y+d/2))};
 const inst=(geo,m,L)=>{const o=new THREE.InstancedMesh(geo,m,L.length),q=new THREE.Object3D();L.forEach((p,i)=>{q.position.set(p[0],p[1],p[2]);q.rotation.set(p[3]||0,p[4]||0,p[5]||0);q.updateMatrix();o.setMatrixAt(i,q.matrix)});o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const cyl=(a,b,hh,n)=>new THREE.CylinderGeometry(a,b,hh,n||40),pick=(id,x,y,w,d,hh)=>COMP.push({id,b:new THREE.Box3(new THREE.Vector3(X(x),0,Z(y)),new THREE.Vector3(X(x+w),hh,Z(y+d)))});
 // board
 const[ct,mm,bm]=tex();{const top=new THREE.MeshStandardMaterial({map:ct,metalnessMap:mm,roughnessMap:mm,metalness:1,roughness:1,bumpMap:bm,bumpScale:.012}),side=M(0x24402f,.7,0);const o=new THREE.Mesh(new THREE.BoxGeometry(16,.1,10),[side,side,top,side,side,side]);o.receiveShadow=o.castShadow=true;g.add(o)}
 [[24,40],[616,20],[24,352]].forEach(p=>{add(cyl(.17,.17,.12,24),mt.ste,X(p[0]),.1,Z(p[1]));add(cyl(.09,.09,.02,6),mt.blk,X(p[0]),.165,Z(p[1]))});
 // X1 terminal block
 bx(54,330,446,46,.95,mt.grn);pick('X1',54,330,446,46,1);{const a=[],b=[],c=[];for(let i=0;i<10;i++){const x=X(78+i*44);a.push([x,1.0,Z(350)]);b.push([x,1.05,Z(350),0,.5+i]);c.push([x,.45,Z(376)])}inst(cyl(.24,.24,.08),mt.ste,a);inst(new THREE.BoxGeometry(.38,.03,.05),mt.blk,b);inst(new THREE.BoxGeometry(.5,.42,.06),mt.blk,c)}
 // F1, L1, C1-C3
 {const o=add(cyl(.17,.17,1.3),mt.glass,X(139),.32,Z(286));o.rotation.z=Math.PI/2;for(const s of[-1,1]){const q=add(cyl(.2,.2,.24),mt.ste,X(139)+s*.62,.32,Z(286));q.rotation.z=Math.PI/2}const w=add(cyl(.015,.015,1.2,6),mt.ste,X(139),.32,Z(286));w.rotation.z=Math.PI/2;pick('F1',108,276,62,20,.6)}
 {add(new THREE.TorusGeometry(.48,.24,16,48),mt.blk,X(150),.42,Z(230)).rotation.x=Math.PI/2;const L=[];for(let i=0;i<34;i++){const a=i/34*Math.PI*2;L.push([X(150)+Math.cos(a)*.48,.42,Z(230)+Math.sin(a)*.48,0,-a,0])}inst(new THREE.TorusGeometry(.275,.038,8,20),mt.cop,L);pick('L1',120,200,60,60,.9)}
 [[58,62],[102,112],[58,144]].forEach((p,i)=>{const H=i===1?1.7:2.1;add(cyl(.56,.56,H),mt.sleeve,X(p[0]),H/2+.06,Z(p[1]));add(cyl(.5,.53,.05),mt.alu,X(p[0]),H+.08,Z(p[1]));for(const r2 of[0,Math.PI/2]){add(new THREE.BoxGeometry(.7,.012,.03),mt.blk,X(p[0]),H+.108,Z(p[1])).rotation.y=r2}const b=add(new THREE.CylinderGeometry(.563,.563,H*.86,40,1,true,i+.4,.5),M(0x9fb4bd,.5,.1),X(p[0]),H/2+.06,Z(p[1]));b.castShadow=false;pick('C1',p[0]-23,p[1]-23,46,46,H)});
 // relays
 [['K1',216],['K2',302],['K3',388]].forEach(k=>{bx(k[1],52,54,50,1.05,mt.blue);pick(k[0],k[1],52,54,50,1.1)});
 // U1 inverter with heat sink
 bx(506,40,110,122,.35,mt.blk);bx(506,40,110,122,.28,mt.alu,.4);{const L=[];for(let i=0;i<19;i++)L.push([X(509+i*5.78),1.5,Z(101)]);inst(new THREE.BoxGeometry(.055,1.75,3),mt.alu,L);pick('U1',506,40,110,122,2.3)}
 // U2 main controller
 const die=new THREE.MeshStandardMaterial({color:col(0x1a0d06),emissive:col(0xff6a2b),emissiveIntensity:1,roughness:.3,metalness:.4});
 bx(264,162,84,84,.2,mt.chip);{const L=[];for(let i=0;i<22;i++){const o=262+i*4+1,q=161+i*4+1;L.push([X(o),.11,Z(158.5)],[X(o),.11,Z(249.5)],[X(260.5),.11,Z(q),0,Math.PI/2],[X(351.5),.11,Z(q),0,Math.PI/2])}inst(new THREE.BoxGeometry(.045,.1,.2),mt.gold,L);bx(284,182,44,44,.05,mt.ste,.25);
  const s=document.createElement('canvas');s.width=s.height=256;const x=s.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);let q=3;const rn=()=>{q=q*16807%2147483647;return q/2147483647};for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.fillStyle=`rgba(255,255,255,${.08+rn()*.5})`;x.fillRect(i*16+1,j*16+1,14,14)}x.fillStyle='#000';x.fillRect(0,122,256,5);x.fillRect(90,0,5,256);die.emissiveMap=new THREE.CanvasTexture(s);add(new THREE.BoxGeometry(.92,.02,.92),die,X(306),.32,Z(204));pick('U2',258,156,96,96,.5)}
 // U3, sensor connector, LEDs, display, small parts
 bx(398,206,40,32,.18,mt.chip);pick('U3',394,202,48,40,.4);bx(520,186,92,72,.6,mt.wht);pick('X2',520,186,92,72,.7);
 const plug=[0,1,2,3].map(i=>{const o=new THREE.Group();g.add(o);add(new THREE.BoxGeometry(.9,.3,.28),mt.blk,X(604),.8,Z(196+i*16),o);const c=new THREE.CatmullRomCurve3([new THREE.Vector3(X(614),.8,Z(196+i*16)),new THREE.Vector3(X(640),.9,Z(196+i*16)),new THREE.Vector3(X(668),.3,Z(202+i*17)),new THREE.Vector3(X(740),-.6,Z(214+i*22))]);add(new THREE.TubeGeometry(c,24,.075,8),M([0x4a5560,0xd8dde2,0xb33a2b,0x6a5acd][i],.55,0),0,0,0,o);return o});
 const led=[0x5dff8a,0xffb347,0xff3a2a].map((c,i)=>{const m=new THREE.MeshStandardMaterial({color:col(0x222826),emissive:col(c),emissiveIntensity:0,roughness:.3});bx(210+i*16,238,9,9,.16,m);return m});pick('H1',204,232,48,20,.4);
 const rl=[243,329,415].map((x,i)=>{const m=new THREE.MeshStandardMaterial({color:col(0x10161c),emissive:col(i===2?0xffb347:0x5dff8a),emissiveIntensity:0});add(cyl(.07,.07,.04,16),m,X(x+15),1.12,Z(64));return m});
 const oc=document.createElement('canvas');oc.width=512;oc.height=320;const ot=new THREE.CanvasTexture(oc);{const q=new THREE.Group();q.position.set(X(566),.75,Z(338));q.rotation.x=.42;g.add(q);add(new THREE.BoxGeometry(2.75,.14,1.85),mt.blk,0,0,0,q);const s=new THREE.Mesh(new THREE.PlaneGeometry(2.55,1.6),new THREE.MeshBasicMaterial({map:ot}));s.rotation.x=-Math.PI/2;s.position.y=.075;q.add(s);for(const a of[-1,1])add(cyl(.05,.05,.9,12),mt.ste,a*1.2,-.45,-.7,q);pick('X3',512,300,108,76,1.4)}
 {const L=[],K=[];let s=11;const rn=()=>{s=s*16807%2147483647;return s/2147483647},hit=(a,b)=>COMP.some(c=>{const p=new THREE.Vector3(X(a),.05,Z(b));return c.b.clone().expandByScalar(.14).containsPoint(p)});for(let i=0;i<900&&L.length<150;i++){const a=20+rn()*600,b=18+rn()*300;if(hit(a,b)||Math.hypot(a-306,b-204)<64)continue;let bad=false;NET.forEach(n=>{for(let j=1;j<n.p.length;j++){const[p,q]=[n.p[j-1],n.p[j]],d=[q[0]-p[0],q[1]-p[1]],u=cl(((a-p[0])*d[0]+(b-p[1])*d[1])/(d[0]*d[0]+d[1]*d[1]),0,1);if(Math.hypot(a-p[0]-u*d[0],b-p[1]-u*d[1])<7)bad=true}});if(bad)continue;const r2=rn()<.5?0:Math.PI/2;L.push([X(a),.1,Z(b),0,r2]);for(const e of[-1,1])K.push([X(a)+Math.cos(r2)*e*.1,.1,Z(b)-Math.sin(r2)*e*.1,0,r2])}
  const n=L.length;inst(new THREE.BoxGeometry(.16,.09,.13),mt.blk,L.slice(0,n/2|0));inst(new THREE.BoxGeometry(.16,.11,.13),M(0xa88963,.6,0),L.slice(n/2|0));inst(new THREE.BoxGeometry(.055,.115,.135),mt.ste,K)}
 const rib=ribbon();g.add(rib);
 // floor: a soft pool of light that fades into the background, plus the shadow
 {const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),q=x.createRadialGradient(256,256,20,256,256,256);q.addColorStop(0,'#1c2733');q.addColorStop(.35,'#10171f');q.addColorStop(1,'#05070a');x.fillStyle=q;x.fillRect(0,0,512,512);const e=new THREE.CanvasTexture(c);e.encoding=THREE.sRGBEncoding;const o=new THREE.Mesh(new THREE.PlaneGeometry(64,64),new THREE.MeshBasicMaterial({map:e,fog:false}));o.rotation.x=-Math.PI/2;o.position.y=-1.05;sc.add(o);const s=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({opacity:.6}));s.rotation.x=-Math.PI/2;s.position.y=-1;s.receiveShadow=true;sc.add(s)}
 const cx=X(306),cz=Z(204),tagP=[new THREE.Vector3(X(561),2.75,Z(101)),new THREE.Vector3(X(329),1.35,Z(77)),new THREE.Vector3(X(418),.5,Z(218))];
 {const b=new THREE.Mesh(new THREE.CylinderGeometry(1.5,.45,1.05,48,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;void main(){gl_FragColor=vec4(vec3(1.,.3,.08)*.07*pow(1.-u.y,1.5),1.);}`}));b.position.set(cx,.85,cz);g.add(b)}
 // bloom
 const HF=THREE.HalfFloatType,mkT=(ms)=>{const o={type:HF,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};const q=ms?new THREE.WebGLMultisampleRenderTarget(4,4,o):new THREE.WebGLRenderTarget(4,4,Object.assign(o,{depthBuffer:false}));if(ms){q.samples=4;q.stencilBuffer=true}return q};
 const rt=mkT(true),bl=[[mkT(),mkT()],[mkT(),mkT()],[mkT(),mkT()]],qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
 const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',sh=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:'varying vec2 u;'+f,depthTest:false,depthWrite:false});
 const br=sh({t:{value:null}},`uniform sampler2D t;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,1.7,l),1.);}`),
  bu=sh({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`),
  co=sh({t:{value:null},a:{value:null},b:{value:null},c:{value:null}},`uniform sampler2D t,a,b,c;vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 k=texture2D(t,u).rgb+texture2D(a,u).rgb*.5+texture2D(b,u).rgb*.45+texture2D(c,u).rgb*.4;float v=smoothstep(1.25,.35,length(u-.5));k=ac(k*mix(.7,1.,v));k=pow(k,vec3(1./2.2));gl_FragColor=vec4(k,1.);}`);
 const pass=(m,to)=>{qm.material=m;r.setRenderTarget(to);r.render(qs,qc)};
 R={r,sc,cam,g,rib,die,led,rl,oc,ot,tagP,rt,bl,pass,br,bu,co,glow,plug,cx,cz,F:new Float64Array(NET.length),ang:0,dpr:Math.min(innerWidth<821?1.75:2,devicePixelRatio||1),slow:0};
 bind()}
const HOME={az:-24,el:34,d:20,x:0,y:.5,z:0},C=Object.assign({T:Object.assign({},HOME),idle:9,hold:0},HOME);
function size(){vw=el.clientWidth;vh=el.clientHeight;const q=R,m=vw<821;q.r.setPixelRatio(q.dpr);q.r.setSize(vw,vh,false);const w=Math.round(vw*q.dpr),hh=Math.round(vh*q.dpr);q.rt.setSize(w,hh);q.bl.forEach((p,i)=>p.forEach(o=>o.setSize(Math.max(2,w>>(i+1)),Math.max(2,hh>>(i+1)))));
 const cw=m?vw:vw-412,ch=m?vh*.49:vh;q.cam.aspect=cw/ch;q.cam.fov=32;q.cam.setViewOffset(cw,ch,m?0:-412,0,vw,vh);q.cam.updateProjectionMatrix();HOME.y=m?.9:.5;if(C.hold<=0)C.T.y=HOME.y;q.fit=m?cl(1.36/q.cam.aspect,1.04,1.6):cl(1.62/q.cam.aspect,1,1.6)}
function bind(){const c=$.cv,pt=new Map();let moved=0,pd=0;
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);moved=0;pd=0};
 c.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1){moved+=Math.abs(dx)+Math.abs(dy);C.T.az-=dx*.35;C.T.el=cl(C.T.el+dy*.3,8,86);C.idle=0}else{const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)C.T.d=cl(C.T.d*pd/d,8,32);pd=d;moved=99}};
 c.onpointerup=c.onpointercancel=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);pd=0;if(moved<7&&e.type==='pointerup')tap(e.clientX,e.clientY)};
 c.onwheel=e=>{e.preventDefault();C.T.d=cl(C.T.d*Math.exp(e.deltaY*.001),8,32);C.idle=0};c.addEventListener('webglcontextlost',e=>{e.preventDefault();close()})}
const pv=()=>new THREE.Vector3();
function proj(p){const v=pv().copy(p).project(R.cam);return[(v.x+1)/2*vw,(1-v.y)/2*vh]}
function tap(x,y){ const rc=new THREE.Raycaster();rc.setFromCamera({x:x/vw*2-1,y:1-y/vh*2},R.cam);let id=null,dd=1e9;COMP.forEach(c=>{const v=pv();if(rc.ray.intersectBox(c.b,v)){const q=v.distanceTo(rc.ray.origin);if(q<dd){dd=q;id=c.id}}});const P=window.__demo&&window.__demo.pcbInfo;if(id&&P&&P[id]){const o=P[id],i=lang==='de'?0:1;say(o[i],o[2+i],7000)}}
function oled(){const x=R.oc.getContext('2d'),o=sim.A.o;x.fillStyle='#02060a';x.fillRect(0,0,512,320);x.font='600 34px system-ui';x.textBaseline='alphabetic';x.fillStyle='#ff9a5a';x.fillText('U V W',18,44);x.textAlign='right';x.fillStyle='#fff';x.fillText(o.h>.03?Math.round(20+90*o.h)+' Hz':'0 Hz',494,44);x.textAlign='left';const A=o.h*95;['#ff6a2b','#ffd08a','#6fb6ff'].forEach((c,i)=>{x.strokeStyle=c;x.lineWidth=5;x.beginPath();for(let k=0;k<=128;k++){const y=180-A*Math.sin(k/128*(4+14*o.h)+R.ang-i*2.094);k?x.lineTo(k*4,y):x.moveTo(0,y)}x.stroke()});R.ot.needsUpdate=true}
function render(){const q=R,r=q.r;r.setRenderTarget(q.rt);r.render(q.sc,q.cam);q.br.uniforms.t.value=q.rt.texture;q.pass(q.br,q.bl[0][0]);q.bl.forEach((b,i)=>{if(i){q.bu.uniforms.t.value=q.bl[i-1][0].texture;q.bu.uniforms.d.value.set(0,0);q.pass(q.bu,b[0])}for(let n=0;n<2;n++){q.bu.uniforms.t.value=b[0].texture;q.bu.uniforms.d.value.set((1+n)/b[0].width,0);q.pass(q.bu,b[1]);q.bu.uniforms.t.value=b[1].texture;q.bu.uniforms.d.value.set(0,(1+n)/b[0].height);q.pass(q.bu,b[0])}});const u=q.co.uniforms;u.t.value=q.rt.texture;u.a.value=q.bl[0][0].texture;u.b.value=q.bl[1][0].texture;u.c.value=q.bl[2][0].texture;q.pass(q.co,null)}
let tt=0,otT=0;
function update(dt,draw){tt+=dt;const q=R,stopped=speed===2;
 if(!stopped){sim.acc+=dt*[1/3,1/12][speed]/DT;let n=0;while(sim.acc>=1&&n++<12){sim.acc-=1;step()}}
 if(msgT>0){msgT-=dt*1000;if(msgT<=0)$.m.className='off'}
 uiT-=dt;const o=sim.A.o,hz=o.h,f=stopped?0:dt;
 // signals on the copper: amplitude and speed come from the simulated values
 q.ang+=f*(2+9*hz);const L=q.rib.material.uniforms.L.value,F=q.rib.material.uniforms.F.value,fc=hz>.03?o.fan:0;
 NET.forEach((n,i)=>{let l=.5,v=.5;const k=n.k;if(k==='u'||k==='v'||k==='w'){const s=Math.sin(q.ang-(k==='v'?2.094:k==='w'?4.189:0));l=hz*(.35+1.5*Math.max(0,s));v=.3+1.6*hz}else if(k==='dc'){l=.12+.25*o.Pe;v=.1+.25*o.Pe}else if(k==='fan'){l=fc*1.1;v=fc*1.3}else if(k==='eev'){l=.25+Math.min(1.6,Math.abs(o.sh-6)*.25);v=.5}else if(k==='pwm'){l=.1+1.1*hz;v=.4+1.8*hz}else if(k==='led')l=hz>.03?.5:.1;else if(k[0]==='s'){const j=+k[1];l=j>2?.7:cable[j]?.8:0;v=.9}
  L[i]+=(l-L[i])*Math.min(1,dt*8);q.F[i]+=f*v;F[i]=q.F[i]%1});
 q.die.emissiveIntensity=.8+1.5*hz+.25*Math.sin(tt*6);q.glow.intensity=.5+hz*1.3;const g=(m,v)=>{m.emissiveIntensity+=(v-m.emissiveIntensity)*Math.min(1,dt*10)};g(q.led[0],hz>.03?3.2:.3);g(q.led[1],0);g(q.led[2],cable.includes(0)&&Math.sin(tt*9)>0?4:0);g(q.rl[0],hz>.03?3:0);g(q.rl[1],fc>0?3:0);g(q.rl[2],0);
 q.plug.forEach((p,i)=>{const w=i;p.position.x+=((cable[w]?0:1.1)-p.position.x)*Math.min(1,dt*6);p.position.y+=((cable[w]?0:.45)-p.position.y)*Math.min(1,dt*6)});
 // camera
 C.idle+=dt;if(C.idle>4&&!RM&&C.hold<=0){const q=((C.T.az+10)%360+540)%360-180;if(q>38)C.dir=-1;if(q<-38)C.dir=1;C.T.az+=dt*3.2*(C.dir||1)}if(C.hold>0&&(C.hold-=dt)<=0)for(const k of['el','d','x','y','z'])C.T[k]=HOME[k];for(const k of['az','el','d','x','y','z'])C[k]+=(C.T[k]-C[k])*Math.min(1,dt*(C.slow>0?1.5:3));C.slow-=dt;const a=C.az*Math.PI/180,b=C.el*Math.PI/180,D=C.d*q.fit;q.cam.position.set(C.x+Math.sin(a)*Math.cos(b)*D,C.y+Math.sin(b)*D,C.z+Math.cos(a)*Math.cos(b)*D);q.cam.lookAt(C.x,C.y,C.z);q.cam.updateMatrixWorld();
 if(draw===false)return;otT-=dt;if(otT<=0){otT=.05;oled();chart();hum()}ui();
 $.tags.forEach((s,i)=>{const p=proj(q.tagP[i]);s.style.left=p[0]+'px';s.style.top=(innerWidth<821?Math.max(p[1],108):p[1])+'px'});
 render()}
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let lt=0;
function loop(n){if(!open)return;raf=requestAnimationFrame(loop);if(api.manual)return;const ms=n-lt;lt=n;const dt=cl(ms/1000,0,.05);if(ms>42&&ms<400)R.slow++;else if(R.slow>0)R.slow-=.5;if(R.slow>40&&R.dpr>.9){R.dpr*=.8;R.slow=0;size()}update(dt)}
const key=e=>{if(!open)return;if(e.key==='Escape'){e.stopPropagation();close()}else if(/^Arrow/.test(e.key))e.stopPropagation()};
function openB(l){if(open)return true;lang=l==='en'?'en':'de';try{if(!el){dom();reset();build();addEventListener('resize',()=>open&&size());addEventListener('keydown',key,true)}}catch(x){console.warn('board: '+x.message);if(el)el.remove();el=null;R=null;return false}
 el.hidden=false;el.style.display='';open=true;window.__boardOpen=true;size();if(!RM){Object.assign(C,{az:-80,el:62,d:8.5,x:R.cx,y:.3,z:R.cz,slow:3.5});Object.assign(C.T,HOME)}texts();say(t().tap,'',5000);lt=performance.now();raf=requestAnimationFrame(loop);$.x.focus({preventScroll:true});return true}
function close(){if(!open)return;open=false;window.__boardOpen=false;if(au)sound(false);cancelAnimationFrame(raf);el.style.display='none';if(api.onclose)api.onclose()}
const api=window.LW8Board={open:openB,close,setLang,isOpen:()=>open,manual:false,sim,chal:press,cam:C,run:(n,dt)=>{for(let i=0;i<n;i++)update(dt,i===n-1?undefined:false)}};
})();
