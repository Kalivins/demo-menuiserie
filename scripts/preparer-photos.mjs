import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

/**
 * Prépare les photos du jeu d'exemple.
 *
 * Les sources viennent de Wikimedia Commons, sous licence libre, et elles ont
 * un défaut commun : elles ont été prises par vingt personnes différentes, à
 * vingt endroits, avec vingt appareils. Posées telles quelles sur une même
 * page, elles se lisent comme une banque d'images, ce qui est exactement
 * l'effet qu'un site d'artisan doit éviter.
 *
 * Trois traitements les ramènent à une série unique :
 *
 * 1. Un recadrage serré, guidé par l'entropie de l'image. Il coupe le
 *    contexte qui trahit la source, un panneau de musée ou un bout de rue, et
 *    ne garde que la matière.
 * 2. Un étalonnage chaud et sombre, identique pour toutes. C'est ce qui fait
 *    le plus de travail : deux photos qui partagent une dominante et une
 *    densité se lisent comme prises le même jour.
 * 3. Un vignetage léger, qui referme le cadre et pose le sujet.
 *
 * Usage :
 *   node scripts/preparer-photos.mjs <dossier-des-sources>
 */

const ici = path.dirname(fileURLToPath(import.meta.url));
const SORTIE_CHANTIERS = path.resolve(ici, "../exemple/photos");
const SORTIE_SITE = path.resolve(ici, "../public/images");

const sources = process.argv[2];
if (!sources) {
  console.error("Usage : node scripts/preparer-photos.mjs <dossier-sources>");
  process.exit(2);
}

/** Bord long des photos de chantier. Voir `limites.bordLongPx`. */
const LARGE = 2000;

/**
 * Le vignetage.
 *
 * Un dégradé radial en surimpression `multiply` plutôt qu'un flou de bord :
 * il assombrit sans salir, et il coûte une composition au lieu d'une
 * convolution sur deux millions de pixels.
 */
function vignette(largeur, hauteur) {
  return Buffer.from(
    `<svg width="${largeur}" height="${hauteur}">
      <defs>
        <radialGradient id="v" cx="50%" cy="45%" r="78%">
          <stop offset="55%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#6b6055"/>
        </radialGradient>
      </defs>
      <rect width="${largeur}" height="${hauteur}" fill="url(#v)"/>
    </svg>`,
  );
}

async function traiter(source, destination, { largeur, hauteur, webp = false }) {
  const base = sharp(path.join(sources, source))
    .rotate()
    .resize(largeur, hauteur, { fit: "cover", position: sharp.strategy.entropy });

  const grade = base
    // Densité et saturation. `brightness` sous 1 pose la photo dans le sombre
    // du site au lieu de l'y coller de force en CSS, ce qui donnerait un gris
    // laiteux là où on veut du noyer. La saturation monte légèrement, parce
    // que l'assombrissement mange du chroma.
    .modulate({ brightness: 0.93, saturation: 1.06 })
    /**
     * Le réchauffement se fait canal par canal, jamais avec `tint()`.
     *
     * `sharp.tint()` passe l'image en niveaux de gris avant d'appliquer la
     * couleur : le premier essai est ressorti en sépia, tout le bois avait
     * perdu ses veines. Un gain par canal garde la couleur d'origine et se
     * contente de la pousser vers le chaud : le rouge monte, le bleu baisse,
     * et les noirs descendent d'un cran de plus dans le bleu que dans le
     * rouge, ce qui donne l'ombre chaude d'un atelier éclairé au tungstène.
     */
    .linear([1.06, 1.0, 0.93], [-6, -10, -16])
    .gamma(1.04);

  const pixels = await grade.png().toBuffer();

  const composee = sharp(pixels).composite([
    { input: vignette(largeur, hauteur), blend: "multiply" },
  ]);

  await (webp
    ? composee.webp({ quality: 74, effort: 5 })
    : composee.jpeg({ quality: 86, mozjpeg: true })
  ).toFile(destination);
}

/**
 * Le tri, et pourquoi il est sévère.
 *
 * Le vivier de départ comptait quarante-deux images. Onze sont ici. Les
 * autres montraient une façade à colombages, un panneau de musée, une
 * machine sous une bâche, ou un couloir vert qui refusait l'étalonnage. Une
 * série tient à son maillon le plus faible : une seule photo terne dans une
 * grille en tue quatre bonnes autour d'elle.
 *
 * Le chantier « terrasse » a disparu du jeu d'exemple pour cette raison. Rien
 * dans le vivier ne montrait une terrasse dont un menuisier serait fier.
 */
const chantiers = [
  ["escalier-01.jpg", "escalier-1"],
  ["escalier-02.jpg", "escalier-2"],
  ["escalier-03.jpg", "escalier-3"],
  ["porte-35.jpg", "porte-1"],
  ["porte-37.jpg", "porte-2"],
  ["cuisine-27.jpg", "porte-3"],
  ["fenetre-23.jpg", "fenetres-1"],
  ["fenetre-20.jpg", "fenetres-2"],
  ["cuisine-26.jpg", "agencement-1"],
  ["cuisine-25.jpg", "agencement-2"],
  ["cuisine-24.jpg", "agencement-3"],
];

/**
 * Les images du site lui-même : l'ouverture et la page atelier.
 *
 * Elles ne sont pas des chantiers et n'ont rien à faire dans la base. Elles
 * vivent dans `public/`, servies telles quelles, parce qu'elles font partie
 * du dessin du site et pas de son contenu.
 */
const duSite = [
  ["atelier-19.jpg", "ouverture", { largeur: 2400, hauteur: 1350 }],
  ["atelier-15.jpg", "atelier-mains", { largeur: 1600, hauteur: 1200 }],
  ["atelier-14.jpg", "atelier-etabli", { largeur: 1400, hauteur: 1750 }],
];

await mkdir(SORTIE_CHANTIERS, { recursive: true });
await mkdir(SORTIE_SITE, { recursive: true });

const { access, stat } = await import("node:fs/promises");

/**
 * Le poids se lit sur le disque, et non dans les métadonnées de sharp.
 *
 * `sharp(fichier).metadata().size` n'est pas renseigné pour une sortie WebP :
 * le script annonçait « 0 ko » sur chaque ligne, ce qui rend muet le seul
 * retour utile de cette commande.
 */
const poidsFichier = async (chemin) => Math.round((await stat(chemin)).size / 1024);
const presente = async (nom) => {
  try {
    await access(path.join(sources, nom));
    return true;
  } catch {
    return false;
  }
};

for (const [source, nom] of chantiers) {
  /**
   * Une source manquante est signalée et sautée, au lieu d'arrêter le script.
   *
   * Ce dossier est un vivier de travail, pas un contenu versionné : il vit
   * hors du dépôt et disparaît. Régénérer les seules images du site, parce
   * qu'on leur ajoute une largeur, ne doit pas obliger à retrouver les onze
   * photos de chantier qui, elles, n'ont pas bougé.
   */
  if (!(await presente(source))) {
    process.stdout.write(`chantier  ${nom.padEnd(14)} source absente, sautée
`);
    continue;
  }

  const destination = path.join(SORTIE_CHANTIERS, `${nom}.jpg`);
  await traiter(source, destination, { largeur: LARGE, hauteur: 1500 });
  const { size } = await sharp(destination).metadata();
  process.stdout.write(`chantier  ${nom.padEnd(14)} ${Math.round((size ?? 0) / 1024)} ko\n`);
}

/**
 * Les images du site sortent en WebP et en trois largeurs.
 *
 * La première version en écrivait une seule, en JPEG, à sa largeur maximale.
 * Lighthouse a chiffré la facture : **198 Ko de trop sur l'accueil** et un
 * plus grand rendu de contenu à 3,9 secondes, sur un téléphone bridé qui
 * téléchargeait une image de 2400 px pour un écran de 390. Les photos de
 * chantier avaient leur `srcset` depuis le début, fabriqué par Payload à
 * l'envoi ; les images du site, elles, ne passent pas par Payload et n'avaient
 * rien.
 *
 * **Les paliers intermédiaires viennent d'une mesure, pas d'une intuition.**
 * Les cadres réels ont été relevés à neuf largeurs d'écran, dans un navigateur
 * : sur un téléphone, une image de la page atelier occupe `100vw` moins les
 * 40 px de marge, soit 372 px sur l'appareil que simule Lighthouse. À densité
 * 1,75 il lui faut donc 651 px, et à densité 2, 700 px. Les besoins réels se
 * groupent autour de 650-800 et de 1050-1170, d'où 800 et 1280.
 *
 * Sans le palier de 800, ces téléphones prenaient la variante de 960 et
 * téléchargeaient un tiers de pixels de trop. Un palier coûte un fichier de
 * plus par image sur le disque, et il se rend au premier visiteur venu.
 *
 * ⚠️ **La qualité, elle, n'est pas un levier ici, et c'est mesuré.** De 64 à
 * 74, `atelier-etabli` en 960 px passe de 76 à 86 Ko : dix points de qualité
 * pour dix pour cent de poids, sur une scène d'atelier pleine de textures.
 * Descendre à 70 aurait rapporté 4 Ko et abîmé la seule grande image de la
 * page. Le levier est la largeur servie, pas la compression.
 */
const LARGEURS_SITE = [640, 800, 960, 1280, 1600, 2400];

for (const [source, nom, taille] of duSite) {
  if (!(await presente(source))) {
    process.stdout.write(`site      ${nom.padEnd(16)} source absente, sautée
`);
    continue;
  }

  const rapport = taille.hauteur / taille.largeur;
  const rendus = [];

  for (const largeur of LARGEURS_SITE) {
    if (largeur > taille.largeur) continue;
    const destination = path.join(SORTIE_SITE, `${nom}-${largeur}.webp`);
    await traiter(source, destination, {
      largeur,
      hauteur: Math.round(largeur * rapport),
      webp: true,
    });
    rendus.push(`${largeur}px ${await poidsFichier(destination)} ko`);
  }

  process.stdout.write(`site      ${nom.padEnd(16)} ${rendus.join("  ")}\n`);
}

/** Le crédit de chaque image, écrit à partir du manifeste de collecte. */
try {
  const manifeste = JSON.parse(
    await readFile(path.join(sources, "manifeste.json"), "utf8"),
  );
  const parNom = new Map(manifeste.map((entree) => [entree.nom, entree]));
  const lignes = [...chantiers, ...duSite.map(([s, n]) => [s, n])].map(
    ([source, nom]) => {
      const entree = parNom.get(source);
      if (!entree) return `| ${nom} | source inconnue | | |`;
      return `| \`${nom}.jpg\` | ${entree.licence} | ${entree.auteur || "non précisé"} | [${entree.titre}](${entree.page}) |`;
    },
  );
  await writeFile(
    path.resolve(ici, "../exemple/PHOTOS.md"),
    `# Crédits des photos d'exemple\n\n` +
      `Toutes viennent de Wikimedia Commons, sous licence libre. Elles ont été\n` +
      `recadrées et étalonnées par \`scripts/preparer-photos.mjs\`, ce qui en fait\n` +
      `des œuvres dérivées : les licences à partage identique s'appliquent donc\n` +
      `aux versions présentes dans \`exemple/photos/\` et \`public/images/\`.\n\n` +
      `Elles illustrent une menuiserie **fictive**. Aucune ne montre le travail\n` +
      `de l'atelier décrit sur le site, et le site le dit sur chacune de ses\n` +
      `pages.\n\n` +
      `| Fichier | Licence | Auteur | Source |\n|---|---|---|---|\n` +
      lignes.join("\n") +
      "\n",
    "utf8",
  );
  process.stdout.write("\nexemple/PHOTOS.md écrit\n");
} catch (cause) {
  process.stdout.write(`\n(crédits non écrits : ${cause.message})\n`);
}
