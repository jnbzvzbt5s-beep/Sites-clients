export default M => ({ google: M.LIENS.google.replace(/&/g, '&amp;'), apple: M.LIENS.apple, waze: M.LIENS.waze.replace(/&/g, '&amp;'), insta: M.LIENS.insta, fiche: M.LIENS.fiche });
export const pages = {
  accueil: { fichier: 'index.html' },
  carte: { fichier: 'carte.html', titre: 'La carte : 25 pizzas à la part, entières ou en maxi | Al Taglio Luxembourg', desc: 'Toutes les pizzas d’Al Taglio avec leurs ingrédients, leurs allergènes et leurs prix : à la part dès 2,50 €, entières dès 10 €, maxi dès 20 €.' },
  conero: { fichier: 'conero.html', titre: 'Le Conero, la côte derrière nos pizzas | Al Taglio Luxembourg', desc: 'Numana, Sirolo, Loreto, Castelfidardo… Sept pizzas d’Al Taglio portent le nom d’un lieu du mont Conero, dans les Marches.' },
  lieu: { fichier: 'lieu.html', titre: 'Le lieu, de jour et de nuit | Al Taglio, rue des Bains, Luxembourg', desc: 'La vitrine, l’ardoise et les planches d’Al Taglio, au 28, rue des Bains à Luxembourg Ville-Haute.' },
  venir: { fichier: 'venir.html', titre: 'Horaires, adresse et contact | Al Taglio, 28 rue des Bains, Luxembourg', desc: 'Al Taglio est ouvert tous les jours, jusqu’à 3 h du matin le vendredi et le samedi. Horaires, itinéraire, téléphone et message.' }
};
