/* LW-8 control board: procedural bodies for every package on the board (three.js r128, no dependencies).
   Everything is modelled in millimetres (x right, y up from the board surface, z to the front) and baked to scene units. */
(function(){
'use strict';
const root=typeof window!=='undefined'?window:globalThis, RAD=Math.PI/180, PI=Math.PI;
const {sin,cos,hypot,min,max,abs,sqrt,floor,round}=Math;
root.LW8Parts={build};

function build(THREE,PCB,opt){
opt=opt||{};
const t0=root.performance?performance.now():0;

/* ---------- geometry kernel: one growing buffer, a matrix stack, a current finish ---------- */
let cap=1<<18,P=new Float32Array(cap*3),N=new Float32Array(cap*3),U=new Float32Array(cap*2),C=new Float32Array(cap*3),W=new Float32Array(cap),nv=0;
let icap=1<<20,I=new Uint32Array(icap),ni=0;
const gr=(a,n)=>{const b=new a.constructor(n);b.set(a);return b;};
let m0=1,m1=0,m2=0,m3=0,m4=0,m5=1,m6=0,m7=0,m8=0,m9=0,ma=1,mb=0;
const ms=[];
const push=()=>{ms.push([m0,m1,m2,m3,m4,m5,m6,m7,m8,m9,ma,mb]);},pop=()=>{[m0,m1,m2,m3,m4,m5,m6,m7,m8,m9,ma,mb]=ms.pop();};
const ident=()=>{m0=m5=ma=1;m1=m2=m3=m4=m6=m7=m8=m9=mb=0;};
function T(x,y,z){m3+=m0*x+m1*y+m2*z;m7+=m4*x+m5*y+m6*z;mb+=m8*x+m9*y+ma*z;}
function Rx(d){const c=cos(d*RAD),s=sin(d*RAD);let a=m1,b=m2;m1=a*c+b*s;m2=b*c-a*s;a=m5;b=m6;m5=a*c+b*s;m6=b*c-a*s;a=m9;b=ma;m9=a*c+b*s;ma=b*c-a*s;}
function Ry(d){const c=cos(d*RAD),s=sin(d*RAD);let a=m0,b=m2;m0=a*c-b*s;m2=a*s+b*c;a=m4;b=m6;m4=a*c-b*s;m6=a*s+b*c;a=m8;b=ma;m8=a*c-b*s;ma=a*s+b*c;}
function Rz(d){const c=cos(d*RAD),s=sin(d*RAD);let a=m0,b=m1;m0=a*c+b*s;m1=b*c-a*s;a=m4;b=m5;m4=a*c+b*s;m5=b*c-a*s;a=m8;b=m9;m8=a*c+b*s;m9=b*c-a*s;}
const grp=(x,y,z,rx,ry,rz,f)=>{push();T(x,y,z);if(ry)Ry(ry);if(rx)Rx(rx);if(rz)Rz(rz);f();pop();};
const toW=(x,y,z)=>[m0*x+m1*y+m2*z+m3,m4*x+m5*y+m6*z+m7,m8*x+m9*y+ma*z+mb];
let su=0,sv=0,cr=1,cg=1,cb=1,sh=null,cw=0;
function vx(x,y,z,a,b,c,u,v){
 if(nv>=cap){cap*=2;P=gr(P,cap*3);N=gr(N,cap*3);U=gr(U,cap*2);C=gr(C,cap*3);W=gr(W,cap);}
 const i=nv*3,j=nv*2;
 P[i]=m0*x+m1*y+m2*z+m3;P[i+1]=m4*x+m5*y+m6*z+m7;P[i+2]=m8*x+m9*y+ma*z+mb;
 N[i]=m0*a+m1*b+m2*c;N[i+1]=m4*a+m5*b+m6*c;N[i+2]=m8*a+m9*b+ma*c;
 if(u===undefined){U[j]=su;U[j+1]=sv;}else{U[j]=u;U[j+1]=v;}
 const k=sh?sh(x,y,z):1;C[i]=cr*k;C[i+1]=cg*k;C[i+2]=cb*k;W[nv]=cw;return nv++;}
function tri(a,b,c){if(ni+3>icap){icap*=2;I=gr(I,icap);}I[ni++]=a;I[ni++]=b;I[ni++]=c;}
const lin=v=>v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),lc={};
const rgb=h=>lc[h]||(lc[h]=[lin((h>>16&255)/255),lin((h>>8&255)/255),lin((h&255)/255)]);
const col=(h,k)=>{const c=rgb(h);k=k||1;cr=c[0]*k;cg=c[1]*k;cb=c[2]*k;};
/* finish = [srgb colour, roughness, metalness]; a swatch strip in the atlas holds the roughness and metalness values */
const use=(f,k)=>{col(f[0],k);su=(floor(min(.999,f[1])*32)*16+8)/AW;sv=1-((f[2]>.9?3:f[2]>.6?2:f[2]>.25?1:0)*16+8)/AH;};
const white=()=>{cr=cg=cb=1;};
function rng(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h>>>=0;
 return()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;let t=h^h>>>15;t=Math.imul(t,2246822519);t^=t>>>13;return(t>>>0)/4294967296;};}

/* outlines: closed loops (first point repeated) that can be inset */
const oc={};
function rr(w,d,r,k){const key=w+'|'+d+'|'+r+'|'+k;if(oc[key])return oc[key];
 r=max(.001,min(r,w/2,d/2));const n=4*(k+1)+1,nx=[],nz=[],sx=[],sz=[];
 for(let j=0;j<n;j++){const c=floor(j/(k+1))%4,i=j%(k+1),a=(c*90+i*90/k)*RAD;nx.push(cos(a));nz.push(sin(a));sx.push(c===0||c===3?1:-1);sz.push(c<2?1:-1);}
 const o={n,nx,nz,k,w,d,rect:1,at(t){const hw=w/2-t,hd=d/2-t,q=max(r-t,.0005),p=[];for(let j=0;j<n;j++)p.push([sx[j]*max(hw-q,0)+nx[j]*q,sz[j]*max(hd-q,0)+nz[j]*q]);return p;}};
 const p=o.at(0);o.u=[0];for(let j=1;j<n;j++)o.u.push(o.u[j-1]+hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));const L=o.u[n-1];o.len=L;o.u=o.u.map(v=>v/L);return oc[key]=o;}
function ci(s){const key='c'+s;if(oc[key])return oc[key];const nx=[],nz=[],u=[];for(let j=0;j<=s;j++){const a=j/s*2*PI;nx.push(cos(a));nz.push(sin(a));u.push(j/s);}
 return oc[key]={n:s+1,nx,nz,u,at(t){return nx.map((x,j)=>[-x*t,-nz[j]*t]);}};}
/* map a face of W x H mm into region g; grain regions keep their scale, label regions are stretched over the face */
function uvm(g,W,H,sd){let a=1/W,b=1/H,x=0,y=0;if(g.g){const s=min(1,g.w/W,g.h/H);a=s/g.w;b=s/g.h;x=(1-W*a)*((sd*7.13)%1);y=(1-H*b)*((sd*3.71)%1);}
 return(s,t)=>[g.u0+(x+s*a)*(g.u1-g.u0),g.v0+(y+t*b)*(g.v1-g.v0)];}
let sdc=.137;const sd=()=>sdc=(sdc*1.618+.377)%1;
/* loft: profile [[inset,y,flag]] around an outline, from the bottom outside upwards; flag 'b' marks a bevel band whose shading blends into its neighbours */
function loft(o,pr,q){q=q||{};const K=pr.length-1,n=o.n,rg=pr.map(p=>o.at(p[0])),bn=[],bv=[];
 for(let k=0;k<K;k++){const dr=pr[k][0]-pr[k+1][0],dy=pr[k+1][1]-pr[k][1],l=hypot(dr,dy)||1;bn.push([dy/l,-dr/l]);bv.push(pr[k][2]==='b');}
 const cs=q.cs===undefined?.75:q.cs,J=(k,e)=>{if(e>=K&&q.soft)return[0,1];if(e<0||e>=K)return bn[k];const a=bn[k],b=bn[e];if(bv[k]!==bv[e])return bv[k]?b:a;if(!bv[k]&&a[0]*b[0]+a[1]*b[1]<cs)return a;const x=a[0]+b[0],y=a[1]+b[1],l=hypot(x,y)||1;return[x/l,y/l];};
 const wr=q.wrap;let vl=0,vt=0;if(wr)for(let k=wr.a;k<wr.b;k++)vt+=hypot(pr[k+1][0]-pr[k][0],pr[k+1][1]-pr[k][1]);
 const ring=(k,no,tx,v)=>{const p=rg[k],y=pr[k][1],i=nv;for(let j=0;j<n;j++){if(tx)vx(p[j][0],y,p[j][1],o.nx[j]*no[0],no[1],o.nz[j]*no[0],wr.g.u0+(1-o.u[j])*(wr.g.u1-wr.g.u0),wr.g.v0+v*(wr.g.v1-wr.g.v0));else vx(p[j][0],y,p[j][1],o.nx[j]*no[0],no[1],o.nz[j]*no[0]);}return i;};
 let pi=-1,pn=null;
 for(let k=0;k<K;k++){const tx=wr&&k>=wr.a&&k<wr.b,a=J(k,k-1),b=J(k,k+1);let sc;if(tx&&wr.white){sc=[cr,cg,cb];white();}
  const i0=pi>=0&&!tx&&abs(pn[0]-a[0])+abs(pn[1]-a[1])<1e-4?pi:ring(k,a,tx,vl/vt);if(tx)vl+=hypot(pr[k+1][0]-pr[k][0],pr[k+1][1]-pr[k][1]);
  const i1=ring(k+1,b,tx,vl/vt),sf=q.side&&(q.side.band===undefined?K>2?1:0:q.side.band)===k?q.side:null;if(sc)[cr,cg,cb]=sc;
  for(let j=0;j<n-1;j++){
   if(sf&&j%(o.k+1)===o.k){const g=sf[['f','l','b','r'][floor(j/(o.k+1))]];if(g){const p=rg[k][j],e=rg[k][j+1],r=rg[k+1][j],s=rg[k+1][j+1],L=hypot(p[0]-e[0],p[1]-e[1]),H=abs(pr[k+1][1]-pr[k][1]),f=uvm(g,L,H,sd()),sc=[cr,cg,cb];if(!g.g)white();
     const X=o.nx[j]*bn[k][0],Y=bn[k][1],Z=o.nz[j]*bn[k][0],A=vx(p[0],pr[k][1],p[1],X,Y,Z,...f(L,0)),B=vx(e[0],pr[k][1],e[1],X,Y,Z,...f(0,0)),D=vx(s[0],pr[k+1][1],s[1],X,Y,Z,...f(0,H)),E=vx(r[0],pr[k+1][1],r[1],X,Y,Z,...f(L,H));tri(A,E,D);tri(A,D,B);[cr,cg,cb]=sc;continue;}}
   tri(i0+j,i1+j,i1+j+1);tri(i0+j,i1+j+1,i0+j+1);}
  pi=tx?-1:i1;pn=b;}
 if(q.c0)capf(rg[0],pr[0][1],-1,q.c0,q.turn);if(q.c1)capf(rg[K],pr[K][1],1,q.c1,q.turn,q.holes);}
function capf(p,y,s,g,turn,holes){const n=p.length-1;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const a of p){x0=min(x0,a[0]);x1=max(x1,a[0]);z0=min(z0,a[1]);z1=max(z1,a[1]);}
 if(holes)return flat(p.slice(0,n),holes,y,s,g,turn);const sc=[cr,cg,cb],f=g.u1!==undefined?pmap(g,x0,x1,z0,z1,turn):null,i=nv;if(f&&!g.g)white();
 for(let j=0;j<n;j++){if(f)vx(p[j][0],y,p[j][1],0,s,0,...f(p[j][0],p[j][1]));else vx(p[j][0],y,p[j][1],0,s,0);}
 for(let j=1;j<n-1;j++)s>0?tri(i,i+j+1,i+j):tri(i,i+j,i+j+1);[cr,cg,cb]=sc;}
function pmap(g,x0,x1,z0,z1,turn){const w=x1-x0,d=z1-z0;turn=turn||0;if(turn%180){const f=uvm(g,d,w,sd());return turn===90?(x,z)=>f(z1-z,x1-x):(x,z)=>f(z-z0,x-x0);}const f=uvm(g,w,d,sd());return turn?(x,z)=>f(x1-x,z-z0):(x,z)=>f(x-x0,z1-z);}
const lathe=(pts,s,q)=>loft(ci(s),pts.map(p=>[-p[0],p[1],p[2]]),q);
/* bevelled box, x/z centred, standing on y; r bevel, k bevel segments; tp draft inset at the top */
function box(x,y,z,w,h,d,r,q){q=q||{};const k=q.k||1,pr=[],t=q.tp||0,b=q.nb?0:r;if(r<=0){pr.push([0,0],[t,h]);}
 else{if(b)for(let i=0;i<k;i++)pr.push([b-b*sin(i/k*PI/2),b-b*cos(i/k*PI/2),'b']);pr.push([0,b]);for(let i=0;i<k;i++)pr.push([t+r-r*cos(i/k*PI/2),h-r+r*sin(i/k*PI/2),'b']);pr.push([t+r,h]);}
 const sb=b?k:0,c1=q.c1===undefined?true:q.c1;push();T(x,y,z);loft(rr(w,d,q.rc||max(r,.01),q.kc||k),pr,{c0:q.c0===undefined?true:q.c0,c1,turn:q.turn,holes:q.holes,side:q.side?Object.assign({band:sb},q.side):null});pop();}
/* polygon prism along +y: p [[x,z]], holes, bevels at top (b) and bottom (b0) */
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1];}return a/2;};
const ori=(p,s)=>area(p)*s>0?p:p.slice().reverse();
const edn=p=>p.map((a,i)=>{const b=p[(i+1)%p.length],x=b[0]-a[0],z=b[1]-a[1],l=hypot(x,z)||1;return[z/l,-x/l];});
const off=(p,t)=>{if(!t)return p;const e=edn(p),n=p.length;return p.map((a,i)=>{const u=e[(i+n-1)%n],v=e[i],k=t/max(.25,1+u[0]*v[0]+u[1]*v[1]);return[a[0]-(u[0]+v[0])*k,a[1]-(u[1]+v[1])*k];});};
function flat(p,holes,y,s,g,turn){const V=a=>a.map(q=>new THREE.Vector2(q[0],q[1])),h=holes||[],all=p.concat(...h),fs=THREE.ShapeUtils.triangulateShape(V(p),h.map(V)),i=nv;
 let f=null;const sc=[cr,cg,cb];if(g&&g.u1!==undefined){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const a of p){x0=min(x0,a[0]);x1=max(x1,a[0]);z0=min(z0,a[1]);z1=max(z1,a[1]);}f=pmap(g,x0,x1,z0,z1,turn);if(!g.g)white();}
 for(const a of all)f?vx(a[0],y,a[1],0,s,0,...f(a[0],a[1])):vx(a[0],y,a[1],0,s,0);
 for(const t of fs){const a=all[t[0]],b=all[t[1]],c=all[t[2]],A=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(A*s>0)tri(i+t[0],i+t[2],i+t[1]);else tri(i+t[0],i+t[1],i+t[2]);}[cr,cg,cb]=sc;}
function wall(p,lv,g){const n=p.length,e=edn(p),rg=lv.map(l=>off(p,l[0])),vn=(i,d)=>{const a=e[i],b=e[(i+d+n)%n],t=a[0]*b[0]+a[1]*b[1];if(t<.8)return a;const x=a[0]+b[0],z=a[1]+b[1],l=hypot(x,z);return[x/l,z/l];};
 for(let i=0;i<n;i++){const j=(i+1)%n,a=vn(i,-1),b=vn(i,1),L=hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]);if(L<1e-5)continue;const H=lv[lv.length-1][1]-lv[0][1],f=g?uvm(g,L,H,sd()):null;
  let pa=-1,pb=-1,py=9;for(let k=0;k<lv.length;k++){const ny=lv[k][2]||0,c=sqrt(1-ny*ny),y=lv[k][1],r=rg[k],A=f?vx(r[i][0],y,r[i][1],a[0]*c,ny,a[1]*c,...f(L,y-lv[0][1])):vx(r[i][0],y,r[i][1],a[0]*c,ny,a[1]*c),B=f?vx(r[j][0],y,r[j][1],b[0]*c,ny,b[1]*c,...f(0,y-lv[0][1])):vx(r[j][0],y,r[j][1],b[0]*c,ny,b[1]*c);
   if(pa>=0){tri(pa,A,B);tri(pa,B,pb);}pa=A;pb=B;}}}
function prism(p,y0,y1,q){q=q||{};p=ori(p,1);const h=(q.holes||[]).map(a=>ori(a,-1)),b=q.b||0,b0=q.b0||0,hb=q.hb===undefined?b:q.hb,lv=(b,b0)=>{const l=[];if(b0)l.push([b0,y0,-1]);l.push([0,y0+b0]);if(q.rows)for(const r of q.rows)l.push([0,r]);l.push([0,y1-b]);if(b)l.push([b,y1,1]);return l;};
 wall(p,lv(b,b0),q.side);for(const a of h)wall(a,lv(hb,b0?hb:0),q.hside);if(q.top!==false)flat(off(p,b),h.map(a=>off(a,hb)),y1,1,q.top,q.turn);if(q.bot!==false)flat(off(p,b0),h.map(a=>off(a,b0?hb:0)),y0,-1,q.bot);}
/* pocket below a hole: walls and floor */
function pocket(p,y,d,t,fl){p=ori(p,-1);wall(p,[[-(t||0),y-d],[0,y]]);if(fl)fl();flat(off(p,-(t||0)),null,y-d,1);}
const pl=(x,z,r,s,a0)=>{const p=[];for(let i=0;i<s;i++){const a=(a0||0)*RAD+i/s*2*PI;p.push([x+r*cos(a),z+r*sin(a)]);}return p;};
const rc=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const arc=(x,z,r,a,b,s)=>{const p=[];for(let i=0;i<=s;i++){const t=(a+(b-a)*i/s)*RAD;p.push([x+r*cos(t),z+r*sin(t)]);}return p;};
/* V shaped score marks: arms from a centre */
function star(x,z,ar,hw,L){ar=ar.slice().sort((a,b)=>a-b);const out=[],lo=[];ar.forEach((a,i)=>{const l=Array.isArray(L)?L[i]:L,c=cos(a*RAD),s=sin(a*RAD),b=ar[(i+1)%ar.length],g=((b-a+720)%360||360)/2;
  out.push([x+c*l+s*hw,z+s*l-c*hw],[x+c*l-s*hw,z+s*l+c*hw]);lo.push([x+c*(l-hw),z+s*(l-hw)],[x+c*(l-hw),z+s*(l-hw)]);const r=g>89?hw:hw/sin(g*RAD),m=(a+g)*RAD;out.push([x+cos(m)*r,z+sin(m)*r]);lo.push([x,z]);});return{o:out,l:lo};}
function score(s,y,d){const n=s.o.length,p=area(s.o)<0;for(let i=0;i<n;i++){const j=(i+1)%n,a=p?j:i,b=p?i:j;fq([s.o[a][0],y,s.o[a][1]],[s.l[a][0],y-d,s.l[a][1]],[s.l[b][0],y-d,s.l[b][1]],[s.o[b][0],y,s.o[b][1]]);}}
/* flat quad from four points, normal by winding (counter clockwise seen from outside) */
function fq(a,b,c,d,g){const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],wx=d[0]-b[0],wy=d[1]-b[1],wz=d[2]-b[2];let x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;const l=hypot(x,y,z);if(l<1e-9)return;x/=l;y/=l;z/=l;
 const i=nv,sc=[cr,cg,cb];if(g){if(!g.g)white();vx(...a,x,y,z,g.u0,g.v0);vx(...b,x,y,z,g.u1,g.v0);vx(...c,x,y,z,g.u1,g.v1);vx(...d,x,y,z,g.u0,g.v1);}else{vx(...a,x,y,z);vx(...b,x,y,z);vx(...c,x,y,z);vx(...d,x,y,z);}tri(i,i+1,i+2);tri(i,i+2,i+3);[cr,cg,cb]=sc;}
/* smooth parametric patch f(s,t)->[x,y,z] */
function surf(nu,nw,f,flip){const e=.01,i=nv;for(let a=0;a<=nu;a++)for(let b=0;b<=nw;b++){const s0=a/nu,t=b/nw,p=f(s0,t),s=max(.02,s0),q=f(min(1,s+e),t),q0=f(max(0,s-e),t),r=f(s,min(1,t+e)),r0=f(s,max(0,t-e));
  const ux=q[0]-q0[0],uy=q[1]-q0[1],uz=q[2]-q0[2],wx=r[0]-r0[0],wy=r[1]-r0[1],wz=r[2]-r0[2];let x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;const l=(hypot(x,y,z)||1)*(flip?-1:1);vx(p[0],p[1],p[2],x/l,y/l,z/l);}
 const w=nw+1;for(let a=0;a<nu;a++)for(let b=0;b<nw;b++){const k=i+a*w+b;if(flip){tri(k,k+w+1,k+w);tri(k,k+1,k+w+1);}else{tri(k,k+w,k+w+1);tri(k,k+w+1,k+1);}}}
/* round tube along a path */
function tube(p,r,s,q){q=q||{};const n=p.length,rf=typeof r==='function'?r:()=>r,a0=q.arc?q.arc[0]*RAD:0,a1=q.arc?q.arc[1]*RAD:2*PI,full=!q.arc,cl=q.closed;let L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]));
 const tg=i=>{const a=p[cl?(i+n-1)%n:max(0,i-1)],b=p[cl?(i+1)%n:min(n-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=hypot(x,y,z)||1;return[x/l,y/l,z/l];};
 let t=tg(0),u=q.up||(abs(t[1])<.9?[0,1,0]:[0,0,-1]);let d=u[0]*t[0]+u[1]*t[1]+u[2]*t[2];u=[u[0]-d*t[0],u[1]-d*t[1],u[2]-d*t[2]];let base=nv,w=full?s:s+1,ends=[];
 for(let i=0;i<n;i++){t=tg(i);d=u[0]*t[0]+u[1]*t[1]+u[2]*t[2];u=[u[0]-d*t[0],u[1]-d*t[1],u[2]-d*t[2]];let l=hypot(...u)||1;u=[u[0]/l,u[1]/l,u[2]/l];const b=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],f=L[i]/L[n-1],R=rf(f,i),R2=rf(min(1,f+.01),i),sl=q.sl?(rf(max(0,f-.01),i)-R2)/(.02*L[n-1]):0,tw=q.tw?q.tw*L[i]:0;if(q.w)cw=q.w(f);if(q.cf)q.cf(f);
  for(let j=0;j<w;j++){const a=a0+(a1-a0)*j/s+tw,c=cos(a),e=sin(a),x=u[0]*c+b[0]*e,y=u[1]*c+b[1]*e,z=u[2]*c+b[2]*e;let nx=x,ny=y,nz=z;if(sl){nx+=t[0]*sl;ny+=t[1]*sl;nz+=t[2]*sl;const k=hypot(nx,ny,nz);nx/=k;ny/=k;nz/=k;}vx(p[i][0]+x*R,p[i][1]+y*R,p[i][2]+z*R,nx,ny,nz);}
  if(i===0||i===n-1)ends.push([p[i],t,u,b,R]);}
 const m=cl?n:n-1;for(let i=0;i<m;i++)for(let j=0;j<s;j++){const a=base+i*w+j,b=base+i*w+(full?(j+1)%s:j+1),c=base+(i+1)%n*w+j,e=base+(i+1)%n*w+(full?(j+1)%s:j+1);tri(a,b,e);tri(a,e,c);}
 if(!cl&&full)[q.c0,q.c1].forEach((c,k)=>{if(c===false)return;const[o,t,u,b,R]=ends[k],g=k?1:-1,i=nv;if(q.w)cw=q.w(k);vx(o[0],o[1],o[2],t[0]*g,t[1]*g,t[2]*g);for(let j=0;j<s;j++){const a=j/s*2*PI,c=cos(a)*R,e=sin(a)*R;vx(o[0]+u[0]*c+b[0]*e,o[1]+u[1]*c+b[1]*e,o[2]+u[2]*c+b[2]*e,t[0]*g,t[1]*g,t[2]*g);}
  for(let j=0;j<s;j++)k?tri(i,i+1+j,i+1+(j+1)%s):tri(i,i+1+(j+1)%s,i+1+j);});
 if(q.w)cw=0;}
/* flat strip (leads, clips): path [x,y,z,width?], lateral axis ax, width w, thickness t */
function lead(p,ax,w,t,q){q=q||{};const n=p.length,F=[[],[],[],[]],wd=i=>p[i][3]===undefined?w:p[i][3],tg=(a,b)=>{const x=p[b][0]-p[a][0],y=p[b][1]-p[a][1],z=p[b][2]-p[a][2],l=hypot(x,y,z)||1;return[x/l,y/l,z/l];};
 const cx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];let e0,e1;
 for(let i=0;i<n;i++){const a=i?tg(i-1,i):tg(0,1),b=i<n-1?tg(i,i+1):a,s=[a[0]+b[0],a[1]+b[1],a[2]+b[2]],l=hypot(...s)||1,m=[s[0]/l,s[1]/l,s[2]/l],nn=cx(m,ax),k=t/2/max(.4,m[0]*a[0]+m[1]*a[1]+m[2]*a[2]),h=wd(i)/2,o=p[i],q=[[-h,-k],[h,-k],[h,k],[-h,k]].map(c=>[o[0]+ax[0]*c[0]+nn[0]*c[1],o[1]+ax[1]*c[0]+nn[1]*c[1],o[2]+ax[2]*c[0]+nn[2]*c[1]]);
  const ns=[[-nn[0],-nn[1],-nn[2]],ax,nn,[-ax[0],-ax[1],-ax[2]]];for(let f=0;f<4;f++){const v=ns[f],c=q[f],d=q[(f+1)%4];F[f].push(vx(...c,...v),vx(...d,...v));}if(!i)e0=q;if(i===n-1)e1=q;}
 for(const f of F)for(let i=0;i<n-1;i++){const a=f[2*i],b=f[2*i+1],c=f[2*i+2],d=f[2*i+3];tri(a,d,c);tri(a,b,d);}
 if(q.c0!==false)fq(e0[3],e0[2],e0[1],e0[0]);if(q.c1!==false)fq(e1[0],e1[1],e1[2],e1[3]);}
/* smooth curve through points, and polyline with rounded corners */
function crv(p,n){const o=[],D=(a,b)=>max(1e-4,sqrt(hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])));for(let i=0;i<p.length-1;i++){const b=p[i],c=p[i+1],a=p[i-1]||[2*b[0]-c[0],2*b[1]-c[1],2*b[2]-c[2]],d=p[i+2]||[2*c[0]-b[0],2*c[1]-b[1],2*c[2]-b[2]],t1=D(a,b),t2=D(b,c),t3=D(c,d),m=Array.isArray(n)?n[i]:n;
  for(let k=i?1:0;k<=m;k++){const t=k/m,r=[];for(let j=0;j<3;j++){const g1=((b[j]-a[j])/t1-(c[j]-a[j])/(t1+t2)+(c[j]-b[j])/t2)*t2,g2=((c[j]-b[j])/t2-(d[j]-b[j])/(t2+t3)+(d[j]-c[j])/t3)*t2;r.push((2*t*t*t-3*t*t+1)*b[j]+(t*t*t-2*t*t+t)*g1+(3*t*t-2*t*t*t)*c[j]+(t*t*t-t*t)*g2);}o.push(r);}}return o;}
function rnd(p,r,k){const o=[p[0]];for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1],R=Array.isArray(r)?r[i]:r,la=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),lc=hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2]),u=a.map((v,j)=>j<3?(v-b[j])/la:v),w=c.map((v,j)=>j<3?(v-b[j])/lc:v),d=min(R,la*.49,lc*.49);if(!(d>0)){o.push(b.slice());continue;}
  for(let j=0;j<=k;j++){const t=j/k,x=(1-t)*(1-t),y=t*t;const q=[0,1,2].map(e=>b[e]+u[e]*d*x+w[e]*d*y);if(b.length>3)q.push(b[3]);o.push(q);}}o.push(p[p.length-1]);return o;}

/* ---------- texture atlas: colour (4096 x 2048), roughness+metalness and bump at half size ---------- */
const AW=4096,AH=2048,SC=opt.texScale||1,GUT=8;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const cvC=mk(AW*SC,AH*SC),cvO=mk(AW*SC/2,AH*SC/2),cvB=mk(AW*SC/2,AH*SC/2),xC=cvC.getContext('2d'),xO=cvO.getContext('2d'),xB=cvB.getContext('2d');
const orm=(r,m)=>`rgb(0,${round(r*255)},${round(m*255)})`,css=h=>typeof h==='string'?h:'#'+h.toString(16).padStart(6,'0');
xC.scale(SC,SC);xO.scale(SC/2,SC/2);xB.scale(SC/2,SC/2);
xC.fillStyle='#808080';xC.fillRect(0,0,AW,AH);xO.fillStyle=orm(.5,0);xO.fillRect(0,0,AW,AH);xB.fillStyle='#808080';xB.fillRect(0,0,AW,AH);
xC.fillStyle='#fff';xC.fillRect(0,0,512,64);
for(let i=0;i<32;i++)for(let k=0;k<4;k++){xO.fillStyle=orm((i+.5)/32,[0,.5,.75,1][k]);xO.fillRect(i*16,k*16,16,16);}
const FONT='Arial, Helvetica, "Liberation Sans", sans-serif',NARROW='"Arial Narrow", "Liberation Sans Narrow", Arial, Helvetica, sans-serif',MONO='"Courier New", "Liberation Mono", monospace';
function noise(kind,S){const c=mk(S,S),x=c.getContext('2d'),d=x.createImageData(S,S),r=rng(kind),a=new Float32Array(S*S);
 const add=(st,sx,sy,w)=>{const nx=S/(st*sx),ny=S/(st*sy),g=new Float32Array(nx*ny);for(let i=0;i<g.length;i++)g[i]=r()*2-1;for(let y=0;y<S;y++){const fy=y/(st*sy),y0=floor(fy),ty=fy-y0,y1=(y0+1)%ny,ey=ty*ty*(3-2*ty);for(let q=0;q<S;q++){const fx=q/(st*sx),x0=floor(fx),tx=fx-x0,x1=(x0+1)%nx,ex=tx*tx*(3-2*tx),u=g[y0*nx+x0],v=g[y0*nx+x1],p=g[y1*nx+x0],o=g[y1*nx+x1];a[y*S+q]+=w*((u+(v-u)*ex)*(1-ey)+(p+(o-p)*ex)*ey);}}};
 if(kind==='fine'){for(let i=0;i<S*S;i++)a[i]=(r()*2-1)*3.1;const b=new Float32Array(S*S),M=S-1;for(let n=0;n<2;n++){for(let y=0;y<S;y++)for(let x=0;x<S;x++)b[y*S+x]=a[y*S+x]*.5+(a[y*S+(x+1&M)]+a[y*S+(x-1&M)])*.25;for(let y=0;y<S;y++)for(let x=0;x<S;x++)a[y*S+x]=b[y*S+x]*.5+(b[(y+1&M)*S+x]+b[(y-1&M)*S+x])*.25;}}else if(kind==='soft'){add(64,1,1,.7);add(16,1,1,.45);}else if(kind==='streak'){add(1,64,1,.5);add(1,32,2,.5);add(2,128,2,.3);}else if(kind==='rough'){add(2,1,1,.6);add(8,1,1,.7);add(32,1,1,.4);}
 const out=[c];for(let k=0;k<3;k++){const q=k?mk(S,S):c;for(let i=0;i<S*S;i++){const v=max(-1,min(1,a[i])),j=i*4,w=v>0?255:0;d.data[j]=k?0:w;d.data[j+1]=w;d.data[j+2]=k===1?0:k===2?255:w;d.data[j+3]=abs(v)*255;}q.getContext('2d').putImageData(d,0,0);out[k]=q;}return out;}
const nz={};for(const k of['fine','soft','streak','rough'])nz[k]=noise(k,k==='streak'?256:256);
/* skyline packer, 8 px columns */
const sky=new Int32Array(AW/8).fill(0),regs={};for(let i=0;i<64;i++)sky[i]=64;
function alloc(w,h){const n=Math.ceil((w+2*GUT)/8),H=Math.ceil((h+2*GUT)/2)*2;let bx=-1,by=1e9;for(let x=0;x+n<=sky.length;x++){let y=0;for(let i=x;i<x+n&&y<by;i++)if(sky[i]>y)y=sky[i];if(y<by){by=y;bx=x;}}
 if(bx<0||by+H>AH){atlasFull++;return null;}for(let i=bx;i<bx+n;i++)sky[i]=by+H;return[bx*8+GUT,by+GUT];}
let atlasFull=0,atlasPx=0;
/* region of w x h mm at k px/mm; fn(d) paints in millimetres from the top left */
function reg(id,w,h,k,fn,o){if(regs[id])return regs[id];let pw=round(w*k),ph=round(h*k),a=alloc(pw,ph);while(!a&&k>1){k*=.7;pw=round(w*k);ph=round(h*k);a=alloc(pw,ph);}
 if(!a)return regs[id]={u0:0,u1:.001,v0:.99,v1:1,w,h};atlasPx+=pw*ph;const[x,y]=a,e=.5,R=regs[id]=Object.assign({u0:(x+e)/AW,u1:(x+pw-e)/AW,v0:1-(y+ph-e)/AH,v1:1-(y+e)/AH,w,h},o);
 for(const c of[xC,xO,xB]){c.save();c.beginPath();c.rect(x-GUT+1,y-GUT+1,pw+2*GUT-2,ph+2*GUT-2);c.clip();c.translate(x,y);c.scale(pw/w,ph/h);c.textBaseline='middle';c.textAlign='center';c.lineCap='round';c.lineJoin='round';}
 const E=GUT/k,d={c:xC,o:xO,b:xB,w,h,k,
  bg(cl,r,m){d.m=m||0;xC.fillStyle=css(cl);xC.fillRect(-E,-E,w+2*E,h+2*E);xO.fillStyle=orm(r,m||0);xO.fillRect(-E,-E,w+2*E,h+2*E);xB.fillStyle='#808080';xB.fillRect(-E,-E,w+2*E,h+2*E);return d;},
  rect(x,y,w,h,cl,r,m,bp){if(cl!==null){xC.fillStyle=css(cl);xC.fillRect(x,y,w,h);}if(r!==undefined&&r!==null){xO.fillStyle=orm(r,m||0);xO.fillRect(x,y,w,h);}if(bp!==undefined){xB.fillStyle=`rgb(${bp},${bp},${bp})`;xB.fillRect(x,y,w,h);}return d;},
  disc(x,y,R,cl,r,m,bp){for(const[c,f]of[[xC,cl===null?null:css(cl)],[xO,r===undefined||r===null?null:orm(r,m||0)],[xB,bp===undefined?null:`rgb(${bp},${bp},${bp})`]])if(f){c.fillStyle=f;c.beginPath();c.arc(x,y,R,0,7);c.fill();}return d;},
  line(p,lw,cl,r,m,bp){for(const[c,f]of[[xC,cl===null?null:css(cl)],[xO,r===undefined||r===null?null:orm(r,m||0)],[xB,bp===undefined?null:`rgb(${bp},${bp},${bp})`]])if(f){c.strokeStyle=f;c.lineWidth=lw;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();}return d;},
  /* text: s cap height mm; o: weight, font, al, sx (width factor), rot, r/m finish, al alpha */
  txt(t,x,y,s,cl,o){o=o||{};const fs=s/.716;let sq=1;if(!o.rot){xC.save();xC.font=`${o.weight||'normal'} 20px ${o.font||FONT}`;const mw=xC.measureText(t).width*fs/20*(o.sx||1)*(1+(o.ls||0)*1.4),av=o.al==='left'?w-x-.03*w:min(w*.95,o.wr||1e9);if(mw>av)sq=av/mw;xC.restore();}for(const[c,f]of[[xC,css(cl)],[o.r!==undefined?xO:null,o.r!==undefined?orm(o.r,o.m||0):'']]){if(!c)continue;c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot*RAD);c.scale((o.sx||1)*fs/20*sq,fs/20*(.5+.5*sq));c.font=`${o.weight||'normal'} 20px ${o.font||FONT}`;c.textAlign=o.al||'center';c.globalAlpha=o.a||1;c.fillStyle=f;if(o.ls&&'letterSpacing'in c)c.letterSpacing=o.ls*20+'px';c.fillText(t,0,1);c.restore();}return d;},
  grain(kind,ac,ao,ab,s){s=s||1;for(const[c,a]of[[xC,ac],[xO,ao],[xB,ab]])if(a){c.save();const p=c.createPattern(nz[kind][c===xO?d.m?2:1:0],'repeat'),z=s/k;c.scale(z,z);c.globalAlpha=a;c.fillStyle=p;c.fillRect(-GUT/s,-GUT/s,(w*k+2*GUT)/s,(h*k+2*GUT)/s);c.restore();}return d;},
  /* fake laser data matrix */
  dm(x,y,s,n,cl,seed){const r=rng(seed||id),q=s/n;xC.fillStyle=css(cl);for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i===0||j===n-1||(j===0&&i%2===0)||(i===n-1&&j%2===1)||(i>0&&j>0&&i<n-1&&j<n-1&&r()>.5))xC.fillRect(x+i*q,y+j*q,q*1.03,q*1.03);return d;},
  bar(x,y,w,h,cl,seed){const r=rng(seed||id);let q=x;xC.fillStyle=css(cl);while(q<x+w){const a=.16*(1+floor(r()*3)),b=.16*(1+floor(r()*3));if(q+a<=x+w)xC.fillRect(q,y,a,h);q+=a+b;}return d;}};
 fn(d);for(const c of[xC,xO,xB])c.restore();return R;}

/* finishes: [colour, roughness, metalness] */
const F={tin:[0xe0e0dd,.34,1],lead:[0xd6d6d2,.38,1],solder:[0xe3e4e4,.2,1],steel:[0xcfd0d1,.33,1],zinc:[0xd9dce0,.28,1],nickel:[0xe2dcd0,.2,1],alu:[0xebedee,.36,1],brass:[0xe8c987,.3,1],gold:[0xf5d287,.26,1],
 cu:[0xe08a50,.24,.75],blk:[0x1b1b1c,.6,0],mould:[0x1d1d1e,.62,0],hole:[0x050505,.9,0],nylon:[0xeeebe0,.46,0],nylonD:[0xd8d4c6,.55,0],pvcR:[0xb5161a,.4,0],glue:[0xefece2,.34,0],phenol:[0x2a211c,.7,0]};
const GR={
 mould:()=>reg('gM',24,16,16,d=>d.bg(0xffffff,.64,0).grain('fine',.07,.14,.07).grain('soft',.04,.05,0),{g:1}),
 plast:()=>reg('gP',24,16,13,d=>d.bg(0xffffff,.47,0).grain('fine',.02,.08,.03).grain('soft',.02,.04,0),{g:1}),
 brush:()=>reg('gB',40,15,12,d=>d.bg(0xffffff,.36,1).grain('streak',.03,.08,.02),{g:1}),
 ceram:()=>reg('gC',20,14,14,d=>d.bg(0xffffff,.8,0).grain('rough',.06,.1,.2).grain('soft',.05,0,0),{g:1})};

/* ---------- shared details: pins, solder, glue, screws ---------- */
const PY=.06,B={},QN='#76756e',QW='#cfcfca';
const ell=(p,s)=>{const r=min(p.w,p.h)/2,a=[];for(let i=0;i<s;i++){const t=(i+.5)/s*2*PI,x=cos(t),z=sin(t);a.push(p.s==='r'?[p.w/2*max(-1,min(1,x*1.3)),p.h/2*max(-1,min(1,z*1.3))]:[x*r+(p.w>p.h?Math.sign(x)*(p.w/2-r):0),z*r+(p.h>p.w?Math.sign(z)*(p.h/2-r):0)]);}return a;};
/* concave solder cone from the pad outline to the lead (rw x rd half sizes) */
function cone(p,rw,rd,y0,hh,s,lv){const o=ell(p,s),n=s,rg=[];use(F.solder);for(let k=0;k<lv.length;k++){const f=lv[k],y=y0+hh*Math.pow(f,2.4),sl=hh*2.4*Math.pow(max(f,.06),1.4)/max(.2,min(p.w,p.h)/2-min(rw,rd));const i=nv;rg.push(i);
  for(let j=0;j<n;j++){const t=(j+.5)/n*2*PI,px=cos(t)*rw,pz=sin(t)*rd,x=o[j][0]*.97*(1-f)+px*f,z=o[j][1]*.97*(1-f)+pz*f,l=hypot(cos(t)*sl,1,sin(t)*sl);vx(p.x+x,y,p.z+z,cos(t)*sl/l,1/l,sin(t)*sl/l);}}
 for(let k=0;k<lv.length-1;k++)for(let j=0;j<n;j++){const a=rg[k]+j,b=rg[k]+(j+1)%n,c=rg[k+1]+j,d=rg[k+1]+(j+1)%n;tri(a,c,d);tri(a,d,b);}}
const L4=[0,.3,.62,1],L3=[0,.5,1];
function under(p,rw,rd){if(opt.bottom===false)return;grp(p.x,-1.6,p.z,180,0,0,()=>{cone({x:0,z:0,w:p.w,h:p.h,s:p.s},rw*1.05,rd*1.05,PY,1.05,8,L3);});}
/* through hole lead: round radius r or square a x b, from height y down through the board; s = visible top fillet */
function pin(p,r,y,o){o=o||{};const sq=Array.isArray(r),rw=sq?r[0]/2:r,rd=sq?r[1]/2:r,lo=-2.7;if(!o.hid)cone(p,rw*1.02,rd*1.02,PY,o.hh||min(1.1,max(.45,min(p.w,p.h)*.34)),12,L4);under(p,rw,rd);use(o.f||F.lead);
 if(y!==null){if(sq)box(p.x,lo,p.z,r[0],y-lo,r[1],min(.08,r[0]*.12),{c1:!!o.top});else tube([[p.x,y,p.z],[p.x,lo,p.z]],r,o.s||8,{c0:!!o.top});}else if(sq)box(p.x,lo,p.z,r[0],.9,r[1],.06,{c1:false});else tube([[p.x,-1.5,p.z],[p.x,lo,p.z]],r,7,{c0:false});}
/* solder meniscus in front of a chip terminal: starts at (x,z), runs along (dx,dz) */
function smf(x,z,dx,dz,len,wid,hh,n){n=n||4;use(F.solder);surf(n,n<4?n:n+2,(s,t)=>{const k=sin((t-.5)*PI),e=1-Math.pow(abs(k),6),w=k*wid/2;return[x+dx*len*s+dz*w,PY*.5+(hh-PY)*Math.pow(1-s,2.1)*e+.035*(1-Math.pow(s,6))*e,z+dz*len*s-dx*w];});}
/* soft blob on the board or on a part */
function blob(x,y,z,rx,rz,h,seed,na,nr){const r=rng(seed),a=[r()*6,r()*6,r()*6],q=.07+.06*r();na=na||14;nr=nr||5;surf(nr,na,(s,t)=>{const th=t*2*PI,k=1+q*sin(2*th+a[0])+q*.8*sin(3*th+a[1])+q*.4*sin(5*th+a[2]),e=sin(s*PI/2),v=cos(s*PI/2);return[x+rx*k*e*cos(th),y+h*Math.pow(max(0,v),.75)*(1+.06*sin(3*th)*s),z+rz*k*e*sin(th)];},true);}
function screw(r,h,kind){ /* head on y=0, axis +y */
 const pr=[[r*.96,0,'b'],[r,.12],[r,h*.45]],n=3;for(let i=1;i<=n;i++){const a=i/n*62*RAD;pr.push([r-(r*.42)*(1-cos(a))*1.55,h*.45+h*.55*sin(a)/sin(62*RAD)]);}const rt=pr[pr.length-1][0];lathe(pr,20);
 let hole;if(kind==='slot')hole=rc(0,0,rt*2*.93,r*.27);else if(kind==='hex')hole=pl(0,0,r*.5,6);else{const a=r*.13,b=r*.6;hole=[[a,a],[b,a*.8],[b,-a*.8],[a,-a],[a*.8,-b],[-a*.8,-b],[-a,-a],[-b,-a*.8],[-b,a*.8],[-a,a],[-a*.8,b],[a*.8,b]];}
 flat(pl(0,0,rt,20),[hole],h,1);const c=[cr,cg,cb];cr*=.16;cg*=.16;cb*=.17;pocket(hole,h,kind==='slot'?h*.42:h*.6,kind==='ph'?r*.05:0,()=>{cr*=1.6;cg*=1.6;cb*=1.6;});[cr,cg,cb]=c;}
const washer=(r,ri,t)=>{prism(pl(0,0,r,22),0,t,{b:.08,hb:0,holes:[pl(0,0,ri,14)],bot:false});};
/* front-view plate: outline in x/y, extruded from z0 to z1 (front) */
function plate(p,z0,z1,q){push();T(0,0,0);Rx(90);const f=a=>a.map(v=>[v[0],-v[1]]);q=Object.assign({},q);if(q.holes)q.holes=q.holes.map(f);prism(f(p),z0,z1,q);pop();}
const tilt=(c,d)=>{const r=c.rnd;push();Rz((r()-.5)*2*d);Rx((r()-.5)*2*d);Ry((r()-.5)*2*d);};
/* text block on an IC top */
function icTop(id,w,d,k,ln,o){o=o||{};return reg('ic'+id,w,d,k,g=>{g.bg(0x1d1d1e,.62,0).grain('fine',0.065,0.143,0.072,1);if(o.pre)o.pre(g);let y=o.y||d*.3;for(const[t,s,q]of ln){g.txt(t,(q&&q.x)||(o.x===undefined?w/2:o.x),y,s,QN,Object.assign({r:.78,font:NARROW,al:o.x===undefined?'center':'left',sx:.94},q));y+=s*1.62;}if(o.fn)o.fn(g);});}
function icBody(w,d,y0,y1,t,top,o){o=o||{};const ym=y0+(y1-y0)*(o.m||.5),b=o.b||.06;use(F.mould);loft(rr(w,d,o.rc||.08,1),[[t+b,y0,'b'],[t,y0+b],[0,ym-.02],[0,ym+.02],[t,y1-b,'b'],[t+b,y1]],{c0:true,c1:top,turn:o.turn,holes:o.dim,cs:.99});
 if(o.dim){use(F.mould,.75);for(const h of o.dim)pocket(h,y1,o.dd||.07,o.dr||0);}}
/* gull wing lead: pad p, outward direction, body edge distance e, exit height ym */
function gull(p,dx,dz,e,ym,w,t,toe,foot,k){const s0=dx?p.x*dx:p.z*dz,lt=dx?p.z:p.x,L=toe-e,y0=PY+t/2+.005,P2=(s,y)=>dx?[s*dx,y,lt]:[lt,y,s*dz];
 use(F.tin);lead(rnd([P2(e-.08,ym),P2(e+L*.3,ym),P2(toe-foot,y0+.01),P2(toe,y0)],L*.22,k||2),dx?[0,0,1]:[1,0,0],w,t,{c0:false});
 const pe=s0+(dx?p.w:p.h)/2,pw=(dx?p.h:p.w);if(pe>toe+.03)smf(dx?toe*dx:lt,dx?lt:toe*dz,dx,dz,pe-toe-.02,pw*.94,t*.85+PY,w<.3?2:3);
 const pi=s0-(dx?p.w:p.h)/2,hs=toe-foot;if(hs>pi+.05)smf(dx?(hs+.02)*dx:lt,dx?lt:(hs+.02)*dz,-dx,-dz,hs-pi,pw*.9,t+PY*2+.05,w<.3?2:3);}
const side=(c,p,w,d)=>abs(p.x)/w>abs(p.z)/d?[Math.sign(p.x),0]:[0,Math.sign(p.z)];
const near1=(c,x,z)=>{const p=c.lp.find(q=>q.n==1)||c.lp[0];return[p.x<0?-x:x,p.z<0?-z:z];};

/* ---------- chips and small signal parts ---------- */
function ohms(v){const m=/^([\d.]+)\s*([RrkKMm]|)(\d*)/.exec(String(v).replace(',','.'));if(!m)return 1e4;const u={k:1e3,K:1e3,M:1e6,m:1e-3}[m[2]]||1;return parseFloat(m[1]+(m[3]&&!m[1].includes('.')?'.'+m[3]:''))*u;}
const code3=v=>{const o=ohms(v);if(!o)return'0';if(o<10)return o<1?'R'+(o+1e-9).toFixed(o*10%1>.01?3:1).slice(2).padEnd(2,'0'):(''+o).replace('.','R').padEnd(3,o%1?'0':'R0').slice(0,3);let e=floor(Math.log10(o)+1e-9)-1;return''+round(o/Math.pow(10,e))+e;};
function term(x,w,h,d,f){use(f);box(x,PY*.5,0,w,h,d,.07,{c0:false});}
B.R0805=c=>{const w=c.w,d=c.d,h=.5,t=code3(c.val),g=reg('r'+t,1.24,1.12,46,g=>{g.bg(0x17181a,.32,0).grain('fine',0.0325,0.065,0.024);g.txt(t,.62,.57,t.length>3?.42:.52,'#dfded6',{font:NARROW,r:.5,sx:t.length>3?.85:1});});
 use([0xe9e7df,.55,0]);box(0,PY,0,w-.1,h,d,.03,{c0:false,c1:false});use([0x1c1d1f,.3,0]);box(0,PY+h-.02,0,w-.76,.045,d-.06,.015,{c0:false,c1:g});
 for(const s of[-1,1]){term(s*(w/2-.2),.4,h+.09,d+.03,F.tin);}chipS(c,h+.02);};
function chipS(c,h){for(const p of c.lp){const s=Math.sign(p.x)||1,e=abs(p.x)+p.w/2-c.w/2;if(e>.08)smf(s*(c.w/2+.0),p.z,s,0,e-.02,p.h*.95,min(h*.72,.62)+PY,4);}}
B.C0805=c=>{const r=c.rnd,w=c.w,d=c.d,h=/u/.test(c.val)?1.2:/n/.test(c.val)?.85:.7,cl=[0x8a6844,0x94734d,0x7f6041,0x9c7f5c][floor(r()*4)];use([cl,.5,0]);box(0,PY,0,w-.1,h,d,.06,{c0:false});for(const s of[-1,1])term(s*(w/2-.23),.48,h+.05,d+.04,F.tin);chipS(c,h);};
B.R1206=B.R0805;B.C1206=B.C0805;B.R0603=B.R0805;B.C0603=B.C0805;
const shunt=v=>{const m=/^([\d.]+)\s*m/.exec(String(v));return m?'R'+(parseFloat(m[1])/1000).toFixed(3).slice(2):/^0R?$/.test(String(v))?'000':/^R\d/.test(v)?String(v).split(/[ /]/)[0]:/^0[.R]\d/.test(v)?'R'+ohms(v).toFixed(3).slice(2):'R010';};
B.R2512=c=>{const w=c.w,d=c.d,g=reg('sh'+c.val,w-1.9,d-.1,34,g=>{g.bg(0x1f2022,.5,0).grain('fine',0.0585,0.0975,0.048);g.txt(shunt(c.val),g.w/2,g.h*.5,1.15,'#e4e3dc',{weight:'bold',r:.5});});
 use([0xb98a63,.34,1]);box(0,PY+.02,0,w,.42,d-.16,.06,{c0:false});use([0x1f2022,.5,0]);box(0,PY+.1,0,w-1.8,.52,d,.06,{c0:false,c1:g});for(const s of[-1,1]){use(F.tin);box(s*(w/2-.46),PY*.5,0,.94,.5,d-.06,.07,{c0:false});}chipS(c,.5);};
B.SMA=c=>{const w=c.w,d=c.d,h=min(c.h,2.2),bw=w*.96,p1=c.lp.find(p=>p.n==1)||c.lp[0],s1=Math.sign(p1.x)||-1,g=icTop('sma'+c.val,bw-.5,d-.5,30,[[/60V/.test(c.val)?'L36':/1000V/.test(c.val)?'L10':'L1',.72]],{y:(d-.5)*.5,fn:g=>{g.rect(s1>0?g.w-.55:.2,0,.35,g.h,'#b9b8b2',.6);}});
 icBody(bw,d,PY+.18,h,.18,g,{m:.45});for(const p of c.lp){const s=Math.sign(p.x)||1;use(F.tin);lead(rnd([[s*(bw/2-.05),h*.5,0],[s*(bw/2+.2),h*.5,0],[s*(bw/2+.2),PY+.1,0],[s*(bw/2-.9),PY+.1,0]],.22,2),[0,0,1],1.45,.2);const e=abs(p.x)+p.w/2-bw/2-.3;if(e>.05)smf(s*(bw/2+.3),p.z,s,0,e,p.h*.95,.8,3);}};
B.SMB=B.SMA;B.MINIMELF=c=>{const w=c.w,r=c.d/2;push();T(0,PY+r,0);Rz(-90);use([0xc8743a,.1,0]);lathe([[r*.9,-w/2+.3],[r*.9,w/2-.3]],12);use([0x1a1a1a,.4,0]);lathe([[r*.915,-w*.2],[r*.915,-w*.08]],12);use(F.tin);for(const s of[-1,1])lathe([[.01,s*w/2-.25+(s<0?-.0:0)],[r,s*w/2-.25],[r,s*w/2+.25],[.01,s*w/2+.25]],12);pop();chipS(c,r);};
B.SOT23=c=>{const g=icTop('s23'+c.val,2.6,1.1,44,[[/diode/i.test(c.val)?'LD':/ref/i.test(c.val)?'LR':/NPN/i.test(c.val)?'LN':'LT',.62]],{y:.55});icBody(2.9,1.3,PY+.06,1.02,.11,g);for(const p of c.lp)gull(p,0,Math.sign(p.z),.65,.55,.42,.12,1.22,.32);};
B.SOT23_5=B.SOT23_6=B.SOT23;
function soic(c,bw,bd,ls,lw,ln,o){const h=min(c.h,o.hm||1.75),[x,z]=near1(c,bw/2-.75,bd/2-.75),g=icTop(c.pkg+c.val,bw-.4,bd-.4,bd>5?24:40,ln,Object.assign({},o));icBody(bw,bd,PY+.14,h,.16,g,{dim:[pl(x,z,.38,14)],rc:.1});for(const p of c.lp)gull(p,0,Math.sign(p.z)||1,bd/2,h*.55,lw,.2,ls/2,.62,2);}
/* generic markings from the value text */
const MARK=[[/eeprom/i,'E64-LW'],[/bus|rs-?485|iso/i,'ISO-BUS'],[/gate/i,'GD-2X4'],[/op ?amp/i,'LW-OA2'],[/darling|driver/i,'LW-D7N'],[/opto/i,'LW-C17'],[/switch/i,'SW-700P'],[/mcu/i,'LW8-CTRL'],[/5V/,'REG-05']];
const V=(c,d)=>{const v=String(c.val||'');for(const[r,m]of MARK)if(r.test(v))return m;return(/^[\w.+-]{3,10}$/.test(v)?v:d);};
const uF=(v,sep)=>{const m=/([\d.]+)\s*([unp])(\d*)/.exec(String(v))||[0,'1','u',''];return(m[1]+(m[3]?'.'+m[3]:'')).replace('.',',')+(sep||' ')+{u:'µF',n:'nF',p:'pF'}[m[2]];},volt=(v,d)=>(/([\d.]+)\s*k?V/.exec(String(v))||[0,d])[1],cap3=v=>{const m=/([\d.]+)\s*([unp])(\d*)/.exec(String(v))||[0,'1','n',''];let p=parseFloat(m[1]+(m[3]?'.'+m[3]:''))*{u:1e6,n:1e3,p:1}[m[2]],e=0;while(p>=100){p/=10;e++;}return round(p)+''+e;};
B.SO8=c=>{const t=V(c,'LW-IC2');soic(c,4.9,3.9,6,.41,[[t,t.length>8?.52:.68],['2652A',.52],['7F3',.46]],{y:.95});};
B.SO16=c=>{const t=V(c,'LW-DRV7');soic(c,9.9,3.9,6,.41,[[t,.86],['2649  C41',.66]],{y:1.1});};
B.SO16W=c=>soic(c,10.3,7.5,10.3,.42,[['ISO-BUS 5kV',1.1],['LW-IB8',.95],['2651  B7',.9]],{y:1.7,hm:2.5});
B.SO14=c=>{const t=V(c,'LW-LOG');soic(c,8.65,3.9,6,.41,[[t,.86],['2649  C41',.66]],{y:1.1});};
B.LQFP100=c=>{const[x,z]=near1(c,5.6,5.6);
 const t=V(c,'LW8-CTRL'),g=reg('lq'+t,13.3,13.3,44,g=>{g.bg(0x1e1e1f,.64,0).grain('fine',0.0715,0.156,0.0816);for(const[u,v]of[[6.65,1.75],[2.2,11.1],[11.1,11.1]]){g.disc(u,v,.78,'rgba(0,0,0,.16)',.5,0,118);g.disc(u,v,.7,'rgba(255,255,255,.035)',.56,0,121);}
   const q={font:NARROW,r:.8,al:'left',sx:.95};g.txt(t,2.3,4.3,1.42,QN,Object.assign({},q,{weight:'bold'}));g.txt('32-BIT MCU',2.3,6.35,1.02,QN,q);g.txt('2652  A7F3',2.3,8.0,.98,QN,q);g.txt('e3',9.6,8.0,.7,QN,q);xC.strokeStyle=QN;xC.lineWidth=.09;xC.beginPath();xC.arc(9.98,8,.72,0,7);xC.stroke();g.dm(9.1,9.0,1.9,14,'#8f8e88');});
 icBody(14,14,PY+.1,1.5,.16,g,{dim:[pl(x,z,.62,20)],dd:.09,rc:.35,b:.07});for(const p of c.lp){const[a,b]=side(c,p,1,1);gull(p,a,b,7,.8,.21,.13,8.02,.5,2);}};
B.LQFP64=B.LQFP48=c=>{const s=c.w,g=icTop(c.pkg,s-.7,s-.7,40,[['LW-MCU',1],['2652',.8]],{y:s*.35});icBody(s,s,PY+.1,1.5,.16,g,{rc:.3});for(const p of c.lp){const[a,b]=side(c,p,1,1);gull(p,a,b,s/2,.8,.21,.13,s/2+1.02,.5,2);}};
B.SOT223=c=>{const t=V(c,'REG5');icBody(6.5,3.5,PY+.06,1.7,.22,icTop('223'+t,6,3,36,[[t.slice(0,8),.85],['2651',.62]],{y:.95}));for(const p of c.lp)gull(p,0,Math.sign(p.z),1.75,.85,p.w>2?3:.7,.28,3.5,.75);};
function dip(c,bw,bd,ln,o){const h=c.h,y0=.55,[x]=near1(c,bw/2,1),s=Math.sign(x),g=icTop(c.pkg+c.val,bw-.9,bd-1.1,30,ln,o),nh=arc(s*(bw/2-.57),0,.85,s>0?90:-90,s>0?270:90,9),[dx,dz]=near1(c,bw/2-1.25,bd/2-1.35);
 tilt(c,.5);icBody(bw,bd,y0,h,.42,g,{rc:.12,b:.12,dim:o.nn?[pl(dx,dz,.55,14)]:[nh,pl(dx,dz,.5,14)],dd:.28});pop();
 for(const p of c.lp){const d=Math.sign(p.z)||1,e=bd/2,n=c.lp.filter(q=>Math.sign(q.z)===d),ed=p.x===min(...n.map(q=>q.x))||p.x===max(...n.map(q=>q.x))?1.25:1.45;use(F.tin);lead(rnd([[p.x,1.95,d*(e-.25),ed],[p.x,1.95,p.z,ed],[p.x,.95,p.z,ed],[p.x,.55,p.z,.5],[p.x,-2.7,p.z,.48]],[0,.45,.1,.1,0],2),[1,0,0],.5,.27);cone(p,.27,.16,PY,.62,10,L4);under(p,.26,.16);}}
B.DIP8=c=>{const t=V(c,'LW-SW28');dip(c,9.8,6.4,[[t,1.05],['2650 B2',.85]],{y:1.9});};B.DIP4=c=>{const t=V(c,'LW-C17');dip(c,4.6,6.5,[[t.slice(0,7),.85],['2651',.72]],{y:2,nn:1});};B.DIP6=B.DIP8;B.DIP7=B.DIP8;
function axial(c,r,y,wr){for(const p of c.lp){const s=Math.sign(p.x)||1;use(F.lead);tube(rnd([[s*c.bl,y,0],[p.x,y,p.z],[p.x,-2.7,p.z]],r*2.4+.2,4),r,8,{c0:false});cone(p,r,r,PY,.7,12,L4);under(p,r,r);}}
B.DO201=c=>{const t='LW-F3',L=c.w,r=c.d/2,y=r+.35,p1=c.lp.find(p=>p.n==1)||c.lp[0],s=Math.sign(p1.x)||1,g=reg('do'+t,PI*2*r,L,16,g=>{g.bg(0x202022,.58,0).grain('fine',0.065,0.13,0.072);g.rect(-1,s>0?.9:L-2.3,g.w+2,1.4,'#c6c7c6',.42);for(const u of[.25,.75])g.txt(t,g.w*u,s>0?L*.62:L*.38,1.1,'#b9b8b2',{rot:90,r:.6});});
 c.bl=L/2-.1;push();T(0,y,0);Rz(-90);Ry(8);lathe([[r*.5,-L/2],[r*.86,-L/2+.12],[r,-L/2+.9],[r,L/2-.9],[r*.86,L/2-.12],[r*.5,L/2],[0,L/2]],24,{wrap:{g,a:0,b:5,white:1},cs:.6});pop();axial(c,.6,y);};B.DO41=c=>{B.DO201(c);};
const BAND=['#161616','#6b3a1d','#b3201c','#d9701c','#e0c21f','#2c7a35','#2450a8','#6b3f91','#8a8a88','#eeeeea'];
B.RES_AXIAL=c=>{const o=ohms(c.val),e=floor(Math.log10(o)+1e-9)-1,m=round(o/Math.pow(10,e)),L=c.w,r=c.d/2,y=r+.25,b=[BAND[floor(m/10)],BAND[m%10],e<0?'#b58a2c':BAND[e],'#b58a2c'],g=reg('ra'+m+e,PI*2*r,L,20,g=>{g.bg(0xc7a878,.32,0).grain('soft',.05,.05,0);b.forEach((q,i)=>g.rect(-1,[.95,2.1,3.1,L-1.5][i],g.w+2,.62,q,.3));});
 c.bl=L/2;push();T(0,y,0);Rz(-90);lathe([[.3,-L/2-.1],[r*.6,-L/2],[r*.97,-L/2+.35],[r,-L/2+.9],[r*.98,-L/2+1.5],[r*.84,-L/2+2.1],[r*.84,L/2-2.1],[r*.98,L/2-1.5],[r,L/2-.9],[r*.97,L/2-.35],[r*.6,L/2],[.3,L/2+.1]],18,{wrap:{g,a:0,b:11,white:1},cs:.3});pop();axial(c,.32,y);};
B.HC49S=c=>{const g=reg('xt'+c.val,10,3.4,34,g=>{g.bg(0xe2e3e2,.3,1).grain('streak',.08,.16,.06);const q={font:NARROW,r:.55,m:1};g.txt(((parseFloat(c.val)||16).toFixed(3)),5,1.25,1.15,'#55565a',q);g.txt('LW26',5,2.65,.72,'#606166',q);});
 use([0x17171a,.6,0]);box(0,PY,0,11.2,.35,4.5,.05,{rc:2.2,kc:5});tilt(c,.5);use(F.zinc);loft(rr(11.4,4.7,2.35,6),[[.25,.32,'b'],[0,.42],[0,.7,'b'],[.14,.84],[.42,.86],[.55,1.0],[.58,c.h-.42],[.68,c.h-.16],[.95,c.h]],{c1:g,cs:.6});pop();for(const p of c.lp)pin(p,.21,.4,{hid:1});};

/* ---------- capacitors ---------- */
function canTop(r,y,ar,L,hw,seed){use(F.alu);const s=star(0,0,ar,hw,L),f=pl(0,0,r,40);grp(0,0,0,0,seed*360,0,()=>{white();flat(f,[s.o],y,1,GR.brush());use(F.alu,.8);score(s,y,hw*.9);});}
B.CAP_SNAP_35=c=>{const R=c.w/2,H=c.h,r=c.rnd,mi=c.lp.find(p=>/GND|DC-|MID-/.test(p.net))||c.lp[1]||c.lp[0],th0=Math.atan2(mi.z,mi.x)/RAD;
 const g=reg('snap',PI*2*R,H+2.2,13,g=>{const W=g.w,hh=g.h;g.bg(0x1b1c20,.4,0).grain('soft',.05,.07,.10,2).grain('fine',0.013,0.0455,0.0072);g.grain('streak',0,.05,.03,3);
  const ink='#c9c6ba',q={r:.42};const st=(x,w)=>{g.rect(x-w/2,-1,w,hh+2,'#b9b8b0',.42);for(let y=5.5;y<hh-2;y+=8.2){g.rect(x-w*.27,y,w*.54,1.25,'#1b1c20',.4);}for(const e of[-1,1])g.line([[x+e*(w/2+.8),-1],[x+e*(w/2+.8),hh+1]],.35,'#b9b8b0');};st(0,9);st(W,9);
  for(const x of[W*.75,W*.27]){g.txt('HV-SNAP',x-8,11,3.1,ink,Object.assign({weight:'bold',al:'left',sx:1.05},q));g.line([[x-8,14],[x+10.5,14]],.28,ink);g.txt('680 µF',x-8,19,4.1,ink,Object.assign({weight:'bold',al:'left'},q));g.txt('450 V',x-8,26,4.1,ink,Object.assign({weight:'bold',al:'left'},q));g.txt('−25 … +105 °C',x-8,31.6,2,ink,Object.assign({al:'left'},q));g.txt('(M)  ±20 %   Ø35 × 50',x-8,35.4,1.55,ink,Object.assign({al:'left'},q));g.txt('26 41 H',x-8,43,1.7,ink,Object.assign({al:'left',font:MONO},q));}
  g.line([[W*.52,-1],[W*.52,hh+1]],.18,'rgba(0,0,0,.5)',.5,0,120);});
 use(F.phenol);lathe([[0,.35],[R-2.2,.35],[R-1.4,1]],30);
 tilt(c,.35);Ry(-th0+(r()-.5)*6);use([0x1b1c20,.4,0]);const pr=[[R-2.1,.95],[R-1.5,.55],[R-.7,.5],[R-.15,.95],[R,1.8],[R,3.5],[R-.35,4.1],[R-.75,4.6],[R-.75,5.1],[R-.35,5.6],[R,6.2],[R,H-2],[R-.18,H-1.25],[R-.62,H-.55],[R-1.25,H-.12],[R-1.9,H],[R-2.75,H-.02],[R-2.95,H-.12],[R-3,H-.42]];lathe(pr,44,{wrap:{g,a:3,b:16,white:1},cs:.35});
 canTop(R-2.98,H-.42,[90,270,38,-38],[9.5,9.5,11,11],.42,.0+r()*.9);pop();
 for(const p of c.lp)pin(p,[1.5,.8],.6,{hid:1});
 /* flat silicone beads at the foot between neighbouring cans, clear of the silk texts */c.bEnd=nv;use(F.glue);const tx=PCB.silk&&PCB.silk.texts||[],nb=all.filter(q=>q.pkg===c.pkg&&q.ref!==c.ref&&hypot(q.x-c.x,q.y-c.y)<c.w+9);
 for(const q of nb)if(q.ref>c.ref){const dx=q.x-c.x,dz=q.y-c.y,D=hypot(dx,dz),ux=dx/D,uz=dz/D,hit=o=>tx.some(t=>{const a=t.x-c.x-dx/2,b=t.y-c.y-dz/2;return abs(-a*uz+b*ux-o)<6.2+t.s&&abs(a*ux+b*uz)<5;}),o=[0,3.2,-3.2,4.6,-4.6,7,-7].find(o=>!hit(o))||0;
  push();Ry((c.rot||0));T(dx/2-uz*o,0,dz/2+ux*o);Ry(-Math.atan2(ux,-uz)/RAD);bead(5.2,1.8,'gl'+c.ref+q.ref,x=>D/2-sqrt(max(0,(R-.35)*(R-.35)-(x+o)*(x+o))));pop();}
 if(nb.length>1){let x=0,z=0;for(const q of nb){x+=q.x-c.x;z+=q.y-c.y;}const l=hypot(x,z)||1;push();Ry((c.rot||0));T(x/l*(R+.5),0,z/l*(R+.5));Ry(-Math.atan2(x,-z)/RAD);bead(3.8,1.3,'gf'+c.ref,null);pop();}};
/* uneven bead along local x: half length L, height h, gap(x) = half width between two round bodies */
function bead(L,h,seed,gap){const r=rng(seed),a=Array.from({length:8},()=>r()*6.28),n=(u,i)=>.7*sin(u*2.1+a[i])+.3*sin(u*4.3+a[i+1]);
 surf(22,10,(s,t)=>{const u=sin((s-.5)*PI),e=sqrt(max(.0003,1-Math.pow(abs(u),2.6))),x=u*L,w0=2.5+.75*n(u*1.4,0),w=(gap?min(gap(x)+.3,w0+.6):w0*.8)*e,b=(t-.5)*PI,zc=gap?.35*n(u,3)*abs(u):.5*n(u,3);return[x+.25*n(t*2,4)*e,PY*.3+h*(1+.2*n(u*1.7+t,5))*Math.pow(e,.7)*Math.pow(max(0,cos(b)),.7),zc+w*sin(b)*(1+.05*n(u*2+t*2,2))];},true);}
function radial(c,R,H,tx,k){const r=c.rnd,mi=c.lp.find(p=>/^(GND|DC-)$/.test(p.net))||c.lp[1]||c.lp[0],th0=Math.atan2(mi.z,mi.x)/RAD,vv=uF(c.val||'100u'),vo=volt(c.val,'25')+' V';
 const g=reg('rad'+R+c.val,PI*2*R,H+1,k,g=>{const W=g.w,hh=g.h,dk='#14161c',ink='#d2cdb6';g.bg(0x16181f,.36,0).grain('soft',.04,.06,.08,2);const w=R*.86;for(const x of[0,W]){g.rect(x-w/2,-1,w,hh+2,'#c6c1ab',.38);for(let y=hh*.14;y<hh-1;y+=hh*.22)g.rect(x-w*.3,y,w*.6,R*.13,dk,.36);}
  for(const x of[W*.75,W*.34]){g.txt(vv,x,hh*.3,R*.42,ink,{weight:'bold',rot:90*0,r:.4});g.txt(vo,x,hh*.5,R*.42,ink,{weight:'bold',r:.4});g.txt('105 °C',x,hh*.68,R*.27,ink,{r:.4});g.txt('LW  2638',x,hh*.82,R*.2,ink,{r:.4});}});
 tilt(c,.8);Ry(-th0+(r()-.5)*10);use([0x2a2522,.6,0]);lathe([[0,.25],[R*.8,.25]],16);use([0x16181f,.36,0]);const s=R/5,pr=[[R*.82,.35],[R-.25,.3],[R-.02,.55],[R,1.0],[R,1.9],[R-.3*s,2.25],[R-.3*s,2.6],[R,3],[R,H-.9*s],[R-.12*s,H-.45*s],[R-.45*s,H-.08*s],[R-.8*s,H],[R-1.15*s,H-.04],[R-1.25*s,H-.18*s]];
 lathe(pr,28,{wrap:{g,a:2,b:11,white:1},cs:.35});canTop(R-1.24*s,H-.18*s,[90,270,40,-40],R*.55,R*.035+.05,r());pop();for(const p of c.lp)pin(p,R>4?.32:.25,.5,{hid:1});}
B.CAP_RAD_10=c=>radial(c,c.w/2,c.h,0,18);B.CAP_RAD_8=B.CAP_RAD_10;B.CAP_RAD_6=c=>radial(c,c.w/2,c.h,0,26);B.CAP_RAD_5=B.CAP_RAD_6;B.CAP_RAD_13=B.CAP_RAD_10;
function boxcap(c,cl,ink,ln,k,tx){const w=c.w,d=c.d,h=c.h,ro=Math.round(c.rnd()*0),f=(q)=>g=>{g.bg(cl,.5,0).grain('fine',0.0325,0.104,0.0528).grain('soft',.03,.04,0);q(g);};
 const F1=reg('bc'+c.pkg+c.val+'f',w-1.6,h-1.9,k,f(g=>{let y=g.h*.2;for(const[t,s]of ln){g.txt(t,g.w/2,y,s,ink,{r:.45});y+=s*1.72;}})),F2=reg('bc'+c.pkg+c.val+'t',w-1.6,d-1.6,k,f(g=>{tx.forEach(([t,s],i)=>g.txt(t,g.w/2,g.h*(i+.62)/(tx.length+.25),s,ink,{r:.45}));})),G=GR.plast();
 tilt(c,.5);use([cl,.5,0]);box(0,.28,0,w,h-.28,d,.8,{k:3,tp:.12,c1:F2,side:{f:F1,b:F1,l:G,r:G},nb:1,c0:true});
 use([cl,.5,0]);for(const a of[-1,1])for(const b of[-1,1])box(a*(w/2-1.1),0,b*(d/2-1),1.5,.7,1.3,.15,{c1:false});pop();
 for(const p of c.lp)pin(p,.4,.9,{hid:1});}
B.CAP_X2_26=c=>boxcap(c,0xe8b524,'#26221a',[['MKP X2',2.5],[uF(c.val)+'  K  310 V~',2.35],['40/110/56/B  50/60 Hz',1.5],['EN 60384-14   2647',1.3]],17,[[uF(c.val)+' K  X2  310 V~',1.75],['P22,5  2647',1.3]]);
B.CAP_FILM_18=c=>boxcap(c,0x8f9498,'#1b1c1e',[['MKP '+uF(c.val),1.75],['K  630 V−',1.7],['105 °C  2644',1.2]],18,[['MKP SNUBBER',1.35],['630 V−',1.3]]);
function disc(c,R,t,cl,ln,ink,k){const H=c.h,sp=c.lp.length>1?hypot(c.lp[0].x-c.lp[1].x,c.lp[0].z-c.lp[1].z):5,cy=H-R,r=c.rnd,g=reg('dc'+c.pkg+c.val,1.32*R,1.32*R,k*1.3,g=>{g.bg(cl,.2,0).grain('soft',.05,.07,.05,2);let y=.66*R-(ln.length-1)*ln[0][1]*.8;for(const[a,s]of ln){g.txt(a,.66*R,y,s,ink,{weight:'bold',r:.32});y+=s*1.66;}});
 const ry=c.lp.length>1&&abs(c.lp[0].z-c.lp[1].z)>abs(c.lp[0].x-c.lp[1].x)?90:0;push();Ry(ry);tilt(c,1);T(0,cy,0);Rx(90);use([cl,.2,0]);const q=t/2,hp=[[1,0],[.975,.36],[.92,.64],[.84,.84],[.75,.95],[.66,1]],pr=[[0,-q]].concat(hp.slice(1).reverse().map(a=>[a[0]*R,-a[1]*q]),hp.map(a=>[a[0]*R,a[1]*q]));lathe(pr,44,{cs:.2,c1:g,soft:1});pop();
 const ps=ry?c.lp.map(p=>({...p,x:-p.z,z:p.x})):c.lp;for(const p of ps){const s=Math.sign(p.x)||1,xa=s*min(abs(p.x),R*.62),ya=cy-sqrt(max(0,R*R*.86-xa*xa)),zo=s*t*.17,yk=max(1.9,ya*.55);use([cl,.2,0]);tube([[xa*.94,ya+1.4,zo],[xa*.98,ya+.3,zo],[xa,ya-.5,zo],[xa,ya-1.15,zo]],f=>{const l=R>6?.42:.32;return l+(R>6?.58:.42)*Math.pow(1-f,.8);},10,{sl:1,c0:false});
  use(F.tin);const w=abs(p.x)-abs(xa);tube(rnd([[xa,ya-.9,zo],[xa,yk+.9,zo],[xa+s*(w*.5+.75),yk+.1,zo*.5],[p.x,1.0,p.z],[p.x,-2.7,p.z]],.7,3),R>6?.4:.3,7,{c0:false});cone(p,R>6?.4:.3,R>6?.4:.3,PY,.65,12,L4);under(p,.35,.35);}
 pop();}
B.DISC_14=c=>disc(c,c.w/2,c.d,0x23559c,[['LW-V14',1.75],[volt(c.val,'275')+' V~',1.5]],'#0c1426',18);B.DISC_Y=c=>/MOV|VAR/i.test(c.val)||/^RV/.test(c.ref)?disc(c,c.w/2,c.d,0x23559c,[['LW-V07',1.15],[volt(c.val,'275')+' V~',1.05]],'#0c1426',26):disc(c,c.w/2,c.d,0x3a78b5,[[cap3(c.val)+'M',1.3],[(/Y\d/.exec(c.val)||['Y2'])[0]+' 300 V~',.85],['X1',.85]],'#0c1a30',26);
B.NTC_DISC=c=>disc(c,c.w/2,c.d,0x1d2a24,[['LW-N5',1.5]],'#c8c8bc',18);
B.RES_CEMENT=c=>{const w=c.w,d=c.d,h=c.h-1,y=1,o=String(c.val||'47R 10W').split(/[\/ ]/),g=reg('ce'+c.val,w-.8,d-.8,17,g=>{g.bg(0xe9e6de,.82,0).grain('rough',.07,.1,0.2).grain('soft',.05,0,0);g.txt((o[1]||'10W')+'  '+o[0].replace('R',' Ω')+'  J',g.w/2,g.h/2,3.3,'#2b2a2c',{r:.7,ls:.05});g.grain('rough',.05,0,0);}),G=GR.ceram();
 const pr=rr(w,d,.7,2);push();if(abs(c.lp[0].z-c.lp[1].z)>20)Ry(90);tilt(c,.5);use([0xe9e6de,.82,0]);loft(pr,[[.3,y,'b'],[0,y+.3],[0,y+h-.5,'b'],[.15,y+h-.15,'b'],[.45,y+h]],{c0:true,c1:g,side:{band:1,f:g,b:G,l:G,r:G}});use([0xcfc9bb,.9,0]);for(const s of[-1,1])box(s*(w/2-.0),y+1.6,0,.3,h-3.2,d-3.2,.12);pop();
 for(const p of c.lp){const s=Math.sign(p.x)||1;use(F.lead);tube(rnd([[s*(w/2-.1),y+h/2,0],[p.x,y+h/2,0],[p.x,-2.7,p.z]],1.6,5),.42,8,{c0:false});cone(p,.43,.43,PY,.9,12,L4);under(p,.42,.42);}pop();};
B.FUSE_6x32=c=>{const cy=5.4,R=3.17,rot=c.d>c.w;push();if(rot)Ry(90);const ps=rot?c.lp.map(p=>({...p,x:-p.z,z:p.x})):c.lp,xs=ps.map(p=>p.x),cxx=s=>{const a=xs.filter(x=>x*s>0);return a.length?min(13.3,max(12.2,abs(a.reduce((u,v)=>u+v,0)/a.length)))*s:s*12.9;};
 for(const s of[-1,1]){const X=cxx(s);use(F.nickel,.96);const a=[];for(let i=0;i<=6;i++){const t=(-38+i*13)*RAD;a.push([0,cy+(R+.22)*sin(t),(R+.22)*cos(t)]);}
  for(const e of[-1,1]){lead([[X,.45,e*.6],[X,.45,e*2.2],[X,.6,e*2.75],[X,1.1,e*3],[X,2.2,e*3.05],...a.map(p=>[X,p[1],e*p[2]]),[X,cy+2.9,e*2.35],[X,cy+3.5,e*2.5],[X,cy+4.1,e*3.0]],[1,0,0],6,.38);}
  box(X,.26,0,6,.38,1.5,.05);box(X+s*3.35,.3,0,.4,4.6,3.2,.1);
  for(const p of ps.filter(p=>p.x*s>0)){cone(p,.85,.35,PY,.8,12,L4);under(p,.8,.3);use(F.nickel);box(p.x,-2.6,p.z,1.6,3.2,.4,.05,{c0:true,c1:false});}
  const g=reg('fcap',PI*2*R,6,18,g=>{g.bg(0xe2ddd2,.22,1).grain('streak',.05,.16,.05);for(const x of[.5,.0,1]){g.txt((/T\d+A/.exec(c.val)||['T25A'])[0]+' H '+volt(c.val,'500')+'V~',g.w*x,2.2,1.05,'#6d695f',{r:.5,m:1});g.txt('6,3 × 32',g.w*x,4.1,.8,'#6d695f',{r:.5,m:1});}});
  push();T(s*12.95,cy,0);Rz(-90);use(F.nickel);lathe(s>0?[[R-.55,-3.05],[R-.1,-3.08],[R,-2.9],[R,2.6],[R-.35,3.03],[0,3.1]]:[[0,-3.1],[R-.35,-3.03],[R,-2.6],[R,2.9],[R-.1,3.08],[R-.55,3.05]],26,{wrap:{g,a:2,b:3,white:1}});pop();}
 /* closed ceramic tube */const tb=reg('ftube'+c.val,PI*2*2.9,20.4,15,g=>{g.bg(0xf0eee7,.2,0).grain('soft',.025,.05,.03);const q={rot:90,r:.4},n1=(/T[\d.,]+A/.exec(c.val)||['T25A'])[0];for(const u of[.17,.5,.83]){g.txt(n1+' H '+volt(c.val,'250')+' V~',g.w*u-.85,10.2,1.45,'#33343a',{...q,weight:'bold'});g.txt('6,3 × 32  CERAMIC',g.w*u+1.15,10.2,.95,'#4a4b50',q);}});
 push();T(0,cy,0);Rz(-90);use([0xf0eee7,.2,0]);lathe([[2.9,-10.2],[2.9,10.2]],30,{wrap:{g:tb,a:0,b:1,white:1}});pop();pop();};
/* radial micro fuse in a round plastic can */
B.FUSE_TR5=c=>{const R=min(c.w,c.d)/2,h=c.h||8,cl=0x241a16,t=(/T\s?[\d.,]+\s?A/.exec(c.val)||['T3.15A'])[0].replace(' ',''),v=volt(String(c.val).replace(/^.*?A/,''),'250')+'V',ink='#d8d2c4',f=g=>g.bg(cl,.4,0).grain('fine',.03,.07,.03),g=reg('tr5s',PI*2*R,h-2.1,17,g=>{f(g);for(const u of[.25,.75]){g.txt(t+' '+v,g.w*u,2.1,1.35,ink,{weight:'bold',r:.5});g.txt('LW-TR  2650',g.w*u,4.1,.95,ink,{r:.5});}}),p=reg('tr5t',2*R-1,2*R-1,18,g=>{f(g);g.txt(t,g.w/2,g.h*.38,1.45,ink,{weight:'bold',r:.5});g.txt(v,g.w/2,g.h*.64,1.35,ink,{weight:'bold',r:.5});});
 tilt(c,.8);use([0x15100e,.55,0]);lathe([[0,.3],[R-.35,.3,'b'],[R-.2,.45],[R-.2,1.35]],36);use([cl,.4,0]);lathe([[R-.25,1.3],[R,1.35],[R,h-.75],[R-.06,h-.45,'b'],[R-.22,h-.16,'b'],[R-.5,h]],36,{wrap:{g,a:1,b:2,white:1},c1:p,cs:.5});pop();for(const q of c.lp)pin(q,.3,.6,{hid:1});};

/* ---------- relays, transformer, choke ---------- */
B.RELAY_SUGAR=c=>{const w=c.w,d=c.d,h=c.h,cl=0x33689f,ink='#dfe4ea',g=reg('sug',w-1.6,d-1.6,26,g=>{g.bg(cl,.36,0).grain('fine',0.0195,0.065,0.024).grain('soft',.03,.04,0);const q={r:.5};g.txt('LW-R12D',5.2,1.9,1.35,ink,{...q,weight:'bold'});g.line([[1.2,3.35],[16.2,3.35]],.16,ink);g.txt('10A 250VAC  10A 30VDC',8.7,4.9,.92,ink,q);g.txt('7A 250VAC  cosφ 0,4',8.7,6.7,.86,ink,q);g.txt('12VDC',4.5,9.8,1.5,ink,{...q,weight:'bold'});g.txt('2650 04',4.1,12.2,.85,ink,q);
   g.line([[10.2,9.2],[10.2,12.3]],.17,ink);g.rect(9.3,9.9,1.8,1.7,cl);g.line([[9.3,9.9],[11.1,9.9],[11.1,11.6],[9.3,11.6],[9.3,9.9]],.17,ink);g.line([[9.3,11.6],[11.1,9.9]],.15,ink);g.line([[13,12.3],[13,11],[14.6,9.5]],.17,ink);g.line([[12.5,9.2],[12.5,9.9]],.17,ink);g.line([[14.9,9.2],[14.9,9.9]],.17,ink);}),f=GR.plast();
 tilt(c,.5);use([0x1a1d24,.55,0]);box(0,.08,0,w-.5,1.45,d-.5,.2);use([cl,.38,0]);box(0,1.45,0,w,h-1.45,d,.75,{k:3,nb:1,tp:.1,c0:true,c1:g,side:{f,b:f,l:f,r:f}});const s=c.rnd()<2?-1:1;grp(s*(w/2-1.55),h-.05,-(d/2-1.5),0,0,0,()=>lathe([[.62,0],[.62,.28,'b'],[.5,.4],[0,.42]],12));pop();for(const p of c.lp)pin(p,[1,.5],.6,{hid:1});};
B.RELAY_PWR=c=>{const w=c.w,d=c.d,h=c.h,cl=0x1b1b1d,ink='#cfcfc9',K=16,tp=reg('rpt',w-2,d-2,K,g=>{g.bg(cl,.42,0).grain('fine',0.0325,0.091,0.0384);const q={r:.55};g.txt('PWR-RELAY 30A',g.w/2,3.2,1.9,ink,{...q,weight:'bold'});g.txt('30A 250VAC   COIL 12VDC',g.w/2,6.5,1.35,ink,q);g.txt('1 FORM A   85 °C',g.w/2,9.0,1.15,ink,q);g.txt('2649',g.w/2,11.4,1.1,ink,{...q,font:MONO});}),f=reg('rpf',w-2,h-3,K,g=>{g.bg(cl,.42,0).grain('fine',0.0325,0.091,0.0384);const q={al:'left',r:.55};g.txt('LW-P30A',2,3.6,2.7,ink,{...q,weight:'bold'});g.line([[2,6],[26.5,6]],.2,ink);g.txt('30A 250VAC',2,8.2,1.7,ink,q);g.txt('16A 250VAC AC7b',2,11.1,1.4,ink,q);g.txt('COIL 12VDC 62mA',2,13.8,1.4,ink,q);g.txt('26 49   CN',2,17.4,1.2,ink,{...q,font:MONO});g.dm(22.4,13.6,4.2,14,ink);}),G=GR.plast();
 tilt(c,.4);use([0x202024,.55,0]);box(0,.08,0,w-.5,1.85,d-.5,.25);use([cl,.42,0]);box(0,1.85,0,w,h-1.85,d,1,{k:3,nb:1,tp:.14,c1:tp,side:{f,b:f,l:G,r:G}});for(const x of[-9,9])use([0x19191b,.5,0],.9),box(x,1.0,d/2-.18,2.6,1.9,.5,.15);
 use([0xf3f2ec,.5,0]);const st=reg('bar1',11,7.2,24,g=>{g.bg(0xf1f0ea,.5,0);g.bar(.8,.7,9.4,3.6,'#17171a','b1');g.txt('LW8 2652 00417',5.5,5.7,.95,'#1b1b1e',{});});const sg=sin(c.rot*RAD)<-.5?-1:1;if(c.ref==='K1')grp(sg*(w/2-.1),9,0,0,90*sg,0,()=>{plate(rc(0,3,11,7.2),0,.07,{top:st,b:0});});pop();for(const p of c.lp)pin(p,[1.2,.8],.6,{hid:1});};
B.TRAFO_EE25=c=>{const r=c.rnd,zr=c.lp.length>1?(()=>{const X=new Set(c.lp.map(p=>round(p.x))),Z=new Set(c.lp.map(p=>round(p.z)));return X.size<Z.size;})():false;push();let w=c.w,d=c.d;if(zr){Ry(90);[w,d]=[c.d,c.w];}const h=c.h,ps=zr?c.lp.map(p=>({...p,x:-p.z,z:p.x})):c.lp,y0=5.4,y1=14.2,lg=w*.125,bk=d*.15;
 tilt(c,.5);const fer=[0x2f2f33,.5,0];for(const s of[-1,1]){const a=.035,o=[[-w/2,s*a],[-w/2+lg,s*a],[-w/2+lg,s*(d/2-bk)],[-w*.14,s*(d/2-bk)],[-w*.14,s*a],[w*.14,s*a],[w*.14,s*(d/2-bk)],[w/2-lg,s*(d/2-bk)],[w/2-lg,s*a],[w/2,s*a],[w/2,s*d/2],[-w/2,s*d/2]];use(fer);prism(o,y0,y1,{b:.22,b0:.22,top:GR.mould(),side:GR.mould()});}
 /* bobbin */const ww=w-2*lg-.9,wz=d-2*bk-1.2,hh=h-2.2;use([0x1c1c1e,.5,0]);for(const s of[-1,1]){box(0,1.9,s*(wz/2-.0),ww+.2,h-2.6,.9,.15,{side:{f:GR.plast(),b:GR.plast()}});for(const x of[-.3,0,.3])box(x*ww,y1+.3,s*(wz/2+.5),.7,h-y1-1.6,.35,.1);box(0,.5,s*(d/2-2.1),w-3,3.4,4.1,.3);for(const p of ps.filter(p=>p.z*s>0))box(p.x+1.2,3.7,s*(d/2-2.2),.7,1.1,3.6,.12);}
 const tape=reg('tape',44,wz,20,g=>{g.bg(0xe9b81e,.22,0).grain('soft',.05,.04,.10,3);for(let y=.55;y<g.h;y+=.62)g.rect(-1,y,g.w+2,.2,'rgba(120,70,0,.10)',null,0,121);g.rect(20,-1,26,g.h+2,'rgba(190,120,0,.16)',null,0,140);g.line([[20,-1],[20,g.h+1]],.14,'rgba(90,50,0,.55)',.4,0,110);g.txt('LW-T1  EE25',7.5,wz*.3,1.35,'#3a2c10',{weight:'bold',r:.4});g.txt('15V 12V  2651',7.5,wz*.62,1.05,'#3a2c10',{r:.4});},0);
 use([0xe9b81e,.22,0]);push();T(0,h/2+.6,0);Rx(90);loft(rr(ww-1.1,h-3.0,3.2,4),[[0,-wz/2+.4],[0,wz/2-.4]],{});/* printed top strip */pop();const ox=ww/2-1.1-2.9;white();fq([-ox,h/2+.6+(h-3)/2+.02,wz/2-.45],[ox,h/2+.6+(h-3)/2+.02,wz/2-.45],[ox,h/2+.6+(h-3)/2+.02,-wz/2+.45],[-ox,h/2+.6+(h-3)/2+.02,-wz/2+.45],Object.assign({},tape,{u1:tape.u0+(tape.u1-tape.u0)*.5}));
 /* core clamp tape */use([0xe9b81e,.2,0]);loft(rr(w+.16,d+.16,.3,2),[[0,y0+1.7],[0,y1-1.7]],{});use([0xdfae1a,.2,0]);box(w*.12,y0+1.72,d/2+.1,w*.55,y1-y0-3.44,.06,.0);
 /* copper tails on the pins */for(const p of ps){const s=Math.sign(p.z);use(F.cu);tube(crv([[p.x*.8,5.2,s*(wz/2+.3)],[p.x+.2,4.4,s*(d/2-3)],[p.x+.55,2.4,s*(d/2+.02)],[p.x+.45,.9,p.z+s*.35]],4),.2,5,{});}
 use([0x1f8a3c,.4,0]);grp(w*.33,y1+.01,d*.41,0,0,0,()=>lathe([[1.15,0],[1.05,.06],[0,.08]],14));pop();
 for(const p of ps)pin(p,.36,1.2,{hh:.8});pop();};
B.TRAFO_EE20=B.TRAFO_EE16=B.TRAFO_EE25;
B.CMC_TOR=c=>{const r=c.rnd,sw=c.d>c.w;push();if(sw)Ry(90);const W=sw?c.d:c.w,D=sw?c.w:c.d,ps=sw?c.lp.map(p=>({...p,x:-p.z,z:p.x})):c.lp,wr=.78,Ro=W/2-4*wr-.05,Ri=Ro*.6,hz=D/2-2*wr-.1,cy=c.h-Ro-2*wr-.05,y0=.4;
 /* base and divider */use([0x1b1b1d,.5,0]);box(0,y0,0,W-1,1.9,D-.6,.35,{rc:1.6,kc:3,c1:GR.plast()});for(const s of[-1,1])box(0,y0+1.5,s*(hz+.95),11,4.6,1.1,.3);
 tilt(c,.5);use([0x1b1b1d,.5,0]);box(0,cy-Ro-1.1,0,1.5,2*Ro+4.1,D-2.2,.25);
 /* core case */push();T(0,cy,0);Rx(90);use([0x24282c,.42,0]);const b=1.1;lathe([[Ri+b*.3,-hz+b*.3],[Ri+b,-hz],[Ro-b,-hz],[Ro-b*.3,-hz+b*.3],[Ro,-hz+b],[Ro,hz-b],[Ro-b*.3,hz-b*.3],[Ro-b,hz],[Ri+b,hz],[Ri+b*.3,hz-b*.3],[Ri,hz-b],[Ri,-hz+b],[Ri+b*.3,-hz+b*.3]],40,{cs:.6});pop();
 /* windings */const n=max(7,floor(150*RAD*(Ri-wr)/(2*wr*1.06))),dA=150/n,ro=Ro+wr+.04,ri=Ri-wr-.04,zz=hz+wr+.04,cu=F.cu;
 for(const s of[-1,1]){const p=[],sg=[],A0=-90+ (180-dA*(n-1))/2,pt=(R,z,a,m)=>{const t=a*RAD;sg[p.length]=m||3;p.push([s*R*cos(t),cy+R*sin(t),s*z]);},c0=1.65;const P0=ps.filter(q=>q.x*s>0).sort((a,b)=>s*(a.z-b.z)),q0=P0[0]||{x:s*8,z:-s*7},q1=P0[1]||{x:s*8,z:s*7};
  p.push([q0.x,-2.6,q0.z],[q0.x,1.2,q0.z],[q0.x+(s*ro*cos(A0*RAD)-q0.x)*.35,3.4,q0.z+(-s*zz*.5-q0.z)*.3]);
  for(let i=0;i<n;i++){const a=A0+i*dA+(r()-.5)*1.1,j=(r()-.5)*.16,nx=dA;pt(ro+j,-zz+c0+.2,a-.02*nx,2);pt(ro+j,zz-c0,a+.18*nx);pt(ro-c0*.3+j,zz-c0*.3,a+.235*nx);pt(ro-c0,zz+j*.5,a+.28*nx,2);pt(ri+c0*.8,zz+j*.5,a+.42*nx);pt(ri+c0*.24,zz-c0*.24,a+.46*nx);pt(ri,zz-c0*.8,a+.5*nx,2);pt(ri,-zz+c0*.8,a+.66*nx);pt(ri+c0*.24,-zz+c0*.24,a+.7*nx);if(i<n-1){pt(ri+c0*.8,-zz-j*.5,a+.74*nx,2);pt(ro-c0,-zz-j*.5,a+.9*nx);pt(ro-c0*.3,-zz+c0*.3,a+.95*nx);}}
 /* return lead: back over the turns, then down to the base */const aE=A0+(n-1)*dA;pt(ri+c0*1.2,-zz-.1,aE+.72*dA);pt(ro-.5,-zz-.05,aE+.6*dA);pt(ro+1.0,-zz*.55,aE+.1*dA);for(const[f,z]of[[.82,-.1],[.66,.28],[.5,.55],[.37,.72]])pt(ro+2*wr+.02,zz*z,A0+(aE-A0)*f);
  p.push([s*(ro+wr*.7),cy-ro*.6,s*zz*.8],[s*(ro*.84),5.4,q1.z*.94],[q1.x+s*1.4,3.2,q1.z],[q1.x,1.3,q1.z],[q1.x,-2.6,q1.z]);
  use(cu);for(let i=0;i<p.length;i++)sg[i]=sg[i]||4;tube(crv(p,sg),wr,9,{});}
 use(F.glue);blob(W*.2,y0+1.8,hz*.9,3.4,2.2,2.3,'g1'+c.ref);blob(-W*.22,y0+1.8,hz*.85,2.8,2.1,2,'g2'+c.ref);blob(0,cy+Ro-.3,0,1.9,2.6,1.7,'g3'+c.ref);pop();
 for(const p of ps){cone(p,wr,wr,PY,.9,12,L4);under(p,wr,wr);}pop();};
B.CMC_TOR_S=B.CMC_TOR;

/* ---------- heat sink and the parts pressed to it ---------- */
const all=PCB.comps,hs=all.find(c=>c.pkg==='HEATSINK');
B.HEATSINK=c=>{push();let w=c.w,d=c.d;if(d>w){Ry(90);[w,d]=[d,w];}const h=c.h,zf=d/2,zp=zf-6,zb=-d/2,y0=.35,n=round((w-4)/4.05),pt=(w-3.2)/(n-1),r=c.rnd;
 /* vertical extrusion: plate 6 mm, tapered fins with round tips */const o=[[w/2,zf-.7],[w/2-.7,zf],[-w/2+.7,zf],[-w/2,zf-.7]].map(p=>p);const fin=[];
 for(let i=0;i<n;i++){const x=-w/2+1.6+i*pt,a=.86,b=.52,g=i===n-1?0:1,l=i===0?0:1;if(l)fin.push([x-a-.5,zp],[x-a-.12,zp-.14],[x-a,zp-.6]);else fin.push([-w/2,zp+1]);fin.push([x-b-.06,zb+.75],[x-b*.72,zb+.2],[x,zb],[x+b*.72,zb+.2],[x+b+.06,zb+.75]);if(g)fin.push([x+a,zp-.6],[x+a+.12,zp-.14],[x+a+.5,zp]);else fin.push([w/2,zp+1]);}
 const poly=o.concat(fin),gap=pt-1.5,bot=14;
 const saw=reg('saw',w,d,5.5,g=>{g.bg(0xe9ebec,.4,.75).grain('fine',0.0325,0.091,0.024);const q=rng('saw');for(let i=0;i<300;i++){const x=i*.55-6+q()*.3,a=.04+.08*q();xC.globalAlpha=a;xO.globalAlpha=a*1.6;xB.globalAlpha=a*.5;const k=q()>.5?'#ffffff':'#3a3a3c';g.line([[x,-1],[x+4.2,g.h*.5],[x+5,g.h+1]],.2,k,q()>.5?.55:.3,.75,q()>.5?150:96);}xC.globalAlpha=xO.globalAlpha=xB.globalAlpha=1;});
 const die=reg('die',60,24,10,g=>{g.bg(0xe4e6e7,.42,.72);const q=rng('die');for(let i=0;i<260;i++){const x=q()*g.w,a=.03+.07*q();xC.globalAlpha=a;xO.globalAlpha=a*1.3;xB.globalAlpha=a*.5;g.line([[x,-1],[x,g.h+1]],.05+.14*q(),q()>.5?'#ffffff':'#48484c',q()>.5?.52:.34,.72,q()>.5?150:100);}xC.globalAlpha=xO.globalAlpha=xB.globalAlpha=1;g.grain('fine',0.0195,0.052,0);},{g:1});
 use([0xecedee,.33,1]);sh=(x,y,z)=>{if(z>=zp-.2&&z>zp+.5)return 1;const dz=max(0,z-zb),dy=max(0,h-y),e=min(dz,dy*1.1+.4),o=1/(1+Math.pow(e/(gap*1.25),1.25));return z>zp+.6?1:max(.05,o);};
 prism(poly,y0,h,{b:.16,top:saw,side:die,rows:[y0+14,h*.55,h*.8,h-5,h-1.6],bot:true});sh=null;
 /* tapped holes, anodised blank plate, board pins */for(const[x,y]of[[-w/2+5,h-5],[w/2-5,h-5],[-w*.28,h-5],[w*.2,h-5],[0,h-5]]){push();T(x,y,zf);Rx(90);use([0xb9babb,.3,1],.7);lathe([[2.0,.012],[1.6,.02],[1.45,-.0]],18);use(F.hole);lathe([[1.5,.022],[0,.022]],18,{});pop();}
 const lab=reg('hslab',34,13,15,g=>{g.bg(0xf2f1ec,.42,0);g.txt('LW-8  INVERTER',17,2.6,1.7,'#18181a',{weight:'bold'});g.txt('230 V~ 50 Hz  25 A   R290',17,5.2,1.2,'#18181a');g.bar(3,7,28,3.2,'#18181a','hs');g.txt('2652-004171',17,11.5,1.1,'#18181a',{font:MONO});});
 const hot=reg('hot',13,11.6,22,g=>{g.bg(0xf1c40f,.4,0);const t=[[6.5,1],[12,10.6],[1,10.6],[6.5,1]];xC.fillStyle='#f1c40f';g.line(t,.7,'#111');for(let i=0;i<3;i++){const x=4.7+i*1.8,p=[];for(let k=0;k<=12;k++)p.push([x+.38*sin(k/12*6.28),8.6-k*.32]);g.line(p,.5,'#111');}g.line([[3.9,9.35],[9.1,9.35]],.5,'#111');});
 push();T(-w*.385,h-9.5,zf);Rx(90);white();flat(rc(0,0,30,11.5),null,.04,1,lab);pop();push();T(w*.44,h-16,zf);Rx(90);flat([[0,-5.8],[6.5,5.8],[-6.5,5.8]],null,.04,1,hot);pop();
 for(const p of c.lp)pin(p,1,.6,{hid:1});pop();};
/* distance from a part's centre plane to the front face of the heat sink, in the part's own frame (sink behind it) */
function gapTo(c){if(!hs)return null;const a=hs.rot*RAD,hz=min(hs.w,hs.d)/2,dx=c.x-hs.x,dy=c.y-hs.y,f=-dx*sin(a)+dy*cos(a);const g=f-hz;return g>0&&g<14?g:null;}
const pad0=(w,y0,y1,z0,z1)=>{if(z1-z0<.03)return;use([0xc9cacb,.75,0]);box(0,y0,(z0+z1)/2,w,y1-y0,z1-z0,.08,{});use([0xe4e4e0,.55,0]);};
function holdScrew(x,y,z,r,w){push();T(x,y,z);Rx(90);use(F.zinc);if(w){washer(w,r*.58,.6);T(0,.6,0);use([0xbfc1c4,.35,1]);lathe([[r*1.02,0,'b'],[r*1.08,.1],[r*1.08,.55,'b'],[r*.9,.65],[r*.6,.65]],18);T(0,.62,0);use(F.zinc);}screw(r,r*.72,'ph');pop();}
function clip(x,z0,zf,yt,yp,w){ /* leaf spring screwed to the sink above the part, pressing on its face */use([0xc9ccd0,.28,.75]);const t=.7,y1=yt+7.5;lead(rnd([[x,y1+4.5,z0+t/2],[x,yt+2.4,z0+t/2],[x,yt+1.5,zf+1.3],[x,yt-1.5,zf+1.9],[x,yp,zf+.33],[x,yp-2.4,zf+1.5]],[0,1.3,1.5,1,1.4,0],4),[1,0,0],w,t);holdScrew(x,y1,z0+t,2.9,3.6);}
function legs(c,zl,yb,sw,w,t,o){o=o||{};for(const p of c.lp){use(F.tin);const y=o.y||max(1.7,yb*.38),b=abs(p.z-zl)>.25;const P=b?rnd([[p.x,yb+.4,zl,sw],[p.x,yb-1.1,zl,sw],[p.x,yb-1.75,zl,w],[p.x,y+.9,zl,w],[p.x,y-.15,p.z,w],[p.x,-2.7,p.z,w]],[0,0,0,.5,.5,0],3):[[p.x,yb+.4,zl,sw],[p.x,yb-1.3,zl,sw],[p.x,yb-1.95,zl,w],[p.x,-2.7,p.z,w]];lead(P,[1,0,0],w,t);cone(p,w/2,t/2,PY,.9,12,L4);under(p,w/2,t/2);}}
B.TO247=c=>{const g=gapTo(c),w=c.w,h=c.h,t=c.d,yb=5,zb=g===null?-t/2:-g+.22,zf=zb+t,yt=yb+h,hy=yt-5.9,two=c.lp.length<3,f=p=>p;
 if(g!==null)pad0(w+2.5,yb-.6,yt+1.2,-g,zb);tilt(c,.3);
 const ou=(i)=>[[-w/2+i+.6,yb+i],[w/2-i-.6,yb+i],[w/2-i,yb+i+.6],...arc(w/2+.5,hy+.2,2.2,-100,-260,8),[w/2-i,yt-i-.5],[w/2-i-.5,yt-i],[-w/2+i+.5,yt-i],[-w/2+i,yt-i-.5],...arc(-w/2-.5,hy+.2,2.2,80,-80,8),[-w/2+i,yb+i+.6]];
 use([0xd5cfc6,.33,.75]);box(0,yb+3.4,zb+1,w-.5,h-3.5,2,.12,{side:{f:null,r:null}});/* copper tab, tinned */
 const G=reg('to'+c.ref+c.val,w-.9,h-.9,20,g=>{g.bg(0x1d1d1e,.62,0).grain('fine',0.065,0.143,0.0768);const q={font:NARROW,r:.8,sx:.95},vv=/(\d+)V\s+(\d+)A/.exec(c.val)||[0,'600',two?'30':'50'],v=[two?'LW-D'+vv[2]:'LW-Q'+vv[2],vv[2]+'A '+vv[1]+'V'],cx=g.w/2;g.txt(v[0],cx,13.6,1.7,QN,q);g.txt(v[1],cx,16,1.45,QN,q);g.txt('2648 K7',cx,18.2,1.3,QN,q);for(const x of[2.4,12.6])g.disc(x,10.6,1.05,'rgba(255,255,255,.04)',.5,0,118);});
 use(F.mould);plate(ou(0),zb+1.95,zf,{b:.42,hb:.25,holes:[pl(0,hy,1.8,20)],top:G});use(F.mould);plate(ou(.0).map(p=>[p[0]*.985,p[1]]),zb+1.2,zb+2,{top:false,holes:[pl(0,hy,1.8,20)]});push();T(0,hy,zb+.6);Rx(90);use([0x6d6a66,.4,1],.5);lathe([[1.8,1.6],[0,1.6]],18);pop();
 use([0x1a1a1b,.6,0]);pop();legs(c,zb+2.6,yb,two?2.6:2.4,1.2,.6);if(g!==null)clip(0,-g,zf,yt,yt-11.2,7.5);};
B.TO247_2=B.TO247;B.TO3P=B.TO247;
B.TO220=c=>{const w=10.2,t=4.5,yb=3.2,sink=gapTo(c),zb=-t/2,yt=yb+9.1,ht=yb+15.6,G=reg('t220'+c.val,w-.8,8.4,26,g=>{g.bg(0x1d1d1e,.62,0).grain('fine',0.065,0.143,0.072);const q={font:NARROW,r:.8};g.txt(V(c,'REG-05'),g.w/2,2.6,1.35,QN,{...q,weight:'bold'});g.txt('5V 1A',g.w/2,4.8,1.1,QN,q);g.txt('2647',g.w/2,6.7,1,QN,q);});
 tilt(c,.8);use([0xd9d6d0,.34,.75]);plate([[-w/2+.1,yb+.5],[w/2-.1,yb+.5],[w/2-.1,yt+1.2],[w/2-.6,yt+1.5],[w/2-.6,ht-.6],[w/2-1.2,ht],[-w/2+1.2,ht],[-w/2+.6,ht-.6],[-w/2+.6,yt+1.5],[-w/2+.1,yt+1.2]],zb,zb+1.3,{b:.1,holes:[pl(0,ht-2.9,1.85,18)]});use(F.mould);plate([[-w/2,yb],[w/2,yb],[w/2,yt],[-w/2,yt]],zb+1.15,zb+t,{b:.45,top:G});pop();legs(c,zb+2.5,yb,1.4,.8,.45);};
B.GBJ=c=>{const g=gapTo(c),w=c.w,h=c.h,t=c.d,yb=4.5,zb=g===null?-t/2:-g+.2,zf=zb+t,yt=yb+h,cy=yb+h*.56,pos=c.lp.find(p=>/\+/.test(String(p.net))||/\+/.test(String(p.n)))||c.lp[0],s=Math.sign(pos.x)||1;
 if(g!==null)pad0(w+1,yb-.3,yt+.4,-g,zb);const ba=(/(\d+)A/.exec(c.val)||[0,'25'])[1],G=reg('gbj'+c.val+s,w-.9,h-.9,18,g=>{g.bg(0x1b1b1c,.6,0).grain('fine',0.065,0.13,0.072);const q={font:NARROW,r:.8},x=s>0?6.4:g.w-6.4;g.txt('LW-B'+ba,x,3.2,1.65,QW,{...q,weight:'bold'});g.txt(ba+'A 800V',x,5.9,1.35,QW,q);g.txt('2646',x,8.3,1.25,QW,q);const ps=c.lp.slice().sort((a,b)=>a.x-b.x),m=s>0?['−','~','~','+']:['+','~','~','−'];ps.forEach((p,i)=>g.txt(m[i],p.x+g.w/2,g.h-2.2,2.6,QW,{weight:'bold',r:.8}));});
 tilt(c,.3);use(F.mould);const o=[[-w/2+.4,yb],[w/2-.4,yb],[w/2,yb+.4],[w/2,yt-(s>0?3.4:.5)],[w/2-(s>0?3.4:.5),yt],[-w/2+(s<0?3.4:.5),yt],[-w/2,yt-(s<0?3.4:.5)],[-w/2,yb+.4]];plate(o,zb,zf,{b:.35,b0:.2,hb:.3,holes:[pl(0,cy,1.75,20)],top:G});pop();
 legs(c,zb+t*.52,yb,2.1,1.0,.7);if(g!==null)holdScrew(0,cy,zf,2.9,3.7);};B.GBU=B.GBJ;B.KBJ=B.GBJ;
B.IPM_SIP=c=>{const g=gapTo(c),w=c.w,h=c.h,t=c.d,yb=5,zb=g===null?-t/2:-g+.25,zf=zb+t,yt=yb+h,ny=yb+h*.5;
 if(g!==null)pad0(w-9,yb+1,yt+.8,-g,zb);const G=reg('ipm',w-1,h-1,18,g=>{g.bg(0x1d1d1e,.64,0).grain('fine',0.0715,0.156,0.0816);const q={font:NARROW,r:.82,al:'left'};g.txt('IPM 600V 30A',16.5,5.6,3.0,QN,{...q,weight:'bold'});g.txt('3~ INVERTER MODULE',16.5,9.9,1.75,QN,q);g.txt('LW-PM30  2651  C8T41',16.5,13,1.55,QN,q);g.dm(49.5,4.2,5.6,16,'#96958e');g.txt('1',5.6,g.h-2,1.5,QN,q);for(const x of[9.5,g.w-9.5])for(const y of[4,g.h-4]){g.disc(x,y,1.5,'rgba(0,0,0,.18)',.5,0,116);g.disc(x,y,1.38,'rgba(255,255,255,.03)',.56,0,121);}});
 tilt(c,.15);const nt=(s,r)=>arc(s*(w/2-1.1),ny,r,s>0?-90:90,s>0?-270:-90,10),o=[[-w/2+.5,yb],[w/2-.5,yb],[w/2,yb+.5],[w/2,ny-2],...nt(1,2),[w/2,ny+2],[w/2,yt-.5],[w/2-.5,yt],[-w/2+.5,yt],[-w/2,yt-.5],[-w/2,ny+2],...nt(-1,2),[-w/2,ny-2],[-w/2,yb+.5]];
 use([0xd9d5cc,.4,1]);box(0,yb+3,zb+.3,w-13,h-6,.6,.05);use(F.mould);plate(o,zb+.25,zf-1.1,{b0:.5,b:.02});plate(o.map(([x,y])=>[x*(1-.9/w),ny+(y-ny)*(1-.9/h)]),zf-1.15,zf,{b:.35,top:G});pop();
 /* lead frame: wide shoulders, two bending rows */for(const p of c.lp){const wd=max(.7,min(1.1,p.w*.42)),zl=zb+t*.42;use(F.tin);const far=p.z>zl+2.6;lead(rnd([[p.x,yb+.5,zl,wd*1.55],[p.x,yb-.9,zl,wd*1.55],[p.x,yb-1.2,zl,wd],[p.x,far?3.5:2.6,zl,wd],[p.x,far?2.7:1.5,p.z,wd],[p.x,-2.7,p.z,wd]],[0,0,0,.6,.6,0],3),[1,0,0],wd,.5);cone(p,wd/2,.25,PY,.75,12,L4);under(p,wd/2,.25);}
 if(g!==null)for(const s of[-1,1])holdScrew(s*(w/2-1.0),ny,zf,3,3.9);};

/* ---------- display, switches, LEDs, header ---------- */
const SEG='abcdefg',CH={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcfgd',E:'afged',d:'bcdeg',F:'afge','-':'g',' ':'',_:'d',A:'abcefg',b:'cdefg',C:'adef',c:'deg',H:'bcefg',h:'cefg',L:'def',P:'abefg',o:'cdeg',n:'ceg',r:'eg',U:'bcdef',u:'cde',t:'defg',S:'afgcd',i:'c',J:'bcde',y:'bcdfg'};
const segTris={};let segMesh=null;
function segPolys(dx,W,H){ /* digit centred at dx: 7 slanted bars and the point, in x/z of the face */const s=.16,t=1.15,a=W/2,b=H/2,g=.11,q=(p)=>p.map(([x,y])=>[dx+x+y*s*.9,-y]),h=(y)=>q([[-a+g,y],[-a+t/2+g,y+t/2],[a-t/2-g,y+t/2],[a-g,y],[a-t/2-g,y-t/2],[-a+t/2+g,y-t/2]]),v=(x,y0,y1)=>q([[x,y0+g],[x+t/2,y0+t/2+g],[x+t/2,y1-t/2-g],[x,y1-g],[x-t/2,y1-t/2-g],[x-t/2,y0+t/2+g]]);
 return{a:h(b),g:h(0),d:h(-b),f:v(-a,0,b),b:v(a,0,b),e:v(-a,-b,0),c:v(a,-b,0),p:pl(dx+a+1.05-b*s*.9,b,.62,14)};}
B.SEG7_2=c=>{const sw=abs(c.rot%180)>1&&c.d>c.w,w=max(c.w,c.d),d=min(c.w,c.d),h=c.h;tilt(c,.4);use([0xd9d8d2,.5,0]);box(0,.06,0,w,h-.31,d,.25,{nb:1,c1:false});const face=reg('seg',w,d,16,g=>g.bg(0x1b1c1f,.68,0).grain('fine',0.039,0.104,0.0336));use([0x1f2023,.55,0]);box(0,h-.6,0,w,.6,d,.12,{c1:face,c0:false});
 const dw=w*.245,dh=d*.64;[-w*.245,w*.245].forEach((x,i)=>{const P2=segPolys(x,dw,dh);for(const k in P2){const p=ori(P2[k],1);use([0xb9b2aa,.42,0]);prism(p,h-.03,h+.02,{bot:false});segTris[i+k]=[p.map(q=>toW(q[0],h+.035,q[1])),k];}});
 pop();for(const p of c.lp)pin(p,[.5,.25],.5,{hid:1});};
B.DIPSW_4=c=>{const w=max(c.w,c.d),d=min(c.w,c.d),h=c.h,n=4,cl=0xbb1a1c;tilt(c,.5);const tp=reg('dipt',w-.5,d-.5,26,g=>{g.bg(cl,.42,0).grain('fine',0.026,0.078,0.0336);const q={r:.5,weight:'bold'};g.txt('ON',1.45,1.15,1.05,'#f5f2ee',q);g.line([[3.3,1.7],[3.3,.7]],.16,'#f5f2ee');g.line([[2.95,1.05],[3.3,.65],[3.65,1.05]],.16,'#f5f2ee');for(let i=0;i<n;i++)g.txt(''+(i+1),g.w/2+(i-1.5)*2.54,d-1.45,1.15,'#f5f2ee',q);});
 const ho=[];for(let i=0;i<n;i++)ho.push(rc((i-1.5)*2.54,-.2,1.5,4.1));use([cl,.42,0]);box(0,.15,0,w,h-.15-.9,d,.2,{nb:1,c0:true,c1:tp,holes:ho});const H=h-.9;for(let i=0;i<n;i++){use([0x2a0809,.6,0]);pocket(ho[i],H,1.1,0);const on=(c.val&&/^[01]{4}$/.test(c.val))?c.val[i]==='1':[0,1,0,0][i],x=(i-1.5)*2.54,z=-.2+(on?-1:1)*1.02;use([0xf4f2ec,.4,0]);box(x,H-1.05,z,1.36,1.85,1.7,.14);use([0xf4f2ec,.4,0],.8);box(x,H-1.09,-.2,1.3,.35,4,.0);}pop();
 for(const p of c.lp){const s=Math.sign(p.z)||1;use(F.tin);lead(rnd([[p.x,1.9,s*(d/2-.3)],[p.x,1.9,p.z],[p.x,-2.7,p.z]],.4,2),[1,0,0],.5,.25);cone(p,.26,.14,PY,.6,10,L4);under(p,.26,.14);}};
B.TACT=c=>{const w=c.w,d=c.d,h=c.h;tilt(c,.5);use([0x1a1a1b,.55,0]);box(0,.06,0,w,3.19,d,.25);use([0xcdced0,.3,1]);const a=w/2-.12,b=d/2-.12;prism([[-a+.5,-b],[a-.5,-b],[a,-b+.5],[a,b-.5],[a-.5,b],[-a+.5,b],[-a,b-.5],[-a,-b+.5]],3.22,3.5,{b:.1,hb:0,holes:[pl(0,0,1.85,22)],bot:false});for(const s of[-1,1])box(0,1.4,s*(d/2+.02),2.4,2,.2,.05);
 use([0x1a1a1b,.5,0]);for(const x of[-1,1])for(const z of[-1,1])grp(x*(w/2-.85),3.48,z*(d/2-.85),0,0,0,()=>lathe([[.5,0],[.46,.16,'b'],[.3,.26],[0,.28]],12));use([0x141415,.45,0]);lathe([[1.72,2.9],[1.72,h-.25,'b'],[1.5,h],[0,h]],24);pop();
 for(const p of c.lp){const s=Math.sign(p.x)||1;use(F.tin);lead(rnd([[s*(w/2-.1),1.5,p.z],[s*(w/2+.12),1.4,p.z],[p.x,.6,p.z],[p.x,-2.6,p.z]],.3,2),[0,0,1],.7,.3);cone(p,.18,.35,PY,.6,10,L4);under(p,.16,.35);}};
const LEDC={H1:[0x06b83a,0x1c9440],H2:[0xf5a300,0xd99a12],H3:[0xe80c0c,0xc41a1a]};
B.LED_3=c=>{const y0=.9,r=1.5,H=min(max(c.h,4.6),6),ps=c.lp.slice().sort((a,b)=>a.x-b.x);for(const p of c.lp)pin(p,[.48,.48],y0+.3,{hh:.55});
 /* lead frame inside the epoxy: post and cup, bond wire */use([0xdedfe0,.3,1]);const a=ps[0],b=ps[1]||ps[0];box(a.x*.55,y0+.15,0,.5,2.0,.4,.06);box(b.x*.38,y0+.15,0,.85,1.75,.5,.08);lathe([[.5,y0+1.85],[.62,y0+2.25],[.5,y0+2.25],[.2,y0+2.0],[0,y0+2.0]],12);tube([[a.x*.5,y0+2.15,0],[a.x*.3,y0+2.6,0],[0,y0+2.1,0]],.03,4);
 if(c.dome)c.dome(()=>{tilt(c,1);const pr=[[1.9,y0,'b'],[1.95,y0+.08],[1.95,y0+.85,'b'],[1.85,y0+1],[r,y0+1]];const R=r,yc=y0+H-R-.55;pr.push([r,yc]);for(let i=1;i<=7;i++){const t=i/7*PI/2;pr.push([max(.001,R*cos(t)),yc+R*sin(t)]);}use([0xffffff,.1,0]);lathe([[0,y0]].concat(pr),26,{cs:.6});pop();});};
B.HDR_5=c=>{const n=c.lp.length,a=c.lp[0],b=c.lp[n-1],z=abs(a.z-b.z)>abs(a.x-b.x);tilt(c,.4);for(const p of c.lp){use([0x1a1a1c,.5,0]);push();T(p.x,0,p.z);const q=.55,e=1.27,o=[[-e,-e+q],[-e+q,-e],[e-q,-e],[e,-e+q],[e,e-q],[e-q,e],[-e+q,e],[-e,e-q]];prism(o,.2,2.54,{b:.12});use(F.gold);box(0,2.4,0,.64,c.h-2.4,.64,.16,{c0:false});pop();}pop();for(const p of c.lp)pin(p,[.64,.64],.4,{hid:1});};
B.HDR_2=B.HDR_3=B.HDR_4=B.HDR_6=B.HDR_5;

/* ---------- wires: a spine in the vertical plane of the exit direction, wires ride on it side by side ---------- */
const WC={bn:[0x5c2d14,.4,0],bu:[0x2860a6,.4,0],gn:[0x2c8746,.4,0],ye:[0xe9c51c,.4,0],rd:[0xb9171c,.38,0],wh:[0xe9e7df,.42,0],bk:[0x19191b,.42,0],gy:[0x85898d,.45,0],og:[0xe0701a,.4,0],vt:[0x6b3f91,.4,0]};
const ss=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
function exitDir(c){const e=[[160-c.y-2,0,1,160-c.y],[c.x,-1,0,c.x],[256-c.x,1,0,256-c.x],[c.y+120,0,-1,c.y]].sort((a,b)=>a[0]-b[0])[0];return{dx:e[1],dz:e[2],ed:e[3]};}
/* spine points given as [distance along exit, height]; returns world mm frames */
function spine(ox,oz,dx,dz,pts,n){const p=crv(pts.map(q=>[q[0],q[1],0]),n||7),f=[];let L=0;for(let i=0;i<p.length;i++){const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],u=b[0]-a[0],v=b[1]-a[1],l=hypot(u,v)||1;if(i)L+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);f.push({s:L,x:ox+dx*p[i][0],y:p[i][1],z:oz+dz*p[i][0],t:[dx*u/l,v/l,dz*u/l],n:[-dx*v/l,u/l,-dz*v/l],l:[-dz,0,dx]});}f.L=L;return f;}
function ride(S,v0,w0,v1,w1,a,b,sway,from,to){const o=[];for(const q of S){if(from!==undefined&&q.s<from-1e-6)continue;if(to!==undefined&&q.s>to+1e-6)break;const k=ss(a,b,q.s),v=v0+(v1-v0)*k+(sway?sway(q.s):0),w=w0+(w1-w0)*k;o.push([q.x+q.l[0]*v+q.n[0]*w,q.y+q.l[1]*v+q.n[1]*w,q.z+q.l[2]*v+q.n[2]*w]);}return o;}
/* part of a spine, evenly resampled */
function cut(S,a,b,m){const o=[];let k=0;for(let i=0;i<=m;i++){const s=a+(b-a)*i/m;while(k<S.length-2&&S[k+1].s<s)k++;const p=S[k],q=S[k+1],t=max(0,min(1,(s-p.s)/(q.s-p.s||1))),L=(u,v)=>u+(v-u)*t,M=(u,v)=>u.map((x,j)=>L(x,v[j]));o.push({s,x:L(p.x,q.x),y:L(p.y,q.y),z:L(p.z,q.z),t:M(p.t,q.t),n:M(p.n,q.n),l:p.l});}return o;}
function wire(p,r,c,o){o=o||{};const s=o.s||(r>1.5?12:r>=.9?10:8);if(c==='gy2'){use(WC.ye);tube(p,r,5,{arc:[0,128],tw:.006,w:o.w});tube(p,r,5,{arc:[180,308],tw:.006,w:o.w});use(WC.gn);tube(p,r,3,{arc:[128,180],tw:.006,w:o.w});tube(p,r,3,{arc:[308,360],tw:.006,w:o.w});}else{use(WC[c]);tube(p,r,s,{w:o.w});}}
const zig=(n,r)=>Array.from({length:n},(_,i)=>[(i-(n-1)/2)*r*1.06,n>1?(i%2?-1:1)*r*.87:0]);
/* cable tie: strap follows the hull of the bundle; Z wire offsets, r wire radius */
function tie(S,at,Z,r,dv,f,w){let q=S[0];for(const k of S)if(k.s<=at)q=k;if(w!==undefined)at=q.s;const p=[],n=36,t=q.t,P2=(v,h)=>[q.x+q.l[0]*v+q.n[0]*h,q.y+q.l[1]*v+q.n[1]*h,q.z+q.l[2]*v+q.n[2]*h];for(let i=0;i<=n;i++){const a=(i/n*360-90)*RAD,c=cos(a),s=sin(a);let b=Z[0],m=-1e9;for(const z of Z){const k=z[0]*c+z[1]*s;if(k>m){m=k;b=z;}}p.push(P2(dv+b[0]+c*(r+.5),b[1]+s*(r+.5)));}
 use(f||[0xe9e7dc,.42,0]);if(w!==undefined)cw=w(at);lead(p,t,2.5,.95,{c0:false,c1:false});let b=Z[0];for(const z of Z)if(z[1]-abs(z[0])*.1>b[1]-abs(b[0])*.1)b=z;const u=q.l.map(v=>-v),nn=q.n,o=P2(dv+b[0],b[1]+r+1.55);push();[m0,m1,m2,m3,m4,m5,m6,m7,m8,m9,ma,mb]=[u[0],nn[0],t[0],o[0],u[1],nn[1],t[1],o[1],u[2],nn[2],t[2],o[2]];box(0,-1.45,0,4.1,2.9,4.2,.45);box(.1,1.4,0,1.05,1.5,2.3,.12);pop();cw=0;}
const padV=(c,e)=>c.pads.map(p=>-(p.x-c.x)*e.dz+(p.y-c.y)*e.dx);
const WX=c=>c.x-128,WZ=c=>c.y-80;
/* natural fall beyond the board edge: ed edge distance, L reach, from height y0 */
const fall=(ed,L,y)=>[[ed+L*.3,y],[ed+L*.66,y-9-L*.04],[ed+L*.9,-16],[ed+L,-41]];

/* JST style header and plug; wires leave upwards and bend over the board edge */
const plugs={},plugInfo={};
function shroud(w,d,h,p){use(F.nylon);const t=.75,z=d/2,x=w/2,sl=.95,xs=[-x*.52,x*.52];prism([[-x,-z],[x,-z],[x,z],[-x,z]],.06,1.9,{b0:.12});prism([[-x,-z],[x,-z],[x,z],[-x,z]],1.9,3.1,{b:0,bot:false,holes:[rc(0,0,w-2*t,d-2*t)]});
 const U=[[xs[0]-sl/2,z],[-x,z],[-x,-z],[x,-z],[x,z],[xs[1]+sl/2,z],[xs[1]+sl/2,z-t],[x-t,z-t],[x-t,-z+t],[-x+t,-z+t],[-x+t,z-t],[xs[0]-sl/2,z-t]];prism(U,3.1,h,{b:.12,bot:false});const mw=xs[1]-xs[0]-sl;if(mw>.5)box(0,3.1,z-t/2,mw,h-3.1,t,.12,{c0:false});
 for(const q of p){use([0xe6e5e0,.25,1]);box(q.x,1.6,q.z,.64,h-2.3,.64,.14,{c0:false});}}
function xhPlug(c,w,d,pts,cols,r){ /* housing with collar, ribs, crimp windows, wire holes */const W=w-1.75,D=d-1.75,top=9.7,ho=pts.map(p=>rc(p.x,0,1.55,2.1));use([0xf0eee5,.44,0]);box(0,1.95,0,W,5.3,D,.2,{c1:false});box(0,7.15,0,W+.5,top-7.15,D+.75,.22,{c0:true,holes:ho});for(const p of pts){use([0x8d8a80,.6,0]);pocket(rc(p.x,0,1.55,2.1),top,1.5,.1);use([0xf0eee5,.44,0]);box(p.x,3.6,D/2+.12,.8,5.2,.5,.12);use([0x4b4a46,.6,0]);box(p.x,4.1,-D/2-.01,1.0,2.4,.06,0);use([0xd8cfae,.3,1]);box(p.x,4.3,-D/2-.03,.7,1.9,.06,0);}
 return top;}
/* side step for a cable whose way to the edge is taken by another plug */
function dodge(c,e){const rel=q=>{const x=q.x-c.x,z=q.y-c.y;return[x*e.dx+z*e.dz,-x*e.dz+z*e.dx];},b=all.find(q=>q!==c&&q.ref!==c.ref&&/^XH/.test(q.pkg)&&rel(q)[0]>8&&abs(rel(q)[1])<max(q.w,q.d)/2+2);if(!b)return 0;const l=rel(b)[1],w=max(b.w,b.d)/2+.8,
 cost=o=>{let n=abs(o)*.01;for(const q of all){const[a,v]=rel(q),t=abs(sin((q.rot||0)*RAD))>.7!==(e.dx!==0),hw=(t?q.d:q.w)/2;if(a>6&&q.h>9&&abs(v-o)<hw+2.2)n++;}return n;};return cost(l-w)<=cost(l+w)?l-w:l+w;}
function sensorCable(c,e,k){const r=c.rnd,dg=dodge(c,e),up=dg?1.5:0,S=spine(WX(c),WZ(c),e.dx,e.dz,[[0,8.6],[0,12.5],[2.6,18+up*.3],[9,22-k%2*1.5+up*1.6],[20,20+up*1.4],...fall(e.ed,76+r()*26,9+r()*3+up*2)],[5,9,9,8,6,6,6,5]),w=s=>1-ss(.03,.62,s/S.L),sg=e.dz||1,
 yo=(r()-.5)*(dg?0:7),sway=s=>dg*ss(5,20,s)+yo*ss(20,S.L*.8,s)+.8*sin(s*.045+k*2)*ss(14,50,s),sp=15+r()*3;const cols=[['bk','rd'],['bk','wh'],['bn','bu'],['bk','rd'],['bk','wh']][k%5],W1=(f,a,b)=>w(a+(b-a)*f);
 c.lp.slice(0,2).forEach((p,i)=>{const v0=padV(c,e)[i];const P2=ride(cut(S,0,sp+5,20),v0,0,Math.sign(v0)*.66,0,2,sp,sway);wire(P2,.66,cols[i],{w:f=>w(f*(sp+5)),s:8});});
 const P2=ride(cut(S,sp+1.5,S.L,46),0,0,0,0,0,1,sway),jk=[[0x232427,.5,0],[0x8b8f92,.5,0],[0x232427,.5,0],[0x232427,.5,0],[0x8b8f92,.5,0]][k%5];use(jk);tube(P2,1.85,14,{w:f=>w(sp+1.5+f*(S.L-sp-1.5))});
 /* shrink sleeve over the split, and a printed marker sleeve */use([0x151516,.4,0]);tube(ride(cut(S,sp-3,sp+10,14),0,0,0,0,0,1,sway),f=>1.9+.28*ss(0,.1,f)*(1-ss(.9,1,f)*.9)-.25*(1-ss(0,.06,f)),14,{w:f=>w(sp-3+f*13),sl:1});
 const at=S.filter(q=>q.s>sp+14)[0],a2=S.filter(q=>q.s>sp+25)[0];if(at&&a2){const g=reg('mk'+c.ref,16,13,18,g=>{g.bg(0xf1efe6,.5,0);for(const y of[3.2,9.7])g.txt(c.ref+' '+(c.ref==='X8'?'HP':String(c.val||'NTC').replace(/^T /,'')),8,y,2.1,'#1a1a1c',{weight:'bold'});});
  const P3=ride(cut(S,sp+14,sp+28,8),0,0,0,0,0,1,sway);wrapTube(P3,2.05,16,g,f=>w(sp+14+f*14));}}
/* tube with a printed region wrapped around it */
function wrapTube(p,r,s,g,w){white();const n=p.length,t=i=>{const a=p[max(0,i-1)],b=p[min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);return[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l];};const i0=nv;for(let i=0;i<n;i++){const T0=t(i);let u=[0,1,0];const d=T0[1];u=[-d*T0[0],1-d*T0[1],-d*T0[2]];const l=hypot(...u)||1;u=u.map(v=>v/l);const b=[T0[1]*u[2]-T0[2]*u[1],T0[2]*u[0]-T0[0]*u[2],T0[0]*u[1]-T0[1]*u[0]];cw=w?w(i/(n-1)):0;
  for(let j=0;j<=s;j++){const a=j/s*2*PI,c=cos(a),e=sin(a),x=u[0]*c+b[0]*e,y=u[1]*c+b[1]*e,z=u[2]*c+b[2]*e;vx(p[i][0]+x*r,p[i][1]+y*r,p[i][2]+z*r,x,y,z,g.u0+i/(n-1)*(g.u1-g.u0),g.v1-((j/s+.75)%1.0001)*(g.v1-g.v0));}}
 for(let i=0;i<n-1;i++)for(let j=0;j<s;j++){const a=i0+i*(s+1)+j,b=a+1,c=a+s+1,d=c+1;tri(a,b,d);tri(a,d,c);}cw=0;}
function bundleCable(c,e,cols,r,top,o){const R=c.rnd,S=spine(WX(c),WZ(c),e.dx,e.dz,[[0,top-1.2],[0,top+4],[3,top+10],[10,top+13.5],[21,top+11],...fall(e.ed,o.L||95,10)],[5,10,10,8,7,6,6,5]),w=s=>1-ss(.03,.62,s/S.L),n=c.lp.length,sw=s=>1.6*sin(s*.035+1)*ss(16,60,s);
 const vs=padV(c,e).map((v,i)=>({v,i})).sort((a,b)=>a.v-b.v),z=zig(n,r);vs.forEach((q,k)=>{const j=R()*.4;wire(ride(S,q.v,0,z[k][0],z[k][1],3+j*4,o.join||34,sw),r,cols[q.i%cols.length],{w:f=>w(f*S.L)});});
 for(const a of o.ties||[46,100])if(a<S.L-20)tie(S,a,z,r,sw(a),o.tf,w);}
B.XH_2=B.XH_3=B.XH_4=B.XH_5=B.XH_6=c=>{const w=max(c.w,c.d),d=min(c.w,c.d),turn=c.d>c.w;const ps=c.lp;shroud(w,d,c.h,ps);for(const p of ps)pin(p,[.64,.64],.4,{hid:1});
 const e=exitDir(c),k=(parseInt(c.ref.slice(1))||0)%10-1;c.plug(()=>{cw=1;use(F.nylon);push();xhPlug(c,w,d,ps);pop();cw=0;},()=>{if(ps.length===2)sensorCable(c,e,abs(k));else if(ps.length===6)bundleCable(c,e,['rd','bu','og','ye','wh','bk'],.8,9.7,{L:88,join:30,ties:[38,92]});else bundleCable(c,e,ps.length===3?['ye','gn','bk']:['rd','bk','ye','wh','gn'],.78,9.7,{L:84,join:22,ties:[34,88]});},[0,5,0]);};
B.VH_5=B.VH_3=B.VH_4=B.VH_2=c=>{const sw=c.d>c.w,w=max(c.w,c.d),d=min(c.w,c.d),ps=c.lp;push();use(F.nylon);box(0,.06,0,w,3.54,d,.2);/* friction wall with slots */box(0,3.4,-d/2+.65,w,6.4,1.3,.18,{c0:false});use([0xcfcbbd,.5,0]);for(const x of[-w*.3,w*.3])box(x,4.6,-d/2+1.31,3,2.4,.08,0);use(F.nylon);for(const x of[-w/2+.5,w/2-.5])box(x,3.4,-d/2+2.2,1,3,2.4,.15,{c0:false});
 use([0xe6e5e0,.25,1]);for(const p of ps)box(p.x,3.4,p.z,1.14,6.2,1.14,.22,{c0:false});pop();for(const p of ps)pin(p,[1.14,1.14],.4,{hid:1});const e=exitDir(c);
 c.plug(()=>{cw=1;const y0=3.75,top=14.2,D=6.6,zc=.9,ho=ps.map(p=>rc(p.x,zc,2.5,3.2));use([0xefede4,.44,0]);box(0,y0,zc,w-.3,top-y0-2.6,D,.25,{c1:false});prism(rc(0,zc,w-.1,D+.5),top-2.7,top,{b:.22,b0:.2,hb:.1,holes:ho});for(const p of ps){use([0x8d8a80,.6,0]);pocket(rc(p.x,zc,2.5,3.2),top,2.2,.15);use([0xefede4,.44,0]);box(p.x,y0+.8,zc+D/2+.1,1.3,top-y0-1.6,.6,.15);use([0x55534d,.6,0]);box(p.x+1.55,y0+2.5,zc+D/2+.01,.9,3.2,.06,0);}
  for(const x of[-w*.3,w*.3]){use([0xefede4,.44,0]);box(x,6,-D/2+zc-.35,2.6,top-6.4,.6,.15);}cw=0;},()=>{const ox=c.lp.map(p=>p.z);bundleCable(c,e,['rd','bk','wh','ye','bu'],1.0,14.2,{L:92,join:34,ties:[44,98]});},[0,8,0]);};
/* 6.3 mm tabs with insulated receptacles and heavy motor or choke wires */
const mates={};for(const c of all)if(/^TAB/.test(c.pkg)){const e=exitDir(c),k=e.dx+'|'+e.dz;(mates[k]=mates[k]||[]).push(c);}
B.TAB63=c=>{const ps=c.lp,along=ps.length>1&&abs(ps[0].z-ps[1].z)>abs(ps[0].x-ps[1].x);push();if(along)Ry(90);const p2=along?ps.map(p=>({...p,x:-p.z,z:p.x})):ps;tilt(c,.5);use([0xded6c0,.3,.75]);plate([[-3.15,.6],[-1.9,.1],[1.9,.1],[3.15,.6],[3.15,2.4],[3.15,7.6],[2.1,9],[-2.1,9],[-3.15,7.6],[-3.15,2.4]],-.4,.4,{b:.12,b0:.12});
 /* receptacle: base with both edges curled over the tab, neck, wire crimp, strands, insulation crimp */const Y=2.9;use([0xe3cf9c,.3,.75]);const th=.2,ou=[],inn=[],cl0=[];for(let i=0;i<=11;i++){const a=(-90+i*20)*RAD;cl0.push([2.95+1.05*cos(a),1.05*sin(a)]);}cl0.push([2.15,.62]);const cl1=cl0.slice().reverse().map(p=>[-p[0],p[1]]).concat(cl0);cl1.forEach((p,i)=>{const a=cl1[max(0,i-1)],b=cl1[min(cl1.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;ou.push([p[0]+nx*th,p[1]+nz*th]);inn.push([p[0]-nx*th,p[1]-nz*th]);});prism(ou.concat(inn.reverse()),Y,Y+7.6,{b:.05,b0:.05});
 lead([[0,Y+7.2,-1.05,5.6],[0,Y+8.4,-1.1,3.6],[0,Y+9.3,-1.2,3]],[1,0,0],4,.4);tube([[0,Y+8.7,0],[0,Y+9.1,0],[0,Y+11.7,0],[0,Y+12.1,0]],f=>f<.1||f>.9?1.62:1.5,14);box(0,Y+9.3,1.35,.5,2.3,.35,.1);use([0xd98a55,.35,1]);tube([[0,Y+12,0],[0,Y+12.9,0]],1.35,10);use([0xe3cf9c,.3,.75]);tube([[0,Y+13.1,0],[0,Y+15.3,0]],2.3,16);box(0,Y+13.2,2.15,.5,2,.4,.1);pop();
 const cl={J1:'rd',J2:'wh',J3:'bk'}[c.ref]||'gy',sl=cl==='gy'||cl==='bk'?[0xe6ebe8,.12]:[0xe6ebe8,.12];
 /* legs */for(const p of p2){use([0xded6c0,.3,.75]);box(p.x,-2.6,p.z,1.3,3.6,.75,.08,{c1:false});cone(p,.66,.4,PY,1.0,12,L4);under(p,.66,.4);}
 if(c.glass)c.glass(()=>{use([0xe4e6e5,.14,0]);loft(rr(10.2,5.4,2.5,6),[[.3,1.7],[0,2.0],[0,11],[.35,13],[.8,14.5],[1.15,16],[1.25,22.5],[1.4,22.5]],{cs:.3});});pop();
 const e=exitDir(c),G=mates[e.dx+'|'+e.dz].slice().sort((a,b)=>e.dz?a.x-b.x:a.y-b.y),n=G.length,me=G.findIndex(q=>q.ref===c.ref),cx=G.reduce((s,q)=>s+q.x,0)/n-128,cz=G.reduce((s,q)=>s+q.y,0)/n-80,R=2.05;
 const S=spine(e.dz?cx:WX(c),e.dz?WZ(c):cz,e.dx,e.dz,[[0,15.6],[0,25],[3.5,34],[14,40],[28,37],[e.ed+28,24],[e.ed+56,10],[e.ed+80,-12],[e.ed+88,-41]],[4,8,10,9,7,6,6,5]),lat=q=>e.dx?(q.y-80-cz)*e.dx:-(q.x-128-cx)*e.dz,L=G.map(lat),ord=L.map((v,i)=>i).sort((a,b)=>L[a]-L[b]),zi=n<4?[[0,0],[-R*1.04,0,R*1.04,0],[-R*1.04,-R*.6,0,R*1.2,R*1.04,-R*.6]][n-1]:null,k=ord.indexOf(me),bv=zi?zi[2*k]:zig(n,R)[k][0],bw=zi?zi[2*k+1]:zig(n,R)[k][1];
 c.cab();ident();wire(ride(S,L[me],0,bv,bw,26,e.ed+46,null),R,cl,{s:14});if(me===0&&n>1)for(const a of[e.ed+62])tie(S,a,n<4?Array.from({length:n},(_,i)=>[zi[2*i],zi[2*i+1]]):zig(n,R),R,0,[0x1b1b1d,.45,0]);};
B.BARRIER_3=c=>{const n=c.lp.length,w=c.w,d=c.d,h=c.h,ps=c.lp.slice().sort((a,b)=>a.x-b.x),pt=n>1?(ps[n-1].x-ps[0].x)/(n-1):11,G=GR.plast(),bk=[0x1c1c1e,.5,0],yd=8.6;
 use(bk);box(0,.2,0,w,yd-.2,d,.4,{c1:G,side:{f:G,l:G,r:G,b:G}});box(0,yd-.1,-d/2+2.2,w,h-yd+.1,4.4,.5,{c0:false,side:{f:G,b:G},c1:G});const xs=[];for(let i=0;i<=n;i++)xs.push(ps[0].x+(i-.5)*pt);for(let i=0;i<=n;i++){const x=i===0?-w/2+.9:i===n?w/2-.9:xs[i];box(x,yd-.1,1.2,1.7,h-yd-2.4,d-2.6,.35,{c0:false,side:{l:G,r:G}});}
 const cols=ps.map(p=>/PE/.test(p.net)?'gy2':/^N/.test(p.net)?'bu':/^L/.test(p.net)?'bn':null);['bn','bu','gy2'].forEach(q=>{if(!cols.includes(q)){const i=cols.indexOf(null);if(i>=0)cols[i]=q;}});
 const t=reg('x1t',w-1.2,3.2,20,g=>{g.bg(0x1c1c1e,.5,0).grain('fine',0.0325,0.078,0.0312);ps.forEach((p,i)=>g.txt({bn:'L',bu:'N',gy2:'PE'}[cols[i]]||'',p.x+g.w/2,1.65,1.9,'#ecebe4',{weight:'bold',r:.5}));});white();flat(rc(0,-d/2+2.2,w-1.4,3.2),null,h+.012,1,t);
 const e={dx:-sin(c.rot*RAD),dz:cos(c.rot*RAD)},zs=3.1;ps.forEach((p,i)=>{const x=p.x;use([0xe3dac6,.3,.75]);box(x,yd-.1,1.0,pt-2.6,.95,d-7,.15,{c0:false});/* ring lug */push();T(x,yd+.86,zs);use([0xe6e5e1,.25,1]);prism([...arc(0,0,4.1,-215,35,16),[1.7,4.6],[1.7,7],[-1.7,7],[-1.7,4.6]],0,.9,{b:.15,hb:0,holes:[pl(0,0,2.1,16)],bot:false});
   T(0,.9,0);use(F.zinc);washer(3.6,2.1,.8);T(0,.8,0);screw(3.3,2.5,'ph');pop();/* insulated barrel */push();T(x,yd+2.25,zs+5.6);Rx(90);use([0xe2b417,.35,0]);lathe([[1.5,0],[2.2,.05],[2.45,.5],[2.45,4.2],[2.85,5.2],[2.95,9.4],[2.75,9.7],[2.25,9.7],[2.1,6.5]],18,{cs:.5});pop();});
 for(const p of ps)pin(p,[1.4,1],.5,{hid:1});const ex=c.x-128,ez=c.y-80,ed=160-c.y,R=2.0;c.cab();ident();const S=spine(ex,ez,e.dx,e.dz,[[zs+9,yd+2.25],[zs+15,yd+2.2],[ed+12,yd+1.2],[ed+38,4],[ed+64,-10],[ed+78,-27],[ed+83,-41]],8);ps.forEach((p,i)=>{const o=[[-R*1.05,-R*.6],[0,R*1.22],[R*1.05,-R*.6]],k=n-1-i;wire(ride(S,-p.x,0,...(o[k]||[0,0]),9,46,null),R,cols[i]||'bk',{s:12});});tie(S,54,[[-R*1.05,-R*.6],[0,R*1.22],[R*1.05,-R*.6]],R,0,[0x1b1b1d,.45,0]);};
B.TERM_508_10=B.TERM_508=c=>{const ps=c.lp.slice().sort((a,b)=>a.x-b.x),n=ps.length,pt=n>1?(ps[n-1].x-ps[0].x)/(n-1):5.08,d=c.d,h=c.h,cl=[0x2f9157,.46,0],zf=d/2,y1=9.2,r=c.rnd,tz=-.9,G=reg('tg',12,15,14,g=>g.bg(0xffffff,.47,0).grain('fine',0.0195,0.078,0.0336).grain('soft',.04,.04,0),{g:1});
 const ex=c.x-128,ez=c.y-80,ed=160-c.y,e={dx:-sin(c.rot*RAD),dz:cos(c.rot*RAD)};const ca=['bn','bu','bk','bu','bk','bu','bn','bu','gy','wh'],wired=[];
 ps.forEach((p,i)=>{const x=p.x,w=pt-.06,hx=w/2;use(cl);/* lower block with wire funnel */const ow=3.7,oh=4.3,oy=4.3;plate([[x-hx,.2],[x+hx,.2],[x+hx,y1],[x-hx,y1]],zf-3.2,zf,{b:.16,hb:.35,bot:false,holes:[rc(x,oy,ow,oh)]});box(x,.2,-1.6,w,y1-.2,d-3.2,.1,{side:{b:G},c1:false});use(cl,.35);push();T(0,0,0);pop();fq([x-ow/2,oy-oh/2,zf-3.1],[x+ow/2,oy-oh/2,zf-3.1],[x+ow/2,oy+oh/2,zf-3.1],[x-ow/2,oy+oh/2,zf-3.1]);
  /* clamp cage */use([0xcfd0d0,.35,1],.55);plate([[x-1.7,oy-1.95],[x+1.7,oy-1.95],[x+1.7,oy+1.95],[x-1.7,oy+1.95]],zf-3.05,zf-2.2,{holes:[rc(x,oy-.15,2.5,2.6)],bot:false});use(F.hole);fq([x-1.3,oy-1.5,zf-3.0],[x+1.3,oy-1.5,zf-3.0],[x+1.3,oy+1.2,zf-3.0],[x-1.3,oy+1.2,zf-3.0]);
  /* upper block, sloped front, screw well */use(cl);const zb=-d/2+.35,zt=2.1,sl=1.1;push();T(x,0,0);const o=(z0,z1)=>[[-hx,z0],[hx,z0],[hx,z1],[-hx,z1]],hc=pl(0,tz,2.02,18),a=o(zb,zf-.4),b2=o(zb+.25,zt);
  fq([-hx,y1-.05,zf-.35],[hx,y1-.05,zf-.35],[hx,h-.2,zt],[-hx,h-.2,zt],G);fq([hx,y1-.05,-d/2+.1],[-hx,y1-.05,-d/2+.1],[-hx,h-.2,zb+.25],[hx,h-.2,zb+.25]);if(i===0)fq([-hx,y1-.05,-d/2+.1],[-hx,y1-.05,zf-.35],[-hx,h-.2,zt],[-hx,h-.2,zb+.25]);if(i===n-1)fq([hx,y1-.05,zf-.35],[hx,y1-.05,-d/2+.1],[hx,h-.2,zb+.25],[hx,h-.2,zt]);
  prism([[-hx,zb+.25],[hx,zb+.25],[hx,zt],[-hx,zt]],h-.22,h,{b:.14,hb:.16,bot:false,holes:[hc]});pocket(hc,h-.16,2.6,0,()=>use(cl,.3));push();T(0,h-2.45,tz);Ry(r()*170);use([0xd2d4d6,.3,1]);screw(1.85,1.5,'slot');pop();pop();
  pin(p,[1,.8],.5,{hid:1});if(!/^(NC|)$/.test(String(p.net||'')))wired.push(i);});
 const use2=wired.filter(k=>n<10||k!==7&&k!==8),col=(net,i)=>/^PE/.test(net)?'gy2':/^N(_|$)/.test(net)?'bu':/4WV/.test(net)?'bk':/^(L(_|$)|PUMP|HEAT)/.test(net)?'bn':ca[i%10];
 c.cab();ident();const S=spine(ex,ez,e.dx,e.dz,[[zf-2.6,4.2],[zf+4,4.2],[ed+10,4.6],[ed+34,1.5],[ed+62,-11],[ed+76,-27],[ed+81,-41]],8),m=use2.length,R=1.32,z=zig(m,R);use2.slice().sort((a,b)=>ps[b].x-ps[a].x).forEach((i,k)=>{wire(ride(S,-ps[i].x,0,z[k][0],z[k][1],6+2*abs(k-(m-1)/2)*.0,44,null),R,col(String(ps[i].net),i));});tie(S,50,z,R,0);};

/* ---------- assembly ---------- */
const group=new THREE.Group(),refs={},led={},segs=[],unknown=[],deferred=[];group.name='LW8Parts';
const SMALL=/^(R0805|C0805|R1206|C1206|R0603|C0603|SOT23\w*|SMA|SMB|MINIMELF|RES_AXIAL|DO41)$/;
const comps=all.slice().sort((a,b)=>(SMALL.test(b.pkg)?0:1)-(SMALL.test(a.pkg)?0:1)?(SMALL.test(a.pkg)?1:-1):0);
let cur=null;const open=(ref,kind)=>{cur={ref,kind,v0:nv,i0:ni};segs.push(cur);},close=()=>{cur.v1=nv;cur.i1=ni;};
const smallR=[];
const place=c=>{ident();T(c.x-128,0,c.y-80);Ry(-c.rot);};
function make(src){const c=Object.assign({},src),a=(c.rot||0)*RAD,ca=cos(a),sa=sin(a),sw=abs(sin(a))>.7;c.rot=c.rot||0;c.rnd=rng(c.ref);c.lp=(c.pads||[]).map(p=>{const x=p.x-c.x,y=p.y-c.y;return{n:p.n,x:x*ca+y*sa,z:-x*sa+y*ca,w:sw?p.h:p.w,h:sw?p.w:p.h,s:p.s,d:p.d,net:p.net};});
 c.cab=()=>{if(c.vEnd===undefined)c.vEnd=nv;};c.glass=f=>{const m=[m0,m1,m2,m3,m4,m5,m6,m7,m8,m9,ma,mb];deferred.push({c,kind:'glass',f,m});};c.dome=f=>{const m=[m0,m1,m2,m3,m4,m5,m6,m7,m8,m9,ma,mb];deferred.push({c,kind:'dome',f,m});};c.plug=(f,g,o)=>{const m=[m0,m1,m2,m3,m4,m5,m6,m7,m8,m9,ma,mb];deferred.push({c,kind:'plug',f:()=>{f();c.pv1=nv;ident();g();},m,o});};
 const v0=nv,depth=ms.length;place(c);const b=B[c.pkg];if(b&&c.lp.length)b(c);else{unknown.push(c.ref+':'+c.pkg);use(F.mould);box(0,.2,0,c.w||3,c.h||2,c.d||3,.2);}
 if(ms.length!==depth){console.warn('LW8Parts: matrix stack',c.pkg,ms.length-depth);ms.length=depth;}sh=null;cw=0;
 const e=c.bEnd||(c.vEnd===undefined?nv:c.vEnd);box3(c.ref,v0,e);return c;}
const lo=[],hi=[];
function box3(ref,a,b,add){const q=add&&refs[ref]?refs[ref].box:new THREE.Box3();for(let i=a;i<b;i++){const y=P[i*3+1];if(y<0)continue;const x=P[i*3]/16,Y=.05+y/16,z=P[i*3+2]/16;q.min.x=min(q.min.x,x);q.min.y=min(q.min.y,Y);q.min.z=min(q.min.z,z);q.max.x=max(q.max.x,x);q.max.y=max(q.max.y,Y);q.max.z=max(q.max.z,z);}
 refs[ref]={box:q,top:new THREE.Vector3((q.min.x+q.max.x)/2,q.max.y,(q.min.z+q.max.z)/2)};}
let smallOpen=false;for(const c of comps){const s=SMALL.test(c.pkg);if(s){if(!smallOpen){open(null,'main');cur.ranges=[];smallOpen=true;}const a=ni;make(c);cur.ranges.push([c.ref,a-cur.i0,ni-a]);}else{open(c.ref,'main');const k=make(c);close();cur.cab=k.vEnd;}}
if(smallOpen){const s=segs.find(s=>s.ranges);s.v1=nv;s.i1=ni;}
for(const d of deferred){open(d.c.ref,d.kind);[m0,m1,m2,m3,m4,m5,m6,m7,m8,m9,ma,mb]=d.m;d.f();cur.m=d.m;cur.o=d.o;if(d.kind==='plug'){cur.cab=d.c.pv1;box3(d.c.ref,cur.v0,d.c.pv1,true);}else if(d.kind==='dome')box3(d.c.ref,cur.v0,nv,true);close();}

/* sky visibility from a height map of the bodies, baked into the vertex colours */
const HW=256,HD=160,hm=new Float32Array(HW*HD),hid=new Int16Array(HW*HD).fill(-1),idx={};all.forEach((c,i)=>{idx[c.ref]=i;});
for(const c of all){const a=(c.rot||0)*RAD,ca=abs(cos(a)),sa=abs(sin(a)),w=(c.w||2)*ca+(c.d||2)*sa,d=(c.w||2)*sa+(c.d||2)*ca,ro=/^(CAP_(SNAP|RAD)|FUSE_TR5)/.test(c.pkg),dy=/^(IPM|TO247|GBJ)/.test(c.pkg)?0:0;for(let y=max(0,round(c.y-d/2));y<min(HD,c.y+d/2);y++)for(let x=max(0,round(c.x-w/2));x<min(HW,c.x+w/2);x++)if(!ro||hypot(x-c.x,y-c.y)<w/2){const i=y*HW+x;if((c.h||1)>hm[i]){hm[i]=c.h||1;hid[i]=idx[c.ref];}}}
/* tallest body near each 16 mm cell, so that free-standing tops are skipped */const cm=new Float32Array(160);for(let z=0;z<HD;z++)for(let x=0;x<HW;x++){const h=hm[z*HW+x];if(h)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=(x>>4)+a,Z=(z>>4)+b;if(X>=0&&Z>=0&&X<16&&Z<10&&h>cm[Z*16+X])cm[Z*16+X]=h;}}
if(opt.ao!==false){const DX=[1,.7,0,-.7,-1,-.7,0,.7],DZ=[0,.7,1,.7,0,-.7,-1,-.7],ST=[1.8,4.5,10,20];
 const occl=(P,N,C,i,e,me)=>{for(;i<e;i++){const y=P[i*3+1],wx=P[i*3]+128,wz=P[i*3+2]+80;if(y<-.5||y>cm[(wz<0?0:wz>159?9:wz>>4)*16+(wx<0?0:wx>255?15:wx>>4)])continue;const nx=N[i*3],ny=N[i*3+1],nzz=N[i*3+2],x=wx+nx*1.2,z=wz+nzz*1.2,up=(ny>0?ny*.8:0)+.12;let o=0,wt=0;
  for(let k=0;k<8;k++){const dx=DX[k],dz=DZ[k],f=nx*dx+nzz*dz+up;if(f<=0)continue;let m=0;for(let j=0;j<4;j++){const st=ST[j],px=(x+dx*st)|0,pz=(z+dz*st)|0;if(px<0||pz<0||px>=HW||pz>=HD)break;const c=pz*HW+px;if(hid[c]===me)continue;const q=(hm[c]-y)/st;if(q>m)m=q;}o+=f*(1-m/sqrt(1+m*m));wt+=f;}
  let v=.3+.7*(wt?o/wt:1);if(ny<-.5)v*=.45;else if(y<1.6&&ny<.7)v*=.72+.175*(y>0?y:0);C[i*3]*=v;C[i*3+1]*=v;C[i*3+2]*=v;}};
 for(const s of segs)if(s.kind==='main'||s.kind==='plug'){const e=s.cab===undefined?s.v1:s.cab,me=s.ref===null?-2:idx[s.ref];for(let i=s.v0;i<e;i+=2000)occl(P,N,C,i,min(e,i+2000),me);}}

/* materials */
const tx=(cv,srgb)=>{const t=new THREE.CanvasTexture(cv);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=opt.anisotropy||8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t;};
const mapC=tx(cvC,true),mapO=tx(cvO),mapB=tx(cvB);
const body=new THREE.MeshStandardMaterial({map:mapC,roughnessMap:mapO,metalnessMap:mapO,bumpMap:mapB,bumpScale:opt.bump===undefined?.011:opt.bump,roughness:1,metalness:1,vertexColors:true});body.name='parts';
/* r128 bump code normalises a zero vector on some silhouette pixels (NaN): fall back to the plain normal */
body.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <bumpmap_pars_fragment>',THREE.ShaderChunk.bumpmap_pars_fragment.replace('return normalize( abs( fDet ) * surf_norm - vGrad );','vec3 q=abs(fDet)*surf_norm-vGrad;float l=dot(q,q);return l>0.?q*inversesqrt(l):surf_norm;'));};body.customProgramCacheKey=()=>'lw8parts';
const glass=new THREE.MeshStandardMaterial({color:0x0b0c0c,roughness:.1,metalness:0,transparent:true,opacity:.08,depthWrite:false,side:THREE.DoubleSide});glass.blending=THREE.CustomBlending;glass.blendSrc=THREE.OneFactor;glass.blendDst=THREE.OneMinusSrcAlphaFactor;glass.name='clear';
const SCL=1/16;
function mesh(s,mat){const n=s.v1-s.v0,g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0,j=s.v0*3;i<n;i++,j+=3){p[i*3]=P[j]*SCL;p[i*3+1]=.05+P[j+1]*SCL;p[i*3+2]=P[j+2]*SCL;}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));const nn=new Int16Array(n*3);for(let i=0,j=s.v0*3;i<n*3;i++,j++)nn[i]=max(-32767,min(32767,round(N[j]*32767)));g.setAttribute('normal',new THREE.BufferAttribute(nn,3,true));
 if(mat===body){g.setAttribute('uv',new THREE.BufferAttribute(U.slice(s.v0*2,s.v1*2),2));const cc=new Uint16Array(n*3);for(let i=0,j=s.v0*3;i<n*3;i++,j++)cc[i]=min(65535,C[j]*65535);g.setAttribute('color',new THREE.BufferAttribute(cc,3,true));}
 const A=n>65535?Uint32Array:Uint16Array;let ix=new A(s.i1-s.i0),q=0;/* drop empty triangles */for(let j=s.i0;j<s.i1;j+=3){const a=I[j]*3,b=I[j+1]*3,c=I[j+2]*3;if(!s.ranges){const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2],k=y*w-z*v,l=z*u-x*w,m=x*v-y*u;if(k*k+l*l+m*m<1e-12)continue;}ix[q++]=I[j]-s.v0;ix[q++]=I[j+1]-s.v0;ix[q++]=I[j+2]-s.v0;}if(q<ix.length)ix=ix.slice(0,q);tris+=q/3;g.setIndex(new THREE.BufferAttribute(ix,1));
 const m=new THREE.Mesh(g,mat);m.userData.ref=s.ref;m.userData.kind=s.kind;if(s.cab!==undefined)m.userData.cableFrom=s.cab-s.v0;if(s.ranges)m.userData.ranges=s.ranges;m.name=(s.ref||'small')+(s.kind==='main'?'':'_'+s.kind);m.castShadow=mat!==glass;m.receiveShadow=mat!==glass;return m;}
let tris=0;
for(const s of segs){if(s.i1===s.i0)continue;
 if(s.kind==='dome'){const q=LEDC[s.ref]||LEDC.H1,m=new THREE.MeshStandardMaterial({color:new THREE.Color(q[1]).convertSRGBToLinear(),roughness:.16,metalness:0,transparent:true,opacity:.74,emissive:new THREE.Color(q[0]).convertSRGBToLinear(),emissiveIntensity:0});m.name='led_'+s.ref;led[s.ref]=m;const o=mesh(s,m);o.renderOrder=1;group.add(o);continue;}
 const o=mesh(s,s.kind==='glass'?glass:body);if(s.kind==='glass')o.renderOrder=2;
 if(s.kind==='plug'){const g=new THREE.Group();g.name=s.ref+'_plug';g.userData.ref=s.ref;g.add(o);group.add(g);const wt=W.slice(s.v0,s.v1),pos=o.geometry.attributes.position,base=pos.array.slice(),nr=o.geometry.attributes.normal,nb=nr.array.slice(),c=all.find(q=>q.ref===s.ref),px=(c.x-128)/16,pz=(c.y-80)/16,e=exitDir(c),ax=e.dz,az=-e.dx;o.frustumCulled=false;let last=0;
  plugs[s.ref]={group:g,pull(k){k=max(0,min(1,+k||0));if(k===last)return;last=k;const lift=ss(0,.75,k)*1.25+k*.15,fw=ss(.35,1,k)*.95,an=ss(.3,1,k)*.5,ca=cos(an),sa=sin(an),py=.35,a=pos.array,n=nr.array;for(let i=0;i<wt.length;i++){const w=wt[i],j=i*3;if(!w)continue;const x=base[j]-px,y=base[j+1]-py,z=base[j+2]-pz,u=x*e.dx+z*e.dz;/* rotate in the exit plane */const u2=u*ca+y*sa,y2=y*ca-u*sa,du=u2-u+fw,dy=y2-y+lift;a[j]=base[j]+w*du*e.dx;a[j+1]=base[j+1]+w*dy;a[j+2]=base[j+2]+w*du*e.dz;
    const nu=nb[j]*e.dx+nb[j+2]*e.dz,ny=nb[j+1],b=an*w,cb2=cos(b),sb=sin(b),d=nu*cb2+ny*sb-nu;n[j]=nb[j]+d*e.dx;n[j+1]=ny*cb2-nu*sb;n[j+2]=nb[j+2]+d*e.dz;}pos.needsUpdate=true;nr.needsUpdate=true;}};continue;}
 group.add(o);}

/* seven segment display: one mesh with every segment, the index holds the lit ones */
let setSeg=()=>{};
if(Object.keys(segTris).length){const p=[],nn=[],r={};for(const k in segTris){const q=segTris[k][0];r[k]=[p.length/3,q.length];const a=q[0],b=q[1],c=q[2];for(const v of q){p.push(v[0]/16,.05+v[1]/16,v[2]/16);nn.push(0,1,0);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));const ix=new THREE.BufferAttribute(new Uint16Array(300),1);g.setIndex(ix);g.setDrawRange(0,0);
 const m=new THREE.MeshStandardMaterial({color:0x200202,roughness:1,envMapIntensity:.2,emissive:new THREE.Color(0xff0503).convertSRGBToLinear(),emissiveIntensity:1.1});m.name='segments';segMesh=new THREE.Mesh(g,m);segMesh.userData.ref='DS1';segMesh.name='DS1_lit';segMesh.frustumCulled=false;group.add(segMesh);let was=null;
 setSeg=t=>{t=String(t===undefined||t===null?'':t);if(t===was)return;was=t;const ch=[];for(const x of t){if(x==='.'&&ch.length)ch[ch.length-1]+='.';else ch.push(x);}while(ch.length<2)ch.unshift(' ');let n=0;for(let i=0;i<2;i++){const s=ch[ch.length-2+i],on=(CH[s[0]]!==undefined?CH[s[0]]:CH[s[0].toUpperCase()]||CH[s[0].toLowerCase()]||'')+(s[1]?'p':'');for(const k of on){const q=r[i+k];if(q)for(let j=1;j<q[1]-1;j++){ix.array[n++]=q[0];ix.array[n++]=q[0]+j+1;ix.array[n++]=q[0]+j;}}}g.setDrawRange(0,n);ix.needsUpdate=true;};}
setSeg('--');
const stats={tris,meshes:group.children.length,verts:nv,atlasFill:atlasPx/(AW*AH),atlasFull,ms:(root.performance?performance.now():0)-t0,unknown};
if(unknown.length)console.warn('LW8Parts: no body for',unknown.join(' '));
return{group,refs,plugs,led,seg:setSeg,setTemp:null,stats,materials:{body,glass,segments:segMesh&&segMesh.material},textures:{map:mapC,orm:mapO,bump:mapB},height:{w:HW,h:HD,data:hm}};
}
})();
