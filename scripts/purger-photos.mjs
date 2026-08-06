/**
 * Purge les photos qu'aucun chantier ne référence.
 *
 *   node scripts/purger-photos.mjs                    # liste, ne supprime rien
 *   node scripts/purger-photos.mjs --supprimer        # supprime pour de bon
 *   node scripts/purger-photos.mjs --heures 48        # change le délai de garde
 *
 * Pourquoi il en existe : l'écran de publication envoie chaque photo **dès
 * qu'elle est choisie**, avant que le chantier existe. C'est ce qui rend
 * l'attente supportable sur une 4G de chantier, et c'est aussi ce qui produit
 * des orphelines : une saisie abandonnée, une photo retirée du formulaire, un
 * chantier supprimé, et le fichier reste sur le volume pour toujours.
 *
 * ⚠️ **Le délai de garde est la partie qui compte.** Une photo envoyée il y a
 * trente secondes est une orpheline au sens strict, et c'est celle d'un gérant
 * en train d'écrire ses deux lignes. La supprimer viderait son formulaire sous
 * ses doigts. Rien de plus jeune que vingt-quatre heures n'est touché, et ce
 * chiffre couvre largement le cas du brouillon repris le lendemain matin.
 *
 * Il parle à l'API par le réseau, comme les tests d'intégration, plutôt que
 * d'importer le code : il tourne alors contre le conteneur en marche, y compris
 * depuis une autre machine, et n'a besoin d'aucun chargeur TypeScript.
 *
 * À poser dans une tâche planifiée chez le client :
 *   30 3 * * 0 cd /srv/site && node scripts/purger-photos.mjs --supprimer
 */

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const COURRIEL = process.env.COMPTE_COURRIEL ?? "atelier@bois-du-doubs.invalid";
const MOT_DE_PASSE = process.env.COMPTE_MOT_DE_PASSE ?? "chantier2026";

const args = process.argv.slice(2);
const supprimer = args.includes("--supprimer");
const heuresIndex = args.indexOf("--heures");

/**
 * `Number.isFinite` plutôt que `||`, et ce n'est pas du zèle.
 *
 * `Number("0") || 24` vaut 24 : zéro est faux en JavaScript. `--heures 0`,
 * qui sert précisément à purger sans délai pour éprouver le script, était donc
 * silencieusement ramené à vingt-quatre heures. Trouvé en essayant, pas en
 * relisant, et c'est le même piège que celui des variables d'environnement
 * vides, pris par l'autre bout.
 */
const heuresDemandees = Number(args[heuresIndex + 1]);
const HEURES_DE_GARDE =
  heuresIndex >= 0 && Number.isFinite(heuresDemandees) && heuresDemandees >= 0
    ? heuresDemandees
    : 24;

const octets = (n) =>
  n < 1024 * 1024
    ? `${Math.round(n / 1024)} ko`
    : `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;

const connexion = await fetch(`${BASE}/api/utilisateurs/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: COURRIEL, password: MOT_DE_PASSE }),
});
const { token } = await connexion.json();
if (!token) {
  console.error("Connexion refusée. Vérifiez COMPTE_COURRIEL et COMPTE_MOT_DE_PASSE.");
  process.exit(1);
}
const entetes = { Authorization: `JWT ${token}`, "Content-Type": "application/json" };

/**
 * Les identifiants de toutes les photos rattachées à un chantier.
 *
 * Les chantiers sont lus **avec la session**, donc les masqués en font partie.
 * Sans ça, la purge supprimerait les photos de tout chantier retiré du site,
 * c'est-à-dire précisément celles qu'un client a demandé de mettre de côté
 * plutôt que d'effacer.
 */
async function photosUtilisees() {
  const utilisees = new Set();
  let page = 1;
  for (;;) {
    const reponse = await fetch(
      `${BASE}/api/chantiers?limit=100&depth=0&page=${page}`,
      { headers: entetes },
    );
    const donnees = await reponse.json();
    for (const chantier of donnees.docs ?? []) {
      for (const photo of chantier.photos ?? []) {
        utilisees.add(String(typeof photo === "object" ? photo?.id : photo));
      }
    }
    if (!donnees.hasNextPage) break;
    page += 1;
  }

  /**
   * Les images des pages comptent, elles aussi.
   *
   * Elles ne sont rattachées à aucun chantier : le mode avancé des textes les
   * pose sur le site lui-même. Sans cette lecture, la première purge
   * hebdomadaire effacerait l'image d'accueil que le client vient de choisir,
   * un dimanche à trois heures et demie du matin, sans que rien ne le dise.
   */
  const global = await (
    await fetch(`${BASE}/api/globals/textes?depth=0`, { headers: entetes })
  ).json();
  for (const champ of ["imageOuverture", "imageAtelierEtabli", "imageAtelierMains"]) {
    const valeur = global?.[champ];
    if (valeur === undefined || valeur === null) continue;
    utilisees.add(String(typeof valeur === "object" ? valeur.id : valeur));
  }

  return utilisees;
}

async function toutesLesPhotos() {
  const toutes = [];
  let page = 1;
  for (;;) {
    const reponse = await fetch(
      `${BASE}/api/photos?limit=100&depth=0&page=${page}`,
      { headers: entetes },
    );
    const donnees = await reponse.json();
    toutes.push(...(donnees.docs ?? []));
    if (!donnees.hasNextPage) break;
    page += 1;
  }
  return toutes;
}

const utilisees = await photosUtilisees();
const toutes = await toutesLesPhotos();
const limite = Date.now() - HEURES_DE_GARDE * 3600 * 1000;

const orphelines = toutes.filter((photo) => !utilisees.has(String(photo.id)));
const aSupprimer = orphelines.filter(
  (photo) => new Date(photo.createdAt).getTime() < limite,
);
const tropJeunes = orphelines.length - aSupprimer.length;

console.log(`${toutes.length} photos, dont ${utilisees.size} utilisées par un chantier ou par une page.`);
console.log(`${orphelines.length} orpheline(s), dont ${tropJeunes} sous le délai de garde de ${HEURES_DE_GARDE} h.`);

if (aSupprimer.length === 0) {
  console.log("\nRien à purger.");
  process.exit(0);
}

const poidsTotal = aSupprimer.reduce((somme, p) => somme + (p.filesize ?? 0), 0);
console.log(`\n${aSupprimer.length} à supprimer, ${octets(poidsTotal)} :`);
for (const photo of aSupprimer) {
  console.log(`  ${photo.filename}  ${octets(photo.filesize ?? 0)}  ${photo.createdAt?.slice(0, 10)}`);
}

if (!supprimer) {
  console.log("\nRien n'a été supprimé. Relancez avec --supprimer.");
  process.exit(0);
}

let faits = 0;
for (const photo of aSupprimer) {
  // Une par une plutôt qu'en lot : Payload efface le fichier et ses trois
  // tailles dérivées à chaque suppression, et un échec sur l'une ne doit pas
  // annuler les autres.
  const reponse = await fetch(`${BASE}/api/photos/${photo.id}`, {
    method: "DELETE",
    headers: entetes,
  });
  if (reponse.ok) faits += 1;
  else console.error(`  échec sur ${photo.filename} : ${reponse.status}`);
}

console.log(`\n${faits} photo(s) supprimée(s), fichiers et tailles dérivées compris.`);
