import path from "node:path";
import { fileURLToPath } from "node:url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Chantiers } from "./collections/Chantiers";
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
     * Payload crée et fait évoluer les tables au démarrage. C'est le mode
     * confortable, et il a un défaut qu'il faut connaître : sur une base qui
     * porte de vraies données, un changement de schéma s'applique sans qu'on
     * ait relu ce qu'il fait. Pour ce dépôt, dont la base se recrée en une
     * commande, c'est le bon compromis. Sur une installation vivante, on passe
     * en migrations versionnées.
     */
    push: true,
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
