import path from "node:path";
import { fileURLToPath } from "node:url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Chantiers } from "./collections/Chantiers";
import { migrations } from "./migrations";
import { Photos } from "./collections/Photos";
import { Utilisateurs } from "./collections/Utilisateurs";
import { entreprise } from "./content/fr/site";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Utilisateurs.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ` · ${entreprise.nom}`,
    },
  },

  collections: [Chantiers, Photos, Utilisateurs],

  /**
   * Aucun éditeur de texte riche n'est déclaré, et aucun n'est installé.
   *
   * Payload n'en réclame un que si une collection porte un champ `richText`.
   * Il n'y en a pas : la description d'un chantier fait deux lignes et se
   * saisit au pouce. Ce que ça évite : `@payloadcms/richtext-lexical` et ses
   * dépendances, soit une centaine de mégaoctets dans l'image finale pour un
   * champ que personne n'aurait utilisé.
   */

  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL ?? "" },
    /**
     * En développement, Payload aligne les tables sur les collections à chaque
     * démarrage. Confortable, et sans effet ici : l'adaptateur ignore ce
     * réglage dès que `NODE_ENV` vaut `production`.
     */
    push: true,

    /**
     * Et c'est par là que le schéma existe en production.
     *
     * Le piège a été trouvé par la construction du conteneur, jamais par un
     * lancement sur la machine. En développement, les tables apparaissaient
     * toutes seules et tout fonctionnait. Dans l'image, l'application démarrait
     * sur une base sans aucune table et l'amorçage échouait sur
     * `relation "utilisateurs" does not exist`, code PostgreSQL 42P01.
     *
     * Les migrations sont importées plutôt que lues sur le disque : le suivi
     * de fichiers de Next embarque ce qui est importé, et un dossier consulté
     * à l'exécution ne serait pas dans l'image autonome.
     *
     * Ce que ça impose, et le guide le dit : après toute modification d'une
     * collection, `pnpm payload migrate:create` avant de reconstruire. Une
     * migration oubliée se voit au démarrage suivant, sur une colonne absente.
     */
    prodMigrations: migrations,
  }),

  // sharp fabrique les tailles dérivées. Sans lui, Payload accepte les
  // fichiers et n'en tire aucune variante : le site servirait l'image de
  // 2000 px dans une vignette de 160.
  sharp,

  secret: process.env.PAYLOAD_SECRET ?? "",

  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },

  /**
   * Les identifiants de session voyagent en cookie sur le domaine du site.
   * Aucune origine tierce n'a besoin d'appeler cette API : le formulaire de
   * publication est servi par la même application.
   */
  cors: [],
  csrf: [],
});
