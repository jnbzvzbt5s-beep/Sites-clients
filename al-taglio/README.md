# Al Taglio, 28 rue des Bains, Luxembourg

Trois sites pour le même restaurant, un par formule de Studio Marcus.

| Formule | Dossier à mettre en ligne | Aperçu en un seul fichier |
| --- | --- | --- |
| Vitrine | `vitrine/` | `apercu/al-taglio-vitrine.html` |
| Vitrine Pro | `vitrine-pro/` | `apercu/al-taglio-vitrine-pro.html` |
| Sur-mesure | `sur-mesure/` | `apercu/al-taglio-sur-mesure.html` |

`index.html` réunit les trois sites dans un seul fichier, pour les montrer. Ses images sont allégées ; pour publier, prendre le dossier de la formule choisie, qui a son propre `index.html` et les images en pleine qualité.

## Modifier

- Prix, recettes, allergènes, horaires, téléphone : `source/commun/donnees.js`. Les trois sites lisent ce fichier.
- Avis Google (Vitrine Pro) : liste `AVIS`, en haut de `source/vitrine-pro/script.js`.
- Couleur de chaque pizza, notes sur la côte : `TEINTES` et `COTE`, dans `source/sur-mesure/script.js`.
- Délai de préparation, livraison, paiement par lien, WhatsApp (Sur-mesure) : `REGLAGES`, en haut de `source/sur-mesure/script.js`.

Puis reconstruire : `node outils/construire.mjs`. Si une image change, lancer d'abord `python3 outils/alleger.py`. Les dossiers de sortie sont effacés et refaits à chaque fois : ne rien y modifier à la main.

## Mettre en ligne

Déposer le contenu du dossier choisi sur l'hébergement. Sur Netlify, le formulaire de la Vitrine Pro est reconnu tout seul ; l'adresse qui reçoit les messages se règle dans Forms, puis Notifications.

## Montrer les sites par un lien

`LIEN=/chemin/du/dossier node outils/construire.mjs` prépare la démonstration : un accueil et les trois sites en pleine qualité. Les SMS s'y affichent à l'écran, rien ne part au restaurant.

## Voir le site à une autre heure

Ajouter `?maintenant=2027-01-02T01:30` à l'adresse (heure de Luxembourg).

## Images

Les 25 pizzas sont des illustrations calculées à partir des ingrédients de la carte (`outils/pizzas.py`), pas des photos. `outils/matieres.py` produit la planche et l'ardoise. Pour la 3D du Sur-mesure, `outils/relief.py` sort les ingrédients découpés, les couches et le relief de chaque pizza (`source/img/relief/`, `source/sur-mesure/poses.json`), et `source/sur-mesure/scene.js` les affiche en WebGL 2, sans bibliothèque. Un téléphone sans WebGL 2 voit les images fixes et garde toute la commande. QR code : qrcode-generator, licence MIT. Polices : licence OFL.
