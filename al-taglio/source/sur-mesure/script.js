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
  saut: ['Skip to content', 'Zum Inhalt', 'Ir para o conteúdo'], n_accueil: ['Home', 'Start', 'Início'], n_carte: ['Menu', 'Karte', 'Ementa'], n_resa: ['Book', 'Reservieren', 'Reservar'], n_infos: ['Info', 'Infos', 'Info'], n_cmd: ['Order', 'Bestellung', 'Encomenda'], appeler: ['Call', 'Anrufen', 'Ligar'],
  h1: ['La vera pizza italiana, by the slice.', 'La vera pizza italiana, im Stück.', 'La vera pizza italiana, à fatia.'], intro: ['Twenty-five pizzas on the counter at 28, rue des Bains in Luxembourg. Slices from €2.50.', 'Fünfundzwanzig Pizzen an der Theke, 28, rue des Bains in Luxemburg. Das Stück ab 2,50 €.', 'Vinte e cinco pizzas ao balcão, 28, rue des Bains, no Luxemburgo. A fatia desde 2,50 €.'],
  b_cmd: ['Order', 'Bestellen', 'Encomendar'], b_resa1: ['Book a table', 'Tisch reservieren', 'Reservar mesa'], itin: ['Upper Town, get directions', 'Oberstadt, Route anzeigen', 'Cidade Alta, ver o caminho'], appeler_p: ['Call the restaurant', 'Restaurant anrufen', 'Ligar para o restaurante'],
  h_comptoir: ['On the counter', 'An der Theke', 'No balcão'], h_formats: ['Pick your size', 'Wählen Sie Ihre Größe', 'Escolha o tamanho'],
  h_cote: ['Seven pizzas come from the Conero coast.', 'Sieben Pizzen kommen von der Conero-Küste.', 'Sete pizzas vêm da costa do Conero.'], p_cote: ['South of Ancona, the mountain drops into the Adriatic. Its villages gave our recipes their names.', 'Südlich von Ancona fällt der Berg in die Adria. Seine Dörfer gaben unseren Rezepten ihre Namen.', 'A sul de Ancona, a montanha cai no Adriático. As suas aldeias deram nome às nossas receitas.'],
  h_lieu: ['Open late at weekends.', 'Am Wochenende lange offen.', 'Aberto até tarde ao fim de semana.'], p_lieu: ['On Fridays and Saturdays the counter stays open until 3 am. The tables are right behind the window.', 'Freitags und samstags ist die Theke bis 3 Uhr morgens offen. Die Tische stehen direkt hinter dem Fenster.', 'À sexta e ao sábado, o balcão fica aberto até às 3h da manhã. As mesas estão logo atrás da montra.'], b_heures: ['All opening hours', 'Alle Öffnungszeiten', 'Todos os horários'],
  h_avis: ['Tried it?', 'Schon probiert?', 'Já provou?'], p_avis: ['Your photo helps people still hesitating at the window.', 'Ihr Foto hilft allen, die noch vor dem Fenster überlegen.', 'A sua foto ajuda quem ainda hesita diante da montra.'], b_avis: ['Leave a Google review', 'Auf Google bewerten', 'Deixar opinião no Google'],
  h_carte: ['Our pizzas', 'Unsere Pizzen', 'As nossas pizzas'], r_trio: ['Three-flavour maxi', 'Maxi mit drei Sorten', 'Maxi de três sabores'], r_trio_p: ['You choose the three', 'Sie wählen die drei aus', 'Escolhe os três'], r_tablee_p: ['We work it out for you', 'Wir rechnen für Sie', 'O site calcula por si'], f_cherche: ['Search a pizza or an ingredient', 'Pizza oder Zutat suchen', 'Procurar pizza ou ingrediente'],
  mention: ['All our dough contains gluten. If you have a severe allergy, call us before ordering. The small pictures on the menu are illustrations based on the recipes.', 'Jeder Teig enthält Gluten. Bei schwerer Allergie bitte vorher anrufen. Die kleinen Bilder der Karte sind Illustrationen nach den Rezepten.', 'Todas as massas contêm glúten. Em caso de alergia grave, ligue antes de encomendar. As miniaturas da ementa são ilustrações feitas a partir das receitas.'],
  h_commande: ['Your order', 'Ihre Bestellung', 'A sua encomenda'], vide: ['It’s empty for now. Choose your pizzas on the menu and they will show up here.', 'Noch ist sie leer. Wählen Sie Ihre Pizzen auf der Karte, sie erscheinen dann hier.', 'Por agora está vazia. Escolha as pizzas na ementa e elas aparecem aqui.'], b_voir_carte: ['See the menu', 'Zur Karte', 'Ver a ementa'], total: ['Total', 'Summe', 'Total'], b_encore: ['Add another pizza', 'Noch eine Pizza', 'Juntar outra pizza'],
  l_mode: ['How would you like it?', 'Wie möchten Sie sie?', 'Como prefere?'], l_adresse: ['Delivery address', 'Lieferadresse', 'Morada de entrega'], l_quand: ['When for?', 'Für wann?', 'Para quando?'], l_jour: ['Day', 'Tag', 'Dia'], l_heure: ['Time', 'Uhrzeit', 'Hora'], l_nom: ['Your first name', 'Ihr Vorname', 'O seu nome'], l_note: ['A note for the kitchen (optional)', 'Hinweis für die Küche (optional)', 'Uma nota para a cozinha (opcional)'], l_paie: ['How will you pay?', 'Wie zahlen Sie?', 'Como paga?'],
  b_sms: ['Order by text', 'Per SMS bestellen', 'Encomendar por SMS'], p_sms: ['Your phone opens a ready-written text, in French for the kitchen. You send it, the restaurant replies.', 'Ihr Handy öffnet eine fertige SMS, auf Französisch für die Küche. Sie senden sie ab, das Restaurant antwortet.', 'O telemóvel abre um SMS já escrito, em francês para a cozinha. Envia, e o restaurante responde.'], b_ticket: ['Read the message', 'Nachricht lesen', 'Ler a mensagem'],
  h_resa: ['Book a table', 'Tisch reservieren', 'Reservar mesa'], q_p: ['How many people?', 'Wie viele Personen?', 'Quantas pessoas?'], q_j: ['Which day?', 'An welchem Tag?', 'Que dia?'], q_h: ['What time?', 'Um wie viel Uhr?', 'A que horas?'], l_nom_r: ['Your name', 'Ihr Name', 'O seu nome'], b_resa: ['Request the table by text', 'Tisch per SMS anfragen', 'Pedir a mesa por SMS'], p_resa: ['The table is yours once the restaurant says yes.', 'Der Tisch gehört Ihnen, sobald das Restaurant zusagt.', 'A mesa é sua quando o restaurante responder que sim.'],
  ville: ['L-1212 Luxembourg, Upper Town', 'L-1212 Luxemburg, Oberstadt', 'L-1212 Luxemburgo, Cidade Alta'], h_y: ['Getting here', 'Anfahrt', 'Como chegar'], h_heures: ['Opening hours', 'Öffnungszeiten', 'Horário'], h_contact: ['Contact', 'Kontakt', 'Contactos'], b_copier: ['Copy the address', 'Adresse kopieren', 'Copiar a morada'], h_photos: ['In pictures', 'In Bildern', 'Em fotos'], credit: ['Website by', 'Website von', 'Site feito por']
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
  c_t: ['On est combien ?', 'How many are we?', 'Wie viele sind wir?', 'Quantos somos?'],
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
  titres: { accueil: ['Al Taglio, pizza italienne à la part à Luxembourg', 'Al Taglio, Italian pizza by the slice in Luxembourg', 'Al Taglio, italienische Pizza im Stück in Luxemburg', 'Al Taglio, pizza italiana à fatia no Luxemburgo'], carte: ['La carte', 'Menu', 'Speisekarte', 'Ementa'], commande: ['Votre commande', 'Your order', 'Ihre Bestellung', 'A sua encomenda'], reserver: ['Réserver une table', 'Book a table', 'Tisch reservieren', 'Reservar mesa'], infos: ['Horaires et adresse', 'Hours and address', 'Öffnungszeiten und Adresse', 'Horário e morada'] }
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

/* ---------- cinq pages ---------- */
const VUES = ['accueil', 'carte', 'commande', 'reserver', 'infos'], hauteur = {}; let vue = 'accueil';
function afficher(v, focus) {
  if (v !== vue) hauteur[vue] = scrollY; vue = v; $$('[data-vue]').forEach(s => s.hidden = s.dataset.vue !== v);
  $$('.enseigne nav a,.onglets a,.commande-haut').forEach(a => a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = tr(TX.titres[v]) + (v === 'accueil' ? '' : ' | Al Taglio'); document.documentElement.dataset.page = v;
  scrollTo({ top: v === 'carte' ? hauteur.carte || 0 : 0, behavior: 'instant' }); if (focus) $(`[data-vue="${v}"] h1`).focus({ preventScroll: true }); cacherMot(); if (v === 'commande') peindreQuand(); for (const f of [cmd, resa]) f.elements.nom.value ||= memoire.lire('nom') || '';
}
function aller(v) {
  $$('dialog[open]').forEach(d => d.close()); if (v === vue) { scrollTo({ top: 0, behavior: calme() ? 'instant' : 'smooth' }); return; }
  afficher(v, true); try { history.pushState({ v }, '', '#' + v); } catch { }
}
const deAdresse = () => { const h = location.hash.slice(1); return VUES.includes(h) ? h : 'accueil'; };
document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'), v = a?.getAttribute('href').slice(1); if (VUES.includes(v)) { e.preventDefault(); aller(v); } });
addEventListener('popstate', e => { if (!e.state && location.hash && !VUES.includes(location.hash.slice(1))) return; $$('dialog[open]').forEach(d => d.close()); const v = e.state?.v || deAdresse(); if (v !== vue) afficher(v, true); });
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
  $('[data-recap]').innerHTML = `<h2 id="h-recap">${T('h_commande')}</h2>` + (n ? `<ul class="lignes">${boite.map((x, i) => `<li><div><b>${nomLigne(x)}</b><span>${detail(x)}</span></div>${pas(x.q, `data-l="${i}"`, nomLigne(x))}<strong>${euro(prix1(x) * x.q)}</strong></li>`).join('')}</ul><p class="total"><span>${T('total')}</span><strong>${t}</strong></p><a class="btn plein grand" href="#commande">${T('valider')}</a>` : `<p>${T('rec_vide')}</p>`);
  $$('[data-liste] [data-voir]').forEach(majLigne); peindreTicket(); peindreRefaire();
}
const surLigne = (e, z) => { const b = e.target.closest('[data-d]'); if (!b) return; const i = +b.closest('[data-l]').dataset.l, d = b.dataset.d, x = boite[i]; mettre(x.k, x.ids, +d); ($(`[data-l="${i}"] [data-d="${d}"]`, z) || $('button,a', z))?.focus({ preventScroll: true }); };
$('[data-lignes]').addEventListener('click', e => surLigne(e, $('[data-lignes]'))); $('[data-recap]').addEventListener('click', e => surLigne(e, $('[data-recap]')));
/* un mot de confirmation après chaque ajout */
let minuteur = 0; const cacherMot = () => { $('[data-mot]').hidden = true; clearTimeout(minuteur); };
function dire(t) { const m = $('[data-mot]'); m.innerHTML = `<span>${$S('ok')}${esc(t)}</span><a href="#commande">${T('voir_cmd')}</a>`; m.hidden = false; clearTimeout(minuteur); minuteur = setTimeout(cacherMot, 5000); }

/* ---------- la carte ---------- */
const F = { q: '', envie: 'toutes', evite: new Set() }, plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ENVIES = { toutes: () => true, veg: vegetarienne, rosse: p => p.ing.includes('tomate'), bianche: p => !p.ing.includes('tomate'), mer: p => p.ing.some(k => ['anchois', 'thon', 'crevettes', 'saumon', 'mer'].includes(k)) };
const visibles = () => { const q = plat(F.q.trim()).split(/[\s,]+/).filter(Boolean); return CARTE.filter(p => { const t = plat([p.nom, ...LANGUES.map(l => nomsIng(p, l))].join(' ')); return ENVIES[F.envie](p) && !p.al.some(a => F.evite.has(a)) && q.every(m => t.includes(m) || (m.length > 3 && m.endsWith('s') && t.includes(m.slice(0, -1)))); }); };
const prixLigne = p => ['part', 'normale', 'maxi'].filter(k => p[k] != null).map(k => `<span><b>${euro(p[k])}</b> ${tr(TX.u[k])}</span>`).join('');
function peindreListe() {
  const V = visibles(); $('[data-liste]').innerHTML = V.map(p => `<li><button data-voir="${p.id}"><span class="planche"><img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy"></span><span class="tx"><b class="nom">${p.nom}</b><span class="ing">${nomsIng(p)}</span><span class="px">${prixLigne(p)}</span></span><span class="plus"></span></button></li>`).join('');
  $$('[data-liste] [data-voir]').forEach(majLigne); const i = $('[data-indice]'), f = F.q || F.envie !== 'toutes' || F.evite.size; i.hidden = !f; i.innerHTML = f ? `${V.length ? { fr: `${V.length} pizza${V.length > 1 ? 's' : ''} sur 25`, en: `${V.length} of 25 pizzas`, de: `${V.length} von 25 Pizzen`, pt: `${V.length} de 25 pizzas` }[LANGUE] : T('aucune')} <button class="lien" data-effacer>${T('effacer')}</button>` : '';
}
function majLigne(b) { const n = combien(b.dataset.voir), s = $('.plus', b); s.classList.toggle('pris', n > 0); s.innerHTML = n ? n : $S('plus'); }
function peindreEnvies() { $('[data-envies]').innerHTML = `<button data-allergies aria-pressed="${F.evite.size > 0}" aria-haspopup="dialog">${$S('filtre')}${T('allergies')}${F.evite.size ? ' ' + F.evite.size : ''}</button>` + Object.keys(ENVIES).map(k => `<button data-e="${k}" aria-pressed="${F.envie === k}">${T(k)}</button>`).join(''); }
$('[data-cherche]').addEventListener('input', e => { F.q = e.target.value; peindreListe(); });
$('[data-envies]').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('allergies' in b.dataset) return ouvrirAllergies(); F.envie = b.dataset.e; const x = $('[data-envies]').scrollLeft; peindreEnvies(); $('[data-envies]').scrollLeft = x; $(`[data-e="${F.envie}"]`).focus({ preventScroll: true }); peindreListe(); const y = $('.puces').getBoundingClientRect().top; if (y < 80) $('.liste').scrollIntoView({ behavior: 'instant' }); };
$('[data-indice]').onclick = e => { if (!e.target.closest('[data-effacer]')) return; F.q = ''; F.envie = 'toutes'; F.evite.clear(); $('[data-cherche]').value = ''; peindreEnvies(); peindreListe(); };
document.addEventListener('click', e => { const b = e.target.closest?.('[data-voir]'); if (b) voir(b.dataset.voir); });

/* ---------- la fiche d'une pizza : tout se choisit ici ---------- */
const fiche = $('[data-fiche]'), Q = { id: null, k: 'part', q: 1 };
function voir(id) { const p = P(id); Q.id = id; Q.q = 1; Q.k = p[format] == null ? 'normale' : format; peindreFiche(); fiche.showModal(); $('.corps', fiche).scrollTop = 0; }
function peindreFiche() {
  const p = P(Q.id), v = VRAI[p.id];
  fiche.innerHTML = `${croix()}<div class="corps deux-f"><figure class="${v ? 'photo' : 'planche'}">${v ? `<img src="${v[0]}" alt="" style="object-position:${v[1]}"><figcaption>${T(v[2])}</figcaption>` : `<img src="${img(p.id)}" alt="" width="520" height="520">`}</figure><div class="f-tx"><h2 id="fi-nom">${p.nom}</h2><p>${nomsIng(p)}.</p>${COTE[p.id] ? `<p class="cote-n">${tr(COTE[p.id])}</p>` : ''}<p class="al">${T('allerg')} : ${p.al.map(a => tr(ALLERGENES[a])).join(', ')}</p><div class="formats" role="radiogroup" aria-label="${T('h_formats')}">${['part', 'normale', 'maxi'].map(k => p[k] == null ? `<p class="mini">${T('pas_part')}</p>` : `<label><input type="radio" name="fo" value="${k}" ${Q.k === k ? 'checked' : ''}><span>${tr(TX.prix_en[k])}<b>${euro(p[k])}</b></span></label>`).join('')}</div></div></div><div class="pied">${pas(Q.q, 'data-q', p.nom)}<button class="btn plein grand" data-ok></button></div>`; majFiche();
}
const majFiche = () => { $('[data-ok]', fiche).innerHTML = `<span>${T('ajouter')}</span><strong>${euro(P(Q.id)[Q.k] * Q.q)}</strong>`; $('output', fiche).textContent = Q.q; $('[data-d="-1"]', fiche).disabled = Q.q < 2; };
fiche.addEventListener('change', e => { if (e.target.name === 'fo') { Q.k = format = e.target.value; majFiche(); } });
fiche.addEventListener('click', e => { const d = e.target.closest('[data-d]'); if (d) { Q.q = bor(Q.q + +d.dataset.d, 1, 40); majFiche(); } if (e.target.closest('[data-ok]')) { const p = P(Q.id); mettre(Q.k, [Q.id], Q.q); fiche.close(); dire(`${Q.q} × ${p.nom}`); } });
document.addEventListener('click', e => { const d = e.target.closest?.('dialog.feuille'); if (d && (e.target === d || e.target.closest('[data-x]'))) d.close(); });

/* ---------- maxi trois goûts ---------- */
const dt = $('[data-dtrio]'); let trio = [];
function ouvrirTrio() { trio = []; dt.innerHTML = `${croix()}<div class="corps"><div class="t-tete"><span class="d-trio" data-t-disque></span><div><h2 id="tr-t">${T('tr_t')}</h2><p data-t-noms></p></div></div><ul class="choix-l">${CARTE.map(p => `<li><button data-g="${p.id}" aria-pressed="false"><span class="planche"><img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy"></span><span class="tx"><b class="nom">${p.nom}</b><span class="ing">${nomsIng(p)}</span></span><span class="coche">${$S('ok')}</span></button></li>`).join('')}</ul></div><div class="pied"><button class="btn plein grand" data-ok></button></div>`; majTrio(); dt.showModal(); $('.corps', dt).scrollTop = 0; }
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
  da.innerHTML = `${croix()}<div class="corps"><h2 id="ta-t">${T('c_t')}</h2><div class="q en-ligne"><span>${T('t_pers')}</span>${pas(C.n, 'data-n="n"', T('t_pers'))}</div><div class="q en-ligne"><span>${T('t_veg')}</span>${pas(C.v, 'data-n="v"', T('t_veg'))}</div><div class="q"><span>${T('c_faim')}</span><div class="choix">${[[2, 'c_1'], [3, 'c_2'], [4, 'c_3']].map(([v, k]) => `<label><input type="radio" name="faim" value="${v}" ${C.f === v ? 'checked' : ''}><span>${T(k)}</span></label>`).join('')}</div></div><ul class="lignes propose">${R.L.map(x => `<li><span class="mini-d">${disque(x)}</span><div><b>${x.q > 1 ? x.q + ' × ' : ''}${nomLigne(x)}</b><span>${detail(x)}</span></div><strong>${euro(prix1(x) * x.q)}</strong></li>`).join('')}</ul><button class="lien" data-autre>${$S('des')}${T('b_autre')}</button><p class="total"><span>${{ fr: `${R.parts} parts, environ ${par} par personne`, en: `${R.parts} slices, about ${par} each`, de: `${R.parts} Stücke, rund ${par} pro Person`, pt: `${R.parts} fatias, cerca de ${par} por pessoa` }[LANGUE]}</span><strong>${euro(R.prix)}</strong></p></div><div class="pied"><button class="btn plein grand" data-ok><span>${T('b_ajc')}</span></button></div>`; $('.corps', da).scrollTop = y;
}
$('[data-ouvrir-tablee]').onclick = () => { peindreTablee(); da.showModal(); $('.corps', da).scrollTop = 0; };
da.addEventListener('change', e => { if (e.target.name === 'faim') { C.f = +e.target.value; peindreTablee(); $('[name=faim]:checked', da).focus({ preventScroll: true }); } });
da.addEventListener('click', e => { const d = e.target.closest('[data-d]'); if (d) { const k = d.parentElement.dataset.n; C[k] = bor(C[k] + +d.dataset.d, k === 'n' ? 1 : 0, k === 'n' ? 40 : C.n); peindreTablee(); $(`[data-n=${k}] [data-d="${d.dataset.d}"]`, da).focus({ preventScroll: true }); } if (e.target.closest('[data-autre]')) { C.g++; peindreTablee(); $('[data-autre]', da).focus({ preventScroll: true }); } if (e.target.closest('[data-ok]')) { C.R.L.forEach(x => mettre(x.k, x.ids, x.q)); aller('commande'); } });

/* ---------- allergies ---------- */
const dg = $('[data-dallergies]');
function ouvrirAllergies() { peindreAllergies(); dg.showModal(); }
function peindreAllergies() { const n = visibles().length; dg.innerHTML = `${croix()}<div class="corps"><h2 id="al-t">${T('al_t')}</h2><p>${T('al_p')}</p><div class="puces larges" role="group">${[7, 8, 4, 2, 14, 3].map(a => `<button data-a="${a}" aria-pressed="${F.evite.has(a)}">${tr(ALLERGENES[a])}</button>`).join('')}</div><p class="mini">${T('al_glu')}</p></div><div class="pied"><button class="btn plein grand" data-x>${{ fr: `Voir ${n} pizza${n > 1 ? 's' : ''}`, en: `See ${n} pizza${n === 1 ? '' : 's'}`, de: `${n} Pizz${n === 1 ? 'a' : 'en'} zeigen`, pt: `Ver ${n} pizza${n === 1 ? '' : 's'}` }[LANGUE]}</button></div>`; }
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
  const j = $('[data-jour]'), h = $('[data-heure]'), jv = j.value, hv = h.value, e = etat(), vite = e.ouvert && e.reste >= REGLAGES.preparation, J = [0, 1, 2, 3, 4, 5, 6].filter(n => creneaux(n, 15, 15, REGLAGES.preparation).length || (!n && vite));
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
function peindreEnvoye(txt) { $('[data-envoye]').innerHTML = `<h2>${T('env_t')}</h2><p>${T('env_p')}</p><p class="gestes"><a class="btn plein" href="${esc(sms(txt))}">${T('env_re')}</a>${REGLAGES.whatsapp ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${LIEU.tel.slice(1)}?text=${encodeURIComponent(txt)}">WhatsApp</a>` : ''}<a class="btn" href="${LIENS.tel}">${$S('tel')}${LIEU.telAffiche}</a></p><p class="gestes"><button class="lien" data-modifier>${T('env_mod')}</button><button class="lien" data-vider>${tr(['Vider la commande', 'Clear the order', 'Bestellung leeren', 'Esvaziar a encomenda'])}</button></p>`; }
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

/* ---------- accueil ---------- */
function peindreAccueil() {
  $('[data-vraies]').innerHTML = AU_COMPTOIR.map(L => `<li><img src="${VRAI[L[0]][0]}" alt="" width="1400" height="1177" loading="lazy"><div>${L.map(id => `<button data-voir="${id}"><span><b class="nom">${P(id).nom}</b><span>${euro(P(id).part)} ${tr(TX.u.part)}</span></span><span class="plus fixe">${$S('plus')}</span></button>`).join('')}</div></li>`).join('');
  const min = k => euro(Math.min(...CARTE.map(p => p[k] ?? 99))), v = IMG('pizza'), D = { part: sec(v, 60, 45, 'transform:translate(-8%,38%) scale(1.75) rotate(-82.5deg);'), normale: `<img src="${v}" alt="" style="transform:scale(.74)">`, maxi: `<img src="${v}" alt="">`, trois: sec(img('margherita'), 0, 120) + sec(img('numana'), 120, 120) + sec(img('vegetariana'), 240, 120) };
  $('[data-tailles]').innerHTML = ['part', 'normale', 'maxi', 'trois'].map(k => `<li><button data-taille="${k}"><span class="d-taille">${D[k]}</span><span class="tx"><b class="nom">${tr(TX.la[k])}</b><span>${k === 'trois' ? '' : T('des') + ' '}<b>${k === 'trois' ? euro(PRIX_TROIS_GOUTS) : min(k)}</b></span></span></button></li>`).join('');
  $('[data-noms]').innerHTML = Object.keys(COTE).map(id => `<li><button data-voir="${id}">${P(id).nom}</button></li>`).join(''); $('[data-r-trio]').innerHTML = D.trois; $('[data-p-trio]').textContent = euro(PRIX_TROIS_GOUTS);
}
$('[data-tailles]').onclick = e => { const k = e.target.closest('[data-taille]')?.dataset.taille; if (!k) return; hauteur.carte = 0; if (k !== 'trois') format = k; aller('carte'); if (k === 'trois') ouvrirTrio(); };

/* ---------- état, langue, démarrage ---------- */
function peindreEtat() {
  const h = horloge(), e = etat(h), p = phraseEtat(e), s = p.titre + (e.ouvert ? ' ' : ', ') + p.suite, prem = creneaux(0, 5, 15, REGLAGES.preparation)[0], auj = e.veille ? (h.js + 6) % 7 : h.js;
  $('[data-statut]').textContent = p.titre; $('[data-statut2]').textContent = p.suite; $$('.statut,[data-i-etat]').forEach(x => x.classList.toggle('ferme', !e.ouvert)); $('[data-u-etat]').textContent = $('[data-i-etat]').textContent = s; $('[data-u-heures]').textContent = `${e.veille ? nomJour(auj).replace(/^./, c => c.toUpperCase()) : T('auj')} : ${HORAIRES[auj].map(x => plage(x)).join(', ')}`;
  $('[data-accueil]').textContent = e.ouvert ? `${s}.${prem ? ' ' + { fr: `Retrait possible dès ${heureL(prem)}.`, en: `Pick up from ${heureL(prem)}.`, de: `Abholung ab ${heureL(prem)}.`, pt: `Levantamento a partir das ${heureL(prem)}.` }[LANGUE] : ''}` : `${s}. ${{ fr: 'Préparez votre commande, elle attendra l’ouverture.', en: 'Build your order now, for when we open.', de: 'Stellen Sie Ihre Bestellung schon jetzt für später zusammen.', pt: 'Prepare já a encomenda para quando abrirmos.' }[LANGUE]}`;
  $('[data-heures]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(j => `<tr${j === auj ? ' class="auj"' : ''}><th scope="row">${nomJour(j)}</th><td>${HORAIRES[j].map(x => `<span>${plage(x)}</span>`).join('')}</td></tr>`).join(''); const f = avisFerie(); $('[data-ferie]').hidden = !f; $('[data-ferie]').textContent = f;
  const nuit = h.min < 480 || h.min >= 1050, fa = $('[data-facade]'); if (fa.dataset.nuit !== String(nuit)) { fa.dataset.nuit = nuit; fa.src = nuit ? IMG('photos/facade-nuit') : IMG('photos/facade-jour'); }
}
function langue(l) {
  LANGUE = l; document.documentElement.lang = l; memoire.ecrire('langue', l); $('[data-langue]').value = l; $$('[data-t]').forEach(e => e.textContent = T(e.dataset.t)); $('[data-cherche]').placeholder = T('f_cherche'); $$('nav').forEach(n => n.setAttribute('aria-label', $$('a', n).map(a => a.textContent.trim()).filter(Boolean).join(', ')));
  peindreAccueil(); peindreEnvies(); peindreListe(); peindreChoix(); peindreQuand(); peindreEtat(); peindreResa(); peindreCommande(); if (envoye) peindreEnvoye(message()); document.title = tr(TX.titres[vue]) + (vue === 'accueil' ? '' : ' | Al Taglio');
}
$('[data-langue]').onchange = e => langue(e.target.value);
$('[data-copier]').onclick = async e => { const s = $('span', e.currentTarget), ok = await copier('Al Taglio, 28 rue des Bains, L-1212 Luxembourg'); s.textContent = ok ? T('copie') : '28 rue des Bains'; setTimeout(() => s.textContent = T('b_copier'), 2000); };
cmd.elements.nom.value = resa.elements.nom.value = memoire.lire('nom') || '';
langue(LANGUES.includes(memoire.lire('langue')) ? memoire.lire('langue') : !APERCU && LANGUES.find(l => navigator.language?.startsWith(l)) || 'fr');
afficher(deAdresse()); addEventListener('hashchange', () => { const v = deAdresse(); if (v !== vue && VUES.includes(location.hash.slice(1))) afficher(v, true); });
setInterval(() => { peindreEtat(); if (!cmd.contains(document.activeElement)) { peindreQuand(); peindreTicket(); } }, 30000);
