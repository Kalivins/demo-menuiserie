import type { GlobalConfig } from "payload";

import { champs, textes as libelles } from "../content/fr/admin";
import { regenererLeSite } from "../lib/regenerer";

/**
 * Les textes du site, modifiables par le client.
 *
 * Une règle tenue depuis le premier commit veut qu'aucun mot affiché ne vive
 * dans un composant : tout est dans `content/fr/`. Rendre ces mots modifiables
 * semble la contredire. Il n'en est rien, parce que la base ne stocke que
 * **ce que le client a changé**.
 *
 * Chaque champ est facultatif. Vide, il vaut ce qu'écrit `content/fr/site.ts`,
 * qui reste la source lisible, versionnée et relue en revue de code. Rempli,
 * il gagne. Trois conséquences, et ce sont elles qui justifient le montage :
 *
 * 1. Un dépôt neuf affiche un site complet sans une ligne en base.
 * 2. Le fichier de contenu reste le document de référence : on y lit ce que
 *    le site dit par défaut, sans interroger PostgreSQL.
 * 3. Vider un champ dans le back-office **rétablit** le texte d'origine, ce
 *    qui donne au client un bouton d'annulation qu'aucun CMS ne lui offre
 *    d'habitude.
 *
 * Ce que ça coûte : deux endroits à consulter pour savoir ce qu'affiche un
 * site en production, et une jointure mentale à faire. C'est écrit dans le
 * guide, et l'écran d'édition montre le texte d'origine sous chaque champ
 * laissé vide.
 */
export const Textes: GlobalConfig = {
  slug: "textes",
  label: libelles.label,
  admin: {
    group: champs.groupes.atelier,
    description: libelles.description,
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: libelles.onglets.coordonnees,
          description: libelles.aides.coordonnees,
          fields: [
            { name: "telephone", type: "text", label: libelles.telephone },
            { name: "courriel", type: "email", label: libelles.courriel },
            { name: "adresse", type: "text", label: libelles.adresse },
            { name: "horaires", type: "text", label: libelles.horaires },
          ],
        },
        {
          label: libelles.onglets.accueil,
          description: libelles.aides.accueil,
          fields: [
            {
              name: "accueilTitre",
              type: "text",
              label: libelles.accueilTitre,
              maxLength: 90,
            },
            {
              name: "accueilIntro",
              type: "textarea",
              label: libelles.accueilIntro,
              maxLength: 300,
            },
          ],
        },
        {
          label: libelles.onglets.savoirFaire,
          description: libelles.aides.savoirFaire,
          fields: [
            {
              name: "savoirFaireIntro",
              type: "textarea",
              label: libelles.intro,
              maxLength: 300,
            },
            {
              name: "metiers",
              type: "array",
              label: libelles.metiers,
              /**
               * `maxRows` à quatre, comme la grille de l'accueil.
               *
               * Un cinquième métier casserait la rangée de quatre colonnes en
               * deux rangées bancales. La borne est ici plutôt que dans le
               * CSS : une limite qu'on découvre en regardant la page est une
               * limite découverte trop tard.
               */
              maxRows: 4,
              fields: [
                { name: "titre", type: "text", label: libelles.metierTitre, required: true },
                {
                  name: "texte",
                  type: "textarea",
                  label: libelles.metierTexte,
                  required: true,
                  maxLength: 320,
                },
              ],
            },
          ],
        },
        {
          label: libelles.onglets.atelier,
          description: libelles.aides.atelier,
          fields: [
            {
              name: "atelierIntro",
              type: "textarea",
              label: libelles.intro,
              maxLength: 300,
            },
            {
              name: "atelierParagraphes",
              type: "array",
              label: libelles.paragraphes,
              maxRows: 5,
              fields: [
                {
                  name: "texte",
                  type: "textarea",
                  label: libelles.paragraphe,
                  required: true,
                  maxLength: 600,
                },
              ],
            },
          ],
        },
        {
          label: libelles.onglets.contact,
          description: libelles.aides.contact,
          fields: [
            {
              name: "contactIntro",
              type: "textarea",
              label: libelles.intro,
              maxLength: 300,
            },
          ],
        },
      ],
    },
  ],

  hooks: {
    // Un texte modifié touche toutes les pages, pas seulement une fiche.
    afterChange: [() => regenererLeSite()],
  },
};
