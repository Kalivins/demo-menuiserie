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
  backOfficeChantiers: "/admin/collections/chantiers",
  backOfficeChantier: (id: string | number) => `/admin/collections/chantiers/${id}`,
  backOfficePhotos: "/admin/collections/photos",
  backOfficePhoto: (id: string | number) => `/admin/collections/photos/${id}`,
  backOfficeNouvellePhoto: "/admin/collections/photos/create",
  /** La page publique d'un chantier, depuis son adresse. */
  chantierPublic: (slug: string) => `/realisations/${slug}`,
} as const;
