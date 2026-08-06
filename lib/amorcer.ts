import path from "node:path";
import { fileURLToPath } from "node:url";

import { getPayload } from "payload";

import { chantiersExemple, compteExemple } from "../content/fr/exemple";
import config from "../payload.config";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const dossierExemple = path.resolve(dirname, "../exemple/photos");

/**
 * Remplit la base au tout premier démarrage.
 *
 * Un script d'amorçage séparé aurait été le réflexe. Il aurait fallu
 * l'exécuter avec un chargeur TypeScript, donc embarquer ce chargeur dans
 * l'image de production, où il ne sert qu'une fois. L'application, elle, sait
 * déjà lire sa propre configuration : elle amorce donc elle-même, au démarrage
 * de son serveur, et l'image reste ce qu'elle doit être.
 *
 * L'opération ne se produit qu'une fois. Le repère est l'existence d'un compte
 * plutôt qu'un fichier témoin : un volume de base restauré depuis une
 * sauvegarde emporte ses comptes avec lui, alors qu'un fichier témoin, non.
 */
export async function amorcerSiVide(): Promise<void> {
  const payload = await getPayload({ config });

  const comptes = await payload.count({ collection: "utilisateurs" });
  if (comptes.totalDocs > 0) return;

  /**
   * Le compte se crée toujours, le contenu de démonstration non.
   *
   * `AMORCAGE=non` coupait les deux, et la procédure de livraison proposait
   * alors de créer le premier compte par `docker compose exec site node -e`.
   * Cette commande **ne peut pas fonctionner** : l'image de production est une
   * sortie `standalone`, où Payload est empaqueté dans les fragments du
   * serveur Next et non installé dans `node_modules`. Éprouvée après coup, elle
   * rend « Cannot find module 'payload' ». Elle était écrite, jamais lancée.
   *
   * Séparer les deux règle le problème à la racine : chez un client,
   * `AMORCAGE=non` donne un site vide **avec** son compte, prêt à publier.
   */
  const contenuDeDemonstration = process.env.AMORCAGE !== "non";

  payload.logger.info(
    contenuDeDemonstration
      ? "Base vide : création du compte et des chantiers d'exemple."
      : "Base vide : création du compte, sans contenu de démonstration.",
  );

  await payload.create({
    collection: "utilisateurs",
    data: {
      /**
       * `||` et non `??`, et ce n'est pas un détail de style.
       *
       * Compose transmet `COMPTE_COURRIEL: ""` quand la variable n'est pas
       * renseignée, ce qui est le cas par défaut. Une chaîne vide n'est pas
       * nulle : `??` la laissait passer, et l'amorçage échouait sur une
       * validation d'adresse électronique, en 400, au démarrage du conteneur.
       * Le site répondait quand même, sans aucun compte pour publier.
       */
      email: process.env.COMPTE_COURRIEL || compteExemple.courriel,
      password: process.env.COMPTE_MOT_DE_PASSE || compteExemple.motDePasse,
      prenom: compteExemple.prenom,
    },
  });

  if (!contenuDeDemonstration) {
    payload.logger.info("Compte créé. Le site attend son premier chantier.");
    return;
  }

  for (const chantier of chantiersExemple) {
    const photos: number[] = [];

    for (const nom of chantier.photos) {
      const photo = await payload.create({
        collection: "photos",
        // `filePath` fait passer le fichier par le même chemin qu'un envoi
        // depuis le téléphone : sharp fabrique les trois tailles, et le jeu
        // d'exemple ne bénéficie d'aucun traitement de faveur.
        filePath: path.join(dossierExemple, `${nom}.jpg`),
        data: {},
      });
      // Les identifiants de PostgreSQL sont des entiers. Les transporter en
      // chaînes marchait avec l'adaptateur MongoDB et cassait ici, à la
      // compilation : c'est le genre de différence que le typage généré par
      // Payload attrape avant l'exécution.
      photos.push(Number(photo.id));
    }

    const publieLe = new Date();
    publieLe.setDate(publieLe.getDate() - chantier.ilYAJours);

    await payload.create({
      collection: "chantiers",
      data: {
        titre: chantier.titre,
        commune: chantier.commune,
        description: chantier.description,
        photos,
        publieLe: publieLe.toISOString(),
      },
    });
  }

  payload.logger.info(
    `Amorçage terminé : ${chantiersExemple.length} chantiers publiés.`,
  );
}
