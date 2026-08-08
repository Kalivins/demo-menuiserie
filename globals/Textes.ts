import type { GlobalConfig } from "payload";

import { champs, textes as libelles } from "../content/fr/admin";
import { entreprise, site } from "../content/fr/site";
import { depouiller, remplir, type Origines } from "../lib/defauts-textes";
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
/**
 * Ce que le dépôt écrit, champ par champ.
 *
 * Assemblé ici plutôt que dans `lib/defauts-textes.ts`, qui n'importe rien
 * pour rester éprouvable sans base ni serveur.
 */
const ORIGINES: Origines = {
  textes: {
    telephone: entreprise.telephone,
    courriel: entreprise.courriel,
    adresse: entreprise.adresse,
    horaires: entreprise.horaires,
    accueilTitre: site.accueil.titre,
    accueilIntro: site.accueil.intro,
    savoirFaireIntro: site.savoirFaire.intro,
    atelierIntro: site.atelier.intro,
    contactIntro: site.contact.intro,
  },
  listes: {
    metiers: {
      lignes: site.savoirFaire.metiers.map((metier) => ({
        titre: metier.titre,
        texte: metier.texte,
      })),
      cles: ["titre", "texte"],
    },
    atelierParagraphes: {
      lignes: site.atelier.paragraphes.map((texte) => ({ texte })),
      cles: ["texte"],
    },
    questions: {
      lignes: site.questions.liste.map((entree) => ({
        question: entree.question,
        reponse: entree.reponse,
      })),
      cles: ["question", "reponse"],
    },
  },
};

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
            {
              name: "telephone",
              type: "text",
              label: libelles.telephone,
              admin: {
                placeholder: entreprise.telephone,
                description: libelles.emplacements.telephone,
              },
            },
            {
              name: "courriel",
              type: "email",
              label: libelles.courriel,
              admin: {
                placeholder: entreprise.courriel,
                description: libelles.emplacements.courriel,
              },
            },
            {
              name: "adresse",
              type: "text",
              label: libelles.adresse,
              admin: {
                placeholder: entreprise.adresse,
                description: libelles.emplacements.adresse,
              },
            },
            {
              name: "horaires",
              type: "text",
              label: libelles.horaires,
              admin: {
                placeholder: entreprise.horaires,
                description: libelles.emplacements.horaires,
              },
            },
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
              admin: {
                placeholder: site.accueil.titre,
                description: libelles.emplacements.accueilTitre,
              },
              maxLength: 90,
            },
            {
              name: "accueilIntro",
              type: "textarea",
              label: libelles.accueilIntro,
              admin: {
                placeholder: site.accueil.intro,
                description: libelles.emplacements.accueilIntro,
              },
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
              admin: {
                placeholder: site.savoirFaire.intro,
                description: libelles.emplacements.savoirFaireIntro,
              },
              maxLength: 300,
            },
            {
              name: "metiers",
              type: "array",
              label: libelles.metiers,
              admin: {
                description: `${libelles.emplacements.metiers} ${libelles.origines.metiers(
                  site.savoirFaire.metiers.map((metier) => metier.titre),
                )}`,
              },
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
                {
                  name: "titre",
                  type: "text",
                  label: libelles.metierTitre,
                  required: true,
                  admin: { placeholder: site.savoirFaire.metiers[0].titre },
                },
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
              admin: {
                placeholder: site.atelier.intro,
                description: libelles.emplacements.atelierIntro,
              },
              maxLength: 300,
            },
            {
              name: "atelierParagraphes",
              type: "array",
              label: libelles.paragraphes,
              admin: {
                description: `${libelles.emplacements.atelierParagraphes} ${libelles.origines.paragraphes(
                  site.atelier.paragraphes.length,
                )}`,
              },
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
          label: libelles.onglets.questions,
          description: libelles.aides.questions,
          fields: [
            {
              name: "questions",
              type: "array",
              label: libelles.questions,
              /**
               * Cinq questions, pas plus.
               *
               * Une foire aux questions qui en compte vingt n'est plus lue :
               * elle devient une table des matières, et la seule question qui
               * comptait pour le visiteur se noie au milieu. Cinq, ce sont
               * celles qui reviennent au téléphone.
               */
              maxRows: 6,
              admin: {
                description: `${libelles.emplacements.questions} ${libelles.origines.questions(
                  site.questions.liste.length,
                )}`,
              },
              fields: [
                {
                  name: "question",
                  type: "text",
                  label: libelles.question,
                  required: true,
                  maxLength: 120,
                },
                {
                  name: "reponse",
                  type: "textarea",
                  label: libelles.reponse,
                  required: true,
                  maxLength: 400,
                },
              ],
            },
          ],
        },
        /**
         * Les images, derrière un interrupteur.
         *
         * `admin.condition` ne cache que le champ à l'écran : la donnée reste
         * en base et le site continue de l'afficher. C'est exactement ce qu'on
         * veut ici. Décocher le mode avancé range les champs sans rien
         * rétablir, et le client ne perd donc pas son choix en refermant le
         * panneau. Pour revenir à l'image livrée, il faut vider le champ, ce
         * que le rappel dit sous le premier.
         */
        {
          label: libelles.images.onglet,
          description: libelles.images.aide,
          fields: [
            {
              name: "modeAvance",
              type: "checkbox",
              defaultValue: false,
              label: libelles.images.modeAvance,
              admin: { description: libelles.images.modeAvanceAide },
            },
            {
              name: "imageOuverture",
              type: "upload",
              relationTo: "photos",
              label: libelles.images.ouverture,
              admin: {
                condition: (donnees) => donnees?.modeAvance === true,
                description: `${libelles.images.ouvertureAide} ${libelles.images.rappel}`,
              },
            },
            {
              name: "imageAtelierEtabli",
              type: "upload",
              relationTo: "photos",
              label: libelles.images.atelierEtabli,
              admin: {
                condition: (donnees) => donnees?.modeAvance === true,
                description: libelles.images.atelierEtabliAide,
              },
            },
            {
              name: "imageAtelierMains",
              type: "upload",
              relationTo: "photos",
              label: libelles.images.atelierMains,
              admin: {
                condition: (donnees) => donnees?.modeAvance === true,
                description: libelles.images.atelierMainsAide,
              },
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
              admin: {
                placeholder: site.contact.intro,
                description: libelles.emplacements.contactIntro,
              },
              maxLength: 300,
            },
          ],
        },
      ],
    },
  ],

  hooks: {
    /**
     * L'aller-retour qui met le texte d'origine **dans** le champ.
     *
     * Il y était en indice, écrit en gris derrière un champ vide. La règle
     * « vider rétablit l'origine » tenait, l'usage réel non : corriger un mot
     * dans une phrase de trente demandait de retaper les trente.
     *
     * À la lecture, un champ vide reçoit son texte d'origine ; à l'écriture,
     * une valeur identique à son origine repart à vide. La base ne stocke donc
     * que ce que le client a vraiment changé, `content/fr/site.ts` reste le
     * document de référence, et effacer un champ fait toujours revenir
     * l'original.
     *
     * Les deux crochets sont indissociables. Sans `beforeChange`, ouvrir
     * l'écran puis enregistrer recopierait tout le contenu du dépôt en base, et
     * le site cesserait de suivre ses propres textes : c'est exactement le
     * défaut qu'avait l'ancien espace client, sur ce même formulaire.
     */
    afterRead: [({ doc }) => remplir(doc, ORIGINES)],
    beforeChange: [({ data }) => depouiller(data, ORIGINES)],

    // Un texte modifié touche toutes les pages, pas seulement une fiche.
    afterChange: [() => regenererLeSite()],
  },
};
