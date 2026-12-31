# Al Taglio, 28 rue des Bains, Luxembourg

Trois sites pour le même restaurant, un par formule de Studio Marcus.

| Formule | Dossier à mettre en ligne | Aperçu en un seul fichier |
| --- | --- | --- |
| Vitrine | `vitrine/` | `apercu/al-taglio-vitrine.html` |
| Vitrine Pro | `vitrine-pro/` | `apercu/al-taglio-vitrine-pro.html` |
| Sur-mesure | `sur-mesure/` | `apercu/al-taglio-sur-mesure.html` |

- **Vitrine Pro** : les couleurs de l'enseigne, cinq pages (accueil, carte, photos, infos, formulaire), français et anglais.
- **Sur-mesure** : le décor de la côte du Conero, tout ce que contient la Pro, plus la commande à emporter, la réservation, le paiement par lien et quatre langues.

`index.html` réunit les trois sites dans un seul fichier, pour les montrer. Ses images sont allégées ; pour publier, prendre le dossier de la formule choisie, qui a son propre `index.html` et les images en pleine qualité.

## Modifier

- Prix, recettes, allergènes, horaires, téléphone : `source/commun/donnees.js`. Les trois sites lisent ce fichier.
- Avis Google (Vitrine Pro et Sur-mesure) : liste `AVIS`, en haut du `script.js` de chaque site.
- Vraies photos associées aux pizzas, notes sur la côte : `VRAI` et `COTE`, dans le `script.js` de la Vitrine Pro et du Sur-mesure.
- Délai de préparation, livraison, paiement par lien, WhatsApp (Sur-mesure) : `REGLAGES`, dans `source/sur-mesure/script.js`.

Puis reconstruire : `node outils/construire.mjs`. Si une image change, lancer d'abord `python3 outils/alleger.py`. Les dossiers de sortie sont effacés et refaits à chaque fois : ne rien y modifier à la main.

## Mettre en ligne

Déposer le contenu du dossier choisi sur l'hébergement. Sur Netlify, le formulaire de contact de la Vitrine Pro et du Sur-mesure est reconnu tout seul ; l'adresse qui reçoit les messages se règle dans Forms, puis Notifications.

## Montrer les sites par un lien

`LIEN=/chemin/du/dossier node outils/construire.mjs` prépare la démonstration : un accueil et les trois sites en pleine qualité. Les SMS s'y affichent à l'écran, rien ne part au restaurant.

## Voir le site à une autre heure

Ajouter `?maintenant=2027-01-02T01:30` à l'adresse (heure de Luxembourg).

## Images

Les 25 pizzas sont des illustrations calculées à partir des ingrédients de la carte (`outils/pizzas.py`), pas des photos. `outils/matieres.py` produit la planche et l'ardoise. Le bandeau du mont Conero (`source/img/photos/conero.webp`) vient de la carte papier du restaurant. QR code : qrcode-generator, licence MIT. Polices : licence OFL.
