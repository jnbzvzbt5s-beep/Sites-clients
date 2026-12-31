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
  anconetana: ['« D’Ancône », la capitale des Marches et son grand port.', '“From Ancona”, the capital of the Marche and its great port.'], 'monte-conero': ['572 mètres de forêt qui tombent droit dans l’Adriatique.', '572 metres of forest falling straight into the Adriatic.'], 'due-sorelle': ['« Les deux sœurs », deux rochers blancs côte à côte dans l’eau.', '“The two sisters”, two white rocks side by side in the sea.'],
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
