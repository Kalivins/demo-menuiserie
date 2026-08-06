/**
 * Les adresses du site, en un seul endroit.
 *
 * Un chemin écrit en dur dans un lien puis recopié dans un appel de
 * régénération est le genre de doublon qui ne casse rien à la compilation et
 * laisse une page figée en production.
 */
export const chemins = {
  accueil: "/",
  realisations: "/realisations",
  savoirFaire: "/savoir-faire",
  atelier: "/atelier",
  contact: "/contact",
  publier: "/publier",
  espace: "/espace",
  espaceTextes: "/espace/textes",
  espaceCompte: "/espace/compte",
  espaceChantier: (id: string | number) => `/espace/chantier/${id}`,
  connexion: "/connexion",
  motDePasseOublie: "/mot-de-passe-oublie",
  nouveauMotDePasse: "/nouveau-mot-de-passe",
  backOffice: "/admin",
} as const;
