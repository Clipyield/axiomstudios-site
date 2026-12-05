/* Weft: the face of AXIOM.core. Canvas only, no external assets. Design by AXIOM.studios. */
(function(global){

const PAL={g:[200,255,26],cy:[62,230,255],vi:[169,139,255],rd:[255,74,61],am:[255,178,26],ink:[233,234,223],pk:[255,92,170]};
/* own:true = this state shows the agent's own colour */
const ST=[{n:'idle',c:PAL.g,own:1},{n:'thinking',c:PAL.cy},{n:'answering',c:PAL.g,own:1},{n:'working',c:PAL.am},
{n:'asking',c:PAL.vi},{n:'council',c:PAL.cy},{n:'waiting',c:PAL.rd},
{n:'sleeping',c:[120,110,190],own:1},{n:'celebrating',c:PAL.g,own:1},{n:'surprised',c:PAL.am},{n:'listening',c:PAL.cy,own:1},
{n:'greeting',c:PAL.g,own:1},{n:'searching',c:PAL.cy},{n:'love',c:PAL.pk},{n:'dizzy',c:PAL.vi},{n:'building',c:PAL.am}];
const NAMES=ST.map(s=>s.n),NS=ST.length;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const P={x:0,y:0,t:-1e9};
addEventListener('pointermove',e=>{P.x=e.clientX;P.y=e.clientY;P.t=performance.now()});
addEventListener('pointerdown',e=>{P.x=e.clientX;P.y=e.clientY;P.t=performance.now()});
const rgba=(c,a)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a+')';
const hs=(a,b,k)=>{const v=Math.sin(a*12.9898+b*78.233+k*37.719)*43758.5453;return v-Math.floor(v)};
const fr=v=>v-Math.floor(v);
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];

/* small sizes get their own hand-set 9x9 icon instead of a shrunken copy */
const ICON_OF=[0,1,2,3,4,5,6,7,5,6,1,2,3,6,1,3];
function icon(x,S,t,o){
 const w=o.w,G=9,q=S/G;let s=0;for(let i=1;i<NS;i++)if(w[i]>w[s])s=i;
 const cols=[o.col,PAL.ink,PAL.g,PAL.cy,PAL.vi,PAL.rd];
 const put=(gx,gy,ci,al)=>{if(Math.abs(gx)>4||Math.abs(gy)>4)return;x.fillStyle=rgba(cols[ci],al==null?1:al);x.fillRect((gx-0.5)*q-0.15,(gy-0.5)*q-0.15,q+0.3,q+0.3)};
 const shut=o.open<0.5||s===7,look=Math.max(-1,Math.min(1,Math.round(o.lx*1.6)));
 const eye=(cx,cy,hw,hh,ci,pc)=>{if(shut)hh=0;for(let gy=-hh;gy<=hh;gy++)for(let gx=-hw;gx<=hw;gx++){
   if(hw>1&&hh>0&&Math.abs(gx)===hw&&Math.abs(gy)===hh)continue;
   if(hh>0&&pc!=null&&gx===pc&&Math.abs(gy)<=Math.max(0,hh-1))continue;put(cx+gx,cy+gy,ci)}};
 const k=ICON_OF[s];
 if(k===7){for(let gx=-3;gx<=3;gx++)put(gx,Math.abs(gx)===3?0:1,0);for(const gx of[-4,4])put(gx,-1,0,0.5);put(3,-3,1,0.45+0.4*Math.sin(t*1.3))}
 else if(k===0)eye(0,0,3,2,0,look);
 else if(k===1){eye(0,0,2,1,0,look);for(let j=0;j<3;j++){const a=t*4-j*0.55;put(Math.round(4*Math.cos(a)),Math.round(4*Math.sin(a)),j?0:1,1-j*0.35)}}
 else if(k===2){eye(0,-2,3,1,0,look);for(let gx=-3;gx<=3;gx++)put(gx,Math.sin(t*9+gx*1.7)>0?2:3,0)}
 else if(k===3){eye(0,0,2,1,0,look);const r=t*1.4;for(let j=0;j<8;j++){const a=r+j*0.7854;put(Math.round(4*Math.cos(a)),Math.round(4*Math.sin(a)),j===0?1:0)}}
 else if(k===4){eye(-2,0,1,1,0,0);if(Math.sin(t*2.2)>-0.85)eye(2,0,1,1,1,0);else for(let gx=1;gx<=3;gx++)put(gx,0,1)}
 else if(k===5){eye(0,-3,1,1,2,0);eye(-2,2,1,1,3,0);eye(2,2,1,1,4,0)}
 else{eye(0,0,3,2,0,0);if(Math.sin(t*5)>-0.2)for(const a of[-1,1])for(const b of[-1,1]){put(4*a,4*b,5);put(3*a,4*b,5);put(4*a,3*b,5)}}
}

function weft(x,S,t,o){
 if(S<40)return icon(x,S,t,o);
 const w=o.w,Gc=S<100?26:52,q=S/Gc,R=S*0.42,f=Gc/52,n=S<100?340:780,H=Gc>>1;
 if(!o.A||o.A.length!==Gc*Gc){o.A=new Float32Array(Gc*Gc);o.C=new Uint8Array(Gc*Gc)}
 const A=o.A,C=o.C;A.fill(0);
 const put=(ix,iy,al,ci)=>{ix+=H;iy+=H;if(ix<0||iy<0||ix>=Gc||iy>=Gc)return;const j=iy*Gc+ix;if(al>=A[j]){A[j]=al;C[j]=ci}};
 const force=(ix,iy,al,ci)=>{ix+=H;iy+=H;if(ix<0||iy<0||ix>=Gc||iy>=Gc)return;const j=iy*Gc+ix;A[j]=al;C[j]=ci};
 const sy=Math.sin(o.spin),cy=Math.cos(o.spin),sx=Math.sin(0.6),cx=Math.cos(0.6),ca=Math.cos(t*0.5),sa=Math.sin(t*0.5);
 const wob=Math.sin(t*0.8)*0.5,cw=Math.cos(wob),sw=Math.sin(wob),voice=0.55+0.45*Math.sin(t*3.3);
 const KP=o.kp,KQ=o.kq,breath=1+0.04*Math.sin(t*1.3);
 /* searching: a magnifier ring wanders; the eye looks through it */
 const sgx=0.32*Math.sin(t*0.9),sgy=0.22*Math.sin(t*1.37);
 const beat=1+0.1*Math.pow(Math.max(0,Math.sin(t*6.5)),6);
 for(let i=0;i<n;i++){
  const u=i/n,a=6.2832*u;let X=0,Y=0,Z=0,ci=0,v;
  if(w[0]>0.002){const r=(2+Math.cos(KQ*a))/3,px=r*Math.cos(KP*a),py=r*Math.sin(KP*a),pz=-Math.sin(KQ*a)*0.4,x1=px*cy+pz*sy,z1=-px*sy+pz*cy;
   X+=w[0]*x1*breath;Y+=w[0]*(py*cx-z1*sx)*breath;Z+=w[0]*(py*sx+z1*cx)}
  if(w[1]>0.002){const b=6.2832*2.6*u+t*1.7,r=0.27+0.7*u;X+=w[1]*r*Math.cos(b);Y+=w[1]*r*Math.sin(b);Z+=w[1]*(u-0.6)*0.6}
  if(w[2]>0.002){const lx=(2*u-1)*0.98,env=1-lx*lx;X+=w[2]*lx;Y+=w[2]*(0.62+env*0.24*Math.sin(lx*9-t*11)*voice)}
  if(w[3]>0.002){const b=a+t*1.3,r=0.74+0.14*Math.max(-1,Math.min(1,Math.sin(8*a)*4)),px=r*Math.cos(b),py=r*Math.sin(b);
   X+=w[3]*px*cw;Y+=w[3]*py;Z+=w[3]*px*sw*0.6}
  if(w[4]>0.002){const d=1+Math.sin(a)*Math.sin(a);X+=w[4]*0.98*Math.cos(a)/d;Y+=w[4]*1.3*Math.sin(a)*Math.cos(a)/d;Z+=w[4]*0.3*Math.sin(a)}
  const k3=Math.floor(u*3);
  if(w[5]>0.002){v=(u*3-k3)*6.2832;const a0=k3*2.0944-1.5708,rx=0.42*Math.cos(a0)+0.42*Math.cos(v),ry=0.42*Math.sin(a0)+0.42*Math.sin(v);
   X+=w[5]*(rx*ca-ry*sa);Y+=w[5]*(rx*sa+ry*ca);Z+=w[5]*0.25*Math.sin(v+k3*2.1)}
  if(w[6]>0.002){const r=0.86+0.08*Math.sin(t*5);X+=w[6]*r*Math.cos(a);Y+=w[6]*r*Math.sin(a)}
  /* 7 sleeping: the thread curls up around the eye like a shell and breathes slowly;
     one soft light wanders along it. The old flat hammock line and the z letters are gone. */
  if(w[7]>0.002){const b=1+0.05*Math.sin(t*1.1),ang=u*15.08+t*0.12,r=(0.42+0.5*u)*b;
   X+=w[7]*r*Math.cos(ang);Y+=w[7]*r*Math.sin(ang);Z+=w[7]*0.12*Math.sin(ang*0.5);}
  /* 8 celebrating: the thread bursts into ten firework rays that pulse outward, every ray a different colour */
  if(w[8]>0.002){const k=Math.floor(u*10),v2=u*10-k,ang=k*0.6283+t*0.6,pul=fr(t*1.2+k*0.1),r=0.25+v2*(0.55+0.3*pul);
   X+=w[8]*r*Math.cos(ang);Y+=w[8]*r*Math.sin(ang);if(w[8]>0.5){ci=k%5;if(v2>0.85)ci=1}}
  /* 9 surprised: the thread snaps into a sharp five-point star */
  if(w[9]>0.002){const r=0.42+0.5*Math.pow(Math.abs(Math.cos(2.5*a+t*0.4)),4)*(1+0.06*Math.sin(t*20));X+=w[9]*r*Math.cos(a-1.5708);Y+=w[9]*r*Math.sin(a-1.5708)}
  /* 10 listening: three sound-wave arcs open toward the speaker and pulse in */
  if(w[10]>0.002){v=(u*3-k3);const ang=(v-0.5)*1.9,r=0.48+0.2*k3+0.06*Math.sin(t*6-k3*1.2);X+=w[10]*(r*Math.cos(ang)-0.15);Y+=w[10]*r*Math.sin(ang);if(w[10]>0.5&&fr(v-t*0.8)<0.08){ci=1}}
  /* 11 greeting: a ring with one arm that waves hello */
  if(w[11]>0.002){if(u<0.7){const b=u/0.7*6.2832;X+=w[11]*0.66*Math.cos(b);Y+=w[11]*0.66*Math.sin(b)}
   else{const v2=(u-0.7)/0.3,sw2=-0.75+0.55*Math.sin(t*8),bx=0.47,by=-0.47;let ax,ay;
    if(v2<0.62){const l=v2/0.62*0.55,bend=0.12*Math.sin(v2*5);ax=bx+Math.cos(sw2)*l-Math.sin(sw2)*bend;ay=by+Math.sin(sw2)*l+Math.cos(sw2)*bend}
    else{const hx=bx+Math.cos(sw2)*0.62,hy=by+Math.sin(sw2)*0.62,b=(v2-0.62)/0.38*6.2832;ax=hx+0.13*Math.cos(b);ay=hy+0.13*Math.sin(b);if(w[11]>0.5)ci=1}
    X+=w[11]*ax;Y+=w[11]*ay}}
  /* 12 searching: a magnifying glass drifts around, handle and all */
  if(w[12]>0.002){if(u<0.78){const b=u/0.78*6.2832;X+=w[12]*(sgx+0.4*Math.cos(b));Y+=w[12]*(sgy+0.4*Math.sin(b))}
   else{const v2=(u-0.78)/0.22;X+=w[12]*(sgx+0.3+v2*0.42);Y+=w[12]*(sgy+0.3+v2*0.42)}}
  /* 13 love: a beating heart */
  if(w[13]>0.002){const s3=Math.sin(a),hx=16*s3*s3*s3,hy=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);X+=w[13]*hx/17*beat;Y+=w[13]*(-hy/17+0.08)*beat}
  /* 14 dizzy: a wobbling three-petal swirl that spins too fast */
  if(w[14]>0.002){const b=a+t*4,r=0.55+0.35*Math.sin(3*a+t*2);X+=w[14]*r*Math.cos(b);Y+=w[14]*r*Math.sin(b)*0.85;Z+=w[14]*0.3*Math.sin(2*a)}
  /* 15 building: the thread lays down a square brick by brick, a bright head placing the next piece */
  if(w[15]>0.002){const prog=fr(t*0.22),e=u*4,side=Math.floor(e),v2=e-side,c=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]],m=0.78;
   X+=w[15]*m*(c[side][0]+(c[side+1][0]-c[side][0])*v2);Y+=w[15]*m*(c[side][1]+(c[side+1][1]-c[side][1])*v2);
   if(w[15]>0.5){if(u>prog)ci=-1;else if(prog-u<0.025)ci=1}}
  let al=Math.max(0.3,Math.min(1,0.72+Z*0.9));if(ci<0){ci=0;al=0.16}
  if(w[7]>0.5){al=0.42+0.45*u;if(fr(u-t*0.05)<0.035){ci=1;al=1}}
  if(w[5]>0.5)ci=2+k3;
  if(w[3]>0.5&&fr(u-t*0.35)<0.05){ci=1;al=1}
  if(w[1]>0.5&&fr(u*3+t*0.7)<0.04){ci=1;al=1}
  if(w[0]>0.6&&o.sparkle&&fr(u*2-t*0.3)<0.02){ci=1;al=1}
  const pp=1/(1-Z*0.25);put(Math.floor(X*R*pp/q),Math.floor(Y*R*pp/q),al,ci);
 }
 if(w[1]>0.3){const tt=Math.floor(t*7),m=Math.max(3,Math.round(16*f));for(let k=0;k<m;k++)put(Math.floor((hs(k,1,tt)-0.5)*Gc),Math.floor((hs(k,2,tt)-0.5)*Gc),0.5*w[1],0)}
 if(w[0]>0.5){const tt=Math.floor(t*1.5);if(hs(tt,3,1)>0.5)put(Math.floor((hs(tt,1,2)-0.5)*Gc),Math.floor((hs(tt,2,2)-0.5)*Gc),0.55,1)}
 /* celebrating: confetti sparks flying out */
 if(w[8]>0.3){const m=Math.max(6,Math.round(22*f));for(let k=0;k<m;k++){const p=fr(t*0.9+hs(k,4,1)),ang=hs(k,5,1)*6.2832,r=(0.3+p*0.75)*H;put(Math.floor(Math.cos(ang)*r),Math.floor(Math.sin(ang)*r+p*p*H*0.3),w[8]*(1-p),k%5)}}
 /* sleeping: one small star twinkles slowly above */
 if(w[7]>0.4){const tw=w[7]*(0.35+0.45*(0.5+0.5*Math.sin(t*1.3))),zx=Math.floor(H*0.62),zy=Math.floor(-H*0.66),zs=Math.max(1,Math.round(2*f));
  put(zx,zy,tw,1);if(Gc>=26)for(let k=1;k<=zs;k++){put(zx+k,zy,tw*0.6,1);put(zx-k,zy,tw*0.6,1);put(zx,zy+k,tw*0.6,1);put(zx,zy-k,tw*0.6,1)}}
 /* surprised: a few shock lines */
 if(w[9]>0.4&&Math.sin(t*14)>-0.3){for(const s2 of[-1,1]){for(let k=0;k<Math.max(2,Math.round(4*f));k++){put(Math.floor(s2*(H-2-k)),Math.floor(-H+2+k),w[9],1)}}}
 /* dizzy: tiny stars orbit the head */
 if(w[14]>0.3){for(let k=0;k<3;k++){const ang=t*3+k*2.094;put(Math.floor(Math.cos(ang)*H*0.62),Math.floor(-H*0.55+Math.sin(ang)*H*0.18),w[14],1)}}
 if(w[6]>0.3&&Math.sin(t*5)>-0.2){const L=Math.max(2,Math.round(6*f)),e=H-1;for(let k=0;k<L;k++)for(const sxn of[-1,1])for(const syn of[-1,1]){const bx=sxn<0?-e-1:e,by=syn<0?-e-1:e;put(bx-sxn*k,by,w[6],5);put(bx,by-syn*k,w[6],5)}}
 const eye=(ecx,ecy,ea,eb,ci,pcx,pcy,pw,ph,gl)=>{
  for(let iy=Math.floor(ecy-eb)-2;iy<=ecy+eb+2;iy++)for(let ix=Math.floor(ecx-ea)-2;ix<=ecx+ea+2;ix++){
   const gx=ix+0.5-ecx,gy=iy+0.5-ecy,d=gx*gx/(ea*ea)+gy*gy/(eb*eb);if(d>1.5)continue;if(d>1){force(ix,iy,0,0);continue}
   force(ix,iy,(Math.abs(gx-pcx)<pw&&Math.abs(gy-pcy)<ph)?0:(d>0.6?1:0.86),ci)}
  if(gl)force(Math.floor(ecx+pcx-pw),Math.floor(ecy+pcy-ph*0.55),1,1)};
 const happy=Math.min(1,w[8]+w[11]+w[13]),open=Math.max(0.08,o.open*(1-0.92*w[7])*(1-0.45*happy));
 let lx=o.lx,ly=o.ly;
 if(w[14]>0.05){lx=lx*(1-w[14])+w[14]*Math.cos(t*7)*0.9;ly=ly*(1-w[14])+w[14]*Math.sin(t*7)*0.9}
 if(w[10]>0.05){lx=lx*(1-w[10])+w[10]*0.7}
 if(w[5]>0.5){for(let k=0;k<3;k++){const a0=k*2.0944-1.5708+t*0.5;eye(0.42*R*Math.cos(a0)/q,0.42*R*Math.sin(a0)/q,Math.max(1,3.6*f),Math.max(0.5,2.8*f*open),2+k,lx*f,ly*f,Math.max(0.55,0.8*f),Math.max(0.55,1.6*f*open),false)}}
 else{const sc=(1-0.22*w[4])*(1-0.35*w[12])*(1-0.25*w[13]),EX=o.ex,EY=o.ey*(1+0.35*w[9]);
  const ea=7.2*f*sc*EX,eb=Math.max(0.5,5.2*f*open*(1+0.2*w[6]-0.3*w[3])*sc*EY);
  const ecx=(-0.5*R*w[4]+R*sgx*w[12]-0.12*R*w[10])/q,ecy=(-0.18*R*w[2]+R*sgy*w[12]-0.12*R*w[13])/q;
  const g=x.createRadialGradient(ecx*q,ecy*q,0,ecx*q,ecy*q,ea*q*2.2);g.addColorStop(0,rgba(o.col,0.3));g.addColorStop(1,rgba(o.col,0));x.fillStyle=g;x.beginPath();x.arc(ecx*q,ecy*q,ea*q*2.2,0,7);x.fill();
  const pw=Math.max(0.55,(1.1+1.9*w[6]-0.3*w[1]-0.6*w[9])*f*o.pupil);
  if(w[7]>0.6){   /* asleep: the eye is a soft closed arc, not a flat bar */
   const arc=(c0,hw)=>{const th=Math.max(1,Math.round(2*f)),dip=Math.max(1,2.6*f)*(1+0.08*Math.sin(t*1.1));
    for(let ix=Math.floor(c0-hw)-1;ix<=c0+hw+1;ix++)for(let iy=Math.floor(ecy-2*f)-1;iy<=ecy+dip+th+1;iy++)force(ix,iy,0,0);
    for(let ix=Math.round(c0-hw);ix<=Math.round(c0+hw);ix++){const k=(ix-c0)/hw,yy=ecy+dip*(1-k*k);for(let j=0;j<th;j++)force(ix,Math.round(yy)+j,1,0)}};
   if(o.twin){const d=ea*0.62;arc(ecx-d,ea*0.45);arc(ecx+d,ea*0.45)}else arc(ecx,ea*0.95)}
  else if(o.twin&&w[4]<0.5){const d=ea*0.62;
   eye(ecx-d,ecy,ea*0.5,eb*0.85,0,lx*1.6*f,ly*1.1*f,pw*0.7,eb*0.55,Gc>=26&&open>0.5);
   eye(ecx+d,ecy,ea*0.5,eb*0.85,0,lx*1.6*f,ly*1.1*f,pw*0.7,eb*0.55,Gc>=26&&open>0.5)}
  else eye(ecx,ecy,ea,eb,0,lx*2.6*f*(1-w[6]),ly*1.3*f*(1-w[6]),pw,eb*0.72,Gc>=26&&open>0.5);
  if(w[4]>0.5){const bl=Math.sin(t*2.2)>-0.85?1:0.15;eye(0.5*R/q,0,Math.max(1,4.4*f),Math.max(0.5,3.3*f*bl),1,-1.3*f,0,Math.max(0.55,0.9*f),Math.max(0.55,2*f*bl),false)}}
 const cols=[o.col,PAL.ink,PAL.g,PAL.cy,PAL.vi,PAL.rd],gap=Math.max(0.4,q*0.14);
 if(w[8]>0.5){cols[2]=PAL.am;cols[3]=PAL.pk;cols[4]=PAL.cy}
 if(Gc>=26){x.fillStyle='rgba(233,234,223,0.035)';for(let iy=0;iy<Gc;iy++)for(let ix=0;ix<Gc;ix++){const dx=ix+0.5-H,dy=iy+0.5-H;if(dx*dx+dy*dy<H*H)x.fillRect((ix-H)*q+gap/2,(iy-H)*q+gap/2,q-gap,q-gap)}}
 for(let j=0;j<A.length;j++)if(A[j]>0.01){const ix=j%Gc-H,iy=(j/Gc|0)-H;x.fillStyle=rgba(cols[C[j]],A[j]*0.11);x.fillRect(ix*q-q*0.7,iy*q-q*0.7,q*2.4,q*2.4)}
 for(let j=0;j<A.length;j++)if(A[j]>0.01){const ix=j%Gc-H,iy=(j/Gc|0)-H;x.fillStyle=rgba(cols[C[j]],A[j]);x.fillRect(ix*q+gap/2,iy*q+gap/2,q-gap,q-gap)}
}

/* Usage:
   const a = WeftAvatar.mount(canvas, 120, {color:[255,92,170], knot:[2,5], eye:'tall', blink:1.5, look:1, spin:1});
     size in CSS px (below 40 px: 9x9 icon); the third argument (personality) is optional.
     eye: 'round' | 'wide' | 'tall' | 'slit' | 'twin'
   a.setState('working');        // any name in WeftAvatar.STATES
   a.play('celebrating', 2500);  // do a move for a while, then go back
   a.destroy();
*/
const EYES={round:[1,1,1],wide:[1.25,0.72,0.9],tall:[0.82,1.28,1.1],slit:[1.1,0.5,0.8],twin:[1,1,1]};
const dpr=Math.min(1.5,devicePixelRatio||1);
/* Light on the PC (0.50.1): about 24 frames a second (12 for small icons), nothing drawn while hidden.
   0.78.0: ONE shared frame loop for every Weft on the page (was one loop each), a Weft that is scrolled off screen
   is not drawn, and calm mode (renders on the graphics card) drops to 8 / 4 frames a second. */
const FPS_BIG=24,FPS_SMALL=12,FPS_CALM_BIG=8,FPS_CALM_SMALL=4;
const LIVE=new Set();let LOOP=0,CALM=false;
const IO=window.IntersectionObserver?new IntersectionObserver(es=>es.forEach(e=>{const o=e.target.__weft;if(o)o.vis=e.isIntersecting}),{rootMargin:'40px'}):null;
function loop(now){LOOP=0;if(!LIVE.size)return;LOOP=requestAnimationFrame(loop);if(document.hidden)return;
 for(const o of LIVE){try{o.tick(now)}catch(e){LIVE.delete(o)}}}
function start(){if(!LOOP&&LIVE.size)LOOP=requestAnimationFrame(loop)}
function mount(cv,S,pers){
 pers=pers||{};const E=EYES[pers.eye]||EYES.round,kn=pers.knot||[2,3];
 const o={cv,ctx:cv.getContext('2d'),S,w:new Array(NS).fill(0),lx:0,ly:0,open:1,bt:-9,nb:1+Math.random()*3,seed:(Math.random()*99)|0,spin:0,state:0,col:PAL.g,
  own:pers.color||null,kp:kn[0],kq:kn[1],ex:E[0],ey:E[1],pupil:E[2],twin:pers.eye==='twin',blink:pers.blink||1,look:pers.look||1,spinK:pers.spin==null?1:pers.spin,sparkle:!!pers.sparkle,mono:!!pers.mono,tmp:-1,tmpEnd:0,vis:true};
 o.w[0]=1;
 let T=0,last=performance.now(),drawn=false;const born=last;
 const resize=s=>{o.S=s;cv.width=Math.round(s*dpr);cv.height=Math.round(s*dpr);cv.style.width=cv.style.height=s+'px';drawn=false};resize(S);
 o.tick=function(now){if(!cv.isConnected){if(now-born>3000)destroy();return}
  if(!o.vis&&drawn)return;
  const fps=o.S<40?(CALM?FPS_CALM_SMALL:FPS_SMALL):(CALM?FPS_CALM_BIG:FPS_BIG);if(now-last<1000/fps-2)return;
  const dt=Math.min(0.08,(now-last)/1000);last=now;drawn=true;if(!RM)T+=dt;
  if(o.tmp>=0&&now>o.tmpEnd)o.tmp=-1;const cur=o.tmp>=0?o.tmp:o.state;
  const c=[0,0,0],e=Math.min(1,dt*6);for(let i=0;i<NS;i++){o.w[i]+=((i===cur?1:0)-o.w[i])*e;const sc=(o.own&&(ST[i].own||o.mono))?o.own:ST[i].c;for(let k=0;k<3;k++)c[k]+=o.w[i]*sc[k]}o.col=c;
  let tx,ty;if(now-P.t<2500){const r=cv.getBoundingClientRect(),dx=P.x-(r.left+r.width/2),dy=P.y-(r.top+r.height/2),m=Math.hypot(dx,dy)+140;tx=dx/m;ty=dy/m}
  else{const k=Math.floor(T/(1.7/o.look))+o.seed;tx=(hs(k,1,0)-0.5)*1.3;ty=(hs(k,2,0)-0.5)*0.8;if(hs(k,3,0)<0.35){tx=0;ty=0}}
  const g=Math.min(1,dt*9*o.look);o.lx+=(tx-o.lx)*g;o.ly+=(ty-o.ly)*g;
  if(T>o.nb){o.bt=T;o.nb=T+(1.8+hs(o.seed,Math.floor(T),5)*4)*o.blink}const b=(T-o.bt)/(0.16*Math.max(1,o.blink*0.8));o.open=b<1?Math.abs(b*2-1)*0.9+0.1:1;
  if(!RM)o.spin+=dt*0.55*o.spinK;const x=o.ctx;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,o.S,o.S);x.translate(o.S/2,o.S/2);weft(x,o.S,T,o)};
 function destroy(){LIVE.delete(o);if(IO)try{IO.unobserve(cv)}catch(e){}}
 cv.__weft=o;if(IO)IO.observe(cv);LIVE.add(o);start();
 const idx=n=>typeof n==='number'?n:NAMES.indexOf(n);
 return{setState(n){const i=idx(n);if(i>=0)o.state=i},
  play(n,ms){const i=idx(n);if(i>=0){o.tmp=i;o.tmpEnd=performance.now()+(ms||2200)}},
  get state(){return NAMES[o.tmp>=0?o.tmp:o.state]},resize,destroy};
}
/* calm mode (0.78.0) and the theme colour (0.79.0) */
function setCalm(on){CALM=!!on}
function setAccent(rgb){if(Array.isArray(rgb)&&rgb.length==3){for(let k=0;k<3;k++)PAL.g[k]=+rgb[k]||0}}
global.WeftAvatar={mount,STATES:NAMES,setCalm,setAccent,get live(){return LIVE.size}};
})(window);
