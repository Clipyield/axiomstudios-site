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
  setLang(s,false);
  document.querySelectorAll('[data-set-lang]').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.setLang,true)})});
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
    new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;open(at)},{threshold:.15}).observe(wall);
    var near=new IntersectionObserver(function(es){
      if(!narrow.matches)return;
      es.forEach(function(e){if(e.isIntersecting)open(films.indexOf(e.target))});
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
  open(0);

  /* 3D preview against finished film */
  if($('cut'))$('cut').addEventListener('input',function(){$('compare').style.setProperty('--cut',this.value+'%')});

  /* the message writes itself; nothing is stored or sent from here */
  var form=$('brief');
  if(form){
    var need=(location.search.match(/[?&]need=(spots|product|social|auto)\b/)||[])[1];
    write=function(){
      var l=cur(),de=l==='de',v=function(n){var c=form.querySelector('[name='+n+']:checked');return c?c.dataset[l]:''};
      var t=(de?'Hallo Okan, ich interessiere mich für ':'Hello Okan, I am interested in ')+(v('need')||(de?'einen Film':'a film'))+'.';
      if(v('where'))t+=(de?' Einsatz: ':' Use: ')+v('where')+'.';
      if(v('when'))t+=(de?' Zeitplan: ':' Timing: ')+v('when')+'.';
      var free=$('b-free').value.trim();if(free)t+=(de?' Es geht um: ':' It is about: ')+free;
      $('b-msg').textContent=t;
      $('b-wa').href='https://wa.me/4369010702616?text='+encodeURIComponent(t);
      $('b-mail').href='mailto:okan@axiomstudios.at?subject='+encodeURIComponent(de?'Meine Filmidee':'My film idea')+'&body='+encodeURIComponent(t);
    };
    var pick=function(n){var r=$('b-need-'+n);if(r){r.checked=true;write()}};
    form.addEventListener('input',write);
    form.addEventListener('submit',function(e){e.preventDefault()});
    document.querySelectorAll('[data-need]').forEach(function(a){a.addEventListener('click',function(){pick(a.dataset.need)})});
    if(need)pick(need);else write();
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
      shopPic(kind,a);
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
      var e=near*near*(3-2*near),w=900-290*e,h=w*cv.height/cv.width,cx=450-9*e,cy=637-42*e;
      out.drawImage(art,cx-w/2,cy-h/2,w,h,0,0,cv.width,cv.height);
    };
    var fit=function(){var h=Math.round(960*cv.clientHeight/cv.clientWidth)||900;if(h!==cv.height){cv.height=h;go()}};
    var frame=function(now){
      raf=0;if(!ready)return;
      var dt=Math.min(.05,(now-t0)/1000||0);t0=now;
      var typed=clean(inp.value).length,want=woke?LIGHTS.length:Math.min(LIGHTS.length,2+Math.ceil(typed*1.5));
      level.forEach(function(v,i){level[i]=still?(i<want?1:0):Math.max(0,Math.min(1,v+(i<want?3.4:-2.4)*dt*(woke?Math.max(.35,1-i*.05):1)))});
      day=still?(woke?1:0):Math.max(0,Math.min(1,day+(woke?.9:-1.6)*dt));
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
      if(!pics[id]){pics[id]=new Image();pics[id].src='img/shop-'+id+'.jpg'}
      pics[id].addEventListener('load',function(){this.ok=true;turn()});
    };
    var guess=function(t){
      t=t.toLowerCase();
      return /b(ä|ae)ck|brot|baker/.test(t)?'baeckerei':/blum|flor|flower|g(ä|ae)rtn|garten/.test(t)?'blumen':/caf|kaffe|coffee|kondit|gasth|wirt|restaurant|hotel|pizz/.test(t)?'cafe':/fris|haar|hair|salon|barber|beauty|kosmetik/.test(t)?'friseur':/tischl|schrein|schloss|werk|install|elektr|metall|holz|kfz|auto|technik|maler|dach|bau(?!er)/.test(t)?'werkstatt':'';
    };
    sign=function(){
      inp.placeholder=cur()==='de'?'Hier eintippen':'Type it here';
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
      base.src='img/shop-blank.jpg';
    };
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){seenShop=e[e.length-1].isIntersecting;if(seenShop){start();go()}},{rootMargin:'0px 0px -8% 0px'}).observe(cv);else{seenShop=true;start()}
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
})();
