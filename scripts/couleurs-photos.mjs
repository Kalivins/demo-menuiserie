import sharp from "sharp";

/**
 * Rattrape la couleur moyenne des photos envoyées avant l'existence du champ.
 *
 *   docker compose up -d
 *   node scripts/couleurs-photos.mjs
 *
 * Le crochet de la collection calcule la couleur à l'envoi, ce qui ne dit rien
 * des photos déjà en base. Sans ce rattrapage, un site en ligne garderait ses
 * cadres neutres jusqu'à ce que chaque photo soit renvoyée à la main.
 *
 * Il passe par HTTP et non par le disque : les fichiers vivent dans un volume
 * Docker, que la machine qui lance ce script ne voit pas. La session sert deux
 * fois, d'ailleurs — sans elle, les photos d'un chantier masqué répondraient
 * 403, et ce sont des photos comme les autres.
 *
 * Sans effet sur une photo qui a déjà sa couleur : relançable sans risque.
 */

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const COURRIEL = process.env.COMPTE_COURRIEL || "atelier@bois-du-doubs.invalid";
const MOT_DE_PASSE = process.env.COMPTE_MOT_DE_PASSE || "chantier2026";

const connexion = await fetch(`${BASE}/api/utilisateurs/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: COURRIEL, password: MOT_DE_PASSE }),
});
if (!connexion.ok) {
  console.error(`Connexion refusée : ${connexion.status}`);
  process.exit(1);
}
const { token } = await connexion.json();
const entetes = { "Content-Type": "application/json", Authorization: `JWT ${token}` };

const reponse = await fetch(`${BASE}/api/photos?limit=500&depth=0`, { headers: entetes });
const { docs } = await reponse.json();

let faites = 0;
let sautees = 0;
let echecs = 0;

for (const photo of docs) {
  if (photo.couleur) { sautees += 1; continue; }
  if (!photo.url) { sautees += 1; continue; }

  try {
    const fichier = await fetch(`${BASE}${photo.url}`, {
      headers: { Authorization: `JWT ${token}` },
    });
    if (!fichier.ok) throw new Error(`GET ${fichier.status}`);
    const donnees = Buffer.from(await fichier.arrayBuffer());

    const { data } = await sharp(donnees)
      .resize(1, 1, { fit: "cover" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const hexa = `#${[data[0], data[1], data[2]]
      .map((c) => c.toString(16).padStart(2, "0"))
      .join("")}`;

    const maj = await fetch(`${BASE}/api/photos/${photo.id}`, {
      method: "PATCH",
      headers: entetes,
      body: JSON.stringify({ couleur: hexa }),
    });

    if (!maj.ok) throw new Error(`PATCH ${maj.status}`);
    console.log(`ok    ${photo.filename}  ${hexa}`);
    faites += 1;
  } catch (cause) {
    console.error(`ÉCHEC ${photo.filename} : ${cause.message}`);
    echecs += 1;
  }
}

console.log(`\n${faites} calculées, ${sautees} déjà faites ou sans fichier, ${echecs} en échec.`);
process.exit(echecs > 0 ? 1 : 0);
