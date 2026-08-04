import type { CollectionConfig } from "payload";

import { champs } from "../content/fr/admin";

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
};
