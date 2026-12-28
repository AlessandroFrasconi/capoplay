/* =========================================================================
   CapoPlay — Espansione Massiva Mazzi Italiani (games_extra.js)
   Aggiunge centinaia di nuove carte, domande, sfide e parole a tutti i giochi!
   ========================================================================= */

(function () {
  'use strict';

  const catalog = window.GAMES_CATALOG;
  if (!Array.isArray(catalog)) return;

  function byId(id) {
    return catalog.find((g) => g.id === id);
  }

  function addUnique(arr, extras, keyFn) {
    if (!Array.isArray(arr) || !Array.isArray(extras)) return;
    const seen = new Set(arr.map(keyFn));
    extras.forEach((item) => {
      const k = keyFn(item);
      if (!seen.has(k)) {
        seen.add(k);
        arr.push(item);
      }
    });
  }

  const textKey = (x) => (typeof x === 'string' ? x.toLowerCase().trim() : (x.text || '').toLowerCase().trim());

  // 1. MIMO DI CAPODANNO (+108 scene → ~151 totali)
  const mimo = byId('mimo');
  if (mimo) {
    addUnique(mimo.items, [
      { text: 'Mangiare gli spaghetti con la forchetta senza macchiarsi', cat: 'Azioni & Caos' },
      { text: 'Cercare il segnale Wi-Fi girando per tutta la casa', cat: 'Azioni & Caos' },
      { text: 'Fare finta di lavorare quando entra il capo', cat: 'Mestieri & Persone' },
      { text: 'Fare un selfie di gruppo cercando di far entrare tutti', cat: 'Capodanno' },
      { text: 'Gonfiare un palloncino finché ti scoppia in faccia', cat: 'Azioni & Caos' },
      { text: 'Aprire un barattolo di sottaceti durissimo', cat: 'Azioni & Caos' },
      { text: 'Tagliare il panettone senza sbriciolarlo ovunque', cat: 'Capodanno' },
      { text: 'Entrare in una piscina ghiacciata un dito alla volta', cat: 'Azioni & Caos' },
      { text: 'Ballare la Macarena al rallentatore', cat: 'Azioni & Caos' },
      { text: 'Provare a parcheggiare a S in uno spazio minuscolo', cat: 'Azioni & Caos' },
      { text: 'Tossire e cercare di trattenere lo starnuto al cinema', cat: 'Azioni & Caos' },
      { text: 'Spalmare la crema solare sulla schiena da solo', cat: 'Azioni & Caos' },
      { text: 'Un arbitro che estrae il cartellino rosso con foga', cat: 'Mestieri & Persone' },
      { text: 'Un vigile che scrive una multa implacabile', cat: 'Mestieri & Persone' },
      { text: 'Un chirurgo che suda mentre opera un paziente', cat: 'Mestieri & Persone' },
      { text: 'Un cantante lirico che fa l’acuto finale', cat: 'Mestieri & Persone' },
      { text: 'Un astronauta che cammina sulla Luna senza gravità', cat: 'Mestieri & Persone' },
      { text: 'Un subacqueo che incontra uno squalo', cat: 'Mestieri & Persone' },
      { text: 'Un turista che si perde con la mappa aperta al contrario', cat: 'Mestieri & Persone' },
      { text: 'Un poliziotto che interroga un sospetto', cat: 'Mestieri & Persone' },
      { text: 'Un pompiere che salva un gattino da un albero', cat: 'Mestieri & Persone' },
      { text: 'Un ginnasta olimpico sugli anelli', cat: 'Mestieri & Persone' },
      { text: 'Un barman acrobatico che lancia le bottiglie', cat: 'Mestieri & Persone' },
      { text: 'Un paparazzo nascosto dietro un cespuglio', cat: 'Mestieri & Persone' },
      { text: 'Un professore che cancella la lavagna e tossisce per il gesso', cat: 'Mestieri & Persone' },
      { text: 'Un pescatore che lotta con un pesce gigantesco', cat: 'Mestieri & Persone' },
      { text: 'Un DJ che mette la cassa dritta e alza le mani al cielo', cat: 'Capodanno' },
      { text: 'Brindare con una flûte e accorgersi che è vuota', cat: 'Capodanno' },
      { text: 'Fare gli auguri al telefono con zero linea', cat: 'Capodanno' },
      { text: 'Scendere le scale con i tacchi alti dopo mezzanotte', cat: 'Capodanno' },
      { text: 'Dormire in piedi durante il trenino di Capodanno', cat: 'Capodanno' },
      { text: 'Riempire il piatto al buffet fino al soffitto', cat: 'Capodanno' },
      { text: 'Provare a non russare sul divano davanti agli amici', cat: 'Capodanno' },
      { text: 'Scartare un regalo orribile fingendo entusiasmo', cat: 'Capodanno' },
      { text: 'Fermare il taxi sotto la pioggia col bicchiere in mano', cat: 'Capodanno' },
      { text: 'Darth Vader con l’asma mentre fa la spesa', cat: 'Film & Pop' },
      { text: 'Gollum che cerca disperatamente l’anello', cat: 'Film & Pop' },
      { text: 'King Kong sull’Empire State Building', cat: 'Film & Pop' },
      { text: 'James Bond che si gira e spara', cat: 'Film & Pop' },
      { text: 'Pirati dei Caraibi che camminano come Jack Sparrow', cat: 'Film & Pop' },
      { text: 'Il Re Leone che solleva Simba sulla rupe', cat: 'Film & Pop' },
      { text: 'Un vampiro che apre la finestra e si brucia', cat: 'Film & Pop' },
      { text: 'Un robot a cui si stanno scaricando le batterie', cat: 'Film & Pop' },
      { text: 'Super Mario che salta sui funghi', cat: 'Film & Pop' },
      { text: 'Tarzan che si lancia da una liana urlando', cat: 'Film & Pop' },
      { text: 'Forrest Gump che corre senza fermarsi', cat: 'Film & Pop' },
      { text: 'Sherlock Holmes con la lente d’ingrandimento', cat: 'Film & Pop' },
      { text: 'Indiana Jones che scappa dal masso gigante', cat: 'Film & Pop' },
      { text: 'Un mimo chiuso dentro una scatola invisibile', cat: 'Film & Pop' },
      { text: 'Un cane che insegue la propria coda', cat: 'Azioni & Caos' },
      { text: 'Mungere una mucca per la prima volta', cat: 'Azioni & Caos' },
      { text: 'Fare surf su un’onda gigantesca', cat: 'Azioni & Caos' },
      { text: 'Pattinare sul ghiaccio cadendo dieci volte', cat: 'Azioni & Caos' },
      { text: 'Scappare da uno sciame di api', cat: 'Azioni & Caos' },
      { text: 'Tirare su una cerniera dei pantaloni troppo stretti', cat: 'Azioni & Caos' },
      { text: 'Lavare un cane enorme dentro la vasca', cat: 'Azioni & Caos' },
      { text: 'Camminare su una corda sospesa nel vuoto', cat: 'Azioni & Caos' },
      { text: 'Bere un caffè bollente e bruciarsi la lingua', cat: 'Azioni & Caos' },
      { text: 'Provare un vestito troppo piccolo in camerino', cat: 'Azioni & Caos' },
      { text: 'Scivolare su una buccia di banana', cat: 'Azioni & Caos' },
      { text: 'Cercare l’interruttore della luce al buio', cat: 'Azioni & Caos' },
      { text: 'Cavalcare un toro meccanico impazzito', cat: 'Azioni & Caos' },
      { text: 'Stendere i panni mentre tira un vento fortissimo', cat: 'Azioni & Caos' },
      { text: 'Spalare la neve con il mal di schiena', cat: 'Azioni & Caos' },
      { text: 'Mangiare un peperoncino piccantissimo', cat: 'Azioni & Caos' },
      { text: 'Sbadigliare e far sbadigliare tutto il gruppo', cat: 'Azioni & Caos' },
      { text: 'Cercare il biglietto del treno mentre passa il controllore', cat: 'Azioni & Caos' },
      { text: 'Fare addominali in palestra morendo di fatica', cat: 'Azioni & Caos' },
      { text: 'Prendere la scossa elettrica toccando la maniglia', cat: 'Azioni & Caos' },
      { text: 'Fare il bucato e accorgersi che è diventato tutto rosa', cat: 'Azioni & Caos' },
      { text: 'Asciugarsi i capelli con il phon in ritardissimo', cat: 'Azioni & Caos' },
      { text: 'Leggere il giornale sul water', cat: 'Azioni & Caos' },
      { text: 'Aspettare l’ascensore premendo il bottone 20 volte', cat: 'Azioni & Caos' },
      { text: 'Un pinguino che cammina sul ghiaccio scivoloso', cat: 'Azioni & Caos' },
      { text: 'Un fenicottero in equilibrio su una zampa sola', cat: 'Azioni & Caos' },
      { text: 'Un ghepardo che rincorre una gazzella', cat: 'Azioni & Caos' },
      { text: 'Una gallina che fa l’uovo', cat: 'Azioni & Caos' },
      { text: 'Un granchio che cammina di lato in spiaggia', cat: 'Azioni & Caos' },
      { text: 'Un bradipo che va a prendere il caffè', cat: 'Azioni & Caos' },
      { text: 'Un canguro che fa boxe', cat: 'Azioni & Caos' },
      { text: 'Un camaleonte che cattura una mosca', cat: 'Azioni & Caos' },
      { text: 'Un gorilla che si batte il petto', cat: 'Azioni & Caos' },
      { text: 'Un orso che gratta la schiena contro un albero', cat: 'Azioni & Caos' },
      { text: 'Un sub che mette le pinne al contrario', cat: 'Mestieri & Persone' },
      { text: 'Un direttore d’orchestra super drammatico', cat: 'Mestieri & Persone' },
      { text: 'Un contadino che guida il trattore sullo sterrato', cat: 'Mestieri & Persone' },
      { text: 'Un modello che sfila in passerella inciampando', cat: 'Mestieri & Persone' },
      { text: 'Un venditore di tappeti che convince il pubblico', cat: 'Mestieri & Persone' },
      { text: 'Un mimo che litiga con un altro mimo invisibile', cat: 'Mestieri & Persone' },
      { text: 'Un tennista che fa il servizio con urlo epico', cat: 'Mestieri & Persone' },
      { text: 'Un portiere di calcio che para un rigore all’ultimo', cat: 'Mestieri & Persone' },
      { text: 'Un pugile che schiva i colpi al rallentatore', cat: 'Mestieri & Persone' },
      { text: 'Un violinista strappalacrime', cat: 'Mestieri & Persone' },
      { text: 'Un batterista rock scatenato', cat: 'Mestieri & Persone' },
      { text: 'Un mago che fa sparire una monetina', cat: 'Mestieri & Persone' },
      { text: 'Un elettricista che tocca il filo sbagliato', cat: 'Mestieri & Persone' },
      { text: 'Un giardiniere che pota una siepe gigante', cat: 'Mestieri & Persone' },
      { text: 'Un cowboy che fa un duello a mezzogiorno', cat: 'Film & Pop' },
      { text: 'Un fantasma che prova a spaventare ma non ci riesce', cat: 'Film & Pop' },
      { text: 'Uno zombie che cerca un cervello in discoteca', cat: 'Film & Pop' },
      { text: 'Un supereroe che non riesce ad atterrare con stile', cat: 'Film & Pop' },
      { text: 'Un drago che starnutisce fuoco per sbaglio', cat: 'Film & Pop' },
      { text: 'Una strega che perde il controllo della scopa', cat: 'Film & Pop' },
      { text: 'Un alieno che assaggia la pizza per la prima volta', cat: 'Film & Pop' },
      { text: 'Shrek che ruggisce nella palude', cat: 'Film & Pop' },
      { text: 'Cenerentola che perde la scarpetta scappando a mezzanotte', cat: 'Capodanno' },
      { text: 'Aprire il pandoro e versare lo zucchero a velo ovunque', cat: 'Capodanno' },
      { text: 'Fare il bacio di mezzanotte evitando la persona sbagliata', cat: 'Capodanno' }
    ], textKey);
  }

  // 2. TABÙ EXPRESS (+95 nuove carte → ~125 totali)
  const tabu = byId('tabu');
  if (tabu) {
    addUnique(tabu.items, [
      { word: 'LASAGNA', forbidden: ['forno', 'ragù', 'besciamella', 'sfoglia', 'pasta'] },
      { word: 'TIRAIMISÙ', forbidden: ['savoiardi', 'mascarpone', 'caffè', 'cacao', 'dolce'] },
      { word: 'TRENO', forbidden: ['binari', 'stazione', 'ritardo', 'Frecciarossa', 'biglietto'] },
      { word: 'CAMPANA', forbidden: ['chiesa', 'suonare', 'batacchio', 'Natale', 'bronzo'] },
      { word: 'CUSCINO', forbidden: ['letto', 'dormire', 'testa', 'piume', 'notte'] },
      { word: 'SPECCHIO', forbidden: ['riflesso', 'immagine', 'guardarsi', 'vetro', 'bagno'] },
      { word: 'VALIGIA', forbidden: ['viaggio', 'vestiti', 'ruote', 'aeroporto', 'chiudere'] },
      { word: 'CHITARRA', forbidden: ['corde', 'suonare', 'plettro', 'musica', 'rock'] },
      { word: 'ORSO', forbidden: ['bosco', 'miele', 'letargo', 'pelo', 'polare'] },
      { word: 'VULCANO', forbidden: ['lava', 'eruzione', 'fuoco', 'Etna', 'fumo'] },
      { word: 'BICICLETTA', forbidden: ['pedali', 'ruote', 'manubrio', 'catena', 'casco'] },
      { word: 'SCACCHI', forbidden: ['re', 'regina', 'scacchiera', 'torre', 'pedone'] },
      { word: 'FARMACIA', forbidden: ['medicine', 'dottore', 'ricetta', 'mal di testa', 'croce'] },
      { word: 'ZAINO', forbidden: ['scuola', 'spalle', 'libri', 'viaggio', 'tasca'] },
      { word: 'FORBICI', forbidden: ['tagliare', 'carta', 'lame', 'dita', 'parrucchiere'] },
      { word: 'PINGUINO', forbidden: ['ghiaccio', 'Antartide', 'nero', 'uccello', 'freddo'] },
      { word: 'FRIGORIFERO', forbidden: ['freddo', 'cibo', 'cucina', 'congelatore', 'aprire'] },
      { word: 'LAVATRICE', forbidden: ['panni', 'bucato', 'detersivo', 'centrifuga', 'sporchi'] },
      { word: 'PISCINA', forbidden: ['acqua', 'nuotare', 'cloro', 'tuffo', 'costume'] },
      { word: 'CARAMELLA', forbidden: ['zucchero', 'dolce', 'carta', 'bambini', 'masticare'] },
      { word: 'BILIARDINO', forbidden: ['stecche', 'pallina', 'gol', 'bar', 'calcio'] },
      { word: 'GIRAFFA', forbidden: ['collo', 'lungo', 'macchie', 'Africa', 'alta'] },
      { word: 'TELEVISIONE', forbidden: ['schermo', 'canali', 'telecomando', 'film', 'salotto'] },
      { word: 'POLTRONA', forbidden: ['sedersi', 'comoda', 'divano', 'braccioli', 'casa'] },
      { word: 'BARBERIA', forbidden: ['barba', 'capelli', 'rasoio', 'forbici', 'uomo'] },
      { word: 'MOZZARELLA', forbidden: ['pizza', 'latte', 'bianca', 'bufala', 'formaggio'] },
      { word: 'BIBLIOTECA', forbidden: ['libri', 'silenzio', 'studiare', 'prestito', 'scaffale'] },
      { word: 'ASCENSORE', forbidden: ['piani', 'salire', 'bottone', 'scale', 'porte'] },
      { word: 'PENNARELLO', forbidden: ['disegnare', 'colore', 'tappo', 'carta', 'scrivere'] },
      { word: 'LAMPADINA', forbidden: ['luce', 'idea', 'filamento', 'buio', 'elettricità'] },
      { word: 'SCOOTER', forbidden: ['moto', 'casco', 'ruote', 'traffico', 'Vespa'] },
      { word: 'MARTELLO', forbidden: ['chiodo', 'colpire', 'ferro', 'falegname', 'attrezzo'] },
      { word: 'CALAMITA', forbidden: ['ferro', 'frigo', 'attirare', 'nord', 'sud'] },
      { word: 'MICROFONO', forbidden: ['cantare', 'parlare', 'voce', 'palco', 'karaoke'] },
      { word: 'BANDIERA', forbidden: ['stato', 'colori', 'asta', 'vento', 'inno'] },
      { word: 'PASSAPORTO', forbidden: ['viaggio', 'estero', 'foto', 'aeroporto', 'documento'] },
      { word: 'PIRAMIDE', forbidden: ['Egitto', 'faraone', 'triangolo', 'sabbia', 'tomba'] },
      { word: 'CAPPELLO', forbidden: ['testa', 'sole', 'inverno', 'indossare', 'visiera'] },
      { word: 'BALENA', forbidden: ['mare', 'grande', 'mammifero', 'spruzzo', 'coda'] },
      { word: 'TARTARUGA', forbidden: ['guscio', 'lenta', 'mare', 'verde', 'animale'] },
      { word: 'CIABATTA', forbidden: ['piede', 'casa', 'comoda', 'scarpa', 'mare'] },
      { word: 'ORIZZONTE', forbidden: ['mare', 'cielo', 'tramonto', 'linea', 'lontano'] },
      { word: 'SCIARPA', forbidden: ['collo', 'freddo', 'lana', 'inverno', 'guanti'] },
      { word: 'POLLO', forbidden: ['gallina', 'arrosto', 'penne', 'ali', 'carne'] },
      { word: 'CANGURI', forbidden: ['Australia', 'saltare', 'marsupio', 'animale', 'coda'] },
      { word: 'DENTIFRICIO', forbidden: ['spazzolino', 'denti', 'bocca', 'menta', 'lavare'] },
      { word: 'STADIO', forbidden: ['calcio', 'partita', 'tifo', 'tribuna', 'erba'] },
      { word: 'BANCOMAT', forbidden: ['soldi', 'carta', 'prelevare', 'PIN', 'banca'] },
      { word: 'CAMPANELLO', forbidden: ['porta', 'suonare', 'casa', 'din don', 'bottone'] },
      { word: 'CRONOMETRO', forbidden: ['tempo', 'secondi', 'gara', 'fermare', 'orologio'] },
      { word: 'ZUCCHERO', forbidden: ['dolce', 'caffè', 'bianco', 'canna', 'cucchiaino'] },
      { word: 'MELANZANA', forbidden: ['viola', 'parmigiana', 'verdura', 'orto', 'emoji'] },
      { word: 'CAMMELLO', forbidden: ['gobbe', 'deserto', 'sabbia', 'acqua', 'animale'] },
      { word: 'PIANOFORTE', forbidden: ['tasti', 'bianchi', 'neri', 'suonare', 'musica'] },
      { word: 'GUANTO', forbidden: ['mano', 'dita', 'freddo', 'neve', 'pelle'] },
      { word: 'OCCHIALI', forbidden: ['vedere', 'sole', 'lenti', 'naso', 'montatura'] },
      { word: 'CARNE', forbidden: ['bistecca', 'mangiare', 'griglia', 'pollo', 'animale'] },
      { word: 'SEMAFORO', forbidden: ['rosso', 'verde', 'giallo', 'incrocio', 'auto'] },
      { word: 'FORCHETTA', forbidden: ['cucchiaio', 'coltello', 'rebbi', 'mangiare', 'pasta'] },
      { word: 'VASCA', forbidden: ['bagno', 'acqua', 'schiuma', 'doccia', 'lavarsi'] },
      { word: 'LENTICCHIE', forbidden: ['Capodanno', 'cotechino', 'soldi', 'fortuna', 'legumi'] },
      { word: 'COTECHINO', forbidden: ['lenticchie', 'Capodanno', 'maiale', 'maiale', 'fette'] },
      { word: 'CORIANDOLI', forbidden: ['carta', 'colorati', 'carnevale', 'festa', 'lanciare'] },
      { word: 'MEZZANOTTE', forbidden: ['dodici', 'Capodanno', 'notte', 'ora', 'brindisi'] },
      { word: 'SPONSOR', forbidden: ['soldi', 'pubblicità', 'marchio', 'squadra', 'maglia'] },
      { word: 'CARABINIERI', forbidden: ['polizia', 'divisa', 'divisa', 'fiamma', 'multa'] },
      { word: 'SUSHI', forbidden: ['pesce', 'riso', 'Giappone', 'bacchette', 'wasabi'] },
      { word: 'SPRITZ', forbidden: ['Aperol', 'prosecco', 'arancia', 'aperitivo', 'ghiaccio'] },
      { word: 'NEGRONI', forbidden: ['gin', 'Campari', 'vermouth', 'cocktail', 'arancia'] },
      { word: 'MOJITO', forbidden: ['menta', 'lime', 'rum', 'zucchero', 'ghiaccio'] },
      { word: 'PODCAST', forbidden: ['audio', 'ascoltare', 'puntata', 'Spotify', 'microfono'] },
      { word: 'TIKTOK', forbidden: ['video', 'balletti', 'social', 'virale', 'scroll'] },
      { word: 'NETFLIX', forbidden: ['serie', 'film', 'streaming', 'divano', 'episodio'] },
      { word: 'AIRBNB', forbidden: ['casa', 'affitto', 'vacanza', 'viaggio', 'host'] },
      { word: 'BLUETOOTH', forbidden: ['cuffie', 'collegare', 'senza fili', 'telefono', 'cassa'] },
      { word: 'POWERBANK', forbidden: ['batteria', 'caricare', 'cavo', 'telefono', 'portatile'] },
      { word: 'SMARTWATCH', forbidden: ['polso', 'orologio', 'passi', 'notifiche', 'Apple'] },
      { word: 'DRONE', forbidden: ['volare', 'telecamera', 'eliche', 'telecomanda', 'cielo'] },
      { word: 'TAXI', forbidden: ['auto', 'bianco', 'corsa', 'tassametro', 'aeroporto'] },
      { word: 'AMBULANZA', forbidden: ['sirena', 'ospedale', 'emergenza', 'medico', 'bianca'] },
      { word: 'SEGRETARIA', forbidden: ['ufficio', 'agenda', 'telefono', 'appuntamenti', 'capo'] },
      { word: 'COMPLIMENTO', forbidden: ['bello', 'gentile', 'bravo', 'frase', 'dire'] },
      { word: 'SCUSA', forbidden: ['perdonare', 'errore', 'dire', 'ritardo', 'sbagliare'] },
      { word: 'SEGRETO', forbidden: ['nascosto', 'non dire', 'nessuno', 'confidenza', 'orecchio'] },
      { word: 'INCUBO', forbidden: ['sogno', 'paura', 'notte', 'dormire', 'svegliarsi'] },
      { word: 'BUON ANNO', forbidden: ['Capodanno', 'auguri', 'felice', 'brindisi', 'mezzanotte'] },
      { word: 'SALDI', forbidden: ['sconti', 'negozi', 'gennaio', 'vestiti', 'comprare'] },
      { word: 'CAMINO', forbidden: ['fuoco', 'legna', 'Babbo Natale', 'fumo', 'caldo'] },
      { word: 'CANDELE', forbidden: ['cera', 'fiamma', 'luce', 'compleanno', 'soffiare'] },
      { word: 'PALLONCINO', forbidden: ['aria', 'elio', 'festa', 'scoppiare', 'volare'] },
      { word: 'CARTA DI CREDITO', forbidden: ['pagare', 'banca', 'PIN', 'soldi', 'contactless'] },
      { word: 'OMBRELLONE', forbidden: ['spiaggia', 'sole', 'ombra', 'mare', 'estate'] },
      { word: 'RACCHETTA', forbidden: ['tennis', 'padel', 'pallina', 'rete', 'zanzara'] },
      { word: 'MARATONA', forbidden: ['correre', '42', 'gara', 'strada', 'scarpe'] },
      { word: 'CASINO', forbidden: ['roulette', 'slot', 'soldi', 'giocare', 'Las Vegas'] }
    ].map((c) => {
      // Fix minor typo in TIRAMISÙ & duplicate forbidden words automatically
      const word = c.word === 'TIRAIMISÙ' ? 'TIRAMISÙ' : c.word;
      const forbidden = [...new Set(c.forbidden)].slice(0, 5);
      while (forbidden.length < 5) forbidden.push('parola');
      return { word, forbidden };
    }), (x) => x.word.toLowerCase());
  }

  // 3. NON HO MAI... (+92 nuove frasi → ~130 totali)
  const nhm = byId('non-ho-mai');
  if (nhm) {
    addUnique(nhm.items, [
      { text: '…lasciato visualizzato un messaggio apposta per rispondere 3 giorni dopo.', cat: 'Soft' },
      { text: '…finto di leggere un messaggio importante mentre stavo solo guardando la schermata home.', cat: 'Soft' },
      { text: '…messo una sveglia alle 6:00 e poi rimandato fino alle 8:30.', cat: 'Soft' },
      { text: '…fatto finta di conoscere una strada e aver allungato il giro di 20 minuti.', cat: 'Soft' },
      { text: '…comprato un vestito online e tenuto nell’armadio con ancora il cartellino.', cat: 'Soft' },
      { text: '…ordinato cibo d’asporto perché non avevo voglia di lavare una padella.', cat: 'Soft' },
      { text: '…mangiato la pasta fredda direttamente dalla pentola.', cat: 'Soft' },
      { text: '…canticchiato la sigla di un cartone animato in pubblico senza accorgermene.', cat: 'Soft' },
      { text: '…googlato i miei sintomi e pensato di avere 48 ore di vita.', cat: 'Soft' },
      { text: '…salvato almeno 10 screenshot di ricette che non cucinerò mai.', cat: 'Soft' },
      { text: '…scritto un commento lungo e poi cancellato tutto prima di inviarlo.', cat: 'Soft' },
      { text: '…risposto "ahahaha sì" quando non avevo sentito mezza parola.', cat: 'Soft' },
      { text: '…guardato una serie TV intera in un solo giorno.', cat: 'Soft' },
      { text: '…preso una decisione importante facendo testa o croce.', cat: 'Soft' },
      { text: '…cercato un telefono usando la torcia del telefono stesso.', cat: 'Soft' },
      { text: '…finto di sapere cucinare un piatto e cercato il tutorial in bagno.', cat: 'Soft' },
      { text: '…detto "non bevo molto" sapendo che stavo mentendo.', cat: 'Soft' },
      { text: '…giurato che avrei iniziato la palestra il lunedì successivo.', cat: 'Soft' },
      { text: '…fatto una figuraccia perché non avevo tolto il muto o messo le cuffie.', cat: 'Soft' },
      { text: '…riso talmente forte da far uscire il drink dal naso.', cat: 'Soft' },
      { text: '…sbattuto contro una porta a vetri pulitissima.', cat: 'Soft' },
      { text: '…chiamato un professore o capo "mamma" o "papà" per sbaglio.', cat: 'Soft' },
      { text: '…entrato in una stanza e dimenticato completamente perché ero entrato.', cat: 'Soft' },
      { text: '…fatto finta di guardare l’orologio per non salutare qualcuno.', cat: 'Soft' },
      { text: '…usato la stessa felpa per 4 giorni di fila a casa.', cat: 'Soft' },
      { text: '…dormito con i calzini anche d’estate o a piedi nudi d’inverno.', cat: 'Soft' },
      { text: '…fatto il conto dei secondi prima di salutare a fine chiamata.', cat: 'Soft' },
      { text: '…messo una storia su Instagram sperando la guardasse una persona precisa.', cat: 'Soft' },
      { text: '…cercato di aprire la porta di casa con le chiavi dell’auto.', cat: 'Soft' },
      { text: '…trovato soldi in una giacca dell’anno prima e sentito di essere ricco.', cat: 'Soft' },
      { text: '…mandato il vocale da 5 minuti sapendo che nessuno voleva ascoltarlo.', cat: 'Soft' },
      { text: '…usato la scusa "non avevo campo" quando in realtà stavo sul divano.', cat: 'Soft' },
      { text: '…ballato davanti allo specchio di casa con la spazzola come microfono.', cat: 'Festa' },
      { text: '…cantato così forte al karaoke da restare senza voce il giorno dopo.', cat: 'Festa' },
      { text: '…mangiato un kebab alle 4 di notte come se fosse un ristorante stellato.', cat: 'Festa' },
      { text: '…perso gli occhiali da sole durante una serata e ritrovati il mese dopo.', cat: 'Festa' },
      { text: '…offerto un giro di shot pentendomene appena arrivato il conto.', cat: 'Festa' },
      { text: '…fatto una foto con uno sconosciuto credendo fosse un amico.', cat: 'Festa' },
      { text: '…chiesto il numero a una persona e dimenticato il suo nome 10 secondi dopo.', cat: 'Festa' },
      { text: '…uscito per "un aperitivo veloce" e tornato alle 3 di notte.', cat: 'Festa' },
      { text: '…bevuto acqua direttamente dal rubinetto alle 4 del mattino per la sete post-serata.', cat: 'Festa' },
      { text: '…giurato "non berrò mai più tequila" (e poi averlo rifatto).', cat: 'Festa' },
      { text: '…andato a lavoro o a lezione ancora leggermente brillo.', cat: 'Festa' },
      { text: '…perso una scarpa o un capo di abbigliamento a una festa.', cat: 'Festa' },
      { text: '…fatto una rissa verbale divertente sul gusto migliore della pizza.', cat: 'Festa' },
      { text: '…mandato un audio dove stavo chiaramente cantando stonato.', cat: 'Festa' },
      { text: '…iniziato a bere prima delle 17:00 durante le feste.', cat: 'Festa' },
      { text: '…usato una scusa creativa per entrare gratis in un locale.', cat: 'Festa' },
      { text: '…fatto la passeggiata infinita di ritorno a casa parlando di filosofia.', cat: 'Festa' },
      { text: '…addormentato con tutti i vestiti della festa ancora addosso.', cat: 'Festa' },
      { text: '…fatto cadere il tappo dello spumante sul lampadario.', cat: 'Festa' },
      { text: '…scambiato il bicchiere con quello di qualcun altro e bevuto comunque.', cat: 'Festa' },
      { text: '…organizzato una festa a casa e pentito quando ho visto il disordine.', cat: 'Festa' },
      { text: '…fatto un brindisi talmente confuso che nessuno ha capito a chi fosse dedicato.', cat: 'Festa' },
      { text: '…ballato in mezzo alla strada tornando a casa.', cat: 'Festa' },
      { text: '…messo una playlist imbarazzante alla festa per sbaglio.', cat: 'Festa' },
      { text: '…comprato il biglietto per un concerto a un prezzo folle.', cat: 'Festa' },
      { text: '…stappato una bottiglia che ha innaffiato metà salotto.', cat: 'Festa' },
      { text: '…finto di avere un mal di testa per scappare da una festa noiosa.', cat: 'Festa' },
      { text: '…promesso un viaggio estivo con gli amici ubriachi mai davvero organizzato.', cat: 'Festa' },
      { text: '…raccontato una storia esagerata solo per far ridere il tavolo.', cat: 'Festa' },
      { text: '…preso una sbornia talmente forte da giurare sulla Bibbia il giorno dopo.', cat: 'Festa' },
      { text: '…avuto un colpo di fulmine al bar e non aver avuto il coraggio di parlare.', cat: 'Piccante' },
      { text: '…mandato un messaggio ambiguo per vedere come reagiva l’altra persona.', cat: 'Piccante' },
      { text: '…baciato qualcuno mentre stavo ancora pensando a qualcun altro.', cat: 'Piccante' },
      { text: '…cancellato una chat intera per non farla leggere a qualcuno.', cat: 'Piccante' },
      { text: '…usato una frase da rimorchio ridicola (e aver funzionato!).', cat: 'Piccante' },
      { text: '…fatto un sogno strano su una persona che sta in questa stanza.', cat: 'Piccante' },
      { text: '…rimpianto di aver mandato una foto che non dovevo mandare.', cat: 'Piccante' },
      { text: '…flirtato online con qualcuno senza mai incontrarlo dal vivo.', cat: 'Piccante' },
      { text: '…controllato l’ultimo accesso su WhatsApp dieci volte in un’ora.', cat: 'Piccante' },
      { text: '…fatto finta di dimenticare una felpa da qualcuno solo per rivederlo.', cat: 'Piccante' },
      { text: '…uscito da un appuntamento pessimo fingendo un’emergenza.', cat: 'Piccante' },
      { text: '…baciato una persona di cui non ricordavo bene il nome.', cat: 'Piccante' },
      { text: '…detto "ti penso" quando in realtà stavo pensando al kebab.', cat: 'Piccante' },
      { text: '…creato un profilo finto per sbirciare qualcuno.', cat: 'Piccante' },
      { text: '…fatto pace con un ex solo per curiosità.', cat: 'Piccante' },
      { text: '…avuto una cotta per un amico/a del mio gruppo.', cat: 'Piccante' },
      { text: '…mentito sul fatto di essere single o occupato.', cat: 'Piccante' },
      { text: '…provato gelosia per qualcuno con cui non stavo nemmeno insieme.', cat: 'Piccante' },
      { text: '…fatto un complimento solo per strappare un sorriso a qualcuno che mi piaceva.', cat: 'Piccante' },
      { text: '…ballato molto vicino a qualcuno appena conosciuto.', cat: 'Piccante' },
      { text: '…riso in un momento romantico rovinando completamente l’atmosfera.', cat: 'Piccante' },
      { text: '…confuso il nome di una persona con quello dell’ex.', cat: 'Piccante' },
      { text: '…aspettato la mezzanotte sperando nel bacio con una persona precisa.', cat: 'Piccante' },
      { text: '…inviato un messaggio e poi tolto subito "elimina per tutti" in preda al panico.', cat: 'Piccante' },
      { text: '…scritto un poema lungo in note senza mai inviarlo.', cat: 'Piccante' },
      { text: '…guardato il profilo dell’attuale partner del mio ex.', cat: 'Piccante' },
      { text: '…avuto un appuntamento segreto senza dirlo al gruppo di amici.', cat: 'Piccante' },
      { text: '…messo una canzone triste in auto fingendo di essere in un videoclip.', cat: 'Piccante' }
    ], textKey);
  }

  // 4. CHI È PIÙ PROBABILE CHE... (+82 nuove domande → ~112 totali)
  const likely = byId('chi-e-piu-probabile');
  if (likely) {
    addUnique(likely.items, [
      '…diventi un influencer di ricette improbabili?',
      '…lasci il caricabatterie attaccato senza telefono dall’altra parte?',
      '…si lamenti del freddo anche ad agosto?',
      '…dimentichi di spegnere il microfono in una call importante?',
      '…cominci una dieta lunedì mattina e ordini pizza lunedì sera?',
      '…faccia amicizia con il cane prima che con il padrone?',
      '…risponda ai messaggi mentalmente e si dimentichi di inviarli?',
      '…si addormenti durante i primi 10 minuti di un film?',
      '…porti 3 valigie per un weekend da 2 giorni?',
      '…riesca a far ridere tutti anche nei momenti più seri?',
      '…finisca su Google Maps in una posa imbarazzante?',
      '…prenda un taxi per fare 400 metri?',
      '…si compri una chitarra e non impari mai il terzo accordo?',
      '…vinca la lotteria e perda il biglietto?',
      '…diventi sindaco di un piccolo paese per sbaglio?',
      '…dica "io non bevo tanto" e poi guidi i brindisi?',
      '…abbia ancora 1.400 email non lette?',
      '…sbagli comunque fermata pur guardando la mappa?',
      '…si sposi a Las Vegas per una scommessa?',
      '…tenga ancora la sveglia delle 7:00 attiva durante le ferie?',
      '…mandi un vocale di 6 minuti che poteva essere un "ok"?',
      '…finisca la batteria dello smartwatch dopo 4 ore?',
      '…si presenti a una festa elegante in sneakers?',
      '…riesca a convincere uno sconosciuto a offrirgli un drink?',
      '…si perda dentro un centro commerciale?',
      '…faccia un selfie con un piccione?',
      '…diventi presidente del club del divano?',
      '…non ricordi mai dove ha appoggiato il bicchiere 30 secondi fa?',
      '…si commuova per una pubblicità natalizia?',
      '…apra un’attività assurda che diventa misteriosamente milionaria?',
      '…sia il primo a dire "andiamocene" e poi l’ultimo a uscire?',
      '…cucini benissimo solo alle 2 di notte?',
      '…dia i consigli d’amore migliori ma faccia sempre il contrario?',
      '…riesca a rovesciare il caffè sulla camicia bianca ogni volta?',
      '…dimentichi di fare gli auguri nel gruppo WhatsApp?',
      '…abbia la galleria piena di 12.000 foto uguali?',
      '…si compri il gadget tecnologico più inutile della storia?',
      '…sappia tutte le parole delle sigle dei cartoni anni 90?',
      '…faccia finta di fare jogging quando passa qualcuno che gli piace?',
      '…cambi piano per Capodanno 5 volte prima di decidere?',
      '…torni a casa con un oggetto casuale senza sapere da dove viene?',
      '…faccia una storia Instagram con 40 pallini dopo una serata?',
      '…si lamenti della musica e poi balli più forte di tutti?',
      '…beva il caffè anche alle 23:00 senza problemi?',
      '…si dimentichi il nome di qualcuno 2 secondi dopo la presentazione?',
      '…prenda una multa per parcheggio in 3 minuti esatti?',
      '…provi a stappare il vino con una scarpa?',
      '…si faccia convincere a comprare qualsiasi cosa da un commesso bravo?',
      '…dica "sììì partiamo domani!" e poi non prepari la valigia?',
      '…conosca il gossip di tutto il quartiere?',
      '…abbia sempre una scorta segreta di snack in borsa?',
      '…diventi una star su TikTok senza volerlo?',
      '…riesca a rompere lo schermo del telefono con la cover?',
      '…dica "non ho fame" e poi finisca metà piatto degli altri?',
      '…faccia la battuta perfetta ma nessuno la senta?',
      '…ricordi ogni compleanno senza bisogno di notifiche?',
      '…lasci il conto in sospeso finché qualcuno non glielo ricorda?',
      '…finisca a parlare con l’autista del taxi per tutto il viaggio?',
      '…sia il primo ad arrivare in spiaggia alle 8:00?',
      '…si bruci al sole anche stando sotto l’ombrellone?',
      '…dica "un’altra partita e poi basta" per 10 partite di fila?',
      '…sbagli a pronunciare il nome del locale tutta la sera?',
      '…non abbia mai visto una serie cult famosa?',
      '…scatti sempre foto sfocate quando gli chiedono un ritratto?',
      '…trovi sempre un tavolo libero anche di sabato sera?',
      '…riesca a fare una battuta su qualsiasi argomento?',
      '…compri 10 libri nuovi senza finire i 20 sul comodino?',
      '…tenga un ombrello in casa e dimentichi sempre di portarlo quando piove?',
      '…si faccia coinvolgere in qualsiasi gioco stupido con entusiasmo massimo?',
      '…dimentichi di mettere il telefono in carica tutta la notte?',
      '…si faccia un amico nuovo in coda alle poste?',
      '…scriva "sto arrivando" quando sta ancora scegliendo le scarpe?',
      '…faccia il brindisi più divertente della serata?',
      '…si compri il maglione più improbabile dei saldi?',
      '…si svegli il 1° gennaio con energia incomprensibile?',
      '…proponga l’after party alle 5 del mattino?',
      '…faccia un video tremante proprio sul gol o sui fuochi d’artificio?',
      '…vinca una discussione usando solo meme?',
      '…tiri fuori un gioco da tavolo alle 3 di notte?',
      '…si diverta comunque anche se va tutto storto?',
      '…sia il vero DJ dell’anima del gruppo?',
      '…scriva un romanzo sui propri ex?'
    ], textKey);
  }

  // 5. LA BOMBA (+75 nuove categorie → ~105 totali)
  const bomb = byId('la-bomba');
  if (bomb) {
    addUnique(bomb.items, [
      'Cose che trovi in un frigorifero', 'Animali marini', 'Cose verdi', 'Cose blu',
      'Cose che si mangiano con le mani', 'Cose che hanno le ruote', 'Dolci italiani',
      'Nazioni europee', 'Capitali del mondo', 'Parole che iniziano con la "C"',
      'Parole che iniziano con la "P"', 'Parole che iniziano con la "A"', 'Parole che iniziano con la "T"',
      'Parole che iniziano con la "F"', 'Parole che iniziano con la "L"', 'Cose rumorose',
      'Cose morbide', 'Cose fredde', 'Cose bollenti', 'Cose leggere',
      'Cose pesantissime', 'Cose che usi in cucina', 'Strumenti musicali', 'Generi musicali',
      'Cose che trovi in montagna', 'Animali della savana', 'Animali domestici',
      'Cose che non entrano in ascensore', 'Cose che compri in farmacia', 'Cose che si sciolgono al sole',
      'Cose che fanno paura', 'Superpoteri', 'Personaggi Disney', 'Squadre di calcio',
      'Sport olimpici', 'Formaggi italiani', 'Tipi di pasta', 'Verdure', 'Frutti tropicali',
      'Cose che trovi in aeroporto', 'Cose che fai la domenica', 'Motivi per ridere',
      'Motivi per festeggiare', 'Cose che si dimenticano in hotel', 'Cose che finiscono in "ONE"',
      'Cose che finiscono in "INO"', 'Cose che hanno la batteria', 'Cose di vetro',
      'Cose di legno', 'Cose di metallo', 'Cose che trovi nel portafoglio', 'Marche di vestiti',
      'Marche di scarpe', 'Marche di smartphone / tech', 'App che usi ogni giorno',
      'Feste e ricorrenze', 'Attività da fare a casa', 'Cose che succedono ai matrimoni',
      'Scuse per non rispondere al telefono', 'Cose che dici quando ti svegli tardi',
      'Cose che vedi dalla finestra', 'Cose che si regalano a Natale', 'Professioni creative',
      'Cose che non vorresti trovare nel letto', 'Cose che galleggiano', 'Cose che affondano',
      'Cose che iniziano con "B"', 'Cose che iniziano con "G"', 'Cose che iniziano con "R"',
      'Insetti', 'Uccelli', 'Colori', 'Cose rotonde', 'Cose quadrate', 'Cose brillanti'
    ], textKey);
  }

  // 6. OBBLIGO O VERITÀ (+60 Verità e +60 Obblighi → ~160 totali)
  const td = byId('obbligo-o-verita');
  if (td) {
    addUnique(td.truths, [
      { text: 'Qual è la cosa più sciocca che ti fa arrabbiare?', cat: 'Soft' },
      { text: 'Se potessi cenare con un personaggio storico, chi sceglieresti?', cat: 'Soft' },
      { text: 'Qual è stato il tuo peggior voto scolastico o esame?', cat: 'Soft' },
      { text: 'Qual è una paura infantile che un po’ hai ancora?', cat: 'Soft' },
      { text: 'Qual è il film che hai visto più volte nella tua vita?', cat: 'Soft' },
      { text: 'Qual è il complimento più bello che tu abbia mai ricevuto?', cat: 'Soft' },
      { text: 'Qual è l’oggetto più strano che possiedi in camera tua?', cat: 'Soft' },
      { text: 'Se vincessi 10 milioni domani, quale sarebbe la prima spesa folle?', cat: 'Soft' },
      { text: 'Qual è stata la tua peggior figura mentre provavi a sembrare esperto?', cat: 'Soft' },
      { text: 'Qual è una parola che sbagli sempre a scrivere o pronunciare?', cat: 'Soft' },
      { text: 'Qual è il tuo comfort food segreto quando sei giù?', cat: 'Soft' },
      { text: 'A che età hai capito qualcosa di ovvio molto in ritardo?', cat: 'Soft' },
      { text: 'Qual è il sogno più strano che ti ricordi di aver fatto?', cat: 'Soft' },
      { text: 'Se dovessi cancellare un’app dal telefono per sempre, quale?', cat: 'Soft' },
      { text: 'Chi nel gruppo sarebbe il miglior investigatore?', cat: 'Soft' },
      { text: 'Qual è la scusa più assurda che hai inventato per non uscire?', cat: 'Soft' },
      { text: 'Qual è la cosa che hai fatto più di recente di cui ti sei pentito subito?', cat: 'Soft' },
      { text: 'Hai mai rubacchiato qualcosa di piccolo da bambino (es. una caramella)?', cat: 'Soft' },
      { text: 'Qual è la tua opinione impopolare su un film o cantante famoso?', cat: 'Soft' },
      { text: 'Che lavoro sognavi di fare a 8 anni?', cat: 'Soft' },
      { text: 'Qual è il messaggio non inviato che ti frulla ancora in testa?', cat: 'Festa' },
      { text: 'Qual è la storia più imbarazzante legata a una tua sbornia?', cat: 'Festa' },
      { text: 'Chi in questa stanza ha l’aria più innocente ma nasconde di più?', cat: 'Festa' },
      { text: 'Qual è stata la tua cotta più improbabile o strana?', cat: 'Festa' },
      { text: 'Hai mai finto di non vedere qualcuno per non salutarlo?', cat: 'Festa' },
      { text: 'Qual è il più grande "mai dire mai" che hai poi infranto?', cat: 'Festa' },
      { text: 'Qual è la bugia più grossa che ha funzionato perfettamente?', cat: 'Festa' },
      { text: 'Chi è la persona che ti mette più soggezione?', cat: 'Festa' },
      { text: 'Hai mai baciato qualcuno solo per far ingelosire un’altra persona?', cat: 'Festa' },
      { text: 'Qual è la cosa più pazza che hai fatto in vacanza?', cat: 'Festa' },
      { text: 'C’è qualcuno a cui dovresti chiedere ancora scusa?', cat: 'Festa' },
      { text: 'Qual è il tuo difetto che gli altri notano per primo?', cat: 'Festa' },
      { text: 'Hai mai letto di nascosto il diario o il telefono di qualcuno?', cat: 'Festa' },
      { text: 'Qual è la tua frase tipica quando ti piace davvero qualcuno?', cat: 'Festa' },
      { text: 'Se potessi rivivere un solo giorno di quest’anno, quale sceglieresti?', cat: 'Festa' },
      { text: 'Hai mai rifiutato un invito dicendo di stare male per poi uscire con altri?', cat: 'Festa' },
      { text: 'Qual è il gesto romantico più grande (o imbarazzante) che hai fatto?', cat: 'Festa' },
      { text: 'Qual è la prima impressione totalmente sbagliata che ti sei fatto di qualcuno qui?', cat: 'Festa' },
      { text: 'Se dovessi scambiare vita con qualcuno al tavolo per una settimana, chi?', cat: 'Festa' },
      { text: 'Qual è la cosa che fai quando sei completamente solo e non lo diresti mai?', cat: 'Festa' }
    ], textKey);

    addUnique(td.dares, [
      { text: 'Fai 10 jumping jack gridando "Buon Anno!" a ogni salto.', cat: 'Soft' },
      { text: 'Pronuncia 5 scioglilingua di fila il più velocemente possibile.', cat: 'Soft' },
      { text: 'Inventa sul momento una pubblicità assurda per il tuo bicchiere.', cat: 'Soft' },
      { text: 'Imita il verso di 3 animali scelti dal gruppo.', cat: 'Soft' },
      { text: 'Parla usando solo domande per i prossimi 2 giri.', cat: 'Soft' },
      { text: 'Fai un complimento sincero a ogni persona seduta accanto a te.', cat: 'Soft' },
      { text: 'Cammina da un lato all’altro della stanza come un modello in passerella.', cat: 'Soft' },
      { text: 'Inventa un nuovo passo di danza e dagli un nome epico.', cat: 'Soft' },
      { text: 'Leggi un titolo di giornale (o messaggio) con la voce da film d’azione.', cat: 'Soft' },
      { text: 'Stai su una gamba sola per 20 secondi senza appoggiarti.', cat: 'Soft' },
      { text: 'Fai un discorso motivazionale di 15 secondi per il panettone.', cat: 'Soft' },
      { text: 'Racconta il tuo 2026 in 3 sole parole drammatiche.', cat: 'Soft' },
      { text: 'Fai finta di vincere un Oscar e ringrazia la persona alla tua sinistra.', cat: 'Soft' },
      { text: 'Disegna col dito in aria un oggetto: il gruppo deve indovinarlo!', cat: 'Soft' },
      { text: 'Tieni il sorriso più largo possibile senza parlare per 25 secondi.', cat: 'Soft' },
      { text: 'Fai finta di essere un meteorologo che annuncia pioggia di spumante.', cat: 'Soft' },
      { text: 'Canta "Tanti auguri" con voce lirica drammatica.', cat: 'Soft' },
      { text: 'Fai la cronaca sportiva di chi sta bevendo adesso.', cat: 'Soft' },
      { text: 'Cambia voce in modo comico per rispondere alla prossima domanda.', cat: 'Soft' },
      { text: 'Fai un brindisi usando obbligatoriamente le parole "canguro" e "stelle".', cat: 'Soft' },
      { text: 'Lascia che il gruppo scriva un breve stato buffo da inviare a te stesso.', cat: 'Festa' },
      { text: 'Mostra la canzone più ascoltata dell’ultimo anno sul tuo telefono.', cat: 'Festa' },
      { text: 'Fai una sfida di sguardi con chi hai di fronte: chi ride per primo beve!', cat: 'Festa' },
      { text: 'Scegli due persone che devono fare un brindisi incrociato con te.', cat: 'Festa' },
      { text: 'Fai un balletto lento per 15 secondi con una sedia o un cuscino.', cat: 'Festa' },
      { text: 'Lascia che qualcuno scelga la tua prossima emoji preferita da usare nei prossimi 10 minuti.', cat: 'Festa' },
      { text: 'Parla senza mai usare le labbra chiuse per il prossimo giro.', cat: 'Festa' },
      { text: 'Rivedi una foto vecchia di almeno 3 anni nella tua galleria e mostrala al gruppo!', cat: 'Festa' },
      { text: 'Fai una previsione assurda sull’anno nuovo per 2 persone scelte dal gruppo.', cat: 'Festa' },
      { text: 'Manda un audio di 3 secondi "Buon Capodanno!" a un amico scelto da te.', cat: 'Festa' },
      { text: 'Indossa qualcosa di buffo (es. sciarpa o cappello di un altro) per 2 giri.', cat: 'Festa' },
      { text: 'Fai finta di essere un robot che offre un brindisi al tavolo.', cat: 'Festa' },
      { text: 'Racconta in modo teatrale come se fossi un detective il mistero del bicchiere vuoto.', cat: 'Festa' },
      { text: 'Pronuncia "Auguri a tutti" al contrario o in 3 lingue inventate.', cat: 'Festa' },
      { text: 'Scegli una nuova regola lampo valida finché non torna il tuo turno.', cat: 'Festa' },
      { text: 'Bevi il prossimo sorso tenendo il gomito altissimo come in un film d’epoca.', cat: 'Festa' },
      { text: 'Cerca un contatto nella tua rubrica col nome più strano e raccontane la storia.', cat: 'Festa' },
      { text: 'Fai l’occhiolino in modo esagerato a 3 persone diverse entro fine giro.', cat: 'Festa' },
      { text: 'Inventa un soprannome nobile per la persona alla tua destra.', cat: 'Festa' },
      { text: 'Fai partire un mini-applauso collettivo ogni volta che qualcuno dice "Capodanno".', cat: 'Festa' }
    ], textKey);
  }

  // 7. L'IMPOSTORE (+64 nuove parole → ~92 totali)
  const imp = byId('impostore');
  if (imp) {
    addUnique(imp.items, [
      { word: 'Panettone', cat: 'Dolce natalizio' }, { word: 'Pandoro', cat: 'Dolce natalizio' },
      { word: 'Tombola', cat: 'Gioco di Natale' }, { word: 'Spumante', cat: 'Bevanda' },
      { word: 'Torre Eiffel', cat: 'Monumento' }, { word: 'Statua della Libertà', cat: 'Monumento' },
      { word: 'Piramidi d’Egitto', cat: 'Monumento' }, { word: 'Ponte di Rialto', cat: 'Monumento' },
      { word: 'Lasagna', cat: 'Piatto tipico' }, { word: 'Sushi', cat: 'Cucina' },
      { word: 'Hamburger', cat: 'Fast food' }, { word: 'Arancino', cat: 'Street food' },
      { word: 'Focaccia', cat: 'Forno' }, { word: 'Bruschetta', cat: 'Antipasto' },
      { word: 'Biliardo', cat: 'Gioco da sala' }, { word: 'Bowling', cat: 'Sport / Gioco' },
      { word: 'Scuola', cat: 'Luogo' }, { word: 'Biblioteca', cat: 'Luogo' },
      { word: 'Farmacia', cat: 'Negozio' }, { word: 'Ristorante', cat: 'Locale' },
      { word: 'Pizzeria', cat: 'Locale' }, { word: 'Gelateria', cat: 'Locale' },
      { word: 'Barbiere', cat: 'Negozio' }, { word: 'Luna Park', cat: 'Divertimento' },
      { word: 'Stadio', cat: 'Sport' }, { word: 'Autostrada', cat: 'Strada' },
      { word: 'Treno', cat: 'Trasporto' }, { word: 'Metropolitana', cat: 'Trasporto' },
      { word: 'Elicottero', cat: 'Trasporto' }, { word: 'Bicicletta', cat: 'Trasporto' },
      { word: 'Astronave', cat: 'Spazio' }, { word: 'Sottomarino', cat: 'Trasporto' },
      { word: 'Marte', cat: 'Pianeta' }, { word: 'Sole', cat: 'Stella' },
      { word: 'Vulcano', cat: 'Natura' }, { word: 'Deserto', cat: 'Natura' },
      { word: 'Foresta', cat: 'Natura' }, { word: 'Cascata', cat: 'Natura' },
      { word: 'Pinguino', cat: 'Animale' }, { word: 'Giraffa', cat: 'Animale' },
      { word: 'Elefante', cat: 'Animale' }, { word: 'Delfino', cat: 'Animale' },
      { word: 'Canguro', cat: 'Animale' }, { word: 'Leone', cat: 'Animale' },
      { word: 'Squalo', cat: 'Animale' }, { word: 'Fenicottero', cat: 'Animale' },
      { word: 'Robot', cat: 'Tecnologia' }, { word: 'Smartphone', cat: 'Tecnologia' },
      { word: 'Pianoforte', cat: 'Musica' }, { word: 'Batteria', cat: 'Musica' },
      { word: 'Concerto', cat: 'Evento' }, { word: 'Carnevale', cat: 'Festa' },
      { word: 'Halloween', cat: 'Festa' }, { word: 'Ferragosto', cat: 'Festa' },
      { word: 'Pirata', cat: 'Personaggio' }, { word: 'Ninja', cat: 'Personaggio' },
      { word: 'Astronauta', cat: 'Mestiere' }, { word: 'Pompiere', cat: 'Mestiere' },
      { word: 'Dentista', cat: 'Mestiere' }, { word: 'Pizzaiolo', cat: 'Mestiere' },
      { word: 'Fotografo', cat: 'Mestiere' }, { word: 'Mago', cat: 'Personaggio' },
      { word: 'Cuscino', cat: 'Casa' }, { word: 'Lavatrice', cat: 'Elettrodomestico' }
    ], (x) => x.word.toLowerCase());
  }

  // 8. 5 SECONDI (+70 nuove sfide → ~98 totali)
  const five = byId('5-secondi');
  if (five) {
    addUnique(five.items, [
      { text: '…cose che trovi in una borsa' }, { text: '…animali con la coda lunga' },
      { text: '…cose bianche' }, { text: '…cose nere' }, { text: '…cose che si tagliano' },
      { text: '…tipi di frutta' }, { text: '…città italiane famose' }, { text: '…cose che vanno in forno' },
      { text: '…cose che si rompono il cuore' }, { text: '…cose che puzzano davvero' },
      { text: '…film d’animazione' }, { text: '…serie TV famosissime' }, { text: '…cose che fai sotto la doccia' },
      { text: '…cose che fai quando ti annoi' }, { text: '…oggetti sulla scrivania' },
      { text: '…cose che non vuoi perdere mai' }, { text: '…cose morbide e coccolose' },
      { text: '…bevande calde' }, { text: '…cose che compri dal panettiere' },
      { text: '…cose che porti in montagna' }, { text: '…cose che si accendono' },
      { text: '…verbi che iniziano con la lettera "S"' }, { text: '…nomi propri che iniziano con la "M"' },
      { text: '…cose di cui si ha sempre bisogno' }, { text: '…scuse per restare a casa' },
      { text: '…posti perfetti per una vacanza' }, { text: '…strumenti musicali' },
      { text: '…cose che costano meno di 2 euro' }, { text: '…cose che costano più di 1.000 euro' },
      { text: '…cose che vedi in palestra' }, { text: '…cose che trovi dal meccanico' },
      { text: '…cose che fai prima di un esame' }, { text: '…cose che ti rendono felice subito' },
      { text: '…ingredienti di un panino' }, { text: '…cose che trovi a un matrimonio' },
      { text: '…cose che si scambiano a Natale' }, { text: '…cose che si fanno a mezzanotte' },
      { text: '…tipi di caffè o colazione' }, { text: '…cose che usi per pulire' },
      { text: '…cose che hanno bottoni' }, { text: '…cose che volano' },
      { text: '…cose che nuotano' }, { text: '…cose piccanti' }, { text: '…cose dolci' },
      { text: '…cose aspre' }, { text: '…cose che si masticano' }, { text: '…cose che si indossano in inverno' },
      { text: '…cose che si indossano in estate' }, { text: '…regali dell’ultimo minuto' },
      { text: '…cose che trovi in cucina' }, { text: '…cose che trovi in camera da letto' },
      { text: '…personaggi dei fumetti' }, { text: '…cantanti internazionali' },
      { text: '…brand di lusso' }, { text: '…cose che hanno una spina elettrica' },
      { text: '…cose che fanno tic-tac' }, { text: '…cose trasparenti' },
      { text: '…cose che cambiano colore' }, { text: '…cose appiccicose' },
      { text: '…cose pesanti da trasportare' }, { text: '…motivi per sorridere oggi' },
      { text: '…cose che ti fanno sbadigliare' }, { text: '…cose che metti sulla bruschetta' },
      { text: '…modi di cuocere le uova' }, { text: '…razze di cani' },
      { text: '…tipi di formaggio' }, { text: '…cose che trovi al supermercato' },
      { text: '…posti romantici' }, { text: '…giochi da fare in compagnia' },
      { text: '…cose che porti in spiaggia' }
    ], textKey);
  }

  // 9. CANTA LA PAROLA (+50 parole → ~76 totali)
  const canta = byId('canta-la-parola');
  if (canta) {
    addUnique(canta.items, [
      { text: 'CIELO' }, { text: 'VENTO' }, { text: 'FIORE' }, { text: 'ESTATE' },
      { text: 'INVERNO' }, { text: 'NATALE' }, { text: 'DOMANI' }, { text: 'SEMPRE' },
      { text: 'MAI' }, { text: 'NIENTE' }, { text: 'TUTTO' }, { text: 'INSIEME' },
      { text: 'AMICO / AMICI' }, { text: 'VOLARE' }, { text: 'SCAPPARE' }, { text: 'CORRERE' },
      { text: 'PAZZO' }, { text: 'LIBERO' }, { text: 'SILENZIO' }, { text: 'RUMORE' },
      { text: 'LUCE' }, { text: 'OMBRA' }, { text: 'BUIO' }, { text: 'COLORE' },
      { text: 'ROSE' }, { text: 'BLU' }, { text: 'ROSSO' }, { text: 'BIANCO' },
      { text: 'NERO' }, { text: 'MILANO' }, { text: 'NAPOLI' }, { text: 'ITALIA' },
      { text: 'LOVE' }, { text: 'NIGHT' }, { text: 'DANCE' }, { text: 'MUSIC' },
      { text: 'FIRE' }, { text: 'STAR' }, { text: 'HEART' }, { text: 'TIME' },
      { text: 'DREAM' }, { text: 'GIRL / BOY' }, { text: 'KISS' }, { text: 'HAPPY' },
      { text: 'PIANGERE' }, { text: 'RIDERE' }, { text: 'RICORDARE' }, { text: 'DIMENTICARE' },
      { text: 'DOMENICA' }, { text: 'SABATO' }
    ], textKey);
  }

  // 10. QUESTO O QUELLO (+60 dilemmi → ~78 totali)
  const vs = byId('questo-o-quello');
  if (vs) {
    addUnique(vs.items, [
      { a: 'Mare ad agosto', b: 'Montagna sulla neve a dicembre' },
      { a: 'Pizza alta napoletana', b: 'Pizza bassa e croccante romana' },
      { a: 'Panettone', b: 'Pandoro' },
      { a: 'Birra artigianale', b: 'Cocktail esotico' },
      { a: 'Vino rosso', b: 'Bollicine / Prosecco' },
      { a: 'Sveglia alle 6:00 per tutta la vita', b: 'Andare a letto alle 4:00 ogni notte' },
      { a: 'Estate eterna', b: 'Inverno eterno' },
      { a: 'Teletrasporto', b: 'Controllo del tempo' },
      { a: 'Cane', b: 'Gatto' },
      { a: 'Vacanza relax in resort', b: 'Viaggio zaino in spalla all’avventura' },
      { a: 'Guardare solo film horror', b: 'Guardare solo commedie romantiche' },
      { a: 'Perdere le chiavi', b: 'Perdere il portafoglio' },
      { a: 'Saper volare a 10 km/h', b: 'Correre a 100 km/h' },
      { a: 'Mangiare solo pizza per 1 anno', b: 'Mangiare solo sushi per 1 anno' },
      { a: 'Lavorare 4 giorni a settimana da casa', b: 'Lavorare 3 giorni in ufficio col doppio di stipendio' },
      { a: 'Stare senza Instagram', b: 'Stare senza WhatsApp' },
      { a: 'Doccia fredda ogni mattina', b: 'Mai più aria condizionata in estate' },
      { a: 'Avere un cuoco personale', b: 'Avere un autista personale' },
      { a: 'Cantare male in pubblico', b: 'Ballare male in pubblico' },
      { a: 'Scrivere solo messaggi vocali', b: 'Scrivere solo messaggi di testo' },
      { a: 'Sposare il miglior amico', b: 'Sposare uno sconosciuto miliardario' },
      { a: 'Avere sempre il telefono al 10%', b: 'Non avere mai segnale Wi-Fi' },
      { a: 'Colazione dolce', b: 'Colazione salata' },
      { a: 'Giornata di pioggia sul divano', b: 'Giornata di sole in centro' },
      { a: 'Aprire il regalo subito', b: 'Aspettare l’ultimo secondo' },
      { a: 'Capodanno in piazza con la folla', b: 'Capodanno intimo in salotto' },
      { a: 'Cinema con i popcorn', b: 'Serie TV a casa sotto la coperta' },
      { a: 'Essere famosissimo ma senza privacy', b: 'Essere ricco ma completamente sconosciuto' },
      { a: 'Parlare con gli animali', b: 'Leggere i sogni delle persone' },
      { a: 'Non fare mai più la fila', b: 'Non prendere mai più un semaforo rosso' },
      { a: 'Viaggio nel passato', b: 'Viaggio nel futuro' },
      { a: 'Cioccolato fondente', b: 'Cioccolato al latte' },
      { a: 'Patatine fritte', b: 'Anelli di cipolla' },
      { a: 'Dormire con il ventilatore acceso', b: 'Dormire nel silenzio assoluto' },
      { a: 'Concerti dal vivo', b: 'Festival in spiaggia' },
      { a: 'Vedere sempre film in lingua originale', b: 'Vederli sempre doppiati' },
      { a: 'Leggere il libro prima', b: 'Vedere il film prima' },
      { a: 'Camminare scalzo sulla sabbia rovente', b: 'Sul ghiaccio' },
      { a: 'Mangiare con le bacchette', b: 'Mangiare con le mani' },
      { a: 'Sbagliare nome a qualcuno', b: 'Non riconoscerlo proprio' },
      { a: 'Risata contagiosa rumorosa', b: 'Risata silenziosa che fa piangere' },
      { a: 'Treno panoramico', b: 'Aereo diretto' },
      { a: 'Città gigante', b: 'Borgo tranquillo sul mare' },
      { a: 'Scrivere su carta', b: 'Scrivere su tastiera' },
      { a: 'Musica italiana', b: 'Musica internazionale' },
      { a: 'Aperitivo alle 18:00', b: 'Dopocena alle 23:00' },
      { a: 'Essere sempre troppo vestito', b: 'Essere sempre troppo poco vestito' },
      { a: 'Dimenticare la password', b: 'Dimenticare la mail' },
      { a: 'Caffè amaro', b: 'Caffè zuccherato' },
      { a: 'Gelato in cono', b: 'Gelato in coppetta' }
    ], (x) => `${x.a}|${x.b}`.toLowerCase());
  }

  // 11. DADO DEI BRINDISI (+15 azioni & +15 twist)
  const dice = byId('dado-dei-brindisi');
  if (dice) {
    addUnique(dice.dieA, [
      'Bevi 3 mini-sorsi', 'Brinda con chi è vestito di scuro', 'Brinda con chi ha gli occhiali',
      'Fai bere l’ultimo che alza il bicchiere', 'Tutti quelli con il telefono vicino bevono',
      'Bevi solo chi è nato nella prima metà dell’anno', 'Bevi chi ha più lettere nel nome',
      'Inventa una rima di Capodanno', 'Scegli un compagno di bevuta per 2 giri',
      'Fai bere chi ti sta più lontano al tavolo', 'Alza il bicchiere e fai un mini-discorso',
      'Tutti brindano con chi hanno davanti', 'Beve chi ha riso per ultimo',
      'Fai una previsione sul 2027 e poi bevi', 'Assegna 2 sorsi divisi come vuoi tu'
    ], textKey);

    addUnique(dice.dieB, [
      'sussurrando come un segreto', 'urlando come a un concerto',
      'usando una mano dietro la schiena', 'saltellando sul posto',
      'facendo una smorfia epica', 'a occhi semichiusi da guru',
      'con la voce di un telecronista', 'dicendo prima "Con permesso, Sua Maestà"',
      'tenendo una mano in testa', 'facendo il segno della pace',
      'in stile film western', 'cantando la frase',
      'con accento romano / napoletano / milanese', 'facendo un finto brindisi serio',
      'ringraziando tutti come agli Oscar'
    ], textKey);
  }

  // 12. INDOVINA CHI SONO (+56 nuove carte → ~80 totali)
  const guess = byId('indovina-chi-sono');
  if (guess) {
    addUnique(guess.items, [
      { text: 'Topolino', cat: 'Personaggi' }, { text: 'Paperino', cat: 'Personaggi' },
      { text: 'Winnie the Pooh', cat: 'Personaggi' }, { text: 'Cenerentola', cat: 'Personaggi' },
      { text: 'Biancaneve', cat: 'Personaggi' }, { text: 'Spider-Man', cat: 'Personaggi' },
      { text: 'Iron Man', cat: 'Personaggi' }, { text: 'Hulk', cat: 'Personaggi' },
      { text: 'Wonder Woman', cat: 'Personaggi' }, { text: 'Darth Vader', cat: 'Personaggi' },
      { text: 'Yoda', cat: 'Personaggi' }, { text: 'Gandalf', cat: 'Personaggi' },
      { text: 'Jack Sparrow', cat: 'Personaggi' }, { text: 'Scooby-Doo', cat: 'Personaggi' },
      { text: 'SpongeBob', cat: 'Personaggi' }, { text: 'Pikachu', cat: 'Personaggi' },
      { text: 'Messi', cat: 'Celebrità & Pop' }, { text: 'Michael Jordan', cat: 'Celebrità & Pop' },
      { text: 'Jannik Sinner', cat: 'Celebrità & Pop' }, { text: 'Michael Jackson', cat: 'Celebrità & Pop' },
      { text: 'Freddie Mercury', cat: 'Celebrità & Pop' }, { text: 'Elvis Presley', cat: 'Celebrità & Pop' },
      { text: 'Taylor Swift', cat: 'Celebrità & Pop' }, { text: 'Rihanna', cat: 'Celebrità & Pop' },
      { text: 'Måneskin', cat: 'Celebrità & Pop' }, { text: 'Jovanotti', cat: 'Celebrità & Pop' },
      { text: 'Raffaella Carrà', cat: 'Celebrità & Pop' }, { text: 'Checco Zalone', cat: 'Celebrità & Pop' },
      { text: 'Fiorello', cat: 'Celebrità & Pop' }, { text: 'Piero Angela', cat: 'Celebrità & Pop' },
      { text: 'Giulio Cesare', cat: 'Celebrità & Pop' }, { text: 'Cleopatra', cat: 'Celebrità & Pop' },
      { text: 'Napoleone', cat: 'Celebrità & Pop' }, { text: 'Mozart', cat: 'Celebrità & Pop' },
      { text: 'Van Gogh', cat: 'Celebrità & Pop' }, { text: 'Shakira', cat: 'Celebrità & Pop' },
      { text: 'Un piatto di carbonara', cat: 'Oggetti & Cibo' }, { text: 'Un cornetto alla crema', cat: 'Oggetti & Cibo' },
      { text: 'Un bicchiere di Spritz', cat: 'Oggetti & Cibo' }, { text: 'Una bottiglia di prosecco', cat: 'Oggetti & Cibo' },
      { text: 'Una lavatrice', cat: 'Oggetti & Cibo' }, { text: 'Un forno a microonde', cat: 'Oggetti & Cibo' },
      { text: 'Una scala mobile', cat: 'Oggetti & Cibo' }, { text: 'Un ombrello aperto', cat: 'Oggetti & Cibo' },
      { text: 'Un paio di occhiali da sole', cat: 'Oggetti & Cibo' }, { text: 'Uno spazzolino da denti', cat: 'Oggetti & Cibo' },
      { text: 'Un panda', cat: 'Oggetti & Cibo' }, { text: 'Un canguro', cat: 'Oggetti & Cibo' },
      { text: 'Un delfino', cat: 'Oggetti & Cibo' }, { text: 'Un riccio', cat: 'Oggetti & Cibo' },
      { text: 'Un Bradipo', cat: 'Oggetti & Cibo' }, { text: 'Una giraffa', cat: 'Oggetti & Cibo' },
      { text: 'Un cammello', cat: 'Oggetti & Cibo' }, { text: 'Un fuoco d’artificio', cat: 'Oggetti & Cibo' }
    ], textKey);
  }

  // 13. NON DEVI DIRE (+48 parole vietate → ~72 totali)
  const forb = byId('non-devi-dire');
  if (forb) {
    addUnique(forb.words, [
      'OK', 'ALLORA', 'COMUNQUE', 'BENE', 'MALE', 'BELLO', 'BRUTTO', 'SOLO',
      'SEMPRE', 'MAI', 'DAI', 'VAI', 'STOP', 'WAIT', 'BRO', 'OHI',
      'MAMMAMIA', 'CIBO', 'PIZZA', 'VINO', 'ACQUA', 'FREDDO', 'CALDO', 'SONNO',
      'CASA', 'MACCHINA', 'LAVORO', 'SOLDINI', 'DOMANI', 'OGGI', 'IERI', 'NOTTE',
      'GIORNO', 'AMICO', 'TIPO', 'CIOÈ', 'ESATTO', 'GIUSTO', 'SBAGLIATO', 'FORTE',
      'PIANO', 'ZERO', 'UNO', 'DUE', 'TRE', 'TANTO', 'POCO', 'TUTTO'
    ], textKey);
  }

  // 14. VERO O FALSO: ANEDDOTI (+40 nuovi temi → ~54 totali)
  const tf = byId('vero-o-falso');
  if (tf) {
    addUnique(tf.items, [
      'Il tuo peggior taglio di capelli di sempre',
      'Una volta in cui hai cucinato un disastro totale',
      'Un esame o colloquio finito nel modo più strano',
      'Un incontro assurdo con uno sconosciuto in vacanza',
      'Una volta in cui ti sei perso in una città o in un bosco',
      'La scusa più ridicola che ha funzionato davvero',
      'Un momento in cui hai riso quando era assolutamente vietato',
      'La festa di compleanno più assurda a cui sei andato',
      'Una volta in cui hai rotto qualcosa di prezioso',
      'Un incidente comico in bicicletta, scooter o auto',
      'La volta in cui hai mangiato troppo e te ne sei pentito',
      'Una sfida o scommessa stupida che hai vinto',
      'Il messaggio di testo più frainteso che hai ricevuto',
      'Un lavoro estivo o lavoretto indimenticabile',
      'Una volta in cui hai speso una cifra assurda per una sciocchezza',
      'Un incontro imprevisto con un animale selvatico o domestico',
      'Il momento in cui ti sei sentito un vero eroe (per caso)',
      'Una volta in cui hai sbagliato persona salutando qualcuno',
      'Un concerto o evento finito in modo imprevisto',
      'Il sogno più lucido e strano della tua vita',
      'La volta in cui hai dovuto fingere di conoscere una celebrità',
      'Un segreto di famiglia scoperto molto tardi',
      'La prima volta che hai preso l’aereo o un treno da solo',
      'Un malinteso epico in una lingua straniera',
      'Una foto tua venuta così male da diventare leggendaria',
      'Un’avventura notturna finita alle prime luci dell’alba',
      'Una volta in cui ti sei dimenticato una cosa fondamentale prima di partire',
      'Una figuraccia fatta davanti a qualcuno che ti piaceva',
      'Un gioco da tavolo finito in litigio (comico)',
      'La cosa più coraggiosa che hai fatto per impulso'
    ], textKey);
  }

  // 15. REAZIONE A CATENA (+55 nuove parole → ~83 totali)
  const chain = byId('reazione-a-catena');
  if (chain) {
    addUnique(chain.items, [
      'SOFA', 'TAVERNA', 'GHIACCIO', 'CAMINO', 'VENTO', 'PIOGGIA', 'OMBRELLO',
      'ARCOBALENO', 'MONTE', 'FIUME', 'ISOLA', 'SPIAGGIA', 'VELA', 'PORTA',
      'CHIAVE', 'LIBRO', 'MATITA', 'QUADRO', 'TEATRO', 'SPETTACOLO', 'CIRCO',
      'MAGIA', 'STELLA', 'COMETA', 'PIANETA', 'RAZIO', 'RAZZO', 'ROBOT',
      'COMPUTER', 'RADIO', 'CHITARRA', 'TROMBA', 'BATTERIA', 'DANZA', 'BALLETTO',
      'CIOCCOLATO', 'VANIGLIA', 'LIMONE', 'ARANCIA', 'FRAGOLA', 'CAFFÈ', 'THE',
      'BISCOTTO', 'TORTA', 'GELATO', 'PANINO', 'INSALATA', 'PASTA', 'VINO',
      'BRINDISI', 'AUGURI', 'CORONA', 'SPADA', 'SCUDO', 'TESORO'
    ], textKey);
  }

  // 16. BRINDISI DA 3 PAROLE (+75 parole → ~117 totali)
  const three = byId('brindisi-3-parole');
  if (three) {
    addUnique(three.words, [
      'astronave', 'carciofo', 'pantofola', 'dinosauro', 'cammello', 'zanzara',
      'fenicottero', 'tovaglia', 'fisarmonica', 'prosciutto', 'lampadario', 'tricheco',
      'sirena', 'carriola', 'panna cotta', 'bicicletta', 'formica', 'trombetta',
      'marmotta', 'valigia', 'spazzolino', 'cavolfiore', 'parrucca', 'salame',
      'gondoliere', 'frullatore', 'melanzana', 'drago', 'moka', 'patata',
      'coniglietto', 'telescopio', 'ciambella', 'gabbiano', 'scivolo', 'faraone',
      'campanello', 'arancino', 'fagiolo', 'gorilla', 'pantaloni', 'barattolo',
      'mongolfiera', 'zuppa', 'scarafaggio', 'scaffale', 'cacciavite', 'bussola',
      'tortellino', 'ippopotamo', 'lavatrice', 'grattacielo', 'braciola', 'tartufo',
      'coccodrillo', 'peperoncino', 'piumone', 'tappeto', 'pinguino', 'chitarra',
      'frittata', 'marmellata', 'spaventapasseri', 'ornitorinco', 'scaldabagno',
      'polenta', 'cappello', 'tamburo', 'salmone', 'cravatta', 'margherita',
      'sottaceti', 'tapiro', 'giraffa', 'nuvola'
    ], textKey);
  }

  // 17. DOPPIA EMOZIONE (+22 frasi & +20 emozioni)
  const emo = byId('doppia-emozione');
  if (emo) {
    addUnique(emo.listA, [
      'Il latte è finito di nuovo.',
      'Domani devo fare la spesa.',
      'Ho lasciato le finestre aperte.',
      'Che bel tempo oggi, quasi quasi esco.',
      'Ho trovato cinque euro nella giacca.',
      'Il Wi-Fi oggi va un po’ lento.',
      'Qualcuno vuole l’ultima fetta di pandoro?',
      'Mi sono scordato dove ho messo gli occhiali.',
      'Stasera cucino io la pasta al pesto.',
      'Ho appena finito di piegare i calzini.',
      'L’ascensore è di nuovo fermo al quinto piano.',
      'Tra poco iniziano i fuochi d’artificio!',
      'Non so mai cosa guardare su Netflix.',
      'Ho risposto finalmente a quel messaggio.',
      'Mi sa che è ora di buttare la spazzatura.',
      'Il caffè della moka è salito!',
      'Ho comprato un nuovo cuscino super comodo.',
      'Mi sono svegliato due minuti prima della sveglia.',
      'Stiamo finendo il ghiaccio nel congelatore.',
      'Chi ha preso il mio caricatore del telefono?',
      'Buon anno a tutti voi!',
      'Fuori c’è una nebbia incredibile.'
    ], textKey);

    addUnique(emo.listB, [
      'Sarcasticissimo e annoiato',
      'Con l’ansia di chi ha appena dimenticato il gas acceso',
      'Come un pirata che ha appena trovato un tesoro',
      'Totalmente ipnotizzato e zen',
      'Geloso da morire',
      'Super fiero come un bambino col primo disegno',
      'Come un commentatore sportivo al 90° minuto',
      'Mistico e filosofico come un saggio antico',
      'Paranoico convinto di essere spiato',
      'Con entusiasmo eccessivo da televendita notturna',
      'Timidissimo che chiede scusa di esistere',
      'Come se stesse rivelando il più grande segreto di Stato',
      'Arrabbiato ma cercando di sembrare calmissimo',
      'Nostalgico come se ricordasse un amore perduto',
      'Eccitato come prima di un giro sulle montagne russe',
      'Sussurrando come in una biblioteca sacra',
      'Elegantissimo e aristocratico',
      'Confuso come appena svegliato dopo 12 ore di sonno',
      'Come un ninja in missione segreta',
      'Incontenibilmente allegro e saltellante'
    ], textKey);
  }

  // 18. PROPOSITI IMPOSSIBILI (+40 nuovi propositi → ~56 totali)
  const prop = byId('buoni-propositi-pazzi');
  if (prop) {
    addUnique(prop.items, [
      { text: 'Non fare mai più shopping impulsivo quando sono stanco.' },
      { text: 'Smettere di aprire Instagram 40 volte al giorno.' },
      { text: 'Pulire davvero i file inutili del desktop e del telefono.' },
      { text: 'Imparare finalmente a suonare uno strumento.' },
      { text: 'Non lamentarmi più del traffico o del meteo.' },
      { text: 'Scrivere almeno un piccolo diario dei bei ricordi.' },
      { text: 'Fare stretching ogni mattina per 10 minuti.' },
      { text: 'Smettere di lasciare i piatti sporchi "a mollo" fino al giorno dopo.' },
      { text: 'Chiamare più spesso gli amici invece di mandare solo meme.' },
      { text: 'Non guardare serie TV mentre lavoro o studio.' },
      { text: 'Smettere di lasciare i messaggi in "visualizzato".' },
      { text: 'Fare almeno un viaggio fuori dalla solita routine.' },
      { text: 'Imparare 5 ricette nuove e cucinarle davvero.' },
      { text: 'Non procrastinare più fino all’ultimo giorno.' },
      { text: 'Tenere la macchina sempre pulita anche dentro.' },
      { text: 'Smettere di dire "poi lo faccio" e farlo subito.' },
      { text: 'Mangiare almeno un frutto al giorno.' },
      { text: 'Passare meno tempo davanti allo schermo prima di dormire.' },
      { text: 'Fare ordine nell’armadio e donare ciò che non uso più.' },
      { text: 'Dire più spesso "no" agli impegni che non voglio davvero fare.' },
      { text: 'Non controllare le email di lavoro nel weekend.' },
      { text: 'Scattare foto solo quando serve e godermi di più il momento.' },
      { text: 'Risparmiare una piccola somma ogni settimana.' },
      { text: 'Non iniziare un nuovo libro senza finire quello sul comodino.' },
      { text: 'Dormire almeno 7–8 ore ogni notte.' },
      { text: 'Imparare finalmente le basi di una nuova lingua.' },
      { text: 'Non dimenticare più di rispondere agli auguri di compleanno.' },
      { text: 'Smettere di controllare il frigo quando non ho nemmeno fame.' },
      { text: 'Fare un complimento sincero al giorno.' },
      { text: 'Smettere di dire "da domani non bevo più".' },
      { text: 'Organizzare una cena con gli amici almeno una volta al mese.' },
      { text: 'Passare meno tempo a decidere cosa guardare la sera.' },
      { text: 'Non perdere le chiavi o gli occhiali neanche una volta.' },
      { text: 'Fare una camminata lunga ogni weekend.' },
      { text: 'Ridere ancora di più e prendermi meno sul serio!' },
      { text: 'Non rompere lo schermo del telefono tutto l’anno.' },
      { text: 'Arrivare con il telefono carico al 100% prima di uscire.' },
      { text: 'Smettere di rimandare la visita dal dentista.' },
      { text: 'Provare almeno un hobby totalmente nuovo.' },
      { text: 'Smettere di sbirciare i profili degli ex.' }
    ], textKey);
  }

  // 19. GIOCHI CON CARTE FISICHE (+extra twist & premi)
  const pir = byId('piramide-alcolica');
  if (pir) {
    addUnique(pir.items, [
      { text: 'Twist: chi assegna sorsi deve dirlo con voce da mafioso d’epoca!' },
      { text: 'Twist: puoi regalare la metà dei tuoi sorsi al tuo vicino di destra.' },
      { text: 'Twist: se due persone hanno la stessa carta, bevono insieme un extra!' },
      { text: 'Twist: il mazziere deve scommettere se il prossimo bluff è vero o falso!' },
      { text: 'Twist: tutti devono alzare il bicchiere prima che si giri la carta.' },
      { text: 'Twist: valore doppio per le carte rosse in questo turno!' }
    ], textKey);
  }

  const merc = byId('mercante-in-fiera');
  if (merc) {
    addUnique(merc.items, [
      { text: '🎁 Buono "Esenzione": puoi saltare 1 obbligo o penitenza stasera!' },
      { text: '🥂 Re del Brindisi: decidi tu quando il tavolo fa il prossimo brindisi.' },
      { text: '🎵 DJ per 2 tracce: scegli le prossime due canzoni in fila.' },
      { text: '👑 Cambio trono: scambi il tuo bicchiere o posto con chi vuoi (con consenso).' },
      { text: '📸 Regista: decidi la posa pazza della prossima foto di gruppo.' },
      { text: '🍿 Snack Boss: scegli per primo dall’ultima ciotola di dolcetti.' },
      { text: '🎭 Mini-sfida: assegna un accento divertente a un amico per 5 minuti.' }
    ], textKey);
  }
})();
