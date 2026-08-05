import { limites } from "./limites";

/**
 * Tous les mots de l'espace client.
 *
 * L'écran de publication garde les siens dans `publier.ts`, et il ne partage
 * rien avec ceux-ci. C'est voulu : `/publier` s'utilise debout sur un chantier
 * et son vocabulaire est taillé pour ça, l'espace se consulte au calme et peut
 * se permettre des phrases entières.
 */
export const espace = {
  titre: "Mon site",
  sousTitre: "Tout ce que vous pouvez changer vous-même.",

  navigation: {
    chantiers: "Mes chantiers",
    textes: "Les textes du site",
    compte: "Mon mot de passe",
    publier: "Ajouter un chantier",
    voirSite: "Voir le site",
    deconnexion: "Se déconnecter",
  },

  chantiers: {
    titre: "Mes chantiers",
    intro:
      "Les chantiers publiés, du plus récent au plus ancien. Cliquez sur l'un d'eux pour le corriger.",
    vide: "Aucun chantier pour le moment.",
    videAction: "Publier le premier",
    enLigne: "En ligne",
    masque: "Masqué",
    photos: (nombre: number) =>
      nombre > 1 ? `${nombre} photos` : `${nombre} photo`,
    modifier: "Modifier",
    voir: "Voir la page",
  },

  chantier: {
    titre: "Modifier le chantier",
    retour: "Mes chantiers",
    champTitre: "Qu'est-ce que vous avez posé ?",
    champCommune: "Dans quelle commune ?",
    champDescription: "Deux lignes pour raconter",
    compteur: (restants: number) => `${restants} caractères restants`,

    photos: {
      titre: "Les photos",
      aide: `${limites.photos} au maximum. La première est celle qui s'affiche dans la liste des chantiers.`,
      monter: "Monter",
      descendre: "Descendre",
      retirer: "Retirer",
      ajouter: "Ajouter des photos",
      couverture: "Photo de couverture",
      // Rendu sous la vignette pendant l'envoi, comme sur l'écran de
      // publication : c'est le même trajet, donc le même vocabulaire.
      compression: "Réduction",
      envoi: "Envoi",
      echec: "L'envoi n'a pas abouti",
      reessayer: "Réessayer",
    },

    visibilite: {
      titre: "Visibilité",
      enLigne: "Ce chantier est visible sur le site.",
      masque: "Ce chantier est retiré du site. Rien n'est supprimé.",
      masquer: "Retirer du site",
      afficher: "Remettre en ligne",
    },

    enregistrer: "Enregistrer",
    enregistrement: "Enregistrement",
    enregistre: "Modifications enregistrées.",
    erreur: "L'enregistrement n'a pas abouti. Réessayez.",
    erreurTitre: "Il manque le titre.",
    erreurCommune: "Il manque la commune.",
    erreurDescription: "Il manque la description.",
    erreurPhotos: "Il faut au moins une photo.",
    erreurTropDePhotos: `${limites.photos} photos au maximum.`,
  },

  textes: {
    titre: "Les textes du site",
    intro:
      "Chaque champ laissé vide reprend le texte d'origine. C'est aussi la façon d'annuler une modification : effacez ce que vous avez écrit, et le texte de départ revient.",
    origine: "Texte d'origine :",
    enregistrer: "Enregistrer les textes",
    enregistrement: "Enregistrement",
    enregistre: "Les textes sont à jour sur le site.",
    erreur: "L'enregistrement n'a pas abouti. Réessayez.",

    sections: {
      coordonnees: {
        titre: "Vos coordonnées",
        aide: "Elles s'affichent en bas de chaque page, sur la page Contact et sur celle de l'atelier.",
      },
      accueil: {
        titre: "La page d'accueil",
        aide: "Le grand titre et le paragraphe qui le suit.",
      },
      savoirFaire: {
        titre: "Vos métiers",
        aide: "Ils apparaissent sur l'accueil et sur la page Savoir-faire.",
      },
      atelier: {
        titre: "La page de l'atelier",
        aide: "Le paragraphe d'introduction et le corps de la page.",
      },
      contact: {
        titre: "La page Contact",
        aide: "Le paragraphe d'introduction.",
      },
    },

    champs: {
      telephone: "Téléphone",
      courriel: "Courriel",
      adresse: "Adresse de l'atelier",
      horaires: "Horaires",
      accueilTitre: "Titre de l'accueil",
      accueilIntro: "Paragraphe d'accueil",
      savoirFaireIntro: "Paragraphe d'introduction",
      atelierIntro: "Paragraphe d'introduction",
      contactIntro: "Paragraphe d'introduction",
      metierTitre: "Nom du métier",
      metierTexte: "Description",
      paragraphe: "Paragraphe",
    },
  },

  compte: {
    titre: "Mon mot de passe",
    intro:
      "Choisissez un mot de passe que votre téléphone retiendra. S'il vous le propose, acceptez.",
    actuel: "Mot de passe actuel",
    nouveau: "Nouveau mot de passe",
    confirmation: "Répétez le nouveau mot de passe",
    enregistrer: "Changer le mot de passe",
    enregistrement: "Changement en cours",
    enregistre: "Votre mot de passe est changé.",
    erreurActuel: "Le mot de passe actuel est incorrect.",
    erreurCourt: "Choisissez au moins huit caractères.",
    erreurDifferents: "Les deux nouveaux mots de passe ne sont pas identiques.",
    erreur: "Le changement n'a pas abouti. Réessayez.",
    longueurMinimale: 8,
  },
} as const;
