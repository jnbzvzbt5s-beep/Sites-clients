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
  saut: ['Aller au comptoir', 'Skip to the counter', 'Zur Theke springen', 'Saltar para o balcão'], n1: ['Commander', 'Order', 'Bestellen', 'Encomendar'], n2: ['Réserver', 'Book', 'Reservieren', 'Reservar'], n3: ['Venir', 'Visit', 'Anfahrt', 'Visitar'],
  h1: ['Qu’est-ce qu’on vous coupe ?', 'What can we cut for you?', 'Was dürfen wir abschneiden?', 'O que vamos cortar?'],
  b_combien: ['On est combien ?', 'How many are we?', 'Wie viele sind wir?', 'Quantos somos?'], b_filtrer: ['Filtrer', 'Filter', 'Filtern', 'Filtrar'],
  f_cherche: ['Chercher', 'Search', 'Suchen', 'Procurar'], f_ph: ['Truffe, chèvre, saumon…', 'Truffle, goat cheese, salmon…', 'Trüffel, Ziegenkäse, Lachs…', 'Trufa, queijo de cabra, salmão…'], f_evite: ['Je ne veux pas de', 'I avoid', 'Ohne', 'Sem'],
  f_gluten: ['Toutes les pâtes contiennent du gluten. Allergie sévère : appelez-nous avant de commander.', 'All our dough contains gluten. Severe allergy: call us before ordering.', 'Jeder Teig enthält Gluten. Bei schwerer Allergie bitte vorher anrufen.', 'Todas as massas contêm glúten. Alergia grave: ligue antes de encomendar.'],
  h_boite: ['Votre boîte', 'Your box', 'Ihre Schachtel', 'A sua caixa'], fermer: ['Fermer', 'Close', 'Schließen', 'Fechar'], vide: ['Elle est vide. Touchez + sur une pizza : la part quitte la planche et vient ici.', 'It’s empty. Tap + on a pizza: the slice leaves the board and lands here.', 'Noch leer. Tippen Sie bei einer Pizza auf +: Das Stück wandert vom Brett hierher.', 'Está vazia. Toque em + numa pizza: a fatia sai da tábua e vem para aqui.'],
  total: ['Total', 'Total', 'Summe', 'Total'], l_mode: ['Vous la prenez comment ?', 'How would you like it?', 'Wie möchten Sie sie?', 'Como prefere?'], emporter: ['À emporter', 'Takeaway', 'Zum Mitnehmen', 'Para levar'], place: ['Sur place', 'Eat in', 'Hier essen', 'Comer cá'], livraison: ['En livraison', 'Delivery', 'Lieferung', 'Entrega'],
  l_adresse: ['Adresse de livraison', 'Delivery address', 'Lieferadresse', 'Morada de entrega'], l_quand: ['Pour quand ?', 'When for?', 'Für wann?', 'Para quando?'], l_jour: ['Jour', 'Day', 'Tag', 'Dia'], l_heure: ['Heure', 'Time', 'Uhrzeit', 'Hora'], l_nom: ['Votre prénom', 'Your first name', 'Ihr Vorname', 'O seu nome'], l_note: ['Un mot pour la cuisine (facultatif)', 'A note for the kitchen (optional)', 'Hinweis für die Küche (optional)', 'Uma nota para a cozinha (opcional)'],
  l_paie: ['Vous payez comment ?', 'How will you pay?', 'Wie zahlen Sie?', 'Como paga?'], comptoir: ['Au comptoir', 'At the counter', 'An der Theke', 'No balcão'], lien: ['Par lien sécurisé', 'By secure link', 'Per sicherem Link', 'Por link seguro'],
  p_lien: ['Le restaurant vous envoie le lien par SMS avec sa confirmation.', 'The restaurant texts you the link with its confirmation.', 'Das Restaurant schickt den Link per SMS mit der Bestätigung.', 'O restaurante envia o link por SMS com a confirmação.'],
  b_sms: ['Commander par SMS', 'Order by text', 'Per SMS bestellen', 'Encomendar por SMS'], p_sms: ['Votre téléphone ouvre un SMS déjà écrit, en français pour la cuisine. Vous l’envoyez, le restaurant vous répond.', 'Your phone opens a ready-written text, in French for the kitchen. You send it, the restaurant replies.', 'Ihr Handy öffnet eine fertige SMS, auf Französisch für die Küche. Sie senden sie ab, das Restaurant antwortet.', 'O telemóvel abre um SMS já escrito, em francês para a cozinha. Envia, e o restaurante responde.'],
  b_ticket: ['Lire le message', 'Read the message', 'Nachricht lesen', 'Ler a mensagem'], b_cticket: ['Copier le message', 'Copy the message', 'Nachricht kopieren', 'Copiar a mensagem'], copie: ['Copié', 'Copied', 'Kopiert', 'Copiado'],
  h_table: ['Une table ?', 'A table?', 'Ein Tisch?', 'Uma mesa?'], b_resa: ['Demander la table par SMS', 'Request the table by text', 'Tisch per SMS anfragen', 'Pedir a mesa por SMS'], p_resa: ['La table est à vous quand le restaurant a répondu oui.', 'The table is yours once the restaurant says yes.', 'Der Tisch gehört Ihnen, sobald das Restaurant zusagt.', 'A mesa é sua quando o restaurante responder que sim.'],
  h_vrai: ['Le comptoir, en vrai.', 'The counter, for real.', 'Die Theke, in echt.', 'O balcão, ao vivo.'], ville: ['L-1212 Luxembourg, Ville-Haute', 'L-1212 Luxembourg, Upper Town', 'L-1212 Luxemburg, Oberstadt', 'L-1212 Luxemburgo, Cidade Alta'], b_copier: ['Copier l’adresse', 'Copy the address', 'Adresse kopieren', 'Copiar a morada'], h_heures: ['Horaires', 'Opening hours', 'Öffnungszeiten', 'Horário'], credit: ['Site réalisé par', 'Website by', 'Website von', 'Site feito por'], b_voir: ['Voir la boîte', 'Open the box', 'Schachtel öffnen', 'Ver a caixa'],
  m_part: ['À la part', 'By the slice', 'Stückweise', 'À fatia'], m_normale: ['Entière', 'Whole', 'Ganz', 'Inteira'], m_maxi: ['Maxi', 'Maxi', 'Maxi', 'Maxi'], m_trois: ['Trois goûts', 'Three flavours', 'Drei Sorten', 'Três sabores'],
  i_part: ['Chaque + coupe une part. Huit parts remplissent une boîte.', 'Each + cuts a slice. Eight slices fill a box.', 'Jedes + schneidet ein Stück ab. Acht Stücke füllen eine Schachtel.', 'Cada + corta uma fatia. Oito fatias enchem uma caixa.'], i_normale: ['Une pizza entière, un seul goût.', 'One whole pizza, one flavour.', 'Eine ganze Pizza, eine Sorte.', 'Uma pizza inteira, um sabor.'], i_maxi: ['Huit parts, un seul goût.', 'Eight slices, one flavour.', 'Acht Stücke, eine Sorte.', 'Oito fatias, um só sabor.'], i_trois: ['Touchez trois pizzas ci-dessous.', 'Tap three pizzas below.', 'Tippen Sie unten auf drei Pizzen.', 'Toque em três pizzas em baixo.'],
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

/* ---------- la boîte ---------- */
let boite = (memoire.lire('boite') || []).filter(x => x && x.q > 0 && x.ids?.every(P) && ['part', 'normale', 'maxi', 'trois'].includes(x.k)), mode = 'part', trio = [null, null, null], vise = 0;
const cle = (k, ids) => k + ':' + ids.join('+'), prix1 = x => x.k === 'trois' ? PRIX_TROIS_GOUTS : P(x.ids[0])[x.k], total = () => boite.reduce((s, x) => s + prix1(x) * x.q, 0), nb = () => boite.reduce((s, x) => s + x.q, 0), qte = (k, id) => boite.find(x => cle(x.k, x.ids) === cle(k, [id]))?.q || 0;
function mettre(k, ids, d) {
  const c = cle(k, ids); let x = boite.find(y => cle(y.k, y.ids) === c); if (!x) { if (d < 0) return; x = { k, ids, q: 0 }; boite.push(x); } x.q = Math.min(40, x.q + d); if (x.q < 1) boite = boite.filter(y => y !== x);
  memoire.ecrire('boite', boite); envoye = false; peindreBoite(); ids.forEach(majPlanche);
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
let trioVu = false; /* une boîte déjà remplie reste joignable : la maxi ne prend la barre qu'une fois complète */
const enTrio = () => mode === 'trois' && trio.some(Boolean) && !trioVu && (trio.every(Boolean) || !nb() || large.matches);
function majBarre() {
  const b = $('[data-ouvrir-panier]'), t = enTrio(), n = trio.filter(Boolean).length; b.hidden = t ? false : !nb() || large.matches; b.classList.toggle('en-trio', t);
  if (t) { $('[data-mini]').innerHTML = trio.map((id, i) => id ? sec(id, i * 120, 120) : '').join(''); $('[data-compte]').textContent = n + '/3'; $('[data-t=b_voir]').textContent = n === 3 ? T('ajouter') : trio.filter(Boolean).map(id => P(id).nom).join(', '); $('[data-total3]').textContent = euro(PRIX_TROIS_GOUTS); }
  else { const L = cartons(); $('[data-mini]').innerHTML = L.length ? (Array.isArray(L[0]) ? L[0][1] : L.filter(z => !Array.isArray(z)).at(-1)) : ''; $('[data-compte]').textContent = nb(); $('[data-t=b_voir]').textContent = T('b_voir'); $('[data-total3]').textContent = euro(total()); }
}
$('[data-lignes]').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const i = +b.closest('[data-l]').dataset.l, d = b.dataset.d, x = boite[i]; mettre(x.k, x.ids, +d); ($(`[data-l="${i}"] [data-d="${d}"]`) || $('[data-lignes] button'))?.focus({ preventScroll: true }); });

/* ---------- les planches ---------- */
const F = { q: '', envie: 'toutes', evite: new Set() }, plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ENVIES = { toutes: () => true, rosse: p => p.ing.includes('tomate'), bianche: p => !p.ing.includes('tomate'), veg: vegetarienne, mer: p => p.ing.some(k => ['anchois', 'thon', 'crevettes', 'saumon', 'mer'].includes(k)) };
const visibles = () => { const q = plat(F.q.trim()).split(/[\s,]+/).filter(Boolean); return CARTE.filter(p => { const t = plat([p.nom, ...LANGUES.map(l => nomsIng(p, l))].join(' ')); return ENVIES[F.envie](p) && !p.al.some(a => F.evite.has(a)) && q.every(m => t.includes(m) || (m.length > 3 && m.endsWith('s') && t.includes(m.slice(0, -1)))); }); };
function disque(p) {
  const q = qte('part', p.id) % 8, a = q * 45;   // les parts prises manquent sur la planche, la suivante est déjà décollée
  if (mode === 'part' && p.part) return sec(p.id, a + 45, 315 - a) + sec(p.id, a, 45, `transform:translate(${4.5 * Math.sin((a + 22.5) * Math.PI / 180)}%,${-4.5 * Math.cos((a + 22.5) * Math.PI / 180)}%)`);
  return `<img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy">${mode === 'maxi' ? '<svg viewBox="0 0 100 100"><path d="M50 4v92M4 50h92M17.500 17.500l65 65M82.500 17.500l-65 65"/></svg>' : ''}`;
}
function bas(p) {
  if (mode === 'trois') { const i = trio.map((x, j) => x === p.id ? j + 1 : 0).filter(Boolean); return `<b class="prix">${i.length ? T('gout') + ' ' + i.join(', ') : ''}</b><button class="plus txt" data-choix>${T('choisir')}</button>`; }
  const v = p[mode]; if (v == null) return `<span class="non">${T('pas_part')}</span>`; const q = qte(mode, p.id);
  return `<b class="prix">${euro(v)}</b>${q ? pas(q, 'data-tuile', p.nom) : `<button class="plus" data-d="1" aria-label="${T('ajouter')} ${p.nom}, ${euro(v)}">${$S('plus')}</button>`}`;
}
function peindrePlanches() {
  const V = visibles(); $('[data-planches]').className = 'planches m-' + mode;
  $('[data-planches]').innerHTML = V.map(p => `<li data-id="${p.id}"${mode === 'part' && !p.part ? ' class="sans"' : ''}><button class="planche" data-voir aria-label="${p.nom}, ${T('allerg').toLowerCase()}"><span class="disque">${disque(p)}</span></button><div class="tx"><h2>${p.nom}</h2><p>${nomsIng(p)}</p><div class="bas">${bas(p)}</div></div></li>`).join('') || `<li class="rien"><p>${T('aucune')}</p><button class="btn" data-effacer>${T('effacer')}</button></li>`;
  const n = F.evite.size + (F.envie !== 'toutes') + !!F.q.trim(), b = $('[data-nf]'); b.hidden = !n; b.textContent = n; $('[data-indice]').textContent = V.length < 25 && V.length ? `${V.length} / 25` : T('i_' + mode);
}
function majPlanche(id) { const l = $(`[data-planches] [data-id="${id}"]`); if (!l) return; const p = P(id), foyer = l.contains(document.activeElement) && document.activeElement.dataset.d; $('.planche .disque', l).innerHTML = disque(p); $('.bas', l).innerHTML = bas(p); if (foyer) ($(`.bas [data-d="${foyer}"]`, l) || $('.bas button', l))?.focus({ preventScroll: true }); }
function voler(l, id, k) {
  if (calme()) return; const a = $('.planche', l).getBoundingClientRect(), but = (large.matches ? $('.carton.actif') : $('[data-mini]')).getBoundingClientRect(); if (!but.width) return;
  const v = document.createElement('div'); v.className = 'vol'; v.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.width}px`; const q = (qte('part', id) - 1 + 8) % 8; v.innerHTML = k === 'part' ? sec(id, q * 45, 45) : `<img src="${img(id)}" alt="">`; document.body.append(v);
  const dx = but.left + but.width / 2 - a.left - a.width / 2, dy = but.top + but.height / 2 - a.top - a.width / 2, s = but.width / a.width;
  v.animate([{ transform: 'none' }, { transform: `translate(${dx * .45}px,${dy * .45 - 90}px) scale(${(1 + s) / 2}) rotate(80deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${s * .8}) rotate(180deg)`, opacity: .5 }], { duration: 560, easing: 'cubic-bezier(.4,.1,.5,1)' }).finished.finally(() => { v.remove(); (large.matches ? $('.carton.actif') : $('[data-ouvrir-panier]'))?.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], 260); });
}
$('[data-planches]').addEventListener('click', e => {
  if (e.target.closest('[data-effacer]')) return effacer(); const l = e.target.closest('[data-id]'); if (!l) return; const id = l.dataset.id;
  if (e.target.closest('[data-choix]')) return choisirTrio(id); if (e.target.closest('[data-voir]')) return mode === 'trois' ? choisirTrio(id) : voir(id);
  const b = e.target.closest('[data-d]'); if (b) { mettre(mode, [id], +b.dataset.d); if (+b.dataset.d > 0) voler(l, id, mode); }
});
function effacer() { Object.assign(F, { q: '', envie: 'toutes', evite: new Set() }); $('[data-cherche]').value = ''; peindreOutils(); peindrePlanches(); }
function peindreOutils() {
  $('[data-modes]').innerHTML = ['part', 'normale', 'maxi', 'trois'].map(k => `<button data-m="${k}" aria-pressed="${mode === k}">${T('m_' + k)}</button>`).join('');
  $('[data-envies]').innerHTML = Object.keys(ENVIES).map(k => `<button data-v="${k}" aria-pressed="${F.envie === k}">${T(k)}</button>`).join('');
  $('[data-evite]').innerHTML = [7, 8, 4, 2, 3, 14].map(n => `<button data-v="${n}" aria-pressed="${F.evite.has(n)}">${tr(ALLERGENES[n])}</button>`).join(''); $('[data-cherche]').placeholder = T('f_ph');
}
function changerMode(k) { mode = k; $$('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === k)); $('[data-trio]').hidden = k !== 'trois'; if (k === 'trois') peindreTrio(); peindrePlanches(); majBarre(); }
$('[data-modes]').onclick = e => { const b = e.target.closest('[data-m]'); if (b) changerMode(b.dataset.m); };
$('[data-filtrer]').onclick = e => { const f = $('#filtres'); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', !f.hidden); if (!f.hidden && large.matches) $('[data-cherche]').focus(); };
$('[data-cherche]').oninput = e => { F.q = e.target.value; peindrePlanches(); };
$('#filtres').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v, ev = b.parentElement.matches('[data-evite]'); if (ev) F.evite.has(+v) ? F.evite.delete(+v) : F.evite.add(+v); else F.envie = v; $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', ev ? F.evite.has(+x.dataset.v) : x === b)); peindrePlanches(); });

/* ---------- maxi trois goûts ---------- */
function peindreTrio() {
  const plein = trio.every(Boolean); $('[data-trio]').innerHTML = `<div class="planche grande"><span class="disque">${trio.map((id, i) => id ? sec(id, i * 120, 120) : `<i class="trou${i === vise ? ' vise' : ''}" style="--a:${i * 120}deg"></i>`).join('')}</span></div><div class="t-choix">${trio.map((id, i) => `<button data-g="${i}" aria-pressed="${i === vise}"><span>${T('gout')} ${i + 1}</span><b>${id ? P(id).nom : '…'}</b></button>`).join('')}<div class="deux"><button class="btn plein" data-trio-ok ${plein ? '' : 'disabled'}>${T('ajouter')} <strong>${euro(PRIX_TROIS_GOUTS)}</strong></button><button class="lien" data-trio-h>${$S('des')}${T('hasard')}</button></div></div>`;
}
function choisirTrio(id) { trio[vise] = id; const v = trio.findIndex(x => !x); vise = v < 0 ? (vise + 1) % 3 : v; peindreTrio(); majBarre(); $$('[data-planches] [data-id]').forEach(l => { const f = l.contains(document.activeElement) && document.activeElement.matches('[data-choix]'); $('.bas', l).innerHTML = bas(P(l.dataset.id)); if (f) $('[data-choix]', l).focus({ preventScroll: true }); }); }
$('[data-trio]').addEventListener('click', e => {
  const g = e.target.closest('[data-g]'); if (g) { vise = +g.dataset.g; peindreTrio(); $(`[data-g="${vise}"]`).focus({ preventScroll: true }); return; }
  if (e.target.closest('[data-trio-h]')) { const V = visibles().length > 2 ? visibles() : CARTE, s = [...V].sort(() => Math.random() - .5); trio = s.slice(0, 3).map(p => p.id); vise = 0; peindreTrio(); peindrePlanches(); majBarre(); }
  if (e.target.closest('[data-trio-ok]')) ajouterTrio();
});
function ajouterTrio() { if (!trio.every(Boolean)) return; const ids = [...trio]; trio = [null, null, null]; vise = 0; mettre('trois', ids, 1); peindreTrio(); peindrePlanches(); if (!large.matches) ouvrirPanier(); else panier.scrollTop = 0; }

new IntersectionObserver(([x]) => { trioVu = x.isIntersecting; majBarre(); }, { threshold: .5, rootMargin: '-120px 0px 0px' }).observe($('[data-trio]'));

/* ---------- fiches ---------- */
const fiche = $('[data-fiche]');
function voir(id) {
  const p = P(id); fiche.dataset.id = id; fiche.innerHTML = `<button class="x" data-x aria-label="${T('fermer')}">${$S('croix')}</button><div class="planche grande"><span class="disque"><img src="${img(id)}" alt="" width="520" height="520"></span></div><div class="fi-tx"><h2 id="fi-nom">${p.nom}</h2><p class="ing">${nomsIng(p)}.</p><p class="doux">${T('allerg')}${LANGUE === 'fr' ? NB : ''}: ${p.al.map(a => tr(ALLERGENES[a])).join(', ')}.</p><ul class="formats">${['part', 'normale', 'maxi'].filter(k => p[k] != null).map(k => `<li><span>${tr(TX.prix_en[k])}</span><b>${euro(p[k])}</b>${pas(qte(k, id), `data-k="${k}"`, p.nom)}</li>`).join('')}</ul></div>`; if (!fiche.open) { fiche.showModal(); fiche.scrollTop = 0; }
}
fiche.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { const k = b.closest('[data-k]').dataset.k, d = b.dataset.d; mettre(k, [fiche.dataset.id], +d); $(`[data-k="${k}"] output`, fiche).textContent = qte(k, fiche.dataset.id); } });
document.addEventListener('click', e => { const d = e.target.closest('dialog.fiche'); if (d && (e.target === d || e.target.closest('[data-x]'))) d.close(); });

/* « on est combien ? » : une maxi fait huit parts, une entière coûte le prix de quatre */
const C = { n: 4, f: 3 }, dc = $('[data-dcombien]');
function peindreCombien() {
  const parts = C.n * C.f, m = Math.floor(parts / 8), r = parts % 8, res = { fr: `${parts} parts${m ? `, soit ${m} maxi${m > 1 ? 's' : ''}${r ? ` et ${r} part${r > 1 ? 's' : ''}` : ''}` : ''}.`, en: `${parts} slices${m ? `: ${m} maxi${m > 1 ? 's' : ''}${r ? ` and ${r} slice${r > 1 ? 's' : ''}` : ''}` : ''}.`, de: `${parts} Stücke${m ? `: ${m} Maxi${m > 1 ? 's' : ''}${r ? ` und ${r} ${r > 1 ? 'Stücke' : 'Stück'}` : ''}` : ''}.`, pt: `${parts} fatias${m ? `: ${m} maxi${m > 1 ? 's' : ''}${r ? ` e ${r} fatia${r > 1 ? 's' : ''}` : ''}` : ''}.` }[LANGUE];
  const sm = { fr: m ? `En maxis trois goûts, ça fait ${m * 3} goûts sur la table.` : 'Prenez-les toutes différentes, tout le monde goûte à tout.', en: m ? `As three-flavour maxis, that puts ${m * 3} flavours on the table.` : 'Make them all different and everyone tries everything.', de: m ? `Als Maxi mit drei Sorten kommen ${m * 3} Sorten auf den Tisch.` : 'Nehmen Sie lauter verschiedene, dann probieren alle alles.', pt: m ? `Em maxis de três sabores, são ${m * 3} sabores na mesa.` : 'Escolha todas diferentes e toda a gente prova tudo.' }[LANGUE];
  dc.innerHTML = `<button class="x" data-x aria-label="${T('fermer')}">${$S('croix')}</button><h2 id="co-t">${T('c_t')}</h2><div class="gros"><button data-n="-1" aria-label="−1">${$S('moins')}</button><output>${C.n}</output><button data-n="1" aria-label="+1">${$S('plus')}</button></div><p class="mini">${T('c_faim')}</p><div class="modes" role="group">${[2, 3, 4].map((f, i) => `<button data-f="${f}" aria-pressed="${C.f === f}">${T('c_' + (i + 1))}</button>`).join('')}</div><p class="res" aria-live="polite">${res}</p><p>${sm}</p><p class="deux"><button class="btn plein" data-go="${m ? 'trois' : 'part'}">${T(m ? 'm_trois' : 'm_part')}</button>${m ? `<button class="btn" data-go="part">${T('m_part')}</button>` : ''}</p>`;
}
$('[data-combien]').onclick = () => { peindreCombien(); dc.showModal(); };
dc.addEventListener('click', e => { const n = e.target.closest('[data-n]'), f = e.target.closest('[data-f]'), g = e.target.closest('[data-go]'); if (n) { C.n = Math.min(24, Math.max(1, C.n + +n.dataset.n)); peindreCombien(); $(`[data-n="${n.dataset.n}"]`, dc).focus(); } if (f) { C.f = +f.dataset.f; peindreCombien(); $(`[data-f="${C.f}"]`, dc).focus(); } if (g) { dc.close(); changerMode(g.dataset.go); $('.outils').scrollIntoView({ behavior: calme() ? 'instant' : 'smooth' }); } });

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
  const txt = message(); memoire.ecrire('derniere', boite); if (tactile()) { envoye = true; peindreEnvoye(txt); peindreBoite(); location.href = sms(txt); } else qr(txt, () => { envoye = true; peindreEnvoye(txt); peindreBoite(); });
};
function peindreEnvoye(txt) { const z = $('[data-envoye]'); z.innerHTML = `<h3>${T('env_t')}</h3><p>${T('env_p')}</p><p class="deux"><a class="btn plein" href="${esc(sms(txt))}">${T('env_re')}</a>${REGLAGES.whatsapp ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${LIEU.tel.slice(1)}?text=${encodeURIComponent(txt)}">WhatsApp</a>` : ''}<a class="btn" href="${LIENS.tel}">${$S('tel')}${LIEU.telAffiche}</a></p><p class="deux"><button class="lien" data-modifier>${T('env_mod')}</button><button class="lien" data-vider>${T('env_vider')}</button></p>`; }
$('[data-envoye]').onclick = e => { if (e.target.closest('[data-modifier]')) { envoye = false; peindreBoite(); } if (e.target.closest('[data-vider]')) { boite = []; envoye = false; memoire.ecrire('boite', boite); peindreBoite(); peindrePlanches(); if (!large.matches) panier.close(); } };
$('[data-copier-ticket]').onclick = async e => { const b = e.currentTarget; b.textContent = await copier(message()) ? T('copie') : T('b_cticket'); setTimeout(() => b.textContent = T('b_cticket'), 2000); };
/* sur ordinateur, un QR code ouvre le SMS déjà écrit sur le téléphone */
function qr(txt, fait) {
  const d = $('[data-dqr]'); qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; const q = qrcode(0, 'L'); q.addData(`SMSTO:${LIEU.tel}:${txt}`); q.make(); const n = q.getModuleCount(); let p = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`;
  d.innerHTML = `<button class="x" data-x aria-label="${T('fermer')}">${$S('croix')}</button><h2 id="qr-t">${T('qr_t')}</h2><p>${T('qr_p')}</p><svg class="code" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR code" shape-rendering="crispEdges"><path fill="#fff" d="M-3-3h${n + 6}v${n + 6}H-3z"/><path fill="#17191A" d="${p}"/></svg><p class="deux"><a class="btn" href="${esc(sms(txt))}">${T('qr_ouvrir')}</a><button class="btn" data-cop>${T('b_cticket')}</button><a class="btn" href="${LIENS.tel}">${LIEU.telAffiche}</a></p>`;
  d.showModal(); d.onclose = fait || null; $('[data-cop]', d).onclick = async e => { const b = e.currentTarget; if (await copier(txt)) b.textContent = T('copie'); };
}

/* ---------- panier : colonne sur ordinateur, feuille sur téléphone ---------- */
const panier = $('[data-panier]'), large = matchMedia('(min-width:1080px)');
function poserPanier() { if (panier.open) panier.close(); panier.classList.toggle('colonne', large.matches); if (large.matches) panier.setAttribute('open', ''); majBarre(); }
function ouvrirPanier() { peindreQuand(); if (!panier.open) panier.showModal(); panier.scrollTop = 0; }
large.addEventListener('change', poserPanier); $('[data-ouvrir-panier]').onclick = () => !enTrio() ? ouvrirPanier() : trio.every(Boolean) ? ajouterTrio() : $('[data-trio]').scrollIntoView({ block: 'center', behavior: calme() ? 'instant' : 'smooth' }); $('[data-fermer-panier]').onclick = () => panier.close(); panier.addEventListener('click', e => { if (e.target === panier && !large.matches) panier.close(); }); panier.addEventListener('cancel', e => { if (large.matches) e.preventDefault(); });

/* comme la dernière fois */
const derniere = () => (memoire.lire('derniere') || []).filter(x => x?.ids?.every(P));
function peindreRefaire() { const d = derniere(), b = $('[data-refaire]'); b.hidden = !d.length || nb() > 0; if (!b.hidden) b.innerHTML = `${$S('boite')}<span><b>${tr(['Comme la dernière fois ?', 'Same as last time?', 'Wie beim letzten Mal?', 'Como da última vez?'])}</b> ${d.map(x => `${x.q} ${x.k === 'trois' ? T('m_trois').toLowerCase() : P(x.ids[0]).nom}`).join(', ')}</span>`; }
$('[data-refaire]').onclick = () => { boite = derniere(); memoire.ecrire('boite', boite); peindreBoite(); peindrePlanches(); if (!large.matches) ouvrirPanier(); };

/* ---------- réserver ---------- */
const resa = $('[data-resa]'), R = { p: 2, j: null, h: null };
function peindreResa() {
  const J = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].filter(n => creneaux(n, 30, 60, 30).length); if (!J.includes(R.j)) { R.j = J[0]; R.h = null; } const H = creneaux(R.j, 30, 60, 30); if (!H.includes(R.h)) R.h = H.find(m => m >= 1170) ?? H.at(-1);
  const nom = resa.elements.nom?.value ?? memoire.lire('nom') ?? '', sel = (n, L, v, lab) => `<select name="${n}" aria-label="${lab}">${L.map(([a, b]) => `<option value="${a}" ${a === v ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
  const bas1 = s => LANGUE === 'de' ? s : s.charAt(0).toLowerCase() + s.slice(1);
  $('[data-phrase]').innerHTML = tr(TX.resa_ph)(sel('p', [...Array(12)].map((_, i) => [i + 1, POLI[LANGUE](i + 1)]), R.p, T('c_t')), sel('j', J.map(n => [n, bas1(nomDate(n))]), R.j, T('l_jour')), sel('h', H.map(m => [m, heureL(m)]), R.h, T('l_heure')), `<input name="nom" autocomplete="name" aria-label="${T('l_nom')}" value="${esc(nom)}" placeholder="${T('l_nom')}">`);
}
resa.addEventListener('input', e => { const { name, value } = e.target; if (name === 'nom') { $('[data-alerte-resa]').hidden = true; return; } R[name] = +value; if (name === 'j') { peindreResa(); $('[name=j]', resa).focus(); } });
resa.onsubmit = e => {
  e.preventDefault(); const n = resa.elements.nom.value.trim(), al = $('[data-alerte-resa]'); al.hidden = !!n; if (!n) { al.textContent = T('manque_nom_r'); resa.elements.nom.focus(); return; }
  const txt = `Bonjour Al Taglio, je voudrais réserver une table pour ${POLI.fr(R.p)}, ${quandFr(R.j, R.h)}, au nom de ${n}. Merci de me confirmer.${LANGUE !== 'fr' ? '\nLangue du client : ' + { en: 'anglais', de: 'allemand', pt: 'portugais' }[LANGUE] : ''}`.replaceAll(NB, ' '); tactile() ? location.href = sms(txt) : qr(txt);
};

/* ---------- état, langue, démarrage ---------- */
function peindreEtat() {
  const h = horloge(), e = etat(h), p = phraseEtat(e), s = p.titre + (e.ouvert ? ' ' : ', ') + p.suite, prem = creneaux(0, 5, 15, REGLAGES.preparation)[0]; $('[data-statut]').textContent = innerWidth < 960 ? p.titre : s; $('.statut').setAttribute('aria-label', s); $('.statut').classList.toggle('ferme', !e.ouvert);
  $('[data-accueil]').textContent = e.ouvert ? `${s}.${prem ? ' ' + { fr: `Retrait possible dès ${heureL(prem)}.`, en: `Pick up from ${heureL(prem)}.`, de: `Abholung ab ${heureL(prem)}.`, pt: `Levantamento a partir das ${heureL(prem)}.` }[LANGUE] : ''}` : `${s}. ${{ fr: 'Préparez votre commande, elle attendra l’ouverture.', en: 'Build your order now, for when we open.', de: 'Stellen Sie Ihre Bestellung schon jetzt für später zusammen.', pt: 'Prepare já a encomenda para quando abrirmos.' }[LANGUE]}`;
  const auj = e.veille ? (h.js + 6) % 7 : h.js; $('[data-heures]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(j => `<tr${j === auj ? ' class="auj"' : ''}><th scope="row">${nomJour(j)}</th><td>${HORAIRES[j].map(x => `<span>${plage(x)}</span>`).join('')}</td></tr>`).join(''); const f = avisFerie(); $('[data-ferie]').hidden = !f; $('[data-ferie]').textContent = f;
}
function langue(l) { LANGUE = l; document.documentElement.lang = l; memoire.ecrire('langue', l); $('[data-langue]').value = l; $$('[data-t]').forEach(e => e.textContent = T(e.dataset.t)); peindreOutils(); peindreChoix(); peindreQuand(); peindreEtat(); peindreResa(); if (mode === 'trois') peindreTrio(); peindrePlanches(); peindreBoite(); if (envoye) peindreEnvoye(message()); }
$('[data-langue]').onchange = e => langue(e.target.value);
$('[data-copier]').onclick = async e => { const s = $('span', e.currentTarget), ok = await copier('Al Taglio, 28 rue des Bains, L-1212 Luxembourg'); s.textContent = ok ? T('copie') : '28 rue des Bains'; setTimeout(() => s.textContent = T('b_copier'), 2000); };
cmd.elements.nom.value = memoire.lire('nom') || ''; poserPanier();
langue(LANGUES.includes(memoire.lire('langue')) ? memoire.lire('langue') : !APERCU && LANGUES.find(l => navigator.language?.startsWith(l)) || 'fr');
setInterval(() => { peindreEtat(); if (!cmd.contains(document.activeElement)) { peindreQuand(); peindreTicket(); } }, 30000);
