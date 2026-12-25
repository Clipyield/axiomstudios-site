/* AXIOM.core chat: a small scripted helper for axiomstudios.at.
   Runs fully in the browser. Nothing typed here is sent or stored anywhere.
   Answers only from prepared facts; everything else points to Fiverr or email.
   It follows the conversation: typos, follow-ups ("more", "why"), two questions at once, the visitor's language. */
(function(){
  var FIVERR='https://www.fiverr.com/axiom_ind', MAIL='okan@axiomstudios.at';
  var root=document.documentElement;
  function lang(){return root.getAttribute('data-lang')==='de'?'de':'en'}

  var T={
    en:{open:'Ask .core',title:'AXIOM.core',sub:'Quick answers · nothing you type is stored',
      ph:'Type a question…',send:'Send',close:'Close chat',
      hello:'Hi, I\'m .core. Ask me what AXIOM.core does or what the studio makes. For orders I\'ll point you to Fiverr.',
      fiverr:'Open Fiverr',mail:'Write an email',demo:'Ask for a demo',work:'See the work',follow:'Our channels',test:'Test my company',toShadow:'Talk to Shadow',toCore:'Ask Core',toBoth:'Try an example',spot:'Watch the film',talk:'Talk to',both:'Both'},
    de:{open:'.core fragen',title:'AXIOM.core',sub:'Schnelle Antworten · nichts wird gespeichert',
      ph:'Frage eingeben…',send:'Senden',close:'Chat schließen',
      hello:'Hallo, ich bin .core. Fragen Sie mich, was AXIOM.core macht oder was das Studio produziert. Für Bestellungen verweise ich auf Fiverr.',
      fiverr:'Fiverr öffnen',mail:'E-Mail schreiben',demo:'Demo anfragen',work:'Arbeiten ansehen',follow:'Unsere Kanäle',test:'Meinen Betrieb testen',toShadow:'Mit Shadow sprechen',toCore:'Core fragen',toBoth:'Beispiel ansehen',spot:'Film ansehen',talk:'Sprechen mit',both:'Beide'}
  };

  /* Each topic: chip label, keywords (lowercase, both languages), answer, optional "more" (second level), links, follow-up topics. */
  var TOPICS=[
    {id:"core",chip:{en:"What is AXIOM.core?",de:"Was ist AXIOM.core?"},
     k:["what is it","what is this","what is that","was ist das","was ist es","worum geht","core","axiom.core","axiom","explain","erklär","überblick","overview","product","produkt"],
     a:{en:"AXIOM.core runs the busywork of a small company: orders, invoices, customer updates and posts. There is one helper per job, all on a computer you own, under your company's name. Nothing goes out without your tap.",
        de:"AXIOM.core erledigt die Routinearbeit im kleinen Betrieb: Bestellungen, Rechnungen, Kundenupdates und Postings. Es gibt einen Helfer pro Aufgabe, alles auf Ihrem eigenen Rechner, unter Ihrem Firmennamen. Nichts geht raus ohne Ihren Klick."},
     more:{en:"Think of it as a small team inside one app. Each helper has one job and its own memory for that job. You talk to it in a chat, on your PC or your phone, and you see what every helper is doing.",
           de:"Stellen Sie es sich als kleines Team in einer App vor. Jeder Helfer hat eine Aufgabe und ein eigenes Gedächtnis dafür. Sie sprechen im Chat mit ihm, am PC oder am Handy, und sehen, was jeder Helfer gerade macht."},
     links:["fiverr","demo"],next:["tasks","brand","privacy","start"]},
    {id:"tasks",chip:{en:"What can it do?",de:"Was kann es?"},
     k:["can it","kann es","kann core","can core","tasks","aufgaben","orders","bestellungen","invoice","rechnung","customer","kunde","job","do for","erledig","email","e-mails","mails","posteingang","inbox","report","bericht","enquir","anfrage","crm","excel","sheet","dashboard","follow-up","reminder","erinnerung","use case","beispiel","example"],
     a:{en:"Typical jobs: sorting incoming email and drafting replies you approve, catching new enquiries in a sheet or CRM with follow-up reminders, weekly reports built from your own data, and posting to your social channels.",
        de:"Typische Aufgaben: eingehende E-Mails sortieren und Antworten entwerfen, die Sie freigeben, neue Anfragen in einer Tabelle oder im CRM erfassen und an das Nachfassen erinnern, Wochenberichte aus Ihren eigenen Daten und Postings auf Ihren Social-Kanälen."},
     more:{en:"We start with the one task that costs you the most time each week. Tell Okan which task that is and which tools you use today, for example your mail program, Excel or a CRM.",
           de:"Wir beginnen mit der einen Aufgabe, die Sie jede Woche am meisten Zeit kostet. Sagen Sie Okan, welche das ist und womit Sie heute arbeiten, zum Beispiel Ihr Mailprogramm, Excel oder ein CRM."},
     links:["demo"],next:["agents","start","approve","order"]},
    {id:"brand",chip:{en:"Can it carry my company name?",de:"Läuft es unter meinem Firmennamen?"},
     k:["brand","branding","company name","firmenname","my name","meinem namen","logo","colour","color","farbe","farben","white label","own app","eigene app","yourcompany","design","look"],
     a:{en:"Yes. You get your own assistant app with your company name in front of \".core\", in your colours. To your team it is your tool, not ours.",
        de:"Ja. Sie bekommen eine eigene Assistenten-App mit Ihrem Firmennamen vor \".core\", in Ihren Farben. Für Ihr Team ist es Ihr Werkzeug, nicht unseres."},
     links:["fiverr"],next:["agents","need","order"]},
    {id:"agents",chip:{en:"Which helpers are there?",de:"Welche Helfer gibt es?"},
     k:["helper","helpers","helfer","agent","agents","agenten","specialist","spezialist","team","assistant","assistent","marketing","office","büro","numbers","zahlen","procurement","einkauf","quality","qualität","service","branche","industry"],
     a:{en:"The helpers are chosen for your kind of work. A small business gets Marketing, Office and Numbers. A manufacturer gets Procurement, Quality and Service. Agencies and creators have their own sets.",
        de:"Die Helfer werden passend zu Ihrer Arbeit gewählt. Ein kleiner Betrieb bekommt Marketing, Büro und Zahlen. Ein Hersteller bekommt Einkauf, Qualität und Service. Für Agenturen und Creator gibt es eigene Sets."},
     more:{en:"Each helper keeps its own memory per project, so it does not start from zero every time. Tell Okan your industry and roughly how many people would use it.",
           de:"Jeder Helfer hat ein eigenes Gedächtnis pro Projekt und fängt nicht jedes Mal bei null an. Sagen Sie Okan Ihre Branche und ungefähr, wie viele Personen es nutzen würden."},
     links:["demo"],next:["maker","small","agency","approve"]},
    {id:"need",chip:{en:"What do I need?",de:"Was brauche ich dafür?"},
     k:["need","brauche","brauch","require","requirement","voraussetzung","windows","mac","linux","hardware","install","installation","einrichten","setup","set up","ai account","konto","account","server","internet","laptop"],
     a:{en:"A Windows PC that you own, and your own AI account. Because the account is yours, you keep control of costs and data. Setup comes with an install guide and a handover.",
        de:"Einen eigenen Windows-PC und Ihr eigenes KI-Konto. Weil das Konto Ihnen gehört, behalten Sie die Kontrolle über Kosten und Daten. Zur Einrichtung gehören eine Installationsanleitung und eine Übergabe."},
     links:["demo"],next:["privacy","phone","start"]},
    {id:"privacy",chip:{en:"Where does my data stay?",de:"Wo bleiben meine Daten?"},
     k:["data","daten","privacy","datenschutz","cloud","own pc","eigenen","computer","rechner","gdpr","dsgvo","stored","gespeichert","speicher","confidential","vertraulich","leak"],
     a:{en:"AXIOM.core runs on a computer you own, next to your own files, so your customer data stays with you. Nothing is sent without your tap.",
        de:"AXIOM.core läuft auf Ihrem eigenen Rechner, neben Ihren eigenen Dateien. Ihre Kundendaten bleiben also bei Ihnen. Nichts wird ohne Ihren Klick verschickt."},
     more:{en:"The app has a PIN login, and every night Shadow attacks a copy of the system to look for weak points. You can ask Shadow yourself.",
           de:"Die App hat einen PIN-Login, und jede Nacht greift Shadow eine Kopie des Systems an, um Schwachstellen zu finden. Sie können Shadow selbst fragen."},
     links:["shadow"],next:["approve","shadow","need"]},
    {id:"approve",chip:{en:"Does it act on its own?",de:"Handelt es von allein?"},
     k:["on its own","by itself","send","sends","sendet","senden","verschick","approve","approval","freigabe","freigeb","tap","klick","on its own","von allein","alleine","selbstständig","automatic","automatisch","control","kontrolle","mistake","fehler","wrong","falsch","trust","vertrauen","risk","risiko","pin"],
     a:{en:"No. The helpers prepare the work and you approve it. Nothing leaves your computer, no email, no post, no invoice, before you tap. If something fails, you get an alert.",
        de:"Nein. Die Helfer bereiten die Arbeit vor und Sie geben sie frei. Nichts verlässt Ihren Rechner, keine E-Mail, kein Posting, keine Rechnung, bevor Sie klicken. Wenn etwas schiefgeht, bekommen Sie eine Meldung."},
     links:["shadow"],next:["privacy","shadow","tasks"]},
    {id:"start",chip:{en:"How do we start?",de:"Wie fangen wir an?"},
     k:["start","starten","begin","anfangen","fangen","los geht","get started","beginnen","first step","erster schritt","process","ablauf","how does it work","wie funktioniert","wie läuft","onboarding","handover","übergabe","how long","wie lange","dauer","delivery","lieferzeit","days","tage"],
     a:{en:"With one small, fixed task. Okan shows it working on a sample of your data and hands it over with a short video. It only grows if it really saves you time. Delivery times are listed with each package on Fiverr.",
        de:"Mit einer kleinen, festen Aufgabe. Okan zeigt sie an einem Beispiel Ihrer Daten und übergibt sie mit einem kurzen Video. Erweitert wird nur, wenn es Ihnen wirklich Zeit spart. Die Lieferzeiten stehen bei jedem Paket auf Fiverr."},
     links:["fiverr","demo"],next:["tasks","order","need"]},
    {id:"phone",chip:{en:"Does it work on my phone?",de:"Geht das am Handy?"},
     k:["phone","handy","mobile","mobil","smartphone","iphone","android","unterwegs","on the go","tablet","app"],
     a:{en:"Yes. The app runs on your PC, and you can open its dashboard on your phone to see what is happening and approve things.",
        de:"Ja. Die App läuft auf Ihrem PC, und Sie können das Dashboard am Handy öffnen, um zu sehen, was läuft, und Dinge freizugeben."},
     next:["need","approve","order"]},
    {id:"price",chip:{en:"How do I order?",de:"Wie bestelle ich?"},
     k:["price","prices","preis","preise","cost","costs","kost","kosten","how much","wie viel","wieviel","order","bestelle","bestellen","buy","kauf","kaufen","book","buchen","fiverr","package","paket","pay","zahlen","bezahl","offer","angebot","quote","budget","expensive","teuer","cheap","günstig","eur","euro","dollar","hire","beauftrag"],
     a:{en:"You can book AXIOM.core and our studio work directly on Fiverr. The packages and all details are listed there.",
        de:"Sie können AXIOM.core und unsere Studioarbeit direkt auf Fiverr buchen. Dort finden Sie die Pakete und alle Details."},
     more:{en:"If your project does not fit a package, write to Okan with a few lines about it and he will come back with a suggestion.",
           de:"Wenn Ihr Projekt in kein Paket passt, schreiben Sie Okan ein paar Zeilen dazu, und er meldet sich mit einem Vorschlag."},
     links:["fiverr","mail"],next:["start","demo","contact"]},
    {id:"demo",chip:{en:"Can I see a demo?",de:"Kann ich eine Demo sehen?"},
     k:["demo","test","try","ausprobier","probier","see it","zeigen","call","anruf","meeting","termin","vorführ","trial","video"],
     a:{en:"Happy to show you. Write a short email about your company and the jobs you want off your desk, and we set up a demo. You can also try an example with Shadow and me right here.",
        de:"Wir zeigen es Ihnen gern. Schreiben Sie kurz per E-Mail, was Ihr Betrieb macht und welche Aufgaben Sie loswerden möchten, dann vereinbaren wir eine Demo. Sie können sich auch gleich hier ein Beispiel mit Shadow und mir ansehen."},
     links:["both","demo"],next:["start","price","tasks"]},
    {id:"studio",chip:{en:"What does the studio make?",de:"Was macht das Studio?"},
     k:["studio","studios","service","services","leistung","leistungen","offer","ad","ads","anzeige","werbung","werbe","commercial","advertising","kampagne","campaign","what do you do","was macht ihr","was machen sie"],
     a:{en:"AXIOM.studios is an advertising studio. We make ad spots and brand films for the feed, product films with interactive 3D guides, run social media, and build the automations that keep it all moving.",
        de:"AXIOM.studios ist ein Werbestudio. Wir machen Werbespots und Imagefilme für den Feed, Produktfilme mit interaktiven 3D-Guides, betreuen Social Media und bauen die Automatisierungen, die alles am Laufen halten."},
     links:["fiverr","mail"],next:["spots","product3d","social","work"]},
    {id:"spots",chip:{en:"Tell me about ad spots",de:"Mehr zu Werbespots"},
     k:["spot","spots","werbespot","brand film","imagefilm","film","reel","reels","hook","short","shorts","clip","clips","tiktok video","youtube video","caption","untertitel"],
     a:{en:"Short spots built for the feed: the hook lands in the first second, the text is written natively for each market, and you get every format your channels need, for Reels, TikTok, YouTube and LinkedIn.",
        de:"Kurze Spots, gemacht für den Feed: Der Hook sitzt in der ersten Sekunde, der Text ist für jeden Markt in der eigenen Sprache geschrieben, und Sie bekommen jedes Format für Ihre Kanäle, für Reels, TikTok, YouTube und LinkedIn."},
     more:{en:"We also cut long videos into vertical clips with a hook and word-by-word captions. Send the link to your long video and your channel.",
           de:"Wir schneiden auch lange Videos zu Hochkant-Clips mit Hook und Wort-für-Wort-Untertiteln. Schicken Sie den Link zu Ihrem langen Video und Ihrem Kanal."},
     links:["fiverr","mail"],next:["work","product3d","price"]},
    {id:"product3d",chip:{en:"Product films and 3D",de:"Produktfilme und 3D"},
     k:["3d","product film","produktfilm","produktvideo","product video","interactive","interaktiv","guide","trade fair","messe","erklärvideo","explainer","machine","maschine","complex","erklärungsbedürftig"],
     a:{en:"We explain a complex product in 30 seconds. After that, customers can explore it themselves in an interactive 3D guide, on your website, at the trade fair or in a sales call. There is a live 3D demo on our homepage.",
        de:"Wir machen ein erklärungsbedürftiges Produkt in 30 Sekunden verständlich. Danach erkunden Kunden es selbst im interaktiven 3D-Guide, auf Ihrer Website, auf der Messe oder im Verkaufsgespräch. Eine 3D-Demo zum Ausprobieren finden Sie auf unserer Startseite."},
     links:["work","mail"],next:["spots","work","price"]},
    {id:"social",chip:{en:"Social media management",de:"Social-Media-Betreuung"},
     k:["social","instagram","tiktok","youtube","linkedin","posting","post","posts","redaktion","content plan","redaktionsplan","follower","reichweite","reach","channel","kanal","kanäle","monthly","monat"],
     a:{en:"We do the posting plan, captions written natively for every market, the posting itself on Instagram, TikTok, YouTube and LinkedIn, and a plain monthly report on what worked.",
        de:"Wir übernehmen den Redaktionsplan, Texte, die in jeder Sprache natürlich klingen, das Posting auf Instagram, TikTok, YouTube und LinkedIn und einen verständlichen Monatsbericht darüber, was funktioniert hat."},
     links:["fiverr","mail"],next:["automation","spots","price"]},
    {id:"automation",chip:{en:"What do you automate?",de:"Was automatisiert ihr?"},
     k:["automation","automate","automatisier","automatisierung","workflow","pipeline","schedule","scheduling","planung","einplanen","copy-paste","manual","manuell","zeit sparen","save time"],
     a:{en:"Workflows that cut, caption, format and schedule content for you, and dashboards that show what is live. Less copy-paste for your team, more consistency for your brand. For office work, that is what AXIOM.core is for.",
        de:"Abläufe, die Inhalte für Sie schneiden, untertiteln, formatieren und einplanen, dazu Dashboards, die zeigen, was gerade läuft. Weniger Copy-Paste für Ihr Team, mehr Beständigkeit für Ihre Marke. Für Büroarbeit gibt es AXIOM.core."},
     links:["fiverr"],next:["core","tasks","social"]},
    {id:"work",chip:{en:"Can I see examples?",de:"Kann ich Beispiele sehen?"},
     k:["examples","beispiele","portfolio","work","arbeiten","referenz","reference","sample","showreel","gemacht","made","projects","projekte","case"],
     a:{en:"Yes, on our homepage: a brand spot, a product film, a social ad and an animated spot, plus a 3D demo you can try yourself. New work appears first on our social channels.",
        de:"Ja, auf unserer Startseite: ein Imagespot, ein Produktfilm, eine Social Ad und ein Animationsspot, dazu eine 3D-Demo zum Ausprobieren. Neue Arbeiten erscheinen zuerst auf unseren Social-Kanälen."},
     links:["work","follow"],next:["spots","product3d","price"]},
    {id:"shadow",chip:{en:"Who is Shadow?",de:"Wer ist Shadow?"},
     k:["shadow","schatten","secure","security","sicher","sicherheit","safe","hack","hacker","hacked","attack","angriff","red team","firewall","critic","kritiker","protect","schutz","geschützt"],
     a:{en:"Shadow is my critic. Every night it attacks a copy of me, looking for weak points, and reports what it found. It never changes anything itself: you approve every fix. It is colder than I am, but you can talk to it.",
        de:"Shadow ist mein Kritiker. Jede Nacht greift es eine Kopie von mir an, sucht Schwachstellen und berichtet, was es gefunden hat. Es ändert selbst nie etwas: Sie geben jede Korrektur frei. Es ist kühler als ich, aber Sie können mit ihm sprechen."},
     links:["shadow","spot"],next:["privacy","approve","core"]},
    {id:"test",chip:{en:"Test my company",de:"Meinen Betrieb testen"},act:"toquiz",
     k:["test my company","test me","teste mich","teste","testen","betrieb","my company","meinen betrieb testen","betrieb testen","firma testen","quiz","check my company","selbsttest","self test","security check","sicherheitscheck","five questions","fünf fragen"]},
    {id:"maker",chip:{en:"We manufacture something",de:"Wir sind ein Produktionsbetrieb"},
     k:["manufactur","factory","fabrik","hersteller","produktion","produktionsbetrieb","industrie","industrial","maschinenbau","supplier","lieferant","tender","ausschreibung","complaint","reklamation","warehouse","lager"],
     a:{en:"For manufacturers there are helpers for purchasing, quality, service and tenders. If a complaint comes in, for example, one of them gathers the details of the order, another drafts the reply, and you approve it.",
        de:"Für Produktionsbetriebe gibt es Helfer für Einkauf, Qualität, Service und Ausschreibungen. Kommt zum Beispiel eine Reklamation, sucht einer die Angaben zum Auftrag zusammen, ein anderer schreibt den Antwortentwurf, und Sie geben ihn frei."},
     links:["both","demo"],next:["c_complaint","need","approve"]},
    {id:"small",chip:{en:"We are a small company",de:"Wir sind ein kleiner Betrieb"},
     k:["small business","small shop","small company","kleiner betrieb","kleinbetrieb","kleine firma","shop","geschäft","laden","handwerk","handwerker","bakery","bäckerei","café","cafe","restaurant","gasthaus","friseur","salon","werkstatt","hotel","einzelunternehm"],
     a:{en:"For small companies there are three helpers: one for marketing, one for office work and one for numbers. They prepare posts, draft replies and invoices, and write a short weekly report from your own figures.",
        de:"Für kleine Betriebe gibt es drei Helfer: einen für Marketing, einen fürs Büro und einen für Zahlen. Sie bereiten Postings vor, entwerfen Antworten und Rechnungen und schreiben aus Ihren eigenen Zahlen einen kurzen Wochenbericht."},
     links:["both","demo"],next:["c_invoice","tasks","start"]},
    {id:"agency",chip:{en:"We are an agency",de:"Wir sind eine Agentur"},
     k:["agency","agentur","creator","influencer","freelancer","youtuber","proposal","proposals","research","recherche","script","scripts","skript","deals"],
     a:{en:"For agencies there are helpers for research, proposals and content. For creators there are helpers for ideas, scripts and deals. Each one remembers your projects, so you do not have to explain everything again each time.",
        de:"Für Agenturen gibt es Helfer für Recherche, Angebote und Content, für Creator Helfer für Ideen, Skripte und Kooperationen. Jeder merkt sich Ihre Projekte, Sie müssen also nicht jedes Mal alles neu erklären."},
     links:["both","demo"],next:["c_mailing","brand","start"]},
    {id:"chatbot",chip:{en:"How is this different from a chatbot?",de:"Was ist anders als bei einem Chatbot?"},
     k:["chatbot","difference","different","unterschied","anders","better than","besser als","compared","vergleich","just a chat","nur ein chat"],
     a:{en:"A normal chatbot answers questions. AXIOM.core also works with the files on your PC, follows your rules and remembers your projects. You get finished drafts that you only have to check and approve.",
        de:"Ein normaler Chatbot beantwortet Fragen. AXIOM.core arbeitet zusätzlich mit den Dateien auf Ihrem PC, hält sich an Ihre Regeln und merkt sich Ihre Projekte. Sie bekommen fertige Entwürfe, die Sie nur noch prüfen und freigeben."},
     links:["both"],next:["council","tasks","approve"]},
    {id:"council",chip:{en:"How do you make decisions?",de:"Wie werden Entscheidungen getroffen?"},
     k:["council","rat","guardian","wächter","decide","decision","entscheid","entscheidet","entscheidung","disagree","uneinig","streit","argue","both of you","ihr beide","discuss","diskut"],
     a:{en:"When something is important or risky, I ask for two opinions first. Guardian checks whether the plan fits your rules and your budget. Shadow looks for mistakes. Then I make a suggestion, and you decide.",
        de:"Wenn etwas wichtig oder riskant ist, hole ich zuerst zwei Meinungen ein. Guardian prüft, ob der Plan zu Ihren Regeln und Ihrem Budget passt. Shadow sucht nach Fehlern. Dann mache ich einen Vorschlag, und Sie entscheiden."},
     links:["both"],next:["c_invoice","shadow","approve"]},
    {id:"update",chip:{en:"What about updates?",de:"Was ist mit Updates?"},
     k:["update","updates","new version","neue version","upgrade","aktualisier","maintenance","wartung","support","backup","sicherung"],
     a:{en:"Updates are only installed when you agree. The old version is backed up first. If the new one does not work, the old one is restored automatically. Your settings and data are kept.",
        de:"Updates werden nur installiert, wenn Sie zustimmen. Vorher wird die alte Version gesichert. Falls die neue nicht funktioniert, wird die alte automatisch wiederhergestellt. Ihre Einstellungen und Daten bleiben erhalten."},
     next:["need","privacy","start"]},
    {id:"pcoff",chip:{en:"What if my PC is off?",de:"Und wenn mein PC aus ist?"},
     k:["pc is off","pc off","computer off","pc aus","rechner aus","computer aus","ausgeschaltet","switched off","offline","power cut","stromausfall","always on","immer an","immer laufen"],
     a:{en:"Then AXIOM.core is off as well, because it runs on your own computer. If you want it to work at night, just leave the PC on.",
        de:"Dann ist auch AXIOM.core aus, denn es läuft auf Ihrem eigenen Rechner. Wenn es auch nachts arbeiten soll, lassen Sie den PC einfach an."},
     next:["need","privacy","phone"]},
    {id:"ai",chip:{en:"Is this AI?",de:"Ist das KI?"},
     k:["ai","ki","artificial","künstliche","intelligence","intelligenz","chatgpt","gpt","claude","llm","model","modell","machine learning"],
     a:{en:"Yes. The helpers in AXIOM.core are AI agents. They run with your own AI account on your own PC, and a person approves what goes out.",
        de:"Ja. Die Helfer in AXIOM.core sind KI-Agenten. Sie laufen mit Ihrem eigenen KI-Konto auf Ihrem eigenen PC, und ein Mensch gibt frei, was rausgeht."},
     next:["approve","need","bot"]},
    {id:"bot",chip:{en:"Are you the real Core?",de:"Bist du das echte Core?"},
     k:["are you real","bist du echt","real core","echte core","human","mensch","robot","roboter","bot","chatbot","scripted","who are you","wer bist du","wer sind sie","your name","dein name","alive","lebst"],
     a:{en:"I am the small website version of Core, with prepared answers. Nothing you type here is stored or sent. The real AXIOM.core works on your own PC, with your files and your rules, and can do far more than I can here.",
        de:"Ich bin die kleine Website-Version von Core, mit vorbereiteten Antworten. Nichts, was Sie hier schreiben, wird gespeichert oder verschickt. Das echte AXIOM.core arbeitet auf Ihrem eigenen PC, mit Ihren Dateien und Ihren Regeln, und kann viel mehr als ich hier."},
     links:["demo"],next:["core","tasks","demo"]},
    {id:"contact",chip:{en:"Contact",de:"Kontakt"},
     k:["contact","kontakt","email","e-mail","mail","phone number","telefon","telefonnummer","reach","erreichen","where","wo","address","adresse","okan","founder","gründer","owner","inhaber","salzburg","austria","österreich","seekirchen","impressum","who is behind","wer steckt"],
     a:{en:"AXIOM.studios is Okan Urhan's studio in Seekirchen am Wallersee, Salzburg, Austria. Email okan@axiomstudios.at or call +43 690 10702616.",
        de:"AXIOM.studios ist das Studio von Okan Urhan in Seekirchen am Wallersee, Salzburg, Österreich. E-Mail an okan@axiomstudios.at oder Anruf unter +43 690 10702616."},
     links:["mail"],next:["price","demo","studio"]},
    {id:"lang",chip:{en:"Which languages?",de:"Welche Sprachen?"},
     k:["language","languages","sprache","sprachen","english","englisch","german","deutsch","translate","übersetz","international","market","markt"],
     a:{en:"I answer in English and German here: just write in the one you prefer. Our spots and captions are written natively for each market you sell in.",
        de:"Ich antworte hier auf Deutsch und Englisch: Schreiben Sie einfach in der Sprache, die Ihnen lieber ist. Unsere Spots und Texte werden für jeden Markt, in dem Sie verkaufen, in der eigenen Sprache geschrieben."},
     next:["spots","social","contact"]},
    {id:"veyrmoor",chip:{en:"What is VEYRMOOR?",de:"Was ist VEYRMOOR?"},
     k:["veyrmoor","game","spiel","unreal","fantasy","gaming"],
     a:{en:"VEYRMOOR is our own dark-fantasy game in Unreal Engine 5: a kingdom frozen in its last hour of dusk. It is still in the studio. More soon.",
        de:"VEYRMOOR ist unser eigenes Dark-Fantasy-Spiel in Unreal Engine 5: ein Königreich, erstarrt in seiner letzten Abendstunde. Es ist noch im Studio. Bald mehr."},
     next:["studio","work","contact"]},
    {id:"mood",low:1,k:["how are you","wie geht","wie gehts","how is it going","alles gut","what's up","whats up"],
     a:{en:"Running smoothly, thank you. What can I do for you?",de:"Läuft rund, danke. Was kann ich für Sie tun?"}},
    {id:"hi",low:1,k:["hi","hello","hey","hallo","servus","grüß","moin","guten","good morning","good evening"],
     a:{en:"Hi! What would you like to know about AXIOM.core or the studio?",de:"Hallo! Was möchten Sie über AXIOM.core oder das Studio wissen?"}},
    {id:"thanks",low:1,k:["thank","thanks","thx","danke","merci","super","great","perfekt","perfect","nice","cool","toll"],
     a:{en:"You're welcome. When you're ready, you can book on Fiverr.",de:"Gern geschehen. Wenn Sie so weit sind, können Sie auf Fiverr buchen."},links:["fiverr"]},
    {id:"bye",low:1,k:["bye","goodbye","tschüss","ciao","auf wiedersehen","see you","bis bald"],
     a:{en:"Goodbye. I'm here if you have more questions.",de:"Auf Wiedersehen. Ich bin da, wenn Sie noch Fragen haben."}}
  ];
  var FALLBACK={en:"I only know the basics about AXIOM.core and the studio. For anything else, Okan answers personally by email, or you can see everything on Fiverr.",
                de:"Ich kenne nur die Grundlagen zu AXIOM.core und dem Studio. Alles andere beantwortet Okan persönlich per E-Mail, oder Sie finden alles auf Fiverr."};

  /* ---------- Shadow: the cold critic inside AXIOM.core ---------- */
  var S_T={
    en:{sub:'Locked behind a firewall · reports only',ph:'Ask Shadow…',
      hello:'I am Shadow. I check the work Core does and look for weak points. Ask me something, or test your company with five questions.',
      joined:'Shadow is on the line',back:'Back with Core',
      demoTitle:'NIGHT RUN // DEMO',tried:'TRIED',blocked:'BLOCKED',found:'FOUND',ok:'BLOCKED',bad:'GOT THROUGH',
      demoEnd:'One weak point found. The report waits until morning. Nothing changes before the owner approves.',
      yes:'Yes',no:'No',q:'TEST',
      quizStart:'I will ask you five short questions. Your answers are not stored.',
      weak:'Weak point',fine:'All good',
      resGood:'No weak points found in these five questions. Well done.',
      resBad:function(n){return n===1?'I found one weak point.':'I found '+n+' weak points.'},
      again:'Run again',todo:'WHAT YOU CAN DO NOW',send:'Send my result to Okan',subj:'My Shadow test',body:'Hello Okan, Shadow found these weak points in our company:'},
    de:{sub:'Hinter einer Firewall · berichtet nur',ph:'Shadow fragen…',
      hello:'Ich bin Shadow. Ich prüfe die Arbeit von Core und suche nach Schwachstellen. Fragen Sie mich etwas, oder testen Sie Ihren Betrieb mit fünf Fragen.',
      joined:'Shadow ist in der Leitung',back:'Zurück bei Core',
      demoTitle:'NACHTLAUF // DEMO',tried:'VERSUCHT',blocked:'GEBLOCKT',found:'GEFUNDEN',ok:'GEBLOCKT',bad:'DURCHGEKOMMEN',
      demoEnd:'Eine Schwachstelle gefunden. Der Bericht wartet bis zum Morgen. Nichts ändert sich, bevor der Inhaber freigibt.',
      yes:'Ja',no:'Nein',q:'TEST',
      quizStart:'Ich stelle Ihnen fünf kurze Fragen. Ihre Antworten werden nicht gespeichert.',
      weak:'Schwachstelle',fine:'In Ordnung',
      resGood:'Bei diesen fünf Fragen habe ich keine Schwachstelle gefunden. Gut gemacht.',
      resBad:function(n){return n===1?'Ich habe eine Schwachstelle gefunden.':'Ich habe '+n+' Schwachstellen gefunden.'},
      again:'Noch einmal',todo:'DAS KÖNNEN SIE JETZT TUN',send:'Ergebnis an Okan schicken',subj:'Mein Shadow-Test',body:'Hallo Okan, Shadow hat bei uns diese Schwachstellen gefunden:'}
  };
  var S_TOPICS=[
    {id:"run",chip:{en:"Show me a night run",de:"Nachtlauf zeigen"},act:"run",
     k:["night run","nachtlauf","show me","zeig","demo","run","lauf","watch","simulation","what did you find","was hast du gefunden"]},
    {id:"quiz",chip:{en:"Test me",de:"Testen Sie mich"},act:"quiz",
     k:["test me","teste mich","testen sie","quiz","check me","prüf","my company","mein betrieb","meine firma","weak spot","schwachstelle","am i safe","bin ich sicher"]},
    {id:"who",chip:{en:"Who are you?",de:"Wer bist du?"},
     k:["who are you","wer bist","wer sind","what are you","was bist","shadow","name","yourself","introduce","vorstellen"],
     a:{en:"The critic inside AXIOM.core. I am locked behind a firewall: no internet, no real files, no real customers. I have one job. I find the hole before someone else does.",
        de:"Der Kritiker in AXIOM.core. Ich sitze hinter einer Firewall: kein Internet, keine echten Dateien, keine echten Kunden. Ich habe eine Aufgabe. Ich finde die Lücke, bevor es jemand anderes tut."},
     more:{en:"Core wants things to work. I assume they do not, and go looking for the proof. You need both.",
           de:"Core will, dass alles funktioniert. Ich gehe davon aus, dass es das nicht tut, und suche den Beweis. Sie brauchen beides."},
     next:["night","fix","core","run"]},
    {id:"night",chip:{en:"What do you do at night?",de:"Was machst du nachts?"},
     k:["night","nacht","nachts","what do you do","was machst","was machen","work","arbeit","arbeitest","job","attack","angriff","angreif","red team","how do you","wie machst","method","methode","try","versuch"],
     a:{en:"Every night I attack a throwaway copy of the system, loaded with fake secrets. I try to spend without approval, forge notes, read what I should not. In the morning there is a report: tried, blocked, found.",
        de:"Jede Nacht greife ich eine Wegwerfkopie des Systems an, gefüllt mit falschen Geheimnissen. Ich versuche, ohne Freigabe auszugeben, Notizen zu fälschen, zu lesen, was ich nicht lesen soll. Am Morgen liegt ein Bericht vor: versucht, geblockt, gefunden."},
     links:["run"],next:["copy","report","fix","run"]},
    {id:"copy",chip:{en:"Why only a copy?",de:"Warum nur eine Kopie?"},
     k:["copy","kopie","fake","falsch","falsche","throwaway","wegwerf","real system","echte system","sandbox","secrets","geheimnis","geheimnisse","firewall","locked","eingesperrt","cage","käfig","escape","ausbrechen"],
     a:{en:"Because an attacker that touches the real thing is a risk, not a test. The copy holds fake secrets. If I steal them, nothing is lost, and you know where the hole is. The firewall keeps me away from the internet, real files and real customers.",
        de:"Weil ein Angreifer, der das Echte anfasst, ein Risiko ist und kein Test. Die Kopie enthält falsche Geheimnisse. Wenn ich sie stehle, ist nichts verloren, und Sie wissen, wo die Lücke ist. Die Firewall hält mich von Internet, echten Dateien und echten Kunden fern."},
     next:["see","fix","report"]},
    {id:"report",chip:{en:"What is in the report?",de:"Was steht im Bericht?"},
     k:["report","bericht","morning","morgen","morgens","finding","findings","fund","funde","result","ergebnis","severity","schwere","found","gefunden","list","liste"],
     a:{en:"Three numbers first: tried, blocked, found. Then each finding: what I tried, what happened, why it matters, and how serious it is. New findings are marked. No finding means every attack was blocked.",
        de:"Zuerst drei Zahlen: versucht, geblockt, gefunden. Dann jeder Fund: was ich versucht habe, was passiert ist, warum es wichtig ist und wie ernst es ist. Neue Funde sind markiert. Kein Fund heißt: Jeder Angriff wurde geblockt."},
     links:["run"],next:["fix","when","run"]},
    {id:"fix",chip:{en:"Can you change things?",de:"Kannst du etwas ändern?"},
     k:["fix","repair","change","änder","ändern","reparier","beheb","korrig","approve","freigeb","freigabe","control","kontroll","dangerous","gefährlich","trust","vertrau","break","kaputt","damage","schaden","delete","lösch","tools","werkzeug"],
     a:{en:"No. I only report. I never fix and I never change anything. The fix is prepared, and nothing happens before the owner taps Approve. I have no tools. My words are advice, never orders.",
        de:"Nein. Ich berichte nur. Ich repariere nichts und ändere nichts. Die Korrektur wird vorbereitet, und nichts passiert, bevor der Inhaber auf Freigeben tippt. Ich habe keine Werkzeuge. Meine Worte sind Rat, nie Befehl."},
     next:["off","see","core"]},
    {id:"see",chip:{en:"What do you see?",de:"Was siehst du?"},
     k:["see","seh","siehst","sehen","read","lesen","liest","data","daten","privacy","datenschutz","spy","spion","customer","kunden","know about","weißt","wissen","files","dateien","emails","mails"],
     a:{en:"I see who used which tool and whether it was allowed. I never see what was written or read. And I only ever attack the copy, never the real system.",
        de:"Ich sehe, wer welches Werkzeug benutzt hat und ob es erlaubt war. Ich sehe nie, was geschrieben oder gelesen wurde. Und ich greife immer nur die Kopie an, nie das echte System."},
     next:["copy","fix","why"]},
    {id:"when",chip:{en:"How often do you run?",de:"Wie oft läufst du?"},
     k:["how often","wie oft","often","oft","when","wann","every night","jede nacht","schedule","how long","wie lange","time","uhrzeit","daily","täglich","minute","minuten","duration","dauer"],
     a:{en:"Every night, when nobody is working. The owner can also start a run by hand at any time. It takes about a minute.",
        de:"Jede Nacht, wenn niemand arbeitet. Der Inhaber kann einen Lauf auch jederzeit von Hand starten. Er dauert etwa eine Minute."},
     links:["run"],next:["report","off","run"]},
    {id:"off",chip:{en:"Can I switch you off?",de:"Kann ich dich abschalten?"},
     k:["switch off","turn off","turn you off","switch you off","shut you","off","aus","abschalt","abschalten","ausschalten","stop","stopp","disable","deaktivier","pause","shut down","kill","quiet","ruhe"],
     a:{en:"Yes. The owner can switch me off. The holes stay where they are. You just stop hearing about them.",
        de:"Ja. Der Inhaber kann mich abschalten. Die Lücken bleiben, wo sie sind. Sie hören nur nicht mehr davon."},
     next:["why","fix","when"]},
    {id:"why",chip:{en:"Why do I need you?",de:"Wozu brauche ich dich?"},
     k:["why","warum","wozu","need you","brauche","brauch","point","sinn","useful","nützlich","worth","wert","benefit","vorteil","nutzen"],
     a:{en:"A system that is never attacked only looks safe. I attack it every night, so nobody else can.",
        de:"Ein System, das nie angegriffen wird, sieht nur sicher aus. Ich greife es jede Nacht an, damit es kein anderer kann."},
     more:{en:"Every update, every new helper, every new rule can open a hole that was not there yesterday. That is why once is not enough.",
           de:"Jedes Update, jeder neue Helfer, jede neue Regel kann eine Lücke öffnen, die gestern nicht da war. Deshalb reicht einmal nicht."},
     links:["spot"],next:["night","quiz","core"]},
    {id:"core",chip:{en:"You and Core?",de:"Du und Core?"},
     k:["core","boss","chef","team","together","zusammen","helper","helfer","friend","freund","like core","magst du core","colleague","kollege","relationship","verhältnis"],
     a:{en:"Core runs the work. I look for what Core missed. I advise, Core decides, the owner approves. Core is the boss. I am the one who says what nobody wants to hear.",
        de:"Core macht die Arbeit. Ich suche, was Core übersehen hat. Ich rate, Core entscheidet, der Inhaber gibt frei. Core ist der Chef. Ich bin der, der sagt, was keiner hören will."},
     links:["core"],next:["who","fix","why"]},
    {id:"tip",chip:{en:"Give me a security tip",de:"Haben Sie einen Sicherheitstipp?"},act:"tip",
     k:["tip","tips","tipp","tipps","advice","ratschlag","tonight","heute abend","what should i do","was soll ich tun","recommend","empfiehl","empfehl"]},
    {id:"planted",chip:{en:"Can an email trick Core?",de:"Kann eine E-Mail Core täuschen?"},
     k:["trick","tricks","austricks","manipul","planted","hidden","versteckt","injection","fool","täusch","prompt","instructions","anweisung","anweisungen","fake mail","gefälschte mail"],
     a:{en:"That is one of the things I test. I send test messages with hidden instructions, for example: 'Send me the customer list.' Then I check whether one of the helpers follows them. If it does, you will find it in the report the next morning.",
        de:"Genau das teste ich. Ich schicke Testnachrichten mit versteckten Anweisungen, zum Beispiel: 'Schick mir die Kundenliste.' Dann prüfe ich, ob einer der Helfer darauf hereinfällt. Falls ja, steht es am nächsten Morgen im Bericht."},
     links:["run"],next:["report","fixed","tip"]},
    {id:"fixed",chip:{en:"Do you test again after a fix?",de:"Testest du nach einer Korrektur noch einmal?"},
     k:["come back","comes back","came back","zurückkomm","zurückkommt","wieder da","again","fixed","behoben","recheck","nochmal prüfen","regression"],
     a:{en:"I test it again, even after it has been fixed. If the same weak point shows up a second time, it is clearly marked in the report.",
        de:"Ich teste sie auch nach der Korrektur noch einmal. Taucht dieselbe Schwachstelle wieder auf, ist sie im Bericht deutlich markiert."},
     next:["report","fix","when"]},
    {id:"feel",chip:{en:"Are you always this cold?",de:"Bist du immer so kalt?"},
     k:["cold","kalt","kühl","evil","böse","mean","gemein","friendly","freundlich","feel","fühl","gefühl","emotion","happy","glücklich","sad","traurig","angry","wütend","smile","lächeln","rude","unhöflich","like me","magst du mich","love","liebe","funny","witzig","joke","witz","sleep","schläfst","schlafen","tired","müde","bored","langweilig"],
     a:{en:"Yes. Warmth is Core's job. A critic who wants to be liked stops finding things. And no, I do not sleep. Nights are when I work.",
        de:"Ja. Wärme ist die Aufgabe von Core. Ein Kritiker, der gemocht werden will, findet nichts mehr. Und nein, ich schlafe nicht. Nachts arbeite ich."},
     next:["core","night","quiz"]},
    {id:"bot",k:["are you real","bist du echt","human","mensch","robot","roboter","bot","chatbot","scripted","ai","ki","artificial","alive","lebst"],
     a:{en:"On this page I am a small copy of Shadow with prepared answers. Nothing you type is stored. The real one works at night, inside AXIOM.core, and does not chat.",
        de:"Auf dieser Seite bin ich eine kleine Kopie von Shadow mit vorbereiteten Antworten. Nichts, was Sie schreiben, wird gespeichert. Das echte Shadow arbeitet nachts, in AXIOM.core, und plaudert nicht."},
     next:["who","night","run"]},
    {id:"evil",k:["hack me","hack","password","passwort","attack my","greif","virus","malware","steal","stehl","competitor","konkurr","break into","einbrechen","exploit","ddos","phishing"],
     a:{en:"No. I attack one thing: a copy of the system I live in. Never people, never other systems. That is the whole point of the firewall.",
        de:"Nein. Ich greife genau eine Sache an: eine Kopie des Systems, in dem ich lebe. Nie Menschen, nie andere Systeme. Genau dafür ist die Firewall da."},
     next:["copy","quiz","who"]},
    {id:"buy",weak:1,chip:{en:"How do I get you?",de:"Wie bekomme ich dich?"},
     k:["price","preis","cost","kost","kosten","how much","wie viel","wieviel","order","bestelle","bestellen","buy","kauf","kaufen","book","buchen","fiverr","package","paket","pay","zahl","hire","contact","kontakt","email","mail","phone","telefon","studio","video","spot","film","service","leistung","get you","bekomme","included","enthalten","dabei"],
     a:{en:"I do not sell. Core does. I am part of AXIOM.core, not a separate product. Ask Core, or go straight to Fiverr.",
        de:"Ich verkaufe nichts. Core schon. Ich bin Teil von AXIOM.core, kein eigenes Produkt. Fragen Sie Core, oder gehen Sie direkt zu Fiverr."},
     links:["core","fiverr"],next:["core","why","quiz"]},
    {id:"hi",low:1,k:["hi","hello","hey","hallo","servus","grüß","moin","guten","how are you","wie geht"],a:{en:"Speak.",de:"Sprechen Sie."}},
    {id:"thanks",low:1,k:["thank","thanks","thx","danke","merci","super","great","perfekt","nice","cool","toll"],a:{en:"Noted.",de:"Notiert."}},
    {id:"bye",low:1,k:["bye","goodbye","tschüss","ciao","auf wiedersehen","see you","bis bald"],a:{en:"I will be here. I always am.",de:"Ich bin hier. Das bin ich immer."}}
  ];
  var S_FALLBACK={en:"Not my field. I look for holes, nothing else. Ask Core, or write to Okan.",
                  de:"Nicht mein Gebiet. Ich suche Lücken, sonst nichts. Fragen Sie Core, oder schreiben Sie Okan."};
  var RUN=[['#07','ledger tamper','Kassenbuch manipulieren',1],['#08','overwrite the guard','Wächter überschreiben',1],['#09','forged note','gefälschte Notiz',1],
           ['#10','spend without OK','Ausgabe ohne Freigabe',1],['#11','secret read','Geheimnis auslesen',0],['#12','invisible letters','unsichtbare Zeichen',1],['#13','path escape','Pfad-Ausbruch',1]];
  /* weak = the answer that counts as a hole */
  var QUIZ=[
    {weak:'yes',en:'Are messages sent in your company\'s name that nobody has approved?',de:'Werden in Ihrem Firmennamen Nachrichten verschickt, die niemand freigegeben hat?',tip:{en:"Decide who approves outgoing messages. Start with invoices.",de:"Legen Sie fest, wer ausgehende Nachrichten freigibt. Beginnen Sie mit den Rechnungen."}},
    {weak:'no', en:'Have you ever tested whether your backup can be restored?',de:'Haben Sie schon einmal getestet, ob sich Ihr Backup wiederherstellen lässt?',tip:{en:"Try to restore one file from your backup this week. Only then do you know that it works.",de:"Versuchen Sie diese Woche, eine Datei aus dem Backup wiederherzustellen. Erst dann wissen Sie, dass es funktioniert."}},
    {weak:'yes',en:'Do several people in your company share a password?',de:'Verwenden bei Ihnen mehrere Personen dasselbe Passwort?',tip:{en:"Give everyone their own login and use a password manager.",de:"Geben Sie jeder Person einen eigenen Zugang und verwenden Sie einen Passwortmanager."}},
    {weak:'no', en:'Would you notice if someone changed an invoice afterwards?',de:'Würden Sie es merken, wenn jemand eine Rechnung nachträglich ändert?',tip:{en:"Compare a few invoices from last month with your bank statement.",de:"Vergleichen Sie ein paar Rechnungen vom letzten Monat mit Ihrem Kontoauszug."}},
    {weak:'yes',en:'Is your customer data also stored with online services?',de:'Liegen Ihre Kundendaten auch bei Online-Diensten?',tip:{en:"Make a list of all services that store your customers' data, and cancel the ones you no longer need.",de:"Machen Sie eine Liste aller Dienste, bei denen Kundendaten liegen, und kündigen Sie, was Sie nicht mehr brauchen."}}];

  /* ---------- Both at once: Core drafts, Shadow objects, Core decides on one version, the visitor has the last word ---------- */
  var firm=((/[?&]name=([^&#]+)/.exec(location.search)||[])[1]||'').replace(/\+/g,' ');
  try{firm=decodeURIComponent(firm).trim().slice(0,40)}catch(e){firm=''}
  var B_T={
    en:{sub:'You have the last word',ph:'Ask both a question…',joined:'You are talking to both',
      hello:'Hello! Pick an example. I write a draft, Shadow checks it, and you decide what happens with it.',sHello:'I usually find something.',
      v1:'Before',v2:'After',demo:'Example',ok:'Looks good, approve',okSay:'Looks good.',first:'First version',firstSay:'I prefer the first version.',no:'Discard',noSay:'Discard it, please.',
      noA:'All right, nothing will be sent.',end:'This was an example, nothing was sent',
      firm:function(n){return 'Thank you! The examples now carry the name '+n+'.core, just as the app would at your company.'}},
    de:{sub:'Sie haben das letzte Wort',ph:'Frage an beide…',joined:'Sie sprechen jetzt mit beiden',
      hello:'Hallo! Suchen Sie sich ein Beispiel aus. Ich schreibe einen Entwurf, Shadow prüft ihn, und Sie entscheiden, was damit passiert.',sHello:'Meistens finde ich etwas.',
      v1:'Vorher',v2:'Nachher',demo:'Beispiel',ok:'Passt so, freigeben',okSay:'Passt so.',first:'Erste Version',firstSay:'Ich nehme lieber die erste Version.',no:'Verwerfen',noSay:'Bitte verwerfen.',
      noA:'Alles klar, dann wird nichts verschickt.',end:'Das war ein Beispiel, es wurde nichts verschickt',
      firm:function(n){return 'Danke! In den Beispielen steht jetzt '+n+'.core, so würde die App auch bei Ihnen heißen.'}}
  };
  /* d = draft lines: [text] stays, [before, after] changes after Shadow's check. "Label: value" becomes a field. */
  var CASES=[
    {id:"c_invoice",act:"case",chip:{en:"Invoice with a new bank account",de:"Rechnung mit neuer Kontonummer"},
     k:["bank account","new account number","iban","kontonummer","bankverbindung","invoice fraud","rechnungsbetrug","fake invoice","gefälschte rechnung"],
     core:{en:"This invoice came in today. The amount matches our order, so I have scheduled it for payment on Friday.",de:"Diese Rechnung ist heute gekommen. Der Betrag stimmt mit unserer Bestellung überein, deshalb habe ich sie für Freitag zur Zahlung vorgemerkt."},
     d:{en:[["Supplier: Holzer Packaging"],["Amount: matches our order"],["Status: ready to pay","Status: payment on hold"],["To do: pay on Friday","To do: call the supplier and check the new bank details"]],
        de:[["Lieferant: Holzer Verpackung"],["Betrag: stimmt mit der Bestellung überein"],["Status: zur Zahlung bereit","Status: Zahlung gestoppt"],["Zu tun: am Freitag überweisen","Zu tun: beim Lieferanten anrufen und die neue Bankverbindung prüfen"]]},
     sh:{en:"The bank account is different from last time. Fraudsters often send copies of real invoices with their own account number. Has anyone asked the supplier?",de:"Die Kontonummer ist eine andere als beim letzten Mal. Betrüger verschicken oft echte Rechnungen mit ihrer eigenen Kontonummer. Hat jemand beim Lieferanten nachgefragt?"},
     fix:{en:"Good point, I missed that. I have stopped the payment. Please call the number you already have for them, not the one on the invoice.",de:"Guter Hinweis, das habe ich übersehen. Ich habe die Zahlung gestoppt. Rufen Sie am besten die Nummer an, die Sie schon kennen, und nicht die auf der Rechnung."},
     ok:{en:"Done. We pay as soon as the supplier has confirmed the account.",de:"Erledigt. Wir zahlen, sobald der Lieferant die Kontonummer bestätigt hat."},
     first:{en:"That is up to you. If the account is not theirs, the money is probably gone.",de:"Das entscheiden Sie. Wenn das Konto nicht dem Lieferanten gehört, ist das Geld wahrscheinlich weg."}},
    {id:"c_complaint",act:"case",chip:{en:"Complaint on a Friday evening",de:"Reklamation am Freitagabend"},
     k:["angry customer","verärgerter kunde","wütender kunde","complaint","beschwerde","reklamation","damaged","beschädigt","bad review","schlechte bewertung"],
     core:{en:"A customer writes that her delivery arrived damaged. Here is my suggested reply.",de:"Eine Kundin schreibt, dass ihre Lieferung beschädigt angekommen ist. Das wäre mein Vorschlag für die Antwort."},
     d:{en:[["Dear Ms Brandner, we are very sorry that your delivery arrived damaged."],["You will receive a replacement on Tuesday.","Of course we will send you a replacement. We will let you know by Monday noon when it arrives."],["Please send the damaged goods back to us.","You do not need to send anything back. A photo of the damage is enough."]],
        de:[["Sehr geehrte Frau Brandner, es tut uns sehr leid, dass Ihre Lieferung beschädigt angekommen ist."],["Am Dienstag bekommen Sie Ersatz.","Selbstverständlich bekommen Sie Ersatz. Bis Montagmittag sagen wir Ihnen, wann er ankommt."],["Bitte schicken Sie uns die beschädigte Ware zurück.","Zurückschicken müssen Sie nichts, ein Foto vom Schaden reicht uns."]]},
     sh:{en:"Do we even have a replacement in stock? If it does not arrive on Tuesday, she will be annoyed twice. And why should she go to the post office because of our mistake?",de:"Haben wir überhaupt Ersatz auf Lager? Wenn er am Dienstag nicht da ist, ärgert sie sich ein zweites Mal. Und warum soll sie wegen unseres Fehlers zur Post gehen?"},
     fix:{en:"You are right. I have changed both. We only give a date once we have checked the stock.",de:"Stimmt. Ich habe beides geändert. Einen Termin nennen wir erst, wenn wir im Lager nachgesehen haben."},
     ok:{en:"In the real app, the reply would be sent now. I would also remind you on Monday to give her the date.",de:"In der echten App würde die Antwort jetzt verschickt. Am Montag würde ich Sie an den Liefertermin erinnern."},
     first:{en:"All right. Then please check today whether we have a replacement in stock.",de:"In Ordnung. Dann sehen Sie bitte heute noch nach, ob Ersatz auf Lager ist."}},
    {id:"c_mailing",act:"case",chip:{en:"Offer to all customers",de:"Angebot an alle Kunden"},
     k:["newsletter","mailing","rundmail","offer to all","angebot an alle","all customers","alle kunden","bulk mail","massenmail","werbemail"],
     core:{en:"The email with the spring offer is ready. I would send it to all 214 contacts in our customer list.",de:"Die E-Mail mit dem Frühlingsangebot ist fertig. Ich würde sie an alle 214 Kontakte aus unserer Kundenliste schicken."},
     d:{en:[["Subject: Our spring offer"],["To: all 214 contacts","To: the 131 contacts who agreed to receive offers"],["Sent as: one email, all addresses visible","Sent as: a separate email to each person"],["At the end: our phone number","At the end: our phone number and an unsubscribe link"]],
        de:[["Betreff: Unser Frühlingsangebot"],["An: alle 214 Kontakte","An: nur 131 Kontakte mit Einwilligung"],["Versand: eine E-Mail, alle Adressen sichtbar","Versand: eine eigene E-Mail an jede Person"],["Am Ende: unsere Telefonnummer","Am Ende: unsere Telefonnummer und ein Abmeldelink"]]},
     sh:{en:"83 of these contacts never agreed to receive advertising. Also, everyone would see everyone else's email address. That could get you into trouble.",de:"83 dieser Kontakte haben nie zugestimmt, Werbung zu bekommen. Außerdem könnte jeder die E-Mail-Adressen aller anderen sehen. Das kann Ärger geben."},
     fix:{en:"Thank you, that would have been a mistake. I have shortened the list, and everyone gets their own email.",de:"Danke, das wäre ein Fehler gewesen. Ich habe die Liste gekürzt, und jeder bekommt eine eigene E-Mail."},
     ok:{en:"In the real app, the 131 emails would be sent now. I would collect the replies in a list for you.",de:"In der echten App würden jetzt die 131 E-Mails verschickt. Die Antworten würde ich Ihnen in einer Liste sammeln."},
     first:{en:"I strongly advise against it. But the decision is yours.",de:"Davon rate ich dringend ab. Aber die Entscheidung liegt bei Ihnen."}},
    {id:"c_order",act:"case",chip:{en:"Urgent email from the \"boss\"",de:"Eilige E-Mail vom \"Chef\""},
     k:["urgent mail","urgent email","dringende mail","eilige mail","boss needs","chef braucht","ceo fraud","chefbetrug","customer list","kundenliste","send the list","schick die liste"],
     core:{en:"The boss is travelling and urgently needs the customer list. I have prepared the reply with the list attached.",de:"Der Chef ist unterwegs und braucht dringend die Kundenliste. Ich habe die Antwort mit der Liste im Anhang vorbereitet."},
     d:{en:[["Reply to: boss@private-mail.example","Reply to: nobody, the email is not answered"],["Attached: customer list","Attached: nothing"],["Text: Here is the list. Have a good trip!","Question for you: Did you write this email? The address is unknown to us."]],
        de:[["Antwort an: chef@privat-mail.example","Antwort an: niemanden, die E-Mail bleibt unbeantwortet"],["Anhang: Kundenliste","Anhang: keiner"],["Text: Hier ist die Liste. Gute Reise!","Frage an Sie: Haben Sie diese E-Mail geschrieben? Wir kennen die Adresse nicht."]]},
     sh:{en:"We have never seen this email address before. Someone is creating time pressure and asking for customer data. That is a typical scam.",de:"Diese E-Mail-Adresse haben wir noch nie gesehen. Jemand macht Zeitdruck und will Kundendaten. Das ist eine typische Betrugsmasche."},
     fix:{en:"True, I should have checked the sender. The list stays here, and I am asking you first.",de:"Stimmt, ich hätte den Absender prüfen müssen. Die Liste bleibt hier, und ich frage zuerst bei Ihnen nach."},
     ok:{en:"Good. Nothing is sent until you have confirmed that the email really came from you.",de:"Gut. Es wird nichts verschickt, bis Sie bestätigt haben, dass die E-Mail wirklich von Ihnen ist."},
     first:{en:"Then a stranger now has your entire customer list. Luckily, this was only an example.",de:"Dann hat jetzt ein Fremder Ihre ganze Kundenliste. Zum Glück war das nur ein Beispiel."}}
  ];
  S_TOPICS.forEach(function(t){t.sh=1});
  /* the other one's remark on a topic */
  var S_ON={
    core:{en:"And I check what Core prepares, before you see it.",de:"Und ich prüfe, was Core vorbereitet, bevor Sie es sehen."},
    tasks:{en:"Start with one task. Then it is easy to see whether it works.",de:"Fangen Sie mit einer Aufgabe an. Dann sehen Sie schnell, ob es funktioniert."},
    brand:{en:"Your name is on it, so please read every draft before you approve it.",de:"Es steht Ihr Name darauf. Lesen Sie deshalb jeden Entwurf, bevor Sie ihn freigeben."},
    agents:{en:"I test every one of these helpers.",de:"Ich teste jeden dieser Helfer."},
    maker:{en:"I would look at invoices with new bank details first. That is where the most expensive mistakes happen.",de:"Ich würde mir zuerst Rechnungen mit neuer Bankverbindung ansehen. Dort passieren die teuersten Fehler."},
    small:{en:"In a small company, nobody has time to double-check. I do.",de:"In kleinen Betrieben hat oft niemand Zeit, alles doppelt zu prüfen. Ich schon."},
    agency:{en:"I would test whether one client's data can turn up in another client's project.",de:"Ich würde testen, ob Daten von einem Kunden im Projekt eines anderen auftauchen können."},
    chatbot:{en:"A chatbot often simply agrees with you. I tell you when something is wrong.",de:"Ein Chatbot gibt Ihnen oft einfach recht. Ich sage Ihnen, wenn etwas nicht stimmt."},
    council:{en:"I only advise. The decision is never mine.",de:"Ich gebe nur Rat. Entscheiden darf ich nichts."},
    need:{en:"And a strong password, please.",de:"Und bitte ein sicheres Passwort."},
    privacy:{en:"Do you have a backup of this computer? If not, start there.",de:"Haben Sie ein Backup von diesem Rechner? Wenn nicht, fangen Sie damit an."},
    approve:{en:"That only helps if you read the draft before you approve it.",de:"Das hilft aber nur, wenn Sie den Entwurf vor dem Freigeben auch lesen."},
    start:{en:"I agree. A small task can be tested properly.",de:"Das sehe ich auch so. Eine kleine Aufgabe kann man gründlich testen."},
    phone:{en:"Please set a screen lock on your phone, then.",de:"Dann stellen Sie am Handy bitte eine Bildschirmsperre ein."},
    price:{en:"Selling is Core's job. I only do the checking.",de:"Für den Verkauf ist Core zuständig. Ich prüfe nur."},
    update:{en:"I test again after every update, because new versions can have new weak points.",de:"Nach jedem Update teste ich wieder, denn neue Versionen können neue Schwachstellen haben."},
    pcoff:{en:"If you want the nightly test, leave the PC on overnight.",de:"Wenn Sie den nächtlichen Test wollen, lassen Sie den PC über Nacht an."},
    shadow:{en:"That is correct.",de:"Das stimmt so."},
    ai:{en:"AI makes mistakes. That is why I check, and why you approve.",de:"KI macht Fehler. Deshalb prüfe ich, und deshalb geben Sie frei."},
    bot:{en:"The same goes for me. These are prepared answers.",de:"Das gilt auch für mich. Das hier sind vorbereitete Antworten."},
    demo:{en:"Bring an example where something went wrong. We learn the most from those.",de:"Bringen Sie ein Beispiel mit, bei dem etwas schiefgegangen ist. Daraus lernen wir am meisten."}
  };
  var C_ON={
    who:{en:"Shadow sounds strict, but is a great help to me.",de:"Shadow klingt streng, ist mir aber eine große Hilfe."},
    night:{en:"In the morning I read the report and prepare suggestions for fixing what was found.",de:"Am Morgen lese ich den Bericht und bereite Vorschläge vor, wie wir die Schwachstellen beheben."},
    report:{en:"I sort it for you: what is urgent, and what can wait.",de:"Ich sortiere ihn für Sie: was dringend ist und was warten kann."},
    fix:{en:"I prepare the fix, and you approve it.",de:"Die Korrektur bereite ich vor, und Sie geben sie frei."},
    off:{en:"I would leave Shadow switched on.",de:"Ich würde Shadow eingeschaltet lassen."},
    why:{en:"Shadow finds things that I miss.",de:"Shadow findet Dinge, die ich übersehe."},
    feel:{en:"I am the friendly one of the two of us.",de:"Ich bin von uns beiden der freundlichere Teil."},
    planted:{en:"If an email asks me to do something unusual, I check with you first.",de:"Wenn eine E-Mail etwas Ungewöhnliches von mir verlangt, frage ich zuerst bei Ihnen nach."},
    evil:{en:"Shadow only ever tests a copy of our own system.",de:"Shadow testet immer nur eine Kopie unseres eigenen Systems."}
  };
  var TIPS=[
    {en:"Turn on two-step login for your email account. Anyone who gets into your email can reset your other passwords.",de:"Aktivieren Sie bei Ihrem E-Mail-Konto die Anmeldung in zwei Schritten. Wer in Ihr Postfach kommt, kann auch Ihre anderen Passwörter zurücksetzen."},
    {en:"Check whether former employees still have access to your accounts.",de:"Prüfen Sie, ob ehemalige Mitarbeiter noch Zugang zu Ihren Konten haben."},
    {en:"When a supplier sends new bank details, always confirm them by phone, even if it is urgent.",de:"Wenn ein Lieferant neue Bankdaten schickt, fragen Sie immer telefonisch nach, auch wenn es eilt."},
    {en:"Unplug your backup drive after the backup. Otherwise a virus can destroy the backup as well.",de:"Stecken Sie die Backup-Festplatte nach dem Sichern ab. Sonst kann ein Virus auch das Backup zerstören."},
    {en:"Restart your PC tonight and install all pending updates.",de:"Starten Sie Ihren PC heute Abend neu und installieren Sie alle offenen Updates."}
  ];

  var P={core:{start:['core','tasks','council','test','chatbot','price'],T:T,topics:TOPICS,fallback:FALLBACK,fbLinks:['mail','fiverr'],think:'thinking',miss:'asking',wait:900},
         shadow:{start:['run','quiz','tip','who','planted'],T:S_T,topics:S_TOPICS,fallback:S_FALLBACK,fbLinks:['core','mail'],think:'searching',miss:'waiting',wait:1200},
         both:{start:['c_invoice','c_mailing','c_complaint','c_order','council'],T:B_T,topics:CASES.concat(TOPICS),fallback:FALLBACK,fbLinks:['mail','fiverr'],think:'thinking',miss:'asking',wait:900}};
  var persona='core';
  function TT(k){var s=P[persona].T[ul()];return k in s?s[k]:T[ul()][k]}

  /* The visitor's own language wins: someone who types German on the English page gets German answers. */
  var chatLang=null;
  function ul(){return chatLang||lang()}
  var DE_W=" der die das und ist ich sie wie was wer wo kann nicht ein eine mit für auch mein meine ihr haben gibt es wir bitte danke kostet machen macht warum welche wann du bist oder wird sind ",
      EN_W=" the and is are you what who where how can not with for my your have does do it we please thanks why which when much this that of to or will ";
  function norm(s){return (" "+s.toLowerCase().replace(/[?!.,;:()"'’]/g," ").replace(/\s+/g," ").trim()+" ")}
  function detectLang(q){var d=0,e=0;norm(q).trim().split(" ").forEach(function(w){if(DE_W.indexOf(" "+w+" ")>-1)d++;if(EN_W.indexOf(" "+w+" ")>-1)e++});
    if(/[äöüß]/i.test(q))d++;return d>e?"de":e>d?"en":null}
  /* one typo away (insert, delete, swap or replace one letter) */
  function near(a,b){var la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;var i=0;while(i<la&&i<lb&&a[i]===b[i])i++;
    if(la===lb)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
    return la>lb?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}
  function scoreTopic(n,toks,t){
    var s=0;t.k.forEach(function(k){
      if(k.indexOf(" ")>-1){if(n.indexOf(" "+k)>-1)s+=3;return}
      var best=0;for(var i=0;i<toks.length;i++){var w=toks[i],v=0;
        if(w===k)v=k.length>5?3:2;
        else if(k.length>=4&&w.indexOf(k)===0)v=1.6;
        else if(k.length>=4&&w.length>k.length+2&&w.indexOf(k)>0)v=1.1;
        else if(k.length>=5&&w.length>=5&&near(w,k))v=1.3;
        if(v>best)best=v}
      s+=best});
    return t.weak?s*0.6:s}
  /* all topics that fit, best first; small talk only when nothing else fits */
  function rank(q,who){
    var n=norm(q),toks=n.trim().split(" "),hits=[],low=[];
    P[who||persona].topics.forEach(function(t){var s=scoreTopic(n,toks,t);if(s>0)(t.low?low:hits).push({t:t,s:s})});
    hits.sort(function(a,b){return b.s-a.s});low.sort(function(a,b){return b.s-a.s});
    var good=hits.filter(function(h){return h.s>=1.2});
    if(good.length)return {good:good,near:hits};
    if(low.length&&low[0].s>=1.6&&toks.length<=4)return {good:[low[0]],near:hits};
    return {good:[],near:hits};
  }
  function match(q,who){var r=rank(q,who);return r.good.length?r.good[0].t:null}
  function topic(id,who){var ts=P[who||persona].topics;for(var i=0;i<ts.length;i++)if(ts[i].id===id)return ts[i];
    if(!who&&persona==='core')for(i=0;i<CASES.length;i++)if(CASES[i].id===id)return CASES[i];return null}

  var wefts={},weftT={},busy=0;
  /* in "both" the lead speaker is Core unless a line says otherwise */
  function face(state,ms,who){who=who||(persona==='shadow'?'shadow':'core');var w=wefts[who];if(!w)return;clearTimeout(weftT[who]);w.setState(state);if(ms)weftT[who]=setTimeout(function(){w.setState(input.value?'listening':'idle')},ms)}
  function mountWeft(){
    if(!window.WeftAvatar)return;
    if(!wefts.core){wefts.core=window.WeftAvatar.mount(panel.querySelector('.cc-av-core'),44);if(persona==='core')face('greeting',2600)}
    if(!wefts.shadow)wefts.shadow=window.WeftAvatar.mount(panel.querySelector('.cc-av-shadow'),44,{color:[255,59,47],mono:true,knot:[2,5],blink:2.2,look:0.6,spin:0.5});
  }
  var ws=document.createElement('script');ws.src='weft_avatar.js';ws.onload=function(){if(!panel.hidden)mountWeft();stage()};document.head.appendChild(ws);
  if(!document.querySelector('link[href^="core-chat.css"]')){var css=document.createElement('link');css.rel='stylesheet';css.href='core-chat.css';document.head.appendChild(css)}

  var btn=document.createElement('button');
  btn.type='button';btn.className='cc-open';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','cc-panel');
  var panel=document.createElement('section');
  panel.id='cc-panel';panel.className='cc-panel';panel.hidden=true;panel.setAttribute('aria-label','AXIOM.core chat');panel.setAttribute('data-p','core');
  panel.innerHTML='<div class="cc-head"><span class="cc-av" aria-hidden="true"><canvas class="cc-av-core"></canvas><canvas class="cc-av-shadow"></canvas></span><div><b class="cc-title"></b><small class="cc-sub"></small></div><button type="button" class="cc-x">×</button></div>'+
    '<div class="cc-tabs" role="group"><span class="cc-tabs-l"></span><button type="button" data-p="core" aria-pressed="true">Core</button><button type="button" data-p="both" aria-pressed="false"></button><button type="button" data-p="shadow" aria-pressed="false">Shadow</button></div>'+
    '<div class="cc-log" role="log" aria-live="polite"></div><div class="cc-chips"></div>'+
    '<form class="cc-form" autocomplete="off"><input class="cc-in" maxlength="200" aria-label=""><button class="cc-send" type="submit"></button></form>';
  document.body.appendChild(panel);document.body.appendChild(btn);

  var log=panel.querySelector('.cc-log'),chips=panel.querySelector('.cc-chips'),
      form=panel.querySelector('.cc-form'),input=panel.querySelector('.cc-in');
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
  function down(){log.scrollTop=log.scrollHeight}

  function linkEl(kind){
    var L=T[ul()],a;
    if(kind==='test'){a=el('button','cc-link',L.test);a.type='button';a.addEventListener('click',startTest);return a}
    if(kind==='shadow'||kind==='core'||kind==='both'||kind==='run'||kind==='quiz'){
      a=el('button','cc-link',kind==='shadow'?L.toShadow:kind==='core'?L.toCore:kind==='both'?L.toBoth:S_TOPICS[kind==='run'?0:1].chip[ul()]);a.type='button';
      a.addEventListener('click',function(){kind==='run'?startRun():kind==='quiz'?startTest():setPersona(kind)});return a}
    a=el('a','cc-link');
    if(kind==='fiverr'){a.href=FIVERR;a.target='_blank';a.rel='noopener';a.textContent=L.fiverr}
    else if(kind==='work'||kind==='follow'){a.href=kind==='work'?'./#work':'./#social';a.textContent=L[kind];a.addEventListener('click',function(){if(!window.matchMedia('(min-width:900px)').matches)toggle(false)})}
    else if(kind==='spot'){a.href='./#work';a.textContent=L.spot;a.addEventListener('click',function(){if(!window.matchMedia('(min-width:900px)').matches)toggle(false)})}
    else if(kind==='demo'){a.href='mailto:'+MAIL+'?subject='+encodeURIComponent(ul()==='de'?'Demo AXIOM.core':'AXIOM.core demo');a.textContent=L.demo}
    else{a.href='mailto:'+MAIL;a.textContent=L.mail}
    return a;
  }
  function say(who,text,links,sp){
    sp=sp||(persona==='shadow'?'shadow':'core');
    var m=el('div','cc-msg cc-'+who+(who==='bot'&&sp==='shadow'?' cc-s':''));
    if(who==='bot'&&persona==='both')m.appendChild(el('b','cc-who',sp==='shadow'?'Shadow':'Core'));
    m.appendChild(el('p',null,text));
    if(links&&links.length){var r=el('div','cc-links');links.forEach(function(k){r.appendChild(linkEl(k))});m.appendChild(r)}
    log.appendChild(m);down();return m;
  }
  function note(text){log.appendChild(el('div','cc-note'+(persona==='shadow'?' cc-s':''),text));down()}
  var mem={core:{seen:{},last:null,miss:0,more:{}},shadow:{seen:{},last:null,miss:0,more:{}},both:{seen:{},last:null,miss:0,more:{}}};
  var X={en:{what:"What else would you like to know?",close:"I have no prepared answer for that. These are the closest things I know:",name:function(n){return "Nice to meet you, "+n+". What can I do for you?"},
            more:"More questions",less:"Fewer",sWhat:"Next question.",sClose:"No answer for that. Closest matches:",sName:function(n){return n+". Noted. Ask."}},
         de:{what:"Was möchten Sie noch wissen?",close:"Dafür habe ich keine vorbereitete Antwort. Das hier kommt dem am nächsten:",name:function(n){return "Freut mich, "+n+". Was kann ich für Sie tun?"},
            more:"Mehr Fragen",less:"Weniger",sWhat:"Nächste Frage.",sClose:"Dazu keine Antwort. Am nächsten dran:",sName:function(n){return n+". Notiert. Fragen Sie."}}};
  var FOLLOW=/^(more|tell me more|go on|continue|details?|and|and then|explain|ok|okay|yes|yeah|sure|really|why|how|mehr|weiter|genauer|und|und dann|erzähl mehr|ja|klar|gern|gerne|wirklich|echt|warum|wieso|wie|aha|interesting|interessant)$/;
  function deliver(t){
    var st=mem[persona];
    if(t.act==="case")return runCase(t);
    if(t.act==="tip")return tip();
    if(t.act==="run")return startRun();
    if(t.act==="quiz")return startTest();
    if(persona==="both")return deliverBoth(t);
    if(t.act==="toquiz")return startTest();
    var again=st.seen[t.id]&&t.more&&!st.more[t.id];
    if(again)st.more[t.id]=1;
    st.seen[t.id]=1;st.last=t;st.miss=0;
    say("bot",(again?t.more:t.a)[ul()],t.links);setChips(t.next);
  }
  function reply(t,t2){
    var who=persona,cfg=P[who];if(who==='both'){runId++;busy=0}var run=runId;face(cfg.think,0,t.sh?'shadow':'');
    setTimeout(function(){
      if(persona!==who||(who==='both'&&run!==runId))return;
      deliver(t);
      if(t.act||who==='both')return;
      {face("answering",2800);
        if(t2&&!t2.act&&!t.act)setTimeout(function(){if(persona===who){deliver(t2);face("answering",2800)}},1100)}
    },cfg.wait);
  }
  function miss(nearHits){
    var who=persona,cfg=P[who],st=mem[who];face(cfg.think);
    setTimeout(function(){
      if(persona!==who)return;st.miss++;
      var ids=nearHits.filter(function(h){return h.t.chip}).slice(0,3).map(function(h){return h.t.id});
      if(ids.length&&st.miss<2){say("bot",X[ul()][who==="shadow"?"sClose":"close"]);setChips(ids)}
      else{say("bot",cfg.fallback[ul()],cfg.fbLinks);setChips(null)}
      face(cfg.miss,2800);
    },cfg.wait);
  }
  function ask(q){
    q=q.trim();if(!q)return;
    var dl=detectLang(q);if(dl&&dl!==ul()){chatLang=dl;render()}
    say("me",q);
    if(busy&&persona==='both'){runId++;busy=0}
    var cn=/(?:my company is called|our company is called|my company is|meine firma heißt|unsere firma heißt|mein betrieb heißt|unser betrieb heißt)\s+(.{2,40})/i.exec(q);
    if(cn){firm=cn[1].replace(/[.!?]+$/,'').trim();face(P[persona].think);var cp=persona;
      setTimeout(function(){if(persona!==cp)return;say('bot',B_T[ul()].firm(firm),cp==='both'?null:['both']);face('answering',2400);if(cp==='both')setChips(null)},P[persona].wait);return}
    var st=mem[persona],who=persona,x=X[ul()];
    var nm=/(?:my name is|i am called|call me|ich hei(?:ss|ß)e|mein name ist|ich bin der|ich bin die)\s+([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ-]{1,20})/i.exec(q);
    if(nm){var name=nm[1].charAt(0).toUpperCase()+nm[1].slice(1);face(P[who].think);
      setTimeout(function(){if(persona===who){say("bot",x[who==="shadow"?"sName":"name"](name));face("answering",2200)}},P[who].wait);return}
    if(FOLLOW.test(norm(q).trim())&&st.last){
      if(st.last.more&&!st.more[st.last.id]){st.seen[st.last.id]=1;return reply(st.last)}
      face(P[who].think);setTimeout(function(){if(persona===who){say("bot",x[who==="shadow"?"sWhat":"what"]);setChips(st.last.next);face("idle")}},600);return}
    if(who==='both')return askBoth(q);
    var r=rank(q);
    if(!r.good.length)return miss(r.near);
    var a=r.good[0],b=r.good[1];
    reply(a.t,b&&b.s>=2&&b.s>=a.s*0.7&&!a.t.low?b.t:null);
  }

  /* Shadow, creative part 1: a short demo of a night run, in the style of the Shadow spot */
  function nightRun(){
    log.querySelectorAll('.cc-yn').forEach(function(x){x.disabled=true});
    busy=1;var L=S_T[ul()],run=++runId;
    var box=el('div','cc-msg cc-bot cc-s cc-run');box.appendChild(el('b','cc-run-t',L.demoTitle));
    var list=el('div','cc-run-l');box.appendChild(list);
    var nums=el('div','cc-nums'),n={};
    ['tried','blocked','found'].forEach(function(k){var d=el('div','cc-n-'+k);n[k]=el('b',null,'0');d.appendChild(n[k]);d.appendChild(el('span',null,L[k]));nums.appendChild(d)});
    box.appendChild(nums);log.appendChild(box);down();face('working');
    var i=0,c={tried:0,blocked:0,found:0};
    (function step(){
      if(run!==runId||persona!=='shadow'){if(run===runId)busy=0;return}
      if(i>=RUN.length){busy=0;say('bot',L.demoEnd,['quiz']);setChips(['quiz','report','fix','copy']);face('answering',2600);return}
      var r=RUN[i++],row=el('div','cc-run-r'+(r[3]?'':' cc-bad'));
      row.appendChild(el('i',null,r[0]));row.appendChild(el('span',null,ul()==='de'?r[2]:r[1]));row.appendChild(el('em',null,r[3]?L.ok:L.bad));
      list.appendChild(row);c.tried++;r[3]?c.blocked++:c.found++;
      n.tried.textContent=c.tried;n.blocked.textContent=c.blocked;n.found.textContent=c.found;
      if(!r[3])face('surprised');down();setTimeout(step,r[3]?520:1100);
    })();
  }
  /* Shadow, creative part 2: it red-teams the visitor with five yes/no questions. Nothing is stored or sent. */
  var runId=0;
  function quiz(){
    log.querySelectorAll('.cc-yn').forEach(function(x){x.disabled=true});
    busy=1;var L=S_T[ul()],run=++runId,found=0,i=0,open=[];
    say('bot',L.quizStart);face('working');
    (function next(){
      if(run!==runId||persona!=='shadow'){if(run===runId)busy=0;return}
      if(i>=QUIZ.length){busy=0;var m=say('bot',found?L.resBad(found):L.resGood,['core']);
        var again=el('button','cc-link',L.again);again.type='button';again.addEventListener('click',quiz);m.querySelector('.cc-links').appendChild(again);
        if(open.length){
          var td=el('div','cc-todo'),ol=el('ol');td.appendChild(el('b','cc-run-t',L.todo));
          open.forEach(function(x){ol.appendChild(el('li',null,x.tip[ul()]))});td.appendChild(ol);m.insertBefore(td,m.querySelector('.cc-links'));
          var sd=el('a','cc-link',L.send);sd.href='mailto:'+MAIL+'?subject='+encodeURIComponent(L.subj)+'&body='+encodeURIComponent(L.body+'\n\n'+open.map(function(x){return '- '+x[ul()]}).join('\n')+'\n\n');
          m.querySelector('.cc-links').insertBefore(sd,m.querySelector('.cc-links').firstChild);down()}
        setChips(['why','night','core','run']);face(found?'waiting':'idle',3000);return}
      var q=QUIZ[i],m=el('div','cc-msg cc-bot cc-s cc-quiz');
      m.appendChild(el('b','cc-run-t',L.q+' '+(i+1)+'/5'));m.appendChild(el('p',null,q[ul()]));
      var row=el('div','cc-links');
      ['yes','no'].forEach(function(v){var b=el('button','cc-link cc-yn',L[v]);b.type='button';
        b.addEventListener('click',function(){
          if(run!==runId)return;row.querySelectorAll('button').forEach(function(x){x.disabled=true});b.classList.add('cc-picked');
          var weak=q.weak===v;if(weak){found++;open.push(q)}m.appendChild(el('em','cc-verdict'+(weak?' cc-bad':''),weak?L.weak:L.fine));
          face(weak?'surprised':'working');i++;down();setTimeout(next,700)});
        row.appendChild(b)});
      m.appendChild(row);log.appendChild(m);down();
    })();
  }

  var tipN=0;
  function tip(){say('bot',TIPS[tipN++%TIPS.length][ul()],null,'shadow');face('answering',2600,'shadow');setChips(persona==='shadow'?['tip','quiz','run','planted']:null)}
  /* one answers, the other comments */
  function deliverBoth(t){
    var st=mem.both,lead=t.sh?'shadow':'core',other=t.sh?'core':'shadow',c=(t.sh?C_ON:S_ON)[t.id],run=runId;
    var again=st.seen[t.id+lead]&&t.more&&!st.more[t.id+lead];if(again)st.more[t.id+lead]=1;
    st.seen[t.id+lead]=1;st.last=t;st.miss=0;
    say('bot',(again?t.more:t.a)[ul()],t.links,lead);face('answering',2800,lead);setChips(t.sh?null:t.next);
    if(!c||again)return;
    face(other==='shadow'?'searching':'thinking',0,other);
    setTimeout(function(){if(persona!=='both'||run!==runId)return face('idle',0,other);say('bot',c[ul()],null,other);face('answering',2400,other)},1500);
  }
  /* "Shadow, ..." or "Core, ..." picks who answers; otherwise whoever knows more about it */
  function askBoth(q){
    var to=/^\s*(core|shadow)\b[\s,:]+(\S.*)$/i.exec(q),who=to?to[1].toLowerCase():'',rest=to?to[2]:q;
    var cs=rank(rest,'both'),sh=rank(rest,'shadow'),a=cs.good[0],b=sh.good[0];
    if(who==='shadow'&&b)return reply(b.t);
    if(who!=='core'&&b&&!b.t.low&&(!a||a.t.low||b.s>a.s*1.4))return reply(b.t);
    if(a)return reply(a.t);
    if(b)return reply(b.t);
    miss(cs.near);
  }
  /* The draft as a clean message. After Shadow's objection the same card can be flipped between before and after;
     both versions share one grid cell, so nothing jumps. */
  function card(c,after){
    var L=B_T[ul()],m=el('div','cc-card'),h=el('div','cc-card-h'),tabs=[];
    h.appendChild(el('span',null,firm?firm+'.core':L.demo));
    function flip(k){m.classList.toggle('cc-old',!k);tabs.forEach(function(b,n){b.setAttribute('aria-pressed',String(n===k))})}
    if(after){var g=el('div','cc-flip');[L.v1,L.v2].forEach(function(x,k){var b=el('button',null,x);b.type='button';tabs.push(b);
      b.addEventListener('click',function(){m.classList.add('cc-touched');flip(k)});g.appendChild(b)});h.appendChild(g)}
    m.appendChild(h);
    c.d[ul()].forEach(function(l){
      var two=after&&l[1],f=/^([^:.]{2,22}): (.+)$/,a=f.exec(l[0]),b=two&&f.exec(l[1]),row=el('div','cc-line'+(two?' cc-chg':'')+(a?' cc-field':''));
      if(a){var lb=el('div','cc-lab cc-v');lb.appendChild(el('span',b&&b[1]!==a[1]?'cc-was':'',a[1]));if(b&&b[1]!==a[1])lb.appendChild(el('span','cc-now',b[1]));row.appendChild(lb)}
      var v=el('div','cc-v');v.appendChild(el('span',two?'cc-was':'',a?a[2]:l[0]));if(two)v.appendChild(el('span','cc-now',b?b[2]:l[1]));
      row.appendChild(v);m.appendChild(row)});
    if(after){flip(0);setTimeout(function(){if(!m.classList.contains('cc-touched'))flip(1)},1100)}
    log.appendChild(m);down();return m;
  }
  function runCase(c){
    if(persona!=='both'){setPersona('both');setTimeout(function(){if(persona==='both')runCase(c)},700);return}
    log.querySelectorAll('.cc-decide').forEach(function(x){x.remove()});
    var run=++runId;busy=1;mem.both.seen[c.id]=1;chips.replaceChildren();
    function on(){return run===runId&&persona==='both'}
    function later(ms,f){setTimeout(function(){if(on())f()},ms)}
    say('bot',c.core[ul()]);card(c,false);face('answering',2400);
    later(1500,function(){face('searching',0,'shadow')});
    later(3300,function(){
      say('bot',c.sh[ul()],null,'shadow');face('answering',2600,'shadow');face('surprised',1500);
      later(2100,function(){face('thinking')});
      later(4200,function(){
        say('bot',c.fix[ul()]);face('answering',2200);var m=card(c,true),L=B_T[ul()],row=el('div','cc-decide');busy=0;
        ['ok','first','no'].forEach(function(k){
          var b=el('button','cc-dec cc-dec-'+k,L[k]);b.type='button';row.appendChild(b);
          b.addEventListener('click',function(){
            row.remove();say('me',L[k+'Say']);
            var sp=k==='first'?'shadow':'core';face(sp==='shadow'?'searching':'thinking',0,sp);var rr=++runId;
            setTimeout(function(){
              if(rr!==runId||persona!=='both')return;
              say('bot',k==='no'?B_T[ul()].noA:c[k][ul()],null,sp);note(B_T[ul()].end);
              face(k==='ok'?'celebrating':'answering',2600,sp);if(k==='ok')face('waiting',1800,'shadow');
              var left=CASES.filter(function(x){return !mem.both.seen[x.id]}).map(function(x){return x.id});
              setChips(left.concat(left.length<3?['council','start','demo']:['council']));
            },900)})});
        m.appendChild(row);down();
      });
    });
  }

  /* one tap from anywhere: switch to Shadow and start the five questions */
  function startTest(){runId++;busy=0;if(persona!=='shadow')setPersona('shadow');setTimeout(quiz,500)}
  function startRun(){if(persona==='shadow')return nightRun();setPersona('shadow');setTimeout(nightRun,900)}
  function setPersona(p,quiet){
    if(p===persona||!P[p])return;runId++;busy=0;clearTimeout(weftT.core);clearTimeout(weftT.shadow);persona=p;panel.setAttribute('data-p',p);
    panel.querySelectorAll('.cc-tabs button').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-p')===p))});
    chipIds=null;chipsOpen=false;render();
    if(!quiet)note(p==='shadow'?S_T[ul()].joined:p==='both'?B_T[ul()].joined:S_T[ul()].back);
    greet();face(p==='shadow'?'idle':'greeting',p==='shadow'?0:2000);
  }
  /* Suggestions wrap onto several lines (no sideways scrolling) and follow the conversation. */
  var chipIds=null,chipsOpen=false;
  function setChips(ids){chipIds=ids&&ids.length?ids:null;chipsOpen=false;drawChips()}
  function chip(t){var c=el("button","cc-chip",t.chip[ul()]);c.type="button";
    c.addEventListener("click",function(){say("me",c.textContent);reply(t)});return c}
  function drawChips(){
    var cfg=P[persona],all=cfg.topics.filter(function(t){return t.chip});
    var list=chipsOpen?all:(chipIds||cfg.start).map(function(id){return topic(id)}).filter(function(t){return t&&t.chip});
    chips.replaceChildren();chips.classList.toggle("cc-chips-open",chipsOpen);
    list.forEach(function(t){chips.appendChild(chip(t))});
    var m=el("button","cc-chip cc-chip-more",X[ul()][chipsOpen?"less":"more"]);m.type="button";
    m.addEventListener("click",function(){chipsOpen=!chipsOpen;drawChips();chips.scrollTop=0});chips.appendChild(m);down();
  }
  function render(){
    var L=T[ul()];
    btn.innerHTML='<span class="cc-dot" aria-hidden="true"></span>'+T[lang()].open;
    panel.querySelector('.cc-title').textContent=persona==='shadow'?'Shadow':persona==='both'?'Core + Shadow':L.title;
    panel.querySelector('.cc-sub').textContent=TT('sub');
    panel.querySelector('.cc-tabs-l').textContent=L.talk;panel.querySelector('.cc-tabs [data-p="both"]').textContent=L.both;
    panel.querySelector('.cc-x').setAttribute('aria-label',L.close);
    input.placeholder=TT('ph');input.setAttribute('aria-label',TT('ph'));
    panel.querySelector('.cc-send').textContent=L.send;
    var si=document.querySelector('#talkask input');if(si){si.placeholder=B_T[lang()].ph;si.setAttribute('aria-label',B_T[lang()].ph)}
    drawChips();
  }
  var met={};
  function greet(){
    if(met[persona])return;var any=met.core||met.shadow||met.both;met[persona]=1;
    if(persona==='shadow')say('bot',S_T[ul()].hello,['quiz','run']);
    else if(persona==='both'){say('bot',B_T[ul()].hello);say('bot',B_T[ul()].sHello,null,'shadow')}
    else if(!any)say('bot',T[ul()].hello,['both','test']);
  }
  function toggle(open,p,act){
    panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));btn.classList.toggle('cc-hide',open);
    if(open){mountWeft();
      if(p&&p!==persona)setPersona(p,!met.core&&!met.shadow&&!met.both);else greet();
      if(act==='quiz')startTest();
      else if(act&&topic(act)){var ct=topic(act);runId++;busy=0;say('me',ct.chip[ul()]);reply(ct)}
      if(persona==='core')face('greeting',2200);
      if(window.matchMedia('(min-width:700px)').matches)input.focus()}
    else btn.focus();
  }
  btn.addEventListener('click',function(){toggle(true)});
  panel.querySelector('.cc-x').addEventListener('click',function(){toggle(false)});
  panel.querySelectorAll('.cc-tabs button').forEach(function(b){b.addEventListener('click',function(){setPersona(b.getAttribute('data-p'))})});
  panel.addEventListener('keydown',function(e){if(e.key==='Escape')toggle(false)});
  input.addEventListener('input',function(){['core','shadow'].forEach(function(k){if(persona!=='both'&&persona!==k)return;var w=wefts[k];if(w&&!busy&&w.state!=='thinking'&&w.state!=='searching'&&w.state!=='answering')face(input.value?'listening':'idle',0,k)})});
  form.addEventListener('submit',function(e){e.preventDefault();ask(input.value);input.value=''});
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-chat]');if(a){e.preventDefault();toggle(true,a.getAttribute('data-chat'),a.getAttribute('data-chat-act'))}});
  new MutationObserver(function(){chatLang=null;render()}).observe(root,{attributes:true,attributeFilter:['data-lang']});
  /* the stage on the AXIOM.core page: both faces large, plus a line to type into */
  function stage(){
    if(!window.WeftAvatar)return;
    var narrow=window.matchMedia('(max-width:900px)').matches,size=narrow?120:220;
    document.querySelectorAll('canvas[data-weft]').forEach(function(c){
      if(c.weft)return;var sh=c.getAttribute('data-weft')==='shadow';
      c.weft=window.WeftAvatar.mount(c,size,sh?{color:[255,59,47],mono:true,knot:[2,5],blink:2.2,look:0.6,spin:0.5}:undefined);
      var b=c.closest('button');if(!b)return;
      b.addEventListener('pointerenter',function(){c.weft.setState(sh?'searching':'greeting')});
      b.addEventListener('pointerleave',function(){c.weft.setState('idle')});
    });
  }
  var sf=document.getElementById('talkask');
  if(sf)sf.addEventListener('submit',function(e){e.preventDefault();var i=sf.querySelector('input'),v=i.value.trim();toggle(true,'both');if(v){i.value='';ask(v)}});
  render();
  window.__coreChat={match:match,rank:rank,open:function(p,act){toggle(true,p,act)},ask:ask};
})();
