import path from "node:path";
import { fileURLToPath } from "node:url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { fr } from "@payloadcms/translations/languages/fr";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Chantiers } from "./collections/Chantiers";
import { migrations } from "./migrations";
import { Photos } from "./collections/Photos";
import { Utilisateurs } from "./collections/Utilisateurs";
import { Textes } from "./globals/Textes";
import { adaptateurCourriel } from "./lib/courriel";
import { entreprise } from "./content/fr/site";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Utilisateurs.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ` · ${entreprise.nom}`,
    },

    components: {
      /**
       * Le logo de l'éditeur du CMS remplacé par celui du client.
       *
       * C'est la première chose qu'on voit sur l'écran de connexion, et par
       * défaut elle dit « ceci est un produit qu'on vous a installé ».
       */
      graphics: {
        Logo: "/components/admin/Marque#Marque",
        Icon: "/components/admin/Marque#Icone",
      },
      /**
       * Le compte de démonstration, posé au-dessus du formulaire de connexion.
       *
       * C'est la vraie porte du back-office, et elle restait fermée sans clé :
       * l'écran ne disait nulle part avec quoi se connecter. Le bloc s'efface
       * dès que SITE_DEMONSTRATION vaut « non ».
       */
      beforeLogin: ["/components/admin/CompteDemonstration#CompteDemonstration"],

      /**
       * Le tableau de bord par défaut est une carte de la base de données.
       * Ce panneau met devant les trois choses qu'un client vient faire.
       */
      beforeDashboard: ["/components/admin/Accueil#Accueil"],

      /**
       * Payload ne propose aucun retour au tableau de bord depuis ses écrans :
       * le seul chemin est le petit logo posé à côté du fil d'Ariane, qui ne
       * ressemble pas à un bouton. Le menu en porte un, en tête.
       */
      beforeNavLinks: ["/components/admin/LienTableauDeBord#LienTableauDeBord"],

      /**
       * L'écran de compte est remplacé.
       *
       * Celui de Payload change le mot de passe sans demander l'ancien, ce qui
       * est cohérent avec une session de deux heures et ne l'est plus avec les
       * trente jours choisis ici. La règle est portée par un crochet de la
       * collection, donc elle tient aussi pour l'API ; cet écran est ce qui la
       * rend praticable.
       */
      views: {
        account: { Component: "/components/admin/Compte#default" },
      },
    },
  },

  /**
   * L'interface d'administration parle français.
   *
   * Sans ce bloc, Payload sert son interface en anglais et le document porte
   * `lang="en"`. Mesuré sur la version précédente : « Create New »,
   * « Columns », « Filters », « Search by Titre », « Per Page », et des dates
   * au format américain, « July 5th 2026, 11:39 PM ». Les libellés des champs
   * étaient en français, tout le reste non, ce qui donnait le pire des deux :
   * une interface qui a l'air traduite à moitié.
   *
   * `supportedLanguages` ne contient que le français, délibérément. Laissée
   * ouverte, la liste fait apparaître un sélecteur de langue dans les
   * préférences du compte, et un menuisier n'a rien à faire d'un menu qui
   * propose de passer son back-office en croate.
   */
  i18n: {
    supportedLanguages: { fr },
    fallbackLanguage: "fr",

    /**
     * Quatre phrases réécrites par-dessus la traduction officielle.
     *
     * Le français de Payload est complet et il contourne le genre en le
     * disant à voix haute : le bouton principal de chaque liste annonçait
     * « Créer un(e) nouveau ou nouvelle Chantier ». Sur l'écran qu'un client
     * ouvre en premier, cette phrase fait plus de dégâts que l'anglais, parce
     * qu'elle ne se lit pas comme une langue étrangère mais comme un outil
     * mal fini.
     *
     * Le contournement est correct pour une bibliothèque, qui ne connaît pas
     * le genre des mots qu'on va lui donner. Nous, si : nos trois collections
     * s'appellent Chantier, Photo et Compte. Un impératif sans article règle
     * le problème pour les trois d'un coup, et se lit mieux qu'un accord
     * correct.
     */
    translations: {
      fr: {
        general: {
          createNew: "Ajouter",
          createNewLabel: "Ajouter : {{label}}",
          addNew: "Ajouter",
          addNewLabel: "Ajouter : {{label}}",
          // « Par Page: 10 » portait une majuscule anglaise et une espace
          // manquante avant le deux-points.
          perPage: "Par page : {{limit}}",
        },
      },
    },
  },

  collections: [Chantiers, Photos, Utilisateurs],

  /**
   * Un global plutôt qu'une collection : il n'y a qu'un seul jeu de textes
   * pour le site, et une collection obligerait à choisir lequel afficher.
   */
  globals: [Textes],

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

  /**
   * L'envoi de courrier, pour la seule réinitialisation de mot de passe.
   *
   * `undefined` quand aucun SMTP n'est configuré : Payload journalise alors le
   * message au lieu de l'envoyer, et le dit au démarrage. Voir `lib/courriel.ts`.
   */
  email: adaptateurCourriel(),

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
