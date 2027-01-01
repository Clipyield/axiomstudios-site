/* LW-8 control board: physics of the outdoor unit inverter, refrigerant cycle, water loop, house and controller firmware.
   One dependency-free file for browser and node. window.LW8Sim.create() -> {advance, cmd, s, scope}. Deterministic.
   Units inside: °C, bar, kg/s, kJ, kW for the refrigerant side; V, A, W for the electrical side. */
(function(root){
'use strict';
const PI=Math.PI,TAU=2*PI,exp=Math.exp,log=Math.log,sqrt=Math.sqrt,sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max,abs=Math.abs,pow=Math.pow;
const cl=(x,a,b)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
/* ------------------------------------------------ propane (R290): polynomial fits to reference data, -40..70 °C
   psat 0.05 %, vapour density 0.06 %, enthalpies 0.27 kJ/kg, isentropic work 0.5 % (max. errors) */
const tl=t=>cl(t,-45,78);
const psat=t=>{t=tl(t);return exp(1.55716+t*(.0305345+t*(-.000119855+t*(5.33133e-7-t*1.56406e-9))))};
const rhog=t=>{t=tl(t);return exp(2.33698+t*(.0295049+t*(-9.09604e-5+t*(5.69079e-7+t*(-1.68434e-9+t*2.71812e-11)))))};
const hg=t=>{t=tl(t);return 374.804+t*(1.10137+t*(-.00171587+t*(-1.69902e-5-t*2.92702e-7)))};
const hl=t=>{t=tl(t);return .03855+t*(2.50187+t*(.00353007+t*(1.36828e-5+t*1.84485e-7)))};
const rhol=t=>{t=tl(t);return 528.617-t*(1.32872+t*(.00339447+t*4.16679e-5))};
const dTsh=(tc,dh)=>dh<=0?dh*.1:min(95,dh*(.57572+tc*(-.0024635-1.4199e-5*tc)+dh*(-.00021924+tc*(5.6796e-6+3.2716e-8*tc)))); // K above saturation for dh kJ/kg
const ws=t=>{const p=t<0?6.112*exp(22.46*t/(272.62+t)):6.112*exp(17.62*t/(243.12+t));return .622*p/(1013-p)}; // humidity ratio at saturation
/* ------------------------------------------------ parameters */
const P={
 Vd:38.0e-6,                                  // twin rotary displacement m³/rev
 pp:3,psi:.105,Rs:.85,Ld:.0068,Lq:.0094,      // PMSM: pole pairs, flux Vs (peak), ohm, H, H
 C:3*680e-6,Rb:93.4e3,Rpre:47,Rsh:.02,Rs4:.005, // DC link F, bleeder ohm (2 x 200 k parallel to the 1.41 M sense divider), precharge, shunts inverter/PFC
 fsw:5000,tdead:2e-6,fpfc:20000,Lpfc:1e-3,    // inverter, PFC
 Ls:.45e-3,Rl:.3,Cx:4.4e-6,Rx:204e3,                   // mains + filter leakage inductance, line resistance, X capacitors and their discharge 3 x 68 k
 mcp:1.61,Cw1:30,Cw2:600,UAr:.29,             // water 0.385 kg/s: kW/K; hot side kJ/K; loop 110 l + radiators kJ/K; radiators kW/K
 Cr:6100,Cm:36000,Hrm:1.0,Hro:.13,Hmo:.03,    // house kJ/K, kW/K
 Kv:6.6e-4,UAs:.0018,fmax:2.4,rdf:1.17                // valve, compressor shell loss kW/K, ice mass for frost=1 in kg, defrost threshold
};
const NTC=[10,10,10,50,10],REF=['X31','X32','X33','X34','X35'],B=3950,T25=298.15;
const rNtc=(t,i)=>NTC[i]*exp(B*(1/(t+273.15)-1/T25)),tNtc=(r,i)=>1/(1/T25+log(r/NTC[i])/B)-273.15;
/* ------------------------------------------------ compressor: volumetric + isentropic efficiency of a small twin rotary */
function comp(Te,Tc,SH,rps,o){
 const pe=psat(Te),pc=psat(Tc);o.pe=pe;o.pc=pc;
 const r1=rhog(Te)/(1+SH*(.00532522+1.516e-5*Te-6.688e-6*SH)),pi=max(1,pc/pe);
 const ev=cl(.978-.0125*(pi-1)-1.0*sqrt(pi-1)/max(8,rps),.3,1),n=1.0679-.0011635*Te-.0006535*Tc+.00040327*SH-6.4268e-6*Te*Tc-1.1086e-7*Tc*Tc;
 const wis=n/(n-1)*pe*100/r1*(pow(pi,(n-1)/n)-1); // kJ/kg
 const ei=cl(.732-(pi>2.9?.019*(pi-2.9):.07*(2.9-pi))-.0007*max(0,rps-55)-.0012*max(0,40-rps),.35,.85);
 o.m=P.Vd*rps*r1*ev;o.w=wis/ei;o.h1=hg(Te)+(1.741+.00785*Te+.00101*SH)*SH;
 o.Ti=rps>.5?o.m*o.w*1000/(TAU*rps):0;o.Tf=rps>0?.09+.0019*rps:0;o.T=o.Ti+o.Tf;return o}
/* ------------------------------------------------ permanent magnet motor, field oriented: max. torque per ampere, then field weakening */
function motor(T,rps,Vdc,o){
 const we=TAU*rps*P.pp,dL=P.Lq-P.Ld,vmax=Vdc/sqrt(3)*.985,k=1.5*P.pp;let id=0,iq=T/(k*P.psi);
 for(let i=0;i<3;i++){id=(P.psi-sqrt(P.psi*P.psi+4*dL*dL*iq*iq))/(2*dL);iq=T/(k*(P.psi-dL*id))}
 const v2=d=>{iq=T/(k*(P.psi-dL*d));const a=P.Rs*d-we*P.Lq*iq,b=P.Rs*iq+we*(P.psi+P.Ld*d);return a*a+b*b};
 let u=v2(id);o.fw=false;
 if(u>vmax*vmax){o.fw=true;let a=-14,b=id;for(let i=0;i<14;i++){const c=(a+b)/2;if(v2(c)>vmax*vmax)b=c;else a=c}id=a;u=v2(id)}
 o.id=id;o.iq=iq;o.Ip=sqrt(id*id+iq*iq);o.Vp=min(sqrt(u),Vdc/sqrt(3));o.fe=rps*P.pp;
 o.Pcu=1.5*P.Rs*o.Ip*o.Ip;o.Pfe=.0105*pow(o.fe,1.5);o.Psh=T*TAU*rps;o.Pm=o.Psh+o.Pcu+o.Pfe;
 o.cosphi=o.Ip*o.Vp>1?cl(o.Pm/(1.5*o.Ip*o.Vp),0,1):0;return o}
/* ------------------------------------------------ capacitor-input rectifier without PFC, integrated over mains half cycles */
function rect(Pl,Vac,v,cyc,ui,uv){
 const L=P.Ls+P.Lpfc,R=P.Rl+.1,Vp=Vac*sqrt(2),N=400,h=.01/N;let i=0,sv=0,si=0,sp=0,lo=1e9,hi=0;v=v||Vp-3;
 for(let c=0;c<cyc;c++)for(let j=0;j<N;j++){
  const e=Vp*sin(PI*(j+.5)/N);i=max(0,i+h*(e-1.6-R*i-v)/L);v+=h*(i-Pl/v)/P.C;
  if(c===cyc-1){sv+=v;si+=i*i;sp+=i*e;if(v<lo)lo=v;if(v>hi)hi=v;if(ui){ui[j]=i;uv[j]=v}}}
 return{V:sv/N,pp:hi-lo,I:sqrt(si/N),P:sp/N,v}}
const RP=[4,10,25,60,120,220,360,550,800,1200,2000],RT=RP.map(p=>rect(p,230,0,24));
function rtab(p){p=cl(p,4,2000);let i=0;while(i<RP.length-2&&p>RP[i+1])i++;const f=log(p/RP[i])/log(RP[i+1]/RP[i]),a=RT[i],b=RT[i+1];return{V:a.V+(b.V-a.V)*f,pp:a.pp+(b.pp-a.pp)*f,I:a.I*pow(b.I/a.I,f)}}
/* space vector PWM: duty cycles of the three legs */
function duty(Vp,th,Vdc,d){const a=Vp*sin(th),b=Vp*sin(th-TAU/3),c=Vp*sin(th+TAU/3),z=(max(a,b,c)+min(a,b,c))/2;d[0]=cl(.5+(a-z)/Vdc,0,1);d[1]=cl(.5+(b-z)/Vdc,0,1);d[2]=cl(.5+(c-z)/Vdc,0,1);return d}

const ROT=['U1','Tj','Q1','D1','BR1','HS1','C1','C2','C3','L1','T1','U3','U5','U2','R1','R5','R6','R7','R8','RS1','RS2','RS3','RS4','F1','K1','K2','K3','K4','U6','J1','J2','J3','X1','amb'];
/* ================================================================================================ */
function create(opt){
opt=opt||{};
const bench=opt.bench||null,fixT=bench?bench.To:opt.To;           // test rig: fixed weather, water temperature, speed
const s={ntc:[0,1,2,3,4].map(()=>({T:0,R:0,V:0,adc:0,ok:true})),temp:{},loss:{},P:{},led:[0,0,0],cable:[true,true,true,true,true]};
const c={pe:4,pc:12,m:.008,w:60,h1:370,Ti:3,Tf:.1,T:3},mo={id:0,iq:0,Ip:0,Vp:0,fe:0,fw:false,Pcu:0,Pfe:0,Psh:0,Pm:0,cosphi:0},log_=[];let seed=12345,x=null;
const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},nz=()=>rnd()+rnd()+rnd()-1.5;
const ev=k=>{log_.push([Math.round(x.t*10)/10,k]);if(log_.length>200)log_.shift()};
/* ------------------------------------------------ weather */
function weather(h){
 const H=x.t/3600+6,k=x.cold>=0?sm((x.t-x.cold)/7200)*(1-sm((x.t-x.cold-43200)/10800)):0;
 if(x.cold>=0&&x.t-x.cold>54000)x.cold=-1;
 if(fixT!==undefined){x.To=fixT-k*(fixT+14);x.rh=bench&&bench.rh||opt.rh||.87;x.sun=0}
 else{const b=.3+2.3*sin((H-9)/24*TAU)+.8*sin(H/17+.6);x.To=b*(1-.75*k)-14*k;x.rh=.88-.07*sin((H-9)/24*TAU)-.05*k;
  const q=H%24;x.sun=q>8&&q<17?2.4*sin((q-8)/9*PI)*cl(.5+.3*sin(H/5.3)+.2*sin(H/2.1),0,1):0}
 x.k=k;if(x.win>0){x.win-=h;if(x.win<=0){x.win=0;ev('window closed')}}
 if(!x.mains)x.Vx*=exp(-h/(P.Rx*P.Cx));
 x.Vac=x.mains?230+2.4*sin(x.t/137)+1.1*sin(x.t/43+1)+.3*sin(x.t/7.3):0}
/* ------------------------------------------------ DC link, auxiliary supply, MCU power */
function supply(h){
 const n=(x.K1?1:0)+((x.K2?1:0)+(x.K3?1:0)+(x.K4?1:0))*.45,seg=x.mcu?.08:0;
 x.I5=x.mcu?.075+seg:.02;x.Paux=x.fb?(12.1*(x.I5+.2)+.9*n+(x.moving?4.6:0)+.7)/.8+.6:0;  // flyback input power incl. indoor panel on the bus
 const Pl=(x.fb?x.Paux+2.2:0)+(x.fan>5?x.Pfan-2.2:0)+(x.Pinv||0);                        // everything that hangs on the DC link
 x.Pdc=Pl;const Vp=x.Vac*sqrt(2);let V=x.V;
 const drain=()=>{V=sqrt(max(0,V*V-2*Pl*h/P.C))*exp(-h/(P.Rb*P.C))};
 if(!x.mains)drain();
 else if(!x.K1){const k=max(1,Math.ceil(h/2.5e-4)),d=h/k;for(let j=0;j<k;j++){x.mph=(x.mph+d*50)%1;const i=max(0,(Vp*abs(sin(TAU*x.mph))-1.6-V)/P.Rpre);V+=d*(i-Pl/max(V,20)-V/P.Rb)/P.C;x.ER+=i*i*P.Rpre*d;x.T.R1+=i*i*P.Rpre*d/9.5;if(V<0)V=0}}
 else{const r=rtab(x.Prect||10);x.Vrt=r.V*x.Vac/230;if(x.pfc)V+=(380-V)*(1-exp(-h/.1));else if(V>x.Vrt+.5){drain();if(V<x.Vrt)V=x.Vrt}else V+=(x.Vrt-V)*(1-exp(-h/.03))}
 x.V=V;
 if(!x.fb&&V>80)x.fb=true;if(x.fb&&V<70){x.fb=false;ev('supply off')}
 const k=x.fb?1-exp(-h/.012):1-exp(-h/.15);x.V15+=((x.fb?15.05:0)-x.V15)*k;x.V12+=((x.fb?12.12-.05*n:0)-x.V12)*k;x.V5=min(5.01,max(0,x.V12-1.1));
 if(x.V5<4.2){if(x.mcu){x.mcu=false;ev('mcu off')}x.boot=0;x.mode='boot';x.homed=false;K('K1',0);K('K2',0);K('K3',0);K('K4',0);x.vsp=0;x.moving=false}
 else if(!x.mcu){x.boot+=h;if(x.boot>.8){x.mcu=true;x.tup=0;x.mode='pre';x.off=0;x.age.fill(0);ev('mcu on')}}
 else x.tup+=h}
function K(k,v){v=!!v;if(x[k]!==v){x[k]=v;ev(k+(v?' on':' off'))}}
/* ------------------------------------------------ controller firmware */
const go=(m,a)=>{x.mode=m;x.tm=0;if(a)ev(a)};
function stopComp(why){x.rps=0;x.rset=0;x.off=0;x.cur=0;x.pfc=false;x.tdf=x.tfr=x.dfx=0;x.rf0=1.1;ev('compressor off '+(why||''))}
const clean=n=>{const a=1.45*n/850;return a*(1-exp(-2.6*sqrt(n/850)/a))};         // clean coil conductance kW/K at fan speed n
function control(h){
 x.tm+=h;if(!x.mcu)return;
 /* sensors as the firmware sees them: only valid samples are stored, jumps (plug just being pulled) must last 1 s */
 let miss=-1,nm=0;for(let i=0;i<5;i++){if(x.adc[i]<4000&&x.adc[i]>40){const v=tNtc(10*x.adc[i]/(4095-x.adc[i]),i);if(abs(v-x.mv[i])<6||x.jump[i]>1){x.mv[i]=v;x.age[i]=0;x.seen[i]=true;x.jump[i]=0}else x.jump[i]+=h}else{x.jump[i]=0;x.age[i]+=h;if(x.age[i]>1.5){nm++;if(miss<0)miss=i}}}
 const has=i=>x.seen[i]&&x.age[i]<[1800,600,20,20,20][i],To=has(0)?x.mv[0]:0,Tw=has(2)?x.mv[2]:null;
 const safe=(x.age[2]>20&&x.age[3]>20)||(x.age[0]>1.5&&x.age[1]>1.5&&x.age[2]>1.5);   // no protection or no information left
 if(!x.trip){if(x.T.HS1>95)x.trip='E6';else if(x.mv[3]>118&&has(3))x.trip='E7'}
 else if((x.trip==='E6'?x.T.HS1<60:x.mv[3]<80)&&x.off>600){x.trip='';ev('trip reset')}
 x.err=x.trip||(miss>=0?'E'+(miss+1):'');x.ref=x.trip==='E6'?'U1':x.trip==='E7'?'X4':miss>=0?REF[miss]:'';
 if(x.err!==x.errOld){ev(x.err?'error '+x.err:'error cleared');x.errOld=x.err}
 x.Tof+=(To-x.Tof)*(1-exp(-h/2400));
 /* heating curve with room influence */
 let set=19.7+.6*(21-x.Tof);if(has(1)){const e=21-x.mv[1];x.ri=cl(x.ri+e*h/12000,-2.5,2.5);set+=3.5*e+x.ri}
 x.set=set=cl(set,20,50);
 const qv=P.Vd*rhog((has(0)?x.mv[0]:x.Tof)-5)*.9*345;              // kW per rps, firmware estimate
 if(has(2))x.Twh=x.mv[2];else x.Twh+=(21+3.5*qv*x.rps-x.Twh)*h/2000;      // replacement value for a missing flow sensor
 const run=x.rps>0,cold=x.mode!=='idle'&&x.mode!=='fault';
 if(!x.mains){if(run&&x.tm0>.03)stopComp('mains lost');x.tm0+=h;if(!x.rps)x.off+=h;
  if(x.tm0>.03){K('K1',0);K('K2',0);K('K3',0);K('K4',0);x.vsp=0;if(x.mode!=='pre')go('pre')}return}
 x.tm0=0;if(!run)x.off+=h;
 if((x.trip||safe)&&x.mode!=='fault'&&x.mode!=='pre'&&x.mode!=='home'){if(run)stopComp('fault');K('K2',0);x.vsp=0;go('fault')}
 /* expansion valve motor: 40 half steps per second */
 if(x.home>0){x.acc+=40*h;const n=Math.floor(x.acc);x.acc-=n;x.home-=n;x.eev=max(0,x.eev-n);burst(-1);if(x.home<=0){x.home=0;x.homed=true;x.eevT=180;ev('valve homed')}}
 else if(x.homed&&x.eev!==x.eevT){x.acc+=40*h;const n=min(Math.floor(x.acc),abs(x.eevT-x.eev));x.acc-=Math.floor(x.acc);const d=x.eevT>x.eev?1:-1;if(!x.moving)x.eev0=x.eev;if(n){x.eev+=d*n;burst(d)}else x.moving=true}
 else{x.moving=false;x.acc=0}
 const Tgas=has(3)?x.mv[3]:null;
 let lim=110,why='';const L=(v,w)=>{if(v<lim){lim=v;why=w}};
 if(x.T.HS1>80)L(110-(x.T.HS1-80)*5.5,'heatsink');if(Tgas>104)L(110-(Tgas-104)*6,'hotgas');if(x.Iac>14.5)L(x.rps-1,'current');if(Tw>54)L(20,'flow');
 if(!has(2)||!has(3)||!has(4))L(60,'sensor');
 const e=Tw===null?0:set-Tw,ff=(set-21)/3.76/qv;
 switch(x.mode){
 case'pre':K('K4',0);if(x.V>.9*sqrt(2)*x.Vac&&x.tup>.25){K('K1',1);if(!x.homed){x.home=520;x.acc=0;go('home')}else go('idle')}break;
 case'home':if(x.homed&&x.eev===x.eevT)go('idle');break;
 case'fault':x.vsp=0;if(!x.trip&&!safe)go('idle');break;
 case'idle':{x.vsp=0;const want=bench?true:(Tw===null?set>24:Tw<set-2)&&!(has(1)&&x.mv[1]>22.3)&&x.Tof<17;
  K('K4',want||x.off<600||x.Tr<21.6);x.want=want;x.rest=max(0,180-x.off);
  if(want&&x.rest<=8){x.eevT=180;go('prefan','fan start')}break}
 case'prefan':x.vsp=volt(480);K('K4',1);x.rest=max(0,180-x.off);if(x.tm>6&&x.rest<=0&&x.fan>350){go('align','compressor start');x.cur=7}break;
 case'align':if(x.tm>.8)go('ramp');break;
 case'ramp':x.rps=min(20,x.rps+8*h);if(x.rps>=20){x.cur=0;go('hold')}break;
 case'hold':x.rset=20;if(x.tm>40){x.I=cl(28-ff-4*e,-30,30);go('run','heating')}break;
 case'run':{
  const uraw=ff+4*e+x.I,u=bench&&bench.rps?bench.rps:cl(uraw,20,lim);if(Tw!==null&&!(uraw>lim&&e>0)&&!(uraw<20&&e<0))x.I=cl(x.I+4*e*h/900,-45,45);
  x.rset=min(u,lim);if(!bench&&((Tw===null?ff<14:x.rps<20.5&&e<-2.5)||(has(1)&&x.mv[1]>22.6))){stopComp('demand met');x.eevT=180;go('idle');break}
  x.tdf+=h;if(x.age[4]<20&&x.mv[4]<-1)x.tfr+=h;if(needDf(To,h))go('dfIn','defrost start');break}
 case'dfIn':x.rset=25;x.tde=0;if(x.rps<=26&&x.tm>10||x.tm>40){K('K2',1);K('K3',1);x.vsp=0;x.eevO=x.eev;x.eevT=330;swap();go('df')}break;
 case'df':{x.rset=min(50,lim);const Tv=has(4)?x.mv[4]:null;if((Tv!==null&&Tv>12&&x.tm>40)||(Tv===null&&x.tm>270)||x.tm>540||(Tw!==null&&Tw<9)){go('dfOut')}break}
 case'dfOut':x.rset=25;if(x.K2&&x.rps<=26&&x.tm>25){x.tde=x.tm;K('K2',0);swap();x.vsp=volt(850);x.eevT=x.eevO;x.tv=0}if(!x.K2&&x.tm>x.tde+30){x.tdf=x.tfr=x.dfx=0;x.hp=600;go('run','defrost end')}break}
 if(x.hp>0){x.hp-=h;if(x.hp<=0&&x.mode!=='df')K('K3',0)}
 x.lim=x.rps>=lim-1.5?why:'';
 if(x.mode==='hold'||x.mode==='run'||x.mode==='dfIn'||x.mode==='df'||x.mode==='dfOut'){const d=x.rset-x.rps,v=x.mode==='run'||x.mode==='hold'?1.5:3.5;x.rps+=cl(d,-v*1.4*h,v*h)}
 if(x.mode==='run'||x.mode==='hold'||x.mode==='ramp')x.vsp=volt(fanN(x.rps));
 /* expansion valve: feed-forward from speed and pressures, trimmed by the hot gas temperature, every 10 s */
 if(x.mode==='run'||x.mode==='hold'){x.tv+=h;if(x.tv>=10){x.tv=0;valve(has,has(0)?To:has(4)?x.mv[4]+3.5:To)}}
 if(x.pfc){if(x.Prect<560)x.pfc=false}else if(x.Prect>680&&x.rps>=18){x.pfc=true}}
const fanN=r=>cl(340+9*(r-20),340,850),volt=n=>n<60?0:1.3+n/900*4.7;
const burst=d=>{x.moving=true;x.dir=d};
function swap(){const a=(x.Te+x.Tc)/2;x.Te=(x.Te+a)/2;x.Tc=(x.Tc+a)/2}
const est={};
function valve(has,To){
 x.dg+=((x.mv[3]-x.g1)/10-x.dg)*.25;x.g1=x.mv[3];
 const r=x.rps,n=fanN(r),Tci=x.Twh+1.2,qe=P.Vd*r*rhog(To-6)*.9*265,dc=qe/clean(n),Tm=has(4)?x.mv[4]-.6:To-1.1*dc,sh=cl(.3+.55*dc,1.5,4.5);
 x.kf+=(cl((To-Tm)/dc,.8,2)-x.kf)*.02;comp(To-dc*x.kf,Tci,sh,r,est);const ff=est.m/(P.Kv*1.05*sqrt(rhol(Tci-3)*max(.5,est.pc-est.pe)))*480+12;
 if(has(3)&&has(2)&&x.mode==='run'&&x.tm>150){comp(Tm,Tci,sh,r,est); // expected hot gas temperature at the wanted superheat
  const mot=est.Tf*TAU*r/1000+(mo.Pcu+mo.Pfe)/1000-P.UAs*(Tci+9-To),tg=Tci+dTsh(Tci,est.h1+est.w+mot/max(.002,est.m)-hg(Tci)),e=cl(x.mv[3]+.8*6.2/(2.03*max(.003,est.m))*x.dg-tg,-12,12); // the heavy shell warms slowly: look ahead with its time constant
  x.tg=tg;x.trim=cl(x.trim+.06*e+.6*(e-x.eo),-.35*ff-10,.5*ff+10);x.eo=e}
 else if(!has(3)||!has(2))x.trim*=.9;
 x.eevT=Math.round(cl(ff+x.trim,20,480))}
/* demand defrost: compares the measured coil temperature difference with the clean coil */
function needDf(To,h){
 if(bench&&!bench.frost)return false;if(To>8)return false;
 if(max(x.age[0],x.age[2],x.age[3],x.age[4])>20)return x.age[4]>20?x.tdf>5400&&To<2:x.tfr>5400; // sensor missing: by the clock
 const Tv=x.mv[4];const rc=1.06*(.885-.0133*To); // works data of the clean coil, upper limit for the learned reference
 if(x.tdf<400)x.rf0=rc;if(Tv>-1||x.tdf<400){x.dfx=0;return false}
 const Te=Tv-.6,qe=P.Vd*x.rps*rhog(Te)*.9*(hg(Te)-hl(x.Twh-2)),r=clean(max(200,x.fan))*(To-Te)/qe;x.rfr+=(r-x.rfr)*(1-exp(-h/240));
 if(x.tdf<2100){if(x.tdf>900)x.rf0=min(rc,x.rf0+(x.rfr-x.rf0)*h/400);x.dfx=0;return false} // learn the clean coil first
 x.dfx=x.rfr>P.rdf*x.rf0?x.dfx+h:max(0,x.dfx-h);return x.dfx>90||x.tfr>6600&&To<.5&&x.rfr>1.1*x.rf0} // time limit only with a measurable loss: a dry coil stays alone
/* ------------------------------------------------ fan, refrigerant cycle, compressor shell */
function plant(h){
 const nset=x.V>200&&x.V15>12&&x.vsp>1.5?(x.vsp-1.3)/4.7*900:0;x.fan+=(nset-x.fan)*(1-exp(-h/(nset>x.fan?2.2:5)));if(x.fan<4&&!nset)x.fan=0;
 const fr=x.fr,f=min(1,fr),n=x.fan;x.Pfan=n>5||x.fb?2.2+68*pow(n/850,3)*(1+.35*f):0;
 const on=x.rps>.5,r=x.rps,df=x.K2;
 const Ca=max(.02,1.45*n/850*(1-.72*pow(f,1.15))),G=Ca*(1-exp(-2.6*sqrt(max(.01,n/850))*(1-.35*f)/Ca));
 const wa=x.rh*ws(x.To);let mw=Ca/1.006*.88*max(0,wa-ws(x.Tk));if(df||!on&&x.Tk>x.To-1)mw=0;
 x.G=G;
 if(!on){const a=1-exp(-h/90);x.Te+=(x.To-x.Te)*a;x.Tc+=(x.Te-x.Tc)*(1-exp(-h/60));x.ph+=(1-x.ph)*(1-exp(-h/120));x.SH=0;c.m=0;c.T=0;c.Ti=0;c.Tf=0;c.w=0;c.pe=psat(x.Te);c.pc=psat(x.Tc);x.Qw=0;x.Qe=0;x.Tk+=(x.To-x.Tk)*(1-exp(-h*(.03+G)/12));x.Ts+=(x.To+6-x.Ts)*(1-exp(-h/3400));x.Tg=x.Ts}
 else{
  const src=df?x.Tret:x.To,GL=df?.42:G,ql=df?0:mw*(x.Tk<0?2835:2501),cp=1.75,mm=max(.0008,c.m||.004);
  x.SH=max(0,(src-x.Te))*(1-exp(-(df?.12:.5)*(1-x.ph)/(mm*cp)));
  comp(x.Te,x.Tc,x.SH,r,c);const m=c.m,sub=cl(.5*(x.Tc-(df?x.Tk:x.Tret)),0,6),h3=hl(x.Tc-sub),hge=hg(x.Te),hle=hl(x.Te);
  const mv=x.eev>12&&c.pc>c.pe?P.Kv*(x.eev-12)/480*sqrt(rhol(x.Tc-sub)*(c.pc-c.pe)):0;x.mv_=mv;
  const Q2=x.ph*(GL*(src-x.Te)+ql),fe=Q2+mv*(h3-hle)-m*(hge-hle);
  x.ph=cl(x.ph+h*(mv*(hge-h3)-Q2)/66,.05,1);x.Te+=h*fe/(5+h*(x.ph*GL+.031*m*(hge-hle)));x.Te=cl(x.Te,-44,src+2);
  x.Qe=Q2+m*(c.h1-hge);
  /* hermetic shell on hot gas side: motor losses heat the shell, gas exchanges heat with it */
  const Pls=((mo.Pcu||0)+(mo.Pfe||0))/1000+c.Tf*TAU*r/1000,hi=c.h1+c.w,hgc=hg(x.Tc),T2=x.Tc+dTsh(x.Tc,hi-hgc),UA=m*2.25*.9,Tsn=(x.Ts*6.2/h+UA*T2+Pls+P.UAs*(x.To+6))/(6.2/h+UA+P.UAs);
  const Qs=UA*(T2-Tsn);x.Ts=Tsn;const ho=hi-Qs/max(m,1e-5);x.Tg=m>1e-4?max(x.Tc,T2-.9*(T2-Tsn)):Tsn;x.Qsh=P.UAs*(Tsn-x.To-6);
  const qh=m*(ho-h3);
  if(!df){const Gw=(x.K4?P.mcp:.05)*(1-exp(-2.9/(x.K4?P.mcp:.05)));x.Tc+=h*(qh-Gw*(x.Tc-x.Tret))/(6+h*(Gw+2.9*m));x.Qw=Gw*(x.Tc-x.Tret);x.Tk+=(x.Te+.25*(x.To-x.Te)-x.Tk)*(1-exp(-h/10))}
  else{const gk=1.5;x.Tc+=h*(qh-gk*(x.Tc-x.Tk))/(6+h*(gk+2.9*m));const q=gk*(x.Tc-x.Tk),ml=x.Tk>0&&fr>0?1.0*min(1,fr*5):0;
   const qm=ml*max(0,x.Tk);x.Tk+=h*(q-qm-.13*(x.Tk-x.To))/(14+h*(ml+.13));x.fr=max(0,x.fr-qm*h/334/P.fmax);x.Qw=-x.Qe}
  x.Tc=cl(x.Tc,x.Te-2,76)}
 if(x.Tk<-.3&&!df){if(!bench||bench.frost)x.fr=min(1.25,x.fr+mw*h/P.fmax)}else if(!df&&x.fr>0&&x.To>.5)x.fr=max(0,x.fr-h*.02*(x.To)/334/P.fmax*4);
 /* electrical machine */
 if(on||x.cur>0){motor(max(0,c.T||0),r,max(60,x.V),mo);if(x.cur>mo.Ip){mo.Ip=x.cur;mo.Pcu=1.5*P.Rs*x.cur*x.cur;mo.Pm=mo.Psh+mo.Pcu+mo.Pfe;mo.Vp=max(mo.Vp,P.Rs*x.cur);mo.cosphi=cl(mo.Pm/(1.5*mo.Ip*mo.Vp),0,1)}}
 else{mo.Ip=mo.Vp=mo.fe=mo.Pcu=mo.Pfe=mo.Psh=mo.Pm=mo.cosphi=0;mo.fw=false}}
/* ------------------------------------------------ water loop and house */
function house(h){
 const mc=x.K4?P.mcp:.004,H=x.t/3600+6;
 x.Tw=(x.Tw*P.Cw1/h+mc*x.Tret+x.Qw)/(P.Cw1/h+mc);const Qr=x.K4?P.UAr*((x.Tw+x.Tret)/2-x.Tr):.04*(x.Tret-x.Tr);x.Qr=Qr;
 x.Tret+=h*(mc*(x.Tw-x.Tret)-Qr)/P.Cw2;if(bench)x.Tret+=(bench.Tw-x.Tw)*(1-exp(-h/20));
 if(bench){x.Tr=21;x.Tm=21;return}
 const gain=opt.To!==undefined?.35:.35+.12*sin((H-13)/24*TAU);
 x.Tr+=h*(Qr+gain+.6*x.sun-P.Hrm*(x.Tr-x.Tm)-(P.Hro+(x.win>0?.14:0))*(x.Tr-x.To))/P.Cr;
 x.Tm+=h*(P.Hrm*(x.Tr-x.Tm)+.4*x.sun-P.Hmo*(x.Tm-x.To))/P.Cm}
/* ------------------------------------------------ losses, mains side, thermal network */
function power(h){
 const l=s.loss,Ip=mo.Ip,V=x.V,M=V>50?cl(2*mo.Vp/V,0,1.155):0,a=M*mo.cosphi/8,b=M*mo.cosphi/(3*PI);
 const run=Ip>0,T=x.T,kT=1+.0025*(T.Tj-25);
 l.U1=run?6*(.85*Ip*(1/TAU+a)+.035*Ip*Ip*(.125+b)+.9*Ip*max(0,1/TAU-a)+.025*Ip*Ip*max(0,.125-b)+P.fsw*1.7e-3*Ip/PI/30*(V/300)*kT)+1.6:x.fb?.4:0;
 l.RS1=l.RS2=l.RS3=P.Rsh*Ip*Ip/4;l.R5=l.R6=l.R7=l.R8=V*V/4e5;
 const Id=run?(mo.Pm+l.U1)/max(V,60):0,Ih=Ip*.38;           // DC link: mean current and switching frequency ripple current of the inverter
 x.Pinv=mo.Pm+l.U1+3*l.RS1;const Pdc=x.Pdc=(x.fb?x.Paux:0)+x.Pfan+x.Pinv+V*V/P.Rb;
 if(x.mains&&x.K1){
  const I=x.Irec,A=min(1,x.Vac*sqrt(2)/380),pk=I*sqrt(2);
  if(x.pfc){const sa=pk*(2/PI-A/2),sr=pk*pk*max(0,.5-4*A/(3*PI)),da=Pdc/380,dr=pk*pk*4*A/(3*PI);
   l.Q1=.95*sa+.03*sr+P.fpfc*1.15e-3*(pk*2/PI)/30*.95;l.D1=.85*da+.03*dr;x.Ic=sqrt(Id*Id/2+.25*max(0,dr-da*da-Id*Id/2)+Ih*Ih*.5)/3}
  else{l.Q1=0;l.D1=.8*Pdc/max(V,100)+.03*I*I;x.Ic=sqrt(max(0,I*I-Id*Id)+Ih*Ih*.5)/3}
  l.C1=l.C2=l.C3=.13*x.Ic*x.Ic+.25*V*V/(380*380);
  const iav=x.pfc?I*.9:Pdc/max(V,100);l.BR1=2*(.72*iav+.012*I*I);l.Lp=.07*I*I+(x.pfc?2.5+.25*I:.2*I);
  l.RS4=P.Rs4*I*I;x.Prect=Pdc+l.Q1+l.D1+3*l.C1+l.BR1+l.Lp+l.RS4;
  const pac=(x.K4?38:0)+(x.K3?80:0)+(x.K2?7:0),It=x.Iac;l.RX=x.Vac*x.Vac/P.Rx;l.L1=.022*It*It+.15;l.F1=.0035*It*It;
  x.Pel=x.Prect+pac+l.L1+l.F1+l.RX;x.Ppump=x.K4?38:0;x.Ppan=x.K3?80:0;x.Pcoil=x.K2?7:0;
  let Ihh;const i1=x.Prect/x.Vac;if(x.pfc){Ihh=.11*i1+.12;x.Irec=sqrt(i1*i1+Ihh*Ihh)}else{const r=rtab(x.Prect);x.Irec=max(i1,r.I*230/x.Vac);Ihh=sqrt(max(0,x.Irec*x.Irec-i1*i1));x.pp=r.pp}
  const it=x.Pel/x.Vac,iq=x.Vac*TAU*50*P.Cx;x.Iac=sqrt(it*it+Ihh*Ihh+iq*iq);x.pf=it/x.Iac;if(x.pfc)x.pp=Pdc/(TAU*50*P.C*max(V,100))}
 else{const on=x.mains;l.Q1=0;l.D1=l.BR1=l.Lp=l.L1=l.F1=l.RS4=0;l.RX=x.Vac*x.Vac/P.Rx;l.C1=l.C2=l.C3=.1*V*V/(380*380);x.Prect=x.Ppump=x.Ppan=x.Pcoil=0;x.pp=0;
  if(on){const Vp=x.Vac*sqrt(2);let q=0,w=0;for(let j=0;j<24;j++){const u=Vp*sin(PI*(j+.5)/24),i=max(0,(u-1.6-V)/P.Rpre);q+=i*i;w+=i*u}x.Irec=sqrt(q/24);x.Pel=w/24+l.RX;const iq=x.Vac*TAU*50*P.Cx;x.Iac=sqrt(x.Irec*x.Irec+iq*iq);x.pf=x.Pel/(x.Vac*x.Iac)}
  else{x.Pel=0;x.Iac=0;x.Irec=0;x.pf=0}}
 l.T1=x.fb?.3+.06*x.Paux:0;l.U3=x.fb?.3+.05*x.Paux:0;l.U5=x.V5>1?7.1*x.I5:0;l.U2=x.mcu?.28:0;l.R1=0;
 const r1=x.mains&&!x.K1?x.Irec*x.Irec*P.Rpre:0;l.R1=r1;
 const kw=(x.K1?.9:0),kc=.0015*x.Iac*x.Iac;l.K1=x.K1?kw+kc:0;l.K2=x.K2?.42:0;l.K3=x.K3?.45:0;l.K4=x.K4?.43:0;l.U6=(x.K1?.07:0)+.03*((x.K2?1:0)+(x.K3?1:0)+(x.K4?1:0))+(x.moving?.45:0);
 /* thermal network: box air, heat sink in the fan air stream, parts */
 const box=(x.fb?x.Paux*.75:0)+l.L1+3*l.C1+V*V/P.Rb+3*l.RS1+l.F1+.5*l.K1,g=(v,y,tau)=>v+(y-v)*h/(tau+h);
 T.amb=g(T.amb,x.To+.27*(x.Ts-x.To)+.72*box,600);const am=T.amb,hs=l.U1+l.Q1+l.D1+l.BR1,Rh=1/(.48+.72*pow(x.fan/850,.7));x.Rh=Rh;
 T.HS1+=h*(hs-(T.HS1-x.To)/Rh+(am-T.HS1)*.12)/(520+h*(1/Rh+.12));const H=T.HS1;
 T.U1=g(T.U1,H+.36*l.U1,8);T.Tj=g(T.Tj,T.U1+.4*l.U1,.5);T.Q1=g(T.Q1,H+1.1*l.Q1,14);T.D1=g(T.D1,H+1.3*l.D1,14);T.BR1=g(T.BR1,H+.9*l.BR1,25);
 T.C1=g(T.C1,am+8*l.C1+.05*(H-am),1800);T.C2=g(T.C2,am+9*l.C2+.03*(H-am),1800);T.C3=g(T.C3,am+8*l.C3,1800);T.L1=g(T.L1,am+14*l.L1,480);T.T1=g(T.T1,am+22*l.T1,400);T.U3=g(T.U3,am+30*l.U3,40);T.U5=g(T.U5,am+50*l.U5,90);T.U2=g(T.U2,am+34*l.U2,30);
 T.R1=g(T.R1,am,133);T.R5=g(T.R5,am+107*l.R5,110);T.R6=g(T.R6,am+107*l.R6,110);T.R7=g(T.R7,am+110*l.R7,110);T.R8=g(T.R8,am+107*l.R8,110);T.RS1=g(T.RS1,am+42*l.RS1,12);T.RS2=g(T.RS2,am+42*l.RS2+.4,12);T.RS4=g(T.RS4,am+42*l.RS4,12);T.RS3=g(T.RS3,am+42*l.RS3,12);T.F1=g(T.F1,am+22*l.F1,60);T.K1=g(T.K1,am+16*l.K1,300);T.K2=g(T.K2,am+38*l.K2,250);T.K3=g(T.K3,am+38*l.K3,250);T.K4=g(T.K4,am+38*l.K4,250);T.U6=g(T.U6,am+45*l.U6,20);
 const j=.0006*Ip*Ip*25+.12*(T.U1-am);T.J1=g(T.J1,am+j,90);T.J2=g(T.J2,am+j,90);T.J3=g(T.J3,am+j,90);T.X1=g(T.X1,am+.0016*x.Iac*x.Iac*14,120)}
/* ------------------------------------------------ sensors: NTC, 10 k pull-up, RC filter, 12 bit */
const TAUS=[60,90,5,12,8];
function sense(h){
 const t=[x.To,x.Tr,x.Tw,x.Tg,x.rps>0&&!x.K2?x.Te+.6:x.Tk];
 for(let i=0;i<5;i++){x.st[i]+=(t[i]-x.st[i])*(1-exp(-h/TAUS[i]));const r=s.cable[i]?rNtc(x.st[i],i):1e6;x.R[i]=r;const v=5*r/(r+10);x.Vn[i]+=(v-x.Vn[i])*(1-exp(-h/.02));
  x.adc[i]=x.V5>4.2?cl(Math.round(x.Vn[i]/5*4095+(s.cable[i]?nz()*1.1:0)),0,4095):0}}
/* ------------------------------------------------ time stepping */
function hmax(){
 if(x.mains&&!x.K1)return .02;if(!x.mains&&x.V>1)return x.rps>0?.01:x.mcu||x.fb?.05:x.V>5?.5:1;
 switch(x.mode){case'home':return .1;case'align':case'ramp':return .05;case'prefan':return .25;case'dfIn':case'df':case'dfOut':return .2;case'hold':return .25;case'boot':case'pre':return .05;case'run':return x.tm<120?.25:.5}return 1}
function step(h){x.t+=h;weather(h);supply(h);control(h);plant(h);house(h);power(h);sense(h)}
function advance(dt){
 if(!(dt>0))return s;let r=min(dt,3600);x.ui+=dt>.1?1/60:dt;
 while(r>1e-9){const m=hmax(),h=r<m*1.0001?r:r<2*m?r/2:m;step(h);r-=h}
 publish();return s}
/* ------------------------------------------------ readouts */
const PH={boot:'precharge',pre:'precharge',home:'ready',prefan:'ready',idle:'wait',align:'start',ramp:'start',hold:'start',run:'heat',dfIn:'defrost',df:'defrost',dfOut:'defrost',fault:'fault'};
function publish(){
 s.t=x.t;s.clock=(x.t/3600+6)%24;s.To=x.To;s.Tr=x.Tr;s.Tw=x.Tw;s.Tret=x.Tret;s.Tgas=x.Tg;s.Te=x.Te;s.Tcond=x.Tc;s.Tev=x.rps>0&&!x.K2?x.Te+.6:x.Tk;s.SH=x.SH;s.pe=c.pe;s.pc=c.pc;
 s.phase=!x.mains?(x.mcu?'off':'dead'):!x.mcu?'precharge':PH[x.mode];s.mode=x.mode;
 s.rps=x.rps;s.rset=x.rset;s.fe=x.rps*P.pp;s.Q=x.Qw;s.Qe=x.rps>0?x.Qe:0;s.Pel=x.Pel/1000;s.cop=x.Qw>.2&&x.Pel>50?x.Qw/(x.Pel/1000):0;
 s.torque=c.T||0;s.Iph=mo.Ip/sqrt(2);s.Vph=mo.Vp/sqrt(2);s.mod=x.V>50?cl(mo.Vp/(x.V/sqrt(3)),0,1):0;s.fw=!!mo.fw;
 s.Vac=x.Vac;s.Iac=x.Iac;s.pf=x.pf;s.Vdc=x.V;s.Vrip=x.pp;s.pfc=x.pfc;s.K1=x.K1;s.K2=x.K2;s.K3=x.K3;s.K4=x.K4;
 s.fanRpm=x.fan;s.Vsp=x.vsp;s.eevStep=x.eev;s.eevTarget=x.home>0?0:x.eevT;s.eevMove=x.moving;s.frost=min(1,x.fr);s.V15=x.V15;s.V12=x.V12;s.V5=x.V5;s.mcu=x.mcu;
 const u=x.ui%1,test=x.mcu&&x.tup<1.2,al=x.ui%4>=2,er=x.err;s.err=x.mcu?er:'';s.errRef=x.mcu?x.ref:'';s.lim=x.lim;s.set=x.set;s.wait=x.mcu&&x.mains&&x.rps===0?max(0,180-x.off):0;
 const n=Math.round(x.rps),sp=x.mode==='df'||x.mode==='dfIn'||x.mode==='dfOut'?'dF':x.rps>0?(n<100?String(n).padStart(2,' '):(n<110?'A':'b')+n%10):'--';
 s.disp=!x.mcu?'  ':test?'88':er&&(al||x.mode==='fault')?er:sp;
 const st=s.phase;s.led[0]=!x.mcu?0:test||st==='heat'||st==='start'?1:st==='wait'||st==='ready'||st==='precharge'?(x.ui%2<1?.9:.05):0;s.led[1]=x.mcu&&(test||st==='defrost')?1:0;s.led[2]=x.mcu&&(test||st==='fault'||er&&u<.5)?1:0;
 for(let i=0;i<5;i++){const q=s.ntc[i];q.R=x.R[i];q.V=x.Vn[i]*min(1,x.V5/5);q.adc=x.adc[i];q.ok=s.cable[i];q.T=x.mv[i]}
 for(const k of ROT)s.temp[k]=x.T[k];
 const p=s.P;p.shaft=mo.Psh;p.motor=mo.Pcu+mo.Pfe;p.inverter=x.Pinv-mo.Pm;p.pfc=s.loss.Q1+s.loss.D1+s.loss.Lp+s.loss.RS4;p.bridge=s.loss.BR1;p.filter=s.loss.L1+s.loss.F1+s.loss.RX;p.caps=3*s.loss.C1+x.V*x.V/P.Rb;p.fan=x.Pfan;p.aux=x.fb?x.Paux:0;p.pump=x.Ppump;p.pan=x.Ppan;p.coil=x.Pcoil;p.shell=x.rps>0?x.Qsh*1000:0;
 s.stored=.5*P.C*x.V*x.V;s.win=x.win>0;s.coldOn=x.cold>=0;s.sun=x.sun;s.mains=x.mains;s.ready=st==='heat'&&x.rps>0}
/* ------------------------------------------------ complete state vector with running start values (To outside, a flow temperature) */
const fresh=(To,a)=>({T:{U1:20,Tj:20,Q1:20,D1:20,BR1:20,HS1:20,C1:20,C2:20,C3:20,L1:20,T1:20,U3:20,U5:20,U2:20,R1:20,R5:20,R6:20,R7:20,R8:20,RS1:20,RS2:20,RS3:20,RS4:20,F1:20,K1:20,K2:20,K3:20,K4:20,U6:20,J1:20,J2:20,J3:20,X1:20,amb:20},t:-1500,ui:0,cold:-1,win:0,mains:true,To,rh:.87,sun:0,Vac:230,k:0,V:380,Vx:0,K1:true,K2:false,K3:false,K4:true,fb:true,V15:15.05,V12:12.1,V5:5.01,mcu:true,boot:1,tup:99,mode:'run',tm:500,tm0:0,homed:true,home:0,acc:0,off:999,mph:.05,ER:0,
  eev:150,eevT:150,trim:6,eo:0,kf:1.15,tv:0,tg:a+20,moving:false,dir:1,rps:28,rset:28,cur:0,pfc:true,fan:460,vsp:volt(460),Pfan:12,Paux:10,Pinv:550,Pdc:600,Prect:620,Irec:2.8,Iac:3,pf:.99,pp:2.5,Pel:650,Vrt:318,
  Te:To-4,Tc:a+.5,ph:.9,SH:3,Tk:To-3,Ts:a+20,Tg:a+20,fr:.02,G:.7,Qw:2.5,Qe:2,Qsh:.1,Tw:a,Tret:a-1.8,Tr:21,Tm:20.55,Tof:To,ri:0,I:0,set:a,Twh:a,trip:'',err:'',errOld:'',ref:'',lim:'',tdf:-600,dfx:0,rfr:1,rf0:1.1,hp:0,tfr:0,dg:0,g1:a+20,eev0:150,want:true,rest:0,I5:.15,Ic:1,Qr:3,Ppump:38,Ppan:0,Pcoil:0,Rh:1,tde:0,eevO:150,mv_:0,
  st:[To,21,a,a+20,To-3.4],R:[10,10,10,50,10],Vn:[2.5,2.5,2.5,2.5,2.5],adc:[2000,2000,2000,2000,2000],mv:[To,21,a,a+20,To-3.4],age:[0,0,0,0,0],jump:[0,0,0,0,0],seen:[true,true,true,true,true]});
/* ------------------------------------------------ start state: warm house, unit already heating */
function init(){
 seed=12345;log_.length=0;s.cable.fill(true);const To=fixT===undefined?-.5:fixT,a=19.9+.6*(21-To);
 x=api.x=fresh(To,a);const t=x.T;
 for(const k of ROT)t[k]=To+22;t.HS1=t.U1=t.Tj=To+28;c.m=.008;mo.Pcu=20;mo.Pfe=10;
 for(let i=0;i<5;i++){x.Vn[i]=5/(1+10/rNtc(x.st[i],i));x.adc[i]=Math.round(x.Vn[i]*819)}
 if(bench){x.Tret=bench.Tw-4;x.Tw=bench.Tw;x.Tc=bench.Tw+1;x.rps=bench.rps||x.rps;x.fr=0}
 while(x.t<-1e-6)step(min(2,-x.t)>.5?.5:-x.t);x.t=0;log_.length=0;x.ui=0;publish()}
const cmd={
 mains(on){on=!!on;if(on===x.mains)return;x.mains=on;x.tm0=0;x.mph=.02;x.ER=0;x.Vx=on?0:293;x.Vac=on?230:0;if(!on)x.Iac=x.Pel=x.pf=0;ev('mains '+(on?'on':'off'));if(on&&x.mcu)x.mode='pre';publish()},
 window(on){on=on===undefined?!(x.win>0):!!on;x.win=on?5400:0;ev('window '+(on?'open':'closed'));publish()},
 cold(){if(x.cold<0)x.cold=x.t;else{const a=x.t-x.cold;if(a>7200&&a<43200)x.cold=x.t-7200;else if(a>=43200)x.cold=x.t-7200*(1-sm((a-43200)/10800))}ev('cold front');publish()},
 defrost(){if(!(x.mains&&x.mcu&&x.mode==='run'&&x.rps>0&&!x.trip))return false;go('dfIn','defrost start');publish();return true},
 cable(i,on){if(!(i>=0&&i<5))return;on=on===undefined?!s.cable[i]:!!on;if(s.cable[i]!==on){s.cable[i]=on;ev((on?'plugged ':'pulled ')+REF[i])}},
 reset(){init()}};
/* ------------------------------------------------ oscilloscope: waveforms from the present electrical state, triggered */
const buf={},Y=(ch,k,n)=>{const q=buf[ch]||(buf[ch]=[]);return q[k]&&q[k].length===n?q[k]:(q[k]=new Float32Array(n))};
const de=(v,d)=>v.toFixed(d).replace('-','−').replace('.',','),en=(v,d)=>v.toFixed(d).replace('-','−');
const ui_=new Float32Array(400),uv_=new Float32Array(400),dd=[0,0,0],SEQ=[1,3,2,6,4,12,8,9];  // half step order A AB B BC C CD D DA
const snap=t=>{let b=1e-9,e=9;for(let d=-8;d<0;d++)for(const q of[1,2,5]){const v=+(q+'e'+d),k=abs(log(t/10/v));if(k<e){e=k;b=v}}return 10*b}; // one tenth of the screen is a 1-2-5 step
function scope(ch,n){
 n=n||600;const V=x.V,on=mo.Ip>0,Vp=x.Vac*sqrt(2),live=x.mains&&x.V>5,nopfc=x.mains&&x.K1&&!x.pfc;
 const out=(unit,span,lo,hi,names,dn,eng)=>({unit,span,lo,hi,traces:names.map((m,k)=>({name:m,y:Y(ch,k,n)})),note:{de:dn,en:eng}});
 const rw=()=>{const a=rtab(x.Prect);return rect(x.Prect,x.Vac,(a.V+a.pp*.3)*x.Vac/230,4,ui_,uv_)},at=(b,w)=>{const p=(w%1+1)%1*400,i=p|0,f=p-i;return b[i]*(1-f)+b[(i+1)%400]*f};
 if(ch==='mains'){const a=Y(ch,0,n),b=Y(ch,1,n),i1=x.Prect/max(1,x.Vac)*sqrt(2),il=(x.Pel-x.Prect)/max(1,x.Vac)*sqrt(2),iq=x.Vac*TAU*50*P.Cx*sqrt(2);if(nopfc)rw();let pk=.2;
  for(let i=0;i<n;i++){const th=TAU*2.5*i/(n-1),sn=sin(th),v=Vp*(sn*1.006-.012*sin(3*th)+.012*sin(5*th));a[i]=x.mains?v+nz()*1.5:x.Vx*exp(-.05*i/(n-1)/(P.Rx*P.Cx))+nz()*.4;let c=0;
   if(x.mains){c=iq*cos(th);if(!x.K1){const u=abs(v)-1.6-V;c+=u>0?u/P.Rpre*(v<0?-1:1):0}else if(x.pfc)c+=i1*1.004*sn*min(1,abs(sn)*9)+il*sn+nz()*(.05+.012*i1);else c+=at(ui_,th/PI)*(sn<0?-1:1)+il*sn}
   b[i]=c;if(abs(c)>pk)pk=abs(c)}
  let k=1;for(const q of[1,2,5,10,20,50,100,200,500])if(pk*q<=320)k=q;for(let i=0;i<n;i++)b[i]*=k;
  const o=out('V',.05,-360,360,['U','I ×'+k],!x.mains?'Netz aus.':`${de(x.Vac,0)} V, ${de(x.Iac,1)} A, Leistungsfaktor ${de(x.pf,2)}. Strom ×${k} gezeichnet.`,!x.mains?'Mains off.':`${en(x.Vac,0)} V, ${en(x.Iac,1)} A, power factor ${en(x.pf,2)}. Current drawn ×${k}.`);o.traces[1].k=k;o.traces[1].unit='A';return o}
 if(ch==='dclink'){const a=Y(ch,0,n);let c=V,lo,hi;
  if(nopfc){const r=rw();for(let i=0;i<n;i++)a[i]=V-r.V+at(uv_,5*i/(n-1))+nz()*.25}
  else if(x.mains&&!x.K1){const h=.05/(n-1);for(let i=0;i<n;i++){a[i]=c;c+=h/P.C*(max(0,(Vp*abs(sin(TAU*50*i*h))-1.6-c)/P.Rpre)-x.Pdc/max(c,20))}}
  else for(let i=0;i<n;i++)a[i]=V-(x.pfc?x.pp/2*sin(TAU*5*i/(n-1)):0)+nz()*(on?.35:.1);
  const m=10*Math.round(V/10);lo=max(0,m-(x.mains&&!x.K1?20:20));hi=lo+(x.mains&&!x.K1?60:40);
  return out('V',.05,lo,hi,['DC+'],x.pp>.05?`${de(V,0)} V Gleichspannung, 100-Hz-Welligkeit ${de(x.pp,1)} V.`:`${de(V,0)} V, gespeicherte Energie ${de(.5*P.C*V*V,0)} J.`,x.pp>.05?`${en(V,0)} V DC, 100 Hz ripple ${en(x.pp,1)} V.`:`${en(V,0)} V, stored energy ${en(.5*P.C*V*V,0)} J.`)}
 if(ch==='phase'){const fe=mo.fe,span=fe>1?snap(2/fe):.05,Ts=1/P.fsw,L=(P.Ld+P.Lq)/2,ph=Math.acos(cl(mo.cosphi||0,-1,1)),off=(x.ui*.37)%1,k0=V*Ts/L;
  for(let k=0;k<3;k++){const a=Y(ch,k,n),s0=-k*TAU/3;for(let i=0;i<n;i++){let c=0;if(on){const t=i/(n-1)*span,q=t/Ts+off,w=q%1,th=fe>1?TAU*fe*t:PI/2;duty(mo.Vp,TAU*fe*((Math.floor(q)+.5-off)*Ts)*(fe>1?1:0)+(fe>1?0:PI/2)+ph,V,dd);
    const F=j=>cl(w-(1-dd[j])/2,0,dd[j])-dd[j]*w;c=mo.Ip*sin(th+s0)+k0*(F(k)-(F(0)+F(1)+F(2))/3)}a[i]=c+nz()*.04}}
  const g=mo.Ip<8?10:mo.Ip<16?20:30;return out('A',span,-g,g,['U','V','W'],on?`${de(mo.Ip/sqrt(2),1)} A je Phase, ${de(fe,0)} Hz, 5-kHz-Welligkeit vom Takten.`:'Verdichter steht, kein Strom.',on?`${en(mo.Ip/sqrt(2),1)} A per phase, ${en(fe,0)} Hz, 5 kHz ripple from switching.`:'Compressor stands still, no current.')}
 if(ch==='switch'||ch==='gate'){const sw=ch==='switch',a=Y(ch,0,n),b=sw?null:Y(ch,1,n),th0=x.ui*TAU*.11,Ts=1/P.fsw,td=P.tdead/Ts;let j=-1,du=.5;
  for(let i=0;i<n;i++){const q=i/(n-1)*5,p=min(4,Math.floor(q)),w=q-p;if(p!==j){j=p;duty(mo.Vp||0,th0+TAU*(mo.fe||0)*p*Ts,max(V,1),dd);du=dd[0]}const r=(1-du)/2,f=(1+du)/2;
   if(sw)a[i]=on?(w>r&&w<f?V-1.4+(w-r<.012?V*.05:0):.9-(w>=f&&w-f<.012?V*.03:0))+nz()*1.2:nz()*.6;
   else{a[i]=(on&&w>r+td&&w<f?x.V5-.05:.03)+nz()*.05;b[i]=(on&&(w<r||w>f+td)?x.V5-.05:.03)+nz()*.05}}
  const d=Math.round(du*100);return sw?out('V',.001,-40,440,['U'],on?`Phase U schaltet zwischen 0 und ${de(V,0)} V, gerade ${d} % der Zeit oben.`:'Alle Schalter offen.',on?`Phase U switches between 0 and ${en(V,0)} V, now high ${d} % of the time.`:'All switches open.')
   :out('V',.001,-1,6,['PWM UH','PWM UL'],on?'5 kHz. Nie beide zugleich an, dazwischen 2 µs Totzeit.':'Treiber gesperrt.',on?'5 kHz. Never both on, 2 µs dead time in between.':'Drivers disabled.')}
 if(ch==='pfc'){const a=Y(ch,0,n),pk=x.Irec*sqrt(2);if(nopfc)rw();let m=1;
  for(let i=0;i<n;i++){const th=TAU*i/(n-1),u=abs(sin(th));let c=0;if(x.mains&&x.K1){if(x.pfc){const v=Vp*u,d=v*(1-v/max(V,v+1))/(P.Lpfc*P.fpfc),g=pk*u;c=g>d/2?g+(i&1?d/2:-d/2):(i&1?sqrt(2*g*d):0)}else c=at(ui_,th/PI)}else if(x.mains)c=max(0,(Vp*u-1.6-V)/P.Rpre);a[i]=c+nz()*.05;if(c>m)m=c}
  const g=m<4.5?5:m<9?10:m<18?20:30;return out('A',.02,-g*.1,g,['IL'],x.pfc?`Der Boost-Wandler formt den Strom zum Sinus, Takt 20 kHz.`:nopfc?'Kleine Last: nur kurze Ladepulse, der Boost-Wandler ruht.':x.mains?'Vorladen über R1.':'Netz aus.',x.pfc?'The boost converter shapes the current into a sine, switching at 20 kHz.':nopfc?'Light load: only short charging pulses, the boost converter rests.':x.mains?'Precharging through R1.':'Mains off.')}
 if(/^ntc[0-4]$/.test(ch)){const k=+ch[3],a=Y(ch,0,n),v=x.Vn[k]*min(1,x.V5/5),ok=s.cable[k],h=x.mcu?1:.2;for(let i=0;i<n;i++)a[i]=cl(Math.round((v+(ok?(nz()*.0022+.0016*sin(TAU*50*i/(n-1)+x.ui))*h:0))*819)/819,0,5);
  const r=x.R[k];const o=out('V',1,0,5,['ADC'],ok?`${de(r,r<20?2:1)} kΩ, ${de(v,3)} V, Wandlerwert ${x.adc[k]}.`:'Kabel ab: 5 V, Wandler am Anschlag (4095).',ok?`${en(r,r<20?2:1)} kΩ, ${en(v,3)} V, converter value ${x.adc[k]}.`:'Cable off: 5 V, converter at its limit (4095).');o.zoom={lo:v-.02,hi:v+.02};return o}
 if(ch==='eev'){const p=x.mcu&&x.V12>6,mv=p&&x.moving,tot=x.home>0?99:abs(x.eevT-x.eev0),d=x.dir>0?1:-1,g=(j,k)=>j>=0&&j<tot?SEQ[(((tot<8?x.eev0:0)+d*(j+1))%8+8)%8]>>k&1:0; // short moves: the real few steps, long moves: triggered on coil A
  for(let k=0;k<4;k++){const a=Y(ch,k,n);for(let i=0;i<n;i++){const t=i/(n-1)*7.999-(tot<8?1:0),q=Math.floor(t),f=(t-q)*25,now=g(q,k),was=g(q-1,k);a[i]=(mv?(now?x.V12-.9*(was?1:1+.25*exp(-f/1.5)):was&&f<2?-.8:0):0)+nz()*.06}}
  return out('V',.2,-2,14,['A','B','C','D'],!p?'Keine Versorgung.':mv?`Ventil fährt ${d>0?'auf':'zu'}, 40 Halbschritte je Sekunde, Stand ${x.eev}.`:`Ventil steht bei ${x.eev}, Spulen stromlos.`,!p?'No supply.':mv?`Valve moves ${d>0?'open':'closed'}, 40 half steps per second, position ${x.eev}.`:`Valve rests at ${x.eev}, coils off.`)}
 if(ch==='fan'){const a=Y(ch,0,n),f=x.fan/60*12,v=x.V5;for(let i=0;i<n;i++)a[i]=(f>2?((i/(n-1)*.1*f+.02)%1<.5?v:.15):v)+nz()*.03;return out('V',.1,-.5,6,['PG'],x.fan>10?`${de(x.fan,0)} U/min, 12 Pulse je Umdrehung = ${de(f,0)} Hz.`:'Ventilator steht.',x.fan>10?`${en(x.fan,0)} rpm, 12 pulses per turn = ${en(f,0)} Hz.`:'Fan stands still.')}
 if(ch==='flyback'){const a=Y(ch,0,n),fs=65e3,Lp=.9e-3,VOR=110,Cd=130e-12,Lk=28e-6,Ip=sqrt(2*max(1,x.Paux)*.93/(Lp*fs)),T=1/fs,ton=min(.45*T,Lp*Ip/max(V,40)),tr=Lp*Ip/VOR,w1=1/sqrt(Lp*Cd),w2=1/sqrt(Lk*Cd),sp=min(95,Ip*sqrt(Lk/Cd));
  for(let i=0;i<n;i++){const t=(i/(n-1)*50e-6+2.2e-6)%T;let v=V;if(x.fb){const u=t-2.2e-6+(t<2.2e-6?T:0);v=u<ton?1.5:u<ton+tr?V+VOR+sp*exp(-(u-ton)/.45e-6)*abs(cos(w2*(u-ton)/2)):max(0,V+VOR*exp(-(u-ton-tr)/5.5e-6)*cos(w1*(u-ton-tr)))}a[i]=v+nz()*2}
  return out('V',50e-6,-40,720,['DS'],x.fb?`Sperrwandler 65 kHz, ${de(x.Paux,0)} W. Nach jedem Puls schwingt die Wicklung aus.`:'Netzteil aus.',x.fb?`Flyback 65 kHz, ${en(x.Paux,0)} W. The winding rings after every pulse.`:'Supply off.')}
 if(ch==='v5'){const a=Y(ch,0,n);for(let i=0;i<n;i++){const t=i/(n-1)*100e-6,u=(t*65e3)%1;a[i]=x.V5+(x.fb?.004*(u<.12?u/.12-.5:.5-(u-.12)/.88)+.006*exp(-((t*1e4+.3)%1)*9)*sin(t*9e6):0)+nz()*(x.mcu?.0025:.0004)}const c=Math.round(x.V5*50)/50;return out('V',1e-4,c-.05,c+.05,['5V'],`${de(x.V5,2)} V, Restwelligkeit wenige Millivolt.`,`${en(x.V5,2)} V, a few millivolts of ripple.`)}
 if(ch==='comm'){const a=Y(ch,0,n),b=Y(ch,1,n),by=[0x5A,Math.round(x.rps)&255,Math.round(x.Tw*2)&255,0];by[3]=by[0]^by[1]^by[2];
  for(let i=0;i<n;i++){const bit=Math.floor(i/(n-1)*.02*2400-.6),f=bit<0?-1:Math.floor(bit/11),k=bit-f*11;let q=1;if(f>=0&&f<4){const B_=by[f];if(k===0)q=0;else if(k<9)q=B_>>(k-1)&1;else if(k===9){let p=B_;p^=p>>4;p^=p>>2;p^=p>>1;q=p&1}}const l=x.mcu;a[i]=(l?(q?3.4:1.5):0)+nz()*.04;b[i]=(l?(q?1.5:3.4):0)+nz()*.04}
  const hx=by.map(v=>v.toString(16).toUpperCase().padStart(2,'0')).join(' ');return out('V',.02,0,5,['A','B'],x.mcu?`2400 Bit/s zum Innengerät: ${hx} (Kennung, Drehzahl, Vorlauf ×2, Prüfbyte).`:'Bus ohne Spannung.',x.mcu?`2400 bit/s to the indoor unit: ${hx} (ID, speed, flow ×2, check byte).`:'Bus without power.')}
 if(ch==='mcu'){const a=Y(ch,0,n),b=Y(ch,1,n),l=x.V5>3?1:0;for(let i=0;i<n;i++){const th=TAU*16*i/(n-1);a[i]=l*(2.5+1.05*sin(th))+nz()*.03;b[i]=l*(2.5-1.75*sin(th)+.12*sin(3*th))+nz()*.03}return out('V',1e-6,0,5,['XIN','XOUT'],l?'Quarz Y1, 16 MHz. Davon leitet der Mikrocontroller alle Takte ab.':'Kein Takt.',l?'Crystal Y1, 16 MHz. The microcontroller derives all its clocks from it.':'No clock.')}
 return null}
const api={advance,cmd,s,scope,log:log_,x:null};
init();
return api}
root.LW8Sim={create,P,ntcR:rNtc,ntcT:tNtc,psat,rhog,hg,hl,rect,motor,comp};
if(typeof module!=='undefined'&&module.exports)module.exports=root.LW8Sim;
})(typeof window!=='undefined'?window:globalThis);
