/* LW-8 control board: the bare board. Draws solder mask, copper, pads and print from the layout data (pcb.js),
   and builds the overlay that shows where current flows. */
(function(){
'use strict';
const K=16,sx=x=>(x-128)/K,sz=y=>(y-80)/K;
function line(c,p){c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1])}
const poly=(c,p)=>{line(c,p);c.closePath()};
const padPath=(c,p,g)=>{const w=p.w+2*g,h=p.h+2*g;c.beginPath();if(p.s==='r'){const r=Math.min(.18,w/4,h/4);c.moveTo(p.x-w/2+r,p.y-h/2);c.arcTo(p.x+w/2,p.y-h/2,p.x+w/2,p.y+h/2,r);c.arcTo(p.x+w/2,p.y+h/2,p.x-w/2,p.y+h/2,r);c.arcTo(p.x-w/2,p.y+h/2,p.x-w/2,p.y-h/2,r);c.arcTo(p.x-w/2,p.y-h/2,p.x+w/2,p.y-h/2,r)}
 else{const r=Math.min(w,h)/2,a=w>h?w/2-r:0,b=h>w?h/2-r:0;c.arc(p.x+a,p.y+b,r,w>h?-Math.PI/2:0,w>h?Math.PI/2:Math.PI);c.arc(p.x-a,p.y-b,r,w>h?Math.PI/2:Math.PI,w>h?Math.PI*1.5:Math.PI*2)}c.closePath()};
function canvas(w){const c=document.createElement('canvas');c.width=w;c.height=w*160/256;const x=c.getContext('2d');x.scale(w/256,w/256);x.lineCap=x.lineJoin='round';return[c,x]}
/* shape of the top copper, white on clear */
function copperMask(P,w){const[c,x]=canvas(w),[t,y]=canvas(w),pads=[];P.comps.forEach(q=>q.pads.forEach(p=>pads.push(p)));x.fillStyle=x.strokeStyle='#fff';
 for(const z of P.zones){if(z.l)continue;if(z.net!=='GND'&&z.net!=='SG'){poly(x,z.p);x.fill();x.lineWidth=.3;x.stroke();continue}
  y.globalCompositeOperation='source-over';y.clearRect(0,0,256,160);y.fillStyle='#fff';poly(y,z.p);y.fill();y.globalCompositeOperation='destination-out';const hv=n=>/^(mains|dc|phase)$/.test((P.nets[n]||{}).cls)&&n!=='DC-'&&n!=='RECT-'?2.5:.3;let g;
  for(const q of P.tracks)if(!q.l&&q.net!==z.net){g=hv(q.net);y.lineWidth=q.w+2*g;line(y,q.p);y.stroke()}
  for(const p of pads)if(p.net!==z.net){padPath(y,p,hv(p.net));y.fill()}
  for(const v of P.vias)if(v[3]!==z.net){y.beginPath();y.arc(v[0],v[1],v[2]/2+.17+hv(v[3]),0,7);y.fill()}
  for(const o of P.zones)if(!o.l&&o.net!==z.net&&o.net!=='GND'&&o.net!=='SG'){poly(y,o.p);y.fill();y.lineWidth=2*hv(o.net);y.stroke()}
  for(const h of P.holes)if(h.nylon){y.beginPath();y.arc(h.x,h.y,h.d/2+.5,0,7);y.fill()}
  x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(t,0,0);x.restore()}
 for(const q of P.tracks)if(!q.l){x.lineWidth=q.w;line(x,q.p);x.stroke()}
 for(const v of P.vias){x.beginPath();x.arc(v[0],v[1],v[2]/2+.17,0,7);x.fill()}
 for(const p of pads){padPath(x,p,0);x.fill()}
 t.width=t.height=1;return[c,pads]}
const tint=(c,col)=>{const x=c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.restore()};
function silk(x,P,col){x.fillStyle=x.strokeStyle=col;for(const l of P.silk.lines){x.lineWidth=Math.max(.14,l.w||.15);line(x,l.p);x.stroke()}
 x.textAlign='center';x.textBaseline='alphabetic';for(const q of P.silk.texts){x.save();x.translate(q.x,q.y);x.rotate((q.rot||0)*Math.PI/180);const k=q.s/.72;x.font=`${q.s>3?700:600} 10px "DejaVu Sans Mono",Menlo,Consolas,"Liberation Mono",monospace`;const w=x.measureText(q.t).width*k/10,m=q.t.length*q.s*.84,f=Math.min(1,m/w);x.scale(k/10*f,k/10);x.fillText(q.t,0,3.6);x.restore()}}
/* colour, metal/roughness and height of the top side */
function textures(THREE,P,hi){const w=hi?4096:2048,w2=2048,out=[];let s=5;const rn=()=>(s=s*16807%2147483647)/2147483647;
 const drills=(x,col)=>{x.fillStyle=col;P.comps.forEach(q=>q.pads.forEach(p=>{if(p.d){x.beginPath();x.arc(p.x,p.y,p.d/2,0,7);x.fill()}}))};
 {const[c,x]=canvas(w),[m,pads]=copperMask(P,w);x.fillStyle='#0d3f28';x.fillRect(0,0,256,160);
  for(let i=0;i<260;i++){x.globalAlpha=.035;x.fillStyle=rn()<.5?'#000':'#2a7a50';x.beginPath();x.arc(rn()*256,rn()*160,4+rn()*18,0,7);x.fill()}x.globalAlpha=1;
  tint(m,'#185f3a');x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(m,0,0);x.restore();m.width=m.height=1;
  // thin darker rim where the mask runs over a copper edge
  x.strokeStyle='rgba(4,26,15,.5)';for(const z of P.zones)if(!z.l&&z.net!=='GND'&&z.net!=='SG'){poly(x,z.p);x.lineWidth=.16;x.stroke()}
  for(const v of P.vias){x.fillStyle='#257a4f';x.beginPath();x.arc(v[0],v[1],v[2]/2+.17,0,7);x.fill();x.fillStyle='#0a2c1c';x.beginPath();x.arc(v[0],v[1],v[2]/2,0,7);x.fill()}
  silk(x,P,'#e9ece6');
  for(const p of pads){x.fillStyle='#4b4a2e';padPath(x,p,.07);x.fill();x.fillStyle='#cfd2d2';padPath(x,p,0);x.fill()}
  for(const h of P.holes){if(h.nylon)continue;x.fillStyle='#4b4a2e';x.beginPath();x.arc(h.x,h.y,h.pad/2+.1,0,7);x.fill();x.fillStyle='#cfd2d2';x.beginPath();x.arc(h.x,h.y,h.pad/2,0,7);x.fill()}
  drills(x,'#0b0d0c');out.push(c)}
 {const[c,x]=canvas(w2);x.fillStyle='rgb(0,112,0)';x.fillRect(0,0,256,160);const[m]=copperMask(P,w2);tint(m,'rgb(0,100,0)');x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(m,0,0);x.restore();m.width=m.height=1;
  silk(x,P,'rgb(0,170,0)');P.comps.forEach(q=>q.pads.forEach(p=>{x.fillStyle='rgb(0,78,245)';padPath(x,p,0);x.fill()}));for(const h of P.holes){if(h.nylon)continue;x.fillStyle='rgb(0,90,245)';x.beginPath();x.arc(h.x,h.y,h.pad/2,0,7);x.fill()}drills(x,'rgb(0,220,0)');out.push(c)}
 {const wb=hi?4096:2048,[c,x]=canvas(wb);x.fillStyle='#606060';x.fillRect(0,0,256,160);const[m]=copperMask(P,wb);tint(m,'#8c8c8c');x.save();x.filter='blur(1px)';x.setTransform(1,0,0,1,0,0);x.drawImage(m,0,0);x.restore();m.width=m.height=1;
  for(const v of P.vias){x.fillStyle='#505050';x.beginPath();x.arc(v[0],v[1],v[2]/2,0,7);x.fill()}silk(x,P,'#9c9c9c');
  P.comps.forEach(q=>q.pads.forEach(p=>{x.fillStyle='#6a6a6a';padPath(x,p,.07);x.fill();x.fillStyle='#8a8a8a';padPath(x,p,0);x.fill()}));drills(x,'#000');out.push(c)}
 return out.map((c,i)=>{const t=new THREE.CanvasTexture(c);if(!i)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t})}
/* the board body with real drilled mounting holes and milled slots */
function board(THREE,P,hi){const[map,orm,bump]=textures(THREE,P,hi),s=new THREE.Shape(),r=.12,a=8,b=5;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
 for(const h of P.holes){const q=new THREE.Path();q.absarc(sx(h.x),-sz(h.y),h.d/2/K,0,Math.PI*2,true);s.holes.push(q)}
 for(const l of P.slots){const q=new THREE.Path(),o=l.w/2/K,y2=Math.min(159.6-l.w/2,l.y2),[x1,y1]=[sx(l.x1),-sz(l.y1)],[X2,Y2]=[sx(l.x2),-sz(y2)],t=Math.atan2(Y2-y1,X2-x1);q.absarc(x1,y1,o,t-Math.PI/2,t-Math.PI*1.5,true);q.absarc(X2,Y2,o,t+Math.PI/2,t-Math.PI/2,true);q.closePath();s.holes.push(q)}
 const g=new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false,curveSegments:20}),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+8)/16,(p.getY(i)+5)/10);g.rotateX(-Math.PI/2);g.translate(0,-.05,0);
 const top=new THREE.MeshStandardMaterial({map,metalnessMap:orm,roughnessMap:orm,metalness:1,roughness:1,bumpMap:bump,bumpScale:.006}),side=new THREE.MeshStandardMaterial({color:new THREE.Color(0x9c8f5c).convertSRGBToLinear(),roughness:.75});
 const m=new THREE.Mesh(g,[top,side]);m.receiveShadow=m.castShadow=true;return m}
/* current overlay: every track and copper area as flat geometry, lit per net */
function flow(THREE,P){const names=Object.keys(P.nets),id={};names.forEach((n,i)=>id[n]=i);const V=[],N=[],F=[],I=[];
 const quad=(x1,y1,x2,y2,w,n,l)=>{const d=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/d*w/2,ny=(x2-x1)/d*w/2,b=V.length/2;V.push(x1+nx,y1+ny,x1-nx,y1-ny,x2+nx,y2+ny,x2-nx,y2-ny);for(let i=0;i<4;i++){N.push(n,l);F.push(i&1?-1:1)}I.push(b,b+1,b+2,b+1,b+3,b+2)};
 const disc=(x,y,r,n,l)=>{const b=V.length/2;V.push(x,y);N.push(n,l);F.push(0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;V.push(x+Math.cos(a)*r,y+Math.sin(a)*r);N.push(n,l);F.push(1);I.push(b,b+1+i,b+1+(i+1)%8)}};
 for(const t of P.tracks){if(t.net==='NC'||t.net==='GND'||t.net==='SG')continue;const n=id[t.net],p=t.p;for(let i=2;i<p.length;i+=2){quad(p[i-2],p[i-1],p[i],p[i+1],t.w,n,t.l);if(i>2)disc(p[i-2],p[i-1],t.w/2,n,t.l)}}
 for(const z of P.zones){if(z.net==='GND'||z.net==='SG')continue;const c=[];for(let i=0;i<z.p.length;i+=2)c.push(new THREE.Vector2(z.p[i],z.p[i+1]));if(THREE.ShapeUtils.area(c)<0)c.reverse();const b=V.length/2;c.forEach(q=>{V.push(q.x,q.y);N.push(id[z.net],z.l);F.push(0)});THREE.ShapeUtils.triangulateShape(c,[]).forEach(f=>I.push(b+f[0],b+f[1],b+f[2]))}
 const n=V.length/2,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=sx(V[i*2]);pos[i*3+1]=N[i*2+1]?.0535:.0545;pos[i*3+2]=sz(V[i*2+1])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('net',new THREE.Float32BufferAttribute(N,2));g.setAttribute('e',new THREE.Float32BufferAttribute(F,1));g.setIndex(I);
 const W=names.length,data=new Float32Array(W*3*4),tex=new THREE.DataTexture(data,W,3,THREE.RGBAFormat,THREE.FloatType);tex.minFilter=tex.magFilter=THREE.NearestFilter;
 const mk=(dep,k)=>new THREE.ShaderMaterial({uniforms:{d:{value:tex},k:{value:k}},transparent:true,depthWrite:false,depthTest:dep,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  vertexShader:`attribute vec2 net;attribute float e;uniform sampler2D d;varying float vE,vL;varying vec2 p;varying vec4 a,b;varying vec2 s;void main(){int i=int(net.x+.5);a=texelFetch(d,ivec2(i,0),0);b=texelFetch(d,ivec2(i,1),0);s=texelFetch(d,ivec2(i,2),0).xy;vE=e;vL=net.y;p=position.xz;gl_Position=a.a<=.001?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float k;varying float vE,vL;varying vec2 p,s;varying vec4 a,b;void main(){float q=length(p-s)*b.y-b.x,w=b.z;q=fract(q);float u=exp(-pow((q-.5)*5.5,2.));float g=mix(.55,.35+1.5*u,w);gl_FragColor=vec4(a.rgb*a.a*g*k*mix(1.,.45,vL)*(1.-.35*vE*vE),1.);}`});
 const group=new THREE.Group(),m1=new THREE.Mesh(g,mk(true,1)),m2=new THREE.Mesh(g,mk(false,.3));m1.frustumCulled=m2.frustumCulled=false;m2.renderOrder=5;group.add(m1,m2);
 // where each net is fed from, so that the pulses run from the source to the load
 const pad={};P.comps.forEach(c=>c.pads.forEach(p=>{(pad[p.net]=pad[p.net]||[]).push([c.ref,p.x,p.y])}));const SRC={L_IN:'X1',N_IN:'X1',PE:'X1',L_FU:'F1',L_F:'L1',N_F:'L1',AC1:'K1',AC2:'JP1','RECT+':'BR1','RECT-':'RS4',PFC_SW:'J5','DC+':'D1','DC-':'C1',U:'U1',V:'U1',W:'U1',VCC15:'C10',VCC12:'C11',VCC5:'U5',VCC5A:'FB1',NTC1:'X31',NTC2:'X32',NTC3:'X33',NTC4:'X34',NTC5:'X35',EEV_A:'U6',EEV_B:'U6',EEV_C:'U6',EEV_D:'U6','4WV':'K2',HEAT:'K3',PUMP:'K4',S12:'D2',S15:'D3',DRAIN:'T1',K2_DRV:'U6',K3_DRV:'U6',K4_DRV:'U6',FAN_PG:'X5',FAN_HV:'R9'};
 names.forEach((q,i)=>{const L=pad[q]||[[0,128,80]],s=L.find(o=>o[0]===SRC[q])||L.find(o=>o[0]==='U2')||L[0];data.set([sx(s[1]),sz(s[2]),0,0],(W*2+i)*4)});
 return{group,names,id,data,set(net,c,level,phase,freq,wave){const i=id[net];if(i===undefined)return;data.set([c.r,c.g,c.b,level],i*4);data.set([phase,freq,wave,0],(W+i)*4)},commit(){tex.needsUpdate=true}}}
window.LW8Copper={board,flow,sx,sz};
})();
