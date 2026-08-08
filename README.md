# Un site que le client met à jour depuis son téléphone

Le site d'une menuiserie, et le back-office qui va avec. Le back-office tient
en un écran et fait une seule chose : ajouter un chantier. Un titre, une
commune, deux lignes, cinq photos au maximum. Les photos sont réduites dans le
navigateur avant de partir, et le site est à jour avant que le téléphone soit
rangé.

Tout tourne **en local, dans Docker**. Deux conteneurs, aucun abonnement,
aucun service tiers, **aucun appel réseau sortant**.

> **Pourquoi ce dépôt existe.** C'est la démonstration de mon offre « Site avec
> back-office éditable ». Elle répond à la seule question que pose vraiment
> cette offre : est-ce que je saurai le mettre à jour moi-même. Une capture
> d'écran ne répond pas à ça. Un dépôt qu'on clone, qu'on lance, où l'on se
> connecte et où l'on publie depuis son propre téléphone, oui.
>
> L'entreprise « Bois du Doubs » est fictive et le site le dit sur chaque page,
> pied de page compris. Les photos viennent de Wikimedia Commons sous licence
> libre, elles sont créditées dans [`exemple/PHOTOS.md`](exemple/PHOTOS.md), et
> aucune ne montre le travail d'un atelier réel.

---

## Ce que ça fait, concrètement

| Vous faites | Le système fait |
|---|---|
| Vous ouvrez `/publier` sur votre téléphone | Vous restez connecté un mois, donc en pratique vous arrivez directement sur le formulaire |
| Vous choisissez cinq photos | Chacune est réduite dans le navigateur, puis envoyée, une par une, pendant que vous écrivez la suite |
| Une photo échoue | Elle seule passe en erreur, avec un bouton « Réessayer ». Les autres continuent |
| Vous quittez l'application, un appel arrive | La saisie est retrouvée au retour, photos déjà envoyées comprises |
| Vous appuyez sur « Publier le chantier » | Le chantier est créé, et les pages publiques sont à jour dans la seconde |
| Vous avez publié la mauvaise photo | « Masquer » dans le back-office retire le chantier du site sans rien effacer |

---

## Prérequis

Une seule chose : **Docker Desktop** (Windows, macOS) ou Docker Engine +
Compose (Linux).

```bash
docker compose version
```

Comptez **587 Mo d'images** à la première construction, en trois images :
275 Mo pour le site, 278 Mo pour PostgreSQL, 34 Mo pour Mailpit. La
construction elle-même télécharge davantage puis le jette : prévoyez de la
place et cinq minutes.

Mailpit ne part pas chez le client : la pile de production le neutralise, et
le site parle alors au serveur de courrier de sa boîte professionnelle.

---

## Démarrer

```bash
docker compose up -d
```

C'est tout. Rien d'autre à installer, pas de fichier à créer, pas de commande
d'amorçage à lancer derrière.

Attendez une trentaine de secondes, le temps que PostgreSQL initialise son
cluster et que l'application crée son schéma et ses quatre chantiers
d'exemple. Puis :

- **http://localhost:3000** : le site de la menuiserie, cinq pages
- **http://localhost:3000/publier** : l'écran de publication
- **http://localhost:3000/admin** : le back-office complet, celui que le client
  n'ouvre jamais
- **http://localhost:8026** : Mailpit, la boîte locale qui attrape le courrier

Le compte livré avec la démonstration :

| Adresse | Mot de passe |
|---|---|
| `atelier@bois-du-doubs.invalid` | `chantier2026` |

Il est écrit ici en clair volontairement : l'intérêt de ce dépôt est qu'un
inconnu se connecte en trente secondes. Sur une installation réelle, ces deux
valeurs viennent de `.env` et ce paragraphe n'existe pas.

Pour suivre l'amorçage :

```bash
docker compose logs -f site
```

### Essayer depuis votre téléphone

C'est le geste que ce dépôt existe pour démontrer, et il vaut mieux le faire
en vrai que le lire.

Le port n'est publié que sur `127.0.0.1`, donc votre téléphone ne le voit pas
tel quel. Une surcouche l'ouvre sur le réseau local, le temps de l'essai :

```bash
docker compose -f compose.yaml -f compose.lan.yaml up -d
```

Relevez l'adresse de votre machine (`ipconfig` sous Windows, `ip a` sous
Linux, quelque chose comme `192.168.1.23`), puis, depuis le téléphone sur le
même Wi-Fi, ouvrez `http://192.168.1.23:3000/publier`.

Prenez cinq photos, publiez, et regardez le site sur un autre écran.

Pendant ce temps, toute machine de votre réseau local atteint l'écran de
publication, et le mot de passe est écrit deux paragraphes plus haut. Refermez
avec un `docker compose up -d` ordinaire quand vous avez fini.

---

## Le geste central, et pourquoi il est construit comme ça

Quatre décisions font toute la différence entre un back-office utilisé et un
back-office abandonné. Aucune n'est visible sur une capture d'écran.

**Les photos sont réduites dans le navigateur.** Une photo sortie d'un
téléphone récent pèse 4 à 8 Mo. Cinq font 30 Mo, et 30 Mo sur une 4G de
chantier à 400 ko/s, c'est douze minutes pendant lesquelles il ne faut ni
verrouiller l'écran ni changer d'application. Après passage par le canvas, la
même photo pèse environ 300 ko. Mesuré ici, sur une photo de 4000 × 3000 :
**1,0 Mo réduite à 197 ko**, et l'écran affiche ce chiffre, parce qu'un
chiffre visible est ce qui rassure quelqu'un qui a déjà attendu dix minutes
sur un formulaire. Compresser côté serveur n'aurait servi à rien : le trajet
coûteux est justement celui du téléphone au serveur.

**Chaque photo part dès qu'elle est choisie**, pas au moment de publier. Quand
le gérant finit d'écrire ses deux lignes, les photos sont déjà en ligne et le
bouton « Publier » n'envoie plus qu'un formulaire de trois champs. L'attente a
lieu pendant qu'il écrit au lieu d'avoir lieu pendant qu'il regarde une barre
de progression.

**Une par une, jamais en parallèle.** Cinq envois simultanés se partagent une
bande passante déjà maigre et aucun n'aboutit avant les autres : on obtient
cinq barres bloquées au milieu au lieu d'une photo prête toutes les quatre
secondes. Chaque vignette porte son propre état, donc un échec se règle en un
geste au lieu de laisser une barre globale coincée à 60 %.

**La saisie est conservée sur le téléphone.** Un appel entrant, un passage
dans une autre application, ou le navigateur d'un téléphone d'entrée de gamme
qui décharge l'onglet : un formulaire perdu à la quatrième photo est un
formulaire qu'on ne remplit pas une seconde fois. Les identifiants des photos
déjà envoyées font partie du brouillon, donc rien n'est réenvoyé au retour.

---

## Choix techniques, et ce qu'ils coûtent

| Choix | Pourquoi | Contrepartie assumée |
|---|---|---|
| **Payload 3 embarqué dans l'application Next** | Un seul conteneur applicatif, et les types des chantiers sont générés une fois puis partagés entre le back-office et le site. Un champ renommé casse la compilation au lieu de vider une page | Une dépendance à un projet tiers dont la version 3 bouge vite. Les montées de version sont à faire à la main, et à relire |
| **L'écran du téléphone n'est pas l'interface de Payload** | C'est une page à moi, trois champs, aucun menu. L'interface complète de Payload est un excellent outil pour quelqu'un assis devant un écran, et c'est exactement l'outil qui se fait abandonner sur un chantier | Deux interfaces à connaître pour moi. Le client n'en connaît qu'une |
| **Le back-office complet reste accessible** | Le jour où il faut corriger une faute de frappe, retirer un chantier ou changer un mot de passe, tout est là et rien n'est à développer | Une porte de plus, et une interface plus riche que ce que le scénario décrit. Elle est derrière la même authentification |
| **Pas d'éditeur de texte riche** | La description fait deux lignes et se saisit au pouce. `@payloadcms/richtext-lexical` n'est donc pas installé, ce qui retire une centaine de mégaoctets de l'image | Pas de mise en forme dans les descriptions. Un saut de ligne, c'est tout |
| **PostgreSQL** | Les relations entre un chantier et ses photos sont des relations, et l'unicité d'une adresse de page est une contrainte que la base sait tenir | Un conteneur et environ 200 Mo de mémoire, pour un volume de données qui tiendrait dans un fichier |
| **Migrations importées, pas lues sur le disque** | C'est ce qui fait exister le schéma en production. Voir la section suivante, c'est le piège principal de ce dépôt | Après toute modification d'une collection : `pnpm payload migrate:create` avant de reconstruire, sinon le démarrage suivant échoue sur une colonne absente |
| **`<img>` avec `srcset`, pas `next/image`** | sharp fabrique quatre tailles à la publication, une fois. Le navigateur choisit, et un téléphone qui affiche une vignette de 160 px télécharge 18 ko au lieu de 103 | Pas de recadrage à la volée. Les tailles sont décidées dans la collection, et les changer demande de réenvoyer les photos |
| **Les pages publiques sont rendues à la demande** | L'image se construit sans base de données. Une page pré-rendue à la construction le serait sur une base vide, et le premier visiteur d'une installation neuve verrait un site sans chantiers | Un rendu HTML par requête. La requête SQL, elle, est en cache et n'est refaite qu'après une publication |
| **Aucun texte alternatif saisi** | Il est composé à l'affichage : « Escalier en chêne, Pontarlier, photo 2 sur 4 ». Demander cinq descriptions d'images à quelqu'un qui pose une fenêtre ferait passer le formulaire de trois champs à huit | Un lecteur d'écran apprend de quel chantier il s'agit, pas ce que la photo montre. C'est moins bien qu'une description écrite, et mieux qu'un champ vide, qui est le résultat réel de l'autre solution |
| **Session de trente jours** | Le réglage par défaut est de deux heures, ce qui convient à quelqu'un assis devant un écran. À deux heures, chaque publication commence par un mot de passe qu'on ne retrouve pas, sur un chantier, avec des gants | Un téléphone déverrouillé qui traîne peut publier. Le pire cas est une photo de trop sur le site, retirable en deux gestes. Aucune donnée client ne vit ici |
| **Deux polices variables auto-hébergées sur le site public, la pile système sur l'écran de publication** | Voir l'encadré ci-dessous : la contrainte de réseau ne pèse pas sur les deux écrans, et le premier arbitrage de ce dépôt l'avait appliquée au mauvais | Environ 180 Ko de polices sur le site public, chargés une fois puis mis en cache |
| **Deux feuilles de style, deux racines de mise en page** | L'écran de publication ne charge ni la feuille du site public, ni ses polices, ni son en-tête, ni son pied de page | Quelques règles de couleur écrites deux fois |
| **Versions figées** des images Docker | Une pile qui se met à jour toute seule casse toute seule | Les montées de version sont manuelles |

### Un arbitrage inversé en cours de route

Les premières versions de ce dépôt refusaient les polices auto-hébergées, la
photographie et la matière, au nom de la 4G de chantier. L'argument était bon
et il s'appliquait au mauvais écran.

La 4G médiocre est la contrainte de **l'écran de publication**, manipulé
debout, dehors, entre deux poses. Le **site public**, lui, est consulté au
calme, souvent sur un grand écran, par quelqu'un qui décide de dépenser
plusieurs milliers d'euros chez un artisan qu'il ne connaît pas. Sur cet
écran-là, un site sobre au point d'être quelconque ne coûte pas des
millisecondes, il coûte le rendez-vous.

Les deux racines de mise en page rendent la séparation littérale plutôt que
théorique. Le site public charge Fraunces et Inter, ses photos et son grain.
`/publier` charge la pile de polices du système et rien d'autre, et son
document n'a aucun moyen d'atteindre la feuille de style de l'autre.

Le coût mesuré de cette inversion : l'image applicative est passée de 269 à
**275 Mo**.

### Sur les photos

Les onze photos du jeu d'exemple viennent de **Wikimedia Commons**, sous
licence libre. Chaque fichier, sa licence, son auteur et sa page d'origine
sont listés dans [`exemple/PHOTOS.md`](exemple/PHOTOS.md). Plusieurs sont sous
licence à partage identique, qui suit les versions recadrées présentes ici.

Elles ont un défaut commun : vingt photographes, vingt endroits, vingt
appareils. Posées telles quelles dans une grille, elles se lisent comme une
banque d'images. `scripts/preparer-photos.mjs` les recadre serré, les étalonne
d'une seule main et leur pose un vignetage, ce qui les ramène à une série. Le
recadrage sert autant que l'étalonnage : il coupe le panneau de musée ou le
bout de rue qui trahit la source.

Le tri a été sévère. Quarante-deux images téléchargées, onze retenues. Un
cinquième chantier, une terrasse, a disparu du jeu d'exemple faute d'une seule
photo montrant une terrasse dont un menuisier serait fier.

> **Ce sont des photos d'illustration, et elles plafonnent le résultat.** Sur
> une vraie livraison, les photos viennent du client ou d'un photographe, et
> c'est le premier poste qui fait la différence entre un beau site et un site
> qui vend. Pour les remplacer ici : déposez vos fichiers dans
> `exemple/photos/` en gardant les noms, ou publiez-les depuis l'écran de
> publication, ce qui est le geste que ce dépôt démontre.

### Ce que Lighthouse mesure, et ce qu'il a corrigé

```bash
docker compose up -d
pnpm audit:lh                 # à pointer sur le conteneur, jamais sur next dev
```

Les rapports sont écrits dans `docs/lighthouse/` et versionnés : une note que
personne ne peut relire est une déclaration, pas une preuve.

<!-- lighthouse:debut -->
| Page | Perf. | Accessibilité | Bonnes pratiques | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| accueil | 93 | 100 | 100 | 100 | 3,2 s | 0 | 60 ms |
| chantiers | 92 | 100 | 100 | 100 | 3,3 s | 0 | 110 ms |
| chantier-fiche | 92 | 100 | 100 | 100 | 3,3 s | 0 | 50 ms |
| savoir-faire | 94 | 100 | 100 | 100 | 3,0 s | 0 | 90 ms |
| atelier | 96 | 100 | 100 | 100 | 2,8 s | 0 | 50 ms |
| contact | 94 | 100 | 100 | 100 | 3,0 s | 0 | 70 ms |
| connexion | 99 | 98 | 100 | 50 * | 1,7 s | 0 | 80 ms |

<!-- Écrit par `pnpm audit:lh`. Ne pas modifier à la main : la prochaine
     mesure écrase ce bloc. La source est `docs/lighthouse/resume.json`. -->
<!-- lighthouse:fin -->

Ce tableau n'est pas écrit à la main : `pnpm audit:lh` le réécrit depuis la
mesure qu'il vient de prendre. Il a été recopié trois fois, et périmé trois
fois. Maintenant, ce qui produit les chiffres écrit aussi la phrase.

La page mesurée s'appelle `connexion` et non `publier` : c'est celle que le
script visite, `/publier` exigeant une session.

⚠️ **Les notes bougent d'une exécution à l'autre.** La colonne « écart » du JSON
chiffre l'amplitude entre le meilleur et le pire passage : le plus souvent zéro
à trois points, cinq observés sur la fiche chantier, dont les métadonnées
attendent une requête en base là où les autres pages sont statiques. Ce tableau
vaut donc pour l'exécution qui a produit le JSON versionné à côté ; ce n'est pas
une constante
de la page. Le seuil, lui, est tenu à chaque fois, et c'est ce que la porte
vérifie.

\* L'écran de connexion porte un `noindex` volontaire. Lighthouse compte ça
comme un échec SEO ; ce n'en est pas un, et la note n'est pas soumise au seuil.

**L'audit a trouvé quatre défauts réels que rien d'autre n'avait signalés.**

1. **620 ms de rendu bloqué et un CLS de 0,104.** Les polices étaient chargées
   par un `@import` dans la CSS, donc découvertes en série, et le paragraphe
   d'ouverture se recomposait à leur arrivée. Passées à `next/font`, qui
   précharge et calcule une police de repli aux métriques ajustées : **CLS à 0
   sur les sept pages.**
2. **Une fiche chantier sans description.** `generateMetadata` interroge la
   base séparément du corps de page, et `lireChantier` avale ses erreurs. Une
   lecture qui échouait produisait une page correcte à l'écran et sans
   métadonnées. Corrigé par un repli, ce qui a fait passer le SEO de la fiche
   de 91 à 100.
3. **198 Ko de trop sur l'accueil.** Les images du site étaient servies en un
   seul JPEG à leur largeur maximale, sans `srcset`. Les photos de chantier,
   elles, en avaient un depuis le début, fabriqué par Payload.
4. **270 Ko rechargés à chaque visite**, faute d'en-tête de cache sur la route
   de fichiers de Payload et sur `public/`.
5. **Deux échelles de largeurs trouées, et des `sizes` qui mentaient.** Le
   plus gros gisement de la fin, et il s'est réglé en mesurant plutôt qu'en
   estimant.

   **Les cadres ont été relevés dans un navigateur**, à neuf largeurs d'écran,
   image par image. Ils démentaient les `sizes` déclarés : sur un téléphone,
   une image occupe la largeur moins les 40 px de marge de la page, pas
   `100vw` ; sur la page de l'atelier au-delà de 1024 px, elle tient dans 37 à
   41 % de l'écran, jamais dans les 34 rem annoncés ; sur la fiche d'un
   chantier, les photos alternent pleine largeur et retrait à quatre
   cinquièmes, et un `sizes` unique de 70 rem couvrait les deux. Un `sizes`
   trop large fait choisir au navigateur une variante plus lourde que
   nécessaire, en silence, et aucun test ne le voit.

   **Les échelles manquaient d'un barreau**, au même endroit et pour les deux
   familles d'images. Les besoins réels se groupent autour de 650-800 px, parce
   qu'un cadre de 350 à 372 px sur un téléphone de densité 1,75 à 2 en demande
   651 à 700. Sans palier intermédiaire, ces appareils prenaient la variante de
   960 et téléchargeaient un tiers de pixels de trop. Un palier de **800 px** a
   donc été ajouté des deux côtés : dans `preparer-photos.mjs` pour les images
   du site, et dans les `imageSizes` de la collection Photos pour les photos de
   chantier.

   | Mesuré sur téléphone | Avant | Après |
   |---|---|---|
   | Page atelier | 172 ko | **92 ko** |
   | Accueil | 204 ko | **158 ko** |
   | Fiche chantier, photo en retrait à 1024 px | 170 ko | **62 ko** |

   La page de l'atelier passe de 92 à **96**, avec un plus grand rendu de
   contenu à 2,8 s au lieu de 3,4.

   ⚠️ **Ajouter une dérivée ne touche pas les photos déjà envoyées.** Payload
   les fabrique à l'envoi, et il ne revient jamais en arrière. Le `srcset` saute
   proprement ce qui n'existe pas : une photo antérieure au palier garde ses
   trois tailles et reste servie correctement. Vérifié dans cet ordre, avant de
   refaire le jeu d'exemple : la migration appliquée, les onze photos déjà en
   base continuaient de sortir un `srcset` valide à trois entrées. C'est le cas
   d'un client dont le site tourne depuis six mois.

   **La qualité, en revanche, n'était pas un levier, et c'est mesuré.** De 64 à
   74, `atelier-etabli` en 960 px passe de 76 à 86 Ko : dix points de qualité
   pour dix pour cent de poids, sur une scène pleine de textures. Descendre à
   70 aurait rapporté 4 Ko et abîmé la plus grande image de la page. Le levier
   était la largeur servie, pas la compression.

   **Ce qui reste, et pourquoi on s'arrête.** Lighthouse propose encore 14 à
   45 Ko selon la page. C'est la distance entre un barreau de l'échelle et le
   besoin exact de l'appareil, et elle ne se referme qu'en ajoutant des
   barreaux. Chacun coûte un fichier de plus par photo sur un volume sauvegardé
   toutes les nuits, pour un gain qui ne concerne qu'une densité d'écran à la
   fois. Cinq dérivées par photo commencent à peser plus que ce qu'elles font
   gagner.

#### Vérifier un mot de passe sans verrouiller le compte

La première version du garde-fou appelait `payload.login()` pour vérifier
l'ancien mot de passe. C'est la façon évidente, et elle a **verrouillé le
compte de la démonstration** : chaque essai raté compte dans les tentatives de
connexion, et Payload ferme après cinq. Autrement dit, un client qui se trompe
cinq fois en changeant son mot de passe se retrouvait enfermé dehors dix
minutes par la protection censée le protéger.

Trouvé parce que la suite de tests s'est verrouillée elle-même, pas en
relisant. La comparaison est donc écrite dans `lib/mot-de-passe.ts` : pbkdf2,
25 000 itérations, 512 octets, sha256, comparaison à temps constant. Les
paramètres sont ceux de Payload, recopiés parce que sa fonction n'est pas
exportée et que sa carte `exports` interdit d'aller la chercher dans `dist/`.
S'il les change un jour, la comparaison refusera tout : elle échoue fermée,
jamais ouverte, et un test d'intégration qui change un mot de passe pour de
vrai le dira.

Le même passage a démasqué un **échec silencieux** dans les tests. Le
rétablissement du mot de passe, à la fin du test de courriel, ne fournissait
pas l'ancien : il était refusé en 400, sans assertion pour le voir. Le test
passait au vert et la démonstration repartait sur un mot de passe d'essai que
le README ne documente pas. La panne se déclarait au passage suivant, ailleurs.
Les deux rétablissements vérifient maintenant leur propre code de retour.

**Le seuil de performance, et qui l'a fixé.** La performance tient entre 92 et
94 sur les pages du site, sous la barre de 95 reprise du site vitrine.
L'auteur a arbitré le 6 août 2026 : c'est acceptable pour ce site, et le seuil
de performance est descendu à **90**, assez bas pour ne pas se déclencher sur
le bruit d'une machine chargée, assez haut pour fermer sur une vraie
régression. Les trois autres catégories restent à 95 et sortent à 100. Le
chiffre est un arbitrage daté, écrit comme tel dans le script, et il se
rediscute le jour où le site change de nature.

**Reprise sur machine au repos, le 7 août 2026.** L'échec constaté la veille
tenait pour l'essentiel à la charge de la machine : le temps de blocage du fil
principal est passé de 170-510 ms à **40-80 ms**, et la porte se referme. Deux
choses en sont sorties, et aucune ne se voyait sur une machine chargée.

**La première est un vrai défaut, et il était de moi.** La page L'atelier
plafonnait à 89 quand les autres passaient 93, avec un plus grand rendu de
contenu à 3,8 s. Sa grande image portait `prioritaire`, donc un préchargement
en haute priorité depuis l'en-tête. Or elle commence à **1245 px du haut** sur
un écran de téléphone : bien après le pli. Elle disputait la bande passante
bridée au texte et à la feuille de style, qui sont au-dessus du pli et
décident du LCP. `prioritaire` ne se pose que sur l'élément qui décide du plus
grand rendu ; sur l'accueil c'est l'image d'ouverture en plein écran, sur cette
page-là c'est le titre. Retiré : **89, 89, 90 → 92, 92, 95**.

**La seconde est un défaut de la porte elle-même.** Trois exécutions d'affilée,
machine au repos, ont donné une fois la page Contact à **80** avec 600 ms de
blocage, entourée de deux passages à 94. C'est la page la plus légère du site.
Une porte qui se ferme sur ce genre d'accident se fait désactiver au bout de
trois fois, et c'est comme ça qu'un projet perd ses garde-fous.

`audit-lighthouse.mjs` fait donc **trois passages par page et retient la
médiane**, comme Lighthouse CI et pour la même raison : la médiane jette
l'accident au lieu d'en diluer un tiers dans le résultat. Le rapport écrit sur
le disque est celui du passage médian, pour que les chiffres versionnés
décrivent une exécution réelle plutôt qu'une moyenne qui n'a eu lieu nulle part.
Une colonne « écart » montre la distance entre le meilleur et le pire passage :
au-dessus d'une dizaine de points, c'est la machine qu'il faut regarder, pas la
page. Ce que ça coûte : six minutes au lieu de deux.

| Page | Performance | Écart | LCP | CLS | TBT |
|---|---|---|---|---|---|
| accueil | 93 | 2 | 3,0 s | 0 | 120 ms |
| chantiers | 92 | 3 | 3,3 s | 0 | 90 ms |
| chantier-fiche | 94 | 2 | 3,0 s | 0 | 70 ms |
| savoir-faire | 95 | 1 | 2,9 s | 0 | 90 ms |
| atelier | **96** | 0 | 2,8 s | 0 | 40 ms |
| contact | 94 | 2 | 3,0 s | 0 | 70 ms |
| connexion | 99 | 0 | 1,7 s | 0 | 80 ms |

Accessibilité, bonnes pratiques et référencement sortent à **100 partout**, et
le CLS à **0** sur les sept pages.

Trois raisons à ce plafond, et aucune n'est un bogue :

- La mesure tourne sur une machine de développement, avec Docker et plusieurs
  navigateurs. C'est la raison de la médiane sur trois passages : sans elle,
  deux exécutions successives donnaient 94 puis 80 sur la même page de contact.
  Sur un VPS derrière Caddy, avec la compression et le cache d'un serveur, les
  chiffres montent.
- Le profil par défaut de Lighthouse est un téléphone milieu de gamme bridé à
  la 4G lente. C'est le bon public, et c'est sévère pour un site conduit par la
  photographie.
- Environ 50 Ko de JavaScript de Next partent sur des pages qui n'en ont aucun
  besoin, hydratation comprise. **Il n'existe pas de réglage pour la retirer
  page par page** dans l'App Router : le rendu serveur a besoin d'être
  réconcilié côté navigateur, et le routeur part avec. Vérifié plutôt que
  supposé, les paquets envoyés ont été inspectés un par un et **aucun code de
  Payload n'y figure**, ce qui était le seul gisement sérieux.

Deux choses ont quand même été gagnées sur ce poste, et elles se mesurent. Un
fichier `.browserslistrc` a retiré les correctifs de compatibilité destinés à
des navigateurs que personne n'utilise ici : le temps de blocage du fil
principal est passé de 150-270 ms à **40-130 ms**. Et `experimental.optimizeCss`
a été essayé puis retiré, parce qu'il n'inlinait rien et faisait remonter ce
même temps à 590-720 ms. Le commentaire est resté dans `next.config.ts` pour
que personne ne refasse l'essai.

Le seuil reste à 95 plutôt que d'être descendu à ce que le site obtient. Une
porte qu'on ajuste au résultat n'est plus une porte.

### Le back-office, et ce qu'il valait au départ

Un client qui compare cette offre à WordPress ouvre le back-office et juge en
dix secondes. Ouvert honnêtement, celui de Payload sortait de sa boîte avec
huit défauts, tous mesurables :

| Défaut | Constat |
|---|---|
| Interface en anglais | `lang="en"`, et « Create New », « Columns », « Filters », « Search by Titre », « Per Page » |
| Dates américaines | « July 5th 2026, 11:39 PM » |
| Typage exposé | La colonne Masqué affichait `true` et `false` |
| Aucune vignette | Une liste de chantiers sans photo, alors que le contenu est fait de photos |
| Marque absente | Le logo de l'éditeur du CMS en haut à gauche, pas celui du client |
| Aucun lien vers le site | Ni vers l'écran de publication |
| Tableau de bord inutile | Une grille de collections, c'est-à-dire une carte de la base |
| Aucun aperçu | Vérifier une correction demandait de retrouver la page à la main |

**Ce qui est corrigé**, et comment :

- **Le français**, par `i18n`, plus quatre phrases réécrites par-dessus la
  traduction officielle. Celle-ci contourne le genre en le disant à voix
  haute : « Créer un(e) nouveau ou nouvelle Chantier ». Le contournement est
  correct pour une bibliothèque, qui ignore le genre des mots qu'on lui
  donnera. Nos trois collections s'appellent Chantier, Photo et Compte : un
  impératif sans article règle les trois d'un coup.
- **Les dates**, par un format explicite sur le champ.
- **L'état**, par une cellule qui écrit « En ligne » ou « Masqué » plutôt que
  le booléen, et qui dit ce qui est vrai du chantier au lieu de l'état d'une
  case.
- **Les vignettes**, par un composant **serveur**. La liste charge les
  documents à faible profondeur, donc la ligne ne contient que des
  identifiants de photos ; un composant client irait les chercher par le
  réseau, ligne par ligne, après le rendu. Un composant serveur reçoit
  `payload` et interroge la base pendant le rendu. Le coût est une requête par
  ligne, acceptable sur un écran consulté quelques fois par mois.
- **La marque**, sur l'écran de connexion et dans l'en-tête.
- **Un panneau d'accueil** qui met devant les trois choses qu'un client vient
  faire, au lieu de la carte des collections.
- **Un bouton d'aperçu** qui ouvre la vraie page publique du chantier.
- **Les couleurs du site**, par redéfinition des variables de thème de
  Payload.

#### Le second passage, et le défaut qu'il a trouvé

Le premier passage repeignait. Le second a trouvé un vrai trou, en ouvrant la
liste des chantiers et en cherchant par où on édite : **il n'y avait pas un
seul lien dans le tableau**.

Payload ne transforme en lien que la **première** colonne. La première colonne
était devenue la vignette, posée là au passage précédent pour rendre la liste
lisible, et le titre a cessé d'être cliquable sans que rien ne le signale. Le
seul chemin restant vers l'édition : cocher une case de 16 px, puis
« Modifier », qui n'ouvre pas la fiche mais le panneau de **modification en
masse**, celui qui change un champ à la fois. D'où l'impression, parfaitement
fondée, qu'il n'existait pas de page d'édition complète. Elle existait, elle
était devenue inatteignable.

| Corrigé | Comment |
|---|---|
| **Le titre et la photo mènent à la fiche** | Le lien est posé dans la cellule, pas laissé à la convention de la première colonne. Il survit donc au réordonnancement des colonnes par le client |
| **Trois actions par ligne** | « Modifier », « Voir la page », « Supprimer ». 44 px de haut, la mesure recommandée au doigt |
| **La suppression est confirmée** | Une fenêtre `<dialog>` native qui dit ce que la suppression emporte, ce qu'elle laisse, et rappelle que « Masquer » existe et se défait |
| **« Voir la page » disparaît sur un chantier masqué** | Sa page publique répondrait 404, et un lien qui mène à une erreur est pire que pas de lien |
| **La liste devient des cartes sous 60 rem** | Photo à gauche, titre et commune empilés, actions dessous. Mesuré à 390 px : plus de défilement latéral |
| **La médiathèque devient une grille** | Voir ci-dessous |
| **Les textes s'ouvrent sur leur valeur d'origine** | Le champ porte la phrase livrée, modifiable, et sous lui une phrase qui dit **où** ce texte apparaît |
| **Un retour au tableau de bord dans le menu** | Payload n'en propose aucun : le seul chemin était le petit logo du fil d'Ariane, qui ne ressemble pas à un bouton |
| **Les formulaires tiennent dans une mesure lisible** | Une ligne de texte s'étirait sur 1200 px, soit trois fois la mesure lisible. Le contenu d'un onglet devient un panneau, comme les blocs de l'écran de compte |
| **Les images des pages deviennent modifiables** | Derrière un mode avancé. Voir ci-dessous |

#### Le texte d'origine dans le champ, et la base qui reste propre

Les valeurs livrées étaient posées en **indice** : le champ était vide, et le
texte d'origine apparaissait en gris tant qu'on n'écrivait rien. La règle
« vider rétablit l'origine » était sauve, et l'usage réel ne l'était pas :
corriger un mot dans une phrase de trente demandait de retaper les trente.

Les deux tiennent ensemble avec un aller-retour symétrique, porté par deux
crochets du global :

- **à la lecture**, un champ vide est rempli avec son texte d'origine, donc le
  formulaire s'ouvre sur une phrase modifiable ;
- **à l'écriture**, une valeur identique à son origine est reposée à vide, donc
  la base ne stocke que ce que le client a vraiment changé.

Les deux sont indissociables. Sans le second, ouvrir l'écran puis enregistrer
recopierait tout le contenu du dépôt en base, et le site cesserait de suivre ses
propres textes : **c'est exactement le défaut qu'avait l'ancien espace client**,
sur ce même formulaire, et c'est lui qui a justifié sa suppression.

Éprouvé sur la pile, puis dans la base directement :

```
1. lecture              accueilTitre = « Le bois massif, travaillé sur place »
                        metiers = 4 lignes
2. enregistrer tel quel 200
   en base              accueil_titre vide · 0 ligne dans textes_metiers
3. un mot changé        « Le bois brut, travaillé sur place », visible sur le site
4. champ vidé           l'origine revient, sur l'écran comme sur le site
```

La comparaison ignore les espaces de bord et l'`id` que Payload ajoute à chaque
ligne de liste : sans ça, une liste que personne n'a touchée serait vue comme
modifiée à chaque enregistrement.

`lib/defauts-textes.ts` n'importe rien, comme `lib/fusion-textes.ts` et pour la
même raison : les origines arrivent en paramètre, et l'aller-retour s'éprouve
sans base, sans Next et sans Payload. Dix tests unitaires le tiennent, quatre
tests d'intégration le vérifient contre la pile.

#### La médiathèque

Le tableau des photos alignait des noms de fichiers, une vignette de 40 px et
une colonne « Masquée » qui affichait « faux ». Sur une collection qui ne
contient que des photographies, c'est la donnée la moins utile mise en avant :
« escalier-2.webp » ne dit rien, l'image dit tout. C'est aussi l'écran auquel
un client pense quand il dit « médiathèque ».

La vue de liste est donc remplacée par une grille de cartes : la photo en
grand, **le chantier qui l'utilise**, les dimensions, le poids, et un bouton
« Supprimer » qui n'apparaît que sur les photos qu'aucune page et aucun
chantier n'utilise.

Elle **reprend la requête de Payload** plutôt que d'en faire une : `data`
arrive déjà paginée et triée, donc la pagination reste la sienne. L'usage est
résolu en **une** requête pour toute la page, et non une par photo, sans quoi
une médiathèque de deux cents photos ferait deux cents allers-retours en base.

Ce qu'elle abandonne, et c'est un arbitrage : la recherche par nom de fichier,
le choix des colonnes, et l'envoi groupé de Payload. Chercher
« escalier-2.webp » suppose de connaître déjà le nom du fichier, ce qui
n'arrive jamais ici, et **la grille est la recherche**. Les photos, elles,
arrivent par l'écran de publication ou par la fiche d'un chantier, pas par la
médiathèque.

#### Les images des pages, derrière un mode avancé

Les trois images du site (le fond de l'accueil, les deux de la page atelier)
étaient les seules choses qu'un client ne pouvait pas changer lui-même. Elles
le sont maintenant, dans l'onglet **Images** des textes, en envoyant un fichier
ou **en choisissant une photo déjà en ligne**.

Un interrupteur les précède. Changer une phrase se relit d'un coup d'œil sur
la page ; changer l'image qui occupe le premier écran ne se relit pas, et une
photo verticale à la place d'une horizontale fait passer le titre par-dessus un
mur au lieu d'un établi. Le mode avancé n'interdit rien : il fait de ce
changement une décision plutôt qu'une glissade, et il garde le formulaire court
pour tous ceux qui viennent corriger un numéro de téléphone.

**La règle des textes s'applique à la lettre** : vidé, le champ rétablit
l'image livrée. C'est ce qui rend le mode sans danger, et c'est éprouvé en
intégration, préchargement compris.

Deux pièges, tous deux fermés :

- **Le texte alternatif devient vide.** Celui du dépôt décrit l'image livrée,
  « un rabot posé sur un établi ». Le garder sur la photo mise à la place
  ferait décrire à un lecteur d'écran une image qui n'est plus là, ce qui est
  pire qu'un silence. Ces images sont décoratives, la page porte son sens dans
  son titre.
- **La purge aurait effacé l'image d'accueil.** Une image de page n'est
  rattachée à aucun chantier : `purger-photos.mjs` l'aurait vue orpheline et
  supprimée le dimanche suivant à trois heures et demie du matin. Le script lit
  maintenant le global, la médiathèque aussi, et un test d'intégration tient la
  règle.

#### L'espace client, et pourquoi il n'existe plus

Le projet a porté pendant quelques jours une seconde surface d'édition,
`/espace` : quatre écrans à nous, taillés pour le pouce, qui doublaient
`/admin` écran pour écran. Ils sont supprimés.

Deux surfaces qui font la même chose finissent par ne plus dire la même chose,
et c'est arrivé ici avant que la question se pose : le formulaire des textes
de `/espace` pré-remplissait les métiers et les paragraphes, celui de `/admin`
les laissait vides. Enregistrer depuis l'un recopiait les valeurs par défaut en
base, pas depuis l'autre. Un défaut qui n'existait que parce qu'il y avait deux
formulaires.

L'argument qui les tenait était le téléphone, et il s'est mesuré plutôt que de
se supposer : `/admin` sert **2 294 ko** de JavaScript décodé contre 620 ko
pour l'espace, et sa liste n'avait aucune cible atteignable au doigt. Le premier
chiffre reste vrai et c'est le prix à payer. Le second ne l'est plus : les
actions de ligne font 44 px, la liste devient des cartes sous 60 rem, et
`pnpm mesure:mobile` le tient.

**Ce qui n'a pas été supprimé, et ne le sera jamais** : `/publier`, qui n'est le
doublon de rien. Compression dans le navigateur, envoi dès le choix de la
photo, brouillon repris, aucun menu. C'est le geste que cette offre vend, et
`/admin` ne sait pas le faire. Les écrans de connexion et de mot de passe oublié
restent avec lui, puisque le lien du courriel y mène.

Son pied de page porte maintenant les trois seules sorties de l'écran : le
site, la liste des chantiers, et la déconnexion. Sans cette dernière, le client
n'aurait plus eu aucun moyen de fermer sa session depuis le seul écran qu'il
connaît.

**Ce qui n'est toujours pas corrigé.** La structure reste celle d'un outil de
données : des collections, des colonnes, des filtres. C'est excellent pour qui
sait ce qu'est une collection, et ce n'est pas le vocabulaire d'un menuisier.
Repeindre Payload écran par écran reviendrait à le réécrire en CSS, et la
première montée de version emporterait tout. Deux vues sur mesure et une
feuille de style ciblée valaient la peine ; vingt ne la vaudraient pas.

### Deux idées prises ailleurs, et ce qu'elles ont coûté

Un audit du site d'un office de tourisme régional a servi de point de
comparaison. Ses chiffres sont ce qu'ils sont, et ce n'est pas le sujet ici :
**15 en performance, 16 Mo de page, dont 14,3 pour une vidéo d'accueil sans
image de remplacement**, ce qui donne un plus grand rendu de contenu à
10 secondes. Ses images, elles, sont irréprochables : quelqu'un a fait ce
travail, puis on a posé une vidéo par-dessus.

Son dessin, en revanche, tient deux idées qui valaient d'être reprises.

**La marque devenue outil de mise en page.** Leur logo porte un crochet, et ce
crochet revient en cadre autour des encadrés et en coin sur les cartes. Ici, la
marque est un assemblage à queue d'aronde, ce que le client achète justement.
Elle sort donc de l'en-tête : deux coins d'assemblage se posent sur la
couverture d'une fiche de chantier et sur le portrait de la page Contact, et un
filet à queue sépare deux sections de l'accueil. **Une seule fois par page**,
sinon une signature devient un papier peint. Le tout en CSS, zéro octet
supplémentaire.

**Les questions, avec un visage.** Cinq questions posées à côté du portrait de
la personne qui y répond. Ce qui rend l'idée bonne n'est pas la liste, c'est le
visage : une réponse signée engage quelqu'un, une réponse anonyme est un texte
de plus. Un particulier qui commande un escalier se pose toujours les mêmes
cinq questions avant d'appeler, et il les pose au téléphone quand la page ne
les traite pas. Chaque question traitée là est un appel qui devient un devis au
lieu d'un renseignement.

Elles sont éditables depuis « Textes du site », onglet Questions, et suivent la
règle du reste : vidées, les questions livrées reviennent.

> ⚠️ **Le balisage évident était le mauvais, et la porte l'a dit.** La première
> version enveloppait chaque question dans une liste de définitions,
> `<dl>` / `<dt>` / `<dd>`. C'est invalide : un `<dl>` n'accepte que des
> `<div>`, des `<dt>` et des `<dd>`, et le `<details>` glissé entre les deux
> casse le groupe. L'accessibilité de la page Contact est tombée de **100 à
> 92**, et `pnpm audit:lh` a refusé de passer. `<details>` et `<summary>`
> portent déjà la relation question-réponse, et le navigateur l'annonce sans
> qu'on ait à la redire.

Le texte des réponses reste dans le document même replié, puisque l'ouverture
est native : un moteur de recherche le lit, ce qu'un accordéon en JavaScript
lui refuserait.

### Sécurité du back-office

Cette offre se vend en partie contre WordPress, donc la question mérite des
chiffres et des requêtes plutôt qu'une déclaration d'intention.

**La surface d'attaque, d'abord.** WordPress est vulnérable moins par son
cœur que par ce qu'on lui greffe : les rapports d'incidents publics attribuent
année après année la très grande majorité des failles aux extensions et aux
thèmes, pas au noyau. Ici il n'y a **aucun système d'extensions**. Ce qui
tourne, c'est ce que ce dépôt contient, et rien ne s'installe depuis une
interface d'administration. Une faille dans un composant tiers demande une
montée de version relue et une reconstruction d'image, jamais un clic.

**Ce qui a été vérifié sur la pile en marche**, sans session :

| Requête | Réponse |
|---|---|
| `GET /api/chantiers` | 200, et c'est voulu : le site public en vit |
| `GET /api/utilisateurs` | **403** |
| `POST /api/chantiers` | **403** |
| `DELETE /api/chantiers/1` | **403** |
| `POST /api/photos` (envoi de fichier) | **403** |
| `POST /api/utilisateurs` (inscription) | **403** |

Aucune inscription n'est ouverte : le compte est créé au démarrage, et en
créer un second demande déjà d'être connecté.

**Le mot de passe est protégé contre la force brute**, et c'est mesuré : dix
tentatives erronées d'affilée, puis une tentative avec le bon mot de passe,
qui est refusée par `This user is locked due to having too many failed login
attempts`. Payload verrouille après cinq échecs, pour dix minutes.

> ⚠️ **La contrepartie de ce verrouillage.** N'importe qui connaissant
> l'adresse électronique du compte peut le bloquer dix minutes en envoyant
> cinq mauvais mots de passe. Sur un chantier, ça veut dire ne pas pouvoir
> publier. C'est le bon compromis, et il faut le connaître.

**Les écritures sont limitées par adresse**, et c'est le complément de ce
verrouillage : celui qui essaie une adresse électronique après l'autre ne
verrouille jamais rien, et n'est visible que par son débit. Payload 2 offrait
un réglage `rateLimit` ; Payload 3 vit dans les routes de Next et ne l'expose
plus, donc la limite est posée dans `middleware.ts`, devant l'API, avant que la
requête ne coûte une lecture de base ou une écriture de disque.

| Chemin | Limite | Ce qu'elle empêche |
|---|---|---|
| `POST /api/photos` | 40 par 10 min | Un compte compromis qui remplit le disque |
| `POST /api/utilisateurs/forgot-password` | **3 par heure** | Inonder la boîte de l'atelier de messages que **nous** envoyons |
| `login` et `reset-password` | 10 par 10 min | Essayer les adresses une par une |
| Le reste des écritures | 60 par 10 min | |

Les lectures ne sont jamais limitées : une fiche de chantier tire une dizaine
de fichiers, et un moteur de recherche qui parcourt le site en tire des
centaines en quelques secondes. Les brider reviendrait à se déréférencer
soi-même pour se protéger d'un risque qui n'écrit rien.

Les chiffres viennent de l'usage décrit dans le devis, quatre à cinq chantiers
par mois et cinq photos chacun : quarante photos par dix minutes, c'est huit
chantiers d'affilée. Une limite qu'un chef d'atelier peut atteindre un jour de
rattrapage serait pire que pas de limite du tout, parce qu'elle se
manifesterait le seul jour où il publie beaucoup, et qu'il en conclurait que
l'outil est cassé.

> ⚠️ **Deux garde-fous rendent cette limite sûre, et elle ne vaut rien sans
> eux.** L'adresse est lue dans `X-Forwarded-For`, et Caddy **remplace** cet
> en-tête au lieu d'y ajouter sa valeur (`header_up X-Forwarded-For
> {remote_host}`) : ce qu'un client prétendrait n'arrive jamais jusqu'à
> l'application. Et le port de l'application n'est publié nulle part, Caddy est
> la seule entrée. Exposez l'application directement, ou mettez devant elle un
> proxy qui se contente d'ajouter sa valeur derrière celle du client, et la
> limite se contourne en changeant un en-tête.

Le compteur vit dans la mémoire du processus. Aucune dépendance, aucun Redis à
faire tourner ; en échange, un redémarrage remet les compteurs à zéro, ce qui
est sans conséquence puisque le redémarrage n'est pas à la main de qui attaque,
et la pile ne tourne qu'en un seul exemplaire. Le jour où elle en tournerait
plusieurs, cette mémoire devrait devenir commune, et c'est la seule ligne à
changer.

**Éprouvé sur la pile en marche** : quarante photos acceptées, la quarante et
unième refusée en **429** avec `Retry-After: 567` et le message « Trop de
tentatives depuis cet appareil. Réessayez dans 10 minutes. », pendant qu'une
autre adresse continuait de recevoir 201. Les quarante et une photos envoyées
pour l'occasion ont été retirées par `pnpm photos:purger`, ce qui a éprouvé la
purge au passage.

**Une faille a été trouvée en écrivant cette section**, et elle est corrigée.
Le masquage d'un chantier n'était écrit que dans la requête des pages
publiques. Le site obéissait, l'API ne savait rien :

```
GET /api/chantiers/4                          → le chantier masqué, entier
GET /api/chantiers?where[masque][equals]=true → la liste des masqués
```

Autrement dit, « masquer » retirait la page et laissait la donnée publique,
alors que le guide remis au client promet l'inverse et que le cas d'usage
principal est un client qui demande à ne pas apparaître. La règle est
maintenant portée par le contrôle d'accès de la collection, qui rend une
clause `where` plutôt qu'un booléen : elle vaut pour REST, pour GraphQL et
pour tout ce qui sera branché plus tard.

**Le reste de ce qui protège la pile, et ce que ça coûte :**

| Mesure | Contrepartie assumée |
|---|---|
| Session en cookie `httpOnly`, `SameSite=Lax`, `secure` en production | Un cookie `Lax` bloque l'envoi sur une requête inter-site, ce qui couvre l'essentiel du risque de requête forgée. Aucun jeton n'est lisible par du JavaScript |
| **Aucun envoi de SVG** : la liste des types acceptés se limite à JPEG, PNG, WebP et AVIF | Un SVG est un document qui peut porter du script, et un envoi de SVG sur un site est une injection de script stockée. Le refuser coûte un format que personne ne photographie |
| Le conteneur tourne sous un compte sans privilège | |
| PostgreSQL **ne publie aucun port** | Pour l'interroger, il faut passer par `docker compose exec` |
| Le site n'écoute que sur `127.0.0.1` | Il faut une surcouche explicite pour l'ouvrir au réseau local |
| **Session de trente jours** | Un téléphone déverrouillé qui traîne peut publier. Le pire cas est une photo de trop, retirable en deux gestes, et aucune donnée client ne vit ici |
| `/admin` est accessible publiquement | C'est une page de connexion, protégée par le verrouillage ci-dessus. La cacher derrière une autre adresse ne serait pas de la sécurité |

**Ce qui reste ouvert, et qu'il faut savoir :**

- ~~Les fichiers d'un chantier masqué restent servis.~~ **Fermé.** Payload
  applique le contrôle d'accès de la collection sur sa route de fichiers,
  dérivées comprises, et sait combiner une clause `where`. La photo porte donc
  son propre état, recopié depuis son chantier par
  `lib/visibilite-photos.ts`. Vérifié : un inconnu reçoit **403 sur les trois
  tailles** d'une photo de chantier masqué, un utilisateur connecté reçoit 200,
  et tout revient à 200 au démasquage. C'est une dénormalisation, avec ce
  qu'elle coûte : la valeur est juste tant que les hooks la tiennent, et une
  photo partagée entre un chantier visible et un chantier masqué se résout au
  dernier écrit.
- **`sharp` interprète des fichiers venus de l'extérieur.** C'est le composant
  le plus exposé de la pile, comme l'est n'importe quel décodeur d'images. Il
  est à jour, et c'est une raison de plus de suivre ses montées de version.
- ~~Aucune limite de débit sur les envois de photos.~~ **Fermée**, par adresse
  et par chemin, avec les chiffres et l'épreuve ci-dessus.
- ~~Le changement de mot de passe ne redemande plus l'ancien.~~ **Fermé.** La
  règle est portée par un crochet `beforeChange` de la collection, donc elle
  vaut pour l'API autant que pour l'écran : un formulaire seul se contournerait
  par une requête, et la session suffit à en émettre une. L'écran de compte de
  Payload est remplacé par le nôtre, qui demande les trois champs.
- **Pas de deuxième facteur.** Sur un outil manipulé au pouce sur un chantier,
  il serait abandonné en une semaine. C'est un arbitrage, pas un oubli.

### Sur le réseau

**Rien ne sort.** Il n'y a pas d'appel à une API tierce, pas de police
distante, pas de mesure d'audience, pas de service de stockage. Les deux
conteneurs se parlent sur le réseau que Compose crée, et **la base ne publie
aucun port** : elle n'est joignable que depuis l'application.

Le site publie son port sur `127.0.0.1` uniquement. Publié sur `0.0.0.0`, il
serait accessible depuis tout le réseau local dès le premier essai, ce qui
n'est jamais ce qu'on veut d'une démonstration lancée sur un portable.

---

## Les pièges rencontrés, et ce qu'ils ont appris

Ces quatre-là ont été trouvés par la construction de l'image et par un envoi
de photo réel. **Aucun n'était visible en développement sur la machine**, ce
qui est précisément la raison pour laquelle le conteneur fait autorité.

**1. Payload ne crée pas les tables en production.** En développement,
l'adaptateur PostgreSQL aligne les tables sur les collections à chaque
démarrage, et tout paraît fonctionner. Le code qui décide est explicite :

```js
if (process.env.NODE_ENV !== 'production' && ... && this.push !== false)
```

Dans l'image, `NODE_ENV` vaut `production` : aucune table n'était créée et
l'amorçage échouait sur `relation "utilisateurs" does not exist`, code
PostgreSQL `42P01`. La correction est le chemin prévu pour ça, `prodMigrations`,
que l'adaptateur exécute tout seul à la connexion. Les migrations sont
**importées** et non lues sur le disque : le suivi de fichiers de Next embarque
ce qui est importé, et un dossier consulté à l'exécution ne serait pas dans
l'image autonome.

**2. Une variable d'environnement vide n'est pas une variable absente.**
Compose transmet `COMPTE_COURRIEL: ""` quand la variable n'est pas renseignée,
ce qui est le cas par défaut. `process.env.COMPTE_COURRIEL ?? valeurParDefaut`
laisse donc passer la chaîne vide, et l'amorçage échouait en 400 sur une
validation d'adresse. Le plus désagréable est que le site répondait quand même,
sans aucun compte pour publier. `||` et non `??`, ici.

**3. Les identifiants de PostgreSQL sont des entiers.** Les faire circuler en
chaînes fonctionne avec l'adaptateur MongoDB et casse ici. Le typage généré
par Payload l'a attrapé à la compilation, ce qui est l'argument pour lequel il
existe.

**4. pnpm 10 refuse d'exécuter les scripts d'installation.** `sharp` en fait
partie, et le message passe pour un avertissement anodin. Sur cette machine,
les binaires précompilés ont sauvé la mise ; sur une autre, le premier envoi
de photo aurait échoué sans que rien n'ait signalé quoi que ce soit. D'où le
champ `pnpm.onlyBuiltDependencies` dans `package.json`, et le `libc6-compat`
du `Dockerfile` : sharp est lié à la glibc et Alpine tourne sur musl.

Un cinquième mérite d'être noté, même s'il ne vient pas de ce projet :
**`revalidateTag` prend deux arguments depuis Next 16**. Le second est un
profil de durée. `max` expire tout ce qui porte l'étiquette, ce qui est le
comportement voulu quand une publication vient de rendre l'ancienne réponse
fausse.

---

## Ce que ça ne fait pas

- **Aucune file d'attente hors ligne.** Le formulaire détecte la perte de
  réseau et le dit, la saisie est conservée, mais un envoi ne reprend pas tout
  seul dans un travailleur de service. C'est faisable et ça n'a pas été fait :
  la reprise manuelle par photo couvre le cas réel, qui est un réseau faible
  plutôt qu'un réseau absent.
- ~~Les photos envoyées puis abandonnées restent sur le disque.~~ **Fait.**
  `pnpm photos:purger` liste, `--supprimer` efface, fichiers et tailles
  dérivées compris.

  Le point qui compte n'est pas la détection, c'est le **délai de garde**.
  L'écran de publication envoie chaque photo dès qu'elle est choisie, donc une
  photo vieille de trente secondes est une orpheline au sens strict, et c'est
  celle d'un gérant en train d'écrire ses deux lignes. Rien de plus jeune que
  vingt-quatre heures n'est touché.

  Éprouvé : deux orphelines créées, protégées par la garde, puis supprimées
  avec `--heures 0`, et zéro fichier orphelin restant sur le volume.
- **Les sauvegardes ne sont pas planifiées ici**, mais les deux scripts
  existent et ont été éprouvés :
  ```bash
  sh scripts/sauvegarder.sh /mnt/sauvegarde
  JE_SAIS_CE_QUE_JE_FAIS=oui sh scripts/restaurer.sh <dump> <archive>
  ```
  Ils sauvegardent **la base et le volume des photos**, jamais l'un sans
  l'autre : un dump seul restaure un site plein de chantiers dont les images
  ont disparu. La planification se pose chez le client, et
  [`LIVRAISON.md`](LIVRAISON.md) dit où.
- **Pas de TLS, pas de nom de domaine.** Sur le serveur du client, Caddy est
  devant et s'en charge. Ici, ce serait un conteneur de plus pour rien.
- **Pas de redimensionnement au recadrage**, pas de réordonnancement des
  photos, pas de brouillon partagé entre deux téléphones. Chacune de ces
  fonctionnalités ajoute un geste à l'écran qui n'en compte qu'un.
- ~~Aucun envoi de courrier électronique.~~ **Fait.** Le site envoie un seul
  message, le lien pour retrouver un mot de passe oublié, et c'est le seul
  qu'il ait à envoyer : il n'y a ni infolettre ni formulaire de contact.

  Aucun service tiers : un serveur SMTP ordinaire, celui de la boîte
  professionnelle du client. Dans la démonstration, **Mailpit** attrape tout et
  rien ne quitte la machine, ce qui rend le dépôt sûr à cloner et le parcours
  visible plutôt que raconté. Demandez un lien depuis `/mot-de-passe-oublie`,
  puis ouvrez **http://localhost:8026** et lisez le message tel que le client
  le recevra.

  Le lien pointe vers un écran à nous. Par défaut Payload envoie vers
  `/admin/reset`, c'est-à-dire vers le back-office technique : un menuisier
  qui a oublié son mot de passe atterrirait sur l'écran le moins fait pour
  lui, en tapant sur un téléphone.

---

## Modifier le modèle

Ajouter un champ à un chantier, c'est trois étapes, et la deuxième est celle
qu'on oublie :

```bash
# 1. modifier collections/Chantiers.ts
docker compose -f compose.yaml -f compose.dev.yaml up -d base
DATABASE_URL="postgres://menuiserie:menuiserie@127.0.0.1:5433/menuiserie" \
  pnpm payload migrate:create ajout-du-champ    # 2.
docker compose build site && docker compose up -d   # 3.
```

`compose.dev.yaml` publie PostgreSQL sur le port 5433 de la machine. C'est le
seul usage de ce fichier, et il n'a rien à faire en production.

Les textes, eux, ne demandent aucune migration : ils sont tous dans
`content/fr/`. Aucun composant de ce dépôt ne contient de mot affiché à
l'écran.

---

## Les tests

```bash
pnpm test              # unitaires : fonctions pures, sans base, en 300 ms
docker compose up -d
pnpm test:integration  # contre la pile qui tourne
pnpm mesure:mobile     # les écrans à 390 px, mesurés et photographiés
```

**Le coureur de tests de Node**, pas Vitest ni Jest. La règle de dépendance de
ce dépôt demande d'abord si Node 22 fournit la chose : il fournit `node:test`,
`node:assert`, et il exécute le TypeScript avec `--experimental-strip-types`.
Deux paquets et leurs arbres en moins.

**Les tests d'intégration n'importent aucune source.** Ils parlent au conteneur
par HTTP, comme le fera un visiteur ou un attaquant, et c'est ce qui les rend
utiles : le défaut le plus grave qu'ait produit ce projet, un chantier masqué
que l'API servait en entier à un inconnu, était **invisible à tout test qui
aurait importé le code**. La fonction de lecture des pages faisait son travail ;
c'est le contrôle d'accès de la collection qui manquait.

Ce qu'ils couvrent, dans l'ordre de ce qui coûterait le plus cher à casser :

| Ce qui est vérifié | Pourquoi ce test existe |
|---|---|
| Écritures refusées sans session, comptes illisibles | La porte du dépôt |
| Un chantier masqué sort de la liste, de sa fiche, et d'un filtre `where` | Une faille réelle, trouvée en écrivant la section sécurité |
| Un chantier masqué reste visible à qui est connecté | Sans quoi on ne peut plus le remettre en ligne |
| Chaque page publique répond, avec une description | Le SEO se perd en silence |
| Aucun `srcset` n'offre le fichier d'origine | 309 ko servis pour afficher 1600 px |
| Les photos portent un cache d'un an | 270 ko rechargés à chaque visite |
| Les écrans de l'atelier redirigent et portent un `noindex` | |
| Un texte saisi s'affiche, et son effacement rétablit l'original | La règle qui donne au client son annulation |
| Le lien de mot de passe part, mène à notre écran, ouvre la session, et ne ressert pas | Un jeton réutilisable laisse une porte ouverte dans toute boîte où le message traîne |
| La onzième connexion ratée est refusée en 429, sans punir les voisins ni les lectures | Une limite qui déborde met le site hors service pour le client lui-même |
| Une image de page choisie s'affiche, préchargement compris, et son retrait rétablit l'image livrée | La règle « vider rétablit » ne vaut que si elle vaut aussi pour les images |
| Une image de page n'est jamais vue comme une photo orpheline | Sinon la purge hebdomadaire efface l'accueil du client un dimanche à 3 h 30 |

**Ces tests ont été éprouvés en remettant la faille.** Le contrôle d'accès a été
rétabli à `read: () => true`, l'image reconstruite, et trois tests sont passés au
rouge : celui de la liste, celui de la fiche par identifiant, celui du filtre.
Un test qui ne peut pas échouer ne prouve rien.

Ils remettent la base dans l'état où ils l'ont trouvée. Un test qui laisse un
chantier masqué casse la démonstration pour le suivant.

**Chaque exécution se présente sous une adresse à elle**, tirée de la plage de
documentation `2001:db8::/32` et posée dans `X-Forwarded-For`, là où Caddy pose
la vraie. Sans ça, deux passages d'affilée useraient le même compteur de débit
et le troisième échouerait pour une raison sans rapport avec ce qu'il éprouve.
Le test qui sature une adresse en prend une autre, ce qui lui permet de la
bloquer sans bloquer le reste du fichier.

### La mesure sur téléphone

`pnpm mesure:mobile` ouvre Chrome à **390 px**, ouvre une session, parcourt les
écrans, mesure et photographie. Les captures vont dans `docs/mobile/`.

Il existe parce que la promesse « utilisable depuis un chantier » se vérifiait
à l'œil, en rétrécissant une fenêtre, ce qui ne dit ni la largeur réelle du
contenu ni la taille des cibles au doigt. Ce qu'il a trouvé au premier
passage : sur la liste des chantiers, **vingt-sept cibles sur vingt-huit sous
les 44 px**, la plus petite à 16 px, et c'était la case à cocher, c'est-à-dire
le seul chemin vers l'édition.

Une seule mesure est tenue comme une porte, le débordement horizontal : le
compte de cibles trop petites restera toujours élevé, parce que les flèches de
tri de Payload et les liens de texte en font partie, et les repeindre
reviendrait à réécrire son interface.

**Ce qui n'est pas testé** : le trajet d'une photo depuis le navigateur, qui
demande un vrai moteur de rendu et un vrai fichier. C'est la vérification
manuelle décrite plus haut, en viewport mobile, et elle reste le seul moyen de
prouver le geste central.

---

## Développer

```bash
docker compose -f compose.yaml -f compose.dev.yaml up -d base
cp .env.example .env        # renseignez DATABASE_URL sur 127.0.0.1:5433
pnpm install
pnpm dev
```

Les portes à passer avant de committer :

```bash
pnpm typecheck    # TypeScript strict, sans `any`
pnpm lint
pnpm build
docker compose build   # celle qui compte
```

**Un `pnpm build` vert ne prouve rien sur l'image.** Trois des quatre pièges
ci-dessus passaient les trois premières commandes.

---

## Mettre le site en ligne chez un client

Toute la procédure est dans [`LIVRAISON.md`](LIVRAISON.md) : la pile de
production avec Caddy devant, le TLS, les secrets, la création du compte, les
sauvegardes, la formation d'une heure, et ce que le client reçoit.

```bash
docker compose -f compose.yaml -f compose.production.yaml up -d
```

Elle a été **répétée en entier** sur cette machine, avec le TLS interne de
Caddy sur `localhost` : certificat obtenu, redirection HTTP en 308, cinq
en-têtes de sécurité posés, application injoignable autrement que par le
proxy, aucun contenu de démonstration livré, écritures anonymes en 403. Et la
restauration éprouvée pour de bon : quatre chantiers, un supprimé, restauration,
quatre chantiers de nouveau, suite d'intégration au vert derrière.

La répétition a trouvé un défaut que la relecture n'avait pas vu. La mention
« entreprise fictive » du pied de page était figée dans le contenu et serait
donc partie chez le client, dont l'entreprise n'a rien de fictif. Elle dépend
maintenant de `SITE_DEMONSTRATION`, que la pile de production met à `non`, et
c'est la vérification écrite dans `LIVRAISON.md` qui l'a fait tomber.

---


## Dépannage

**Le site répond mais il n'y a aucun chantier.** Regardez l'amorçage :

```bash
docker compose logs site | grep -i amor
```

S'il ne dit rien, la base contenait déjà un compte : l'amorçage ne se produit
qu'une fois, et le repère est l'existence d'un compte. Pour repartir de zéro,
voir plus bas.

**`password authentication failed for user "menuiserie"`.** Vous avez changé
un identifiant PostgreSQL après le premier démarrage. Ces trois valeurs ne
sont lues qu'à la création du volume. Soit vous remettez les anciennes, soit
vous détruisez le volume.

**`relation "..." does not exist`.** Une collection a été modifiée sans
migration. Voir « Modifier le modèle ».

**Une photo reste bloquée sur « Réduction ».** Le navigateur n'a pas su
décoder le fichier. Le cas connu est un HEIC transmis tel quel : un iPhone
convertit normalement en JPEG au moment de l'envoi, et ne le fait pas si le
fichier arrive par un partage depuis une autre application. Reprenez la photo
depuis l'appareil photo du formulaire.

**Le site ne se met pas à jour après une publication.** Vérifiez que la
publication a bien abouti, l'écran le dit. Si oui, `docker compose restart
site` vide tous les caches, et c'est un signalement de bug plutôt qu'une
solution.

**Repartir de zéro.** `docker compose down -v` supprime **toutes** les
données, chantiers et photos compris, et le prochain démarrage réamorce le jeu
d'exemple. Sans le `-v`, tout est conservé.

---

## Ce qu'il faut changer avant une vraie mise en ligne

Dans l'ordre, et aucun n'est facultatif :

1. `PAYLOAD_SECRET`, généré avec `openssl rand -hex 32`.
2. Le mot de passe du compte, qui est écrit dans ce fichier.
3. Les identifiants PostgreSQL, **avant** le premier démarrage.
4. `AMORCAGE=non`, pour ne pas publier quatre chantiers fictifs.
5. Caddy devant, pour le TLS. Le site ne doit jamais voir le port 443.
6. Les deux sauvegardes, la base et le volume des photos.

---

## Licence

Payload est distribué sous licence MIT, PostgreSQL sous licence PostgreSQL,
Next.js sous licence MIT. Rien ici ne dépend d'un abonnement ni d'un service
que je contrôle. Le code de ce dépôt est réutilisable librement.
