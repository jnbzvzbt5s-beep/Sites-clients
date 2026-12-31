# Studio Marcus : sources de la fiche

Le livrable est `../index.html` : un seul fichier autonome (styles, scripts, polices, images, son), à déposer sur Netlify. Aucune bibliothèque, aucune requête réseau, 900 Ko au plus.

## Ce que contient `src/`

| Fichiers | Rôle |
| --- | --- |
| `body.html`, `ecrin.css`, `app.js` | l'écrin : rideau, en-tête, rue, calque plein écran, tarifs, contact |
| `hero.js` | la rue derrière le titre : profondeur sous le doigt, fenêtres qui s'allument, enseigne au nom du visiteur |
| `niveaux.js`, `niveaux.css` | le coin en bas à droite d'une boutique ouverte : la formule affichée, monter ou redescendre |
| `m1` à `m6` | Chocolaterie Lenz, Cave Becker, Brasserie Minett, Vinyl Galerie, Forno Nero, Maison Thill |
| `dessin.js`, `vallee.js` | ce qui fait vivre les dessins : ressorts, glissers, boucles qui s'arrêtent hors écran, enseigne au néon, heure et saison de la vallée |
| `audio.js` | les quatre morceaux de Vinyl Galerie, composés par le navigateur, et le disque que l'on freine |
| `pages.js` | pages d'une boutique, agendas (jours d'ouverture, jours fériés du Luxembourg) |
| `conf.js`, `cameleon.*` | « Mettez votre nom » : enseigne au néon et vitrine de démonstration |
| `visite.js` | les visites automatiques des vitrines de la rue |
| `film.js`, `film.css` | la visite en une minute : Lenz monte seule de la Vitrine au Sur-mesure |
| `recu.js`, `recu.css` | l'autre côté du comptoir : ce que reçoit le commerçant quand un client commande |
| `devis.js`, `vieux.*`, `print.css` | devis, avant/après, impression |

`art/` contient les dessins : chaque fichier Python calcule une illustration vectorielle (la rue, la vallée, le bonbon, les bouteilles, le verre, la platine, le four, la pizza, la bague), nette à toutes les tailles et visible sans JavaScript. `gen.py` les place dans les pages avec les listes, `fonts/` contient les polices réduites au latin utile, `logo/` le logo.

## Prix

Les trois prix sont écrits à un seul endroit : `PRIX = [299, 499, 649]` dans `build.py`. Les textes utilisent `{{P1}}`, `{{P2}}`, `{{P3}}` ; après un changement, `python3 build.py` met toute la page à jour.

## Niveaux

Une boutique porte `data-niv="1|2|3"`. Un élément marqué `data-des="2"` n'existe qu'à partir de la Vitrine Pro, `data-des="3"` en Sur-mesure seulement ; `data-jusque="1"` disparaît en montant.

## Liens à envoyer à un commerçant

- `?nom=Chez%20Amado&metier=boulangerie&ville=Esch-sur-Alzette` : la fiche à son nom.
- `?vitrine=lenz&niveau=3` : la boutique déjà montée en Sur-mesure.
- `?visite=oui` : la visite en une minute démarre seule, à poser devant un commerçant.
- `?heure=23:58` : règle l'heure du titre (essais).

## Fluidité : la règle du calque

Dans Safari, animer un élément à l'intérieur d'un grand `<svg>` fait repeindre tout le `<svg>` à chaque image. Chaque scène est donc faite d'un décor dessiné une seule fois (`.fixe`) et de petits `<svg class="cq">` posés dessus au pourcentage près (`cq()` dans `art/base.py`). Seule la racine d'un calque s'anime, et seulement par `transform` ou `opacity`.

- La vallée change d'heure par un fondu entre deux exemplaires du décor : `SM.vallee.peintre` peint le suivant une fois, caché, puis l'éclaire.
- Loin de l'écran, une vitrine porte `.loin` et n'est plus peinte. Boutique ouverte, la page derrière est masquée.
- Au démarrage, les modules passent par tranches de 9 ms (`src/fin.js`) et les six boutiques entrent une par une.
- `content-visibility` est à éviter : il fait planter Chrome sur cette page.
- `PLAYWRIGHT_BROWSERS_PATH=… node dev/fluide.js` donne les images par seconde dans le moteur de Safari ; `node dev/dedans.js` liste ce qui bouge encore à l'intérieur d'un dessin ; `node dev/demarrage.js` et `node dev/memoire.js` mesurent le démarrage et la mémoire. Les tests « fluidité » de `tests.js` refusent toute animation continue dans un grand dessin.
- Jamais de variable animée sur `html` ou `body` : toute la page serait recalculée à chaque image. La couleur d'accent est écrite sur chaque section ; seuls `.fil` et `.ambiance` la font varier.
- `node dev/defile.js` (moteur de Safari) et `node dev/travail.js` (Chrome, processeur ralenti quatre fois) mesurent la fluidité pendant le défilement : c'est la première chose à regarder après un changement. `node dev/allume.js` donne le délai d'allumage de chaque vitrine.
- `traces.py` compacte les tracés à la construction, au même dessin près.

## Construire et vérifier

- `python3 build.py` régénère `../index.html`. Avec `npm i terser` dans ce dossier, le script est compacté (25 Ko de moins) ; sans lui, la page marche pareil et dépasse 900 Ko.
- `bash dev/tests.sh chromium` puis `bash dev/tests.sh webkit` (moteur de Safari) jouent toute la suite ; `BLOC=lenz node tests.js` n'en joue qu'une partie.
- `node dev/vue.js ipad becker:3:caveau:2500:becker` photographie une page d'une boutique dans `cap/` ; plusieurs vues d'un coup sont possibles.
- `node dev/apercu.js dessin.svg image.png 1600 1000` photographie un dessin seul ; `python3 dev/css_mort.py` et `node dev/css_mort.js` cherchent les styles inutiles.
- `node dev/debords.js` et `node dev/ecrin.js` cherchent les débords, les textes coupés et les boutons trop petits à toutes les largeurs.
- `python3 dev/icone.py` redessine l'icône du site depuis le logo vectoriel.
- `python3 dev/facade.py` redessine la façade des quatre étapes d'un seul tenant (`dev/chantier.brut.html`) ; `src/chantier.html` en est tiré à la main, décor fixe d'un côté, ce qui bouge de l'autre.
- `node dev/commande.js lenz tel image.png` passe une commande et photographie le téléphone du commerçant.

## Archive

`archive-3d/` garde l'ancien moteur 3D et ses scènes, remplacés par les dessins de `art/`. Rien dans la page ne s'en sert.

## Les vidéos de présentation (dossier `video/`)

Une vidéo verticale (1080 × 1920, 60 images par seconde) par boutique. Rien n'est simulé : la vraie page est ouverte dans un téléphone dessiné, un doigt appuie sur les vrais boutons, et la commande arrive vraiment sur l'écran du commerçant.

- `camera.js` : un Chrome sans fenêtre dont l'horloge avance d'un soixantième de seconde par image. Le film est donc fluide quelle que soit la vitesse de la machine.
- `scene.html`, `realisateur.js` : le téléphone, le doigt, la caméra, les légendes, la formule et son prix, la carte de fin. Chaque appui tombe sur un temps de la musique, chaque changement de formule sur le début d'une mesure.
- `scenarios.js` : ce qui se passe dans chaque boutique. C'est le fichier à modifier pour changer un film.
- `musiques.py` : cinq musiques originales, un instrument de plus à chaque formule, jouées par FluidSynth avec la banque FluidR3 (licence MIT). Pour le disquaire, c'est la platine du site : la position du diamant est notée à chaque image, puis le disque est relu à la même vitesse, scratch compris.
- `bruits.py` : les bruitages, calculés de zéro (aucun enregistrement, aucun droit à payer).
- `mixe.py` : pose tout sur le journal du tournage, baisse la musique sous les gestes, règle le niveau à -14 LUFS.

Refaire un film après une modification du site :

```
apt-get install -y fluidsynth fluid-soundfont-gm && pip install numpy scipy pillow
node video/fonds.js && python3 video/decor.py          # les décors (une fois)
node video/sonvinyl.js && python3 video/bandes.py      # les morceaux du disquaire (une fois)
node video/tourne.js lenz reperage 45 && python3 video/planche.py lenz 45   # répétition : une planche d'images
bash video/film.sh lenz                                # tournage, son, montage : video/films/lenz.mp4
```

Le tournage prend trois à quatre minutes par film. Les fichiers MP4 ne sont pas dans le dépôt, ils sont lourds et se refont.

## Le film « Ouvert jour et nuit » (dossier `film/`)

Un dessin animé vertical de 42 secondes qui donne envie d'avoir un site : le soir, le rideau tombe, un client cherche la boutique et ne trouve rien ; puis la vitrine passe dans le téléphone et travaille pendant que le commerçant dort. Tout est dessiné par le code, sans modèle 3D ni image achetée. Les écrans des six boutiques sont filmés dans la vraie page.

- `film.js` : les scènes et leur minutage. L'image ne dépend que du temps, on peut donc rendre n'importe quel instant, dans n'importe quel ordre.
- `boutique.js`, `gens.js`, `objets.js` : la rue et sa lumière, les personnages et le chat, les petits objets. `outils.js` : le dessin et les titres.
- `son.py` : la musique (120 à la noire, une mesure toutes les deux secondes) et les bruitages, posés aux mêmes instants que l'image.
- `regarde.py` : le contrôle du MP4 fini (teintes bleues, images noires ou figées, son calé sur l'image).

```
bash film/clips.sh                                     # les écrans des six boutiques (après une modification du site)
node film/rend.js vue 3.2 16 38                        # regarder quelques instants en grand
for k in 1 2 3 4; do node film/rend.js images 0 42 $k/4 & done; wait
python3 film/son.py && bash film/monte.sh && python3 film/regarde.py
```

### Le film « Vos excuses ? » (même dossier)

25,6 secondes à 150 à la noire, un temps toutes les 24 images. Le ton est frontal : le concurrent encaisse, puis trois excuses sont brisées par trois faits de l'offre. Les prix et les délais affichés sont ceux du site ; s'ils changent, il faut les changer dans `poing.js`.

- `poing.js` : les scènes, l'écran qui se casse (`eclats`), le flou de mouvement (dix instants par image pendant les coups).
- `poing-son.py` : guitares saturées, percussions et bruitages ; `sons.py` : les bruits communs aux deux films.
- `anton.woff2` : la police Anton, licence SIL OFL (`anton-licence.txt`). Ses accents touchent les capitales : `ligne()` les redessine plus haut.

```
FILM=poing node film/rend.js vue 0 10.5 19             # regarder quelques instants
for k in 1 2 3 4; do FILM=poing node film/rend.js images 0 25.6 $k/4 & done; wait
python3 film/poing-son.py && FILM=poing bash film/monte.sh && FILM=poing python3 film/regarde.py
```

### Le film « Le phare » (même dossier)

43,2 secondes à 75 à la noire, une mesure toutes les 3,2 secondes ; chaque scène commence sur une mesure et le phare balaie la caméra au même moment. Le bleu domine dans ce film seulement : la page, elle, n'en contient pas. Le film explique d'abord pourquoi il faut un site ; Studio Marcus n'apparaît qu'à 38,4 secondes.

- `mer.js` : le décor (mer, ciel, phare, barques, faisceaux, vagues qui recouvrent l'écran).
- `phare.js` : les onze scènes et leur minutage.
- `phare-son.py` : le thème en ré mineur dans le noir, en ré majeur quand la lampe s'allume (14,4 s), et les bruits de la mer.

```
FILM=phare node film/rend.js vue 1.5 14.9 21.4 42      # regarder quelques instants
for k in 1 2 3 4; do FILM=phare node film/rend.js images 0 43.2 $k/4 & done; wait
python3 film/phare-son.py && FILM=phare bash film/monte.sh && FILM=phare python3 film/regarde.py
```

### Les éclairs

`python3 film/eclairs.py` (ou `python3 film/eclairs.py film/phare.mp4`) compte les éclairs : au-delà de trois par seconde, une vidéo peut déclencher une crise d'épilepsie. La mesure est approchée ; la relancer après tout changement de rythme, de tremblement ou de couleur de fond.
