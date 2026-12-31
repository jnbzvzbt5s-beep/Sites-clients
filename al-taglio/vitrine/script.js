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
function peindre() {
  const t = horloge(), e = etat(t), p = phraseEtat(e);
  $('[data-etat] strong').textContent = p.titre; $('[data-etat] span').textContent = p.suite;
  $('[data-tuile-titre]').textContent = p.titre; $('[data-tuile-suite]').textContent = p.suite;
  const auj = e.veille ? (t.js + 6) % 7 : t.js;
  $('[data-jour-nom]').textContent = nomJour(auj); $('[data-jour-heures]').innerHTML = HORAIRES[auj].map(x => plage(x)).join('<br>');
  const l = $('[data-etat-long]'); l.textContent = p.titre + (e.ouvert ? ' ' : ', ') + p.suite + (p.urgent ? ', dépêchez-vous' : ''); l.classList.toggle('ferme', !e.ouvert);
  $$('tr[data-j]').forEach(r => { r.classList.toggle('auj', +r.dataset.j === auj); });
  const f = avisFerie(), a = $('[data-ferie]'); a.hidden = !f; a.textContent = f;
}
peindre(); setInterval(peindre, 30000); document.addEventListener('visibilitychange', () => document.hidden || peindre());

if (matchMedia('(min-width:1101px)').matches) $('.allergenes').open = true;
new IntersectionObserver(([x]) => $('[data-barre]').classList.toggle('vue', !x.isIntersecting), { threshold: .12 }).observe($('.enseigne'));

$('[data-copier]').onclick = async ev => { const s = $('span', ev.currentTarget), ok = await copier('Al Taglio, 28 rue des Bains, L-1212 Luxembourg'); s.textContent = ok ? 'Adresse copiée' : '28 rue des Bains, L-1212'; setTimeout(() => s.textContent = 'Copier l’adresse', 2200); };
$('[data-plan]').onclick = ev => { const f = document.createElement('iframe'); f.src = LIENS.carte; f.title = 'Plan : 28, rue des Bains, Luxembourg'; f.referrerPolicy = 'no-referrer-when-downgrade'; $('.v-photo img').replaceWith(f); ev.currentTarget.remove(); f.focus(); };

/* photos en grand : on fait glisser du doigt, ou flèches du clavier */
const loupe = $('.loupe'), film = $('.film'), vues = $$('.mur button').filter(b => b.offsetParent);
film.innerHTML = vues.map(b => { const i = $('img', b); return `<figure><img src="${i.src}" alt="${esc(i.alt)}" loading="lazy"><figcaption>${esc(i.alt)}</figcaption></figure>`; }).join('');
const aller = (n, doux = true) => film.scrollTo({ left: n * film.clientWidth, behavior: doux && !calme() ? 'smooth' : 'instant' }), ou = () => Math.round(film.scrollLeft / film.clientWidth);
vues.forEach((b, n) => { b.setAttribute('aria-label', 'Agrandir : ' + $('img', b).alt); b.onclick = () => { loupe.showModal(); aller(n, false); }; });
$('.fermer').onclick = () => loupe.close(); $('.prec').onclick = () => aller((ou() - 1 + vues.length) % vues.length); $('.suiv').onclick = () => aller((ou() + 1) % vues.length);
loupe.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); $('.suiv').click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); $('.prec').click(); } });
film.onclick = e => { if (e.target.tagName !== 'IMG') loupe.close(); };
