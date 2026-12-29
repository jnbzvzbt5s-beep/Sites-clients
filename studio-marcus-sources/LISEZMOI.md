# Studio Marcus : sources de la fiche

Le livrable est `../index.html` : un seul fichier autonome (styles, scripts, polices, images, son), à déposer sur Netlify. Aucune bibliothèque, aucune requête réseau, 900 Ko au plus.

## Ce que contient `src/`

| Fichiers | Rôle |
| --- | --- |
| `body.html`, `ecrin.css`, `app.js` | l'écrin : rideau, en-tête, rue, calque plein écran, tarifs, contact |
| `hero.js`, `sh/rue.frag` | la rue en 3D derrière le titre, enseignes au nom des boutiques |
| `niveaux.js`, `niveaux.css` | le coin en bas à droite d'une boutique ouverte : la formule affichée, monter ou redescendre |
| `m1` à `m6` | Chocolaterie Lenz, Cave Becker, Brasserie Minett, Vinyl Galerie, Forno Nero, Maison Thill |
| `gl.js`, `sh/*.frag` | les scènes 3D : définition réelle de l'écran jusqu'à la 4K, image affinée dès qu'elle s'arrête, sept contextes au plus, dessin de repli si WebGL manque |
| `audio.js` | les quatre morceaux de Vinyl Galerie, composés par le navigateur, et le disque que l'on freine |
| `pages.js` | pages d'une boutique, agendas (jours d'ouverture, jours fériés du Luxembourg) |
| `conf.js`, `cameleon.*`, `sh/neon.frag` | « Mettez votre nom » : enseigne au néon et vitrine de démonstration |
| `visite.js` | les visites automatiques des vitrines de la rue |
| `film.js`, `film.css` | la visite en une minute : Lenz monte seule de la Vitrine au Sur-mesure |
| `recu.js`, `recu.css` | l'autre côté du comptoir : ce que reçoit le commerçant quand un client commande |
| `devis.js`, `vieux.*`, `print.css` | devis, avant/après, impression |

`gen.py` fabrique les dessins et les listes, `fonts/` contient les polices réduites au latin utile, `logo/` le logo.

## Prix

Les trois prix sont écrits à un seul endroit : `PRIX = [299, 549, 890]` dans `build.py`. Les textes utilisent `{{P1}}`, `{{P2}}`, `{{P3}}` ; après un changement, `python3 build.py` met toute la page à jour.

## Niveaux

Une boutique porte `data-niv="1|2|3"`. Un élément marqué `data-des="2"` n'existe qu'à partir de la Vitrine Pro, `data-des="3"` en Sur-mesure seulement ; `data-jusque="1"` disparaît en montant.

## Liens à envoyer à un commerçant

- `?nom=Chez%20Amado&metier=boulangerie&ville=Esch-sur-Alzette` : la fiche à son nom.
- `?vitrine=lenz&niveau=3` : la boutique déjà montée en Sur-mesure.
- `?visite=oui` : la visite en une minute démarre seule, à poser devant un commerçant.
- `?heure=23:58` : règle l'heure du titre (essais) ; `?3d=non` : coupe la 3D (essais).

## Construire et vérifier

- `python3 build.py` régénère `../index.html`.
- `bash dev/tests.sh chromium` puis `bash dev/tests.sh webkit` (moteur de Safari) jouent toute la suite ; `BLOC=lenz node tests.js` n'en joue qu'une partie.
- `node dev/vue.js becker 3 caveau ipad image.png` photographie une page d'une boutique ; `NET=1` redessine la 3D en pleine définition.
- `node dev/debords.js` et `node dev/ecrin.js` cherchent les débords, les textes coupés et les boutons trop petits à toutes les largeurs.
- `node dev/ombre.js`, `dev/temps.js`, `dev/v.sh`, `dev/pizza2.js` montrent un shader seul, à un ou plusieurs instants ; `node dev/repos.js becker 3 vins` mesure le temps que met une scène à se poser.
- `python3 dev/icone.py` redessine l'icône du site depuis le logo vectoriel.
- `python3 dev/facade.py` redessine la façade des quatre étapes (`src/chantier.html`).
- `node dev/commande.js lenz tel image.png` passe une commande et photographie le téléphone du commerçant.
