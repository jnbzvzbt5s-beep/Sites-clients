/* Al Taglio : toutes les informations du restaurant, au même endroit pour les trois sites.
   Changer un prix ou un horaire ici suffit, puis relancer outils/construire.mjs */
const LIEU = {
  nom: 'Al Taglio', rue: '28, rue des Bains', cp: 'L-1212', ville: 'Luxembourg', quartier: 'Ville-Haute',
  tel: '+352621155810', telAffiche: '+352 621 155 810', insta: 'al_taglio.lux',
  fiche: 'https://maps.app.goo.gl/3unHFRzW1LsdknXcA',
  adresseCarte: 'Al Taglio, 28 Rue des Bains, 1212 Luxembourg'
};
/* minutes depuis minuit ; au-delà de 1440, la fermeture a lieu le lendemain (1620 = 3 h du matin). 0 = dimanche */
const HORAIRES = {
  1: [[720, 900], [1020, 1320]], 2: [[720, 900], [1020, 1320]], 3: [[720, 900], [1020, 1320]], 4: [[720, 900], [1020, 1320]],
  5: [[720, 900], [1020, 1620]], 6: [[720, 1620]], 0: [[720, 1320]]
};
/* ingrédient : [fr, en, de, pt] */
const ING = {
  tomate: ['sauce tomate', 'tomato sauce', 'Tomatensauce', 'molho de tomate'],
  fdl: ['mozzarella fior di latte', 'fior di latte mozzarella', 'Mozzarella Fior di Latte', 'mozzarella fior di latte'],
  basilic: ['basilic', 'basil', 'Basilikum', 'manjericão'],
  anchois: ['anchois', 'anchovies', 'Sardellen', 'anchovas'],
  ail: ['ail', 'garlic', 'Knoblauch', 'alho'],
  origan: ['origan', 'oregano', 'Oregano', 'orégãos'],
  champignons: ['champignons', 'mushrooms', 'Champignons', 'cogumelos'],
  jambon: ['jambon cuit', 'cooked ham', 'Kochschinken', 'fiambre'],
  olives: ['olives noires', 'black olives', 'schwarze Oliven', 'azeitonas pretas'],
  artichauts: ['artichauts', 'artichokes', 'Artischocken', 'alcachofras'],
  scamorza: ['scamorza fumée', 'smoked scamorza', 'geräucherte Scamorza', 'scamorza fumada'],
  chevre: ['chèvre', 'goat cheese', 'Ziegenkäse', 'queijo de cabra'],
  gorgonzola: ['gorgonzola', 'gorgonzola', 'Gorgonzola', 'gorgonzola'],
  salami: ['salami piquant', 'spicy salami', 'scharfe Salami', 'salame picante'],
  thon: ['thon', 'tuna', 'Thunfisch', 'atum'],
  oignon: ['oignon rouge', 'red onion', 'rote Zwiebel', 'cebola roxa'],
  crevettes: ['crevettes', 'prawns', 'Garnelen', 'camarões'],
  courgettes: ['courgettes', 'courgettes', 'Zucchini', 'curgetes'],
  saucisse: ['saucisse', 'Italian sausage', 'Salsiccia', 'salsicha italiana'],
  patate: ['pommes de terre', 'potatoes', 'Kartoffeln', 'batatas'],
  parmesan: ['parmesan', 'parmesan', 'Parmesan', 'parmesão'],
  romarin: ['romarin', 'rosemary', 'Rosmarin', 'alecrim'],
  aubergine: ['aubergine', 'aubergine', 'Aubergine', 'beringela'],
  poivrons: ['poivrons', 'peppers', 'Paprika', 'pimentos'],
  cerises: ['tomates cerises', 'cherry tomatoes', 'Kirschtomaten', 'tomate-cereja'],
  parme: ['jambon de Parme', 'Parma ham', 'Parmaschinken', 'presunto de Parma'],
  roquette: ['roquette', 'rocket', 'Rucola', 'rúcula'],
  grana: ['grana', 'grana', 'Grana', 'grana'],
  mortadelle: ['mortadelle', 'mortadella', 'Mortadella', 'mortadela'],
  burrata: ['burrata', 'burrata', 'Burrata', 'burrata'],
  pistache: ['pistache', 'pistachio', 'Pistazien', 'pistácio'],
  pesto: ['pesto de pistache', 'pistachio pesto', 'Pistazienpesto', 'pesto de pistácio'],
  wurstel: ['wurstel', 'frankfurter', 'Würstchen', 'salsicha de Frankfurt'],
  pecorino: ['pecorino', 'pecorino', 'Pecorino', 'pecorino'],
  bacon: ['bacon', 'bacon', 'Bacon', 'bacon'],
  safran: ['safran', 'saffron', 'Safran', 'açafrão'],
  saumon: ['saumon fumé', 'smoked salmon', 'Räucherlachs', 'salmão fumado'],
  ricotta: ['ricotta', 'ricotta', 'Ricotta', 'ricota'],
  mer: ['fruits de mer', 'seafood', 'Meeresfrüchte', 'marisco'],
  cepes: ['cèpes', 'porcini', 'Steinpilze', 'boletos'],
  noix: ['noix', 'walnuts', 'Walnüsse', 'nozes'],
  carbonara: ['sauce carbonara', 'carbonara sauce', 'Carbonara-Sauce', 'molho carbonara'],
  truffe: ['sauce à la truffe', 'truffle sauce', 'Trüffelsauce', 'molho de trufa'],
  poivre: ['poivre', 'black pepper', 'Pfeffer', 'pimenta-preta']
};
/* numéros européens des allergènes affichés sur la carte du restaurant */
const ALLERGENES = {
  1: ['gluten', 'gluten', 'Gluten', 'glúten'], 2: ['crustacés', 'crustaceans', 'Krebstiere', 'crustáceos'],
  3: ['œufs', 'eggs', 'Eier', 'ovos'], 4: ['poisson', 'fish', 'Fisch', 'peixe'],
  7: ['lait', 'milk', 'Milch', 'leite'], 8: ['fruits à coque', 'nuts', 'Schalenfrüchte', 'frutos de casca rija'],
  14: ['mollusques', 'molluscs', 'Weichtiere', 'moluscos']
};
/* id, nom, allergènes, ingrédients, prix normale, prix maxi, prix de la part (null = pas à la part) */
const CARTE = [
  ['margherita', 'Margherita', [1, 7], 'tomate fdl basilic', 10, 20, 2.5],
  ['marinara', 'Marinara', [1, 4], 'tomate anchois ail origan', 10, 20, 2.5],
  ['prosciutto-funghi', 'Prosciutto cotto e funghi', [1, 7], 'tomate fdl champignons jambon', 14, 28, 3.5],
  ['4-stagioni', '4 Stagioni', [1, 7], 'tomate fdl jambon champignons olives artichauts', 16, 32, 4],
  ['4-formaggi', '4 Formaggi', [1, 7], 'fdl scamorza chevre gorgonzola', 18, 36, 4.5],
  ['diavola', 'Diavola', [1, 7], 'tomate fdl salami', 12, 28, 3.5],
  ['tonno', 'Tonno', [1, 4, 7], 'tomate fdl thon artichauts oignon', 15, 30, 3.8],
  ['gamberetti-zucchine', 'Gamberetti e zucchine', [1, 2, 7], 'fdl crevettes courgettes', 20, 40, 5],
  ['patate-salsiccia', 'Patate e salsiccia', [1, 7], 'fdl saucisse patate parmesan romarin', 17, 34, 4.2],
  ['vegetariana', 'Vegetariana', [1, 7], 'tomate fdl courgettes aubergine oignon champignons poivrons cerises', 17, 34, 4.2],
  ['parma', 'Parma', [1, 7], 'fdl parme roquette grana', 20, 40, 5],
  ['mortadella', 'Mortadella', [1, 7, 8], 'fdl mortadelle burrata pistache pesto', 20, 40, 5],
  ['patate-wurstel', 'Patate e wurstel', [1, 7], 'tomate fdl wurstel patate romarin', 14, 28, 3.5],
  ['capricciosa', 'Capricciosa', [1, 7], 'tomate fdl champignons jambon artichauts olives', 16, 32, 4],
  ['anconetana', 'Anconetana', [1, 7], 'fdl scamorza pecorino patate bacon', 20, 40, 5],
  ['evandro', 'Evandro', [1, 7], 'fdl safran pecorino champignons saucisse', 20, 40, 5],
  ['numana', 'Numana', [1, 4, 7, 8], 'fdl safran saumon pistache', 20, 40, 5],
  ['sirolo', 'Sirolo', [1, 4, 7, 8], 'tomate fdl poivrons saumon ricotta pistache', 20, 40, 5],
  ['loreto', 'Loreto', [1, 7], 'tomate fdl poivrons saucisse', 17, 34, 4.2],
  ['due-sorelle', 'Due Sorelle', [1, 2, 14], 'tomate mer origan', 20, 40, 5],
  ['monte-conero', 'Monte Conero', [1, 7, 8], 'fdl parmesan cepes saucisse noix', 20, 40, 5],
  ['castelfidardo', 'Castelfidardo', [1, 7, 8], 'fdl pesto saucisse burrata', 20, 40, 5],
  ['azzurra', 'Azzurra', [1, 7, 8], 'fdl gorgonzola pesto bacon', 20, 40, 5],
  ['norcina', 'Norcina', [1, 7], 'fdl parmesan champignons saucisse truffe poivre', 20, 40, 5],
  ['carbonara', 'Carbonara', [1, 3, 7], 'fdl carbonara bacon poivre', 20, 40, null]
].map(([id, nom, al, ing, normale, maxi, part], i) => ({ n: i + 1, id, nom, al, ing: ing.split(' '), normale, maxi, part }));
const PRIX_TROIS_GOUTS = 40;
