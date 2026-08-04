import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

/**
 * Fabrique les images du jeu d'exemple.
 *
 * Ce ne sont pas des photographies, et elles ne cherchent pas à en avoir
 * l'air. Un dépôt public qui présenterait des photos trouvées ailleurs comme
 * le travail d'un atelier ferait exactement ce que cette démonstration
 * reproche aux sites de ses concurrents. Chaque image porte donc écrit ce
 * qu'elle remplace, et le premier lancement montre un site peuplé plutôt
 * qu'une page vide.
 *
 * Pour les remplacer par de vraies photos : déposez vos fichiers dans
 * `exemple/photos/` en gardant les mêmes noms, ou publiez-les simplement
 * depuis l'écran de publication, qui est le geste que ce dépôt démontre.
 */

const ici = path.dirname(fileURLToPath(import.meta.url));
const dossier = path.resolve(ici, "../exemple/photos");

const LARGEUR = 1600;
const HAUTEUR = 1200;

/** Teintes de bois, du plus clair au plus sombre. */
const teintes = [
  ["#d8c3a5", "#a1846a"],
  ["#c9b28f", "#8a6a4a"],
  ["#e0d2bd", "#b39371"],
  ["#bfa07a", "#7d5f42"],
];

const planches = [
  { fichier: "escalier-1", legende: "Escalier en chêne", detail: "vue d'ensemble" },
  { fichier: "escalier-2", legende: "Escalier en chêne", detail: "limon central" },
  { fichier: "escalier-3", legende: "Escalier en chêne", detail: "garde-corps" },
  { fichier: "fenetres-1", legende: "Fenêtres bois-aluminium", detail: "façade sud" },
  { fichier: "fenetres-2", legende: "Fenêtres bois-aluminium", detail: "détail dormant" },
  { fichier: "fenetres-3", legende: "Fenêtres bois-aluminium", detail: "pose terminée" },
  { fichier: "cuisine-1", legende: "Agencement de cuisine", detail: "îlot central" },
  { fichier: "cuisine-2", legende: "Agencement de cuisine", detail: "façades frêne" },
  { fichier: "cuisine-3", legende: "Agencement de cuisine", detail: "plan de travail" },
  { fichier: "cuisine-4", legende: "Agencement de cuisine", detail: "rangements hauts" },
  { fichier: "terrasse-1", legende: "Terrasse et garde-corps", detail: "platelage" },
  { fichier: "terrasse-2", legende: "Terrasse et garde-corps", detail: "garde-corps" },
  { fichier: "terrasse-3", legende: "Terrasse et garde-corps", detail: "vue du jardin" },
];

function echapper(texte) {
  return texte
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function planche(index, legende, detail) {
  const paire = teintes[index % teintes.length] ?? ["#d8c3a5", "#a1846a"];
  const [clair, fonce] = paire;

  // Des lattes verticales de largeur irrégulière : ça évoque un panneau de
  // bois sans prétendre être une photo.
  const lattes = [];
  let x = 0;
  let graine = index * 97 + 13;
  while (x < LARGEUR) {
    graine = (graine * 1103515245 + 12345) % 2147483648;
    const largeur = 70 + (graine % 90);
    const opacite = 0.06 + ((graine >> 8) % 12) / 100;
    lattes.push(
      `<rect x="${x}" y="0" width="${largeur - 3}" height="${HAUTEUR}" fill="#000" opacity="${opacite.toFixed(2)}"/>`,
    );
    x += largeur;
  }

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${LARGEUR}" height="${HAUTEUR}">
  <defs>
    <linearGradient id="fond" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${clair}"/>
      <stop offset="100%" stop-color="${fonce}"/>
    </linearGradient>
  </defs>
  <rect width="${LARGEUR}" height="${HAUTEUR}" fill="url(#fond)"/>
  ${lattes.join("\n  ")}
  <rect x="80" y="${HAUTEUR - 300}" width="${LARGEUR - 160}" height="200" fill="#1c1a17" opacity="0.82"/>
  <text x="120" y="${HAUTEUR - 220}" font-family="Helvetica, Arial, sans-serif" font-size="54" font-weight="600" fill="#faf8f5">${echapper(legende)}</text>
  <text x="120" y="${HAUTEUR - 160}" font-family="Helvetica, Arial, sans-serif" font-size="36" fill="#e3ddd4">${echapper(detail)}</text>
  <text x="120" y="${HAUTEUR - 115}" font-family="Helvetica, Arial, sans-serif" font-size="28" fill="#c9b28f">Image d'exemple, pas une photographie</text>
</svg>`);
}

await mkdir(dossier, { recursive: true });

for (const [index, { fichier, legende, detail }] of planches.entries()) {
  const image = await sharp(planche(index, legende, detail))
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  await writeFile(path.join(dossier, `${fichier}.jpg`), image);
  process.stdout.write(`${fichier}.jpg  ${Math.round(image.length / 1024)} ko\n`);
}

process.stdout.write(`\n${planches.length} images écrites dans exemple/photos\n`);
