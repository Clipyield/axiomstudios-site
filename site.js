(function(){
  var root=document.documentElement,KEY='axiom-lang',$=function(i){return document.getElementById(i)};
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches,narrow=matchMedia('(max-width:900px)');
  function cur(){return root.getAttribute('data-lang')==='de'?'de':'en'}
  function setLang(l,save){
    root.setAttribute('data-lang',l);root.lang=l;
    document.querySelectorAll('[data-set-lang]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.setLang===l))});
    document.querySelectorAll('[data-img-de]').forEach(function(i){i.src=i.getAttribute('data-img-'+l)});
    $('demofull').href='demo/waermepumpe/?lang='+l;
    var f=document.querySelector('#demoframe iframe');
    try{if(f&&f.contentWindow.__demo)f.contentWindow.__demo.setLang(l)}catch(e){}
    if(save){try{localStorage.setItem(KEY,l)}catch(e){}}
  }
  var s=null;try{s=localStorage.getItem(KEY)}catch(e){}
  s=(location.search.match(/[?&]lang=(de|en)\b/)||[])[1]||s;
  if(s!=='de'&&s!=='en')s=/^de/i.test((navigator.languages&&navigator.languages[0])||navigator.language||'en')?'de':'en';
  setLang(s,false);
  document.querySelectorAll('[data-set-lang]').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.setLang,true)})});
  $('demostart').addEventListener('click',function(){
    var f=document.createElement('iframe');f.src='demo/waermepumpe/?lang='+cur();f.title='LW-8 3D';f.setAttribute('allowfullscreen','');
    $('demoframe').replaceChildren(f);
  });

  /* film wall */
  var wall=$('wall'),films=[].slice.call(wall.querySelectorAll('.film')),at=0,timer=null,seen=true,held=false;
  var dlg=$('screen'),vid=$('scr-v');
  function open(i){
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
  wall.addEventListener('pointerleave',function(){held=false;arm()});
  wall.addEventListener('focusout',function(){held=false;arm()});
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;open(at)},{threshold:.15}).observe(wall);
    var near=new IntersectionObserver(function(es){
      if(!narrow.matches)return;
      es.forEach(function(e){if(e.isIntersecting)open(films.indexOf(e.target))});
    },{root:wall,threshold:.75});
    films.forEach(function(f){near.observe(f)});
  }
  document.addEventListener('visibilitychange',arm);

  /* full film with sound */
  function say(node){return node.querySelector('.'+cur()).textContent}
  document.querySelectorAll('[data-film]').forEach(function(b){b.addEventListener('click',function(){
    var l=cur(),src=films.filter(function(f){return f.dataset.film===b.dataset.film})[0];
    $('scr-t').textContent=say(src.querySelector('b'));
    $('scr-m').textContent=say(src.querySelector('small'));
    $('scr-d').textContent=say(src.querySelector('template').content);
    dlg.classList.toggle('wide',b.dataset.wide==='1');
    vid.poster=b.getAttribute('data-poster-'+l);vid.src=b.getAttribute('data-src-'+l);
    dlg.showModal();clearTimeout(timer);
    films.forEach(function(f){f.querySelector('video').pause()});
    vid.play().catch(function(){});
  })});
  $('shut').addEventListener('click',function(){dlg.close()});
  $('scr-c').addEventListener('click',function(){dlg.close()});
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',function(){vid.pause();vid.removeAttribute('src');vid.load();open(at)});
  open(0);
})();
