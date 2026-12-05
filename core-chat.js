/* AXIOM.core chat: a small scripted helper for axiomstudios.at.
   Runs fully in the browser. Nothing typed here is sent or stored anywhere.
   Answers only from the facts on this site; everything else points to Fiverr or email. */
(function(){
  var FIVERR='https://www.fiverr.com/axiom_ind', MAIL='okan@axiomstudios.at';
  var root=document.documentElement;
  function lang(){return root.getAttribute('data-lang')==='de'?'de':'en'}

  var T={
    en:{open:'Ask .core',title:'AXIOM.core',sub:'Quick answers · nothing you type is stored',
      ph:'Type a question…',send:'Send',close:'Close chat',
      hello:'Hi, I\'m .core. Ask me what AXIOM.core does or what the studio makes. For orders I\'ll point you to Fiverr.',
      fiverr:'Open Fiverr',mail:'Write an email',demo:'Ask for a demo'},
    de:{open:'.core fragen',title:'AXIOM.core',sub:'Schnelle Antworten · nichts wird gespeichert',
      ph:'Frage eingeben…',send:'Senden',close:'Chat schließen',
      hello:'Hallo, ich bin .core. Fragen Sie mich, was AXIOM.core macht oder was das Studio produziert. Für Bestellungen verweise ich auf Fiverr.',
      fiverr:'Fiverr öffnen',mail:'E-Mail schreiben',demo:'Demo anfragen'}
  };

  /* Each topic: keywords (lowercase, both languages), answer per language, optional links. */
  var TOPICS=[
    {id:'core',chip:{en:'What is AXIOM.core?',de:'Was ist AXIOM.core?'},
     k:['what is','was ist','core','axiom.core','erklär','explain','überblick'],
     a:{en:'AXIOM.core runs the busywork of a small company: orders, invoices, customer updates and posts. There is one helper per job, all on a computer you own, under your company\'s name. Nothing goes out without your tap.',
        de:'AXIOM.core erledigt die Routinearbeit im kleinen Betrieb: Bestellungen, Rechnungen, Kundenupdates und Postings. Es gibt einen Helfer pro Aufgabe, alles auf Ihrem eigenen Rechner, unter Ihrem Firmennamen. Nichts geht raus ohne Ihren Klick.'},
     links:['fiverr','demo']},
    {id:'tasks',chip:{en:'What can it do?',de:'Was kann es?'},
     k:['can it','kann es','kann core','can core','tasks','aufgaben','orders','bestellungen','invoice','rechnung','customer','kunde','helper','helfer','job','do for','machen für','erledig'],
     a:{en:'Typical jobs: handling orders, preparing invoices, sending customer updates and posting to your social channels. Each job gets its own helper, and you approve before anything leaves. Tell us your routine and we check what fits.',
        de:'Typische Aufgaben: Bestellungen bearbeiten, Rechnungen vorbereiten, Kundenupdates verschicken und auf Ihren Social-Kanälen posten. Jede Aufgabe hat ihren eigenen Helfer, und Sie geben frei, bevor etwas rausgeht. Beschreiben Sie Ihre Abläufe, wir prüfen, was passt.'},
     links:['demo']},
    {id:'privacy',chip:{en:'Where does my data stay?',de:'Wo bleiben meine Daten?'},
     k:['data','daten','privacy','datenschutz','secure','sicher','cloud','server','own pc','eigenen','computer','rechner','pc','gdpr','dsgvo'],
     a:{en:'AXIOM.core runs on a computer you own, under your company\'s name. Your helpers work there, and nothing is sent without your tap.',
        de:'AXIOM.core läuft auf Ihrem eigenen Rechner, unter Ihrem Firmennamen. Die Helfer arbeiten dort, und nichts wird ohne Ihren Klick verschickt.'}},
    {id:'price',chip:{en:'How do I order?',de:'Wie bestelle ich?'},
     k:['price','preis','cost','kost','how much','wie viel','wieviel','order','bestelle','bestellen','buy','kauf','book','buch','fiverr','package','paket','pay','zahl','€','eur','dollar'],
     a:{en:'You can book AXIOM.core and our studio work directly on Fiverr. The packages and details are listed there.',
        de:'Sie können AXIOM.core und unsere Studioarbeit direkt auf Fiverr buchen. Dort finden Sie die Pakete und alle Details.'},
     links:['fiverr']},
    {id:'demo',k:['demo','test','try','ausprobier','see it','zeigen','call','anruf','meeting','termin'],
     a:{en:'Happy to show you AXIOM.core. Write a short email about your company and the jobs you want off your desk, and we set up a demo.',
        de:'Wir zeigen Ihnen AXIOM.core gern. Schreiben Sie kurz per E-Mail, was Ihr Betrieb macht und welche Aufgaben Sie loswerden möchten, dann vereinbaren wir eine Demo.'},
     links:['demo','fiverr']},
    {id:'studio',chip:{en:'What does the studio make?',de:'Was macht das Studio?'},
     k:['studio','service','leistung','angebot','offer','ad','ads','anzeige','spot','werbe','film','video','commercial','brand','marke','3d','product','produkt'],
     a:{en:'AXIOM.studios makes ad spots and brand films for the feed, product films with interactive 3D guides, social media management, and automations that cut, caption and schedule content. You can see examples in the Work section above.',
        de:'AXIOM.studios macht Werbespots und Imagefilme für den Feed, Produktfilme mit interaktiven 3D-Guides, Social-Media-Betreuung und Automatisierungen, die Inhalte schneiden, untertiteln und einplanen. Beispiele sehen Sie oben im Bereich Arbeiten.'},
     links:['fiverr','mail']},
    {id:'social',k:['social','instagram','tiktok','youtube','linkedin','posting','post','caption','report','redaktion'],
     a:{en:'For social media we do the posting plan, captions written natively for every market, posting on Instagram, TikTok, YouTube and LinkedIn, and a plain monthly report on what worked.',
        de:'Für Social Media übernehmen wir den Redaktionsplan, Texte, die in jeder Sprache natürlich klingen, das Posting auf Instagram, TikTok, YouTube und LinkedIn und einen verständlichen Monatsbericht.'},
     links:['fiverr','mail']},
    {id:'contact',chip:{en:'Contact',de:'Kontakt'},
     k:['contact','kontakt','email','e-mail','mail','phone','telefon','reach','erreich','where','wo','address','adresse','who','wer'],
     a:{en:'AXIOM.studios is Okan Urhan\'s studio in Seekirchen am Wallersee, Salzburg, Austria. Email okan@axiomstudios.at or call +43 690 10702616.',
        de:'AXIOM.studios ist das Studio von Okan Urhan in Seekirchen am Wallersee, Salzburg, Österreich. E-Mail an okan@axiomstudios.at oder Anruf unter +43 690 10702616.'},
     links:['mail']},
    {id:'hi',k:['hi','hello','hey','hallo','servus','grüß','moin','guten'],
     a:{en:'Hi! What would you like to know about AXIOM.core or the studio?',
        de:'Hallo! Was möchten Sie über AXIOM.core oder das Studio wissen?'}},
    {id:'thanks',k:['thank','thx','danke','merci','super','great','perfekt'],
     a:{en:'You\'re welcome. When you\'re ready, you can book on Fiverr.',
        de:'Gern geschehen. Wenn Sie so weit sind, können Sie auf Fiverr buchen.'},
     links:['fiverr']}
  ];
  var FALLBACK={en:'I only know the basics about AXIOM.core and the studio. For anything else, Okan answers personally by email, or you can see everything on Fiverr.',
                de:'Ich kenne nur die Grundlagen zu AXIOM.core und dem Studio. Alles andere beantwortet Okan persönlich per E-Mail, oder Sie finden alles auf Fiverr.'};

  function norm(s){return (' '+s.toLowerCase().replace(/[?!.,;:()"']/g,' ').replace(/\s+/g,' ')+' ')}
  function match(q){
    var n=norm(q),best=null,score=0;
    TOPICS.forEach(function(t){
      var s=0;t.k.forEach(function(k){
        var hit=k.length<=3?n.indexOf(' '+k+' ')>-1:n.indexOf(k)>-1;
        if(hit)s+=k.length>4?2:1;
      });
      /* greetings only win when nothing else matched */
      if(t.id==='hi'&&s)s=0.5;
      if(s>score){score=s;best=t}
    });
    return best;
  }

  var weft=null,weftT=0;
  function face(state,ms){if(!weft)return;clearTimeout(weftT);weft.setState(state);if(ms)weftT=setTimeout(function(){weft.setState(input.value?'listening':'idle')},ms)}
  function mountWeft(){if(weft||!window.WeftAvatar)return;weft=window.WeftAvatar.mount(panel.querySelector('.cc-av canvas'),44);face('greeting',2600)}
  var ws=document.createElement('script');ws.src='weft_avatar.js';ws.onload=function(){if(!panel.hidden)mountWeft()};document.head.appendChild(ws);
  var css=document.createElement('link');css.rel='stylesheet';css.href='core-chat.css';document.head.appendChild(css);

  var btn=document.createElement('button');
  btn.type='button';btn.className='cc-open';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','cc-panel');
  var panel=document.createElement('section');
  panel.id='cc-panel';panel.className='cc-panel';panel.hidden=true;panel.setAttribute('aria-label','AXIOM.core chat');
  panel.innerHTML='<div class="cc-head"><span class="cc-av" aria-hidden="true"><canvas></canvas></span><div><b class="cc-title"></b><small class="cc-sub"></small></div><button type="button" class="cc-x">×</button></div>'+
    '<div class="cc-log" role="log" aria-live="polite"></div><div class="cc-chips"></div>'+
    '<form class="cc-form" autocomplete="off"><input class="cc-in" maxlength="200" aria-label=""><button class="cc-send" type="submit"></button></form>';
  document.body.appendChild(panel);document.body.appendChild(btn);

  var log=panel.querySelector('.cc-log'),chips=panel.querySelector('.cc-chips'),
      form=panel.querySelector('.cc-form'),input=panel.querySelector('.cc-in');

  function linkEl(kind){
    var L=T[lang()],a=document.createElement('a');a.className='cc-link';
    if(kind==='fiverr'){a.href=FIVERR;a.target='_blank';a.rel='noopener';a.textContent=L.fiverr}
    else if(kind==='demo'){a.href='mailto:'+MAIL+'?subject='+encodeURIComponent(lang()==='de'?'Demo AXIOM.core':'AXIOM.core demo');a.textContent=L.demo}
    else{a.href='mailto:'+MAIL;a.textContent=L.mail}
    return a;
  }
  function say(who,text,links){
    var m=document.createElement('div');m.className='cc-msg cc-'+who;
    var p=document.createElement('p');p.textContent=text;m.appendChild(p);
    if(links&&links.length){var r=document.createElement('div');r.className='cc-links';links.forEach(function(k){r.appendChild(linkEl(k))});m.appendChild(r)}
    log.appendChild(m);log.scrollTop=log.scrollHeight;
  }
  function answer(q){
    var t=match(q),l=lang();
    face('thinking');
    setTimeout(function(){t?say('bot',t.a[l],t.links):say('bot',FALLBACK[l],['mail','fiverr']);face(t?'answering':'asking',2800)},900);
  }
  function ask(q){q=q.trim();if(!q)return;say('me',q);answer(q)}
  function render(){
    var L=T[lang()];
    btn.innerHTML='<span class="cc-dot" aria-hidden="true"></span>'+L.open;
    panel.querySelector('.cc-title').textContent=L.title;
    panel.querySelector('.cc-sub').textContent=L.sub;
    panel.querySelector('.cc-x').setAttribute('aria-label',L.close);
    input.placeholder=L.ph;input.setAttribute('aria-label',L.ph);
    panel.querySelector('.cc-send').textContent=L.send;
    chips.replaceChildren();
    TOPICS.forEach(function(t){if(!t.chip)return;var c=document.createElement('button');c.type='button';c.className='cc-chip';c.textContent=t.chip[lang()];
      c.addEventListener('click',function(){say('me',c.textContent);face('thinking');setTimeout(function(){say('bot',t.a[lang()],t.links);face('answering',2800)},900)});chips.appendChild(c)});
  }
  var greeted=false;
  function toggle(open){
    panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));btn.classList.toggle('cc-hide',open);
    if(open){if(weft)face('greeting',2200);else mountWeft();if(!greeted){greeted=true;say('bot',T[lang()].hello)}if(window.matchMedia('(min-width:700px)').matches)input.focus()}
    else btn.focus();
  }
  btn.addEventListener('click',function(){toggle(true)});
  panel.querySelector('.cc-x').addEventListener('click',function(){toggle(false)});
  panel.addEventListener('keydown',function(e){if(e.key==='Escape')toggle(false)});
  input.addEventListener('input',function(){if(weft&&weft.state!=='thinking'&&weft.state!=='answering')face(input.value?'listening':'idle')});
  form.addEventListener('submit',function(e){e.preventDefault();ask(input.value);input.value=''});
  new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['data-lang']});
  render();
  window.__coreChat={match:match};
})();
