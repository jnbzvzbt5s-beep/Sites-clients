export default M => ({ google: M.LIENS.google.replace(/&/g, '&amp;'), apple: M.LIENS.apple, waze: M.LIENS.waze.replace(/&/g, '&amp;'), insta: M.LIENS.insta, fiche: M.LIENS.fiche });
export const pages = {
  accueil: { fichier: 'index.html' },
  carte: { fichier: 'carte.html', titre: 'La carte : 25 pizzas à la part, entières ou en maxi | Al Taglio Luxembourg', desc: 'Toutes les pizzas d’Al Taglio avec leurs ingrédients, leurs allergènes et leurs prix : à la part dès 2,50 €, entières dès 10 €, maxi dès 20 €.' },
  photos: { fichier: 'photos.html', titre: 'Le lieu en photos, de jour et de nuit | Al Taglio, rue des Bains, Luxembourg', desc: 'La vitrine, l’ardoise et les planches d’Al Taglio, au 28, rue des Bains à Luxembourg Ville-Haute.' },
  infos: { fichier: 'infos.html', titre: 'Horaires et adresse | Al Taglio, 28 rue des Bains, Luxembourg', desc: 'Al Taglio est ouvert tous les jours, jusqu’à 3 h du matin le vendredi et le samedi. Horaires, itinéraire et téléphone.' },
  ecrire: { fichier: 'ecrire.html', titre: 'Écrire au restaurant | Al Taglio Luxembourg', desc: 'Une grande tablée, une question d’allergène : écrivez à Al Taglio ou appelez le +352 621 155 810.' }
};
