import { APIError, type CollectionConfig } from "payload";

import { champs, courriel } from "../content/fr/admin";
import { verifierMotDePasse } from "../lib/mot-de-passe";

/**
 * Les comptes qui peuvent publier.
 *
 * Un seul existe en pratique, celui du chef d'atelier. La collection existe
 * quand même parce que Payload adosse son authentification à une collection :
 * la session, le cookie et le hachage du mot de passe viennent de là, et rien
 * de tout ça n'avait besoin d'être réécrit.
 */
export const Utilisateurs: CollectionConfig = {
  slug: "utilisateurs",
  labels: champs.utilisateurs.labels,
  auth: {
    /**
     * Trente jours.
     *
     * Le réglage par défaut de Payload est de deux heures, ce qui convient à
     * quelqu'un assis devant un écran. Ici la session vit sur un téléphone qui
     * sert à publier quatre ou cinq fois par mois : à deux heures, chaque
     * publication commence par un mot de passe qu'on ne retrouve pas, sur un
     * chantier, avec des gants. C'est exactement comme ça qu'un outil se fait
     * abandonner.
     *
     * Contrepartie assumée, et écrite dans le guide : un téléphone déverrouillé
     * qui traîne peut publier. Le pire cas est une photo de trop sur le site,
     * retirable en deux gestes. Aucune donnée client ne vit ici.
     */
    tokenExpiration: 60 * 60 * 24 * 30,

    /**
     * Le message de réinitialisation, et son adresse.
     *
     * Par défaut, Payload envoie vers `/admin/reset/<jeton>`, c'est-à-dire
     * vers son back-office technique. Un menuisier qui a oublié son mot de
     * passe atterrirait sur l'écran le moins fait pour lui, en tapant sur un
     * téléphone. Le lien pointe donc vers un écran à nous, et le message est
     * écrit dans la langue du reste.
     *
     * Le jeton dure une heure, contre les trente jours de la session. Les deux
     * durées répondent à deux risques opposés : la session doit survivre à un
     * mois sans publication, un lien de réinitialisation voyage dans une boîte
     * de courrier souvent partagée par l'atelier.
     */
    forgotPassword: {
      expiration: 60 * 60 * 1000,
      generateEmailSubject: () => courriel.motDePasse.objet,
      generateEmailHTML: (args) => {
        const jeton = typeof args?.token === "string" ? args.token : "";
        const base = process.env.SITE_URL ?? "http://localhost:3000";
        return courriel.motDePasse.corps(`${base}/nouveau-mot-de-passe?jeton=${jeton}`);
      },
    },
    cookies: {
      sameSite: "Lax",
      // `secure` seulement derrière HTTPS. En développement le site est servi
      // en clair sur localhost, et un cookie `secure` y serait simplement
      // ignoré : on se connecterait sans jamais rester connecté.
      secure: process.env.NODE_ENV === "production",
    },
  },
  admin: {
    useAsTitle: "email",
    // Le back-office complet n'est pas le produit. Il reste accessible pour
    // corriger, mais rien n'y met en avant la gestion des comptes.
    hidden: false,
    group: champs.groupes.reglages,
  },
  access: {
    // Aucune inscription ouverte. Le compte est créé au démarrage, point.
    create: ({ req }) => Boolean(req.user),
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "prenom",
      type: "text",
      required: true,
      label: champs.utilisateurs.prenom,
    },
  ],

  hooks: {
    /**
     * Changer son propre mot de passe demande l'ancien.
     *
     * Payload ne le demande pas : une session suffit. C'est un réglage
     * raisonnable quand la session dure deux heures ; ici elle dure trente
     * jours, sur un téléphone qui vit dans une poche de bleu de travail. Sans
     * cette question, un appareil déverrouillé qui traîne permet de choisir un
     * autre mot de passe et d'enfermer dehors son propriétaire. Le pire cas
     * passait d'une photo de trop sur le site à la perte de l'accès.
     *
     * **La règle est portée par la collection, pas par l'écran.** C'est la
     * leçon du masquage, prise à l'endroit : un contrôle écrit dans un
     * formulaire se contourne en appelant l'API, et l'API est ouverte à qui
     * tient la session. Écrite ici, elle vaut pour REST, pour GraphQL, pour
     * l'écran de compte et pour l'écran d'édition ordinaire du back-office.
     *
     * `beforeChange` et non `beforeValidate` : la réinitialisation par lien de
     * courriel n'exécute que le second, et elle doit continuer de passer.
     * Quelqu'un qui a oublié son mot de passe ne peut pas le fournir, c'est
     * précisément sa situation, et le jeton reçu par courriel est sa preuve.
     */
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (operation !== "update") return data;
        if (typeof data.password !== "string" || data.password.length === 0) {
          return data;
        }

        /**
         * Seul le titulaire du compte est concerné.
         *
         * Un second compte qui remet à zéro celui d'un collègue parti n'a pas
         * son mot de passe, et c'est le geste normal dans ce cas. Les comptes
         * ne se créent qu'entre gens déjà connectés, donc cette porte-là est
         * déjà tenue par ailleurs.
         */
        if (!req.user || String(req.user.id) !== String(originalDoc?.id)) {
          return data;
        }

        const actuel = req.data?.motDePasseActuel;
        if (typeof actuel !== "string" || actuel.length === 0) {
          throw new APIError(champs.utilisateurs.erreurs.motDePasseActuelManquant, 400);
        }

        /**
         * Le condensat et son sel sont des champs cachés : sans
         * `showHiddenFields`, la lecture les tait et la comparaison refuserait
         * tout.
         *
         * La première version appelait `payload.login()` à la place. Elle
         * marchait, et elle a verrouillé le compte de la démonstration : chaque
         * essai raté compte dans les tentatives de connexion, et Payload ferme
         * après cinq. Un client qui se trompe cinq fois en changeant son mot de
         * passe se serait retrouvé enfermé dehors par la protection censée le
         * protéger.
         *
         * Ce que ça coûte : les essais sur l'ancien mot de passe ne sont plus
         * comptés. Le risque est mince, puisqu'il faut déjà tenir la session
         * pour arriver ici, et la limite de débit borne le reste à soixante
         * écritures par dix minutes.
         */
        const compte = await req.payload.find({
          collection: "utilisateurs",
          where: { id: { equals: originalDoc?.id } },
          limit: 1,
          depth: 0,
          pagination: false,
          showHiddenFields: true,
          overrideAccess: true,
        });

        const stocke = compte.docs[0];
        if (!stocke || !(await verifierMotDePasse(stocke, actuel))) {
          throw new APIError(champs.utilisateurs.erreurs.motDePasseActuelFaux, 403);
        }

        return data;
      },
    ],
  },
};
