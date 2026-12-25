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

  /* the visitor's name on the shop sign: drawn on this device, nothing is sent */
  var cv=$('shopsign'),inp=$('shopname');
  if(cv&&cv.getContext){
    var g=cv.getContext('2d'),shop=new Image(),ready=false,born=[],raf=0,CX=441,CY=573,TILT=-.106,WIDE=322;
    var clean=function(t){return t.replace(/\s+/g,' ').trim()};
    var shown=function(){return (clean(inp.value)||(cur()==='de'?'Ihr Name':'Your name')).toUpperCase()};
    var font=function(px){g.font='600 '+px+'px Cinzel, Georgia, "Times New Roman", serif'};
    var split=function(t){ /* two lines when one would get too small to read */
      font(48);if(g.measureText(t).width<=WIDE*1.75||t.indexOf(' ')<0)return [t];
      var best=null;for(var i=1;i<t.length;i++)if(t[i]===' '){var d=Math.max(g.measureText(t.slice(0,i)).width,g.measureText(t.slice(i+1)).width);if(!best||d<best[0])best=[d,i]}
      return [t.slice(0,best[1]),t.slice(best[1]+1)];
    };
    var letters=function(line,px,y,n,now){
      font(px);var w=g.measureText(line).width,x=-w/2,busy=false;
      for(var i=0;i<line.length;i++){
        var a=still?1:Math.min(1,Math.max(0,(now-(born[n+i]||0))/240)),e=1-Math.pow(1-a,3),k=1.7-.7*e,cw=g.measureText(line[i]).width;
        var lx=x+g.measureText(line.slice(0,i+1)).width-cw;if(a<1)busy=true;
        g.save();g.translate(lx+cw/2,y-(1-e)*16);g.scale(k,k);g.globalAlpha=e;g.textAlign='center';g.textBaseline='alphabetic';
        g.fillStyle='rgba(22,8,5,.75)';g.fillText(line[i],1.6,2.2);
        g.fillStyle='#8a5a1c';g.fillText(line[i],.7,.9);
        var gold=g.createLinearGradient(0,-px*.72,0,0);gold.addColorStop(0,'#e9bd66');gold.addColorStop(.55,'#c98f38');gold.addColorStop(1,'#b87c2a');
        g.fillStyle=gold;g.fillText(line[i],0,0);g.restore();
      }
      return busy;
    };
    var draw=function(now){
      raf=0;if(!ready)return;
      var t=shown(),L=split(t),two=L.length>1,px=two?30:46,busy=false;
      font(100);L.forEach(function(s){px=Math.min(px,WIDE*100/g.measureText(s).width)});
      g.setTransform(1,0,0,1,0,0);g.drawImage(shop,0,0,960,1208);
      g.setTransform(1,TILT,-.01,1,CX,CY);
      if(two){busy=letters(L[0],px,-px*.13,0,now);busy=letters(L[1],px,px*.93,L[0].length+1,now)||busy}
      else busy=letters(t,px,px*.35,0,now);
      g.setTransform(1,0,0,1,0,0);
      if(busy)raf=requestAnimationFrame(draw);
    };
    var last='';
    sign=function(){
      var t=shown(),now=performance.now(),i=0;
      while(i<t.length&&t[i]===last[i])i++;
      for(var k=i;k<t.length;k++)born[k]=now+(k-i)*45;
      last=t;if(!raf)raf=requestAnimationFrame(draw);
    };
    var asked=null;try{asked=new URLSearchParams(location.search).get('name')}catch(e){}
    if(asked)inp.value=clean(asked).slice(0,40);
    inp.addEventListener('input',sign);
    inp.addEventListener('keydown',function(e){if(e.key==='Enter')inp.blur()});
    var start=function(){
      if(shop.src)return;
      var f=document.fonts&&document.fonts.load?document.fonts.load('600 40px Cinzel').catch(function(){}):null;
      shop.onload=function(){Promise.resolve(f).then(function(){ready=true;last='';sign()})};
      shop.src='img/shop-blank.jpg';
    };
    if('IntersectionObserver' in window)new IntersectionObserver(function(e,o){if(e.some(function(x){return x.isIntersecting})){start();o.disconnect()}},{rootMargin:'0px 0px -12% 0px'}).observe(cv);else start();
    $('shopask').addEventListener('click',function(){
      var n=clean(inp.value),free=$('b-free');
      if(n&&(!free.value||free.dataset.auto===free.value)){free.value=(cur()==='de'?'einen Film für ':'a film for ')+n;free.dataset.auto=free.value}
      pick('spots');
    });
    $('shopsave').addEventListener('click',function(){
      if(!ready)return;
      var c=document.createElement('canvas');c.width=960;c.height=1208;var x=c.getContext('2d');
      if(raf){cancelAnimationFrame(raf);raf=0}draw(1e15);x.drawImage(cv,0,0);
      var s=x.createLinearGradient(0,1080,0,1208);s.addColorStop(0,'rgba(8,13,21,0)');s.addColorStop(1,'rgba(8,13,21,.85)');x.fillStyle=s;x.fillRect(0,1080,960,128);
      x.fillStyle='#fff';x.font='600 30px Archivo, sans-serif';x.fillText('axiomstudios.at',32,1176);
      c.toBlob(function(b){
        var a=document.createElement('a');a.href=URL.createObjectURL(b);
        a.download=(clean(inp.value)||'axiom').replace(/[^\p{L}\p{N}]+/gu,'-')+'-miniatur.jpg';
        document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
      },'image/jpeg',.92);
    });
  }
})();
