import { limites } from "./limites";

/**
 * Tous les mots de l'écran de publication.
 *
 * C'est le seul écran que le client utilise, donc c'est le seul endroit du
 * projet où chaque mot compte vraiment. Ils sont écrits pour être lus debout,
 * sur un chantier, par quelqu'un qui ne travaille pas sur un ordinateur : pas
 * de « uploader », pas de « valider le formulaire », pas d'« erreur 413 ».
 */
export const publier = {
  titre: "Ajouter un chantier",

  champs: {
    titre: "Qu'est-ce que vous avez posé ?",
    titrePlaceholder: "Escalier en chêne",
    commune: "Dans quelle commune ?",
    communePlaceholder: "Pontarlier",
    description: "Deux lignes pour raconter",
    descriptionPlaceholder:
      "Limon central, marches en chêne massif, garde-corps en acier noir.",
    photos: "Photos",
    photosAide: `${limites.photos} au maximum. Prenez-les avec votre téléphone, elles seront réduites toutes seules.`,
  },

  boutons: {
    choisirPhotos: "Choisir des photos",
    ajouterPhotos: "Ajouter d'autres photos",
    publier: "Publier le chantier",
    publication: "Publication en cours",
    retirer: "Retirer",
    reessayer: "Réessayer",
    seDeconnecter: "Se déconnecter",
    voirLeSite: "Voir le site",
  },

  photo: {
    compression: "Réduction",
    envoi: "Envoi",
    envoyee: "Prête",
    echec: "L'envoi n'a pas abouti",
    // Rendu sous la vignette, en petit. Le chiffre est la preuve visible que
    // la réduction a bien eu lieu, et c'est ce qui rassure quelqu'un qui a
    // déjà attendu dix minutes sur un formulaire.
    gain: (avant: string, apres: string) => `${avant} réduite à ${apres}`,
  },

  etats: {
    brouillonRepris: "Votre saisie a été retrouvée.",
    horsLigne: "Pas de réseau. L'envoi reprendra tout seul.",
    succes: "C'est en ligne.",
    succesDetail: "Le chantier est visible sur le site.",
    enAttentePhotos: "Attendez la fin de l'envoi des photos.",
  },

  erreurs: {
    titreManquant: "Il manque le titre.",
    communeManquante: "Il manque la commune.",
    descriptionManquante: "Il manque la description.",
    photosManquantes: "Ajoutez au moins une photo.",
    tropDePhotos: `${limites.photos} photos au maximum.`,
    fichierTropLourd: "Cette photo est trop lourde, même réduite.",
    fichierIllisible: "Ce fichier n'est pas une photo lisible.",
    publicationEchouee: "La publication n'a pas abouti. Réessayez.",
  },

  compteur: (restants: number) => `${restants} caractères restants`,
} as const;

export const connexion = {
  titre: "Espace atelier",
  intro: "Connectez-vous pour ajouter un chantier.",
  courriel: "Adresse e-mail",
  motDePasse: "Mot de passe",
  bouton: "Se connecter",
  enCours: "Connexion",
  erreur: "Adresse ou mot de passe incorrect.",
  erreurReseau: "Connexion impossible. Vérifiez votre réseau.",
  resterConnecte: "Vous restez connecté un mois sur cet appareil.",
} as const;
