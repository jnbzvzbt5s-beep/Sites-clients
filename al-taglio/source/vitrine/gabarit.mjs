// Morceaux calculés à partir des données : la carte et les découpes de la pizza
export default M => {
  const T = l => Math.round(l * 100) / 100, c = [46.875, 51.05];
  const pt = (deg, r = 95) => `${T(c[0] + r * Math.cos(deg * Math.PI / 180))}% ${T(c[1] + r * Math.sin(deg * Math.PI / 180))}%`;
  const part = (a, b) => `polygon(${c[0]}% ${c[1]}%,${pt(a)},${pt((a + b) / 2)},${pt(b)})`;
  const reste = (a, b) => { const p = []; for (let x = b; x < a + 360; x += 45) p.push(pt(x)); return `polygon(${c[0]}% ${c[1]}%,${p.join(',')},${pt(a + 360)})`; };
  const px = v => v == null ? '<span class="sr">pas à la part</span><span aria-hidden="true">–</span>' : M.euro(v, 'fr').replace(/\s€/, '');
  const liste = L => L.map(p => `<li><div><h4>${p.nom}</h4><p>${M.nomsIng(p, 'fr')} <span class="al" aria-label="allergènes ${p.al.join(', ')}">${p.al.join(', ')}</span></p></div><span class="px">${px(p.part)}</span><span class="px">${px(p.normale)}</span><span class="px">${px(p.maxi)}</span></li>`).join('\n');
  const B = M.CARTE.filter(p => !p.ing.includes('tomate')), R = M.CARTE.filter(p => p.ing.includes('tomate'));
  return {
    decoupe_part: part(-42.9, 3), decoupe_reste: reste(-42.9, 3), bianche: liste(B), rosse: liste(R), nb: B.length, nr: R.length,
    allergenes: Object.entries(M.ALLERGENES).map(([n, l]) => `<li><b>${n}</b> ${l[0]}</li>`).join(''),
    horaires: [1, 2, 3, 4, 5, 6, 0].map(j => `<tr data-j="${j}"><th scope="row">${M.nomJour(j, 'fr')}</th><td>${M.HORAIRES[j].map(x => `<span>${M.plage(x, 'fr')}</span>`).join(' ')}</td></tr>`).join('\n'),
    google: M.LIENS.google.replace(/&/g, '&amp;'), apple: M.LIENS.apple, waze: M.LIENS.waze.replace(/&/g, '&amp;'), insta: M.LIENS.insta, fiche: M.LIENS.fiche
  };
};
