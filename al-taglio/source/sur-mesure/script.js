/* PIZZAS_RENDUES : les 25 illustrations sont utilisées */
/* ---------- réglages à valider avec le restaurant ---------- */
const REGLAGES = {
  preparation: 20,        // minutes entre la commande et le premier retrait proposé
  livraison: false,       // true : ajoute « En livraison » et le champ adresse
  paiementLien: true,     // le restaurant répond au SMS avec son lien de paiement (Payconiq, SumUp, Stripe…)
  whatsapp: false         // true si le numéro répond aussi sur WhatsApp
};
/* ordre des langues : fr, en, de, pt */
const TX = {
  saut: ['Aller à la carte', 'Skip to the menu', 'Zur Karte springen', 'Saltar para a ementa'], n2: ['Réserver', 'Book', 'Reservieren', 'Reservar'], n3: ['Venir', 'Visit', 'Anfahrt', 'Visitar'],
  h1: ['Al Taglio, pizza à la part, 28 rue des Bains à Luxembourg', 'Al Taglio, pizza by the slice, 28 rue des Bains, Luxembourg', 'Al Taglio, Pizza im Stück, 28 rue des Bains in Luxemburg', 'Al Taglio, pizza à fatia, 28 rue des Bains, Luxemburgo'],
  menu: ['Menu', 'Menu', 'Menü', 'Menu'], n_carte: ['La carte', 'The menu', 'Speisekarte', 'A ementa'], preced: ['Pizza précédente', 'Previous pizza', 'Vorherige Pizza', 'Pizza anterior'], suiv: ['Pizza suivante', 'Next pizza', 'Nächste Pizza', 'Pizza seguinte'],
  geste: ['Descendez pour l’ouvrir', 'Scroll to open it up', 'Scrollen und hineinschauen', 'Desça para a abrir'],
  aj_part: ['Ajouter la part', 'Add a slice', 'Ein Stück dazu', 'Adicionar a fatia'], aj_normale: ['Ajouter l’entière', 'Add a whole one', 'Ganze Pizza dazu', 'Adicionar a inteira'], aj_maxi: ['Ajouter la maxi', 'Add a maxi', 'Maxi dazu', 'Adicionar a maxi'],
  couche: ['couche par couche.', 'layer by layer.', 'Schicht für Schicht.', 'camada a camada.'], pate: ['la pâte', 'the dough', 'der Teig', 'a massa'],
  f_four: ['Au four.', 'Into the oven.', 'Ab in den Ofen.', 'Para o forno.'], f_four_p: ['La pâte gonfle, les bords dorent.', 'The dough puffs up, the crust turns golden.', 'Der Teig geht auf, der Rand wird goldbraun.', 'A massa cresce, a borda fica dourada.'],
  f_coupe: ['Huit parts.', 'Eight slices.', 'Acht Stücke.', 'Oito fatias.'], f_boite: ['Et dans la boîte.', 'And into the box.', 'Und ab in die Schachtel.', 'E para a caixa.'], f_boite_p: ['Choisissez le format, elle rejoint votre commande.', 'Pick a size and it joins your order.', 'Größe wählen, und sie kommt in Ihre Bestellung.', 'Escolha o tamanho e ela junta-se à encomenda.'],
  h_carte: ['Les vingt-cinq.', 'All twenty-five.', 'Alle 25.', 'As vinte e cinco.'], e_t: ['J’ai envie de…', 'I’m craving…', 'Ich habe Lust auf…', 'Apetece-me…'], e_p: ['Touchez une fois pour en avoir, deux fois pour l’éviter.', 'Tap once to include it, twice to avoid it.', 'Einmal tippen: mit. Zweimal tippen: ohne.', 'Toque uma vez para incluir, duas para evitar.'], avec: ['avec', 'with', 'mit', 'com'], sans: ['sans', 'without', 'ohne', 'sem'],
  t_pers: ['Personnes', 'People', 'Personen', 'Pessoas'], t_veg: ['Sans viande ni poisson', 'No meat or fish', 'Ohne Fleisch und Fisch', 'Sem carne nem peixe'], s_m: ['Maxis trois goûts', 'Three-flavour maxis', 'Maxis, drei Sorten', 'Maxis de três sabores'], s_p: ['À la part', 'By the slice', 'Stückweise', 'À fatia'], t_style: ['Servies comment ?', 'Served how?', 'Wie serviert?', 'Servidas como?'],
  b_mettre: ['Mettre dans ma boîte', 'Put it in my box', 'In meine Schachtel', 'Pôr na minha caixa'], b_autre: ['Une autre idée', 'Another idea', 'Andere Idee', 'Outra ideia'], voir3d: ['La voir en 3D', 'See it in 3D', 'In 3D ansehen', 'Ver em 3D'], h_maint: ['Revenir à maintenant', 'Back to now', 'Zurück zu jetzt', 'Voltar a agora'],
  avis_p: ['Vous avez goûté ? Votre photo aide ceux qui hésitent devant la vitre.', 'Tried it? Your photo helps people still hesitating at the window.', 'Schon probiert? Ihr Foto hilft allen, die noch vor der Theke überlegen.', 'Já provou? A sua foto ajuda quem ainda hesita diante da montra.'], avis_b: ['Donner mon avis sur Google', 'Leave a Google review', 'Auf Google bewerten', 'Deixar opinião no Google'],
  b_combien: ['On est combien ?', 'How many are we?', 'Wie viele sind wir?', 'Quantos somos?'], b_filtrer: ['Filtrer', 'Filter', 'Filtern', 'Filtrar'],
  f_cherche: ['Chercher', 'Search', 'Suchen', 'Procurar'], f_ph: ['Truffe, chèvre, saumon…', 'Truffle, goat cheese, salmon…', 'Trüffel, Ziegenkäse, Lachs…', 'Trufa, queijo de cabra, salmão…'], f_evite: ['Je ne veux pas de', 'I avoid', 'Ohne', 'Sem'],
  f_gluten: ['Toutes les pâtes contiennent du gluten. Allergie sévère : appelez-nous avant de commander.', 'All our dough contains gluten. Severe allergy: call us before ordering.', 'Jeder Teig enthält Gluten. Bei schwerer Allergie bitte vorher anrufen.', 'Todas as massas contêm glúten. Alergia grave: ligue antes de encomendar.'],
  h_boite: ['Votre boîte', 'Your box', 'Ihre Schachtel', 'A sua caixa'], fermer: ['Fermer', 'Close', 'Schließen', 'Fechar'], vide: ['Elle est vide. Touchez + sur une pizza : la part vient se ranger ici.', 'It’s empty. Tap + on a pizza: the slice lands here.', 'Noch leer. Tippen Sie bei einer Pizza auf +: Das Stück landet hier.', 'Está vazia. Toque em + numa pizza: a fatia vem para aqui.'],
  total: ['Total', 'Total', 'Summe', 'Total'], l_mode: ['Vous la prenez comment ?', 'How would you like it?', 'Wie möchten Sie sie?', 'Como prefere?'], emporter: ['À emporter', 'Takeaway', 'Zum Mitnehmen', 'Para levar'], place: ['Sur place', 'Eat in', 'Hier essen', 'Comer cá'], livraison: ['En livraison', 'Delivery', 'Lieferung', 'Entrega'],
  l_adresse: ['Adresse de livraison', 'Delivery address', 'Lieferadresse', 'Morada de entrega'], l_quand: ['Pour quand ?', 'When for?', 'Für wann?', 'Para quando?'], l_jour: ['Jour', 'Day', 'Tag', 'Dia'], l_heure: ['Heure', 'Time', 'Uhrzeit', 'Hora'], l_nom: ['Votre prénom', 'Your first name', 'Ihr Vorname', 'O seu nome'], l_note: ['Un mot pour la cuisine (facultatif)', 'A note for the kitchen (optional)', 'Hinweis für die Küche (optional)', 'Uma nota para a cozinha (opcional)'],
  l_paie: ['Vous payez comment ?', 'How will you pay?', 'Wie zahlen Sie?', 'Como paga?'], comptoir: ['Au comptoir', 'At the counter', 'An der Theke', 'No balcão'], lien: ['Par lien sécurisé', 'By secure link', 'Per sicherem Link', 'Por link seguro'],
  p_lien: ['Le restaurant vous envoie le lien par SMS avec sa confirmation.', 'The restaurant texts you the link with its confirmation.', 'Das Restaurant schickt den Link per SMS mit der Bestätigung.', 'O restaurante envia o link por SMS com a confirmação.'],
  b_sms: ['Commander par SMS', 'Order by text', 'Per SMS bestellen', 'Encomendar por SMS'], p_sms: ['Votre téléphone ouvre un SMS déjà écrit, en français pour la cuisine. Vous l’envoyez, le restaurant vous répond.', 'Your phone opens a ready-written text, in French for the kitchen. You send it, the restaurant replies.', 'Ihr Handy öffnet eine fertige SMS, auf Französisch für die Küche. Sie senden sie ab, das Restaurant antwortet.', 'O telemóvel abre um SMS já escrito, em francês para a cozinha. Envia, e o restaurante responde.'],
  b_ticket: ['Lire le message', 'Read the message', 'Nachricht lesen', 'Ler a mensagem'], b_cticket: ['Copier le message', 'Copy the message', 'Nachricht kopieren', 'Copiar a mensagem'], copie: ['Copié', 'Copied', 'Kopiert', 'Copiado'],
  h_table: ['Une table ?', 'A table?', 'Ein Tisch?', 'Uma mesa?'], b_resa: ['Demander la table par SMS', 'Request the table by text', 'Tisch per SMS anfragen', 'Pedir a mesa por SMS'], p_resa: ['La table est à vous quand le restaurant a répondu oui.', 'The table is yours once the restaurant says yes.', 'Der Tisch gehört Ihnen, sobald das Restaurant zusagt.', 'A mesa é sua quando o restaurante responder que sim.'],
  h_vrai: ['Le comptoir, en vrai.', 'The counter, for real.', 'Die Theke, in echt.', 'O balcão, ao vivo.'], ville: ['L-1212 Luxembourg, Ville-Haute', 'L-1212 Luxembourg, Upper Town', 'L-1212 Luxemburg, Oberstadt', 'L-1212 Luxemburgo, Cidade Alta'], b_copier: ['Copier l’adresse', 'Copy the address', 'Adresse kopieren', 'Copiar a morada'], h_heures: ['Horaires', 'Opening hours', 'Öffnungszeiten', 'Horário'], credit: ['Site réalisé par', 'Website by', 'Website von', 'Site feito por'], b_voir: ['Voir la boîte', 'Open the box', 'Schachtel öffnen', 'Ver a caixa'],
  m_part: ['À la part', 'By the slice', 'Stückweise', 'À fatia'], m_normale: ['Entière', 'Whole', 'Ganz', 'Inteira'], m_maxi: ['Maxi', 'Maxi', 'Maxi', 'Maxi'], m_trois: ['Trois goûts', 'Three flavours', 'Drei Sorten', 'Três sabores'],
  i_part: ['Chaque + coupe une part. Huit parts remplissent une boîte.', 'Each + cuts a slice. Eight slices fill a box.', 'Jedes + schneidet ein Stück ab. Acht Stücke füllen eine Schachtel.', 'Cada + corta uma fatia. Oito fatias enchem uma caixa.'], i_normale: ['Une pizza entière, un seul goût.', 'One whole pizza, one flavour.', 'Eine ganze Pizza, eine Sorte.', 'Uma pizza inteira, um sabor.'], i_maxi: ['Huit parts, un seul goût.', 'Eight slices, one flavour.', 'Acht Stücke, eine Sorte.', 'Oito fatias, um só sabor.'], i_trois: ['Choisissez trois pizzas, elles se partagent une maxi.', 'Pick three pizzas to share one maxi.', 'Wählen Sie drei Pizzen für eine Maxi.', 'Escolha três pizzas para uma maxi.'],
  toutes: ['Toutes', 'All', 'Alle', 'Todas'], rosse: ['À la tomate', 'With tomato', 'Mit Tomate', 'Com tomate'], bianche: ['Sans tomate', 'No tomato', 'Ohne Tomate', 'Sem tomate'], veg: ['Sans viande ni poisson', 'No meat or fish', 'Ohne Fleisch und Fisch', 'Sem carne nem peixe'], mer: ['De la mer', 'From the sea', 'Aus dem Meer', 'Do mar'],
  aucune: ['Aucune pizza ne correspond.', 'No pizza matches.', 'Keine Pizza passt.', 'Nenhuma pizza corresponde.'], effacer: ['Tout effacer', 'Clear all', 'Alles löschen', 'Limpar tudo'], pas_part: ['Entière ou maxi seulement', 'Whole or maxi only', 'Nur ganz oder Maxi', 'Só inteira ou maxi'],
  choisir: ['Choisir', 'Choose', 'Wählen', 'Escolher'], ajouter: ['Ajouter', 'Add', 'Hinzufügen', 'Adicionar'], hasard: ['Au hasard', 'Surprise me', 'Zufällig', 'Ao acaso'], gout: ['Goût', 'Flavour', 'Sorte', 'Sabor'], retirer: ['Retirer', 'Remove', 'Entfernen', 'Retirar'], ajoutee: ['ajoutée', 'added', 'hinzugefügt', 'adicionada'],
  asap: ['Dès que possible', 'As soon as possible', 'So bald wie möglich', 'Logo que possível'], nuit: ['Cette nuit', 'Tonight', 'Heute Nacht', 'Esta noite'], auj: ['Aujourd’hui', 'Today', 'Heute', 'Hoje'], demain: ['Demain', 'Tomorrow', 'Morgen', 'Amanhã'], matin: ['du matin', '', 'morgens', 'da manhã'],
  prix_en: { part: ['La part', 'Slice', 'Stück', 'Fatia'], normale: ['Entière', 'Whole', 'Ganz', 'Inteira'], maxi: ['Maxi', 'Maxi', 'Maxi', 'Maxi'] }, allerg: ['Allergènes', 'Allergens', 'Allergene', 'Alergénios'],
  manque_nom: ['Il manque votre prénom : le restaurant s’en sert pour appeler votre commande.', 'Please add your first name: the restaurant uses it to call your order.', 'Bitte Ihren Vornamen angeben, damit die Bestellung aufgerufen werden kann.', 'Falta o seu nome: o restaurante usa-o para chamar a encomenda.'], manque_adr: ['Il manque l’adresse de livraison.', 'Please add the delivery address.', 'Bitte die Lieferadresse angeben.', 'Falta a morada de entrega.'], manque_nom_r: ['Il manque votre nom.', 'Please add your name.', 'Bitte Ihren Namen angeben.', 'Falta o seu nome.'],
  env_t: ['Il reste à appuyer sur envoyer.', 'Now press send.', 'Jetzt noch auf Senden tippen.', 'Falta carregar em enviar.'], env_p: ['Le SMS est prêt dans votre téléphone. La commande est prise en compte quand le restaurant vous répond.', 'The text is ready on your phone. Your order counts once the restaurant replies.', 'Die SMS liegt bereit. Die Bestellung gilt, sobald das Restaurant antwortet.', 'O SMS está pronto. A encomenda conta quando o restaurante responder.'], env_re: ['Rouvrir le SMS', 'Open the text again', 'SMS erneut öffnen', 'Reabrir o SMS'], env_vider: ['Vider la boîte', 'Empty the box', 'Schachtel leeren', 'Esvaziar a caixa'], env_mod: ['Modifier la commande', 'Change the order', 'Bestellung ändern', 'Alterar a encomenda'],
  qr_t: ['Terminez sur votre téléphone', 'Finish on your phone', 'Am Handy abschließen', 'Termine no telemóvel'], qr_p: ['Visez ce code avec l’appareil photo : le SMS s’ouvre déjà écrit. Il reste à l’envoyer.', 'Point your camera at this code: the text opens ready-written. Just send it.', 'Code mit der Kamera scannen: Die SMS öffnet sich fertig geschrieben. Nur noch senden.', 'Aponte a câmara para este código: o SMS abre já escrito. Basta enviar.'], qr_ouvrir: ['Ouvrir un SMS ici', 'Open a text here', 'SMS hier öffnen', 'Abrir um SMS aqui'],
  c_t: ['On est combien ?', 'How many are we?', 'Wie viele sind wir?', 'Quantos somos?'], c_faim: ['Et on a faim ?', 'And how hungry?', 'Und der Hunger?', 'E a fome?'], c_1: ['Un peu', 'A little', 'Ein bisschen', 'Pouca'], c_2: ['Normal', 'Normal', 'Normal', 'Normal'], c_3: ['Très', 'Very', 'Groß', 'Muita'],
  resa_ph: [(p, j, h, n) => `Une table pour ${p}, ${j} à ${h}, au nom de ${n}.`, (p, j, h, n) => `A table for ${p}, ${j} at ${h}, under the name ${n}.`, (p, j, h, n) => `Ein Tisch für ${p}, ${j} um ${h}, auf den Namen ${n}.`, (p, j, h, n) => `Uma mesa para ${p}, ${j} às ${h}, em nome de ${n}.`]
};
const T = k => tr(TX[k]), P = id => CARTE.find(p => p.id === id), img = id => IMG('pizzas/' + id), $S = s => `<svg class="i"><use href="#i-${s}"/></svg>`;
const POLI = { fr: n => n === 1 ? '1 personne' : n + NB + 'personnes', en: n => n === 1 ? '1 person' : n + ' people', de: n => n === 1 ? '1 Person' : n + ' Personen', pt: n => n === 1 ? '1 pessoa' : n + ' pessoas' };
/* un secteur de pizza : image masquée entre deux angles */
const sec = (id, a, n, extra = '') => `<img class="sec" src="${img(id)}" alt="" width="520" height="520" style="--a:${a}deg;--n:${n}deg;${extra}">`;
const large = matchMedia('(min-width:1080px)');
/* une couleur par pizza ; 1 = texte blanc, 0 = texte foncé */
const TEINTES = { margherita: ['#12813F', 1], marinara: ['#1D4FA3', 1], 'prosciutto-funghi': ['#F6AFA6', 0], '4-stagioni': ['#F26B3A', 0], '4-formaggi': ['#FFD65A', 0], diavola: ['#D4161C', 1], tonno: ['#8CC6E8', 0], 'gamberetti-zucchine': ['#F78C6B', 0], 'patate-salsiccia': ['#F2C14E', 0], vegetariana: ['#5B2A6E', 1], parma: ['#1F6F54', 1], mortadella: ['#F7A6B5', 0], 'patate-wurstel': ['#F5A623', 0], capricciosa: ['#0F6E6A', 1], anconetana: ['#143F73', 1], evandro: ['#FFB703', 0], numana: ['#0B7285', 1], sirolo: ['#C92C66', 1], loreto: ['#A8201A', 1], 'due-sorelle': ['#0A63B0', 1], 'monte-conero': ['#2F4F2C', 1], castelfidardo: ['#A5C64B', 0], azzurra: ['#2C6CCB', 1], norcina: ['#2A211C', 1], carbonara: ['#FFCF3F', 0] };
const FONCE = '#1B1410', teinte = id => `--f:${TEINTES[id][0]};--e:${TEINTES[id][1] ? '#fff' : FONCE}`;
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
/* ingrédient de la carte -> morceaux dessinés */
const SPR = { anchois: ['anchois'], ail: ['ail'], basilic: ['basilic'], origan: ['origan'], champignons: ['champignon'], jambon: ['jambon'], olives: ['olives'], artichauts: ['artichaut'], scamorza: ['scamorza'], chevre: ['chevre'], gorgonzola: ['gorgonzola'], salami: ['salami'], thon: ['thon'], oignon: ['oignon'], crevettes: ['crevette'], courgettes: ['courgette'], saucisse: ['saucisse'], patate: ['patates'], parmesan: ['copeaux', 'rape'], romarin: ['romarin'], aubergine: ['aubergine'], poivrons: ['poivrons'], cerises: ['cerises'], parme: ['parme'], roquette: ['roquette'], grana: ['copeaux'], mortadelle: ['mortadelle'], burrata: ['burrata'], pistache: ['pistache'], pesto: ['pesto'], wurstel: ['wurstel'], pecorino: ['rape'], bacon: ['bacon'], saumon: ['saumon'], ricotta: ['ricotta'], mer: ['calamars', 'moules', 'crevette'], cepes: ['cepes'], noix: ['noix'], carbonara: ['carbonara'], truffe: ['truffe'], poivre: ['poivre'] };
const vignette = (k, v = 0) => { const c = POSES.noms.indexOf(SPR[k][0]) * POSES.var + v; return `<i class="vig" style="background-position:${c % POSES.cols / (POSES.cols - 1) * 100}% ${Math.floor(c / POSES.cols) / (POSES.lig - 1) * 100}%"></i>`; };

/* ---------- la boîte ---------- */
let boite = (memoire.lire('boite') || []).filter(x => x && x.q > 0 && x.ids?.every(P) && ['part', 'normale', 'maxi', 'trois'].includes(x.k)), mode = 'part', trio = [null, null, null], vise = 0;
const cle = (k, ids) => k + ':' + ids.join('+'), prix1 = x => x.k === 'trois' ? PRIX_TROIS_GOUTS : P(x.ids[0])[x.k], total = () => boite.reduce((s, x) => s + prix1(x) * x.q, 0), nb = () => boite.reduce((s, x) => s + x.q, 0), qte = (k, id) => boite.find(x => cle(x.k, x.ids) === cle(k, [id]))?.q || 0;
function mettre(k, ids, d) {
  const c = cle(k, ids); let x = boite.find(y => cle(y.k, y.ids) === c); if (!x) { if (d < 0) return; x = { k, ids, q: 0 }; boite.push(x); } x.q = Math.min(40, x.q + d); if (x.q < 1) boite = boite.filter(y => y !== x);
  memoire.ecrire('boite', boite); envoye = false; peindreBoite(); ids.forEach(majPlanche); peindreRefaire();
}
/* les parts se rangent huit par boîte ; chaque pizza entière ou maxi a la sienne */
function cartons() {
  const L = [], parts = boite.filter(x => x.k === 'part').flatMap(x => Array(x.q).fill(x.ids[0])); for (let i = 0; i < parts.length; i += 8) L.push(parts.slice(i, i + 8).map((id, j) => sec(id, j * 45, 45)).join(''));
  boite.filter(x => x.k !== 'part').forEach(x => { for (let i = 0; i < x.q; i++) L.push([x.k, x.k === 'trois' ? x.ids.map((id, j) => sec(id, j * 120, 120)).join('') : `<img src="${img(x.ids[0])}" alt="" width="520" height="520">`]); }); return L;
}
function peindreBoite() {
  const n = nb(), L = cartons(), t = euro(total()); $('[data-vide]').hidden = n > 0; $('[data-commande]').hidden = !n || envoye; $('[data-envoye]').hidden = !envoye || !n;
  $('[data-boites]').innerHTML = (L.length ? L : ['']).slice(0, 12).map((h, i) => { const [k, c] = Array.isArray(h) ? h : ['part', h]; return `<div class="carton ${k}${i === (Array.isArray(L[0]) ? 0 : Math.max(0, L.filter(z => !Array.isArray(z)).length - 1)) ? ' actif' : ''}"><div class="disque">${c}</div></div>`; }).join('') + (L.length > 12 ? `<b class="reste">+${L.length - 12}</b>` : '');
  $('[data-lignes]').innerHTML = boite.map((x, i) => `<li><div><b>${x.k === 'trois' ? T('m_trois') : P(x.ids[0]).nom}</b><span>${x.k === 'trois' ? x.ids.map(d => P(d).nom).join(', ') : tr(TX.prix_en[x.k])}</span></div>${pas(x.q, `data-l="${i}"`, x.k === 'trois' ? T('m_trois') : P(x.ids[0]).nom)}<strong>${euro(prix1(x) * x.q)}</strong></li>`).join('');
  $$('[data-total],[data-total2]').forEach(e => e.textContent = t); majBarre(); peindreTicket(); peindreRefaire();
}
const pas = (q, attr, nom) => `<div class="pas" ${attr}><button type="button" data-d="-1" aria-label="${T('retirer')} ${esc(nom)}">${$S('moins')}</button><output>${q}</output><button type="button" data-d="1" aria-label="${T('ajouter')} ${esc(nom)}">${$S('plus')}</button></div>`;
/* la barre du bas suit la boîte, ou la maxi trois goûts tant qu'elle est en cours */
let barreVue = false, trioVu = false; /* une boîte déjà remplie reste joignable : la maxi ne prend la barre qu'une fois complète */
const enTrio = () => mode === 'trois' && trio.some(Boolean) && !trioVu && (trio.every(Boolean) || !nb());
function majBarre() {
  const b = $('[data-ouvrir-panier]'), t = enTrio(), n = trio.filter(Boolean).length; b.hidden = t ? false : !nb(); b.classList.toggle('en-trio', t); if (document.documentElement.classList.toggle('avec-barre', !b.hidden) !== barreVue) { barreVue = !b.hidden; if (W > 1) mesurer(); }
  if (t) { $('[data-mini]').innerHTML = trio.map((id, i) => id ? sec(id, i * 120, 120) : '').join(''); $('[data-compte]').textContent = n + '/3'; $('[data-b-voir]').textContent = n === 3 ? T('ajouter') : trio.filter(Boolean).map(id => P(id).nom).join(', '); $('[data-total3]').textContent = euro(PRIX_TROIS_GOUTS); }
  else { const L = cartons(); $('[data-mini]').innerHTML = L.length ? (Array.isArray(L[0]) ? L[0][1] : L.filter(z => !Array.isArray(z)).at(-1)) : ''; $('[data-compte]').textContent = nb(); $('[data-b-voir]').textContent = T('b_voir'); $('[data-total3]').textContent = euro(total()); }
}
$('[data-lignes]').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const i = +b.closest('[data-l]').dataset.l, d = b.dataset.d, x = boite[i]; mettre(x.k, x.ids, +d); ($(`[data-l="${i}"] [data-d="${d}"]`) || $('[data-lignes] button'))?.focus({ preventScroll: true }); });

/* ---------- la carte, une couleur par pizza ---------- */
const F = { q: '', envie: 'toutes', evite: new Set(), avec: new Set(), sans: new Set() }, plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ENVIES = { toutes: () => true, rosse: p => p.ing.includes('tomate'), bianche: p => !p.ing.includes('tomate'), veg: vegetarienne, mer: p => p.ing.some(k => ['anchois', 'thon', 'crevettes', 'saumon', 'mer'].includes(k)) };
const GOUTS = ['champignons', 'saucisse', 'burrata', 'saumon', 'salami', 'pistache', 'crevettes', 'aubergine', 'gorgonzola', 'jambon', 'patate', 'poivrons', 'mortadelle', 'chevre', 'olives', 'thon', 'parme', 'pesto', 'bacon', 'cepes', 'truffe', 'artichauts', 'courgettes', 'roquette', 'oignon', 'scamorza', 'cerises', 'noix', 'ricotta', 'anchois', 'mer', 'wurstel', 'ail', 'basilic'];
const visibles = () => { const q = plat(F.q.trim()).split(/[\s,]+/).filter(Boolean); return CARTE.filter(p => { const t = plat([p.nom, ...LANGUES.map(l => nomsIng(p, l))].join(' ')); return ENVIES[F.envie](p) && !p.al.some(a => F.evite.has(a)) && [...F.avec].every(k => p.ing.includes(k)) && !p.ing.some(k => F.sans.has(k)) && q.every(m => t.includes(m) || (m.length > 3 && m.endsWith('s') && t.includes(m.slice(0, -1)))); }); };
function disque(p) {
  const q = qte('part', p.id) % 8, a = q * 45;   // les parts prises manquent, la suivante est déjà décollée
  if (mode === 'part' && p.part) return sec(p.id, a + 45, 315 - a) + sec(p.id, a, 45, `transform:translate(${4.5 * Math.sin((a + 22.5) * Math.PI / 180)}%,${-4.5 * Math.cos((a + 22.5) * Math.PI / 180)}%)`);
  return `<img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy">${mode === 'maxi' ? '<svg viewBox="0 0 100 100"><path d="M50 4v92M4 50h92M17.500 17.500l65 65M82.500 17.500l-65 65"/></svg>' : ''}`;
}
function bas(p) {
  if (mode === 'trois') { const i = trio.map((x, j) => x === p.id ? j + 1 : 0).filter(Boolean); return `<b class="prix">${i.length ? T('gout') + ' ' + i.join(', ') : ''}</b><button class="plus txt" data-choix aria-label="${T('choisir')} ${p.nom}">${T('choisir')}</button>`; }
  const v = p[mode]; if (v == null) return `<span class="non">${T('pas_part')}</span>`; const q = qte(mode, p.id);
  return `<b class="prix">${euro(v)}</b>${q ? pas(q, 'data-tuile', p.nom) : `<button class="plus" data-d="1" aria-label="${T('ajouter')} ${p.nom}, ${euro(v)}">${$S('plus')}</button>`}`;
}
/* les ingrédients cherchés sont soulignés dans la description */
const ingHtml = p => { const t = p.ing.map(k => F.avec.has(k) ? `<mark>${tr(ING[k])}</mark>` : tr(ING[k])).join(', '); return t.replace(/^(<mark>)?(.)/, (_, m = '', c) => m + c.toUpperCase()); };
function peindrePlanches() {
  const V = visibles(); $('[data-planches]').className = 'planches m-' + mode;
  $('[data-planches]').innerHTML = V.map(p => `<li data-id="${p.id}" style="${teinte(p.id)}"${mode === 'part' && !p.part ? ' class="sans"' : ''}><button class="planche" data-voir aria-label="${p.nom}, ${T('allerg').toLowerCase()}"><span class="disque">${disque(p)}</span></button><div class="tx"><h3>${p.nom}</h3><p>${ingHtml(p)}</p></div><div class="bas">${bas(p)}</div></li>`).join('') || `<li class="rien"><p>${T('aucune')}</p><button class="btn" data-effacer>${T('effacer')}</button></li>`;
  const n = F.evite.size + (F.envie !== 'toutes') + !!F.q.trim(), b = $('[data-nf]'); b.hidden = !n; b.textContent = n; const dits = [...[...F.avec].map(k => T('avec') + ' ' + tr(ING[k])), ...[...F.sans].map(k => T('sans') + ' ' + tr(ING[k]))].join(', ');
  $('[data-indice]').innerHTML = V.length < 25 && V.length ? `<b>${V.length} / 25</b> ${dits} <button class="lien" data-effacer>${T('effacer')}</button>` : V.length ? T('i_' + mode) : '';
}
function majPlanche(id) { const l = $(`[data-planches] [data-id="${id}"]`); if (!l) return; const p = P(id), foyer = l.contains(document.activeElement) && document.activeElement.dataset.d; $('.planche .disque', l).innerHTML = disque(p); $('.bas', l).innerHTML = bas(p); if (foyer) ($(`.bas [data-d="${foyer}"]`, l) || $('.bas button', l))?.focus({ preventScroll: true }); }
function voler(l, id, k) {
  if (calme()) return; const a = $('.planche', l).getBoundingClientRect(), but = $('[data-mini]').getBoundingClientRect(); if (!but.width) return;
  const v = document.createElement('div'); v.className = 'vol'; v.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.width}px`; const q = (qte('part', id) - 1 + 8) % 8; v.innerHTML = k === 'part' ? sec(id, q * 45, 45) : `<img src="${img(id)}" alt="">`; document.body.append(v);
  const dx = but.left + but.width / 2 - a.left - a.width / 2, dy = but.top + but.height / 2 - a.top - a.width / 2, s = but.width / a.width;
  v.animate([{ transform: 'none' }, { transform: `translate(${dx * .45}px,${dy * .45 - 90}px) scale(${(1 + s) / 2}) rotate(80deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${s * .8}) rotate(180deg)`, opacity: .5 }], { duration: 560, easing: 'cubic-bezier(.4,.1,.5,1)' }).finished.finally(() => { v.remove(); $('[data-ouvrir-panier]')?.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], 260); });
}
$('[data-planches]').addEventListener('click', e => {
  if (e.target.closest('[data-effacer]')) return effacer(); const l = e.target.closest('[data-id]'); if (!l) return; const id = l.dataset.id;
  if (e.target.closest('[data-choix]')) return choisirTrio(id); if (e.target.closest('[data-voir]')) return mode === 'trois' ? choisirTrio(id) : voir(id);
  const b = e.target.closest('[data-d]'); if (b) { mettre(mode, [id], +b.dataset.d); if (+b.dataset.d > 0) voler(l, id, mode); }
});
$('[data-indice]').onclick = e => { if (e.target.closest('[data-effacer]')) effacer(); };
function effacer() { Object.assign(F, { q: '', envie: 'toutes', evite: new Set(), avec: new Set(), sans: new Set() }); $('[data-cherche]').value = ''; peindreOutils(); peindrePlanches(); }
const majEnvies = () => $$('[data-bandeau] button').forEach(b => { const k = b.dataset.g, s = F.avec.has(k) ? 'avec' : F.sans.has(k) ? 'sans' : ''; b.className = s; b.setAttribute('aria-pressed', !!s); b.setAttribute('aria-label', (s ? T(s) + ' ' : '') + tr(ING[k])); });
function peindreOutils() {
  $('[data-modes]').innerHTML = ['part', 'normale', 'maxi', 'trois'].map(k => `<button data-m="${k}" aria-pressed="${mode === k}">${T('m_' + k)}</button>`).join('');
  $('[data-envies]').innerHTML = Object.keys(ENVIES).map(k => `<button data-v="${k}" aria-pressed="${F.envie === k}">${T(k)}</button>`).join('');
  $('[data-evite]').innerHTML = [7, 8, 4, 2, 3, 14].map(n => `<button data-v="${n}" aria-pressed="${F.evite.has(n)}">${tr(ALLERGENES[n])}</button>`).join(''); $('[data-cherche]').placeholder = T('f_ph');
  const d = $('[data-bandeau]'), x = d.scrollLeft; d.innerHTML = GOUTS.map(k => `<button data-g="${k}">${vignette(k)}<span>${tr(ING[k])}</span></button>`).join(''); d.scrollLeft = x; majEnvies();
}
$('[data-bandeau]').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const k = b.dataset.g; if (F.avec.has(k)) { F.avec.delete(k); F.sans.add(k); } else if (F.sans.has(k)) F.sans.delete(k); else F.avec.add(k); majEnvies(); peindrePlanches(); };
function changerMode(k) { mode = k; if (k !== 'trois' && k !== format) { format = k; majUne(); } $$('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === k)); $('[data-trio]').hidden = k !== 'trois'; if (k === 'trois') peindreTrio(); peindrePlanches(); majBarre(); }
$('[data-modes]').onclick = e => { const b = e.target.closest('[data-m]'); if (b) changerMode(b.dataset.m); };
new IntersectionObserver(([x]) => $('.outils').classList.toggle('colle', !x.isIntersecting && x.boundingClientRect.top < 200), { rootMargin: '-100px 0px 0px' }).observe($('.envie'));
$('[data-filtrer]').onclick = e => { const f = $('#filtres'); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', !f.hidden); if (!f.hidden && large.matches) $('[data-cherche]').focus(); };
$('[data-cherche]').oninput = e => { F.q = e.target.value; peindrePlanches(); };
$('#filtres').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v, ev = b.parentElement.matches('[data-evite]'); if (ev) F.evite.has(+v) ? F.evite.delete(+v) : F.evite.add(+v); else F.envie = v; $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', ev ? F.evite.has(+x.dataset.v) : x === b)); peindrePlanches(); });

/* ---------- maxi trois goûts ---------- */
function peindreTrio() {
  const plein = trio.every(Boolean); $('[data-trio]').innerHTML = `<div class="carton grand"><span class="disque">${trio.map((id, i) => id ? sec(id, i * 120, 120) : `<i class="trou${i === vise ? ' vise' : ''}" style="--a:${i * 120}deg"></i>`).join('')}</span></div><div class="t-choix">${trio.map((id, i) => `<button data-g="${i}" aria-pressed="${i === vise}"><span>${T('gout')} ${i + 1}</span><b>${id ? P(id).nom : '…'}</b></button>`).join('')}<div class="deux"><button class="btn plein" data-trio-ok ${plein ? '' : 'disabled'}>${T('ajouter')} <strong>${euro(PRIX_TROIS_GOUTS)}</strong></button><button class="lien" data-trio-h>${$S('des')}${T('hasard')}</button></div></div>`;
}
function choisirTrio(id) { trio[vise] = id; const v = trio.findIndex(x => !x); vise = v < 0 ? (vise + 1) % 3 : v; peindreTrio(); majBarre(); $$('[data-planches] [data-id]').forEach(l => { const f = l.contains(document.activeElement) && document.activeElement.matches('[data-choix]'); $('.bas', l).innerHTML = bas(P(l.dataset.id)); if (f) $('[data-choix]', l).focus({ preventScroll: true }); }); }
$('[data-trio]').addEventListener('click', e => {
  const g = e.target.closest('[data-g]'); if (g) { vise = +g.dataset.g; peindreTrio(); $(`[data-g="${vise}"]`).focus({ preventScroll: true }); return; }
  if (e.target.closest('[data-trio-h]')) { const V = visibles().length > 2 ? visibles() : CARTE, s = [...V].sort(() => Math.random() - .5); trio = s.slice(0, 3).map(p => p.id); vise = 0; peindreTrio(); peindrePlanches(); majBarre(); }
  if (e.target.closest('[data-trio-ok]')) ajouterTrio();
});
function ajouterTrio() { if (!trio.every(Boolean)) return; const ids = [...trio]; trio = [null, null, null]; vise = 0; mettre('trois', ids, 1); peindreTrio(); peindrePlanches(); ouvrirPanier(); }

new IntersectionObserver(([x]) => { trioVu = x.isIntersecting; majBarre(); }, { threshold: .5, rootMargin: '-120px 0px 0px' }).observe($('[data-trio]'));

/* ---------- fiches ---------- */
const fiche = $('[data-fiche]');
function voir(id) {
  const p = P(id); fiche.dataset.id = id; fiche.style.cssText = teinte(id); fiche.innerHTML = `<button class="x" data-x aria-label="${T('fermer')}">${$S('croix')}</button><div class="planche grande"><span class="disque"><img src="${img(id)}" alt="" width="520" height="520"></span></div><div class="fi-tx"><h2 id="fi-nom">${p.nom}</h2><p class="ing">${nomsIng(p)}.</p>${COTE[id] ? `<p class="note">${tr(COTE[id])}</p>` : ''}<p class="doux">${T('allerg')}${LANGUE === 'fr' ? NB : ''}: ${p.al.map(a => tr(ALLERGENES[a])).join(', ')}.</p><ul class="formats">${['part', 'normale', 'maxi'].filter(k => p[k] != null).map(k => `<li><span>${tr(TX.prix_en[k])}</span><b>${euro(p[k])}</b>${pas(qte(k, id), `data-k="${k}"`, p.nom)}</li>`).join('')}</ul>${scene && !calme() ? `<button class="lien" data-3d>${$S('boite')}${T('voir3d')}</button>` : ''}</div>`; if (!fiche.open) { fiche.showModal(); fiche.scrollTop = 0; }
}
fiche.addEventListener('click', e => { if (e.target.closest('[data-3d]')) { const id = fiche.dataset.id; fiche.close(); montrer(id); scrollTo({ top: tn.offsetTop + (film ? H * 1.28 : 0), behavior: 'instant' }); return; } const b = e.target.closest('[data-d]'); if (b) { const k = b.closest('[data-k]').dataset.k, d = b.dataset.d; mettre(k, [fiche.dataset.id], +d); $(`[data-k="${k}"] output`, fiche).textContent = qte(k, fiche.dataset.id); } });
document.addEventListener('click', e => { const d = e.target.closest('dialog.fiche'); if (d && (e.target === d || e.target.closest('[data-x]'))) d.close(); });

/* ---------- la tournée : une pizza en 3D, de la carte au carton ---------- */
const tn = $('[data-tournee]'), ecran = $('[data-ecran]'), cv = $('[data-cv]'), geant = $('[data-geant]'), place = $('[data-place]'), infos = $('[data-infos]'), repli = $('[data-repli]'), couches = $('[data-couches]'), chaps = $$('[data-chap]'), theme = $('meta[name=theme-color]');
const N = CARTE.length, mod = i => ((i % N) + N) % N, bor = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), doux = x => x * x * (3 - 2 * x), entre = (x, a, b) => doux(bor((x - a) / (b - a))), mel = (a, b, k) => a + (b - a) * k, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hasardFixe = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
let scene = null, film = false; try { scene = creerScene(cv); } catch (e) { console.warn(e); }
let pos = 0, vit = 0, but = 0, ici = -1, W = 1, H = 1, hs = 1, HP = { cx: 0, cy: 0, r: 100 }, tour = 0, format = 'part', tm = 0, intro = 0, touche = performance.now(), vol3 = null, chute = 0, px = 0, py = 0, sx = 0, sy = 0, pas1 = 1;
const courante = () => CARTE[mod(Math.round(pos))], fmt = p => p[format] == null ? 'normale' : format;

/* couches d'une pizza, de la pâte au dernier ingrédient */
const nivCache = {}, PLACES = { petit: [[140, 1.17, .1], [41, 1.18, .15], [222, 1.17, .1], [-43, 1.16, .12], [205, 1.24, .25], [-24, 1.22, .25]], grand: [[168, 1.22, .2], [196, 1.24, .5], [156, 1.36, .1], [214, 1.2, .1], [184, 1.42, .7], [226, 1.38, .5], [8, 1.13, .3], [-22, 1.12, .1], [-42, 1.2, .4], [28, 1.16, .6], [30, 1.42, 1.1, 1.6], [173, 1.36, .1], [-34, 1.32, 1.3, 1.5], [234, 1.24, .3]] };
function niveaux(p) {
  if (nivCache[p.id]) return nivCache[p.id]; const L = [{ k: 'pate', base: '_pate' }], M = [], P0 = POSES.poses[p.id];
  p.ing.forEach(g => { if (g === 'tomate') L.push({ k: g, base: '_sauce' }); else if (g === 'fdl') L.push({ k: g, base: p.ing.includes('tomate') ? '_mozza' : '_creme' }); else if (g === 'safran') L.push({ k: g, base: '_safran' }); else L.push({ k: g }); const n = L.length - 1; if (SPR[g]) P0.forEach((q, i) => { if (SPR[g].includes(POSES.noms[q[0]])) M.push({ n, x: q[1], y: -q[2], s: q[3], l: -q[4], c: q[0] * POSES.var + q[5], h: hasardFixe(i + n * 31) }); }); });
  /* la ronde d'ingrédients autour de la pizza */
  const noms = [...new Set(M.map(m => m.c))], F = [], nom = c => POSES.noms[Math.floor(c / POSES.var)], fin = c => ['pistache', 'poivre', 'origan', 'rape', 'romarin'].includes(nom(c)), gros = noms.filter(c => !fin(c)), T = [...gros, ...gros, ...gros, ...noms.filter(fin)].slice(0, 15).sort((a, b) => hasardFixe(a) - hasardFixe(b));
  T.slice(0, 14).forEach((c, i) => { const m = M.find(m => m.c === c); F.push({ c, s: bor(m.s * 1.2, .06, .2), h: hasardFixe(i + 90) }); }); while (F.length < 14) F.push({ ...F[F.length % noms.length], h: hasardFixe(F.length + 7) });
  return nivCache[p.id] = { L, M, F };
}
const matieres = p => scene && ['_pate', ...niveaux(p).L.slice(1).map(l => l.base).filter(Boolean)].map(b => scene.matiere(b));

/* ---------- textes et prix de la pizza montrée ---------- */
const mesure = document.createElement('canvas').getContext('2d');
function ajuster(nom) {
  const m = parseFloat(getComputedStyle(ecran).getPropertyValue('--mx')) || 20, l = W - 2 * m, h = geant.clientHeight, mots = nom.split(' '), larg = t => { mesure.font = '100px Shrikhand, Georgia'; return mesure.measureText(t).width / 100 * 1.05; }; let best = [0, [nom]];
  const essai = L => { const t = Math.min(l / Math.max(...L.map(larg)), h / (L.length * .92 + .16)); if (t > best[0]) best = [t, L]; };
  essai([nom]); for (let i = 1; i < mots.length; i++) essai([mots.slice(0, i).join(' '), mots.slice(i).join(' ')]); if (mots.length > 3) essai([mots.slice(0, 2).join(' '), mots[2], mots.slice(3).join(' ')].filter(Boolean));
  geant.style.fontSize = best[0] + 'px'; geant.innerHTML = best[1].map(esc).join('<br>');
}
function majUne(annonce) {
  const p = courante(), k = fmt(p), t = TEINTES[p.id]; ajuster(p.nom); $('[data-u-ing]').textContent = nomsIng(p) + '.'; const n = $('[data-u-note]'), c = COTE[p.id]; n.hidden = !c; n.textContent = c ? tr(c) : '';
  $('[data-formats]').innerHTML = ['part', 'normale', 'maxi'].map(f => `<button data-fo="${f}" aria-pressed="${f === k}" ${p[f] == null ? 'disabled' : ''}><span>${tr(TX.prix_en[f])}</span><b>${p[f] == null ? '–' : euro(p[f])}</b></button>`).join('');
  $('[data-une-plus]').innerHTML = `<span>${T('aj_' + k)}</span><b>${euro(p[k])}</b>`; $('[data-prendre]').innerHTML = ['part', 'normale', 'maxi'].filter(f => p[f] != null).map(f => `<button data-pr="${f}" aria-label="${T('aj_' + f)}, ${euro(p[f])}"><span class="lg">${T('aj_' + f)}</span><span class="ct">${tr(TX.prix_en[f])}</span><b>${euro(p[f])}</b></button>`).join('');
  $('[data-ch0]').textContent = `${p.nom}, ${T('couche')}`; $('[data-ch0p]').textContent = `${T('allerg')}${LANGUE === 'fr' ? NB : ''}: ${p.al.map(a => tr(ALLERGENES[a])).join(', ')}.`; $('[data-ch3p]').textContent = T('f_boite_p');
  $('[data-ch2p]').textContent = p.part != null ? { fr: `Une maxi en fait huit : ${euro(p.part)} la part, ${euro(p.maxi)} la maxi.`, en: `A maxi makes eight: ${euro(p.part)} a slice, ${euro(p.maxi)} for them all.`, de: `Eine Maxi ergibt acht: ${euro(p.part)} pro Stück, ${euro(p.maxi)} für alle.`, pt: `Uma maxi dá oito: ${euro(p.part)} a fatia, ${euro(p.maxi)} a maxi.` }[LANGUE] : { fr: `La ${p.nom} se prend entière : ${euro(p.normale)}, ou ${euro(p.maxi)} la maxi.`, en: `${p.nom} comes whole: ${euro(p.normale)}, or ${euro(p.maxi)} for the maxi.`, de: `${p.nom} gibt es nur ganz: ${euro(p.normale)}, als Maxi ${euro(p.maxi)}.`, pt: `A ${p.nom} vende-se inteira: ${euro(p.normale)}, ou ${euro(p.maxi)} a maxi.` }[LANGUE];
  capBas = chaps[0].offsetTop + chaps[0].offsetHeight + 34; couches.innerHTML = niveaux(p).L.map(l => `<p>${l.k === 'pate' ? T('pate') : tr(ING[l.k])}</p>`).join(''); tn.classList.toggle('clair', !t[1]); tn.style.setProperty('--f', t[0]); tn.style.setProperty('--e', t[1] ? '#fff' : FONCE); tn.style.setProperty('--sur', t[1] ? t[0] : t[0]); theme.content = t[0];
  repli.src = img(p.id); $('[data-aide]').innerHTML = `<span>${T('geste')}</span>${$S('fleche')}`; $('[data-aide]').hidden = !film; if (annonce) $('[data-annonce]').textContent = `${p.nom}. ${nomsIng(p)}. ${euro(p[k])}`;
  if (scene) { matieres(p); [0, 1, -1].forEach(d => scene.matiere(CARTE[mod(ici + d)].id)); } sale = true;
}
let sale = true, G = false, bord = -1e3, boiteY = [250, 500];
const deuxCol = matchMedia('(min-width:900px),(min-width:640px) and (max-height:560px)');
function aller(i, tout) { but = i; touche = performance.now(); if (tout || !scene || calme()) { pos = but; vit = 0; if (mod(Math.round(pos)) !== ici) { ici = mod(Math.round(pos)); majUne(); } } reveil(); }
/* par le plus court chemin, sans faire défiler vingt pizzas */
function montrer(id) { const j = CARTE.findIndex(p => p.id === id); pos = but = j; vit = 0; ici = j; majUne(); reveil(); }

/* ---------- mesures ---------- */
function mesurer() {
  const r = ecran.getBoundingClientRect(), u = $('[data-une]').getBoundingClientRect(), q = place.getBoundingClientRect(); W = r.width; H = r.height; hs = u.height; G = deuxCol.matches; bord = G ? infos.getBoundingClientRect().right + 46 : -1e3; const eT = ecran.getBoundingClientRect().top, cp = $('[data-ch3p]').getBoundingClientRect(), pr = $('[data-prendre]').getBoundingClientRect(), dec3 = chaps[3].getBoundingClientRect().top - chaps[3].offsetTop; boiteY = [cp.bottom - dec3, pr.top - dec3]; const w = q.width, h = q.height; HP = { cx: q.left + w / 2, cy: q.top - u.top + h / 2, r: Math.min(w * .475, h * .60) }; pas1 = Math.max(W * .62 + HP.r, HP.r * 2.5); scene?.taille(W, H);
  repli.style.cssText = `left:${HP.cx - HP.r}px;top:${HP.cy - HP.r}px;width:${HP.r * 2}px;height:${HP.r * 2}px`; if (ici >= 0) ajuster(CARTE[ici].nom); sale = true; reveil();
}
/* cinq plans : l'accueil, les couches, le four, la coupe, le carton */
function plan(p) {
  const g = G, bas = hs - (g || !nb() ? 0 : 74), V = [
    [0, HP.cx, HP.cy, HP.r, .66],
    ...(g ? [[1, W * .68, hs * .82, Math.min(W * .17, hs * .27), 1.12], [1.55, W * .68, hs * .82, Math.min(W * .17, hs * .27), 1.12], [2.05, W * .66, hs * .56, Math.min(W * .27, hs * .44), .98], [2.5, W * .66, hs * .55, Math.min(W * .28, hs * .46), .92], [3, W * .67, hs * .54, Math.min(W * .22, hs * .35), .30], [3.4, W * .67, hs * .54, Math.min(W * .22, hs * .35), .24], [3.85, W * .67, hs * .60, Math.min(W * .19, hs * .30), .82], [9, W * .67, hs * .60, Math.min(W * .19, hs * .30), .80]]
      : [[1, W * .69, bas * .84, Math.min(W * .275, bas * .19), 1.10], [1.55, W * .69, bas * .84, Math.min(W * .275, bas * .19), 1.10], [2.05, W * .5, bas * .62, Math.min(W * .45, bas * .33), .98], [2.5, W * .5, bas * .61, Math.min(W * .47, bas * .35), .92], [3, W * .5, bas * .61, Math.min(W * .37, bas * .28), .30], [3.4, W * .5, bas * .61, Math.min(W * .37, bas * .28), .24], [3.85, W * .5, boiteY[0] + (boiteY[1] - boiteY[0]) * .56, Math.min(W * .29, (boiteY[1] - boiteY[0]) * .37), .82], [9, W * .5, boiteY[0] + (boiteY[1] - boiteY[0]) * .56, Math.min(W * .29, (boiteY[1] - boiteY[0]) * .37), .80]])];
  let i = 0; while (i < V.length - 2 && p > V[i + 1][0]) i++; const a = V[i], b = V[i + 1], k = doux(bor((p - a[0]) / (b[0] - a[0]))); return a.map((x, j) => mel(x, b[j], k)).slice(1);
}

/* ---------- une pizza, à un instant ---------- */
function dessinerUne(i, p, t, seule) {
  const piz = CARTE[mod(i)], m = scene.matiere(piz.id), N1 = niveaux(piz), dec = i - pos, [cx, cy, r, inc] = plan(p), hero = 1 - entre(p, .1, .7), eIntro = 1 - intro;
  const ecl = Math.max(entre(p, .4, 1) * (1 - entre(p, 1.55, 2.05)), eIntro), brut = Math.max(entre(p, .2, .42) * (1 - entre(p, 2.1, 2.45)), bor(eIntro * 4)), cru = Math.max(entre(p, .3, .9) * (1 - entre(p, 1.95, 2.45)), entre(eIntro, .1, .5)), coupe = entre(p, 2.72, 3.1) * (1 - entre(p, 3.42, 3.72)), zc = entre(p, 3.42, 3.85), feu = entre(p, 1.72, 2.08) * (1 - entre(p, 2.58, 2.95));
  const spin = tour + p * 1.15 + dec * 2.5 + eIntro * eIntro * 1.6 - (zc > 0 ? 0 : 0), fF = format === 'maxi' ? 1.05 : format === 'normale' ? .84 : .97, ech = mel(1, fF + chute * 0, hero), f0 = rgb(TEINTES[piz.id][0]).map(x => (x / 255) ** 2.2);
  scene.lumiere(sx * .25, -sy * .2, feu, f0); scene.vue(cx + dec * pas1, cy, r, inc - sy * .10 * hero, sx * .16 * hero + dec * .3);
  const zP = -chute * chute * -2.2, cts = Math.cos(spin), sts = Math.sin(spin), ombre = (1 - brut * ecl) * (1 - feu * .6) * (1 - zc);
  scene.ombre(.10, -.14, -.42, 1.02 * ech + .1, .85 * ombre * (1 - bor(chute))); if (ecl > .3) scene.ombre(.04, -.06, -.12, .98, .6 * ecl * (1 - eIntro));
  if (zc > 0) { const sp = -.24; scene.ombre(.08, -.12, mel(-3.2, -.03, zc), 1.28, .8 * zc); scene.carton(mel(-3.2, -.02, doux(zc)), mel(1.98, 0, entre(p, 3.88, 4.22)), 1, sp, 1); }
  /* la version crue, en couches */
  const NL = N1.L.length, Y = G ? hs * .60 : cy - capBas, zN = n => { const y = Math.min(Y * n / (NL - 1), n * hs * .15), s = Math.sin(1.12), c = Math.cos(1.12); return 7 * y / (7 * r * s + y * c); };
  if (brut > .002) {
    N1.L.forEach((l, n) => { if (!l.base) return; const e = entre(ecl * 1.25 - .25 * (1 - n / NL), 0, 1); scene.pizza(scene.matiere(l.base), { spin, z: n ? mel(.004 * n, zN(n), e) : 0, cru: n ? 0 : cru, e: ech, relief: n ? 1 : 1 - cru * .25 }); });
    const A = N1.M.map((q, j) => { const e = bor(ecl * 1.45 - .45 * q.h), k = eIntro ? e * e : doux(e), z = mel(.052 + .003 * q.n, zN(q.n) + (eIntro ? 2 + q.h : 0), k), x = (q.x * cts - q.y * sts) * ech, y = (q.x * sts + q.y * cts) * ech, o = eIntro ? quat(q.l + spin + k * (q.h - .5) * 8, q.h * 6.28, k * 2.6 * (q.h - .3)) : quat(q.l + spin, (q.h - .5) * 1.1, k * (.42 + .5 * hasardFixe(q.h * 91))); return [x, y, z, ...o, q.s * ech, q.c, eIntro > .02 ? bor(1.6 - e * 1.4) : 1, 0]; });
    scene.morceaux(A, ecl > .95 && !eIntro ? null : .035);
  }
  /* la version cuite, par-dessus */
  if (brut < .998) {
    if (brut > .002) scene.profondeur(); const pris = hero > .5 && format === 'part' && piz.part != null ? qte('part', piz.id) % 8 : 0, leve = hero * (format === 'part' && piz.part != null ? 1 : 0) * (1 - Math.min(1, Math.abs(dec) * 2)), Kv = vol3 && vol3.id === piz.id ? vol3 : null, bat = Math.sin(t * 1.7) * .012;
    const parts = coupe < .002 && leve < .01 && !Kv ? null : k => { if (k < pris && hero > .5) return null; const a = (k + .5) * Math.PI / 4 - Math.PI / 2, x = Math.cos(a), y = -Math.sin(a), un = k === pris ? leve : 0, d = coupe * .17 + un * .135; return [(x * cts - y * sts) * d, (x * sts + y * cts) * d, un * (.13 + bat) + coupe * .02 * (k % 2), 1]; };
    scene.pizza(m, { spin, alpha: 1 - brut, parts, z: zP + mel(0, .05, zc), e: ech * (1 - .03 * zc) });
  }
  if (zc > 0) scene.carton(mel(-3.2, -.02, doux(zc)), mel(1.98, 0, entre(p, 3.88, 4.22)), 1, -.24, 2);
  /* la ronde d'ingrédients */
  const al = hero * (1 - bor(Math.abs(dec) * 1.6)) * bor(intro * 2 - 1); if (al > .02) {
    const S1 = PLACES[G ? 'grand' : 'petit'].map(([deg, d, z0, gros], j) => { const q = N1.F[j], a = deg * Math.PI / 180 + Math.sin(t * .21 + j) * .05, z = z0 + Math.sin(t * .8 + q.h * 9) * .06, o = quat(q.h * 6 + t * .16, q.h * 9, .5 + Math.sin(t * .5 + q.h * 7) * .5); return [Math.max(Math.cos(a) * d, (bord - cx) / r) + sx * z * .3, Math.sin(a) * d - sy * z * .2, z, ...o, q.s * (gros || 1), q.c, al, gros ? 1.6 : .2]; }); scene.morceaux(S1, null);
  }
  if (feu > .01) scene.braises(t);
  /* étiquettes des couches */
  if (seule) { const vis = entre(ecl, .75, 1) * (1 - bor(eIntro * 9)); couches.style.opacity = vis; if (vis > 0) [...couches.children].forEach((e, n) => { const b = scene.ecran(-1.02, 0, zN(n)); e.style.transform = `translate(${b[0] - 12}px,${b[1]}px) translate(-100%,-50%)`; e.style.maxWidth = Math.max(116, b[0] - 20) + 'px'; }); }
  return feu;
}
function dessinerVol(t) {
  if (!vol3) return; const u = bor((t - vol3.t) / .72); if (u >= 1) { vol3 = null; $('[data-ouvrir-panier]').animate?.([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], 240); return; }
  const [cx, cy, r, inc] = plan(vol3.p), k = u * u * (1.6 - .6 * u), b = $('[data-mini]').getBoundingClientRect(), bx = b.width ? b.left + b.width / 2 : W / 2, by = b.width ? b.top + b.height / 2 - ecran.getBoundingClientRect().top : hs - 40; scene.profondeur();
  scene.vue(mel(cx, bx, k), mel(cy, by, k) - Math.sin(u * Math.PI) * hs * .10, mel(r, 26, k), inc); const a = (vol3.K + .5) * Math.PI / 4 - Math.PI / 2, s = vol3.s + u * 2.4, d = .135 * (1 - k); scene.pizza(scene.matiere(vol3.id), { spin: s, z: .13, parts: q => { if (vol3.k !== 'part') return [0, 0, 0, 1]; if (q !== vol3.K) return null; const x = Math.cos(a), y = -Math.sin(a), g = mel(d, -.55, k); return [(x * Math.cos(s) - y * Math.sin(s)) * g, (x * Math.sin(s) + y * Math.cos(s)) * g, .05, 1]; } });
}

/* ---------- la boucle ---------- */
let roule = 0, capBas = 230; const progres = () => film ? bor((scrollY - tn.offsetTop) / H, 0, 9) : 0;
function reveil() { if (!roule && scene && !scene.perdue && !document.hidden) roule = requestAnimationFrame(image); }
function image(ms) {
  roule = 0; const t = ms / 1000, dt = Math.min(.05, Math.max(.001, t - tm)); tm = t; if (tn.getBoundingClientRect().bottom < 0) return; const p = progres();
  if (!doigt) { const F = 130 * (but - pos) - 21 * vit; vit += F * dt; pos += vit * dt; if (Math.abs(but - pos) < .0008 && Math.abs(vit) < .004) { pos = but; vit = 0; } }
  const n = mod(Math.round(pos)); if (n !== ici) { ici = n; majUne(); }
  const f = pos - Math.round(pos), actif = ms - touche < 45000; tour += dt * .13 * (actif ? 1 : 0) * (1 - entre(p, 2.6, 3)); sx += (px - sx) * Math.min(1, dt * 5); sy += (py - sy) * Math.min(1, dt * 5); chute = Math.max(0, chute - dt * 2.6);
  const m = scene.matiere(CARTE[ici].id), pret = m.ok && scene.ing && matieres(CARTE[ici]).every(x => x.ok); if (pret && intro < 1) { if (!tn.classList.contains('en-3d')) { tn.classList.add('en-3d'); if (calme() || p > .1) intro = 1; } intro = Math.min(1, intro + dt / 1.35); }
  const a = CARTE[mod(Math.floor(pos))].id, b = CARTE[mod(Math.floor(pos) + 1)].id, k = entre(pos - Math.floor(pos), .25, .75), ca = rgb(TEINTES[a][0]), cb = rgb(TEINTES[b][0]), fond = ca.map((x, i) => mel(x, cb[i], k)); let feu = 0;
  if (m.ok || tn.classList.contains('en-3d')) {
    scene.debut(); const autre = Math.abs(f) > .001 ? Math.round(pos) + Math.sign(f) : null; if (autre !== null && Math.abs(autre - pos) < .97 && scene.matiere(CARTE[mod(autre)].id).ok) { dessinerUne(autre, p, t, false); scene.profondeur(); }
    if (pret || intro >= 1) feu = dessinerUne(Math.round(pos), p, t, true); dessinerVol(t);
  }
  ecran.style.backgroundColor = `rgb(${fond.map((x, i) => Math.round(mel(x, [22, 8, 5][i], feu)))})`; ecran.style.setProperty('--feu', feu.toFixed(3)); tn.classList.toggle('au-four', feu > .5);
  geant.style.transform = `translate3d(${-f * W * .55}px,${-p * H * .9}px,0)`; geant.style.opacity = bor(1 - Math.abs(f) * 2.3) * (1 - entre(p, .25, .6)); infos.style.opacity = bor(1.15 - Math.abs(f) * 1.7);
  chaps.forEach((c, i) => { const [a0, a1, b0, b1] = [[.72, .95, 1.56, 1.74], [1.95, 2.12, 2.5, 2.66], [2.85, 3.02, 3.4, 3.56], [3.75, 3.95, 9, 10]][i], o = film ? bor((p - a0) / (a1 - a0)) * (1 - bor((p - b0) / (b1 - b0))) : 0; c.style.opacity = o; c.style.visibility = o > .02 ? 'visible' : 'hidden'; c.style.transform = `translateY(${(1 - bor((p - a0) / (a1 - a0))) * 26}px)`; });
  $('[data-passer]').classList.toggle('vu', p > .55 && p < 4.1);
  const bouge = doigt || vit || pos !== but || intro < 1 || vol3 || chute || (actif && !calme()) || Math.abs(px - sx) > .002 || Math.abs(p - image.p) > .0002 || scene.sale || sale; image.p = p; scene.sale = sale = false; if (bouge || !pret) reveil();
}
/* ---------- gestes ---------- */
let doigt = null; const noter = () => { touche = performance.now(); reveil(); };
tn.addEventListener('pointerdown', e => { if (e.target.closest('button,a') || e.button) return; doigt = { x: e.clientX, y: e.clientY, p: pos, vx: 0, lx: e.clientX, lt: e.timeStamp, pris: false, id: e.pointerId }; });
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' && scene && !doigt) { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; if (scrollY < tn.offsetTop + tn.offsetHeight) noter(); } if (!doigt || e.pointerId !== doigt.id) return;
  const d = e.clientX - doigt.x; if (!doigt.pris) { if (Math.abs(d) < 8) return; doigt.pris = true; tn.classList.add('tire'); try { tn.setPointerCapture(e.pointerId); } catch { } } const dt = Math.max(1, e.timeStamp - doigt.lt); doigt.vx = .6 * doigt.vx + .4 * (e.clientX - doigt.lx) / dt; doigt.lx = e.clientX; doigt.lt = e.timeStamp; if (scene) pos = doigt.p - d / (pas1 * .82); noter();
});
const lacher = e => { if (!doigt || e.pointerId !== doigt.id) return; const g = doigt; doigt = null; tn.classList.remove('tire'); if (!g.pris) { but = Math.round(but); return reveil(); } const d = e.clientX - g.x, o = Math.round(g.p); if (!scene) return aller(o - (Math.abs(d) > 40 ? Math.sign(d) : 0)); but = Math.abs(g.vx) > .25 ? o - Math.sign(g.vx) : bor(Math.round(pos), o - 2, o + 2); vit = bor(-g.vx * 1000 / pas1, -6, 6); aller(but); };
addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
$$('[data-tour]').forEach(b => b.onclick = () => { aller(Math.round(but) + +b.dataset.tour); setTimeout(() => { const p = courante(); $('[data-annonce]').textContent = `${p.nom}. ${nomsIng(p)}. ${euro(p[fmt(p)])}`; }, 700); });
document.addEventListener('keydown', e => { if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.target.closest?.('input,select,textarea,dialog,[data-bandeau],ul') && !document.querySelector('dialog[open]') && scrollY < tn.offsetTop + tn.offsetHeight - 200) { e.preventDefault(); aller(Math.round(but) + (e.key === 'ArrowRight' ? 1 : -1)); } });
if (!calme() && matchMedia('(pointer:coarse)').matches) addEventListener('deviceorientation', e => { if (e.gamma == null) return; px = bor(e.gamma / 28, -1, 1); py = bor((e.beta - 42) / 32, -1, 1); if (Math.abs(px - sx) + Math.abs(py - sy) > .05) reveil(); });
$('[data-formats]').onclick = e => { const b = e.target.closest('[data-fo]'); if (!b) return; format = b.dataset.fo; if (mode !== 'trois' && mode !== format) changerMode(format); majUne(); $(`[data-fo="${format}"]`)?.focus({ preventScroll: true }); noter(); };
function prendre(k) {
  const p = courante(), K = qte('part', p.id) % 8; mettre(k, [p.id], 1); majUne(); $('[data-annonce]').textContent = `${p.nom} ${T('ajoutee')}`;
  if (scene && intro >= 1 && !calme()) { vol3 = { id: p.id, k, K, t: performance.now() / 1000, s: tour + progres() * 1.15, p: progres() }; if (k !== 'part') chute = 1; noter(); }
}
$('[data-une-plus]').onclick = () => { prendre(fmt(courante())); $('[data-une-plus]').focus({ preventScroll: true }); };
$('[data-prendre]').onclick = e => { const b = e.target.closest('[data-pr]'); if (b) { prendre(b.dataset.pr); $(`[data-pr="${b.dataset.pr}"]`).focus({ preventScroll: true }); } };
/* sans 3D ou en mouvement réduit : l'accueil seul, sans le défilé */
const sans3d = () => { scene = null; tn.classList.remove('en-3d'); tn.classList.add('sans-3d'); film = false; tn.classList.remove('film'); };
if (scene) { film = !calme(); tn.classList.toggle('film', film); scene.surPerte = sans3d; $('[data-aide]').hidden = !film; scene.divers().then(reveil).catch(sans3d); scene.matiere(CARTE[0].id).p.catch(sans3d); } else sans3d();
addEventListener('scroll', reveil, { passive: true }); document.addEventListener('visibilitychange', () => { tm = performance.now() / 1000; reveil(); });
let lw = 0, lh = 0; const remesurer = () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 130 && W > 1) { return; } lw = innerWidth; lh = innerHeight; mesurer(); }; new ResizeObserver(mesurer).observe(place); addEventListener('resize', remesurer);
document.fonts?.load('100px Shrikhand').then(() => { if (ici >= 0) ajuster(CARTE[ici].nom); }).catch(() => { });

/* ---------- on est combien ? la boîte se compose toute seule ---------- */
/* une maxi fait huit parts ; les végétariens ont d'abord leur compte, le reste varie au maximum */
const C = Object.assign({ n: 4, v: 0, f: 3, s: 'm', g: 1 }), melange = (L, g) => L.map((x, i) => [hasardFixe(g * 53 + i * 7.3 + x.n), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
function composer() {
  const parts = C.n * C.f, M = C.s === 'm' ? Math.floor(parts / 8) : 0, r = parts - M * 8, dispo = CARTE.filter(p => p.part != null), veg = melange(dispo.filter(vegetarienne), C.g), autres = melange(C.v ? dispo.filter(p => !vegetarienne(p)) : dispo, C.g + 9), L = []; let du = C.v * C.f, iv = 0, ia = 0;
  const goute = poids => { if (du > .01 || C.v >= C.n) { du -= poids; return veg[iv++ % veg.length].id; } return autres[ia++ % autres.length].id; };
  for (let i = 0; i < M; i++) L.push({ k: 'trois', ids: [goute(8 / 3), goute(8 / 3), goute(8 / 3)], q: 1 });
  for (let i = 0; i < r; i++) { const id = goute(1), x = L.find(y => y.k === 'part' && y.ids[0] === id); x ? x.q++ : L.push({ k: 'part', ids: [id], q: 1 }); }
  return { L, parts, M, r, prix: L.reduce((s, x) => s + prix1(x) * x.q, 0) };
}
const pasN = (n, v) => `<div class="pas gros" data-n="${n}"><button type="button" data-d="-1" aria-label="−1">${$S('moins')}</button><output>${v}</output><button type="button" data-d="1" aria-label="+1">${$S('plus')}</button></div>`;
function peindreTablee() {
  C.v = Math.min(C.v, C.n); const b = (k, L) => `<div class="modes" role="group" data-k="${k}">${L.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(C[k]) === String(v)}">${t}</button>`).join('')}</div>`;
  $('[data-ta-form]').innerHTML = `<div class="q"><span>${T('t_pers')}</span>${pasN('n', C.n)}</div><div class="q"><span>${T('t_veg')}</span>${pasN('v', C.v)}</div><div class="q large"><span>${T('c_faim')}</span>${b('f', [[2, T('c_1')], [3, T('c_2')], [4, T('c_3')]])}</div><div class="q large"><span>${T('t_style')}</span>${b('s', [['m', T('s_m')], ['p', T('s_p')]])}</div>`;
  const R = composer(), par = R.prix / C.n, B = [], pp = R.L.filter(x => x.k === 'part').flatMap(x => Array(x.q).fill(x.ids[0])); R.L.filter(x => x.k === 'trois').forEach(x => B.push(x.ids.map((id, j) => sec(id, j * 120, 120)).join(''))); for (let i = 0; i < pp.length; i += 8) B.push(pp.slice(i, i + 8).map((id, j) => sec(id, j * 45, 45)).join(''));
  const goûts = [...new Set(R.L.flatMap(x => x.ids))];
  $('[data-ta-res]').innerHTML = `<div class="ta-boites n${Math.min(B.length, 4)}">${B.slice(0, 6).map((h, i) => `<div class="carton" style="--i:${i}"><div class="disque">${h}</div></div>`).join('')}${B.length > 6 ? `<b class="reste">+${B.length - 6}</b>` : ''}</div><ul class="ta-gouts">${goûts.map(id => `<li style="${teinte(id)}">${P(id).nom}</li>`).join('')}</ul><p class="ta-prix"><strong>${euro(Math.round(R.prix * 100) / 100)}</strong> <span>${{ fr: `pour ${R.parts} parts, soit ${euro(Math.round(par * 10) / 10)} par personne`, en: `for ${R.parts} slices, about ${euro(Math.round(par * 10) / 10)} each`, de: `für ${R.parts} Stücke, rund ${euro(Math.round(par * 10) / 10)} pro Person`, pt: `por ${R.parts} fatias, cerca de ${euro(Math.round(par * 10) / 10)} por pessoa` }[LANGUE]}</span></p><p class="deux"><button class="btn plein" data-ta-ok>${T('b_mettre')}</button><button class="btn" data-ta-autre>${$S('des')}${T('b_autre')}</button></p>`; C.R = R;
}
$('#combien').addEventListener('click', e => {
  const d = e.target.closest('[data-d]'), v = e.target.closest('[data-v]'); if (d) { const k = d.parentElement.dataset.n; C[k] = bor(C[k] + +d.dataset.d, k === 'n' ? 1 : 0, k === 'n' ? 40 : C.n); peindreTablee(); $(`[data-ta-form] [data-n=${k}] [data-d="${d.dataset.d}"]`).focus({ preventScroll: true }); }
  if (v) { const k = v.parentElement.dataset.k; C[k] = k === 'f' ? +v.dataset.v : v.dataset.v; peindreTablee(); $(`[data-ta-form] [data-k=${k}] [data-v="${v.dataset.v}"]`).focus({ preventScroll: true }); }
  if (e.target.closest('[data-ta-autre]')) { C.g++; peindreTablee(); $('[data-ta-autre]').focus({ preventScroll: true }); } if (e.target.closest('[data-ta-ok]')) { C.R.L.forEach(x => mettre(x.k, x.ids, x.q)); ouvrirPanier(); }
});

/* ---------- la table, vue d'en haut ---------- */
function peindrePlan() {
  const n = R.p, h = R.h ?? 1200, nuit = entre(h, 1020, 1200), nom = resa.elements.nom?.value.trim() || '', cote = Math.ceil(n / 2), rond = n <= 2, L = rond ? 330 : Math.max(330, cote * 150 + 60), l = 250, vw = Math.max(900, L + 260), X = 450, Y = 330, k = 900 / vw, ch = [], as = [];
  const place1 = (x, y, r) => { ch.push(`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-52" y="-46" width="104" height="92" rx="26" fill="#C4202C"/><rect x="-52" y="-46" width="104" height="24" rx="12" fill="#8E1420"/></g>`); };
  const ass = (x, y, i) => as.push(`<g transform="translate(${x} ${y})"><circle r="44" fill="#000" opacity=".16" cy="5"/><circle r="43" fill="#fff"/><circle r="31" fill="#EFF1EF"/><g transform="rotate(${i * 67 + 20}) translate(-41 -34) scale(.158)"><svg width="520" height="520" viewBox="0 0 520 520"><image href="${img(CARTE[(i * 7 + 5) % 24].id)}" width="520" height="520" clip-path="url(#part8)"/></svg></g></g>`);
  if (rond) { [[0, -205, 0], [0, 205, 180]].slice(0, n).forEach(([x, y, r]) => place1(X + x, Y + y, r)); [[0, -114], [0, 114]].slice(0, n).forEach(([x, y], i) => ass(X + x, Y + y, i)); }
  else for (let i = 0; i < n; i++) { const haut = i % 2 === 0, m = haut ? cote : n - cote, j = Math.floor(i / 2), x = X + (j - (m - 1) / 2) * 150; place1(x, Y + (haut ? -178 : 178), haut ? 0 : 180); ass(x, Y + (haut ? -76 : 76), i); }
  const pz = rond ? `<circle cx="${X}" cy="${Y + 5}" r="64" opacity=".2"/><image href="${img('diavola')}" x="${X - 64}" y="${Y - 64}" width="128" height="128"/>` : Array.from({ length: Math.max(1, Math.round(n / 5)) }, (_, i, A) => `<image href="${img(['margherita', 'mortadella', 'diavola'][i % 3])}" x="${X - 62 + (i - (Math.max(1, Math.round(n / 5)) - 1) / 2) * 300}" y="${Y - 62}" width="124" height="124"/>`).join('');
  $('[data-plan]').innerHTML = `<svg viewBox="0 0 900 660" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="part8"><path d="M260 260V8A252 252 0 0 1 438 82Z"/></clipPath><radialGradient id="penombre" cx="50%" cy="50%" r="62%"><stop offset="0" stop-color="#FFB547" stop-opacity=".10"/><stop offset=".42" stop-color="#7A3A10" stop-opacity=".12"/><stop offset=".72" stop-color="#0B1526" stop-opacity=".62"/><stop offset="1" stop-color="#0B1526" stop-opacity=".88"/></radialGradient><pattern id="sol" width="120" height="120" patternUnits="userSpaceOnUse"><path fill="#2E7D4C" d="M0 0h120v120H0z"/><path fill="#277143" d="M0 0h60v60H0zM60 60h60v60H60z"/></pattern></defs><rect width="900" height="660" fill="url(#sol)"/><g transform="translate(450 330) scale(${k}) translate(-450 -330)">${ch.join('')}${rond ? `<circle cx="${X}" cy="${Y + 8}" r="172" opacity=".25"/><circle cx="${X}" cy="${Y}" r="170" fill="#E3B679"/><circle cx="${X}" cy="${Y}" r="160" fill="#EBC48C"/>` : `<rect x="${X - L / 2}" y="${Y - l / 2 + 8}" width="${L}" height="${l}" rx="22" opacity=".25"/><rect x="${X - L / 2}" y="${Y - l / 2}" width="${L}" height="${l}" rx="22" fill="#E3B679"/><rect x="${X - L / 2 + 9}" y="${Y - l / 2 + 9}" width="${L - 18}" height="${l - 18}" rx="15" fill="#EBC48C"/>`}${pz}${as.join('')}</g><rect width="900" height="660" fill="url(#penombre)" opacity="${nuit.toFixed(2)}"/></svg>${nom ? `<p class="chevalet"><span>${esc(nom)}</span></p>` : ''}`;
}

/* ---------- la façade à toute heure : le jour et la nuit suivent le vrai soleil de Luxembourg ---------- */
const hc = $('[data-h-curseur]'), HS = { j: null, m: null };
function hauteurSoleil(d, min) { const n = Date.UTC(d.a, d.m - 1, d.j) / 864e5 - 10957, ete = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Luxembourg', timeZoneName: 'shortOffset' }).format(new Date(Date.UTC(d.a, d.m - 1, d.j, 12))).includes('+2') ? 2 : 1, g = (357.5 + .9856 * n) * Math.PI / 180, l = (280.5 + .9856 * n + 1.9 * Math.sin(g)) * Math.PI / 180, dec = Math.asin(.3978 * Math.sin(l)), eq = 4 * (-1.9 * Math.sin(g) + 2.47 * Math.sin(2 * l)), a = ((min - ete * 60 + 6.13 * 4 + eq) / 4 - 180) * Math.PI / 180, f = 49.61 * Math.PI / 180; return Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(a)) * 180 / Math.PI; }
function peindreHeure(jours) {
  const now = horloge(), j = HS.j ?? now.js, m = HS.m ?? now.min, d = jourPlus(now, (j - now.js + 7) % 7), e = etat({ js: j, min: m }), p = phraseEtat(e), s = hauteurSoleil(d, m), nuit = 1 - entre(s, -7, 4), sec1 = $('[data-sec-heures]');
  if (jours !== false) { $('[data-h-jours]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(x => `<button data-hj="${x}" aria-pressed="${x === j}">${nomJour(x).slice(0, LANGUE === 'de' ? 2 : 3)}<span class="sr">${nomJour(x).slice(LANGUE === 'de' ? 2 : 3)}</span></button>`).join(''); const pl = [...HORAIRES[(j + 6) % 7].filter(x => x[1] > 1440).map(x => [0, x[1] - 1440]), ...HORAIRES[j].map(([a, b]) => [a, Math.min(b, 1440)])]; $('[data-plages]').innerHTML = pl.map(([a, b]) => `<i style="left:${a / 14.4}%;width:${(b - a) / 14.4}%"></i>`).join(''); $('[data-graduation]').innerHTML = [0, 6, 12, 18, 24].map(h => `<span>${LANGUE === 'en' ? ['12am', '6am', 'noon', '6pm', '12am'][h / 6] : LANGUE === 'fr' ? h % 24 + NB + 'h' : LANGUE === 'pt' ? h % 24 + 'h' : h % 24}</span>`).join(''); }
  hc.value = m; hc.setAttribute('aria-label', T('l_heure')); const jn = nomJour(j); $('[data-h-jour]').textContent = jn[0].toUpperCase() + jn.slice(1); $('[data-h-heure]').textContent = heure(m); hc.setAttribute('aria-valuetext', `${jn} ${heure(m)}, ${p.titre}`); $('[data-h-etat]').textContent = p.titre + (e.ouvert ? ' ' : ', ') + p.suite; sec1.classList.toggle('ferme', !e.ouvert); $('[data-nuit]').style.opacity = nuit.toFixed(3); sec1.style.setProperty('--ciel', `rgb(${[168, 212, 240].map((x, i) => Math.round(mel(x, [16, 24, 48][i], nuit)))})`); sec1.classList.toggle('nuit', nuit > .5); $('[data-ambre]').style.opacity = (.55 * entre(s, -7, 1) * (1 - entre(s, 3, 14))).toFixed(3); $('[data-h-maintenant]').hidden = HS.m == null && HS.j == null;
}
hc.oninput = () => { HS.m = +hc.value; HS.j ??= horloge().js; peindreHeure(false); }; $('[data-h-jours]').onclick = e => { const b = e.target.closest('[data-hj]'); if (!b) return; HS.j = +b.dataset.hj; HS.m ??= horloge().min; peindreHeure(); $(`[data-hj="${HS.j}"]`).focus({ preventScroll: true }); }; $('[data-h-maintenant]').onclick = () => { HS.j = HS.m = null; peindreHeure(); hc.focus({ preventScroll: true }); };

/* ---------- menu du téléphone ---------- */
const menu = $('[data-menu]'); $('[data-ouvrir-menu]').onclick = () => menu.showModal(); menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('[data-x],nav a')) menu.close(); });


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
  const txt = message(); memoire.ecrire('derniere', boite); if (tactile()) { envoye = true; peindreEnvoye(txt); peindreBoite(); envoyerSms(txt); } else qr(txt, () => { envoye = true; peindreEnvoye(txt); peindreBoite(); });
};
function peindreEnvoye(txt) { const z = $('[data-envoye]'); z.innerHTML = `<h3>${T('env_t')}</h3><p>${T('env_p')}</p><p class="deux"><a class="btn plein" href="${esc(sms(txt))}">${T('env_re')}</a>${REGLAGES.whatsapp ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${LIEU.tel.slice(1)}?text=${encodeURIComponent(txt)}">WhatsApp</a>` : ''}<a class="btn" href="${LIENS.tel}">${$S('tel')}${LIEU.telAffiche}</a></p><p class="deux"><button class="lien" data-modifier>${T('env_mod')}</button><button class="lien" data-vider>${T('env_vider')}</button></p>`; }
$('[data-envoye]').onclick = e => { if (e.target.closest('[data-modifier]')) { envoye = false; peindreBoite(); } if (e.target.closest('[data-vider]')) { boite = []; envoye = false; memoire.ecrire('boite', boite); peindreBoite(); peindrePlanches(); panier.close(); } };
$('[data-copier-ticket]').onclick = async e => { const b = e.currentTarget; b.textContent = await copier(message()) ? T('copie') : T('b_cticket'); setTimeout(() => b.textContent = T('b_cticket'), 2000); };
/* sur ordinateur, un QR code ouvre le SMS déjà écrit sur le téléphone */
function qr(txt, fait) {
  const d = $('[data-dqr]'); qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; const q = qrcode(0, 'L'); q.addData(`SMSTO:${LIEU.tel}:${txt}`); q.make(); const n = q.getModuleCount(); let p = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`;
  d.innerHTML = `<button class="x" data-x aria-label="${T('fermer')}">${$S('croix')}</button><h2 id="qr-t">${T('qr_t')}</h2><p>${T('qr_p')}</p><svg class="code" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR code" shape-rendering="crispEdges"><path fill="#fff" d="M-3-3h${n + 6}v${n + 6}H-3z"/><path fill="#17191A" d="${p}"/></svg><p class="deux"><a class="btn" href="${esc(sms(txt))}">${T('qr_ouvrir')}</a><button class="btn" data-cop>${T('b_cticket')}</button><a class="btn" href="${LIENS.tel}">${LIEU.telAffiche}</a></p>`;
  d.showModal(); d.onclose = fait || null; $('[data-cop]', d).onclick = async e => { const b = e.currentTarget; if (await copier(txt)) b.textContent = T('copie'); };
}

/* ---------- panier : volet à droite sur ordinateur, feuille sur téléphone ---------- */
const panier = $('[data-panier]');
function ouvrirPanier() { peindreQuand(); if (!panier.open) panier.showModal(); panier.scrollTop = 0; }
$('[data-ouvrir-panier]').onclick = () => !enTrio() ? ouvrirPanier() : trio.every(Boolean) ? ajouterTrio() : $('[data-trio]').scrollIntoView({ block: 'center', behavior: calme() ? 'instant' : 'smooth' }); $('[data-fermer-panier]').onclick = () => panier.close(); panier.addEventListener('click', e => { if (e.target === panier) panier.close(); });

/* comme la dernière fois */
const derniere = () => (memoire.lire('derniere') || []).filter(x => x?.ids?.every(P));
function peindreRefaire() { const d = derniere(), b = $('[data-refaire]'); b.hidden = !d.length || nb() > 0; if (!b.hidden) b.innerHTML = `${$S('boite')}<span><b>${tr(['Comme la dernière fois ?', 'Same as last time?', 'Wie beim letzten Mal?', 'Como da última vez?'])}</b> ${d.map(x => `${x.q} ${x.k === 'trois' ? T('m_trois').toLowerCase() : P(x.ids[0]).nom}`).join(', ')}</span>`; }
$('[data-refaire]').onclick = () => { boite = derniere(); memoire.ecrire('boite', boite); peindreBoite(); peindrePlanches(); ouvrirPanier(); };

/* ---------- réserver ---------- */
const resa = $('[data-resa]'), R = { p: 2, j: null, h: null };
function peindreResa() {
  const J = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].filter(n => creneaux(n, 30, 60, 30).length); if (!J.includes(R.j)) { R.j = J[0]; R.h = null; } const H = creneaux(R.j, 30, 60, 30); if (!H.includes(R.h)) R.h = H.find(m => m >= 1170) ?? H.at(-1);
  const nom = resa.elements.nom?.value ?? memoire.lire('nom') ?? '', sel = (n, L, v, lab) => `<select name="${n}" aria-label="${lab}">${L.map(([a, b]) => `<option value="${a}" ${a === v ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
  const bas1 = s => LANGUE === 'de' ? s : s.charAt(0).toLowerCase() + s.slice(1);
  $('[data-phrase]').innerHTML = tr(TX.resa_ph)(sel('p', [...Array(12)].map((_, i) => [i + 1, POLI[LANGUE](i + 1)]), R.p, T('c_t')), sel('j', J.map(n => [n, bas1(nomDate(n))]), R.j, T('l_jour')), sel('h', H.map(m => [m, heureL(m)]), R.h, T('l_heure')), `<input name="nom" autocomplete="name" aria-label="${T('l_nom')}" value="${esc(nom)}" placeholder="${T('l_nom')}">`); peindrePlan();
}
resa.addEventListener('input', e => { const { name, value } = e.target; if (name === 'nom') { $('[data-alerte-resa]').hidden = true; peindrePlan(); return; } R[name] = +value; if (name !== 'j') peindrePlan(); if (name === 'j') { peindreResa(); $('[name=j]', resa).focus(); } });
resa.onsubmit = e => {
  e.preventDefault(); const n = resa.elements.nom.value.trim(), al = $('[data-alerte-resa]'); al.hidden = !!n; if (!n) { al.textContent = T('manque_nom_r'); resa.elements.nom.focus(); return; }
  const txt = `Bonjour Al Taglio, je voudrais réserver une table pour ${POLI.fr(R.p)}, ${quandFr(R.j, R.h)}, au nom de ${n}. Merci de me confirmer.${LANGUE !== 'fr' ? '\nLangue du client : ' + { en: 'anglais', de: 'allemand', pt: 'portugais' }[LANGUE] : ''}`.replaceAll(NB, ' '); tactile() ? envoyerSms(txt) : qr(txt);
};

/* ---------- état, langue, démarrage ---------- */
function peindreEtat() {
  const h = horloge(), e = etat(h), p = phraseEtat(e), s = p.titre + (e.ouvert ? ' ' : ', ') + p.suite, prem = creneaux(0, 5, 15, REGLAGES.preparation)[0]; $('[data-statut]').textContent = innerWidth < 1200 ? p.titre : s; $('[data-m-etat]').textContent = s; $('.statut').setAttribute('aria-label', s); $('.statut').classList.toggle('ferme', !e.ouvert);
  $('[data-accueil]').textContent = e.ouvert ? `${s}.${prem ? ' ' + { fr: `Retrait possible dès ${heureL(prem)}.`, en: `Pick up from ${heureL(prem)}.`, de: `Abholung ab ${heureL(prem)}.`, pt: `Levantamento a partir das ${heureL(prem)}.` }[LANGUE] : ''}` : `${s}. ${{ fr: 'Préparez votre commande, elle attendra l’ouverture.', en: 'Build your order now, for when we open.', de: 'Stellen Sie Ihre Bestellung schon jetzt für später zusammen.', pt: 'Prepare já a encomenda para quando abrirmos.' }[LANGUE]}`;
  const auj = e.veille ? (h.js + 6) % 7 : h.js; $('[data-heures]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(j => `<tr${j === auj ? ' class="auj"' : ''}><th scope="row">${nomJour(j)}</th><td>${HORAIRES[j].map(x => `<span>${plage(x)}</span>`).join('')}</td></tr>`).join(''); const f = avisFerie(); $('[data-ferie]').hidden = !f; $('[data-ferie]').textContent = f;
}
function langue(l) { LANGUE = l; document.documentElement.lang = l; memoire.ecrire('langue', l); $('[data-langue]').value = l; $$('[data-t]').forEach(e => e.textContent = T(e.dataset.t)); peindreOutils(); peindreChoix(); peindreQuand(); peindreEtat(); peindreResa(); if (mode === 'trois') peindreTrio(); peindrePlanches(); peindreBoite(); majUne(); peindreTablee(); peindreHeure(); if (envoye) peindreEnvoye(message()); }
$('[data-langue]').onchange = e => langue(e.target.value);
$('[data-copier]').onclick = async e => { const s = $('span', e.currentTarget), ok = await copier('Al Taglio, 28 rue des Bains, L-1212 Luxembourg'); s.textContent = ok ? T('copie') : '28 rue des Bains'; setTimeout(() => s.textContent = T('b_copier'), 2000); };
cmd.elements.nom.value = memoire.lire('nom') || ''; ici = 0;
langue(LANGUES.includes(memoire.lire('langue')) ? memoire.lire('langue') : !APERCU && LANGUES.find(l => navigator.language?.startsWith(l)) || 'fr');
mesurer();
setInterval(() => { peindreEtat(); if (HS.m == null) peindreHeure(); if (!cmd.contains(document.activeElement)) { peindreQuand(); peindreTicket(); } }, 30000);
