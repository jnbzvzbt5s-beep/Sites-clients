/* Collez ici de vrais avis Google (avec l'accord de leurs auteurs) : { nom: 'Prénom N.', note: 5, texte: '…' }. */
const AVIS = [];
/* PIZZAS_RENDUES : les 25 illustrations sont utilisées */
/* ---------- réglages à valider avec le restaurant ---------- */
const REGLAGES = {
  preparation: 20,        // minutes entre la commande et le premier retrait proposé
  livraison: false,       // true : ajoute « En livraison » et le champ adresse
  paiementLien: true,     // le restaurant répond au SMS avec son lien de paiement (Payconiq, SumUp, Stripe…)
  whatsapp: false         // true si le numéro répond aussi sur WhatsApp
};
/* textes de la page : le français est dans index.html, ici anglais, allemand, portugais */
const TR = {
  saut: ['Skip to content', 'Zum Inhalt', 'Ir para o conteúdo'], n_accueil: ['Home', 'Start', 'Início'], n_carte: ['Menu', 'Karte', 'Ementa'], n_lieu: ['The place', 'Das Lokal', 'O espaço'], n_resa: ['Book', 'Reservieren', 'Reservar'], n_venir: ['Visit', 'Anfahrt', 'Visitar'], n_cmd: ['Order', 'Bestellung', 'Encomenda'],
  h1: ['The Conero coast, by the slice.', 'Die Conero-Küste, im Stück.', 'A costa do Conero, à fatia.'], intro: ['Twenty-five pizzas on the slate counter, rue des Bains. Slices start at €2.50.', 'Fünfundzwanzig Pizzen auf der Schiefertheke, rue des Bains. Das Stück ab 2,50 €.', 'Vinte e cinco pizzas no balcão de ardósia, rue des Bains. A fatia desde 2,50 €.'], b_cmd: ['Order', 'Bestellen', 'Encomendar'], b_resa1: ['Book a table', 'Tisch reservieren', 'Reservar mesa'],
  h_coupe: ['You do the cutting.', 'Jetzt schneiden Sie.', 'Agora corta você.'], p_coupe: ['“Al taglio” means “by the cut”. Grab the wheel and run it through the pizza.', '„Al taglio“ heißt „am Stück geschnitten“. Nehmen Sie den Pizzaroller und fahren Sie durch die Pizza.', '«Al taglio» quer dizer «ao corte». Pegue no cortador e atravesse a pizza.'],
  c1: ['pizzas on the menu', 'Pizzen auf der Karte', 'pizzas na ementa'], c2: ['a slice, to start with', 'das Stück, zum Einstieg', 'a fatia, para começar'], c3n: ['7 days', '7 Tage', '7 dias'], c3: ['a week', 'die Woche geöffnet', 'por semana'], c4: ['on Friday and Saturday nights', 'morgens, freitags und samstags', 'da manhã, à sexta e ao sábado'],
  h_comptoir: ['On the counter', 'An der Theke', 'No balcão'], b_photos: ['All the photos', 'Alle Fotos', 'Todas as fotos'], h_sept: ['Seven pizzas are named after the coast.', 'Sieben Pizzen tragen einen Namen der Küste.', 'Sete pizzas têm um nome da costa.'], b_conero: ['Follow the coast', 'Der Küste folgen', 'Seguir a costa'],
  h_avis: ['Tried it?', 'Schon probiert?', 'Já provou?'], p_avis: ['Your photo helps people still hesitating at the window.', 'Ihr Foto hilft allen, die noch vor dem Fenster überlegen.', 'A sua foto ajuda quem ainda hesita diante da montra.'], b_avis: ['Leave a Google review', 'Auf Google bewerten', 'Deixar opinião no Google'],
  h_carte: ['The menu', 'Die Karte', 'A ementa'], r_trio: ['Three-flavour maxi', 'Maxi mit drei Sorten', 'Maxi de três sabores'], b_hasard: ['Choose for me', 'Wählen Sie für mich', 'Escolha por mim'], f_cherche: ['Search a pizza or an ingredient', 'Pizza oder Zutat suchen', 'Procurar pizza ou ingrediente'],
  mention: ['All our dough contains gluten. If you have a severe allergy, call us before ordering. The small pictures on the menu are illustrations based on the recipes.', 'Jeder Teig enthält Gluten. Bei schwerer Allergie bitte vorher anrufen. Die kleinen Bilder der Karte sind Illustrationen nach den Rezepten.', 'Todas as massas contêm glúten. Em caso de alergia grave, ligue antes de encomendar. As miniaturas da ementa são ilustrações feitas a partir das receitas.'],
  h_conero: ['One coast, seven pizzas.', 'Eine Küste, sieben Pizzen.', 'Uma costa, sete pizzas.'], p_conero: ['Monte Conero drops into the Adriatic just south of Ancona. It is painted at the top of our menu, and its villages gave their names to seven recipes.', 'Der Monte Conero fällt südlich von Ancona in die Adria. Er ist oben auf unsere Karte gemalt, und seine Dörfer gaben sieben Rezepten ihren Namen.', 'O monte Conero cai no Adriático a sul de Ancona. Está pintado no topo da nossa ementa, e as suas aldeias deram nome a sete receitas.'],
  h_lieu: ['Make night fall.', 'Lassen Sie es Nacht werden.', 'Faça cair a noite.'], p_lieu: ['Slide across the photo: the same window at noon and at three in the morning.', 'Schieben Sie über das Foto: dasselbe Fenster mittags und um drei Uhr morgens.', 'Deslize sobre a foto: a mesma montra, ao meio-dia e às três da manhã.'], h_gal: ['It’s all on the board already.', 'Alles liegt schon auf dem Brett.', 'Já está tudo na tábua.'],
  h_commande: ['Your order', 'Ihre Bestellung', 'A sua encomenda'], vide: ['It’s empty for now. Choose your pizzas on the menu and they will show up here.', 'Noch ist sie leer. Wählen Sie Ihre Pizzen auf der Karte, sie erscheinen dann hier.', 'Por agora está vazia. Escolha as pizzas na ementa e elas aparecem aqui.'], b_voir_carte: ['See the menu', 'Zur Karte', 'Ver a ementa'], total: ['Total', 'Summe', 'Total'], b_encore: ['Add another pizza', 'Noch eine Pizza', 'Juntar outra pizza'],
  l_mode: ['How would you like it?', 'Wie möchten Sie sie?', 'Como prefere?'], l_adresse: ['Delivery address', 'Lieferadresse', 'Morada de entrega'], l_quand: ['When for?', 'Für wann?', 'Para quando?'], l_jour: ['Day', 'Tag', 'Dia'], l_heure: ['Time', 'Uhrzeit', 'Hora'], l_nom: ['Your first name', 'Ihr Vorname', 'O seu nome'], l_note: ['A note for the kitchen (optional)', 'Hinweis für die Küche (optional)', 'Uma nota para a cozinha (opcional)'], l_paie: ['How will you pay?', 'Wie zahlen Sie?', 'Como paga?'],
  b_sms: ['Order by text', 'Per SMS bestellen', 'Encomendar por SMS'], p_sms: ['Your phone opens a ready-written text, in French for the kitchen. You send it, the restaurant replies.', 'Ihr Handy öffnet eine fertige SMS, auf Französisch für die Küche. Sie senden sie ab, das Restaurant antwortet.', 'O telemóvel abre um SMS já escrito, em francês para a cozinha. Envia, e o restaurante responde.'], b_ticket: ['Read the message', 'Nachricht lesen', 'Ler a mensagem'],
  h_resa: ['Book a table', 'Tisch reservieren', 'Reservar mesa'], q_p: ['How many people?', 'Wie viele Personen?', 'Quantas pessoas?'], q_j: ['Which day?', 'An welchem Tag?', 'Que dia?'], q_h: ['What time?', 'Um wie viel Uhr?', 'A que horas?'], l_nom_r: ['Your name', 'Ihr Name', 'O seu nome'], b_resa: ['Request the table by text', 'Tisch per SMS anfragen', 'Pedir a mesa por SMS'], p_resa: ['The table is yours once the restaurant says yes.', 'Der Tisch gehört Ihnen, sobald das Restaurant zusagt.', 'A mesa é sua quando o restaurante responder que sim.'],
  ville: ['L-1212 Luxembourg, Upper Town', 'L-1212 Luxemburg, Oberstadt', 'L-1212 Luxemburgo, Cidade Alta'], plans: ['Apple Maps', 'Apple Karten', 'Mapas'], h_heures: ['Opening hours', 'Öffnungszeiten', 'Horário'], b_copier: ['Copy the address', 'Adresse kopieren', 'Copiar a morada'], b_lieu: ['See the place, day and night', 'Das Lokal bei Tag und Nacht', 'Ver o espaço, de dia e de noite'],
  h_ecrire: ['Write to us', 'Schreiben Sie uns', 'Escreva-nos'], p_ecrire: ['A large table, an allergy question, something you left behind. For an answer right away, call.', 'Eine große Runde, eine Frage zu Allergenen, etwas vergessen. Für eine sofortige Antwort rufen Sie an.', 'Uma mesa grande, uma dúvida sobre alergénios, um objeto esquecido. Para uma resposta imediata, ligue.'], f_nom: ['Your name', 'Ihr Name', 'O seu nome'], f_joindre: ['Phone or email', 'Telefon oder E-Mail', 'Telefone ou e-mail'], f_message: ['Your message', 'Ihre Nachricht', 'A sua mensagem'], b_envoyer: ['Send', 'Senden', 'Enviar'], b_sms2: ['Send as a text', 'Per SMS senden', 'Enviar por SMS'], credit: ['Website by', 'Website von', 'Site feito por']
};
/* textes fabriqués par le script : fr, en, de, pt */
const TX = {
  pas_part: ['Entière ou maxi seulement', 'Whole or maxi only', 'Nur ganz oder Maxi', 'Só inteira ou maxi'],
  aj_part: ['Ajouter la part', 'Add a slice', 'Ein Stück dazu', 'Adicionar a fatia'],
  aj_normale: ['Ajouter l’entière', 'Add a whole one', 'Ganze Pizza dazu', 'Adicionar a inteira'],
  aj_maxi: ['Ajouter la maxi', 'Add a maxi', 'Maxi dazu', 'Adicionar a maxi'],
  avec: ['avec', 'with', 'mit', 'com'],
  sans: ['sans', 'without', 'ohne', 'sem'],
  t_pers: ['Personnes', 'People', 'Personen', 'Pessoas'],
  t_veg: ['Sans viande ni poisson', 'No meat or fish', 'Ohne Fleisch und Fisch', 'Sem carne nem peixe'],
  b_autre: ['Une autre idée', 'Another idea', 'Andere Idee', 'Outra ideia'],
  f_ph: ['Truffe, chèvre, saumon…', 'Truffle, goat cheese, salmon…', 'Trüffel, Ziegenkäse, Lachs…', 'Trufa, queijo de cabra, salmão…'],
  f_evite: ['Je ne veux pas de', 'I avoid', 'Ohne', 'Sem'],
  f_gluten: ['Toutes les pâtes contiennent du gluten. Allergie sévère : appelez-nous avant de commander.', 'All our dough contains gluten. Severe allergy: call us before ordering.', 'Jeder Teig enthält Gluten. Bei schwerer Allergie bitte vorher anrufen.', 'Todas as massas contêm glúten. Alergia grave: ligue antes de encomendar.'],
  fermer: ['Fermer', 'Close', 'Schließen', 'Fechar'],
  emporter: ['À emporter', 'Takeaway', 'Zum Mitnehmen', 'Para levar'],
  place: ['Sur place', 'Eat in', 'Hier essen', 'Comer cá'],
  livraison: ['En livraison', 'Delivery', 'Lieferung', 'Entrega'],
  comptoir: ['Au comptoir', 'At the counter', 'An der Theke', 'No balcão'],
  lien: ['Par lien sécurisé', 'By secure link', 'Per sicherem Link', 'Por link seguro'],
  p_lien: ['Le restaurant vous envoie le lien par SMS avec sa confirmation.', 'The restaurant texts you the link with its confirmation.', 'Das Restaurant schickt den Link per SMS mit der Bestätigung.', 'O restaurante envia o link por SMS com a confirmação.'],
  b_cticket: ['Copier le message', 'Copy the message', 'Nachricht kopieren', 'Copiar a mensagem'],
  copie: ['Copié', 'Copied', 'Kopiert', 'Copiado'],
  m_trois: ['Trois goûts', 'Three flavours', 'Drei Sorten', 'Três sabores'],
  toutes: ['Toutes', 'All', 'Alle', 'Todas'],
  rosse: ['À la tomate', 'With tomato', 'Mit Tomate', 'Com tomate'],
  bianche: ['Sans tomate', 'No tomato', 'Ohne Tomate', 'Sem tomate'],
  veg: ['Sans viande ni poisson', 'No meat or fish', 'Ohne Fleisch und Fisch', 'Sem carne nem peixe'],
  mer: ['De la mer', 'From the sea', 'Aus dem Meer', 'Do mar'],
  aucune: ['Aucune pizza ne correspond.', 'No pizza matches.', 'Keine Pizza passt.', 'Nenhuma pizza corresponde.'],
  effacer: ['Tout effacer', 'Clear all', 'Alles löschen', 'Limpar tudo'],
  choisir: ['Choisir', 'Choose', 'Wählen', 'Escolher'],
  ajouter: ['Ajouter', 'Add', 'Hinzufügen', 'Adicionar'],
  retirer: ['Retirer', 'Remove', 'Entfernen', 'Retirar'],
  asap: ['Dès que possible', 'As soon as possible', 'So bald wie möglich', 'Logo que possível'],
  nuit: ['Cette nuit', 'Tonight', 'Heute Nacht', 'Esta noite'],
  auj: ['Aujourd’hui', 'Today', 'Heute', 'Hoje'],
  demain: ['Demain', 'Tomorrow', 'Morgen', 'Amanhã'],
  prix_en: { part: ['La part', 'Slice', 'Stück', 'Fatia'], normale: ['Entière', 'Whole', 'Ganz', 'Inteira'], maxi: ['Maxi', 'Maxi', 'Maxi', 'Maxi'] },
  allerg: ['Allergènes', 'Allergens', 'Allergene', 'Alergénios'],
  manque_nom: ['Il manque votre prénom : le restaurant s’en sert pour appeler votre commande.', 'Please add your first name: the restaurant uses it to call your order.', 'Bitte Ihren Vornamen angeben, damit die Bestellung aufgerufen werden kann.', 'Falta o seu nome: o restaurante usa-o para chamar a encomenda.'],
  manque_adr: ['Il manque l’adresse de livraison.', 'Please add the delivery address.', 'Bitte die Lieferadresse angeben.', 'Falta a morada de entrega.'],
  manque_nom_r: ['Il manque votre nom.', 'Please add your name.', 'Bitte Ihren Namen angeben.', 'Falta o seu nome.'],
  env_t: ['Il reste à appuyer sur envoyer.', 'Now press send.', 'Jetzt noch auf Senden tippen.', 'Falta carregar em enviar.'],
  env_p: ['Le SMS est prêt dans votre téléphone. La commande est prise en compte quand le restaurant vous répond.', 'The text is ready on your phone. Your order counts once the restaurant replies.', 'Die SMS liegt bereit. Die Bestellung gilt, sobald das Restaurant antwortet.', 'O SMS está pronto. A encomenda conta quando o restaurante responder.'],
  env_re: ['Rouvrir le SMS', 'Open the text again', 'SMS erneut öffnen', 'Reabrir o SMS'],
  env_mod: ['Modifier la commande', 'Change the order', 'Bestellung ändern', 'Alterar a encomenda'],
  qr_t: ['Terminez sur votre téléphone', 'Finish on your phone', 'Am Handy abschließen', 'Termine no telemóvel'],
  qr_p: ['Visez ce code avec l’appareil photo : le SMS s’ouvre déjà écrit. Il reste à l’envoyer.', 'Point your camera at this code: the text opens ready-written. Just send it.', 'Code mit der Kamera scannen: Die SMS öffnet sich fertig geschrieben. Nur noch senden.', 'Aponte a câmara para este código: o SMS abre já escrito. Basta enviar.'],
  qr_ouvrir: ['Ouvrir un SMS ici', 'Open a text here', 'SMS hier öffnen', 'Abrir um SMS aqui'],
  c_t: ['On est combien ?', 'How many are we?', 'Wie viele sind wir?', 'Quantos somos?'],
  c_faim: ['Et on a faim ?', 'And how hungry?', 'Und der Hunger?', 'E a fome?'],
  c_1: ['Un peu', 'A little', 'Ein bisschen', 'Pouca'],
  c_2: ['Normal', 'Normal', 'Normal', 'Normal'],
  c_3: ['Très', 'Very', 'Groß', 'Muita'],
  la: { part: ['La part', 'A slice', 'Ein Stück', 'A fatia'], normale: ['La pizza entière', 'A whole pizza', 'Die ganze Pizza', 'A pizza inteira'], maxi: ['La maxi, huit parts', 'The maxi, eight slices', 'Die Maxi, acht Stücke', 'A maxi, oito fatias'], trois: ['La maxi trois goûts', 'The three-flavour maxi', 'Die Maxi mit drei Sorten', 'A maxi de três sabores'] },
  u: { part: ['la part', 'slice', 'Stück', 'fatia'], normale: ['entière', 'whole', 'ganz', 'inteira'], maxi: ['maxi', 'maxi', 'Maxi', 'maxi'] },
  des: ['dès', 'from', 'ab', 'desde'], allergies: ['Allergies', 'Allergies', 'Allergien', 'Alergias'], al_t: ['Je ne veux pas de…', 'Leave out…', 'Ohne…', 'Sem…'], al_p: ['Touchez ce que vous évitez. La carte se met à jour.', 'Tap what you avoid. The menu updates.', 'Tippen Sie an, was Sie meiden. Die Karte passt sich an.', 'Toque no que evita. A ementa atualiza-se.'], al_glu: ['Toutes les pâtes contiennent du gluten. Allergie sévère : appelez-nous avant de commander.', 'All our dough contains gluten. Severe allergy: call us before ordering.', 'Jeder Teig enthält Gluten. Bei schwerer Allergie bitte vorher anrufen.', 'Todas as massas contêm glúten. Alergia grave: ligue antes de encomendar.'],
  tr_t: ['Votre maxi trois goûts', 'Your three-flavour maxi', 'Ihre Maxi mit drei Sorten', 'A sua maxi de três sabores'], tr_p: ['Choisissez trois pizzas dans la liste.', 'Choose three pizzas from the list.', 'Wählen Sie drei Pizzen aus der Liste.', 'Escolha três pizzas da lista.'], tr_n: [n => n === 1 ? 'Encore un goût' : `Encore ${n === 3 ? 'trois' : 'deux'} goûts`, n => n === 1 ? 'One more flavour' : `${n === 3 ? 'Three' : 'Two'} more flavours`, n => n === 1 ? 'Noch eine Sorte' : `Noch ${n === 3 ? 'drei' : 'zwei'} Sorten`, n => n === 1 ? 'Falta um sabor' : `Faltam ${n === 3 ? 'três' : 'dois'} sabores`],
  b_ajc: ['Ajouter à ma commande', 'Add to my order', 'Zur Bestellung', 'Juntar à encomenda'], voir_cmd: ['Voir la commande', 'See the order', 'Zur Bestellung', 'Ver a encomenda'], valider: ['Valider la commande', 'Check out', 'Bestellung abschließen', 'Finalizar a encomenda'], rec_vide: ['Touchez une pizza pour commencer.', 'Tap a pizza to start.', 'Tippen Sie auf eine Pizza.', 'Toque numa pizza para começar.'], n_cmd2: ['Commande', 'Order', 'Bestellung', 'Encomenda'],
  midi: ['Le midi', 'Lunch', 'Mittags', 'Almoço'], jour: ['En journée', 'Daytime', 'Tagsüber', 'Durante o dia'], soir: ['Le soir', 'Evening', 'Abends', 'À noite'], moitie: ['Au comptoir, moitié Numana, moitié Evandro', 'On the counter, half Numana, half Evandro', 'An der Theke, halb Numana, halb Evandro', 'No balcão, metade Numana, metade Evandro'], moitie2: ['Au comptoir, moitié Mortadella, moitié Parma', 'On the counter, half Mortadella, half Parma', 'An der Theke, halb Mortadella, halb Parma', 'No balcão, metade Mortadella, metade Parma'], seule: ['La vraie, photographiée sur place', 'The real one, photographed on site', 'Die echte, vor Ort fotografiert', 'A verdadeira, fotografada no local'], tel12: ['Plus de douze ? Appelez-nous.', 'More than twelve? Call us.', 'Mehr als zwölf? Rufen Sie uns an.', 'Mais de doze? Ligue-nos.'],
  resa_ph: [(p, j, h) => `Une table pour ${p}, ${j} à ${h}.`, (p, j, h) => `A table for ${p}, ${j} at ${h}.`, (p, j, h) => `Ein Tisch für ${p}, ${j} um ${h}.`, (p, j, h) => `Uma mesa para ${p}, ${j} às ${h}.`],
  couper: ['Couper', 'Cut', 'Schneiden', 'Cortar'], entiere2: ['Une pizza entière', 'A whole pizza again', 'Wieder eine ganze Pizza', 'Outra pizza inteira'], cp: [['pizza entière, moitié Mortadella, moitié Parma', 'moitiés. Encore !', 'morceaux. Encore !', p => `parts à ${p}. Touchez-en une.`], ['whole pizza, half Mortadella, half Parma', 'halves. Again!', 'pieces. Again!', p => `slices at ${p} each. Tap one.`], ['ganze Pizza, halb Mortadella, halb Parma', 'Hälften. Noch einmal!', 'Teile. Noch einmal!', p => `Stücke zu ${p}. Tippen Sie eines an.`], ['pizza inteira, metade Mortadella, metade Parma', 'metades. Outra vez!', 'pedaços. Outra vez!', p => `fatias a ${p}. Toque numa.`]],
  h_formats: ['Choisissez votre taille', 'Pick your size', 'Wählen Sie Ihre Größe', 'Escolha o tamanho'],
  la_pizza: ['La pizza', 'The pizza', 'Die Pizza', 'A pizza'], voir_cote: ['Voir sur la côte', 'See it on the coast', 'An der Küste zeigen', 'Ver na costa'], une_autre: ['Une autre', 'Another one', 'Eine andere', 'Outra'], plan_c: ['Plan illustré de la côte du Conero', 'Illustrated map of the Conero coast', 'Illustrierte Karte der Conero-Küste', 'Mapa ilustrado da costa do Conero'],
  il_manque: ['Il manque votre message, votre nom ou un moyen de vous joindre.', 'Please add your message, your name and a way to reach you.', 'Bitte Nachricht, Namen und Kontakt angeben.', 'Falta a mensagem, o nome ou um contacto.'], apercu: ['Ceci est un aperçu : le message n’est pas parti. Une fois le site en ligne, il arrivera par e-mail.', 'This is a preview: nothing was sent. Once the site is live, messages arrive by email.', 'Dies ist eine Vorschau: Es wurde nichts gesendet. Online kommen Nachrichten per E-Mail an.', 'Isto é uma pré-visualização: nada foi enviado. Com o site online, as mensagens chegam por e-mail.'], envoi: ['Envoi…', 'Sending…', 'Wird gesendet…', 'A enviar…'], envoye_m: ['Message envoyé. Nous vous répondons dès que possible.', 'Message sent. We will reply as soon as we can.', 'Nachricht gesendet. Wir antworten so bald wie möglich.', 'Mensagem enviada. Respondemos logo que possível.'], rate_m: ['Le message n’est pas parti. Envoyez-le par SMS ou appelez-nous.', 'Your message was not sent. Text or call us.', 'Die Nachricht wurde nicht gesendet. Schreiben Sie eine SMS oder rufen Sie an.', 'A mensagem não foi enviada. Envie um SMS ou ligue-nos.'],
  titres: { accueil: ['Al Taglio, la côte du Conero à la part', 'Al Taglio, the Conero coast by the slice', 'Al Taglio, die Conero-Küste im Stück', 'Al Taglio, a costa do Conero à fatia'], carte: ['La carte', 'Menu', 'Speisekarte', 'Ementa'], commande: ['Votre commande', 'Your order', 'Ihre Bestellung', 'A sua encomenda'], reserver: ['Réserver une table', 'Book a table', 'Tisch reservieren', 'Reservar mesa'], conero: ['Le Conero', 'Conero', 'Der Conero', 'O Conero'], lieu: ['Le lieu', 'The place', 'Das Lokal', 'O espaço'], venir: ['Horaires et adresse', 'Hours and address', 'Öffnungszeiten und Adresse', 'Horário e morada'] }
};
const FRANCAIS = {}; $$('[data-t]').forEach(e => FRANCAIS[e.dataset.t] = e.textContent);
const T = k => TX[k] ? tr(TX[k]) : LANGUE === 'fr' ? FRANCAIS[k] : TR[k][LANGUES.indexOf(LANGUE) - 1];
const P = id => CARTE.find(p => p.id === id), img = id => IMG('pizzas/' + id), $S = s => `<svg class="i"><use href="#i-${s}"/></svg>`, bor = (x, a, b) => Math.min(b, Math.max(a, x));
const POLI = { fr: n => n === 1 ? '1 personne' : n + NB + 'personnes', en: n => n === 1 ? '1 person' : n + ' people', de: n => n === 1 ? '1 Person' : n + ' Personen', pt: n => n === 1 ? '1 pessoa' : n + ' pessoas' };
/* sept pizzas portent le nom d'un lieu de la côte du Conero */
const COTE = {
  anconetana: ['« D’Ancône », la capitale des Marches et son grand port.', '“From Ancona”, the capital of the Marche and its great port.', '„Aus Ancona“, der Hauptstadt der Marken mit ihrem großen Hafen.', '«De Ancona», capital das Marcas e do seu grande porto.'],
  'monte-conero': ['572 mètres de forêt qui tombent droit dans l’Adriatique.', '572 metres of forest falling straight into the Adriatic.', '572 Meter Wald, die steil in die Adria abfallen.', '572 metros de floresta a cair a pique no Adriático.'],
  'due-sorelle': ['« Les deux sœurs », deux rochers blancs côte à côte dans l’eau.', '“The two sisters”, two white rocks side by side in the sea.', '„Die zwei Schwestern“, zwei weiße Felsen im Meer.', '«As duas irmãs», dois rochedos brancos lado a lado no mar.'],
  sirolo: ['Un village perché sur la falaise, face à l’Adriatique.', 'A village perched on the cliff above the Adriatic.', 'Ein Dorf auf der Klippe über der Adria.', 'Uma aldeia no alto da falésia, sobre o Adriático.'],
  numana: ['Un petit port et des plages, au pied du mont Conero.', 'A small harbour and beaches below Monte Conero.', 'Ein kleiner Hafen und Strände am Fuß des Monte Conero.', 'Um pequeno porto e praias aos pés do Monte Conero.'],
  castelfidardo: ['La ville de l’accordéon, sur une colline près de la mer.', 'The accordion town, on a hill near the sea.', 'Die Stadt des Akkordeons, auf einem Hügel nahe am Meer.', 'A cidade do acordeão, numa colina perto do mar.'],
  loreto: ['Une colline et sa basilique, au bout de la côte.', 'A hill and its basilica, at the end of the coast.', 'Ein Hügel mit Basilika am Ende der Küste.', 'Uma colina e a sua basílica, no fim da costa.']
};
/* les vraies photos prises au restaurant : image, cadrage, légende */
const VRAI = { numana: [IMG('photos/numana'), '60% 78%', 'moitie'], evandro: [IMG('photos/numana'), '40% 12%', 'moitie'], mortadella: [IMG('photos/comptoir-detail'), '30% 20%', 'moitie2'], parma: [IMG('photos/comptoir-detail'), '80% 80%', 'moitie2'], tonno: [IMG('photos/tonno'), '50% 60%', 'seule'] };
const AU_COMPTOIR = [['numana', 'evandro'], ['mortadella', 'parma'], ['tonno']];
/* un secteur de pizza : image masquée entre deux angles */
const sec = (src, a, n, extra = '') => `<img class="sec" src="${src}" alt="" width="520" height="520" style="--a:${a}deg;--n:${n}deg;${extra}">`;
const disque = x => x.k === 'trois' ? x.ids.map((d, i) => sec(img(d), i * 120, 120)).join('') : x.k === 'part' ? sec(img(x.ids[0]), -22.5, 45, 'transform:translateY(34%) scale(1.6);') : `<img src="${img(x.ids[0])}" alt="" width="520" height="520">`;
const pas = (q, attr, nom) => `<div class="pas" ${attr}><button type="button" data-d="-1" aria-label="${T('retirer')} ${esc(nom)}">${$S('moins')}</button><output>${q}</output><button type="button" data-d="1" aria-label="${T('ajouter')} ${esc(nom)}">${$S('plus')}</button></div>`;
const croix = () => `<button class="x" data-x aria-label="${T('fermer')}">${$S('croix')}</button>`;

/* ---------- les pages, chacune à sa vraie adresse ---------- */
const PAGES = { accueil: 'index.html', carte: 'carte.html', conero: 'conero.html', lieu: 'lieu.html', commande: 'commande.html', reserver: 'reserver.html', venir: 'venir.html' }, PARENT = { conero: 'accueil', lieu: 'venir' }, hauteur = {};
const enLigne = /^https?:$/.test(location.protocol) && !APERCU; let page = $('[data-page].active').dataset.page;
const titrer = () => { document.title = tr(TX.titres[page]) + (page === 'accueil' ? '' : ' | Al Taglio Luxembourg'); };
const depuisAdresse = () => enLigne ? Object.keys(PAGES).find(k => location.pathname.endsWith('/' + PAGES[k]) || location.pathname.endsWith('/' + k)) || 'accueil' : PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'accueil';
function montrer(p, focus, apres) {
  const f = () => {
    if (p !== page) hauteur[page] = scrollY; page = p; $$('[data-page]').forEach(s => s.classList.toggle('active', s.dataset.page === p));
    $$('.menu a,.commande-haut').forEach(a => a.dataset.aller === p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $$('.onglets a').forEach(a => a.dataset.aller === (PARENT[p] || p) ? a.setAttribute('aria-current', p === a.dataset.aller ? 'page' : 'true') : a.removeAttribute('aria-current'));
    scrollTo({ top: p === 'carte' ? hauteur.carte || 0 : 0, behavior: 'instant' }); if (focus || !enLigne) titrer(); cacherMot(); if (p === 'commande') peindreQuand(); for (const f of [cmd, resa]) f.elements.nom.value ||= memoire.lire('nom') || ''; mesurer(); if (focus) $('[data-page].active h1').focus({ preventScroll: true });
  };
  if (document.startViewTransition && focus && !calme()) { const v = document.startViewTransition(f); v.ready.catch(() => { }); v.finished.catch(() => { }); v.updateCallbackDone.then(() => apres?.(), () => { }); } else { f(); apres?.(); }
}
function aller(p, apres) {
  $$('dialog[open]').forEach(d => d.close()); if (p === page) { apres ? apres() : scrollTo({ top: 0, behavior: calme() ? 'instant' : 'smooth' }); return; }
  try { history.pushState({ p }, '', enLigne ? PAGES[p] : '#' + p); } catch { } montrer(p, true, apres);
}
document.addEventListener('click', e => { const a = e.target.closest?.('[data-aller]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); aller(a.dataset.aller); });
addEventListener('popstate', e => { if (!e.state && location.hash === '#contenu') return; $$('dialog[open]').forEach(d => d.close()); const p = depuisAdresse(); if (p !== page) montrer(p, true); });
try { history.scrollRestoration = 'manual'; } catch { }

/* ---------- la commande ---------- */
let boite = (memoire.lire('boite') || []).filter(x => x && x.q > 0 && x.ids?.every(P) && ['part', 'normale', 'maxi', 'trois'].includes(x.k)), format = 'part';
const cle = (k, ids) => k + ':' + ids.join('+'), prix1 = x => x.k === 'trois' ? PRIX_TROIS_GOUTS : P(x.ids[0])[x.k], total = () => boite.reduce((s, x) => s + prix1(x) * x.q, 0), nb = () => boite.reduce((s, x) => s + x.q, 0), combien = id => boite.filter(x => x.ids.includes(id)).reduce((s, x) => s + x.q, 0);
const nomLigne = x => x.k === 'trois' ? T('r_trio') : P(x.ids[0]).nom, detail = x => x.k === 'trois' ? x.ids.map(d => P(d).nom).join(', ') : tr(TX.prix_en[x.k]);
function mettre(k, ids, d) {
  const c = cle(k, ids); let x = boite.find(y => cle(y.k, y.ids) === c); if (!x) { if (d < 0) return; x = { k, ids, q: 0 }; boite.push(x); } x.q = Math.min(40, x.q + d); if (x.q < 1) boite = boite.filter(y => y !== x);
  memoire.ecrire('boite', boite); envoye = false; peindreCommande();
}
function peindreCommande() {
  const n = nb(), t = euro(total()); $('[data-vide]').hidden = n > 0; $('[data-commande]').hidden = !n || envoye; $('[data-envoye]').hidden = !envoye || !n;
  $('[data-lignes]').innerHTML = boite.map((x, i) => `<li><span class="mini-d">${disque(x)}</span><div><b>${nomLigne(x)}</b><span>${detail(x)}</span></div>${pas(x.q, `data-l="${i}"`, nomLigne(x))}<strong>${euro(prix1(x) * x.q)}</strong></li>`).join('');
  $$('[data-total],[data-total2]').forEach(e => e.textContent = t); $$('[data-nb]').forEach(e => { e.hidden = !n; e.textContent = n; });
  const o = $('.o-cmd'); o.classList.toggle('plein', n > 0); $('[data-o-cmd]').innerHTML = n ? `<span class="sr">${T('n_cmd2')} : </span>${t}` : T('n_cmd2');
  $('[data-recap]').innerHTML = `<h2 id="h-recap">${T('h_commande')}</h2>` + (n ? `<ul class="lignes">${boite.map((x, i) => `<li><div><b>${nomLigne(x)}</b><span>${detail(x)}</span></div>${pas(x.q, `data-l="${i}"`, nomLigne(x))}<strong>${euro(prix1(x) * x.q)}</strong></li>`).join('')}</ul><p class="total"><span>${T('total')}</span><strong>${t}</strong></p><a class="btn rouge grand" href="commande.html" data-aller="commande">${T('valider')}</a>` : `<p>${T('rec_vide')}</p>`);
  $$('[data-liste] [data-voir]').forEach(majLigne); peindreTicket(); peindreRefaire();
}
const surLigne = (e, z) => { const b = e.target.closest('[data-d]'); if (!b) return; const i = +b.closest('[data-l]').dataset.l, d = b.dataset.d, x = boite[i]; mettre(x.k, x.ids, +d); ($(`[data-l="${i}"] [data-d="${d}"]`, z) || $('button,a', z))?.focus({ preventScroll: true }); };
$('[data-lignes]').addEventListener('click', e => surLigne(e, $('[data-lignes]'))); $('[data-recap]').addEventListener('click', e => surLigne(e, $('[data-recap]')));
/* un mot de confirmation après chaque ajout */
let minuteur = 0; const cacherMot = () => { $('[data-mot]').hidden = true; clearTimeout(minuteur); };
function dire(t) { const m = $('[data-mot]'); m.innerHTML = `<span>${$S('ok')}${esc(t)}</span><a href="commande.html" data-aller="commande">${T('voir_cmd')}</a>`; m.hidden = false; clearTimeout(minuteur); minuteur = setTimeout(cacherMot, 5000); }

/* ---------- la carte ---------- */
const F = { q: '', envie: 'toutes', evite: new Set() }, plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ENVIES = { toutes: () => true, veg: vegetarienne, rosse: p => p.ing.includes('tomate'), bianche: p => !p.ing.includes('tomate'), mer: p => p.ing.some(k => ['anchois', 'thon', 'crevettes', 'saumon', 'mer'].includes(k)) };
const visibles = () => { const q = plat(F.q.trim()).split(/[\s,]+/).filter(Boolean); return CARTE.filter(p => { const t = plat([p.nom, ...LANGUES.map(l => nomsIng(p, l))].join(' ')); return ENVIES[F.envie](p) && !p.al.some(a => F.evite.has(a)) && q.every(m => t.includes(m) || (m.length > 3 && m.endsWith('s') && t.includes(m.slice(0, -1)))); }); };
const prixLigne = p => ['part', 'normale', 'maxi'].filter(k => p[k] != null).map(k => `<span><b>${euro(p[k])}</b> ${tr(TX.u[k])}</span>`).join('');
function peindreListe() {
  const V = visibles(); $('[data-liste]').innerHTML = V.map(p => `<li><button data-voir="${p.id}"><img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy"><span class="tx"><b class="nom">${p.nom}</b><span class="ing">${nomsIng(p)}</span><span class="px">${prixLigne(p)}</span></span><span class="plus"></span></button></li>`).join('');
  $$('[data-liste] [data-voir]').forEach(majLigne); const i = $('[data-indice]'), f = F.q || F.envie !== 'toutes' || F.evite.size; i.hidden = !f; i.innerHTML = f ? `${V.length ? { fr: `${V.length} pizza${V.length > 1 ? 's' : ''} sur 25`, en: `${V.length} of 25 pizzas`, de: `${V.length} von 25 Pizzen`, pt: `${V.length} de 25 pizzas` }[LANGUE] : T('aucune')} <button class="lien" data-effacer>${T('effacer')}</button>` : '';
}
function majLigne(b) { const n = combien(b.dataset.voir), s = $('.plus', b); s.classList.toggle('pris', n > 0); s.innerHTML = n ? n : $S('plus'); }
function peindreEnvies() { $('[data-envies]').innerHTML = `<button data-allergies aria-pressed="${F.evite.size > 0}" aria-haspopup="dialog">${$S('filtre')}${T('allergies')}${F.evite.size ? ' ' + F.evite.size : ''}</button>` + Object.keys(ENVIES).map(k => `<button data-e="${k}" aria-pressed="${F.envie === k}">${T(k)}</button>`).join(''); }
$('[data-cherche]').addEventListener('input', e => { F.q = e.target.value; peindreListe(); });
$('[data-envies]').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('allergies' in b.dataset) return ouvrirAllergies(); F.envie = b.dataset.e; const x = $('[data-envies]').scrollLeft; peindreEnvies(); $('[data-envies]').scrollLeft = x; $(`[data-e="${F.envie}"]`).focus({ preventScroll: true }); peindreListe(); };
const auHasard = () => { const V = visibles(), R = V.length > 1 ? V.filter(p => p.id !== Q.id) : V.length ? V : CARTE; voir(R[Math.floor(Math.random() * R.length)].id, true); };
$('[data-hasard]').onclick = auHasard;
$('[data-indice]').onclick = e => { if (!e.target.closest('[data-effacer]')) return; F.q = ''; F.envie = 'toutes'; F.evite.clear(); $('[data-cherche]').value = ''; peindreEnvies(); peindreListe(); };
document.addEventListener('click', e => { const b = e.target.closest?.('[data-voir]'); if (b) voir(b.dataset.voir); });

/* ---------- la fiche d'une pizza : tout se choisit ici ---------- */
const fiche = $('[data-fiche]'), Q = { id: null, k: 'part', q: 1 };
function voir(id, hasard) { Q.hasard = hasard; const p = P(id); Q.id = id; Q.q = 1; Q.k = p[format] == null ? 'normale' : format; peindreFiche(); if (!fiche.open) fiche.showModal(); $('.corps', fiche).scrollTop = 0; }
function peindreFiche() {
  const p = P(Q.id), v = VRAI[p.id];
  fiche.innerHTML = `${croix()}<div class="corps deux-f"><figure class="${v ? 'photo' : 'dessin'}">${v ? `<img src="${v[0]}" alt="" style="object-position:${v[1]}"><figcaption>${T(v[2])}</figcaption>` : `<img src="${img(p.id)}" alt="" width="520" height="520">`}</figure><div class="f-tx"><h2 id="fi-nom">${p.nom}</h2><p>${nomsIng(p)}.</p>${COTE[p.id] ? `<p class="cote-n">${tr(COTE[p.id])}</p>` : ''}${COTE[p.id] && page !== 'conero' ? `<button class="lien" data-cote="${p.id}">${T('voir_cote')}</button>` : ''}${Q.hasard ? `<button class="lien" data-encore>${$S('des')}${T('une_autre')}</button>` : ''}<p class="al">${T('allerg')} : ${p.al.map(a => tr(ALLERGENES[a])).join(', ')}</p><div class="formats" role="radiogroup" aria-label="${T('h_formats')}">${['part', 'normale', 'maxi'].map(k => p[k] == null ? `<p class="mini">${T('pas_part')}</p>` : `<label><input type="radio" name="fo" value="${k}" ${Q.k === k ? 'checked' : ''}><span>${tr(TX.prix_en[k])}<b>${euro(p[k])}</b></span></label>`).join('')}</div></div></div><div class="pied">${pas(Q.q, 'data-q', p.nom)}<button class="btn rouge grand" data-ok></button></div>`; majFiche();
}
const majFiche = () => { $('[data-ok]', fiche).innerHTML = `<span>${T('ajouter')}</span><strong>${euro(P(Q.id)[Q.k] * Q.q)}</strong>`; $('output', fiche).textContent = Q.q; $('[data-d="-1"]', fiche).disabled = Q.q < 2; };
fiche.addEventListener('change', e => { if (e.target.name === 'fo') { Q.k = format = e.target.value; majFiche(); } });
fiche.addEventListener('click', e => { const co = e.target.closest('[data-cote]'); if (co) { const id = co.dataset.cote; aller('conero', () => setTimeout(() => viser(id), 60)); return; } if (e.target.closest('[data-encore]')) { auHasard(); $('[data-encore]', fiche)?.focus(); return; } const d = e.target.closest('[data-d]'); if (d) { Q.q = bor(Q.q + +d.dataset.d, 1, 40); majFiche(); } if (e.target.closest('[data-ok]')) { const p = P(Q.id); mettre(Q.k, [Q.id], Q.q); fiche.close(); dire(`${Q.q} × ${p.nom}`); } });
document.addEventListener('click', e => { const d = e.target.closest?.('dialog.feuille'); if (d && (e.target === d || e.target.closest('[data-x]'))) d.close(); });

/* ---------- maxi trois goûts ---------- */
const dt = $('[data-dtrio]'); let trio = [];
function ouvrirTrio() { trio = []; dt.innerHTML = `${croix()}<div class="corps"><div class="t-tete"><span class="d-trio" data-t-disque></span><div><h2 id="tr-t">${T('tr_t')}</h2><p data-t-noms></p></div></div><ul class="choix-l">${CARTE.map(p => `<li><button data-g="${p.id}" aria-pressed="false"><img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy"><span class="tx"><b class="nom">${p.nom}</b><span class="ing">${nomsIng(p)}</span></span><span class="coche">${$S('ok')}</span></button></li>`).join('')}</ul></div><div class="pied"><button class="btn rouge grand" data-ok></button></div>`; majTrio(); dt.showModal(); $('.corps', dt).scrollTop = 0; }
function majTrio() {
  $('[data-t-disque]').innerHTML = [0, 1, 2].map(i => trio[i] ? sec(img(trio[i]), i * 120, 120) : `<i style="--a:${i * 120}deg">${''}</i>`).join(''); $('[data-t-noms]').textContent = trio.length ? trio.map(i => P(i).nom).join(', ') : T('tr_p');
  $$('[data-g]', dt).forEach(b => { const s = trio.includes(b.dataset.g); b.setAttribute('aria-pressed', s); b.disabled = !s && trio.length === 3; }); const o = $('[data-ok]', dt), r = 3 - trio.length; o.disabled = r > 0; o.innerHTML = `<span>${r ? tr(TX.tr_n)(r) : T('b_ajc')}</span><strong>${euro(PRIX_TROIS_GOUTS)}</strong>`;
}
dt.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { const g = b.dataset.g; trio = trio.includes(g) ? trio.filter(x => x !== g) : [...trio, g].slice(0, 3); majTrio(); } if (e.target.closest('[data-ok]')) { mettre('trois', [...trio], 1); dt.close(); dire(`1 × ${T('r_trio').toLowerCase()}`); } });
$('[data-ouvrir-trio]').onclick = ouvrirTrio;

/* ---------- on est combien ? la commande se compose toute seule ---------- */
/* une maxi fait huit parts ; les végétariens ont d'abord leur compte, le reste varie au maximum */
const da = $('[data-dtablee]'), hasardFixe = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const C = { n: 4, v: 0, f: 3, g: 1 }, melange = (L, g) => L.map((x, i) => [hasardFixe(g * 53 + i * 7.3 + x.n), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
function composer() {
  const parts = C.n * C.f, M = Math.floor(parts / 8), r = parts - M * 8, dispo = CARTE.filter(p => p.part != null), veg = melange(dispo.filter(vegetarienne), C.g), autres = melange(C.v ? dispo.filter(p => !vegetarienne(p)) : dispo, C.g + 9), L = []; let du = C.v * C.f, iv = 0, ia = 0;
  const goute = poids => { if (du > .01 || C.v >= C.n) { du -= poids; return veg[iv++ % veg.length].id; } return autres[ia++ % autres.length].id; };
  for (let i = 0; i < M; i++) L.push({ k: 'trois', ids: [goute(8 / 3), goute(8 / 3), goute(8 / 3)], q: 1 });
  for (let i = 0; i < r; i++) { const id = goute(1), x = L.find(y => y.k === 'part' && y.ids[0] === id); x ? x.q++ : L.push({ k: 'part', ids: [id], q: 1 }); }
  return { L, parts, prix: L.reduce((s, x) => s + prix1(x) * x.q, 0) };
}
function peindreTablee() {
  C.v = Math.min(C.v, C.n); const R = C.R = composer(), par = euro(Math.round(R.prix / C.n * 10) / 10), y = $('.corps', da)?.scrollTop || 0;
  da.innerHTML = `${croix()}<div class="corps"><h2 id="ta-t">${T('c_t')}</h2><div class="q en-ligne"><span>${T('t_pers')}</span>${pas(C.n, 'data-n="n"', T('t_pers'))}</div><div class="q en-ligne"><span>${T('t_veg')}</span>${pas(C.v, 'data-n="v"', T('t_veg'))}</div><div class="q"><span>${T('c_faim')}</span><div class="choix">${[[2, 'c_1'], [3, 'c_2'], [4, 'c_3']].map(([v, k]) => `<label><input type="radio" name="faim" value="${v}" ${C.f === v ? 'checked' : ''}><span>${T(k)}</span></label>`).join('')}</div></div><ul class="lignes propose">${R.L.map(x => `<li><span class="mini-d">${disque(x)}</span><div><b>${x.q > 1 ? x.q + ' × ' : ''}${nomLigne(x)}</b><span>${detail(x)}</span></div><strong>${euro(prix1(x) * x.q)}</strong></li>`).join('')}</ul><button class="lien" data-autre>${$S('des')}${T('b_autre')}</button><p class="total"><span>${{ fr: `${R.parts} parts, environ ${par} par personne`, en: `${R.parts} slices, about ${par} each`, de: `${R.parts} Stücke, rund ${par} pro Person`, pt: `${R.parts} fatias, cerca de ${par} por pessoa` }[LANGUE]}</span><strong>${euro(R.prix)}</strong></p></div><div class="pied"><button class="btn rouge grand" data-ok><span>${T('b_ajc')}</span></button></div>`; $('.corps', da).scrollTop = y;
}
$('[data-ouvrir-tablee]').onclick = () => { peindreTablee(); da.showModal(); $('.corps', da).scrollTop = 0; };
da.addEventListener('change', e => { if (e.target.name === 'faim') { C.f = +e.target.value; peindreTablee(); $('[name=faim]:checked', da).focus({ preventScroll: true }); } });
da.addEventListener('click', e => { const d = e.target.closest('[data-d]'); if (d) { const k = d.parentElement.dataset.n; C[k] = bor(C[k] + +d.dataset.d, k === 'n' ? 1 : 0, k === 'n' ? 40 : C.n); peindreTablee(); $(`[data-n=${k}] [data-d="${d.dataset.d}"]`, da).focus({ preventScroll: true }); } if (e.target.closest('[data-autre]')) { C.g++; peindreTablee(); $('[data-autre]', da).focus({ preventScroll: true }); } if (e.target.closest('[data-ok]')) { C.R.L.forEach(x => mettre(x.k, x.ids, x.q)); aller('commande'); } });

/* ---------- allergies ---------- */
const dg = $('[data-dallergies]');
function ouvrirAllergies() { peindreAllergies(); dg.showModal(); }
function peindreAllergies() { const n = visibles().length; dg.innerHTML = `${croix()}<div class="corps"><h2 id="al-t">${T('al_t')}</h2><p>${T('al_p')}</p><div class="puces larges" role="group">${[7, 8, 4, 2, 14, 3].map(a => `<button data-a="${a}" aria-pressed="${F.evite.has(a)}">${tr(ALLERGENES[a])}</button>`).join('')}</div><p class="mini">${T('al_glu')}</p></div><div class="pied"><button class="btn rouge grand" data-x>${{ fr: `Voir ${n} pizza${n > 1 ? 's' : ''}`, en: `See ${n} pizza${n === 1 ? '' : 's'}`, de: `${n} Pizz${n === 1 ? 'a' : 'en'} zeigen`, pt: `Ver ${n} pizza${n === 1 ? '' : 's'}` }[LANGUE]}</button></div>`; }
dg.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = +b.dataset.a; F.evite.has(a) ? F.evite.delete(a) : F.evite.add(a); peindreAllergies(); $(`[data-a="${a}"]`, dg).focus({ preventScroll: true }); peindreEnvies(); peindreListe(); });

/* ---------- jours et heures ---------- */
/* après minuit, on est encore sur le service de la veille */
const service = () => { const h = horloge(), v = etat(h).veille; return { t: v ? jourPlus(h, -1) : h, min: v ? h.min + 1440 : h.min }; };
const jourN = n => jourPlus(service().t, n), creneaux = (n, pas, avant, delai) => { const s = service(); return HORAIRES[jourN(n).js].flatMap(([d, f]) => { const L = []; for (let m = d; m <= f - avant; m += pas) if (n || m >= s.min + delai) L.push(m); return L; }); };
const nomDate = (n, l = LANGUE) => { const j = jourN(n), c = n - (etat().veille ? 1 : 0); if (c < 2) return T(c < 0 ? 'nuit' : c ? 'demain' : 'auj'); const s = new Intl.DateTimeFormat(LOCALE[l], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(j.a, j.m - 1, j.j))); return l === 'fr' ? s.replace(/ 1 /, ' 1er ') : s; };
const dateFr = n => { const j = jourN(n); return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(j.a, j.m - 1, j.j))).replace(/ 1 /, ' 1er '); };
/* dans le message, une heure après minuit ne doit laisser aucun doute sur la date */
const quandFr = (n, m) => { const h = heureL(m, 'fr'); if (m < 1440) return `${n ? dateFr(n) : 'aujourd’hui'} à ${h}`; return n ? `dans la nuit du ${dateFr(n)} au ${dateFr(n + 1)}, à ${h}` : `cette nuit à ${h}`; };
const heureL = (m, l = LANGUE) => heure(m, l) + (m >= 1440 + 60 && l !== 'en' ? ' ' + { fr: 'du matin', de: 'morgens', pt: 'da manhã' }[l] : '');
const cmd = $('[data-commande]'), S = { service: 'emporter', paie: 'comptoir' }; let envoye = false;
function peindreQuand() {
  const j = $('[data-jour]'), h = $('[data-h-cmd]'), jv = j.value, hv = h.value, e = etat(), vite = e.ouvert && e.reste >= REGLAGES.preparation, J = [0, 1, 2, 3, 4, 5, 6].filter(n => creneaux(n, 15, 15, REGLAGES.preparation).length || (!n && vite));
  j.innerHTML = J.map(n => `<option value="${n}">${nomDate(n)}</option>`).join(''); if (J.includes(+jv) && jv) j.value = jv; const n = +j.value, L = creneaux(n, 15, 15, REGLAGES.preparation);
  h.innerHTML = (n === 0 && vite ? `<option value="asap">${T('asap')}</option>` : '') + L.map(m => `<option value="${m}">${heureL(m)}</option>`).join(''); if ([...h.options].some(o => o.value === hv)) h.value = hv;
}
function peindreChoix() {
  const R = (nom, L, v) => L.map(k => `<label><input type="radio" name="${nom}" value="${k}" ${v === k ? 'checked' : ''}><span>${T(k)}</span></label>`).join('');
  $('[data-service]').innerHTML = R('service', ['emporter', 'place', ...(REGLAGES.livraison ? ['livraison'] : [])], S.service); $('[data-paie]').innerHTML = R('paie', ['comptoir', 'lien'], S.paie) + `<p class="mini" ${S.paie === 'lien' ? '' : 'hidden'}>${T('p_lien')}</p>`; $('[data-bloc-paie]').hidden = !REGLAGES.paiementLien; $('[data-champ-adresse]').hidden = S.service !== 'livraison';
}
/* le message part toujours en français : c'est la cuisine qui le lit */
function message() {
  const f = cmd.elements, FR = { part: q => q > 1 ? 'parts' : 'part', normale: q => q > 1 ? 'entières' : 'entière', maxi: q => q > 1 ? 'maxis' : 'maxi' }, h = f.heure.value, n = +f.jour.value || 0;
  return ['Bonjour Al Taglio, une commande :', ...boite.map(x => x.k === 'trois' ? `${x.q} x maxi 3 goûts : ${x.ids.map(d => P(d).nom).join(' / ')}` : `${x.q} ${FR[x.k](x.q)} ${P(x.ids[0]).nom}`), `Total carte : ${euro(total(), 'fr').replace(NB, ' ')}`, '', `${{ emporter: 'À emporter', place: 'Sur place', livraison: 'En livraison' }[S.service]}, ${h === 'asap' || !h ? 'dès que possible' : quandFr(n, +h)}`, S.service === 'livraison' ? 'Adresse : ' + f.adresse.value.trim() : null, REGLAGES.paiementLien ? 'Paiement : ' + (S.paie === 'lien' ? 'par lien, merci de me l’envoyer' : S.service === 'livraison' ? 'à la livraison' : 'au comptoir') : null, f.note.value.trim() ? 'Note : ' + f.note.value.trim() : null, 'Nom : ' + (f.nom.value.trim() || '…'), LANGUE !== 'fr' ? 'Langue du client : ' + { en: 'anglais', de: 'allemand', pt: 'portugais' }[LANGUE] : null].filter(x => x !== null).join('\n').replaceAll(NB, ' ');
}
const peindreTicket = () => { $('[data-ticket]').textContent = message(); $('[data-copier-ticket]').textContent = T('b_cticket'); };
cmd.addEventListener('input', e => { if (e.target.name === 'service') { S.service = e.target.value; $('[data-champ-adresse]').hidden = S.service !== 'livraison'; } if (e.target.name === 'paie') { S.paie = e.target.value; $('[data-paie] .mini').hidden = S.paie !== 'lien'; } if (e.target.name === 'jour') peindreQuand(); if (e.target.name === 'nom') { memoire.ecrire('nom', e.target.value); $('[data-alerte]').hidden = true; } peindreTicket(); });
const tactile = () => matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/i.test(navigator.userAgent);
cmd.onsubmit = e => {
  e.preventDefault(); peindreQuand(); const f = cmd.elements, al = $('[data-alerte]'), m = !f.nom.value.trim() ? ['nom', 'manque_nom'] : S.service === 'livraison' && !f.adresse.value.trim() ? ['adresse', 'manque_adr'] : null; al.hidden = !m; if (m) { al.textContent = T(m[1]); f[m[0]].focus(); return; }
  const txt = message(), fini = () => { envoye = true; peindreEnvoye(txt); peindreCommande(); scrollTo({ top: 0, behavior: 'instant' }); }; memoire.ecrire('derniere', boite); if (tactile()) { fini(); envoyerSms(txt); } else qr(txt, fini);
};
function peindreEnvoye(txt) { $('[data-envoye]').innerHTML = `<h2>${T('env_t')}</h2><p>${T('env_p')}</p><p class="gestes"><a class="btn rouge" href="${esc(sms(txt))}">${T('env_re')}</a>${REGLAGES.whatsapp ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${LIEU.tel.slice(1)}?text=${encodeURIComponent(txt)}">WhatsApp</a>` : ''}<a class="btn" href="${LIENS.tel}">${$S('tel')}${LIEU.telAffiche}</a></p><p class="gestes"><button class="lien" data-modifier>${T('env_mod')}</button><button class="lien" data-vider>${tr(['Vider la commande', 'Clear the order', 'Bestellung leeren', 'Esvaziar a encomenda'])}</button></p>`; }
$('[data-envoye]').onclick = e => { if (e.target.closest('[data-modifier]')) { envoye = false; peindreCommande(); } if (e.target.closest('[data-vider]')) { boite = []; envoye = false; memoire.ecrire('boite', boite); peindreCommande(); } };
$('[data-copier-ticket]').onclick = async e => { const b = e.currentTarget; b.textContent = await copier(message()) ? T('copie') : T('b_cticket'); setTimeout(() => b.textContent = T('b_cticket'), 2000); };
/* sur ordinateur, un QR code ouvre le SMS déjà écrit sur le téléphone */
function qr(txt, fait) {
  const d = $('[data-dqr]'); qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; const q = qrcode(0, 'L'); q.addData(`SMSTO:${LIEU.tel}:${txt}`); q.make(); const n = q.getModuleCount(); let p = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`;
  d.innerHTML = `${croix()}<div class="corps"><h2 id="qr-t">${T('qr_t')}</h2><p>${T('qr_p')}</p><svg class="code" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR code" shape-rendering="crispEdges"><path fill="#fff" d="M-3-3h${n + 6}v${n + 6}H-3z"/><path fill="#17191A" d="${p}"/></svg><p class="gestes"><a class="btn" href="${esc(sms(txt))}">${T('qr_ouvrir')}</a><button class="btn" data-cop>${T('b_cticket')}</button></p></div>`;
  d.showModal(); d.onclose = fait || null; $('[data-cop]', d).onclick = async e => { const b = e.currentTarget; if (await copier(txt)) b.textContent = T('copie'); };
}
/* comme la dernière fois */
const derniere = () => (memoire.lire('derniere') || []).filter(x => x?.ids?.every(P));
function peindreRefaire() { const d = derniere(), b = $('[data-refaire]'); b.hidden = !d.length || nb() > 0; if (!b.hidden) b.innerHTML = `${$S('boite')}<span><b>${tr(['Comme la dernière fois ?', 'Same as last time?', 'Wie beim letzten Mal?', 'Como da última vez?'])}</b><span>${d.map(x => `${x.q} ${nomLigne(x)}`).join(', ')}</span></span>`; }
$('[data-refaire]').onclick = () => { boite = derniere(); memoire.ecrire('boite', boite); envoye = false; peindreCommande(); aller('commande'); };

/* ---------- réserver ---------- */
const resa = $('[data-resa]'), R = { p: 2, j: null, h: null };
function peindreResa() {
  const J = [...Array(14).keys()].filter(n => creneaux(n, 30, 60, 30).length); if (!J.includes(R.j)) { R.j = J[0]; R.h = null; } const H = creneaux(R.j, 30, 60, 30); if (!H.includes(R.h)) R.h = H.find(m => m >= 1170) ?? H.at(-1);
  $('[data-r-p]').innerHTML = pas(R.p, 'data-n="p"', T('t_pers')) + (R.p === 12 ? `<p class="mini">${T('tel12')}</p>` : '');
  const Z = $('[data-r-j]'), x = Z.scrollLeft; Z.innerHTML = J.map(n => { const j = jourN(n), d = new Date(Date.UTC(j.a, j.m - 1, j.j)), c = n - (etat().veille ? 1 : 0), f = o => new Intl.DateTimeFormat(LOCALE[LANGUE], { ...o, timeZone: 'UTC' }).format(d); return `<button type="button" data-v="${n}" aria-pressed="${n === R.j}"><b>${c < 2 ? nomDate(n) : f({ weekday: 'long' }).replace('-feira', '')}</b><span>${f({ day: 'numeric', month: 'short' })}</span></button>`; }).join(''); Z.scrollLeft = x;
  const b = m => `<button type="button" data-v="${m}" aria-pressed="${m === R.h}">${heureL(m).replace(/ ?(du matin|morgens|da manhã)/, '')}</button>`, jour = H.filter(m => m < 1020), soir = H.filter(m => m >= 1020), g = (t, L) => L.length ? `<p>${t}</p><div>${L.map(b).join('')}</div>` : '';
  $('[data-r-h]').innerHTML = g(T(jour.some(m => m > 900) ? 'jour' : 'midi'), jour) + g(T('soir'), soir); majPhrase();
}
const majPhrase = () => { const d = nomDate(R.j); $('[data-phrase]').textContent = tr(TX.resa_ph)(POLI[LANGUE](R.p), LANGUE === 'de' || (LANGUE === 'en' && R.j > 1) ? d : d.charAt(0).toLowerCase() + d.slice(1), heureL(R.h)); };
resa.addEventListener('click', e => {
  const d = e.target.closest('[data-n="p"] [data-d]'), j = e.target.closest('[data-r-j] button'), h = e.target.closest('[data-r-h] button');
  if (d) { R.p = bor(R.p + +d.dataset.d, 1, 12); peindreResa(); $(`[data-n="p"] [data-d="${d.dataset.d}"]`, resa).focus({ preventScroll: true }); } if (j) { R.j = +j.dataset.v; peindreResa(); $(`[data-r-j] [data-v="${R.j}"]`).focus({ preventScroll: true }); } if (h) { R.h = +h.dataset.v; peindreResa(); $(`[data-r-h] [data-v="${R.h}"]`).focus({ preventScroll: true }); }
});
resa.addEventListener('input', () => { $('[data-alerte-resa]').hidden = true; });
resa.onsubmit = e => {
  e.preventDefault(); const n = resa.elements.nom.value.trim(), al = $('[data-alerte-resa]'); al.hidden = !!n; if (!n) { al.textContent = T('manque_nom_r'); resa.elements.nom.focus(); return; } memoire.ecrire('nom', n);
  const txt = `Bonjour Al Taglio, je voudrais réserver une table pour ${POLI.fr(R.p)}, ${quandFr(R.j, R.h)}, au nom de ${n}. Merci de me confirmer.${LANGUE !== 'fr' ? '\nLangue du client : ' + { en: 'anglais', de: 'allemand', pt: 'portugais' }[LANGUE] : ''}`.replaceAll(NB, ' '); tactile() ? envoyerSms(txt) : qr(txt);
};

/* ---------- soleil : il se couche derrière la mer et se lève sur la planche ---------- */
const scene = $('.scene'), soleil = $('.soleil'), tarte = $('.tarte'), fentes = $('.fentes'), roulette = $('.roulette'), bulle = $('.bulle');
const O = [281.2, 306.3], rad = a => a * Math.PI / 180, dir = a => [Math.cos(rad(a)), Math.sin(rad(a))];
const COUPES = [[-89.2, 90.4], [-177.6, 3], [-133.6, 47], [-42.9, 135]], BORDS = [-177.6, -133.6, -89.2, -42.9, 3, 47, 90.4, 135, 182.4];
const PARTS = BORDS.slice(0, 8).map((a, i) => { const b = BORDS[i + 1], m = (a + b) / 2, el = document.createElement('b'), pc = d => { const [x, y] = dir(d); return `${(O[0] + x * 520) / 6}% ${(O[1] + y * 520) / 6}%`; }; el.style.clipPath = `polygon(${O[0] / 6}% ${O[1] / 6}%,${pc(a)},${pc(m)},${pc(b)})`; el.dataset.nom = Math.cos(rad(m)) < 0 ? 'mortadella' : 'parma'; tarte.append(el); return { el, m }; });
let coupes = 0, tour = 0, geo = null, saisi = null, anim = 0;
function mesurer() {
  if (page !== 'accueil') return; const s = scene.getBoundingClientRect(), r = e => { const q = e.getBoundingClientRect(); return { x: q.left - s.left + q.width / 2, y: q.top - s.top + q.height / 2, d: q.width }; };
  geo = { a: r($('.astre')), b: r($('.plateau')) }; geo.fin = Math.max(1, s.top + scrollY + geo.b.y - innerHeight / 2); placer();
}
function placer() {
  if (!geo || page !== 'accueil') return; const p = Math.min(1, Math.max(0, scrollY / geo.fin)), q = p * p * (3 - 2 * p), x = geo.a.x + (geo.b.x - geo.a.x) * q, y = geo.a.y + (geo.b.y - geo.a.y) * p, k = (geo.a.d + (geo.b.d * .9 - geo.a.d) * q) / 600;
  soleil.style.transform = `translate(${x}px,${y}px) scale(${k}) rotate(${(1 - q) * -70}deg)`; soleil.classList.toggle('pret', p > .97);
}
addEventListener('scroll', placer, { passive: true }); addEventListener('resize', mesurer); addEventListener('load', mesurer);
const bout = (k, u) => { const [a, b] = COUPES[k], [x, y] = u < .5 ? dir(a) : dir(b), r = u < .5 ? 300 * (1 - 2 * u) : 300 * (2 * u - 1); return [O[0] + x * r, O[1] + y * r]; };
function roule() {
  if (coupes > 3) return; const [x, y] = bout(coupes, tour), [a] = COUPES[coupes]; roulette.style.transform = `translate(${x}px,${y}px) rotate(${a}deg)`;
  let l = fentes.querySelector('.vive'); if (!l) { l = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); l.classList.add('vive'); l.setAttribute('fill', 'none'); l.setAttribute('stroke', 'rgba(60,25,8,.8)'); l.setAttribute('stroke-width', '1'); l.setAttribute('stroke-linecap', 'round'); fentes.append(l); }
  const pts = [bout(coupes, .04)]; if (tour > .5) pts.push(O); if (tour > .04) pts.push([x, y]); l.setAttribute('points', pts.map(q => q.map(v => (v / 6).toFixed(2)).join(',')).join(' '));
}
function ecarter(sortie) {
  PARTS.forEach((p, i) => { let x = 0, y = 0; const [mx, my] = dir(p.m); for (let k = 0; k < coupes; k++) { const [a, b] = COUPES[k], [ux, uy] = dir((a + b - (b > a ? 0 : 0)) / 2 + 0), d = dir(a), n = [-d[1], d[0]], s = Math.sign(mx * n[0] + my * n[1]); x += n[0] * s * 5.5; y += n[1] * s * 5.5; } if (i === sortie) { x += mx * 44; y += my * 44; } p.el.style.transform = `translate(${x}px,${y}px)`; p.el.classList.toggle('leve', i === sortie); });
}
function fini() {
  coupes++; tour = 0; fentes.querySelector('.vive')?.remove(); ecarter(); compter(); soleil.classList.add('touche');
  if (coupes > 3) { soleil.classList.add('finie', 'mangeable'); $('[data-couper]').textContent = T('entiere2'); } else roule();
}
function jouer(vers, puis) { cancelAnimationFrame(anim); const d0 = tour, t0 = performance.now(), D = calme() ? 1 : 620 * Math.abs(vers - d0) + 60; const f = n => { const u = Math.min(1, (n - t0) / D); tour = d0 + (vers - d0) * (u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2); roule(); u < 1 ? anim = requestAnimationFrame(f) : puis?.(); }; anim = requestAnimationFrame(f); }
function recommencer() { coupes = 0; tour = 0; bulle.hidden = true; soleil.classList.remove('finie', 'mangeable'); ecarter(); compter(); roule(); $('[data-couper]').textContent = T('couper'); }
function compter() { const n = [1, 2, 4, 6, 8][coupes]; $('[data-parts]').textContent = n; const m = tr(TX.cp); $('[data-parts-mot]').textContent = n === 1 ? m[0] : n === 8 ? m[3](euro(5)) : n === 2 ? m[1] : m[2]; }
$('[data-couper]').onclick = () => { if (saisi) return; if (coupes > 3) return recommencer(); if (tour) return; jouer(1, fini); };
roulette.onclick = e => { if (e.detail === 0 && !tour) jouer(1, fini); };
roulette.addEventListener('pointerdown', e => { if (coupes > 3 || !soleil.classList.contains('pret')) return; cancelAnimationFrame(anim); saisi = { x: e.clientX, y: e.clientY, t: tour }; roulette.setPointerCapture(e.pointerId); soleil.classList.add('touche'); });
roulette.addEventListener('pointermove', e => { if (!saisi) return; const [a, b] = COUPES[coupes], A = dir(a), B = dir(b), u = [B[0] - A[0], B[1] - A[1]], n = Math.hypot(...u), k = 600 * geo.b.d * .9 / 600; tour = Math.min(1, Math.max(0, saisi.t + ((e.clientX - saisi.x) * u[0] + (e.clientY - saisi.y) * u[1]) / n / k)); roule(); if (tour > .93) { saisi = null; jouer(1, fini); } });
const lacher = e => { if (!saisi) return; const bouge = Math.hypot(e.clientX - saisi.x, e.clientY - saisi.y); saisi = null; tour > .4 || bouge < 6 ? jouer(1, fini) : jouer(0); };
roulette.addEventListener('pointerup', lacher); roulette.addEventListener('pointercancel', () => { if (saisi) { saisi = null; jouer(0); } });
PARTS.forEach((p, i) => p.el.onclick = () => { if (coupes < 4) return; const deja = p.el.classList.contains('leve'); ecarter(deja ? -1 : i); bulle.hidden = deja; const z = P(p.el.dataset.nom), [x, y] = dir(p.m); bulle.textContent = `${z.nom}, ${euro(z.part)}`; bulle.style.left = O[0] + x * 135 + 'px'; bulle.style.top = O[1] + y * 170 + 'px'; bulle.style.scale = 1 / (geo.b.d * .9 / 600); });

/* ---------- la côte ---------- */
const LIEUX = [['anconetana', 'Ancona', 13.515, 43.610, [215, 235]], ['monte-conero', 'Monte Conero', 13.604, 43.552, [470, 372]], ['due-sorelle', 'Due Sorelle', 13.633, 43.546, [880, 372]], ['sirolo', 'Sirolo', 13.613, 43.522, [455, 580]], ['numana', 'Numana', 13.620, 43.511, [872, 620]], ['castelfidardo', 'Castelfidardo', 13.546, 43.464, [262, 735]], ['loreto', 'Loreto', 13.609, 43.440, [500, 790]]];
const pr = (lo, la) => [(lo - 13.40) / .32 * 1000, (43.645 - la) * 4307];
function peindreCote() {
  const rive = 'M-2000-1000H-300C-200-300-160 0-60 40 40 90 100 60 156 73S290 104 328 90l20-26 24 8c14 26 38 40 65 57 40 30 52 70 79 108 30 40 56 76 93 108 24 22 54 26 78 43 20 14 32 24 32 38 0 24-8 38-10 61-2 20-16 28-15 43 1 16 8 24 9 43 4 36 12 62 22 95 18 56 34 98 56 150 16 40 30 64 44 99 14 38 34 90 60 160 60 90 90 160 100 300V2200H-2000z';
  $('[data-plan-conero]').innerHTML = `<svg viewBox="90 125 920 790" role="group" aria-label="${T('plan_c')}"><rect x="-2000" y="-1200" width="5000" height="3400" fill="#0F5566"/>
  <g class="onde">${[[640, 90], [820, 170], [560, 150], [900, 250], [760, 270], [930, 500], [800, 520], [900, 740], [830, 700], [930, 880], [960, 60], [440, 40]].map(([x, y]) => `<path d="M${x} ${y}q15-10 30 0t30 0 30 0"/>`).join('')}</g>
  <path d="${rive}" fill="none" stroke="#2B7C8D" stroke-width="54" stroke-linejoin="round"/><path d="${rive}" fill="none" stroke="#5AA3AE" stroke-width="22" stroke-linejoin="round"/><path class="terre" d="${rive}"/>
  <g class="terre2"><path d="M40 420q60-60 130-10 50-40 100 0l-20 30H50z"/><path d="M90 640q60-56 120-8 40-34 90 4l-16 26H100z"/><path d="M80 930q70-60 140-6 40-30 84 6l-14 28H90z"/><path d="M560 730q40-36 84 0 24-18 50 6l-10 20H568z"/><path d="M180 130q50-34 96 0l-8 20h-80z"/></g>
  <path class="mk-roc" d="M600 352c30 10 60 12 86 34 26 18 36 30 34 46-4 30-12 46-14 66l-26 6-60-60z"/><path class="mk-foret" d="M540 420c10-50 40-82 78-76 30 4 60 22 74 48 12 30-2 66-14 98-30 20-70 22-98 6-26-14-44-42-40-76z"/><path class="mk-foret2" d="M556 418c8-38 34-62 62-60 16 24 10 60 22 92-20 26-46 36-62 26-18-12-26-34-22-58z"/>
  <path d="M713 424l8-22 9 24zM728 432l7-17 8 19z" fill="#FFF7E8"/><text class="legende" x="812" y="118" transform="rotate(12 812 118)" lang="it" font-style="italic">Mare Adriatico</text>
  ${LIEUX.map(([id, nom, lo, la, [x, y]]) => { const [a, b] = pr(lo, la), mer = x > 760; return `<g class="ep${mer ? ' eau-t' : ''}" data-ep="${id}" tabindex="0" role="button" aria-label="${nom}, pizza ${P(id).nom}"><path class="tige" d="M${a} ${b}L${x} ${y}" ${mer ? 'style="stroke:#fff"' : ''}/><circle class="pied-p" cx="${a}" cy="${b}" r="9"/><image href="${img(id)}" x="${x - 62}" y="${y - 62}" width="124" height="124"/><text x="${x}" y="${y + 90}" text-anchor="middle">${nom}</text></g>`; }).join('')}</svg>`;
  $('[data-fiches]').innerHTML = LIEUX.map(([id, nom]) => { const p = P(id); return `<li data-f="${id}"><img src="${img(id)}" alt="" width="520" height="520" loading="lazy"><h2>${nom}</h2><p>${tr(COTE[id])}</p><p><button class="btn" data-voir="${id}">${T('la_pizza')} ${p.nom}, ${euro(p.part)}</button></p></li>`; }).join('');
  allumer(LIEUX[0][0]);
}
function allumer(id) { $$('.ep').forEach(g => { const v = g.dataset.ep === id; if (v && !g.classList.contains('vif')) g.parentNode.append(g); g.classList.toggle('vif', v); }); $$('[data-f]').forEach(l => l.classList.toggle('vif', l.dataset.f === id)); }
function viser(id) { const l = $(`[data-f="${id}"]`), large = innerWidth > 860, o = { behavior: calme() ? 'instant' : 'smooth' }; if (large) scrollTo({ top: l.getBoundingClientRect().top + scrollY - innerHeight / 2 + l.offsetHeight / 2, ...o }); else $('[data-fiches]').scrollTo({ left: l.offsetLeft - (innerWidth - l.offsetWidth) / 2, ...o }); }
const suivre = () => { if (page !== 'conero') return; const large = innerWidth > 860, c = large ? innerHeight * .5 : innerWidth / 2; let best, d = 1e9; $$('[data-f]').forEach(l => { const r = l.getBoundingClientRect(), x = Math.abs((large ? r.top + r.height / 2 : r.left + r.width / 2) - c); if (x < d) { d = x; best = l; } }); if (best && !best.classList.contains('vif')) allumer(best.dataset.f); };
addEventListener('scroll', suivre, { passive: true }); $('[data-fiches]').addEventListener('scroll', suivre, { passive: true });
$('[data-plan-conero]').addEventListener('click', e => { const g = e.target.closest('[data-ep]'); if (g) viser(g.dataset.ep); });
$('[data-plan-conero]').addEventListener('keydown', e => { const g = e.target.closest('[data-ep]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); viser(g.dataset.ep); } });

/* ---------- le lieu ---------- */
const MUR = [[IMG('photos/vitrine'), 'Huit pizzas sous la vitre', 'Eight pizzas behind the glass', 'Acht Pizzen hinter Glas', 'Oito pizzas atrás do vidro'], [IMG('photos/numana'), 'Moitié Numana, moitié Evandro', 'Half Numana, half Evandro', 'Halb Numana, halb Evandro', 'Metade Numana, metade Evandro'], [IMG('photos/soleil'), 'Au soleil de midi', 'In the midday sun', 'In der Mittagssonne', 'Ao sol do meio-dia'], [IMG('photos/ardoise'), 'Il reste des parts', 'Still a few slices left', 'Es gibt noch Stücke', 'Ainda há fatias'], [IMG('photos/tonno'), 'Tonno, oignon rouge', 'Tonno, red onion', 'Tonno, rote Zwiebel', 'Tonno, cebola roxa'], [IMG('photos/facade-nuit'), 'Le soir, rue des Bains', 'Evening, rue des Bains', 'Abends, rue des Bains', 'À noite, rue des Bains'], [IMG('photos/comptoir-detail'), 'Mortadella et Parma', 'Mortadella and Parma', 'Mortadella und Parma', 'Mortadella e Parma'], [IMG('photos/comptoir'), 'L’ardoise du comptoir', 'The slate counter', 'Die Schiefertheke', 'O balcão de ardósia']];
const volet = $('[data-volet]'); volet.oninput = () => volet.parentElement.style.setProperty('--p', volet.value + '%');

/* ---------- accueil ---------- */
function peindreAccueil() {
  $('[data-vraies]').innerHTML = AU_COMPTOIR.map(G => `<li><img src="${VRAI[G[0]][0]}" alt="" width="1400" height="1177" loading="lazy"><div>${G.map(id => `<button data-voir="${id}"><span><b class="nom">${P(id).nom}</b><span>${euro(P(id).part)} ${tr(TX.u.part)}</span></span><span class="plus">${$S('plus')}</span></button>`).join('')}</div></li>`).join('');
  $('[data-sept]').innerHTML = LIEUX.map(([id]) => `<li><button data-voir="${id}"><img src="${img(id)}" alt="" width="520" height="520" loading="lazy"><b class="nom">${P(id).nom}</b><span>${euro(P(id).part)} ${tr(TX.u.part)}</span></button></li>`).join('');
  $('[data-r-trio]').innerHTML = sec(img('margherita'), 0, 120) + sec(img('numana'), 120, 120) + sec(img('vegetariana'), 240, 120); $('[data-prix]').textContent = euro(2.5); $('[data-tard]').textContent = heure(180); $('[data-couper]').textContent = T(coupes > 3 ? 'entiere2' : 'couper');
  $('[data-mur]').innerHTML = MUR.map(([s, ...l]) => `<li><img src="${s}" alt="" loading="lazy"><p>${tr(l)}</p></li>`).join('');
  if (AVIS.length) { const u = $('[data-avis]'); u.hidden = false; u.innerHTML = AVIS.map(a => `<li><b>${'★'.repeat(a.note)}</b><p>${esc(a.texte)}</p><p>${esc(a.nom)}</p></li>`).join(''); }
}

/* ---------- venir : état, semaine, message ---------- */
function peindreEtat() {
  const h = horloge(), e = etat(h), p = phraseEtat(e), s = p.titre + (e.ouvert ? ' ' : ', ') + p.suite, prem = creneaux(0, 5, 15, REGLAGES.preparation)[0], auj = e.veille ? (h.js + 6) % 7 : h.js, m = e.veille ? h.min + 1440 : h.min, D = 660, pc = v => (v - D) / (1680 - D) * 100;
  $('[data-statut]').textContent = s; $('.statut').classList.toggle('ferme', !e.ouvert); const g = $('[data-etat-grand]'); g.innerHTML = `<em>${p.titre}</em>${e.ouvert ? ' ' : ', '}${p.suite}.`; g.classList.toggle('ferme', !e.ouvert);
  $('[data-accueil]').textContent = e.ouvert ? `${s}.${prem ? ' ' + { fr: `Retrait possible dès ${heureL(prem)}.`, en: `Pick up from ${heureL(prem)}.`, de: `Abholung ab ${heureL(prem)}.`, pt: `Levantamento a partir das ${heureL(prem)}.` }[LANGUE] : ''}` : `${s}. ${{ fr: 'Préparez votre commande, elle attendra l’ouverture.', en: 'Build your order now, for when we open.', de: 'Stellen Sie Ihre Bestellung schon jetzt für später zusammen.', pt: 'Prepare já a encomenda para quando abrirmos.' }[LANGUE]}`;
  const court = x => innerWidth < 1300 && x[1] - x[0] < 200 ? plage(x).replace(/\s?(h|Uhr)/g, '').replace(/\s?[ap]m|noon/g, y => y === 'noon' ? '12' : '') : plage(x);
  $('[data-semaine]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(j => `<div class="sj${j === auj ? ' auj' : ''}"><b>${nomJour(j).replace('-feira', '')}</b><div class="piste">${HORAIRES[j].map(x => `<span style="left:${pc(x[0])}%;width:${pc(x[1]) - pc(x[0])}%"><span class="sr">${plage(x)}</span><span aria-hidden="true">${court(x)}</span></span>`).join('')}${j === auj && m >= D && m <= 1680 ? `<i style="left:${pc(m)}%"></i>` : ''}</div></div>`).join('');
  const f = avisFerie(); $('[data-ferie]').hidden = !f; $('[data-ferie]').textContent = f; document.body.dataset.heure = h.min < 330 || h.min >= 1260 ? 'nuit' : h.min < 570 ? 'matin' : h.min < 1020 ? 'jour' : 'soir';
}
$('[data-copier]').onclick = async e => { const s = $('span', e.currentTarget), ok = await copier('Al Taglio, 28 rue des Bains, L-1212 Luxembourg'); s.textContent = ok ? T('copie') : '28 rue des Bains'; setTimeout(() => s.textContent = T('b_copier'), 2000); };
const mots = $('[data-contact]'), retour = $('[data-retour]'), complet = L => { const v = L.filter(n => !mots.elements[n].value.trim()); ['nom', 'joindre', 'message'].forEach(n => mots.elements[n].closest('label').classList.toggle('erreur', v.includes(n))); if (v.length) { mots.elements[v[0]].focus(); retour.textContent = T('il_manque'); } return !v.length; };
mots.onsubmit = async e => {
  e.preventDefault(); if (!complet(['nom', 'joindre', 'message'])) return; if (!enLigne) { retour.textContent = T('apercu'); return; }
  retour.textContent = T('envoi'); try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(mots)).toString() }); if (!r.ok) throw 0; mots.reset(); retour.textContent = T('envoye_m'); } catch { retour.textContent = T('rate_m'); }
};
$('[data-sms]').onclick = () => { if (complet(['message'])) { retour.textContent = ''; envoyerSms(mots.elements.message.value.trim() + (mots.elements.nom.value.trim() ? '\n' + mots.elements.nom.value.trim() : '')); } };

/* ---------- langue et démarrage ---------- */
function langue(l) {
  LANGUE = l; document.documentElement.lang = l; memoire.ecrire('langue', l); $('[data-langue]').value = l; $$('[data-t]').forEach(e => e.textContent = T(e.dataset.t)); $('[data-cherche]').placeholder = T('f_ph'); $$('nav').forEach(n => n.setAttribute('aria-label', $$('a', n).map(a => a.textContent.trim()).filter(Boolean).join(', ')));
  peindreAccueil(); peindreEnvies(); peindreListe(); peindreChoix(); peindreQuand(); peindreEtat(); peindreResa(); peindreCommande(); peindreCote(); compter(); if (envoye) peindreEnvoye(message()); if (l !== 'fr' || !enLigne) titrer();
}
$('[data-langue]').onchange = e => { langue(e.target.value); titrer(); };
if (!calme()) document.body.classList.add('vie');
langue(LANGUES.includes(memoire.lire('langue')) ? memoire.lire('langue') : !APERCU && LANGUES.find(l => navigator.language?.startsWith(l)) || 'fr');
montrer(enLigne ? page : depuisAdresse()); roule(); document.fonts?.ready.then(mesurer); new ResizeObserver(mesurer).observe(scene);
setInterval(() => { peindreEtat(); if (!cmd.contains(document.activeElement)) { peindreQuand(); peindreTicket(); } }, 30000);
