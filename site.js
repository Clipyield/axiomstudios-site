(function(){
  var root=document.documentElement,KEY='axiom-lang',$=function(i){return document.getElementById(i)};
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches,narrow=matchMedia('(max-width:900px)');
  var T0='';
  function cur(){return root.getAttribute('data-lang')==='de'?'de':'en'}
  function setLang(l,save){
    root.setAttribute('data-lang',l);root.lang=l;
    if(!T0)T0=document.title;document.title=l==='en'&&root.dataset.titleEn||T0;
    document.querySelectorAll('[data-set-lang]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.setLang===l))});
    document.querySelectorAll('[data-img-de]').forEach(function(i){i.src=i.getAttribute('data-img-'+l)});
    if($('demofull'))$('demofull').href='demo/waermepumpe/?lang='+l;
    if(write)write();
    if(sign)sign();
    var f=document.querySelector('#demoframe iframe');
    try{if(f&&f.contentWindow.__demo)f.contentWindow.__demo.setLang(l)}catch(e){}
    if(save){try{localStorage.setItem(KEY,l)}catch(e){}}
  }
  var write=null,sign=null;
  var s=null;try{s=localStorage.getItem(KEY)}catch(e){}
  s=(location.search.match(/[?&]lang=(de|en)\b/)||[])[1]||s;
  if(s!=='de'&&s!=='en')s=/^de/i.test((navigator.languages&&navigator.languages[0])||navigator.language||'en')?'de':'en';
  if(root.dataset.only)s=root.dataset.only;
  setLang(s,false);
  document.querySelectorAll('[data-set-lang]').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.setLang,true)})});
  /* pages with one language each: the switch is a link, the homepage remembers the choice */
  document.querySelectorAll('.langs a').forEach(function(a){a.addEventListener('click',function(){try{localStorage.setItem(KEY,a.hreflang)}catch(e){}})});
  if($('demostart'))$('demostart').addEventListener('click',function(){
    var f=document.createElement('iframe');f.src='demo/waermepumpe/?lang='+cur();f.title='LW-8 3D';f.setAttribute('allowfullscreen','');
    $('demoframe').replaceChildren(f);
  });

  /* phone menu */
  var nav=$('nav'),burger=$('burger');
  function menu(on){nav.classList.toggle('open',on);burger.setAttribute('aria-expanded',String(on))}
  if(burger){
    burger.addEventListener('click',function(){menu(!nav.classList.contains('open'))});
    $('menu').addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);burger.focus()}});
    document.addEventListener('pointerdown',function(e){if(!nav.contains(e.target))menu(false)});
  }

  /* film wall */
  var wall=$('wall'),films=wall?[].slice.call(wall.querySelectorAll('.film')):[],at=0,timer=null,seen=true,held=false;
  var dlg=$('screen'),vid=$('scr-v');
  function open(i){
    if(!wall)return;
    at=i;
    films.forEach(function(f,k){
      f.classList.toggle('on',k===i);
      var v=f.querySelector('video');
      if(k===i&&!still&&seen&&!dlg.open)v.play().catch(function(){});else v.pause();
    });
    arm();
  }
  function arm(){
    clearTimeout(timer);
    if(!still&&!held&&seen&&!narrow.matches&&!dlg.open&&!document.hidden)timer=setTimeout(function(){open((at+1)%films.length)},5600);
  }
  films.forEach(function(f,i){
    f.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!narrow.matches){held=true;open(i)}});
    f.addEventListener('focus',function(){if(f.matches(':focus-visible')){held=true;open(i)}});
  });
  if(wall)wall.addEventListener('pointerleave',function(){held=false;arm()});
  if(wall)wall.addEventListener('focusout',function(){held=false;arm()});
  if(wall&&'IntersectionObserver' in window){
    new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;if(document.readyState==='complete')open(at)},{threshold:.15}).observe(wall);
    var near=new IntersectionObserver(function(es){
      if(!narrow.matches)return;
      es.forEach(function(e){if(e.isIntersecting&&document.readyState==='complete')open(films.indexOf(e.target))});
    },{root:wall,threshold:.75});
    films.forEach(function(f){near.observe(f)});
  }
  document.addEventListener('visibilitychange',arm);

  /* full film with sound */
  function subs(src,l){
    vid.replaceChildren();if(!src)return;
    var t=document.createElement('track');t.kind='subtitles';t.srclang=l;t.label=l==='en'?'English':'Deutsch';t.src=src;t.default=true;
    vid.appendChild(t);t.track.mode='showing';
  }
  function say(node){return node.querySelector('.'+cur()).textContent}
  document.querySelectorAll('[data-film]').forEach(function(b){b.addEventListener('click',function(){
    var l=cur(),src=b;
    $('scr-t').textContent=say(src.querySelector('b'));
    $('scr-m').textContent=say(src.querySelector('small'));
    $('scr-d').textContent=say(src.querySelector('template').content);
    dlg.classList.toggle('wide',b.dataset.wide==='1');
    vid.poster=b.getAttribute('data-poster-'+l);vid.src=b.getAttribute('data-src-'+l);subs(b.getAttribute('data-sub-'+l),l);
    dlg.showModal();clearTimeout(timer);
    films.forEach(function(f){f.querySelector('video').pause()});
    vid.play().catch(function(){});
  })});
  $('shut').addEventListener('click',function(){dlg.close()});
  $('scr-c').addEventListener('click',function(){dlg.close()});
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',function(){if(dlg.open)return;vid.pause();vid.removeAttribute('src');vid.replaceChildren();vid.load();open(at)});
  if(document.readyState==='complete')open(0);else addEventListener('load',function(){open(0)});

  /* 3D preview against finished film */
  if($('cut'))$('cut').addEventListener('input',function(){$('compare').style.setProperty('--cut',this.value+'%')});

  /* the message writes itself; nothing is stored or sent from here */
  var form=$('brief');
  if(form){
    var need=(location.search.match(/[?&]need=(spots|product|social|auto|security)\b/)||[])[1];
    var row=form.querySelector('.row'),cp=null,steps=null,done=null;
    if(row&&$('b-msg')){
      cp=document.createElement('button');cp.type='button';cp.className='btn line';cp.id='b-copy';row.appendChild(cp);
      done=document.createElement('p');done.id='b-copied';done.className='small';done.setAttribute('aria-live','polite');row.insertAdjacentElement('afterend',done);
      steps=document.createElement('div');steps.className='next';steps.innerHTML='<b></b><ol><li></li><li></li><li></li></ol>';done.insertAdjacentElement('afterend',steps);
      cp.addEventListener('click',function(){
        var t=$('b-msg').textContent,de=cur()==='de',ok=function(){done.textContent=de?'Kopiert. Einfügen und an okan@axiomstudios.at senden.':'Copied. Paste it and send it to okan@axiomstudios.at.'},
        sel=function(){var r=document.createRange();r.selectNodeContents($('b-msg'));var g=getSelection();g.removeAllRanges();g.addRange(r);done.textContent=de?'Die Nachricht ist markiert. Bitte kopieren und an okan@axiomstudios.at senden.':'The message is selected. Please copy it and send it to okan@axiomstudios.at.'};
        try{navigator.clipboard.writeText(t).then(ok,sel)}catch(e){sel()}
      });
    }
    write=function(){
      var l=cur(),de=l==='de',v=function(n){var c=form.querySelector('[name='+n+']:checked');return c?c.dataset[l]:''},v2=function(n){var c=form.querySelector('[name='+n+']:checked');return c?c.value:''};
      var t=(de?'Hallo Okan, ich interessiere mich für ':'Hello Okan, I am interested in ')+(v('need')||(de?'einen Film':'a film'))+'.';
      if(/[?&]von=anzeige\b/.test(location.search))t+=de?' Ich habe Ihre Anzeige gesehen.':' I saw your ad.';
      if(v('pack')&&form.querySelector('#b-need-security:checked'))t+=(de?' Paket: ':' Package: ')+v('pack')+'.';
      var ws=$('b-where-set'),skip=false;
      if(ws){skip=(ws.dataset.skipFor||'').split(' ').indexOf(v2('need'))>-1;ws.hidden=skip}
      var pk=form.querySelector('[name=pack]');if(pk)pk.closest('fieldset').hidden=v2('need')!=='security';
      if(v('where')&&!skip)t+=' '+(form.getAttribute('data-where-'+l)||(de?'Einsatz':'Use'))+': '+v('where')+'.';
      if(v('when'))t+=(de?' Zeitplan: ':' Timing: ')+v('when')+'.';
      var free=$('b-free').value.trim();if(free)t+=(de?' Es geht um: ':' It is about: ')+free;
      $('b-msg').textContent=t;
      if(cp){cp.textContent=de?'Nachricht kopieren':'Copy message';steps.querySelector('b').textContent=de?'So geht es weiter':'What happens next';
        var li=steps.querySelectorAll('li'),sec=v2('need')==='security',tx=de?['Okan liest Ihre Nachricht selbst und meldet sich bei Ihnen.',sec?'Sie bekommen eine schriftliche Auftragsbestätigung mit dem Preis.':'Sie besprechen kurz, was Sie brauchen, und klären Umfang und Preis.',sec?'Erst wenn Sie zusagen, geht es los. Bezahlt wird nach dem Bericht.':'Erst wenn Sie zusagen, geht es los.']:['Okan reads your message himself and gets back to you.',sec?'You receive a written order confirmation with the price.':'You briefly talk through what you need and agree on scope and price.',sec?'Work only starts once you say yes. You pay after the report.':'Work only starts once you say yes.'];
        for(var i=0;i<3;i++)li[i].textContent=tx[i];
        if(done.textContent)done.textContent=''}
      $('b-wa').href='https://wa.me/4369010702616?text='+encodeURIComponent(t);
      $('b-mail').href='mailto:okan@axiomstudios.at?subject='+encodeURIComponent(({spots:['Meine Filmidee','My film idea'],product:['Meine Filmidee','My film idea'],social:['Social-Media-Betreuung','Social media management'],auto:['Automatisierung','Automation'],security:['IT-Sicherheits-Check','IT security check']}[v2('need')]||['Meine Anfrage','My enquiry'])[de?0:1])+'&body='+encodeURIComponent(t);
    };
    var pick=function(n){var r=$('b-need-'+n);if(r){r.checked=true;write()}};
    form.addEventListener('input',write);
    form.addEventListener('submit',function(e){e.preventDefault()});
    document.querySelectorAll('[data-need]').forEach(function(a){a.addEventListener('click',function(){pick(a.dataset.need)})});
    document.querySelectorAll('[data-pack]').forEach(function(a){a.addEventListener('click',function(){var r=$('b-pack-'+a.dataset.pack);if(r){r.checked=true;pick('security')}})});
    if(need&&$('b-need-'+need))pick(need);else write();
  }

  /* the visitor's name above the door. The street is a real 3D scene, rendered once per light; here the lights are added up live,
     and the name is cut out of gold in the shader. Drawn on this device, nothing is sent */
  var cv=$('shopsign'),inp=$('shopname');
  if(cv&&cv.getContext&&inp){
    var KINDS=['baeckerei','blumen','cafe','friseur','werkstatt'],BASE=['sky','sign','lamp','up'],GAIN={sky:0.1433,sign:1.0422,lamp:0.7373,up:0.945,baeckerei:0.7597,friseur:1.3252,blumen:0.5172,cafe:0.9282,werkstatt:0.6452};
    var TW=1536,TH=176,MX=5/TW,tc=document.createElement('canvas'),g=tc.getContext('2d',{willReadFrequently:true});tc.width=TW;tc.height=TH;
    var gl=null,prog=null,U={},tex={},ready=false,lost=false,flat=null,raf=0,seenShop=false,typing=false,woke=true,chosen=false,idle=0,t0=0,last='',near=0;
    var kind='baeckerei',prev='baeckerei',mix=1,edge=-9,edgeTo=9,on={sign:0,lamp:0,upl:0,upr:0,shop:0,halo:0},born=0,px=.5,py=.5,pa=0;
    var clean=function(t){return t.replace(/\s+/g,' ').trim()};
    var shown=function(){return (clean(inp.value)||(cur()==='de'?'Ihr Name':'Your name')).toUpperCase()};
    var font=function(p){g.font='600 '+p+'px Cinzel, Georgia, "Times New Roman", serif'};
    var split=function(t){ /* two lines when one would get too small to read */
      font(100);if(g.measureText(t).width<TW*1.32||t.indexOf(' ')<0)return [t];
      var best=null;for(var i=1;i<t.length;i++)if(t[i]===' '){var d=Math.max(g.measureText(t.slice(0,i)).width,g.measureText(t.slice(i+1)).width);if(!best||d<best[0])best=[d,i]}
      return [t.slice(0,best[1]),t.slice(best[1]+1)];
    };
    /* the name as a height map: distance to the edge of each letter gives the bevel, blurred copies give glow and shadow */
    var INF=1e9,line1=function(f,n,d,v,z){
      var k=0;v[0]=0;z[0]=-INF;z[1]=INF;
      for(var q=1;q<n;q++){var s;do{var r=v[k];s=(f[q]+q*q-f[r]-r*r)/(2*q-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=INF}
      for(k=0,q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])*(q-v[k])+f[v[k]]}
    };
    var edt=function(a){
      var f=new Float64Array(TW),d=new Float64Array(TW),v=new Int32Array(TW),z=new Float64Array(TW+1),x,y;
      for(x=0;x<TW;x++){for(y=0;y<TH;y++)f[y]=a[y*TW+x];line1(f,TH,d,v,z);for(y=0;y<TH;y++)a[y*TW+x]=d[y]}
      for(y=0;y<TH;y++){for(x=0;x<TW;x++)f[x]=a[y*TW+x];line1(f,TW,d,v,z);for(x=0;x<TW;x++)a[y*TW+x]=d[x]}
    };
    var box=function(a,w,h,r){
      var b=new Float32Array(a.length),x,y,s,n=2*r+1;
      for(y=0;y<h;y++){s=0;for(x=-r;x<w+r;x++){if(x+r<w&&x+r>=0)s+=a[y*w+x+r];if(x-r-1>=0)s-=a[y*w+x-r-1];if(x>=0&&x<w)b[y*w+x]=s/n}}
      for(x=0;x<w;x++){s=0;for(y=-r;y<h+r;y++){if(y+r<h&&y+r>=0)s+=b[(y+r)*w+x];if(y-r-1>=0)s-=b[(y-r-1)*w+x];if(y>=0&&y<h)a[y*w+x]=s/n}}
    };
    var write3d=function(from){
      var t=shown(),L=split(t),p=L.length>1?74:146,i,x,y;
      font(100);L.forEach(function(s){p=Math.min(p,TW*.945*100/g.measureText(s).width)});
      g.clearRect(0,0,TW,TH);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='alphabetic';font(p);
      if('letterSpacing' in g)g.letterSpacing='0px';
      var at=function(s,base){g.fillText(s,(TW-g.measureText(s).width)/2,base)};
      if(L.length>1){at(L[0],TH/2-14);at(L[1],TH/2+p*.72+16)}else at(t,TH/2+p*.352);
      var W=g.measureText(L[0]).width,x0=(TW-W)/2+g.measureText(L[0].slice(0,Math.min(from,L[0].length))).width;
      if(from>L[0].length)x0=(TW-g.measureText(L[1]||'').width)/2+g.measureText((L[1]||'').slice(0,from-L[0].length-1)).width;
      if(from<t.length){edge=(x0/TW-.5)*5-.1}else edge=9;
      flat={L:L,p:p};if(!gl)return;
      var d=g.getImageData(0,0,TW,TH).data,n=TW*TH,A=new Float64Array(n),B=new Float64Array(n),out=new Uint8Array(n*4);
      for(i=0;i<n;i++){var a=d[i*4+3]/255;A[i]=a>=1?0:a<=0?INF:Math.pow(Math.max(0,.5-a),2);B[i]=a<=0?0:a>=1?INF:Math.pow(Math.max(0,a-.5),2)}
      edt(A);edt(B);
      for(i=0;i<n;i++)out[i*4]=Math.max(0,Math.min(255,128+(Math.sqrt(B[i])-Math.sqrt(A[i]))*8)),out[i*4+3]=255;
      upload('sdf',TW,TH,out);
      var w=TW/4,h=TH/4,m=new Float32Array(w*h),o2=new Uint8Array(w*h*4);
      for(y=0;y<h;y++)for(x=0;x<w;x++){var s=0;for(i=0;i<16;i++)s+=d[((y*4+(i>>2))*TW+x*4+(i&3))*4+3];m[y*w+x]=s/4080}
      box(m,w,h,1);box(m,w,h,1);for(i=0;i<w*h;i++)o2[i*4]=m[i]*255;
      box(m,w,h,3);box(m,w,h,4);for(i=0;i<w*h;i++)o2[i*4+1]=m[i]*255;
      box(m,w,h,9);box(m,w,h,9);for(i=0;i<w*h;i++){o2[i*4+2]=Math.min(255,m[i]*510);o2[i*4+3]=255}
      upload('blur',w,h,o2);
    };
    var setup=function(t){gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)};
    var upload=function(id,w,h,data){
      gl.activeTexture(gl.TEXTURE7);if(!tex[id])tex[id]=gl.createTexture();setup(tex[id]);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
      if(data)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,w);
    };
    var pics={},fetchPic=function(id){
      if(!pics[id])pics[id]=new Promise(function(ok,no){var i=new Image();i.onload=function(){if(gl)upload(id,i);ok(i)};i.onerror=function(){delete pics[id];no()};i.src='img/shop3d/'+id+'.webp'});
      return pics[id];
    };
    var VS='attribute vec2 a;varying vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
    var FS=[
    '#ifdef GL_FRAGMENT_PRECISION_HIGH','precision highp float;','#else','precision mediump float;','#endif',
    'varying vec2 q;uniform sampler2D sky,sgn,lmp,upw,sha,shb,sdf,blr;uniform vec4 view;uniform vec3 g0,g1;uniform vec2 gs,ptr,res;uniform float time,mixk,edge,kSky,kSign,kLamp,kUpl,kUpr,kShop,kHalo,kPtr,kSnow;',
    'const vec3 C=vec3(1.55,-8.6,1.62);const float A=0.10356,FY=-.137,TH=.05;',
    'vec3 sq(vec3 c){return c*c;}',
    'vec3 ray(vec2 p){float x=(p.x-.5-.068)*.782609,z=((p.y-.5)*.9375+.135)*.782609;return vec3(cos(A)*x-sin(A),sin(A)*x+cos(A),z);}',
    'vec2 uvOf(vec3 p){return vec2(p.x/5.+.5,.5-(p.z-3.3)/.572917);}',
    'float grow(float x){return smoothstep(0.,.5,edge-x);}',
    'float sd(vec3 p){vec2 u=uvOf(p);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return -.05;return (texture2D(sdf,u).r*255.-128.)*.125*.00325521;}',
    'float top(float s,float x){return s<=0.?0.:(.034+.016*min(1.,s/.014))*grow(x);}',
    'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    /* light that hits gold: four brass lamps above, the dusk behind the viewer, and the pointer */
    'vec3 gold(vec3 p,vec3 n,vec3 v){vec3 r=reflect(v,n),c=vec3(0.);float d;',
    ' for(int i=0;i<4;i++){vec3 l=vec3(-1.8+1.2*float(i),-.93,3.73)-p;d=length(l);l/=d;float a=max(0.,dot(r,l)),w=smoothstep(.45,.95,dot(-l,normalize(vec3(0.,.81,-.57))));c+=vec3(1.,.74,.42)*w*(1.5*pow(a,5.)+5.*pow(a,40.)+.42*max(0.,dot(n,l)))/(.25+d*d);}',
    ' c*=kSign*.62;c+=(vec3(.10,.13,.22)*smoothstep(-.5,.9,r.z)+vec3(.20,.13,.06)*smoothstep(.1,-.8,r.z)*kShop)*.55*kSky;c+=vec3(1.,.72,.4)*kHalo*.05;',
    ' vec3 pl=normalize(vec3((ptr.x-.5)*7.,-2.6,1.6+ptr.y*3.2)-p);float a=max(0.,dot(r,pl));c+=vec3(1.,.86,.62)*kPtr*(.14*pow(a,8.)+1.3*pow(a,90.));',
    ' return c*vec3(1.,.60,.17)*1.95;}',
    'vec4 letter(vec2 p){vec3 d=ray(p);float t0=(FY-TH-C.y)/d.y,t1=(FY-C.y)/d.y,dt=(t1-t0)/14.,t=t0;if((C+d*t0).z<2.95||(C+d*t0).z>3.66)return vec4(0.);',
    ' for(int i=0;i<15;i++){vec3 s=C+d*t;float e=sd(s),hh=top(e,s.x);if(hh>0.&&FY-s.y<=hh+.0004){',
    '   if(i>0){float a=t-dt,b=t;for(int j=0;j<4;j++){float m=.5*(a+b);vec3 k=C+d*m;if(FY-k.y<=top(sd(k),k.x)+.0002)b=m;else a=m;}t=b;s=C+d*t;e=sd(s);}',
    '   float o=.0034;vec2 gr=vec2(sd(s+vec3(o,0.,0.))-sd(s-vec3(o,0.,0.)),sd(s+vec3(0.,0.,o))-sd(s-vec3(0.,0.,o)));float l=length(gr);gr=l>1e-5?gr/l:vec2(0.);',
    '   float side=smoothstep(.0015,.0,e),bev=smoothstep(.016,.011,e);vec3 n=normalize(vec3(-gr.x*(bev*.95+side*3.),-1.,-gr.y*(bev*.95+side*3.)));',
    '   n=normalize(n+.018*vec3(h1(floor(s.xz*700.))-.5,0.,h1(floor(s.zx*700.))-.5));vec3 c=gold(s,n,normalize(d));c*=mix(1.,.55,side);return vec4(c*(1.+2.2*(1.-grow(s.x))),1.);}t+=dt;}',
    ' return vec4(0.);}',
    'vec3 agx(vec3 v){v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;v=clamp((log2(max(v,1e-6))+12.47393)/16.5,0.,1.);vec3 x=v*v,y=x*x;v=15.5*y*x-40.14*y*v+31.96*y-6.868*x*v+.4298*x+.1191*v-.00232;v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;return clamp(v,0.,1.);}',
    'float glow(vec2 p,vec2 c,float r){vec2 d=(p-c)*vec2(1.,.9375);return 1./(1.+dot(d,d)/(r*r));}',
    'float snow(vec2 p,float asp){float s=0.;for(int i=0;i<5;i++){float f=float(i),n=17.-f*2.6;vec2 u=vec2(p.x+.012*sin(time*.5+f*2.+p.y*5.)+time*(.006+.003*f),p.y*.9375+time*(.030+.016*f))*n;u.x+=f*3.7;vec2 c=floor(u),w=fract(u);float r=h1(c+f*17.);if(r<.34){vec2 o=vec2(.3+.4*h1(c+3.1),.3+.4*h1(c+7.7));float z=.030+.030*h1(c+1.3)+.011*f,m=1.-min(1.,length(w-o)/z);s+=m*m*(3.-2.*m)*(.80-.14*f);}}return s;}',
    'void main(){vec2 p=vec2(view.x+(q.x-.5)*view.z,view.y+(q.y-.5)*view.w),u=vec2(p.x,1.-p.y);',
    ' vec3 cs=sq(texture2D(sky,u).rgb)*g0.x*kSky,ci=sq(texture2D(sgn,u).rgb)*g0.y*kSign,cl=sq(texture2D(lmp,u).rgb)*g0.z*kLamp,cu=sq(texture2D(upw,u).rgb)*g1.x*mix(kUpl,kUpr,smoothstep(.43,.47,p.x));',
    ' vec3 ch=(sq(texture2D(sha,u).rgb)*gs.x*max(0.,1.-mixk*2.)+sq(texture2D(shb,u).rgb)*gs.y*max(0.,mixk*2.-1.))*kShop;',
    ' vec3 d=ray(p),b=C+d*((FY-C.y)/d.y);vec2 w=uvOf(b);float face=step(abs(b.x),2.56)*step(abs(b.z-3.3),.283);vec3 halo=vec3(0.);',
    ' if(abs(b.x)<2.7&&abs(b.z-3.3)<.5){vec2 k=clamp(w,0.,1.);vec3 bl=texture2D(blr,k).rgb;float gg=grow(b.x),sh=texture2D(blr,clamp(w-vec2(0.,.062),0.,1.)).r;',
    '  if(face>.5){ci*=1.-.82*sh*gg;cs*=1.-.5*bl.g*gg;cl*=1.-.5*bl.g*gg;halo=vec3(1.,.60,.24)*(bl.g*bl.g*.30+bl.b*.085)*kHalo*gg;}',
    '  halo+=vec3(1.,.62,.26)*bl.b*.022*kHalo*gg*smoothstep(.5,.28,abs(b.z-3.3));}',
    ' vec3 c=cs+ci*.62+cl+cu+ch*1.12+halo;',
    ' if(abs(b.x)<2.7&&abs(b.z-3.3)<.36){vec2 o=view.zw/res;vec4 a=letter(p+o*vec2(-.37,.13))+letter(p+o*vec2(.13,.37))+letter(p+o*vec2(.37,-.13))+letter(p+o*vec2(-.13,-.37));a*=.25;c=mix(c,a.rgb/max(a.a,.001),a.a);}',
    ' vec3 warm=vec3(1.,.60,.27);c+=warm*(.020*glow(p,vec2(0.0221,0.5242),.016)+.020*glow(p,vec2(0.9372,0.5373),.016))*kLamp;',
    ' c+=warm*.007*kSign*(glow(p,vec2(0.1608,0.7220),.012)+glow(p,vec2(0.3488,0.7277),.012)+glow(p,vec2(0.5428,0.7337),.012)+glow(p,vec2(0.7431,0.7399),.012));',
    ' float s=snow(p,1.)*kSnow;c+=s*(vec3(.050,.062,.095)*kSky+vec3(.22,.15,.08)*(kShop*.55*glow(p,vec2(.42,.34),.3)+kSign*.5*glow(p,vec2(.48,.62),.16)+kLamp*.5*(glow(p,vec2(0.0221,0.5242),.1)+glow(p,vec2(0.9372,0.5373),.1))));',
    ' vec2 e=q-.5;c*=1.-.55*dot(e,e);c=agx(c*2.45);c=pow(c,vec3(1.06))*1.03;c+=(h1(q*res+fract(time))-.5)/170.;gl_FragColor=vec4(c,1.);}'].join('\n');
    var boot=function(){
      try{gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'})}catch(e){}
      if(!gl)return false;
      var mk=function(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost()){console.warn(gl.getShaderInfoLog(o));return null}return o};
      var v=mk(gl.VERTEX_SHADER,VS),f=mk(gl.FRAGMENT_SHADER,FS);if(!v||!f){gl=null;return false}
      prog=gl.createProgram();gl.attachShader(prog,v);gl.attachShader(prog,f);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){gl=null;return false}
      gl.useProgram(prog);U={};tex={};
      var b=gl.createBuffer(),a=gl.getAttribLocation(prog,'a');gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      'sky sgn lmp upw sha shb sdf blr view g0 g1 gs ptr res time mixk edge kSky kSign kLamp kUpl kUpr kShop kHalo kPtr kSnow'.split(' ').forEach(function(n){U[n]=gl.getUniformLocation(prog,n)});
      ['sky','sgn','lmp','upw','sha','shb','sdf','blr'].forEach(function(n,i){gl.uniform1i(U[n],i)});
      gl.uniform3f(U.g0,GAIN.sky,GAIN.sign,GAIN.lamp);gl.uniform3f(U.g1,GAIN.up,0,0);
      return true;
    };
    var draw=function(view,now,W,H){
      ['sky','sign','lamp','up',prev,kind,'sdf','blur'].forEach(function(n,i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[n]||null)});
      gl.viewport(0,0,W,H);gl.uniform4f(U.view,view[0],view[1],view[2],view[3]);gl.uniform2f(U.res,W,H);gl.uniform1f(U.time,still?7:(now/1000)%4000);
      gl.uniform2f(U.gs,GAIN[prev],GAIN[kind]);gl.uniform1f(U.mixk,mix);gl.uniform1f(U.edge,still?9:edge);gl.uniform2f(U.ptr,px,py);gl.uniform1f(U.kPtr,pa);
      var fl=still?1:1+.035*Math.sin(now/310)*Math.sin(now/97);
      gl.uniform1f(U.kSky,1);gl.uniform1f(U.kSign,on.sign);gl.uniform1f(U.kLamp,on.lamp*fl);gl.uniform1f(U.kUpl,on.upl);gl.uniform1f(U.kUpr,on.upr);gl.uniform1f(U.kShop,on.shop);gl.uniform1f(U.kHalo,on.halo);gl.uniform1f(U.kSnow,still?.8:1);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
    /* old browsers without WebGL: one finished picture, the name painted on it */
    var plain=function(c,W,H,view){
      var x=c.getContext('2d'),i=pics.plain,s=view;if(!i||!flat)return;
      var q=W/(s[2]*1600),X=function(u){return (u-(s[0]-s[2]/2))*1600*q},Y=function(v){return ((1-v)-(1-s[1]-s[3]/2))*1500*q};
      x.setTransform(1,0,0,1,0,0);x.drawImage(i,X(0),Y(1),1600*q,1500*q);
      var k=(X(.8475)-X(.112))/TW;x.setTransform(k,(Y(.6313)-Y(.6151))/TW,0,k,X(.112),Y(.6151)-TH/2*k);x.font='600 '+flat.p+'px Cinzel, Georgia, serif';x.textAlign='center';
      flat.L.forEach(function(t,n){var y=flat.L.length>1?(n?TH/2+flat.p*.72+16:TH/2-14):TH/2+flat.p*.352;x.fillStyle='rgba(8,5,2,.8)';x.fillText(t,TW/2+3,y+6);var l=x.createLinearGradient(0,y-flat.p*.72,0,y);l.addColorStop(0,'#ffe3a4');l.addColorStop(1,'#c98c38');x.fillStyle=l;x.fillText(t,TW/2,y)});x.setTransform(1,0,0,1,0,0);
    };
    var wide=function(e){var r=cv.height/cv.width,sq=r>.97,w=(sq?.92:1)-(sq?.17:.24)*e,h=w*1600*r/1500;if(h>1){w/=h;h=1}return [(sq?.487:.5)+(.482-(sq?.487:.5))*e,Math.min(1-h/2,Math.max(h/2,.5+(.60-.5)*e)),w,h]};
    var fine=1,slow=0,calm=false;
    var size=function(){var d=Math.min(2,devicePixelRatio||1)*fine,w=Math.round(Math.min(1400*fine,cv.clientWidth*d))||960,h=Math.round(w*cv.clientHeight/cv.clientWidth)||Math.round(w*.9375);if(w!==cv.width||h!==cv.height){cv.width=w;cv.height=h;go()}};
    var to=function(k,v,r){on[k]+=Math.max(-r,Math.min(r,v-on[k]))};
    var frame=function(now){
      raf=0;if(!ready||lost)return;
      var gap=now-t0,dt=Math.min(.05,gap/1000||0),focus=typing&&!woke;t0=now;
      /* weak graphics: draw fewer pixels, and if that is not enough let the picture rest when nothing changes */
      if(gl&&!still&&gap<1500&&(slow=Math.max(0,slow+(gap>55?1:-1)))>12){slow=0;if(fine>.55){fine*=.72;size()}else calm=true}
      var age=(now-born)/1000;
      if(still){on={sign:1,lamp:1,upl:1,upr:1,shop:1,halo:1};mix=1;near=0;edge=9}
      else{
        var n=clean(inp.value).length;
        /* first look: lanterns, sign, window, then upstairs. While typing the street steps back and the letters bring the lights */
        to('lamp',focus?.75:1,dt*2);to('sign',focus?1:age>.5?1:.15,dt*2.6);to('halo',focus?1.25:age>.9?1:0,dt*2);
        to('shop',focus?Math.min(.75,.18+n*.07):age>1.3?1:0,dt*1.7);to('upl',focus?(n>5?.8:.05):age>1.9?1:0,dt*3);to('upr',focus?(n>9?.8:.05):age>2.3?1:0,dt*3);
        if(edge<9)edge=edge>3?9:edge+dt*Math.max(2.6,Math.abs(edge)*.5);
        mix=Math.min(1,mix+dt*1.5);near+=((focus?1:0)-near)*Math.min(1,dt*(focus?3:2));pa+=((ptrOn?1:0)-pa)*Math.min(1,dt*4);
      }
      var v=wide(near*near*(3-2*near));
      if(gl)draw(v,now,cv.width,cv.height);else plain(cv,cv.width,cv.height,v);
      if(gl&&!still&&seenShop&&!document.hidden&&!(calm&&!focus&&!ptrOn&&mix===1&&edge===9&&age>3.5&&near<.002&&on.upr===1&&on.shop===1&&on.lamp===1&&on.halo===1))raf=requestAnimationFrame(frame);
    };
    var go=function(){if(!raf)raf=requestAnimationFrame(frame)};
    var ptrOn=false;
    cv.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();px=(e.clientX-r.left)/r.width;py=1-(e.clientY-r.top)/r.height;ptrOn=true});
    cv.addEventListener('pointerleave',function(){ptrOn=false});
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();lost=true});
    cv.addEventListener('webglcontextrestored',function(){pics={};if(boot())load().then(function(){lost=false;last='';sign()})});
    var setKind=function(id){
      document.querySelectorAll('[name=shopkind]').forEach(function(r){r.checked=r.value===id});
      setKind.want=id;if(id===kind||!ready||!gl)return ready&&gl?0:(kind=prev=id);
      fetchPic(id).then(function(){if(setKind.want!==id||id===kind)return;prev=mix<.5?prev:kind;kind=id;mix=mix<.5?mix:0;go()}).catch(function(){});
    };
    var guess=function(t){
      t=t.toLowerCase();
      return /b(ä|ae)ck|brot|baker/.test(t)?'baeckerei':/blum|flor|flower|g(ä|ae)rtn|garten/.test(t)?'blumen':/caf|kaffe|coffee|kondit|gasth|wirt|restaurant|hotel|pizz/.test(t)?'cafe':/fris|haar|hair|salon|barber|beauty|kosmetik/.test(t)?'friseur':/tischl|schrein|schloss|werk|install|elektr|metall|holz|kfz|auto|technik|maler|dach|bau(?!er)/.test(t)?'werkstatt':'';
    };
    sign=function(){
      inp.placeholder=cur()==='de'?'Hier eintippen':'Type it here';
      if(!ready)return;
      var t=shown(),i=0;if(t===last)return;while(i<t.length&&t[i]===last[i])i++;
      if(split(t).length!==split(last||' ').length)i=Math.min(i,0);
      last=t;write3d(i);go();
    };
    var typedNow=function(){
      var t=clean(inp.value),q=guess(t);if(!chosen&&q)setKind(q);
      clearTimeout(idle);woke=!t;if(t)idle=setTimeout(function(){woke=true;go()},1300);
      sign();
    };
    inp.addEventListener('input',typedNow);
    inp.addEventListener('keydown',function(e){if(e.key==='Enter')inp.blur()});
    inp.addEventListener('focus',function(){
      typing=true;go();
      /* browsers bring the field into view, the sign should be in view too */
      setTimeout(function(){
        var r=cv.getBoundingClientRect(),f=inp.parentNode.getBoundingClientRect(),vh=window.visualViewport?visualViewport.height:innerHeight,d=r.top+r.height*.3-84;
        if(typing&&d<0&&f.bottom-d<vh)scrollBy({top:d,behavior:still?'auto':'smooth'});
      },380);
    });
    inp.addEventListener('blur',function(){typing=false;woke=true;go()});
    cv.addEventListener('click',function(){inp.focus({preventScroll:true})});
    addEventListener('resize',size);
    document.querySelectorAll('[name=shopkind]').forEach(function(r){r.addEventListener('change',function(){chosen=true;woke=true;setKind(r.value)})});
    var ask=new URLSearchParams(location.search),asked=ask.get('name'),trade=ask.get('shop');
    if(asked)inp.value=clean(asked).slice(0,40);
    if(KINDS.indexOf(trade)>=0){chosen=true;setKind(trade)}else if(asked&&guess(inp.value))setKind(guess(inp.value));
    var load=function(){
      var f=document.fonts&&document.fonts.load?document.fonts.load('600 40px Cinzel').catch(function(){}):null;
      return Promise.all([f].concat(gl?BASE.concat(kind).map(fetchPic):[new Promise(function(ok,no){var i=new Image();i.onload=function(){pics.plain=i;ok()};i.onerror=no;i.src='img/shop3d/plain.jpg'})]));
    };
    var begun=false,start=function(){
      if(begun)return;begun=true;size();if(!boot())document.querySelector('.trades').style.display='none';
      load().then(function(){ready=true;born=performance.now();last='';sign();var w=setKind.want;if(w&&w!==kind)setKind(w);go()}).catch(function(){begun=false});
    };
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(e,o){if(e[e.length-1].isIntersecting){o.disconnect();start()}},{rootMargin:'500px 0px'}).observe(cv);
      new IntersectionObserver(function(e){var was=seenShop;seenShop=e[e.length-1].isIntersecting;if(seenShop&&!was){if(on.shop<.02)born=performance.now();go()}},{threshold:.12}).observe(cv);
    }else{seenShop=true;start()}
    document.addEventListener('visibilitychange',function(){if(seenShop)go()});
    $('shopask').addEventListener('click',function(){
      var n=clean(inp.value),free=$('b-free');
      if(n&&(!free.value||free.dataset.auto===free.value)){free.value=(cur()==='de'?'einen Film für ':'a film for ')+n;free.dataset.auto=free.value}
      pick('spots');
    });
    /* phones get the share sheet (WhatsApp, Photos), computers a download */
    var hand=matchMedia('(pointer: coarse)').matches&&navigator.canShare&&window.File;
    if(hand&&navigator.canShare({files:[new File([''],'a.jpg',{type:'image/jpeg'})]})){$('shopsave').classList.add('share')}else hand=false;
    $('shopsave').addEventListener('click',function(){
      if(!ready||lost)return;
      var W=1600,H=1500,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
      if(gl){ /* everything lit, full size, then back to the live picture */
        var keep=[on,mix,edge,pa,cv.width,cv.height];on={sign:1,lamp:1,upl:1,upr:1,shop:1,halo:1};mix=1;edge=9;pa=0;cv.width=W;cv.height=H;
        draw([.5,.5,1,1],performance.now(),W,H);x.drawImage(cv,0,0);on=keep[0];mix=keep[1];edge=keep[2];pa=keep[3];cv.width=keep[4];cv.height=keep[5];raf=raf&&(cancelAnimationFrame(raf),0);frame(performance.now());
      }else plain(c,W,H,[.5,.5,1,1]);
      var s=x.createLinearGradient(0,1340,0,H);s.addColorStop(0,'rgba(8,13,21,0)');s.addColorStop(1,'rgba(8,13,21,.8)');x.fillStyle=s;x.fillRect(0,1340,W,160);
      x.fillStyle='#fff';x.font='600 36px Archivo, sans-serif';x.fillText('axiomstudios.at',44,H-44);
      c.toBlob(function(b){
        var name=(clean(inp.value)||'axiom').replace(/[^\p{L}\p{N}]+/gu,'-')+'-axiomstudios.jpg';
        var save=function(){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)};
        if(hand)navigator.share({files:[new File([b],name,{type:'image/jpeg'})]}).catch(function(e){if(e.name!=='AbortError')save()});else save();
      },'image/jpeg',.92);
    });
  }
  /* phones: call or write from anywhere on the page. Shows after the first screen, steps aside at the contact form and the footer */
  (function(){
  var barWa=root.dataset.barWa;
  if((form||barWa)&&'IntersectionObserver' in window){
    var bar=document.createElement('div'),mk=function(id,en,de){var a=document.createElement('a');a.id=id;a.innerHTML='<span class="en">'+en+'</span><span class="de">'+de+'</span>';bar.append(a);return a};
    bar.className='phonebar';bar.inert=true;
    mk('pb-tel','Call','Anrufen').href='tel:+4369010702616';
    var wa=mk('pb-wa','WhatsApp','WhatsApp');wa.target='_blank';wa.rel='noopener';wa.href=barWa||$('b-wa').href;
    if(form)wa.addEventListener('click',function(){wa.href=$('b-wa').href});
    document.body.append(bar);
    var seen=new Set(),far=false,show=function(){var on=far&&!seen.size;bar.classList.toggle('on',on);bar.inert=!on};
    var io=new IntersectionObserver(function(l){l.forEach(function(e){e.isIntersecting?seen.add(e.target):seen.delete(e.target)});show()});
    [$('contact'),document.querySelector('footer')].forEach(function(e){if(e)io.observe(e)});
    var far0=function(){var f=scrollY>innerHeight*.75;if(f!==far){far=f;show()}};
    addEventListener('scroll',far0,{passive:true});far0();
  }
  })();
})();
