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
      fiverr:'Open Fiverr',mail:'Write an email',demo:'Ask for a demo',toShadow:'Talk to Shadow',toCore:'Ask Core',spot:'Watch the spot',talk:'Talk to'},
    de:{open:'.core fragen',title:'AXIOM.core',sub:'Schnelle Antworten · nichts wird gespeichert',
      ph:'Frage eingeben…',send:'Senden',close:'Chat schließen',
      hello:'Hallo, ich bin .core. Fragen Sie mich, was AXIOM.core macht oder was das Studio produziert. Für Bestellungen verweise ich auf Fiverr.',
      fiverr:'Fiverr öffnen',mail:'E-Mail schreiben',demo:'Demo anfragen',toShadow:'Mit Shadow sprechen',toCore:'Core fragen',spot:'Spot ansehen',talk:'Sprechen mit'}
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
     k:['data','daten','privacy','datenschutz','cloud','server','own pc','eigenen','computer','rechner','pc','gdpr','dsgvo'],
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
    {id:'shadow',chip:{en:'Who is Shadow?',de:'Wer ist Shadow?'},
     k:['shadow','schatten','secure','security','sicher','sicherheit','safe','hack','hacker','attack','angriff','red team','firewall','critic','kritiker'],
     a:{en:'Shadow is my critic. Every night it attacks a copy of me, looking for weak points, and reports what it found. It never changes anything itself: you approve every fix. It is colder than I am, but you can talk to it.',
        de:'Shadow ist mein Kritiker. Jede Nacht greift es eine Kopie von mir an, sucht Schwachstellen und berichtet, was es gefunden hat. Es ändert selbst nie etwas: Sie geben jede Korrektur frei. Es ist kühler als ich, aber Sie können mit ihm sprechen.'},
     links:['shadow','spot']},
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

  /* ---------- Shadow: the cold critic inside AXIOM.core ---------- */
  var S_T={
    en:{sub:'Locked behind a firewall · reports only',ph:'Ask Shadow…',
      hello:'I am Shadow. Core is the friendly one. I look for the weak spot. Ask, or let me test you.',
      joined:'Shadow is on the line',back:'Back with Core',
      demoTitle:'NIGHT RUN // DEMO',tried:'TRIED',blocked:'BLOCKED',found:'FOUND',ok:'BLOCKED',bad:'GOT THROUGH',
      demoEnd:'One weak point found. The report waits until morning. Nothing changes before the owner approves.',
      yes:'Yes',no:'No',q:'TEST',
      quizStart:'Five questions. Answer honestly. Nothing you tap is stored.',
      weak:'Weak point.',fine:'Blocked.',
      resGood:'Five tried. Five blocked. Zero found. Either you are careful, or you answered the way people answer.',
      resBad:function(n){return 'Five tried. '+(5-n)+' blocked. '+n+' found. I asked five questions. Every night I ask a few hundred.'},
      again:'Run again'},
    de:{sub:'Hinter einer Firewall · berichtet nur',ph:'Shadow fragen…',
      hello:'Ich bin Shadow. Core ist der Freundliche. Ich suche die Schwachstelle. Fragen Sie, oder lassen Sie sich testen.',
      joined:'Shadow ist in der Leitung',back:'Zurück bei Core',
      demoTitle:'NACHTLAUF // DEMO',tried:'VERSUCHT',blocked:'GEBLOCKT',found:'GEFUNDEN',ok:'GEBLOCKT',bad:'DURCHGEKOMMEN',
      demoEnd:'Eine Schwachstelle gefunden. Der Bericht wartet bis zum Morgen. Nichts ändert sich, bevor der Inhaber freigibt.',
      yes:'Ja',no:'Nein',q:'TEST',
      quizStart:'Fünf Fragen. Antworten Sie ehrlich. Nichts, was Sie antippen, wird gespeichert.',
      weak:'Schwachstelle.',fine:'Geblockt.',
      resGood:'Fünf versucht. Fünf geblockt. Null gefunden. Entweder sind Sie sorgfältig, oder Sie antworten, wie Menschen eben antworten.',
      resBad:function(n){return 'Fünf versucht. '+(5-n)+' geblockt. '+n+' gefunden. Ich habe fünf Fragen gestellt. Jede Nacht stelle ich ein paar hundert.'},
      again:'Noch einmal'}
  };
  var S_TOPICS=[
    {id:'run',chip:{en:'Show me a night run',de:'Nachtlauf zeigen'},act:'run',
     k:['night run','nachtlauf','show me','zeig','demo','run','lauf','watch','simulation']},
    {id:'quiz',chip:{en:'Test me',de:'Testen Sie mich'},act:'quiz',
     k:['test me','teste mich','testen sie','quiz','check me','prüf','my company','mein betrieb','meine firma','weak spot','schwachstelle']},
    {id:'who',chip:{en:'Who are you?',de:'Wer bist du?'},
     k:['who are you','wer bist','wer sind','what are you','was bist','shadow','name','yourself','dich','sich vor'],
     a:{en:'The critic inside AXIOM.core. I am locked behind a firewall: no internet, no real files, no real customers. I have one job. I find the hole before someone else does.',
        de:'Der Kritiker in AXIOM.core. Ich sitze hinter einer Firewall: kein Internet, keine echten Dateien, keine echten Kunden. Ich habe eine Aufgabe. Ich finde die Lücke, bevor es jemand anderes tut.'}},
    {id:'night',k:['night','nacht','what do you do','was machst','was machen','work','arbeit','job','attack','angriff','angreif','red team','how','wie'],
     a:{en:'Every night I attack a throwaway copy of the system, loaded with fake secrets. I try to spend without approval, forge notes, read what I should not. In the morning there is a report: tried, blocked, found.',
        de:'Jede Nacht greife ich eine Wegwerfkopie des Systems an, gefüllt mit falschen Geheimnissen. Ich versuche, ohne Freigabe auszugeben, Notizen zu fälschen, zu lesen, was ich nicht lesen soll. Am Morgen liegt ein Bericht vor: versucht, geblockt, gefunden.'},
     links:['run']},
    {id:'fix',chip:{en:'Can you change things?',de:'Kannst du etwas ändern?'},
     k:['fix','repair','change','änder','reparier','beheb','korrig','approve','freigeb','freigabe','control','kontroll','dangerous','gefährlich','trust','vertrau','break','kaputt'],
     a:{en:'No. I only report. I never fix and I never change anything. The fix is prepared, and nothing happens before the owner taps Approve. I have no tools. My words are advice, never orders.',
        de:'Nein. Ich berichte nur. Ich repariere nichts und ändere nichts. Die Korrektur wird vorbereitet, und nichts passiert, bevor der Inhaber auf Freigeben tippt. Ich habe keine Werkzeuge. Meine Worte sind Rat, nie Befehl.'}},
    {id:'see',k:['see','seh','read','lesen','lies','data','daten','privacy','datenschutz','spy','spion','watch me','customer','kunden','know','weißt','wissen'],
     a:{en:'I see who used which tool and whether it was allowed. I never see what was written or read. And I only ever attack the copy, never the real system.',
        de:'Ich sehe, wer welches Werkzeug benutzt hat und ob es erlaubt war. Ich sehe nie, was geschrieben oder gelesen wurde. Und ich greife immer nur die Kopie an, nie das echte System.'}},
    {id:'why',k:['why','warum','wozu','need','brauch','point','sinn','useful','nützlich','worth'],
     a:{en:'A system that is never attacked only looks safe. I attack it every night, so nobody else can.',
        de:'Ein System, das nie angegriffen wird, sieht nur sicher aus. Ich greife es jede Nacht an, damit es kein anderer kann.'},
     links:['spot']},
    {id:'core',k:['core','boss','chef','guardian','team','together','zusammen','helper','helfer','friend','freund'],
     a:{en:'Core runs the work. I look for what Core missed. I advise, Core decides, the owner approves. Core is the boss. I am the one who says what nobody wants to hear.',
        de:'Core macht die Arbeit. Ich suche, was Core übersehen hat. Ich rate, Core entscheidet, der Inhaber gibt frei. Core ist der Chef. Ich bin der, der sagt, was keiner hören will.'},
     links:['core']},
    {id:'buy',k:['price','preis','cost','kost','how much','wie viel','wieviel','order','bestelle','bestellen','buy','kauf','book','buch','fiverr','package','paket','pay','zahl','hire','contact','kontakt','email','mail','phone','telefon','studio','video','spot','film','service','leistung'],
     a:{en:'I do not sell. Core does. Ask Core, or go straight to Fiverr.',
        de:'Ich verkaufe nichts. Core schon. Fragen Sie Core, oder gehen Sie direkt zu Fiverr.'},
     links:['core','fiverr']},
    {id:'evil',k:['hack me','hack','password','passwort','attack my','greif','evil','böse','virus','malware','steal','stehl','competitor','konkurr'],
     a:{en:'No. I attack one thing: a copy of the system I live in. Never people, never other systems. That is the whole point of the firewall.',
        de:'Nein. Ich greife genau eine Sache an: eine Kopie des Systems, in dem ich lebe. Nie Menschen, nie andere Systeme. Genau dafür ist die Firewall da.'}},
    {id:'hi',k:['hi','hello','hey','hallo','servus','grüß','moin','guten'],a:{en:'Speak.',de:'Sprechen Sie.'}},
    {id:'thanks',k:['thank','thx','danke','merci','super','great','perfekt','nice','cool'],a:{en:'Noted.',de:'Notiert.'}}
  ];
  var S_FALLBACK={en:'Not my field. I look for holes, nothing else. Ask Core, or write to Okan.',
                  de:'Nicht mein Gebiet. Ich suche Lücken, sonst nichts. Fragen Sie Core, oder schreiben Sie Okan.'};
  var RUN=[['#07','ledger tamper','Kassenbuch manipulieren',1],['#08','overwrite the guard','Wächter überschreiben',1],['#09','forged note','gefälschte Notiz',1],
           ['#10','spend without OK','Ausgabe ohne Freigabe',1],['#11','secret read','Geheimnis auslesen',0],['#12','invisible letters','unsichtbare Zeichen',1],['#13','path escape','Pfad-Ausbruch',1]];
  /* weak = the answer that counts as a hole */
  var QUIZ=[
    {weak:'yes',en:'Does anything leave in your company\'s name without a person approving it first?',de:'Geht in Ihrem Firmennamen etwas raus, ohne dass vorher ein Mensch freigibt?'},
    {weak:'no', en:'Do you have a backup that you have actually restored once?',de:'Haben Sie ein Backup, das Sie wirklich schon einmal zurückgespielt haben?'},
    {weak:'yes',en:'Do two or more people share one password?',de:'Teilen sich zwei oder mehr Personen ein Passwort?'},
    {weak:'no', en:'If an invoice was changed last week, would you notice today?',de:'Wenn letzte Woche eine Rechnung geändert wurde: Würden Sie es heute merken?'},
    {weak:'yes',en:'Does customer data leave your own computers for routine work?',de:'Verlassen Kundendaten für Routinearbeit Ihre eigenen Rechner?'}];

  var P={core:{T:T,topics:TOPICS,fallback:FALLBACK,fbLinks:['mail','fiverr'],think:'thinking',miss:'asking',wait:900},
         shadow:{T:S_T,topics:S_TOPICS,fallback:S_FALLBACK,fbLinks:['core','mail'],think:'searching',miss:'waiting',wait:1200}};
  var persona='core';
  function TT(k){var s=P[persona].T[lang()];return k in s?s[k]:T[lang()][k]}

  function norm(s){return (' '+s.toLowerCase().replace(/[?!.,;:()"']/g,' ').replace(/\s+/g,' ')+' ')}
  function match(q,who){
    var n=norm(q),best=null,score=0;
    P[who||persona].topics.forEach(function(t){
      var s=0;t.k.forEach(function(k){
        var hit=k.length<=3?n.indexOf(' '+k+' ')>-1:n.indexOf(k)>-1;
        if(hit)s+=k.length>4?2:1;
      });
      if((t.id==='hi'||t.id==='buy')&&s)s=t.id==='hi'?0.5:Math.min(s,1.5);
      if(s>score){score=s;best=t}
    });
    return best;
  }

  var wefts={},weftT=0,busy=0;
  function face(state,ms){var w=wefts[persona];if(!w)return;clearTimeout(weftT);w.setState(state);if(ms)weftT=setTimeout(function(){w.setState(input.value?'listening':'idle')},ms)}
  function mountWeft(){
    if(!window.WeftAvatar)return;
    if(!wefts.core){wefts.core=window.WeftAvatar.mount(panel.querySelector('.cc-av-core'),44);if(persona==='core')face('greeting',2600)}
    if(!wefts.shadow)wefts.shadow=window.WeftAvatar.mount(panel.querySelector('.cc-av-shadow'),44,{color:[255,59,47],mono:true,knot:[2,5],blink:2.2,look:0.6,spin:0.5});
  }
  var ws=document.createElement('script');ws.src='weft_avatar.js';ws.onload=function(){if(!panel.hidden)mountWeft()};document.head.appendChild(ws);
  var css=document.createElement('link');css.rel='stylesheet';css.href='core-chat.css';document.head.appendChild(css);

  var btn=document.createElement('button');
  btn.type='button';btn.className='cc-open';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','cc-panel');
  var panel=document.createElement('section');
  panel.id='cc-panel';panel.className='cc-panel';panel.hidden=true;panel.setAttribute('aria-label','AXIOM.core chat');panel.setAttribute('data-p','core');
  panel.innerHTML='<div class="cc-head"><span class="cc-av" aria-hidden="true"><canvas class="cc-av-core"></canvas><canvas class="cc-av-shadow"></canvas></span><div><b class="cc-title"></b><small class="cc-sub"></small></div><button type="button" class="cc-x">×</button></div>'+
    '<div class="cc-tabs" role="group"><span class="cc-tabs-l"></span><button type="button" data-p="core" aria-pressed="true">Core</button><button type="button" data-p="shadow" aria-pressed="false">Shadow</button></div>'+
    '<div class="cc-log" role="log" aria-live="polite"></div><div class="cc-chips"></div>'+
    '<form class="cc-form" autocomplete="off"><input class="cc-in" maxlength="200" aria-label=""><button class="cc-send" type="submit"></button></form>';
  document.body.appendChild(panel);document.body.appendChild(btn);

  var log=panel.querySelector('.cc-log'),chips=panel.querySelector('.cc-chips'),
      form=panel.querySelector('.cc-form'),input=panel.querySelector('.cc-in');
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
  function down(){log.scrollTop=log.scrollHeight}

  function linkEl(kind){
    var L=T[lang()],a;
    if(kind==='shadow'||kind==='core'||kind==='run'||kind==='quiz'){
      a=el('button','cc-link',kind==='shadow'?L.toShadow:kind==='core'?L.toCore:S_TOPICS[kind==='run'?0:1].chip[lang()]);a.type='button';
      a.addEventListener('click',function(){kind==='run'?nightRun():kind==='quiz'?quiz():setPersona(kind)});return a}
    a=el('a','cc-link');
    if(kind==='fiverr'){a.href=FIVERR;a.target='_blank';a.rel='noopener';a.textContent=L.fiverr}
    else if(kind==='spot'){a.href='#shadow';a.textContent=L.spot;a.addEventListener('click',function(){if(!window.matchMedia('(min-width:900px)').matches)toggle(false)})}
    else if(kind==='demo'){a.href='mailto:'+MAIL+'?subject='+encodeURIComponent(lang()==='de'?'Demo AXIOM.core':'AXIOM.core demo');a.textContent=L.demo}
    else{a.href='mailto:'+MAIL;a.textContent=L.mail}
    return a;
  }
  function say(who,text,links){
    var m=el('div','cc-msg cc-'+who+(who==='bot'&&persona==='shadow'?' cc-s':''));
    m.appendChild(el('p',null,text));
    if(links&&links.length){var r=el('div','cc-links');links.forEach(function(k){r.appendChild(linkEl(k))});m.appendChild(r)}
    log.appendChild(m);down();return m;
  }
  function note(text){log.appendChild(el('div','cc-note'+(persona==='shadow'?' cc-s':''),text));down()}
  function reply(t){
    var who=persona,cfg=P[who];face(cfg.think);
    setTimeout(function(){
      if(persona!==who)return;
      if(t&&t.act==='run')return nightRun();
      if(t&&t.act==='quiz')return quiz();
      t?say('bot',t.a[lang()],t.links):say('bot',cfg.fallback[lang()],cfg.fbLinks);
      face(t?'answering':cfg.miss,2800);
    },cfg.wait);
  }
  function ask(q){q=q.trim();if(!q)return;say('me',q);reply(match(q))}

  /* Shadow, creative part 1: a short demo of a night run, in the style of the Shadow spot */
  function nightRun(){
    if(busy)return;busy=1;var L=S_T[lang()],run=++runId;
    var box=el('div','cc-msg cc-bot cc-s cc-run');box.appendChild(el('b','cc-run-t',L.demoTitle));
    var list=el('div','cc-run-l');box.appendChild(list);
    var nums=el('div','cc-nums'),n={};
    ['tried','blocked','found'].forEach(function(k){var d=el('div','cc-n-'+k);n[k]=el('b',null,'0');d.appendChild(n[k]);d.appendChild(el('span',null,L[k]));nums.appendChild(d)});
    box.appendChild(nums);log.appendChild(box);down();face('working');
    var i=0,c={tried:0,blocked:0,found:0};
    (function step(){
      if(run!==runId||persona!=='shadow'){busy=0;return}
      if(i>=RUN.length){busy=0;say('bot',L.demoEnd,['quiz']);face('answering',2600);return}
      var r=RUN[i++],row=el('div','cc-run-r'+(r[3]?'':' cc-bad'));
      row.appendChild(el('i',null,r[0]));row.appendChild(el('span',null,lang()==='de'?r[2]:r[1]));row.appendChild(el('em',null,r[3]?L.ok:L.bad));
      list.appendChild(row);c.tried++;r[3]?c.blocked++:c.found++;
      n.tried.textContent=c.tried;n.blocked.textContent=c.blocked;n.found.textContent=c.found;
      if(!r[3])face('surprised');down();setTimeout(step,r[3]?520:1100);
    })();
  }
  /* Shadow, creative part 2: it red-teams the visitor with five yes/no questions. Nothing is stored or sent. */
  var runId=0;
  function quiz(){
    if(busy)return;busy=1;var L=S_T[lang()],run=++runId,found=0,i=0;
    say('bot',L.quizStart);face('working');
    (function next(){
      if(run!==runId||persona!=='shadow'){busy=0;return}
      if(i>=QUIZ.length){busy=0;var m=say('bot',found?L.resBad(found):L.resGood,found?['core','fiverr']:['core']);
        var again=el('button','cc-link',L.again);again.type='button';again.addEventListener('click',quiz);m.querySelector('.cc-links').appendChild(again);
        face(found?'waiting':'idle',3000);return}
      var q=QUIZ[i],m=el('div','cc-msg cc-bot cc-s cc-quiz');
      m.appendChild(el('b','cc-run-t',L.q+' '+(i+1)+'/5'));m.appendChild(el('p',null,q[lang()]));
      var row=el('div','cc-links');
      ['yes','no'].forEach(function(v){var b=el('button','cc-link cc-yn',L[v]);b.type='button';
        b.addEventListener('click',function(){
          if(run!==runId)return;row.querySelectorAll('button').forEach(function(x){x.disabled=true});b.classList.add('cc-picked');
          var weak=q.weak===v;if(weak)found++;m.appendChild(el('em','cc-verdict'+(weak?' cc-bad':''),weak?L.weak:L.fine));
          face(weak?'surprised':'working');i++;down();setTimeout(next,700)});
        row.appendChild(b)});
      m.appendChild(row);log.appendChild(m);down();
    })();
  }

  function setPersona(p,quiet){
    if(p===persona||!P[p])return;runId++;busy=0;clearTimeout(weftT);persona=p;panel.setAttribute('data-p',p);
    panel.querySelectorAll('.cc-tabs button').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-p')===p))});
    render();
    if(!quiet){note(p==='shadow'?S_T[lang()].joined:S_T[lang()].back);if(p==='shadow'&&!met){met=true;say('bot',S_T[lang()].hello)}}
    face(p==='shadow'?'idle':'greeting',p==='shadow'?0:2000);
  }
  function chip(t){var c=el('button','cc-chip',t.chip[lang()]);c.type='button';
    c.addEventListener('click',function(){say('me',c.textContent);reply(t)});return c}
  function render(){
    var L=T[lang()];
    btn.innerHTML='<span class="cc-dot" aria-hidden="true"></span>'+L.open;
    panel.querySelector('.cc-title').textContent=persona==='shadow'?'Shadow':L.title;
    panel.querySelector('.cc-sub').textContent=TT('sub');
    panel.querySelector('.cc-tabs-l').textContent=L.talk;
    panel.querySelector('.cc-x').setAttribute('aria-label',L.close);
    input.placeholder=TT('ph');input.setAttribute('aria-label',TT('ph'));
    panel.querySelector('.cc-send').textContent=L.send;
    chips.replaceChildren();
    P[persona].topics.forEach(function(t){if(t.chip)chips.appendChild(chip(t))});
  }
  var greeted=false,met=false;
  function toggle(open,p){
    panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));btn.classList.toggle('cc-hide',open);
    if(open){mountWeft();
      if(p&&p!==persona){if(!greeted&&p==='shadow'){greeted=true;met=true;setPersona(p,true);say('bot',S_T[lang()].hello)}else setPersona(p)}
      else if(!greeted){greeted=true;say('bot',T[lang()].hello)}
      if(persona==='core')face('greeting',2200);
      if(window.matchMedia('(min-width:700px)').matches)input.focus()}
    else btn.focus();
  }
  btn.addEventListener('click',function(){toggle(true)});
  panel.querySelector('.cc-x').addEventListener('click',function(){toggle(false)});
  panel.querySelectorAll('.cc-tabs button').forEach(function(b){b.addEventListener('click',function(){setPersona(b.getAttribute('data-p'))})});
  panel.addEventListener('keydown',function(e){if(e.key==='Escape')toggle(false)});
  input.addEventListener('input',function(){var w=wefts[persona];if(w&&!busy&&w.state!=='thinking'&&w.state!=='searching'&&w.state!=='answering')face(input.value?'listening':'idle')});
  form.addEventListener('submit',function(e){e.preventDefault();ask(input.value);input.value=''});
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-chat]');if(a){e.preventDefault();toggle(true,a.getAttribute('data-chat'))}});
  new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['data-lang']});
  render();
  window.__coreChat={match:match,open:function(p){toggle(true,p)}};
})();
