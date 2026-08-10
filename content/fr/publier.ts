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
    mesChantiers: "Mes chantiers",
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
    tropDEnvois: "Trop de photos envoyées d'un coup. Attendez quelques minutes.",
  },

  compteur: (restants: number) => `${restants} caractères restants`,
} as const;

/**
 * Ce que la démonstration dit à la place de ce qu'elle ne permet pas.
 *
 * Le bouton d'envoi reste visible et désactivé. Le retirer laisserait croire
 * que le produit ne sait pas envoyer de photo, alors que c'est précisément ce
 * qu'un client achète.
 */
export const publierDemonstration = {
  envoiDesactive:
    "Pour éviter des problèmes divers, cette fonctionnalité n'est pas disponible en mode démonstration.",
  choisirExistante: "Choisissez parmi les photos déjà en ligne",
  // La collection ne porte aucun texte alternatif. Sans ce nom, un lecteur
  // d'écran annoncerait une file de boutons identiques, et choisir deviendrait
  // impossible sans la vue.
  photoRang: (rang: number) => `Photo de chantier ${rang}`,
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
  oublie: "Mot de passe oublié ?",
} as const;

/**
 * Ce que répond le serveur quand il a refusé faute de patience.
 *
 * Un code 429 sec afficherait « Adresse ou mot de passe incorrect » sur
 * l'écran de connexion, puisque c'est le message de tout ce qui échoue là. Le
 * client changerait alors un mot de passe qui était le bon, et appellerait.
 * Le délai est dit, parce qu'un message qui demande d'attendre sans dire
 * combien conduit à réessayer tout de suite.
 */
export const debit = {
  message: "Trop de tentatives depuis cet appareil. Attendez quelques minutes.",
  avecDelai: (minutes: number) =>
    minutes <= 1
      ? "Trop de tentatives depuis cet appareil. Réessayez dans une minute."
      : `Trop de tentatives depuis cet appareil. Réessayez dans ${minutes} minutes.`,
} as const;

/**
 * Les deux écrans de récupération.
 *
 * Le premier demande l'adresse, le second reçoit le nouveau mot de passe.
 * Ils existent parce que sans eux, chaque oubli devient un appel téléphonique,
 * et un appel sur un projet à 4 500 € mange la marge.
 */
export const recuperation = {
  demande: {
    titre: "Mot de passe oublié",
    intro:
      "Indiquez l'adresse de votre compte. Vous recevrez un lien pour en choisir un nouveau.",
    courriel: "Adresse e-mail",
    bouton: "Envoyer le lien",
    enCours: "Envoi",
    retour: "Revenir à la connexion",
    /**
     * Le même message qu'on ait trouvé le compte ou non.
     *
     * Deux réponses différentes diraient à un inconnu quelles adresses ont un
     * compte ici. Payload répond déjà de la même façon dans les deux cas ; ce
     * texte ne fait que ne pas défaire ce qu'il protège.
     */
    envoye:
      "Si un compte existe pour cette adresse, le lien vient de partir. Regardez votre boîte de réception, et le dossier des indésirables.",
    erreur: "L'envoi n'a pas abouti. Réessayez.",
  },
  nouveau: {
    titre: "Choisir un nouveau mot de passe",
    intro: "Prenez-en un que votre téléphone retiendra. S'il vous le propose, acceptez.",
    motDePasse: "Nouveau mot de passe",
    confirmation: "Répétez le nouveau mot de passe",
    bouton: "Enregistrer et se connecter",
    enCours: "Enregistrement",
    erreurCourt: "Choisissez au moins huit caractères.",
    erreurDifferents: "Les deux mots de passe ne sont pas identiques.",
    erreurJeton:
      "Ce lien n'est plus valable. Il dure une heure. Demandez-en un nouveau.",
    erreur: "L'enregistrement n'a pas abouti. Réessayez.",
    demanderUnAutre: "Demander un nouveau lien",
    longueurMinimale: 8,
  },
} as const;
