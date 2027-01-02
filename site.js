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
    if($('demoboard'))$('demoboard').href='demo/waermepumpe/?board=1&lang='+l;
    if(write)write();
    if(sign)sign();
    var f=document.querySelector('#demoframe iframe');
    try{if(f&&f.contentWindow.__demo)f.contentWindow.__demo.setLang(l)}catch(e){}
    if(save){root.removeAttribute('data-hint');try{localStorage.setItem(KEY,l)}catch(e){}}
  }
  var write=null,sign=null;
  var s=null;try{s=localStorage.getItem(KEY)}catch(e){}
  s=(location.search.match(/[?&]lang=(de|en)\b/)||[])[1]||s;
  var asked=/[?&]lang=(de|en)\b/.test(location.search);
  if(s!=='de'&&s!=='en')s='de';
  if(root.dataset.only)s=root.dataset.only;
  setLang(s,asked&&!root.dataset.only);
  document.querySelectorAll('.enhint').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();setLang('en',true);var t=document.querySelector('[data-set-lang=en]');if(t)t.focus({preventScroll:true})})});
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

  /* the visitor's name above the door: typing it wakes the little town up. Drawn on this device, nothing is sent */
  var cv=$('shopsign'),inp=$('shopname');
  if(cv&&cv.getContext){
    var W=960,H=1208,art=document.createElement('canvas');art.width=W;art.height=H;
    var out=cv.getContext('2d'),g=art.getContext('2d'),near=0,typing=false,CX=441,CY=573,TILT=-.106,WIDE=338,BOX=[216,624];
    var KINDS=['blumen','cafe','friseur','werkstatt'],pics={},base=new Image(),ready=false;
    var born=[],last='',raf=0,seenShop=false,kind='',prev='',swapAt=-1e9,chosen=false,woke=false,idle=0,t0=0;
    /* x, y, radius; the letters light them one after the other */
    var LIGHTS=[[441,580,250],[430,770,290],[213,378,78],[325,368,78],[438,357,78],[547,346,78],[654,340,78],[52,693,85],[40,540,85],[740,508,80],[862,352,75],[912,390,75],[850,490,75],[895,533,75]];
    var lamps=[[113,728,150],[775,636,170]],level=LIGHTS.map(function(){return 0}),day=0;
    var dark=document.createElement('canvas');dark.width=W/2;dark.height=H/2;var k=dark.getContext('2d');
    var flakes=[];for(var i=0;i<70;i++)flakes.push([Math.random()*W,Math.random()*H,1.2+Math.pow(Math.random(),3)*5,Math.random()*6.3]);
    /* the queue: everybody hops one place forward, the one in front is served and leaves, then joins again at the back.
       sheet x, width, height, home x, home y, foot x, foot y */
    var folk=new Image(),CREW=[[0,154,408,0,833,95,1238],[158,124,390,105,818,178,1206],[286,128,370,225,838,285,1202],[418,86,218,319,983,365,1198],[508,116,289,396,879,452,1168]],PAIR=[[628,150,326,553,882],[782,124,263,671,945]];
    var SLOT=[[82,1234],[178,1212],[276,1204],[366,1192],[456,1168]],line=0,TURN=3.4,wokeAt=-1e9,was=false,slow=matchMedia('(pointer: coarse)').matches,drawn=0;
    var depth=function(y){return 1+(y-1200)*.0021};
    var ease=function(v){v=v<0?0:v>1?1:v;return v*v*(3-2*v)};
    /* the town is lit: a little jump of joy runs along the line */
    var cheer=function(now,i){var a=(now-wokeAt)/1000-.25-i*.13;return still||a<0||a>.84?0:Math.abs(Math.sin(a/.42*3.1416))*(a<.42?24:12)};
    /* whoever was served carries a paper bag with the first letter of the visitor's name */
    var bag=function(x,y,f){
      var c=clean(inp.value).charAt(0).toUpperCase();g.save();g.translate(x,y);g.rotate(.05);g.scale(f,f);
      g.strokeStyle='#8a5f35';g.lineWidth=3;g.beginPath();g.arc(0,-31,10,3.3,6.12);g.stroke();
      var p=g.createLinearGradient(-25,0,25,0);p.addColorStop(0,'#d9ad74');p.addColorStop(.7,'#c08f56');p.addColorStop(1,'#8f6236');
      g.fillStyle=p;g.beginPath();g.moveTo(-23,-32);g.lineTo(23,-32);g.lineTo(26,30);g.lineTo(-26,30);g.closePath();g.fill();
      g.fillStyle='rgba(70,38,14,.28)';g.fillRect(-23,-32,46,5);
      font(34);g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#4a2413';g.fillText(c,0,15);g.restore();
    };
    var queue=function(now){
      if(!folk.width)return;
      var step=Math.floor(line),u=(line-step)*TURN,all=CREW.map(function(p,i){
        var s=(i+step)%5,x,y,hop=0,mv=0; /* s: place in the queue, 4 is at the counter */
        if(s===4){ /* served, off along the street behind the two in front */
          var e=(u-.1)/2.1;if(e<1){var q=ease(e);x=SLOT[4][0]+q*600;y=SLOT[4][1]-46*Math.sin(Math.min(1,q*1.5)*1.571)+q*18;hop=e>0?e*7:0;mv=e>0&&e<1?1:0}
          else{var b=(u-2.25)/1.05;if(b<=0)return null;var c=ease(b);x=-110+c*(SLOT[0][0]+110);y=SLOT[0][1];hop=b*3;mv=b<1?1:0}
        }else{
          var a=(u-.45-(3-s)*.17)/.8,k=ease(a),f=SLOT[s],t=SLOT[s+1];x=f[0]+(t[0]-f[0])*k;y=f[1]+(t[1]-f[1])*k;hop=a*2;mv=a>0&&a<1?1:0;
        }
        return {p:p,x:x,y:y,bag:s===4&&u>.1&&u<2.25&&!!clean(inp.value),up:(mv?Math.abs(Math.sin(hop*3.1416))*15:0)+cheer(now,s),tilt:mv?Math.sin(hop*3.1416)*.05:Math.sin(now/620+i*1.9)*.011,z:depth(y)/depth(p[6])};
      }).filter(Boolean).sort(function(a,b){return a.y-b.y});
      all.forEach(function(m){ /* soft shadow on the stones */
        var w=52*depth(m.y),s=g.createRadialGradient(0,0,2,0,0,w);s.addColorStop(0,'rgba(12,8,6,'+(.5-m.up*.014)+')');s.addColorStop(1,'rgba(12,8,6,0)');
        g.save();g.translate(m.x,m.y-6);g.scale(1,.3);g.fillStyle=s;g.fillRect(-w,-w,2*w,2*w);g.restore();
      });
      all.forEach(function(m){var p=m.p;g.save();g.translate(m.x,m.y-m.up);g.rotate(m.tilt);g.scale(m.z,m.z);g.drawImage(folk,p[0],0,p[1],p[2],p[3]-p[5],p[4]-p[6],p[1],p[2]);if(m.bag){var f=Math.max(.72,Math.min(1,p[2]/360));bag(44*f,-112*f,f)}g.restore()});
      PAIR.forEach(function(p){g.drawImage(folk,p[0],0,p[1],p[2],p[3],p[4],p[1],p[2])});
    };
    var clean=function(t){return t.replace(/\s+/g,' ').trim()};
    var shown=function(){return (clean(inp.value)||(cur()==='de'?'Ihr Name':'Your name')).toUpperCase()};
    var font=function(px){g.font='600 '+px+'px Cinzel, Georgia, "Times New Roman", serif'};
    var split=function(t){ /* two lines when one would get too small to read */
      font(48);if(g.measureText(t).width<=WIDE*1.55||t.indexOf(' ')<0)return [t];
      var best=null;for(var i=1;i<t.length;i++)if(t[i]===' '){var d=Math.max(g.measureText(t.slice(0,i)).width,g.measureText(t.slice(i+1)).width);if(!best||d<best[0])best=[d,i]}
      return [t.slice(0,best[1]),t.slice(best[1]+1)];
    };
    var letters=function(line,px,y,n,now){
      font(px);var x=-g.measureText(line).width/2;
      for(var i=0;i<line.length;i++){
        var a=still?1:Math.min(1,Math.max(0,(now-(born[n+i]||0))/260)),e=1-Math.pow(1-a,3),z=1.7-.7*e,cw=g.measureText(line[i]).width;
        var lx=x+g.measureText(line.slice(0,i+1)).width-cw;
        g.save();g.translate(lx+cw/2,y-(1-e)*18);g.scale(z,z);g.globalAlpha=e;g.textAlign='center';g.textBaseline='alphabetic';
        g.fillStyle='rgba(22,8,5,.75)';g.fillText(line[i],1.8,2.5);
        g.fillStyle='#8a5a1c';g.fillText(line[i],.8,1);
        var gold=g.createLinearGradient(0,-px*.72,0,0);gold.addColorStop(0,'#f3cb78');gold.addColorStop(.55,'#d49a40');gold.addColorStop(1,'#bd822e');
        g.fillStyle=gold;g.fillText(line[i],0,0);g.restore();
      }
    };
    var shopPic=function(id,a){if(id&&pics[id]&&pics[id].ok&&a>0){g.globalAlpha=a;g.drawImage(pics[id],BOX[0],BOX[1]);g.globalAlpha=1}};
    var paint=function(now,done){
      g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(base,0,0,W,H);
      var a=done||still?1:Math.min(1,Math.max(0,(now-swapAt)/450));
      if(a<1)shopPic(prev,kind?1:1-a);
      shopPic(kind,a);queue(now);
      var t=shown(),L=split(t),px=L.length>1?37:64;
      font(100);L.forEach(function(s){px=Math.min(px,WIDE*100/g.measureText(s).width)});
      g.setTransform(1,TILT,-.01,1,CX,CY);
      if(L.length>1){letters(L[0],px,-px*.1,0,now);letters(L[1],px,px*.86,L[0].length+1,now)}else letters(t,px,px*.35,0,now);
      g.setTransform(1,0,0,1,0,0);
      if(!done&&day<.995){ /* night over the town, with holes where a light is on */
        k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-over';k.clearRect(0,0,W/2,H/2);
        k.globalAlpha=1-day;k.fillStyle='rgba(6,12,30,.52)';k.fillRect(0,0,W/2,H/2);k.globalAlpha=1;
        k.globalCompositeOperation='destination-out';k.setTransform(.5,0,0,.5,0,0);
        var hole=function(l,v){if(v<=0)return;var r=k.createRadialGradient(l[0],l[1],l[2]*.12,l[0],l[1],l[2]);r.addColorStop(0,'rgba(0,0,0,'+v+')');r.addColorStop(.45,'rgba(0,0,0,'+v*.72+')');r.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=r;k.fillRect(l[0]-l[2],l[1]-l[2],l[2]*2,l[2]*2)};
        lamps.forEach(function(l,i){hole(l,.82+.06*Math.sin(now/310+i*2)*Math.sin(now/97+i))});
        hole(LIGHTS[0],.85);LIGHTS.forEach(function(l,i){hole(l,level[i])});
        g.drawImage(dark,0,0,W,H);
      }
    };
    var caret=function(){ /* a gold cursor on the sign itself */
      var L=split(shown()),px=L.length>1?37:64,t=L[L.length-1];if(!clean(inp.value))return;
      font(100);L.forEach(function(s){px=Math.min(px,WIDE*100/g.measureText(s).width)});font(px);
      var x=Math.min(178,g.measureText(t).width/2+5),y=L.length>1?px*.86:px*.35;
      g.setTransform(1,TILT,-.01,1,CX,CY);g.fillStyle='#f6c680';g.fillRect(x,y-px*.76,3,px*.8);g.setTransform(1,0,0,1,0,0);
    };
    var snow=function(now,dt){
      g.fillStyle='#fff';
      flakes.forEach(function(f){
        f[1]+=(16+f[2]*13)*dt;f[0]+=Math.sin(now/1300+f[3])*9*dt;if(f[1]>H+8){f[1]=-8;f[0]=Math.random()*W}
        g.globalAlpha=f[2]>3.4?.28:.62;g.beginPath();g.arc(f[0],f[1],f[2],0,6.3);g.fill();
      });g.globalAlpha=1;
    };
    /* the camera: close to the sign while the name is typed, back out when the town wakes up */
    var show=function(dt){
      var to=typing&&!woke&&!still?1:0;near+=(to-near)*Math.min(1,dt*(to?3.2:2.2));if(Math.abs(to-near)<.002)near=to;
      var e=near*near*(3-2*near),w=940-330*e,h=w*cv.height/cv.width,cx=470-29*e,far=H-h/2-6,cy=far+(595-far)*e;
      out.drawImage(art,cx-w/2,cy-h/2,w,h,0,0,cv.width,cv.height);
    };
    var fit=function(){var h=Math.round(960*cv.clientHeight/cv.clientWidth)||900;if(h!==cv.height){cv.height=h;go()}};
    var frame=function(now){
      raf=0;if(!ready)return;
      if(slow&&!still&&now-drawn<30){raf=requestAnimationFrame(frame);return}drawn=now; /* phones: 30 pictures a second are enough */
      if(woke&&!was)wokeAt=now;was=woke;
      var dt=Math.min(.05,(now-t0)/1000||0);t0=now;
      var typed=clean(inp.value).length,want=woke?LIGHTS.length:Math.min(LIGHTS.length,2+Math.ceil(typed*1.5));
      level.forEach(function(v,i){level[i]=still?(i<want?1:0):Math.max(0,Math.min(1,v+(i<want?3.4:-2.4)*dt*(woke?Math.max(.35,1-i*.05):1)))});
      day=still?(woke?1:0):Math.max(0,Math.min(1,day+(woke?.9:-1.6)*dt));
      if(!still)line+=dt/TURN*(woke?1.25:1);
      paint(now);if(typing&&!woke&&!still&&now%1060<560)caret();if(!still)snow(now,dt);show(dt);if(!still){if(seenShop&&!document.hidden)raf=requestAnimationFrame(frame)}
    };
    var go=function(){if(!raf)raf=requestAnimationFrame(frame)};
    var setKind=function(id){
      if(id==='baeckerei')id='';
      document.querySelectorAll('[name=shopkind]').forEach(function(r){r.checked=r.value===(id||'baeckerei')});
      if(id===kind)return;
      setKind.want=id;
      var turn=function(){if(setKind.want!==id)return;prev=kind;kind=id;swapAt=performance.now();go()};
      if(!id||(pics[id]&&pics[id].ok))return turn();
      if(!pics[id]){pics[id]=new Image();pics[id].src='img/street-'+id+'.jpg'}
      pics[id].addEventListener('load',function(){this.ok=true;turn()});
    };
    var guess=function(t){
      t=t.toLowerCase();
      return /b(ä|ae)ck|brot|baker/.test(t)?'baeckerei':/blum|flor|flower|g(ä|ae)rtn|garten/.test(t)?'blumen':/caf|kaffe|coffee|kondit|gasth|wirt|restaurant|hotel|pizz/.test(t)?'cafe':/fris|haar|hair|salon|barber|beauty|kosmetik/.test(t)?'friseur':/tischl|schrein|schloss|werk|install|elektr|metall|holz|kfz|auto|technik|maler|dach|bau(?!er)/.test(t)?'werkstatt':'';
    };
    sign=function(){
      inp.placeholder=cur()==='de'?'z. B. Bäckerei Huber':'e.g. Huber Bakery';
      var t=shown(),now=performance.now(),i=0;
      while(i<t.length&&t[i]===last[i])i++;
      for(var j=i;j<t.length;j++)born[j]=now+(j-i)*45;
      last=t;go();
    };
    var typedNow=function(){
      var t=clean(inp.value),q=guess(t);if(!chosen&&q)setKind(q);
      clearTimeout(idle);if(t)idle=setTimeout(function(){woke=true;go()},1100);woke=false;
      sign();
    };
    inp.addEventListener('input',typedNow);
    inp.addEventListener('keydown',function(e){if(e.key==='Enter')inp.blur()});
    inp.addEventListener('focus',function(){typing=true;go()});
    inp.addEventListener('blur',function(){typing=false;if(clean(inp.value))woke=true;go()});
    cv.addEventListener('click',function(){inp.focus({preventScroll:true})});
    fit();addEventListener('resize',fit);
    document.querySelectorAll('[name=shopkind]').forEach(function(r){r.addEventListener('change',function(){chosen=true;setKind(r.value);woke=true;go()})});
    var ask=new URLSearchParams(location.search),asked=ask.get('name'),trade=ask.get('shop');
    if(asked)inp.value=clean(asked).slice(0,40);
    if(KINDS.indexOf(trade)>=0){chosen=true;setKind(trade)}
    var start=function(){
      if(base.src)return;
      var f=document.fonts&&document.fonts.load?document.fonts.load('600 40px Cinzel').catch(function(){}):null;
      base.onload=function(){Promise.resolve(f).then(function(){ready=true;last='';if(clean(inp.value))typedNow();else sign()})};
      folk.onload=function(){if(ready)go()};folk.src='img/queue.webp?v=2';base.src='img/street.jpg';
    };
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){seenShop=e[e.length-1].isIntersecting;if(seenShop){start();go()}},{rootMargin:'0px 0px -8% 0px'}).observe(cv);else{seenShop=true;start()}
    document.addEventListener('visibilitychange',function(){if(seenShop)go()});
    $('shopask').addEventListener('click',function(){
      var n=clean(inp.value),free=$('b-free'),de=cur()==='de',id=kind||'baeckerei';
      var mine={baeckerei:['meine Bäckerei','my bakery'],blumen:['meinen Blumenladen','my flower shop'],cafe:['mein Café','my café'],friseur:['meinen Friseursalon','my hair salon'],werkstatt:['meine Werkstatt','my workshop']}[id][de?0:1];
      var whose=n?(de?'„'+n+'“':'“'+n+'”'):'';
      if(chosen&&!(n&&guess(n)===id))whose=mine+(whose?' '+whose:''); /* no "meine Bäckerei Bäckerei Huber" */
      if(whose&&(!free.value||free.dataset.auto===free.value)){free.value=(de?'einen Werbefilm für ':'an ad film for ')+whose;free.dataset.auto=free.value}
      pick('spots');
    });
    /* phones get the share sheet (WhatsApp, Photos), computers a download */
    var hand=matchMedia('(pointer: coarse)').matches&&navigator.canShare&&window.File;
    if(hand&&navigator.canShare({files:[new File([''],'a.jpg',{type:'image/jpeg'})]})){$('shopsave').classList.add('share')}else hand=false;
    $('shopsave').addEventListener('click',function(){
      if(!ready)return;
      var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d'),now=performance.now();
      paint(1e15,true);if(!still)snow(now,0);x.drawImage(art,0,0);go();
      var s=x.createLinearGradient(0,1080,0,H);s.addColorStop(0,'rgba(8,13,21,0)');s.addColorStop(1,'rgba(8,13,21,.85)');x.fillStyle=s;x.fillRect(0,1080,W,128);
      x.fillStyle='#fff';x.font='600 30px Archivo, sans-serif';x.fillText('axiomstudios.at',32,1176);
      c.toBlob(function(b){
        var name=(clean(inp.value)||'axiom').replace(/[^\p{L}\p{N}]+/gu,'-')+'-miniatur.jpg';
        var save=function(){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)};
        if(hand)navigator.share({files:[new File([b],name,{type:'image/jpeg'})]}).catch(function(e){if(e.name!=='AbortError')save()});else save();
      },'image/jpeg',.92);
    });
  }
  /* phones: call or write from anywhere on the page. Shows after the first screen, steps aside at the shop's own buttons, the contact form and the footer */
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
    [$('contact'),$('shop')&&$('shop').querySelector('.act'),document.querySelector('footer')].forEach(function(e){if(e)io.observe(e)});
    var far0=function(){var f=scrollY>innerHeight*.75;if(f!==far){far=f;show()}};
    addEventListener('scroll',far0,{passive:true});far0();
  }
  })();
})();
