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
