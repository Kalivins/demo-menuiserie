import type { CollectionConfig } from "payload";

import { champs } from "../content/fr/admin";
import { limites } from "../content/fr/limites";
import { regenererLesPages } from "../lib/regenerer";
import {
  libererVisibilitePhotos,
  synchroniserVisibilitePhotos,
} from "../lib/visibilite-photos";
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
    /**
     * La vignette d'abord, l'état ensuite.
     *
     * La liste par défaut donnait quatre colonnes de texte pour un contenu
     * qui est fait de photos : il fallait ouvrir chaque ligne pour savoir de
     * quel chantier il s'agissait.
     */
    defaultColumns: [
      "vignette",
      "titre",
      "commune",
      "publieLe",
      "masque",
      "actions",
    ],
    description:
      "Les chantiers publiés sur le site. Pour en ajouter un, l'écran de publication est plus rapide.",
    /**
     * Le bouton « Aperçu » ouvre la vraie page publique du chantier.
     *
     * Sans lui, vérifier une correction demande de retenir l'adresse du site,
     * de l'ouvrir à côté et de retrouver le chantier à la main.
     */
    preview: (doc) =>
      typeof doc?.slug === "string" ? `/realisations/${doc.slug}` : null,
  },
  access: {
    /**
     * Le masquage est une règle d'accès, pas un filtre d'affichage.
     *
     * Il était écrit une seule fois, dans la requête des pages publiques.
     * Le site obéissait donc, et l'API ne savait rien. Vérifié sur la pile en
     * marche, sans aucune session :
     *
     *   GET /api/chantiers/4                       → le chantier masqué, entier
     *   GET /api/chantiers?where[masque][equals]=true → la liste des masqués
     *
     * Autrement dit, « masquer » retirait la page et laissait la donnée
     * publique. Le guide remis au client promet l'inverse, et le cas d'usage
     * qui compte est précisément celui d'un client qui demande à ne pas
     * apparaître.
     *
     * Rendre une clause `where` plutôt qu'un booléen fait porter la règle par
     * Payload lui-même : elle vaut pour l'API REST, pour GraphQL, pour les
     * pages, et pour tout ce qui sera branché dessus plus tard. Un visiteur
     * connecté voit tout, ce qui est nécessaire au back-office pour démasquer.
     */
    read: ({ req }) =>
      req.user ? true : { masque: { not_equals: true } },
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
      admin: {
        description: champs.chantiers.titreAide,
        // Le lien vers la fiche est posé dans la cellule et non laissé à la
        // convention de Payload, qui ne le donne qu'à la première colonne.
        components: { Cell: "/components/admin/CelluleTitre#CelluleTitre" },
      },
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
    /**
     * Un champ `ui` : il existe pour la liste et n'a aucune colonne en base.
     * C'est le support de la vignette, rendue par un composant serveur.
     */
    {
      name: "vignette",
      type: "ui",
      label: champs.chantiers.vignette,
      admin: {
        components: { Cell: "/components/admin/CelluleVignette#CelluleVignette" },
      },
    },
    /**
     * Les actions de ligne, dernière colonne.
     *
     * Payload n'en propose aucune : il attend qu'on ouvre la fiche pour agir
     * dessus, et cache la suppression au bas de cette fiche. La conséquence
     * mesurée, sur la liste telle qu'elle était : aucun lien dans le tableau,
     * et un seul chemin vers l'édition, une case à cocher de 16 px.
     */
    {
      name: "actions",
      type: "ui",
      label: champs.chantiers.actions.colonne,
      admin: {
        components: { Cell: "/components/admin/CelluleActions#CelluleActions" },
      },
    },
    {
      name: "masque",
      type: "checkbox",
      defaultValue: false,
      label: champs.chantiers.masque,
      admin: {
        description: champs.chantiers.masqueAide,
        position: "sidebar",
        // La colonne affichait `true` et `false`, c'est-à-dire le type de la
        // donnée montré tel quel à quelqu'un qui pose des fenêtres.
        components: { Cell: "/components/admin/CelluleMasque#CelluleMasque" },
      },
    },
    {
      name: "publieLe",
      type: "date",
      label: champs.chantiers.publieLe,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: "sidebar",
        // Sans format explicite, Payload sort « July 5th 2026, 11:39 PM ».
        date: { displayFormat: "d MMMM yyyy" },
      },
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

    afterChange: [
      async ({ doc, previousDoc, req }) => {
        // Avant la régénération : une page remise en cache doit l'être avec
        // des photos dont l'état est déjà juste.
        await synchroniserVisibilitePhotos({ doc, previousDoc, req });
        regenererLesPages(doc.slug);
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await libererVisibilitePhotos({ doc, req });
        regenererLesPages(doc.slug);
      },
    ],
  },
};
