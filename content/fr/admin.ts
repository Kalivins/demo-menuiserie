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
  },

  photos: {
    labels: { singular: "Photo", plural: "Photos" },
  },

  utilisateurs: {
    labels: { singular: "Compte", plural: "Comptes" },
    prenom: "Prénom",
  },
} as const;
