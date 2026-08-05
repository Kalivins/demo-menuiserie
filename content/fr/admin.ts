/**
 * Tous les mots que le back-office affiche.
 *
 * Aucun composant ni aucune collection ne contient de texte. La règle vient du
 * site vitrine et elle tient ici pour la même raison : un libellé écrit dans
 * un composant se retrouve en double trois écrans plus loin, et les deux
 * copies divergent le jour où l'une est corrigée.
 */
export const champs = {
  groupes: {
    atelier: "Atelier",
    reglages: "Réglages",
  },

  chantiers: {
    labels: { singular: "Chantier", plural: "Chantiers" },
    titre: "Titre",
    titreAide: "Ce que vous avez posé. Par exemple : escalier en chêne.",
    commune: "Commune",
    communeAide: "La ville du chantier.",
    description: "Description",
    descriptionAide: "Deux lignes, pas plus.",
    photos: "Photos",
    photosAide: "Cinq au maximum.",
    slug: "Adresse de la page",
    publieLe: "Publié le",
    masque: "Masqué",
    masqueAide:
      "Coché, le chantier disparaît du site. Rien n'est supprimé, et vous pouvez décocher.",
    erreurTropDePhotos: "Cinq photos au maximum.",
    erreurAucunePhoto: "Il faut au moins une photo.",
    vignette: "Photo",
    etat: "État",
    etatMasque: "Masqué",
    etatEnLigne: "En ligne",
  },

  photos: {
    labels: { singular: "Photo", plural: "Photos" },
  },

  utilisateurs: {
    labels: { singular: "Compte", plural: "Comptes" },
    prenom: "Prénom",
  },
} as const;

/** Le panneau posé en haut du tableau de bord du back-office. */
export const adminAccueil = {
  titre: "Votre atelier",
  intro:
    "Vous êtes dans la partie technique du site. Pour publier un chantier, l'écran d'à côté suffit et va plus vite.",
  publier: {
    titre: "Ajouter un chantier",
    texte: "Trois champs et vos photos. C'est l'écran à utiliser sur le téléphone.",
  },
  gerer: {
    titre: "Les chantiers publiés",
    texte: "Corriger un texte, masquer un chantier, remettre en ligne.",
  },
  voir: {
    titre: "Voir le site",
    texte: "Le site tel que vos clients le voient.",
  },
} as const;
