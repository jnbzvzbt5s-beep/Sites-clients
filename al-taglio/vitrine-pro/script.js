const APERCU = false, IMG = p => 'img/' + p + '.webp';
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
/* Heure de Luxembourg, ouverture, prix, liens. Aucune dépendance. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let LANGUE = 'fr'; const LANGUES = ['fr', 'en', 'de', 'pt'], LOCALE = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', pt: 'pt-PT' };
const tr = l => l[LANGUES.indexOf(LANGUE)] ?? l[0];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NB = '\u00a0';
const euro = (v, l = LANGUE) => { const s = Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', l === 'en' ? '.' : ','); return l === 'en' ? '€' + s : s + NB + '€'; };
const nomsIng = (p, l = LANGUE) => { const t = p.ing.map(k => ING[k][LANGUES.indexOf(l)]).join(', '); return t[0].toUpperCase() + t.slice(1); };
const vegetarienne = p => !p.ing.some(k => ['anchois', 'jambon', 'salami', 'thon', 'crevettes', 'saucisse', 'parme', 'mortadelle', 'wurstel', 'bacon', 'saumon', 'mer', 'carbonara'].includes(k));
/* Horloge : ?maintenant=2027-01-02T01:30 permet de voir le site à une autre heure (heure de Luxembourg). */
const FIGE = (() => { try { return new URLSearchParams(location.search || window.RECHERCHE || '').get('maintenant'); } catch { return null; } })();
function horloge(d) {
  if (!d && FIGE) { const [, a, m, j, h, mi] = FIGE.match(/(\d+)-(\d+)-(\d+)T(\d+):(\d+)/).map(Number); return { a, m, j, js: new Date(Date.UTC(a, m - 1, j)).getUTCDay(), min: h * 60 + mi }; }
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Luxembourg', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d || new Date()).map(x => [x.type, +x.value]));
  return { a: p.year, m: p.month, j: p.day, js: new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(), min: p.hour * 60 + p.minute };
}
const jourPlus = (t, n) => { const d = new Date(Date.UTC(t.a, t.m - 1, t.j + n)); return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, j: d.getUTCDate(), js: d.getUTCDay(), min: 0 }; };
/* ouvert ? jusqu'à quand ? sinon, prochaine ouverture : { dans: nombre de jours, a: minutes } */
function etat(t = horloge()) {
  for (const [, f] of HORAIRES[(t.js + 6) % 7]) if (f > 1440 && t.min < f - 1440) return { ouvert: true, fin: f - 1440, reste: f - 1440 - t.min, veille: true };
  for (const [d, f] of HORAIRES[t.js]) if (t.min >= d && t.min < f) return { ouvert: true, fin: f, reste: f - t.min };
  for (let n = 0; n < 8; n++) for (const [d] of HORAIRES[(t.js + n) % 7]) if (n || d > t.min) return { ouvert: false, dans: n, a: d, js: (t.js + n) % 7 };
}
function heure(m, l = LANGUE) {
  m %= 1440; const h = Math.floor(m / 60), k = m % 60, kk = String(k).padStart(2, '0');
  if (l === 'en') { const x = h % 12 || 12; return (h === 0 && !k ? 'midnight' : h === 12 && !k ? 'noon' : x + (k ? ':' + kk : '') + NB + (h < 12 ? 'am' : 'pm')); }
  if (l === 'de') return h + (k ? ':' + kk : '') + NB + 'Uhr';
  if (l === 'pt') return h + 'h' + (k ? kk : '');
  return h === 0 && !k ? 'minuit' : h + NB + 'h' + (k ? NB + kk : '');
}
const JOURS = { fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], pt: ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'] };
const nomJour = (js, l = LANGUE) => JOURS[l][js];
const plage = ([d, f], l = LANGUE) => l === 'en' ? heure(d, l) + '–' + heure(f, l) : l === 'de' ? heure(d, l).replace(NB + 'Uhr', '') + '–' + heure(f, l) : l === 'pt' ? heure(d, l) + '–' + heure(f, l) : heure(d, l) + ' – ' + heure(f, l);
/* phrases d'état : { titre, suite } */
function phraseEtat(e = etat(), l = LANGUE) {
  const nuit = e.ouvert && (e.veille || e.fin > 1440);
  if (e.ouvert) {
    const h = heure(e.fin, l);
    const T = { fr: ['Ouvert', `jusqu’à ${h}${nuit ? ' du matin' : ''}`], en: ['Open', `until ${h}`], de: ['Geöffnet', `bis ${h}${nuit ? ' morgens' : ''}`], pt: ['Aberto', `até às ${h}${nuit ? ' da manhã' : ''}`] }[l];
    return { titre: T[0], suite: T[1], urgent: e.reste <= 30 };
  }
  const h = heure(e.a, l), j = nomJour(e.js, l);
  const S = { fr: e.dans === 0 ? `ouvre à ${h}` : e.dans === 1 ? `ouvre demain à ${h}` : `ouvre ${j} à ${h}`, en: e.dans === 0 ? `opens at ${h}` : e.dans === 1 ? `opens tomorrow at ${h}` : `opens ${j} at ${h}`, de: e.dans === 0 ? `öffnet um ${h}` : e.dans === 1 ? `öffnet morgen um ${h}` : `öffnet ${j} um ${h}`, pt: e.dans === 0 ? `abre às ${h}` : e.dans === 1 ? `abre amanhã às ${h}` : `abre ${j} às ${h}` }[l];
  return { titre: { fr: 'Fermé', en: 'Closed', de: 'Geschlossen', pt: 'Fechado' }[l], suite: S };
}
/* jours fériés au Luxembourg : l'horaire peut changer, le site le signale */
function ferie(t = horloge()) {
  const { a } = t, x = a % 19, b = Math.floor(a / 100), c = a % 100, d = (19 * x + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - c % 4) % 7, f = d + e - 7 * Math.floor((x + 11 * d + 22 * e) / 451) + 114;
  const p = Date.UTC(a, Math.floor(f / 31) - 1, f % 31 + 1), z = n => { const q = new Date(p + n * 864e5); return (q.getUTCMonth() + 1) + '-' + q.getUTCDate(); };
  const F = { '1-1': ['Jour de l’an', 'New Year’s Day', 'Neujahr', 'Ano Novo'], [z(1)]: ['Lundi de Pâques', 'Easter Monday', 'Ostermontag', 'Segunda-feira de Páscoa'], '5-1': ['Fête du Travail', 'Labour Day', 'Tag der Arbeit', 'Dia do Trabalhador'], '5-9': ['Journée de l’Europe', 'Europe Day', 'Europatag', 'Dia da Europa'], [z(39)]: ['Ascension', 'Ascension Day', 'Christi Himmelfahrt', 'Ascensão'], [z(50)]: ['Lundi de Pentecôte', 'Whit Monday', 'Pfingstmontag', 'Segunda-feira de Pentecostes'], '6-23': ['Fête nationale', 'National Day', 'Nationalfeiertag', 'Dia Nacional'], '8-15': ['Assomption', 'Assumption Day', 'Mariä Himmelfahrt', 'Assunção'], '11-1': ['Toussaint', 'All Saints’ Day', 'Allerheiligen', 'Todos os Santos'], '12-25': ['Noël', 'Christmas Day', 'Weihnachten', 'Natal'], '12-26': ['Saint-Étienne', 'St Stephen’s Day', 'Stephanstag', 'Dia de Santo Estêvão'] };
  return F[t.m + '-' + t.j] || null;
}
/* avis à afficher si aujourd'hui ou demain est férié */
function avisFerie(l = LANGUE) {
  const t = horloge(), i = LANGUES.indexOf(l);
  for (const n of [0, 1]) { const f = ferie(jourPlus(t, n)); if (f) return [n ? `Demain, ${f[0]} : les horaires peuvent changer. Un appel suffit pour vérifier.` : `${f[0]} : les horaires peuvent changer aujourd’hui. Un appel suffit pour vérifier.`, `${n ? 'Tomorrow is' : 'Today is'} ${f[1]}: hours may change. A quick call will confirm.`, `${n ? 'Morgen ist' : 'Heute ist'} ${f[2]}: Die Öffnungszeiten können abweichen. Rufen Sie kurz an.`, `${n ? 'Amanhã' : 'Hoje'}, ${f[3]}: o horário pode mudar. Basta ligar para confirmar.`][i]; }
  return '';
}
const LIENS = {
  tel: 'tel:' + LIEU.tel,
  google: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(LIEU.adresseCarte),
  apple: 'https://maps.apple.com/?daddr=' + encodeURIComponent('28 Rue des Bains, 1212 Luxembourg'),
  waze: 'https://waze.com/ul?navigate=yes&q=' + encodeURIComponent('28 Rue des Bains, 1212 Luxembourg'),
  insta: 'https://www.instagram.com/' + LIEU.insta + '/', fiche: LIEU.fiche,
  carte: 'https://maps.google.com/maps?output=embed&z=16&q=' + encodeURIComponent('28 Rue des Bains, 1212 Luxembourg')
};
const sms = texte => `sms:${LIEU.tel}?&body=${encodeURIComponent(texte)}`;
async function copier(texte) {
  try { await navigator.clipboard.writeText(texte); return true; } catch {
    const z = document.createElement('textarea'); z.value = texte; z.style.cssText = 'position:fixed;opacity:0'; document.body.append(z); z.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } z.remove(); return ok;
  }
}
const memoire = { lire(k) { try { return JSON.parse(localStorage.getItem('altaglio.' + k)); } catch { return null; } }, ecrire(k, v) { try { localStorage.setItem('altaglio.' + k, JSON.stringify(v)); } catch { } } };
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* en démonstration, on montre le SMS au lieu d'écrire au vrai restaurant */
function envoyerSms(txt) {
  if (!APERCU) { location.href = sms(txt); return; }
  const d = document.createElement('dialog'); d.setAttribute('aria-label', 'SMS de démonstration');
  d.style.cssText = 'border:0;border-radius:16px;padding:24px;width:min(440px,92vw);max-height:88dvh;overflow:auto;background:#fff;color:#17191A;font:400 17px/1.45 inherit';
  d.innerHTML = `<p style="font-weight:700;font-size:20px;line-height:1.25">Voici le SMS que le restaurant recevra</p><pre style="font:500 16px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;margin:16px 0;padding:16px;border-radius:14px;background:#EEF1F1;color:#17191A">${esc(txt)}</pre><p>Démonstration : rien n’est envoyé. Une fois le site en ligne, ce texte s’ouvre dans Messages, prêt à partir.</p><button style="margin-top:18px;min-height:50px;width:100%;border-radius:10px;background:#17191A;color:#fff;font-weight:700">Compris</button>`;
  document.body.append(d); d.addEventListener('close', () => d.remove()); d.querySelector('button').onclick = () => d.close(); d.showModal();
}
if (typeof APERCU !== 'undefined' && APERCU) document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="sms:"]'); if (a) { e.preventDefault(); envoyerSms(decodeURIComponent(a.getAttribute('href').split('body=')[1] || '')); } });
/* Collez ici de vrais avis Google (avec l'accord de leurs auteurs) : { nom: 'Prénom N.', note: 5, texte: '…' }. Tant que la liste est vide, le bloc invite à en laisser un. */
const AVIS = [];
/* PIZZAS_RENDUES : les 25 illustrations sont utilisées */
const EN = {
  saut: 'Skip to content', n_accueil: 'Home', n_carte: 'Menu', n_lieu: 'The place', n_venir: 'Visit', h1: 'The Conero coast, by the slice.', intro: 'Twenty-five pizzas on the slate counter, rue des Bains. Slices start at €2.50.', b_carte: 'See the menu', b_appel: 'Call',
  h_coupe: 'You do the cutting.', p_coupe: '“Al taglio” means “by the cut”. Grab the wheel and run it through the pizza.', b_25: 'All 25 pizzas', c1: 'pizzas on the menu', c2: 'a slice, to start with', c3n: '7 days', c3: 'a week', c4: 'on Friday and Saturday nights',
  h_sept: 'Seven pizzas are named after the coast.', b_conero: 'Follow the coast', h_avis: 'Tried a slice?', p_avis: 'Say so on Google. Your pizza photo helps the people still hesitating at the window.', b_avis: 'Leave a review',
  h_carte: 'The menu', b_hasard: 'Choose for me', f_cherche: 'Search an ingredient or a pizza', f_evite: 'I avoid an allergen', f_gluten: 'All our dough contains gluten. If your allergy is severe, talk to us at the counter.',
  h_conero: 'One coast, seven pizzas.', p_conero: 'Monte Conero drops into the Adriatic just south of Ancona, in the Marche. It is painted at the top of our menu, and its villages gave their names to seven recipes.',
  h_lieu: 'Make night fall.', p_lieu: 'Lunch on a weekday, three in the morning at the weekend: same window, same slate.', h_gal: 'It’s all on the board already.', h_heures: 'Opening hours', ville: 'L-1212 Luxembourg, Upper Town', plans: 'Apple Maps', b_copier: 'Copy address', b_plan: 'Show Google map',
  h_ecrire: 'Write to us', p_ecrire: 'A large table, an allergy question, something you left behind. For an answer right away, call.', f_nom: 'Your name', f_joindre: 'Phone or email', f_message: 'Your message', b_envoyer: 'Send', b_sms: 'Send as a text', credit: 'Website by'
};
const FR = {}; $$('[data-t]').forEach(e => FR[e.dataset.t] = e.innerHTML);
const L = (fr, en) => LANGUE === 'en' ? en : fr, img = id => IMG('pizzas/' + id), P = id => CARTE.find(p => p.id === id);
const COTE = [
  ['anconetana', 'Ancona', 13.515, 43.610, [215, 235], 'Capitale des Marches et grand port sur l’Adriatique. « Anconetana » veut dire « d’Ancône ».', 'Capital of the Marche and a great Adriatic port. “Anconetana” simply means “from Ancona”.'],
  ['monte-conero', 'Monte Conero', 13.604, 43.552, [470, 372], '572 mètres de forêt qui tombent droit dans la mer. C’est la montagne peinte sur notre carte.', '572 metres of forest falling straight into the sea. This is the mountain painted on our menu.'],
  ['due-sorelle', 'Due Sorelle', 13.633, 43.546, [880, 372], '« Les deux sœurs » : deux rochers blancs, côte à côte dans l’eau. On rejoint leur plage en bateau.', '“The two sisters”: two white rocks standing side by side in the water. You reach their beach by boat.'],
  ['sirolo', 'Sirolo', 13.613, 43.522, [455, 580], 'Un village perché sur la falaise, avec l’Adriatique au bout de la place.', 'A village perched on the cliff, with the Adriatic at the end of the square.'],
  ['numana', 'Numana', 13.620, 43.511, [872, 620], 'Un petit port et des plages, au pied sud du Conero.', 'A small harbour and beaches, at the southern foot of the Conero.'],
  ['castelfidardo', 'Castelfidardo', 13.546, 43.464, [262, 735], 'La ville de l’accordéon, sur une colline à quelques kilomètres de la mer.', 'The accordion town, on a hill a few kilometres from the sea.'],
  ['loreto', 'Loreto', 13.609, 43.440, [500, 838], 'Une colline et sa basilique, qui abrite la Santa Casa et attire des pèlerins depuis des siècles.', 'A hill and its basilica, home of the Santa Casa, drawing pilgrims for centuries.']
];
const PHOTOS = [['soleil', 'Tonno et légumes, au soleil de midi', 'Tonno and vegetables in the midday sun'], ['vitrine', 'Huit pizzas sous la vitre', 'Eight pizzas behind the glass'], ['numana', 'Moitié Numana, moitié Evandro', 'Half Numana, half Evandro'], ['ardoise', 'Il reste des parts', 'Still a few slices left'], ['facade-nuit', 'Le soir, rue des Bains', 'Evening, rue des Bains'], ['comptoir-detail', 'Mortadella et Parma, sur la même planche', 'Mortadella and Parma on one board'], ['tonno', 'Tonno, oignon rouge', 'Tonno, red onion'], ['comptoir', 'L’ardoise du comptoir', 'The slate counter']];

/* ---------- pages ---------- */
const FICHIERS = { accueil: 'index.html', carte: 'carte.html', conero: 'conero.html', lieu: 'lieu.html', venir: 'venir.html' }, TITRES = { carte: ['La carte', 'Menu'], conero: ['Le Conero', 'Conero'], lieu: ['Le lieu', 'The place'], venir: ['Horaires et adresse', 'Hours and address'] };
const enLigne = /^https?:$/.test(location.protocol) && !APERCU; let page = $('[data-page].active').dataset.page;
function montrer(p, focus) {
  const f = () => { page = p; $$('[data-page]').forEach(s => s.classList.toggle('active', s.dataset.page === p)); $$('[data-aller]').forEach(a => a.closest('.menu') && (a.dataset.aller === p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))); scrollTo({ top: 0, behavior: 'instant' }); if (focus || !enLigne) document.title = p === 'accueil' ? L('Al Taglio, pizzas italiennes à la part à Luxembourg', 'Al Taglio, Italian pizza by the slice in Luxembourg') : TITRES[p][LANGUE === 'en' ? 1 : 0] + ' | Al Taglio Luxembourg'; mesurer(); if (focus) $('[data-page].active h1').focus({ preventScroll: true }); };
  if (document.startViewTransition && focus && !calme()) { const v = document.startViewTransition(f); v.ready.catch(() => { }); v.finished.catch(() => { }); } else f();
}
document.addEventListener('click', e => { const a = e.target.closest('[data-aller]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); const p = a.dataset.aller; if (p === page) return scrollTo({ top: 0, behavior: calme() ? 'instant' : 'smooth' }); try { enLigne ? history.pushState(p, '', FICHIERS[p]) : history.pushState(p, '', '#' + p); } catch { } montrer(p, true); });
const depuisAdresse = () => enLigne ? Object.keys(FICHIERS).find(k => location.pathname.endsWith(FICHIERS[k]) || location.pathname.endsWith('/' + k)) || 'accueil' : FICHIERS[location.hash.slice(1)] ? location.hash.slice(1) : 'accueil';
addEventListener('popstate', () => montrer(depuisAdresse(), true));

/* ---------- soleil : il se couche derrière la mer et se lève sur la planche ---------- */
const scene = $('.scene'), soleil = $('.soleil'), tarte = $('.tarte'), fentes = $('.fentes'), roulette = $('.roulette'), bulle = $('.bulle');
const C = [281.2, 306.3], rad = a => a * Math.PI / 180, dir = a => [Math.cos(rad(a)), Math.sin(rad(a))];
const COUPES = [[-89.2, 90.4], [-177.6, 3], [-133.6, 47], [-42.9, 135]], BORDS = [-177.6, -133.6, -89.2, -42.9, 3, 47, 90.4, 135, 182.4];
const PARTS = BORDS.slice(0, 8).map((a, i) => { const b = BORDS[i + 1], m = (a + b) / 2, el = document.createElement('b'), pc = d => { const [x, y] = dir(d); return `${(C[0] + x * 520) / 6}% ${(C[1] + y * 520) / 6}%`; }; el.style.clipPath = `polygon(${C[0] / 6}% ${C[1] / 6}%,${pc(a)},${pc(m)},${pc(b)})`; el.dataset.nom = Math.cos(rad(m)) < 0 ? 'mortadella' : 'parma'; tarte.append(el); return { el, m }; });
let coupes = 0, t = 0, geo = null, saisi = null, anim = 0;
function mesurer() {
  if (page !== 'accueil') return; const s = scene.getBoundingClientRect(), r = e => { const q = e.getBoundingClientRect(); return { x: q.left - s.left + q.width / 2, y: q.top - s.top + q.height / 2, d: q.width }; };
  geo = { a: r($('.astre')), b: r($('.plateau')) }; geo.fin = Math.max(1, geo.b.y - innerHeight / 2); placer();
}
function placer() {
  if (!geo || page !== 'accueil') return; const p = Math.min(1, Math.max(0, scrollY / geo.fin)), q = p * p * (3 - 2 * p), x = geo.a.x + (geo.b.x - geo.a.x) * q, y = geo.a.y + (geo.b.y - geo.a.y) * p, k = (geo.a.d + (geo.b.d * .9 - geo.a.d) * q) / 600;
  soleil.style.transform = `translate(${x}px,${y}px) scale(${k}) rotate(${(1 - q) * -70}deg)`; soleil.classList.toggle('pret', p > .97);
}
addEventListener('scroll', placer, { passive: true }); addEventListener('resize', mesurer); addEventListener('load', mesurer);
const bout = (k, u) => { const [a, b] = COUPES[k], [x, y] = u < .5 ? dir(a) : dir(b), r = u < .5 ? 300 * (1 - 2 * u) : 300 * (2 * u - 1); return [C[0] + x * r, C[1] + y * r]; };
function roule() {
  if (coupes > 3) return; const [x, y] = bout(coupes, t), [a] = COUPES[coupes]; roulette.style.transform = `translate(${x}px,${y}px) rotate(${a}deg)`;
  let l = fentes.querySelector('.vive'); if (!l) { l = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); l.classList.add('vive'); l.setAttribute('fill', 'none'); l.setAttribute('stroke', 'rgba(60,25,8,.8)'); l.setAttribute('stroke-width', '1'); l.setAttribute('stroke-linecap', 'round'); fentes.append(l); }
  const pts = [bout(coupes, .04)]; if (t > .5) pts.push(C); if (t > .04) pts.push([x, y]); l.setAttribute('points', pts.map(q => q.map(v => (v / 6).toFixed(2)).join(',')).join(' '));
}
function ecarter(sortie) {
  PARTS.forEach((p, i) => { let x = 0, y = 0; const [mx, my] = dir(p.m); for (let k = 0; k < coupes; k++) { const [a, b] = COUPES[k], [ux, uy] = dir((a + b - (b > a ? 0 : 0)) / 2 + 0), d = dir(a), n = [-d[1], d[0]], s = Math.sign(mx * n[0] + my * n[1]); x += n[0] * s * 5.5; y += n[1] * s * 5.5; } if (i === sortie) { x += mx * 44; y += my * 44; } p.el.style.transform = `translate(${x}px,${y}px)`; p.el.classList.toggle('leve', i === sortie); });
}
function fini() {
  coupes++; t = 0; fentes.querySelector('.vive')?.remove(); ecarter(); compter(); soleil.classList.add('touche');
  if (coupes > 3) { soleil.classList.add('finie', 'mangeable'); $('[data-couper]').textContent = L('Une pizza entière', 'A whole pizza again'); } else roule();
}
function jouer(vers, puis) { cancelAnimationFrame(anim); const d0 = t, t0 = performance.now(), D = calme() ? 1 : 620 * Math.abs(vers - d0) + 60; const f = n => { const u = Math.min(1, (n - t0) / D); t = d0 + (vers - d0) * (u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2); roule(); u < 1 ? anim = requestAnimationFrame(f) : puis?.(); }; anim = requestAnimationFrame(f); }
function recommencer() { coupes = 0; t = 0; bulle.hidden = true; soleil.classList.remove('finie', 'mangeable'); ecarter(); compter(); roule(); $('[data-couper]').textContent = L('Couper', 'Cut'); }
function compter() { const n = [1, 2, 4, 6, 8][coupes]; $('[data-parts]').textContent = n; $('[data-parts-mot]').innerHTML = n === 1 ? L('pizza entière, moitié Mortadella, moitié Parma', 'whole pizza, half Mortadella, half Parma') : n === 8 ? L(`parts à ${euro(5)}. Touchez-en une.`, `slices at ${euro(5)} each. Tap one.`) : n === 2 ? L('moitiés. Encore !', 'halves. Again!') : L('morceaux. Encore !', 'pieces. Again!'); }
$('[data-couper]').onclick = () => { if (saisi) return; if (coupes > 3) return recommencer(); if (t) return; jouer(1, fini); };
roulette.onclick = e => { if (e.detail === 0 && !t) jouer(1, fini); };
roulette.addEventListener('pointerdown', e => { if (coupes > 3 || !soleil.classList.contains('pret')) return; cancelAnimationFrame(anim); saisi = { x: e.clientX, y: e.clientY, t }; roulette.setPointerCapture(e.pointerId); soleil.classList.add('touche'); });
roulette.addEventListener('pointermove', e => { if (!saisi) return; const [a, b] = COUPES[coupes], A = dir(a), B = dir(b), u = [B[0] - A[0], B[1] - A[1]], n = Math.hypot(...u), k = 600 * geo.b.d * .9 / 600; t = Math.min(1, Math.max(0, saisi.t + ((e.clientX - saisi.x) * u[0] + (e.clientY - saisi.y) * u[1]) / n / k)); roule(); if (t > .93) { saisi = null; jouer(1, fini); } });
const lacher = e => { if (!saisi) return; const bouge = Math.hypot(e.clientX - saisi.x, e.clientY - saisi.y); saisi = null; t > .4 || bouge < 6 ? jouer(1, fini) : jouer(0); };
roulette.addEventListener('pointerup', lacher); roulette.addEventListener('pointercancel', () => { if (saisi) { saisi = null; jouer(0); } });
PARTS.forEach((p, i) => p.el.onclick = () => { if (coupes < 4) return; const deja = p.el.classList.contains('leve'); ecarter(deja ? -1 : i); bulle.hidden = deja; const z = P(p.el.dataset.nom), [x, y] = dir(p.m); bulle.textContent = `${z.nom}, ${euro(z.part)}`; bulle.style.left = C[0] + x * 135 + 'px'; bulle.style.top = C[1] + y * 170 + 'px'; bulle.style.scale = 1 / (geo.b.d * .9 / 600); });

/* ---------- carte ---------- */
const F = { q: '', format: 'part', envie: '', evite: new Set() }, sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ENVIES = [['', 'Toutes', 'All', () => true], ['rosse', 'Rosse, à la tomate', 'Rosse, with tomato', p => p.ing.includes('tomate')], ['bianche', 'Bianche, sans tomate', 'Bianche, no tomato', p => !p.ing.includes('tomate')], ['veg', 'Sans viande ni poisson', 'No meat or fish', vegetarienne], ['mer', 'De la mer', 'From the sea', p => p.ing.some(k => ['anchois', 'thon', 'crevettes', 'saumon', 'mer'].includes(k))], ['conero', 'La côte du Conero', 'Conero coast', p => COTE.some(c => c[0] === p.id)]];
const FORMATS = [['part', 'La part', 'Slice'], ['normale', 'Entière', 'Whole'], ['maxi', 'Maxi', 'Maxi']];
const retenues = () => { const q = sansAccent(F.q.trim()).split(/[\s,]+/).filter(Boolean), v = ENVIES.find(e => e[0] === F.envie)[3]; return CARTE.filter(p => { const texte = sansAccent([p.nom, ...LANGUES.map(l => nomsIng(p, l))].join(' ')); return v(p) && !p.al.some(a => F.evite.has(a)) && q.every(m => texte.includes(m) || (m.length > 3 && m.endsWith('s') && texte.includes(m.slice(0, -1)))); }); };
function peindreFiltres() {
  $('[data-format]').innerHTML = FORMATS.map(([k, f, e]) => `<button data-v="${k}" aria-pressed="${F.format === k}">${L(f, e)}</button>`).join('');
  $('[data-envies]').innerHTML = ENVIES.map(([k, f, e]) => `<button data-v="${k}" aria-pressed="${F.envie === k}">${L(f, e)}</button>`).join('');
  $('.puces[data-evite]').innerHTML = [7, 8, 4, 2, 3, 14].map(n => `<button data-v="${n}" aria-pressed="${F.evite.has(n)}">${tr(ALLERGENES[n])}</button>`).join('');
  const n = $('[data-evite-n]'); n.hidden = !F.evite.size; n.textContent = F.evite.size; $('[data-cherche]').placeholder = L('Truffe, chèvre, saumon…', 'Truffle, goat cheese, salmon…');
}
function peindreCarte() {
  const R = retenues(), prix = p => p[F.format] == null ? `<b>${L('entière ou maxi', 'whole or maxi')}</b>` : `<b>${euro(p[F.format])}</b>`;
  $('[data-resultat]').textContent = R.length === 25 ? L('25 pizzas', '25 pizzas') : R.length > 1 ? L(`${R.length} pizzas sur 25`, `${R.length} of 25 pizzas`) : R.length ? L('Une seule, la voilà', 'Just the one, here it is') : '';
  $('[data-grille]').innerHTML = R.map(p => `<li><button data-id="${p.id}"><img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy"><span><span class="l${p[F.format] == null ? ' non' : ''}"><strong>${p.nom}</strong>${prix(p)}</span><p>${nomsIng(p)}</p></span></button></li>`).join('') || `<li class="vide">${L('Aucune pizza ne correspond.', 'No pizza matches.')} <button class="lien" data-effacer><u>${L('Tout effacer', 'Clear everything')}</u></button></li>`;
  $('[data-trois]').innerHTML = `<span>${L('La maxi, trois goûts au choix', 'The maxi, any three flavours')}</span><span>${euro(PRIX_TROIS_GOUTS)}</span>`;
}
$('[data-cherche]').oninput = e => { F.q = e.target.value; peindreCarte(); };
$('.filtres').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; const g = b.parentElement, v = b.dataset.v; if (g.matches('[data-format]')) F.format = v; else if (g.matches('[data-envies]')) F.envie = v; else F.evite.has(+v) ? F.evite.delete(+v) : F.evite.add(+v); $$('button', g).forEach(x => x.setAttribute('aria-pressed', g.matches('[data-evite]') ? F.evite.has(+x.dataset.v) : x === b)); const n = $('[data-evite-n]'); n.hidden = !F.evite.size; n.textContent = F.evite.size; peindreCarte(); });
$('[data-hasard]').onclick = () => { const R = retenues(); ouvrir(R.length ? R[Math.floor(Math.random() * R.length)].id : CARTE[0].id, true); };
const fiche = $('.fiche');
function ouvrir(id, hasard) {
  const p = P(id), c = COTE.find(x => x[0] === id);
  $('[data-fiche]').innerHTML = `<button class="x" data-fermer aria-label="${L('Fermer', 'Close')}"><svg class="i"><use href="#i-croix"/></svg></button><img src="${img(id)}" alt="${L('Illustration de la pizza', 'Illustration of the pizza')} ${p.nom}" width="520" height="520"><div><h2 id="fiche-nom">${p.nom}</h2><p class="ing">${nomsIng(p)}.</p><dl>${p.part ? `<div><dt>${L('La part', 'Slice')}</dt><dd>${euro(p.part)}</dd></div>` : ''}<div><dt>${L('Entière', 'Whole')}</dt><dd>${euro(p.normale)}</dd></div><div><dt>Maxi</dt><dd>${euro(p.maxi)}</dd></div></dl><p class="all">${L('Allergènes : ', 'Allergens: ')}${p.al.map(a => tr(ALLERGENES[a])).join(', ')}.</p><p class="deux"><a class="btn rouge" href="${LIENS.tel}"><svg class="i"><use href="#i-tel"/></svg>${L('Commander', 'Order')}<span class="sr">${L('par téléphone', 'by phone')}</span></a>${hasard ? `<button class="btn bord" data-encore>${L('Une autre', 'Another one')}</button>` : c ? `<button class="btn bord" data-cote="${id}">${L('Voir sur la côte', 'See it on the coast')}</button>` : ''}</p></div>`;
  if (!fiche.open) fiche.showModal(); fiche.scrollTop = 0;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) ouvrir(b.dataset.id); if (e.target.closest('[data-effacer]')) { Object.assign(F, { q: '', envie: '', evite: new Set() }); $('[data-cherche]').value = ''; peindreFiltres(); peindreCarte(); } });
fiche.addEventListener('click', e => { if (e.target === fiche || e.target.closest('[data-fermer]')) fiche.close(); else if (e.target.closest('[data-encore]')) $('[data-hasard]').onclick(); else if (e.target.closest('[data-cote]')) { const id = e.target.closest('[data-cote]').dataset.cote; fiche.close(); if (page !== 'conero') $('.menu [data-aller=conero]').click(); setTimeout(() => viser(id), 380); } });

/* ---------- la côte ---------- */
const pr = (lo, la) => [(lo - 13.40) / .32 * 1000, (43.645 - la) * 4307];
function peindreCote() {
  const rive = 'M-60 40C40 90 100 60 156 73S290 104 328 90l20-26 24 8c14 26 38 40 65 57 40 30 52 70 79 108 30 40 56 76 93 108 24 22 54 26 78 43 20 14 32 24 32 38 0 24-8 38-10 61-2 20-16 28-15 43 1 16 8 24 9 43 4 36 12 62 22 95 18 56 34 98 56 150 16 40 30 64 44 99 14 38 34 90 60 160H-60z';
  $('[data-plan-conero]').innerHTML = `<svg viewBox="90 30 920 960" preserveAspectRatio="xMidYMid slice" role="group" aria-label="${L('Plan illustré de la côte du Conero', 'Illustrated map of the Conero coast')}"><rect x="-300" y="-300" width="1600" height="1600" fill="#0F5566"/>
  <g class="onde">${[[640, 90], [820, 170], [560, 150], [900, 250], [760, 270], [930, 500], [800, 520], [900, 740], [830, 700], [930, 880], [960, 60], [440, 40]].map(([x, y]) => `<path d="M${x} ${y}q15-10 30 0t30 0 30 0"/>`).join('')}</g>
  <path d="${rive}" fill="none" stroke="#2B7C8D" stroke-width="54" stroke-linejoin="round"/><path d="${rive}" fill="none" stroke="#5AA3AE" stroke-width="22" stroke-linejoin="round"/><path class="terre" d="${rive}"/>
  <g class="terre2"><path d="M40 420q60-60 130-10 50-40 100 0l-20 30H50z"/><path d="M90 640q60-56 120-8 40-34 90 4l-16 26H100z"/><path d="M80 930q70-60 140-6 40-30 84 6l-14 28H90z"/><path d="M560 730q40-36 84 0 24-18 50 6l-10 20H568z"/><path d="M180 130q50-34 96 0l-8 20h-80z"/></g>
  <path class="mk-roc" d="M600 352c30 10 60 12 86 34 26 18 36 30 34 46-4 30-12 46-14 66l-26 6-60-60z"/><path class="mk-foret" d="M540 420c10-50 40-82 78-76 30 4 60 22 74 48 12 30-2 66-14 98-30 20-70 22-98 6-26-14-44-42-40-76z"/><path class="mk-foret2" d="M556 418c8-38 34-62 62-60 16 24 10 60 22 92-20 26-46 36-62 26-18-12-26-34-22-58z"/>
  <path d="M713 424l8-22 9 24zM728 432l7-17 8 19z" fill="#FFF7E8"/><text class="legende" x="812" y="118" transform="rotate(12 812 118)" lang="it" font-style="italic">Mare Adriatico</text>
  ${COTE.map(([id, nom, lo, la, [x, y]]) => { const [a, b] = pr(lo, la), mer = x > 760; return `<g class="ep${mer ? ' eau-t' : ''}" data-ep="${id}" tabindex="0" role="button" aria-label="${nom}, pizza ${P(id).nom}"><path class="tige" d="M${a} ${b}L${x} ${y}" ${mer ? 'style="stroke:#fff"' : ''}/><circle class="pied-p" cx="${a}" cy="${b}" r="9"/><image href="${img(id)}" x="${x - 62}" y="${y - 62}" width="124" height="124"/><text x="${x}" y="${y + 90}" text-anchor="middle">${nom}</text></g>`; }).join('')}</svg>`;
  $('[data-fiches]').innerHTML = COTE.map(([id, nom, , , , f, e]) => { const p = P(id); return `<li data-f="${id}"><img src="${img(id)}" alt="" width="520" height="520" loading="lazy"><h2>${nom}</h2><p>${L(f, e)}</p><p><button class="btn" data-id="${id}">${L('La pizza', 'The pizza')} ${p.nom}</button></p></li>`; }).join('');
  allumer(COTE[0][0]);
}
function allumer(id) { $$('.ep').forEach(g => { const v = g.dataset.ep === id; if (v && !g.classList.contains('vif')) g.parentNode.append(g); g.classList.toggle('vif', v); }); $$('[data-f]').forEach(l => l.classList.toggle('vif', l.dataset.f === id)); }
function viser(id) { const l = $(`[data-f="${id}"]`), large = innerWidth > 860, o = { behavior: calme() ? 'instant' : 'smooth' }; if (large) scrollTo({ top: l.getBoundingClientRect().top + scrollY - innerHeight / 2 + l.offsetHeight / 2, ...o }); else $('[data-fiches]').scrollTo({ left: l.offsetLeft - (innerWidth - l.offsetWidth) / 2, ...o }); }
const suivre = () => { if (page !== 'conero') return; const large = innerWidth > 860, c = large ? innerHeight * .5 : innerWidth / 2; let best, d = 1e9; $$('[data-f]').forEach(l => { const r = l.getBoundingClientRect(), x = Math.abs((large ? r.top + r.height / 2 : r.left + r.width / 2) - c); if (x < d) { d = x; best = l; } }); if (best && !best.classList.contains('vif')) allumer(best.dataset.f); };
addEventListener('scroll', suivre, { passive: true }); $('[data-fiches]').addEventListener('scroll', suivre, { passive: true });
$('[data-plan-conero]').addEventListener('click', e => { const g = e.target.closest('[data-ep]'); if (g) viser(g.dataset.ep); });
$('[data-plan-conero]').addEventListener('keydown', e => { const g = e.target.closest('[data-ep]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); viser(g.dataset.ep); } });

/* ---------- le lieu ---------- */
const volet = $('[data-volet]'); volet.oninput = () => volet.parentElement.style.setProperty('--p', volet.value + '%');
const pellicule = $('[data-pellicule]'), peindrePhotos = () => pellicule.innerHTML = PHOTOS.map(([k, f, e]) => `<li><img src="${PH[k]}" alt="" loading="lazy"><p>${L(f, e)}</p></li>`).join('');
const PH = { soleil: IMG('photos/soleil'), vitrine: IMG('photos/vitrine'), numana: IMG('photos/numana'), ardoise: IMG('photos/ardoise'), 'facade-nuit': IMG('photos/facade-nuit'), 'comptoir-detail': IMG('photos/comptoir-detail'), tonno: IMG('photos/tonno'), comptoir: IMG('photos/comptoir') };
$$('[data-g]').forEach(b => b.onclick = () => pellicule.scrollBy({ left: b.dataset.g * innerWidth * .6, behavior: calme() ? 'instant' : 'smooth' }));

/* ---------- venir ---------- */
function peindreHeures() {
  const h = horloge(), e = etat(h), p = phraseEtat(e), auj = e.veille ? (h.js + 6) % 7 : h.js, m = e.veille ? h.min + 1440 : h.min, D = 660, W = 1680 - D, pc = v => (v - D) / W * 100;
  $('[data-statut]').textContent = p.titre + (e.ouvert ? ' ' : ', ') + p.suite; $('.statut').classList.toggle('ferme', !e.ouvert); $('.statut').setAttribute('aria-label', $('[data-statut]').textContent); if (innerWidth < 480) $('[data-statut]').textContent = p.titre;
  const g = $('[data-etat-grand]'); g.innerHTML = `<em>${p.titre}</em>${e.ouvert ? ' ' : ', '}${p.suite}.`; g.classList.toggle('ferme', !e.ouvert);
  $('[data-semaine]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(j => `<div class="sj${j === auj ? ' auj' : ''}"><b>${nomJour(j)}</b><div class="piste">${HORAIRES[j].map(([a, b]) => `<span style="left:${pc(a)}%;width:${pc(b) - pc(a)}%" ${b - a < 200 ? `aria-label="${plage([a, b])}"` : ''}>${(b - a < 200 && innerWidth < 1300 ? plage([a, b]).replace(/\s?h/g, '').replace(/\s?[ap]m|noon/g, x => x === 'noon' ? '12' : '') : plage([a, b]))}</span>`).join('')}${j === auj && m >= D && m <= 1680 ? `<i style="left:${pc(m)}%"></i>` : ''}</div></div>`).join('') + `<div class="echelle" aria-hidden="true"><b></b><div>${[720, 1020, 1320, 1620].map(v => `<span style="left:${pc(v)}%">${heure(v)}</span>`).join('')}</div></div>`;
  const f = avisFerie(); $('[data-ferie]').hidden = !f; $('[data-ferie]').textContent = f; $('[data-pied-heures]').textContent = $('.statut').getAttribute('aria-label') + '.'; $('[data-heure-tard]').textContent = heure(180);
  document.body.dataset.heure = h.min < 330 || h.min >= 1260 ? 'nuit' : h.min < 570 ? 'matin' : h.min < 1020 ? 'jour' : 'soir';
}
$('[data-copier]').onclick = async e => { const s = $('span', e.currentTarget), ok = await copier('Al Taglio, 28 rue des Bains, L-1212 Luxembourg'); s.textContent = ok ? L('Adresse copiée', 'Address copied') : '28 rue des Bains, L-1212'; setTimeout(() => s.textContent = L('Copier l’adresse', 'Copy address'), 2200); };
$('[data-plan]').onclick = e => { const f = document.createElement('iframe'); f.src = LIENS.carte; f.title = '28, rue des Bains, Luxembourg'; e.currentTarget.replaceWith(f); };
const form = $('form'), retour = $('[data-retour]'), champs = ['nom', 'joindre', 'message'];
const verifier = noms => { const v = noms.filter(n => !form.elements[n].value.trim()); champs.forEach(n => form.elements[n].closest('label').classList.toggle('erreur', v.includes(n))); if (v.length) { form.elements[v[0]].focus(); retour.textContent = L('Il manque ' + v.map(n => ({ nom: 'votre nom', joindre: 'un téléphone ou un e-mail', message: 'votre message' }[n])).join(', ') + '.', 'Please add ' + v.map(n => ({ nom: 'your name', joindre: 'a phone number or email', message: 'your message' }[n])).join(', ') + '.'); } return !v.length; };
form.onsubmit = async e => {
  e.preventDefault(); if (!verifier(champs)) return;
  if (!enLigne) { retour.textContent = L('Ceci est un aperçu : le message n’est pas parti. Une fois le site en ligne, il arrivera par e-mail.', 'This is a preview: nothing was sent. Once the site is live, messages arrive by email.'); return; }
  retour.textContent = L('Envoi…', 'Sending…'); try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() }); if (!r.ok) throw 0; form.reset(); retour.textContent = L('Message envoyé. Nous vous répondons dès que possible.', 'Message sent. We will reply as soon as we can.'); } catch { retour.innerHTML = L(`Le message n’est pas parti. Envoyez-le par SMS ou appelez le <a href="${LIENS.tel}">${LIEU.telAffiche}</a>.`, `Your message was not sent. Text us or call <a href="${LIENS.tel}">${LIEU.telAffiche}</a>.`); }
};
$('[data-sms]').onclick = () => { if (verifier(['message'])) envoyerSms(form.elements.message.value.trim() + (form.elements.nom.value.trim() ? '\n' + form.elements.nom.value.trim() : '')); };

/* ---------- langue et démarrage ---------- */
function langue(l) {
  LANGUE = l; document.documentElement.lang = l; memoire.ecrire('langue', l); $$('[data-t]').forEach(e => e.innerHTML = l === 'en' ? EN[e.dataset.t] ?? FR[e.dataset.t] : FR[e.dataset.t]); $$('[data-langue]').forEach(b => b.setAttribute('aria-pressed', b.dataset.langue === l)); $('[data-prix]').textContent = euro(2.5);
  $('[data-sept]').innerHTML = COTE.map(([id, nom]) => { const p = P(id); return `<li><button data-id="${id}"><img src="${img(id)}" alt="" width="520" height="520" loading="lazy"><strong>${p.nom}</strong><span>${p.nom === nom ? '' : nom + ', '}${L('la part', 'slice')} ${euro(p.part)}</span></button></li>`; }).join('');
  if (AVIS.length) { const u = $('[data-avis]'); u.hidden = false; u.innerHTML = AVIS.map(a => `<li><b>${'★'.repeat(a.note)}</b><p>${esc(a.texte)}</p><p>${esc(a.nom)}</p></li>`).join(''); }
  peindreFiltres(); peindreCarte(); peindreCote(); peindrePhotos(); peindreHeures(); compter(); $('[data-couper]').textContent = coupes > 3 ? L('Une pizza entière', 'A whole pizza again') : L('Couper', 'Cut'); if (page !== 'accueil' && (l === 'en' || !enLigne)) document.title = TITRES[page][l === 'en' ? 1 : 0] + ' | Al Taglio Luxembourg';
}
$$('[data-langue]').forEach(b => b.onclick = () => langue(b.dataset.langue));
addEventListener('scroll', () => document.body.classList.toggle('tasse', scrollY > 60), { passive: true });
if (!calme()) document.body.classList.add('vie');
langue(memoire.lire('langue') || (/^fr/.test(navigator.language) || !navigator.language ? 'fr' : /^en/.test(navigator.language) && enLigne ? 'en' : 'fr'));
montrer(enLigne ? page : depuisAdresse()); roule(); setInterval(peindreHeures, 30000); document.fonts?.ready.then(mesurer); new ResizeObserver(mesurer).observe(scene);
