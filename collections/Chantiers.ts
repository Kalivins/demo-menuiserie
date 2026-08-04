import type { CollectionConfig } from "payload";

import { champs } from "../content/fr/admin";
import { limites } from "../content/fr/limites";
import { regenererLesPages } from "../lib/regenerer";
import { versSlug } from "../lib/slug";

/**
 * Un chantier livré : un titre, une commune, deux lignes, jusqu'à cinq photos.
 *
 * C'est tout le modèle de données du site. La tentation d'ajouter une
 * catégorie, un client, une date de pose et un type d'ouvrage se paie au même
 * endroit : le formulaire du téléphone, qui est la seule chose que quelqu'un
 * utilisera vraiment.
 */
export const Chantiers: CollectionConfig = {
  slug: "chantiers",
  labels: champs.chantiers.labels,
  admin: {
    group: champs.groupes.atelier,
    useAsTitle: "titre",
    defaultColumns: ["titre", "commune", "publieLe", "masque"],
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "titre",
      type: "text",
      required: true,
      label: champs.chantiers.titre,
      admin: { description: champs.chantiers.titreAide },
      maxLength: limites.titre,
    },
    {
      name: "commune",
      type: "text",
      required: true,
      label: champs.chantiers.commune,
      admin: { description: champs.chantiers.communeAide },
      maxLength: limites.commune,
    },
    {
      name: "description",
      type: "textarea",
      required: true,
      label: champs.chantiers.description,
      admin: { description: champs.chantiers.descriptionAide },
      maxLength: limites.description,
    },
    {
      name: "photos",
      type: "upload",
      relationTo: "photos",
      hasMany: true,
      required: true,
      label: champs.chantiers.photos,
      admin: { description: champs.chantiers.photosAide },
      // `maxRows` n'existe pas sur un champ `upload`, donc la borne se pose
      // ici. Elle vaut aussi pour l'API, ce qui compte plus que pour le
      // formulaire : la limite du téléphone est une gêne, celle-ci est une
      // règle.
      validate: (valeur: unknown) => {
        const nombre = Array.isArray(valeur) ? valeur.length : valeur ? 1 : 0;
        if (nombre === 0) return champs.chantiers.erreurAucunePhoto;
        if (nombre > limites.photos) return champs.chantiers.erreurTropDePhotos;
        return true;
      },
    },
    {
      name: "masque",
      type: "checkbox",
      defaultValue: false,
      label: champs.chantiers.masque,
      admin: { description: champs.chantiers.masqueAide, position: "sidebar" },
    },
    {
      name: "publieLe",
      type: "date",
      label: champs.chantiers.publieLe,
      defaultValue: () => new Date().toISOString(),
      admin: { position: "sidebar" },
    },
    {
      name: "slug",
      type: "text",
      unique: true,
      index: true,
      label: champs.chantiers.slug,
      admin: { position: "sidebar", readOnly: true },
    },
  ],

  hooks: {
    beforeValidate: [
      async ({ data, req, originalDoc, operation }) => {
        if (!data) return data;

        // Le slug est figé à la création. Le recalculer à chaque modification
        // casserait l'adresse d'une page déjà partagée par message, ce qui est
        // précisément l'usage qu'en fait le gérant.
        if (operation !== "create" && originalDoc?.slug) return data;

        const base = versSlug(data.titre ?? "", data.commune ?? "");
        if (!base) return data;

        // Deux escaliers en chêne à Pontarlier dans la même année arrivent, et
        // la contrainte d'unicité en base transformerait le second en erreur
        // affichée sur un téléphone, au milieu d'un chantier. Le suffixe est
        // moins joli qu'un slug propre, et il publie.
        let candidat = base;
        for (let n = 2; n <= 50; n += 1) {
          const existant = await req.payload.find({
            collection: "chantiers",
            where: { slug: { equals: candidat } },
            limit: 1,
            depth: 0,
            pagination: false,
          });
          if (existant.docs.length === 0) break;
          candidat = `${base}-${n}`;
        }

        return { ...data, slug: candidat };
      },
    ],

    afterChange: [({ doc }) => regenererLesPages(doc.slug)],
    afterDelete: [({ doc }) => regenererLesPages(doc.slug)],
  },
};
