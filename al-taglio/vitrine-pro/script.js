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
  saut: 'Skip to content', n_accueil: 'Home', n_carte: 'Menu', n_photos: 'Photos', n_infos: 'Info', n_ecrire: 'Write', appeler: 'Call', h1: 'La vera pizza italiana, by the slice.', intro: 'Twenty-five pizzas on the counter at 28, rue des Bains in Luxembourg. Slices from €2.50.', b_carte: 'See the menu', itin: 'Upper Town, get directions',
  h_comptoir: 'On the counter', h_formats: 'A slice, a pizza, a maxi', c1: 'pizzas on the menu', c3n: '7 days', c3: 'a week', c4: 'on Friday and Saturday nights', h_cote: 'Seven pizzas come from the Conero coast.', p_cote: 'South of Ancona, the mountain drops into the Adriatic. Its villages gave our recipes their names.',
  h_avis: 'Tried it?', p_avis: 'Your photo helps people still hesitating at the window.', b_avis: 'Leave a Google review', h_carte: 'Our pizzas', b_hasard: 'Choose for me', f_cherche: 'Search a pizza or an ingredient', r_trio: 'Three-flavour maxi, you choose', mention: 'All our dough contains gluten. If you have a severe allergy, call us. The small pictures on the menu are illustrations based on the recipes.',
  h_photos: 'From noon to three in the morning', p_photos: 'Slide across the picture to go from day to night.', ville: 'L-1212 Luxembourg, Upper Town', h_y: 'Getting here', plans: 'Apple Maps', h_heures: 'Opening hours', h_contact: 'Contact', b_copier: 'Copy the address', b_plan: 'Show Google map',
  h_ecrire: 'Write to us', p_ecrire: 'A large table, an allergy question, something you left behind. For an answer right away, call.', f_nom: 'Your name', f_joindre: 'Phone or email', f_message: 'Your message', b_envoyer: 'Send', b_sms: 'Send as a text', credit: 'Website by'
};
const FR = {}; $$('[data-t]').forEach(e => FR[e.dataset.t] = e.textContent);
const L = (fr, en) => LANGUE === 'en' ? en : fr, P = id => CARTE.find(p => p.id === id), img = id => IMG('pizzas/' + id), $S = s => `<svg class="i"><use href="#i-${s}"/></svg>`, croix = () => `<button class="x" data-x aria-label="${L('Fermer', 'Close')}">${$S('croix')}</button>`;
/* sept pizzas portent le nom d'un lieu de la côte du Conero */
const COTE = {
  anconetana: ['« D’Ancône », la capitale des Marches et son grand port.', '“From Ancona”, the capital of the Marche and its great port.'], 'monte-conero': ['572 mètres de forêt qui tombent droit dans l’Adriatique.', '572 metres of forest falling straight into the Adriatic.'], 'due-sorelle': ['« Les deux sœurs », deux rochers blancs côte à côte dans l’eau.', '“The two sisters”, two white rocks side by side in the sea.'],
  sirolo: ['Un village perché sur la falaise, face à l’Adriatique.', 'A village perched on the cliff above the Adriatic.'], numana: ['Un petit port et des plages, au pied du mont Conero.', 'A small harbour and beaches below Monte Conero.'], castelfidardo: ['La ville de l’accordéon, sur une colline près de la mer.', 'The accordion town, on a hill near the sea.'], loreto: ['Une colline et sa basilique, au bout de la côte.', 'A hill and its basilica, at the end of the coast.']
};
/* les vraies photos prises au restaurant : image, cadrage, légende */
const M1 = ['Au comptoir, moitié Numana, moitié Evandro', 'On the counter, half Numana, half Evandro'], M2 = ['Au comptoir, moitié Mortadella, moitié Parma', 'On the counter, half Mortadella, half Parma'];
const VRAI = { numana: [IMG('photos/numana'), '60% 78%', M1], evandro: [IMG('photos/numana'), '40% 12%', M1], mortadella: [IMG('photos/comptoir-detail'), '30% 20%', M2], parma: [IMG('photos/comptoir-detail'), '80% 80%', M2], tonno: [IMG('photos/tonno'), '50% 60%', ['La vraie, photographiée sur place', 'The real one, photographed on site']] };
const MUR = [[IMG('photos/vitrine'), 'Huit pizzas sous la vitre', 'Eight pizzas behind the glass'], [IMG('photos/numana'), 'Moitié Numana, moitié Evandro', 'Half Numana, half Evandro'], [IMG('photos/soleil'), 'Au soleil de midi', 'In the midday sun'], [IMG('photos/ardoise'), 'Il reste des parts', 'Still a few slices left'], [IMG('photos/tonno'), 'Tonno, oignon rouge', 'Tonno, red onion'], [IMG('photos/facade-nuit'), 'Le soir, rue des Bains', 'Evening, rue des Bains'], [IMG('photos/dessus'), 'Mortadella et Parma', 'Mortadella and Parma'], [IMG('photos/comptoir'), 'L’ardoise du comptoir', 'The slate counter']];

/* ---------- cinq pages, chacune à sa vraie adresse ---------- */
const PAGES = { accueil: 'index.html', carte: 'carte.html', photos: 'photos.html', infos: 'infos.html', ecrire: 'ecrire.html' }, TITRES = { carte: ['La carte', 'Menu'], photos: ['Le lieu en photos', 'Photos'], infos: ['Horaires et adresse', 'Hours and address'], ecrire: ['Écrivez-nous', 'Write to us'] }, hauteur = {};
const enLigne = /^https?:$/.test(location.protocol) && !APERCU; let page = $('[data-page].active').dataset.page;
const titrer = () => { document.title = page === 'accueil' ? L('Al Taglio, pizza italienne à la part à Luxembourg', 'Al Taglio, Italian pizza by the slice in Luxembourg') : L(...TITRES[page]) + ' | Al Taglio Luxembourg'; };
const depuisAdresse = () => enLigne ? Object.keys(PAGES).find(k => location.pathname.endsWith('/' + PAGES[k]) || location.pathname.endsWith('/' + k)) || 'accueil' : PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'accueil';
function montrer(p, focus) {
  const f = () => {
    if (p !== page) hauteur[page] = scrollY; page = p; $$('[data-page]').forEach(s => s.classList.toggle('active', s.dataset.page === p)); $$('nav [data-aller]').forEach(a => a.dataset.aller === p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    scrollTo({ top: p === 'carte' ? hauteur.carte || 0 : 0, behavior: 'instant' }); if (focus || !enLigne) titrer(); if (focus) $('[data-page].active h1').focus({ preventScroll: true });
  };
  if (document.startViewTransition && focus && !calme()) { const v = document.startViewTransition(f); v.ready.catch(() => { }); v.finished.catch(() => { }); } else f();
}
function aller(p) {
  $$('dialog[open]').forEach(d => d.close()); if (p === page) return scrollTo({ top: 0, behavior: calme() ? 'instant' : 'smooth' });
  try { history.pushState({ p }, '', enLigne ? PAGES[p] : '#' + p); } catch { } montrer(p, true);
}
document.addEventListener('click', e => { const a = e.target.closest?.('[data-aller]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); aller(a.dataset.aller); });
addEventListener('popstate', e => { if (!e.state && location.hash === '#contenu') return; $$('dialog[open]').forEach(d => d.close()); const p = depuisAdresse(); if (p !== page) montrer(p, true); });
try { history.scrollRestoration = 'manual'; } catch { }

/* ---------- la carte ---------- */
const F = { q: '', envie: 'toutes', evite: new Set() }, plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ENVIES = { toutes: ['Toutes', 'All', () => true], veg: ['Sans viande ni poisson', 'No meat or fish', vegetarienne], rosse: ['À la tomate', 'With tomato', p => p.ing.includes('tomate')], bianche: ['Sans tomate', 'No tomato', p => !p.ing.includes('tomate')], mer: ['De la mer', 'From the sea', p => p.ing.some(k => ['anchois', 'thon', 'crevettes', 'saumon', 'mer'].includes(k))] };
const visibles = () => { const q = plat(F.q.trim()).split(/[\s,]+/).filter(Boolean); return CARTE.filter(p => { const t = plat([p.nom, ...LANGUES.map(l => nomsIng(p, l))].join(' ')); return ENVIES[F.envie][2](p) && !p.al.some(a => F.evite.has(a)) && q.every(m => t.includes(m) || (m.length > 3 && m.endsWith('s') && t.includes(m.slice(0, -1)))); }); };
const FORMATS = { part: ['la part', 'slice', 'La part', 'A slice'], normale: ['entière', 'whole', 'La pizza entière', 'A whole pizza'], maxi: ['maxi', 'maxi', 'La maxi, huit parts', 'The maxi, eight slices'] };
function peindreListe() {
  const V = visibles(), i = $('[data-indice]'), f = F.q || F.envie !== 'toutes' || F.evite.size;
  $('[data-liste]').innerHTML = V.map(p => `<li><button data-voir="${p.id}"><span class="planche"><img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy"></span><span class="tx"><b class="nom">${p.nom}</b><span class="ing">${nomsIng(p)}</span><span class="px">${Object.keys(FORMATS).filter(k => p[k] != null).map(k => `<span><b>${euro(p[k])}</b> ${L(...FORMATS[k])}</span>`).join('')}</span></span>${$S('fleche')}</button></li>`).join('');
  i.hidden = !f; i.innerHTML = f ? `${V.length ? L(`${V.length} pizza${V.length > 1 ? 's' : ''} sur 25`, `${V.length} of 25 pizzas`) : L('Aucune pizza ne correspond.', 'No pizza matches.')} <button class="lien" data-effacer>${L('Tout effacer', 'Clear all')}</button>` : '';
}
function peindreEnvies() { $('[data-envies]').innerHTML = `<button data-allergies aria-pressed="${F.evite.size > 0}" aria-haspopup="dialog">${$S('filtre')}Allergies${F.evite.size ? ' ' + F.evite.size : ''}</button>` + Object.keys(ENVIES).map(k => `<button data-e="${k}" aria-pressed="${F.envie === k}">${L(...ENVIES[k])}</button>`).join(''); }
$('[data-cherche]').addEventListener('input', e => { F.q = e.target.value; peindreListe(); });
$('[data-envies]').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('allergies' in b.dataset) { peindreAllergies(); return dg.showModal(); } F.envie = b.dataset.e; const z = $('[data-envies]'), x = z.scrollLeft; peindreEnvies(); z.scrollLeft = x; $(`[data-e="${F.envie}"]`).focus({ preventScroll: true }); peindreListe(); };
$('[data-indice]').onclick = e => { if (!e.target.closest('[data-effacer]')) return; F.q = ''; F.envie = 'toutes'; F.evite.clear(); $('[data-cherche]').value = ''; peindreEnvies(); peindreListe(); };
const dg = $('[data-dallergies]');
function peindreAllergies() { const n = visibles().length; dg.innerHTML = `${croix()}<div class="corps"><h2 id="al-t">${L('Je ne veux pas de…', 'Leave out…')}</h2><p>${L('Touchez ce que vous évitez. La carte se met à jour.', 'Tap what you avoid. The menu updates.')}</p><div class="puces larges" role="group">${[7, 8, 4, 2, 14, 3].map(a => `<button data-a="${a}" aria-pressed="${F.evite.has(a)}">${tr(ALLERGENES[a])}</button>`).join('')}</div><p class="mini">${L('Toutes les pâtes contiennent du gluten.', 'All our dough contains gluten.')}</p></div><div class="pied"><button class="btn plein grand" data-x>${L(`Voir ${n} pizza${n > 1 ? 's' : ''}`, `See ${n} pizza${n === 1 ? '' : 's'}`)}</button></div>`; }
dg.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = +b.dataset.a; F.evite.has(a) ? F.evite.delete(a) : F.evite.add(a); peindreAllergies(); $(`[data-a="${a}"]`, dg).focus({ preventScroll: true }); peindreEnvies(); peindreListe(); });

/* ---------- la fiche d'une pizza ---------- */
const fiche = $('[data-fiche]');
function voir(id, hasard) {
  const p = P(id), v = VRAI[id];
  fiche.innerHTML = `${croix()}<div class="corps"><figure class="${v ? 'photo' : 'planche'}">${v ? `<img src="${v[0]}" alt="" style="object-position:${v[1]}"><figcaption>${L(...v[2])}</figcaption>` : `<img src="${img(id)}" alt="" width="520" height="520">`}</figure><div class="f-tx"><h2 id="fi-nom">${p.nom}</h2><p>${nomsIng(p)}.</p>${COTE[id] ? `<p class="cote-n">${L(...COTE[id])}</p>` : ''}<p class="al">${L('Allergènes : ', 'Allergens: ')}${p.al.map(a => tr(ALLERGENES[a])).join(', ')}</p><dl class="formats">${Object.keys(FORMATS).filter(k => p[k] != null).map(k => `<div><dt>${L(FORMATS[k][2], FORMATS[k][3])}</dt><dd>${euro(p[k])}</dd></div>`).join('')}</dl></div></div><div class="pied">${hasard ? `<button class="btn" data-encore>${L('Une autre', 'Another one')}</button>` : ''}<a class="btn plein grand" href="${LIENS.tel}">${$S('tel')}${hasard ? L('Commander', 'Order') + `<span class="sr">${L('par téléphone', 'by phone')}</span>` : L('Appeler pour commander', 'Call to order')}</a></div>`;
  if (!fiche.open) fiche.showModal(); $('.corps', fiche).scrollTop = 0;
}
const auHasard = () => { const V = visibles(), avant = $('#fi-nom')?.textContent, R = V.length > 1 ? V.filter(p => p.nom !== avant) : V.length ? V : CARTE; voir(R[Math.floor(Math.random() * R.length)].id, true); };
$('[data-hasard]').onclick = auHasard; fiche.addEventListener('click', e => { if (e.target.closest('[data-encore]')) { auHasard(); $('[data-encore]').focus(); } });
document.addEventListener('click', e => { const b = e.target.closest?.('[data-voir]'), d = e.target.closest?.('dialog.feuille'); if (b) voir(b.dataset.voir); if (d && (e.target === d || e.target.closest('[data-x]'))) d.close(); });

/* ---------- accueil, photos ---------- */
const sec = (src, a, n, extra = '') => `<img class="sec" src="${src}" alt="" width="520" height="520" style="--a:${a}deg;--n:${n}deg;${extra}">`;
function peindreAccueil() {
  $('[data-vraies]').innerHTML = [['numana', 'evandro'], ['mortadella', 'parma'], ['tonno']].map(G => `<li><img src="${VRAI[G[0]][0]}" alt="" width="1400" height="1177" loading="lazy"><div>${G.map(id => `<button data-voir="${id}"><b class="nom">${P(id).nom}</b><span>${euro(P(id).part)} ${L('la part', 'slice')}</span></button>`).join('')}</div></li>`).join('');
  const min = k => euro(Math.min(...CARTE.map(p => p[k] ?? 99))), v = IMG('pizza'), D = { part: sec(v, 60, 45, 'transform:translate(-8%,38%) scale(1.75) rotate(-82.5deg);'), normale: `<img src="${v}" alt="" style="transform:scale(.74)">`, maxi: `<img src="${v}" alt="">`, trois: sec(img('margherita'), 0, 120) + sec(img('numana'), 120, 120) + sec(img('vegetariana'), 240, 120) };
  $('[data-tailles]').innerHTML = [...Object.keys(FORMATS).map(k => [k, L(FORMATS[k][2], FORMATS[k][3]), `${L('dès', 'from')} <b>${min(k)}</b>`]), ['trois', L('La maxi trois goûts', 'The three-flavour maxi'), `<b>${euro(PRIX_TROIS_GOUTS)}</b>`]].map(([k, n, p]) => `<li><span class="d-taille">${D[k]}</span><span class="tx"><b class="nom">${n}</b><span>${p}</span></span></li>`).join('');
  $('[data-noms]').innerHTML = Object.keys(COTE).map(id => `<li><button data-voir="${id}">${P(id).nom}</button></li>`).join(''); $('[data-p-trio]').textContent = euro(PRIX_TROIS_GOUTS); $('[data-tard]').textContent = heure(180);
  $('[data-mur]').innerHTML = MUR.map(([s, f, e]) => `<li><img src="${s}" alt="" loading="lazy"><p>${L(f, e)}</p></li>`).join('');
  if (AVIS.length) { const u = $('[data-avis]'); u.hidden = false; u.innerHTML = AVIS.map(a => `<li><b>${'★'.repeat(a.note)}</b><p>${esc(a.texte)}</p><p>${esc(a.nom)}</p></li>`).join(''); }
}
const volet = $('[data-volet]'); volet.oninput = () => volet.parentElement.style.setProperty('--p', volet.value + '%');

/* ---------- infos ---------- */
function peindreEtat() {
  const h = horloge(), e = etat(h), p = phraseEtat(e), s = p.titre + (e.ouvert ? ' ' : ', ') + p.suite, auj = e.veille ? (h.js + 6) % 7 : h.js;
  $('[data-statut]').textContent = p.titre; $('[data-statut2]').textContent = p.suite; $('[data-u-etat]').textContent = $('[data-i-etat]').textContent = s; $('[data-i-etat]').classList.toggle('ferme', !e.ouvert);
  $('[data-u-heures]').textContent = `${e.veille ? nomJour(auj).replace(/^./, c => c.toUpperCase()) : L('Aujourd’hui', 'Today')}${L(' : ', ': ')}${HORAIRES[auj].map(x => plage(x)).join(', ')}`;
  $('[data-heures]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(j => `<tr${j === auj ? ' class="auj"' : ''}><th scope="row">${nomJour(j)}</th><td>${HORAIRES[j].map(x => `<span>${plage(x)}</span>`).join('')}</td></tr>`).join(''); const f = avisFerie(); $('[data-ferie]').hidden = !f; $('[data-ferie]').textContent = f;
}
$('[data-copier]').onclick = async e => { const s = $('span', e.currentTarget), ok = await copier('Al Taglio, 28 rue des Bains, L-1212 Luxembourg'); s.textContent = ok ? L('Adresse copiée', 'Address copied') : '28 rue des Bains, L-1212'; setTimeout(() => s.textContent = L('Copier l’adresse', 'Copy the address'), 2200); };
$('[data-plan]').onclick = e => { const f = document.createElement('iframe'); f.src = LIENS.carte; f.title = '28, rue des Bains, Luxembourg'; e.currentTarget.replaceWith(f); };

/* ---------- écrire ---------- */
const form = $('form'), retour = $('[data-retour]'), champs = ['nom', 'joindre', 'message'];
const verifier = noms => { const v = noms.filter(n => !form.elements[n].value.trim()); champs.forEach(n => form.elements[n].closest('label').classList.toggle('erreur', v.includes(n))); if (v.length) { form.elements[v[0]].focus(); retour.textContent = L('Il manque ' + v.map(n => ({ nom: 'votre nom', joindre: 'un téléphone ou un e-mail', message: 'votre message' }[n])).join(', ') + '.', 'Please add ' + v.map(n => ({ nom: 'your name', joindre: 'a phone number or email', message: 'your message' }[n])).join(', ') + '.'); } return !v.length; };
form.onsubmit = async e => {
  e.preventDefault(); if (!verifier(champs)) return;
  if (!enLigne) { retour.textContent = L('Ceci est un aperçu : le message n’est pas parti. Une fois le site en ligne, il arrivera par e-mail.', 'This is a preview: nothing was sent. Once the site is live, messages arrive by email.'); return; }
  retour.textContent = L('Envoi…', 'Sending…'); try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() }); if (!r.ok) throw 0; form.reset(); retour.textContent = L('Message envoyé. Nous vous répondons dès que possible.', 'Message sent. We will reply as soon as we can.'); } catch { retour.innerHTML = L(`Le message n’est pas parti. Envoyez-le par SMS ou appelez le <a href="${LIENS.tel}">${LIEU.telAffiche}</a>.`, `Your message was not sent. Text us or call <a href="${LIENS.tel}">${LIEU.telAffiche}</a>.`); }
};
$('[data-sms]').onclick = () => { if (verifier(['message'])) { retour.textContent = ''; envoyerSms(form.elements.message.value.trim() + (form.elements.nom.value.trim() ? '\n' + form.elements.nom.value.trim() : '')); } };

/* ---------- langue et démarrage ---------- */
function langue(l) {
  LANGUE = l; document.documentElement.lang = l; memoire.ecrire('langue-pro', l); $$('[data-t]').forEach(e => e.textContent = l === 'en' ? EN[e.dataset.t] ?? FR[e.dataset.t] : FR[e.dataset.t]); const b = $('[data-langue]'); b.textContent = L('EN', 'FR'); b.lang = L('en', 'fr'); b.setAttribute('aria-label', L('EN, English', 'FR, français'));
  $('[data-cherche]').placeholder = L('Truffe, chèvre, saumon…', 'Truffle, goat cheese, salmon…'); $$('nav').forEach(n => n.setAttribute('aria-label', $$('a', n).map(a => a.textContent.trim()).join(', '))); peindreAccueil(); peindreEnvies(); peindreListe(); peindreEtat(); if (l === 'en' || !enLigne) titrer();
}
$('[data-langue]').onclick = () => { langue(L('en', 'fr')); titrer(); };
langue(memoire.lire('langue-pro') || (/^en/.test(navigator.language) && enLigne ? 'en' : 'fr')); montrer(enLigne ? page : depuisAdresse()); setInterval(peindreEtat, 30000);
/* les blocs montent doucement quand on arrive dessus */
if (!calme() && 'IntersectionObserver' in window) { const o = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.bloc,.cote>div,.chiffres p').forEach(e => { e.classList.add('monte'); o.observe(e); }); }
