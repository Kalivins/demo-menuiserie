/**
 * Tous les mots que le back-office affiche.
 *
 * Aucun composant ni aucune collection ne contient de texte. La règle vient du
 * site vitrine et elle tient ici pour la même raison : un libellé écrit dans
 * un composant se retrouve en double trois écrans plus loin, et les deux
 * copies divergent le jour où l'une est corrigée.
 */
export const champs = {
  /** En tête du menu, parce que le petit logo du fil d'Ariane n'est pas un bouton. */
  tableauDeBord: "Tableau de bord",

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
    // Le titre est obligatoire, donc ce mot ne s'affiche que sur une ligne
    // abîmée à la main en base. Il existe pour que le lien vers la fiche reste
    // cliquable dans ce cas, au lieu de devenir une cellule vide.
    sansTitre: "Sans titre",
    etat: "État",
    etatMasque: "Masqué",
    etatEnLigne: "En ligne",

    /**
     * Les actions de ligne.
     *
     * Elles existent parce que la liste n'avait plus un seul lien. Payload ne
     * transforme en lien que la première colonne, et la première colonne était
     * devenue la vignette : le seul chemin vers l'édition passait donc par une
     * case à cocher de 16 px suivie d'un bouton qui ouvre la modification en
     * masse, laquelle change un champ à la fois.
     */
    actions: {
      colonne: "Actions",
      modifier: "Modifier",
      voir: "Voir la page",
      supprimer: "Supprimer",
      confirmerTitre: "Supprimer ce chantier ?",
      confirmerTexte: (titre: string) =>
        `« ${titre} » et sa page disparaissent du site. Ses photos restent dans la médiathèque.`,
      confirmerRappel:
        "Pour le retirer du site sans le perdre, fermez cette fenêtre et cochez « Masqué » à la place.",
      confirmer: "Supprimer définitivement",
      annuler: "Annuler",
      enCours: "Suppression",
      echec: "La suppression n'a pas abouti.",
    },
  },

  photos: {
    labels: { singular: "Photo", plural: "Photos" },
    masquee: "Masquée",
    masqueeAide:
      "Recopié depuis le chantier qui porte cette photo. Une photo masquée n'est plus servie du tout, fichier compris.",

    /**
     * La médiathèque, en grille.
     *
     * Le tableau par défaut alignait des noms de fichiers, une vignette de
     * 40 px et une colonne « Masquée » qui affichait « faux ». Sur un contenu
     * qui est fait de photographies, c'est la donnée la moins utile mise en
     * avant : « escalier-2.webp » ne dit rien, l'image dit tout.
     */
    galerie: {
      intro:
        "Toutes les photos envoyées. Celles qu'aucun chantier n'utilise peuvent être supprimées sans rien casser.",
      ajouter: "Ajouter des photos",
      vide: "Aucune photo pour le moment.",
      compte: (nombre: number) =>
        nombre > 1 ? `${nombre} photos` : `${nombre} photo`,
      utiliseePar: (titre: string) => `Dans « ${titre} »`,
      imageDuSite: "Image d'une page du site",
      orpheline: "Utilisée par aucun chantier",
      masqueeAvec: "Masquée avec son chantier",
      dimensions: (largeur: number, hauteur: number) => `${largeur} × ${hauteur} px`,
      ouvrir: "Ouvrir la fiche",
      voirFichier: "Voir en grand",
      precedente: "Précédentes",
      suivante: "Suivantes",
      position: (page: number, total: number) => `Page ${page} sur ${total}`,
    },

    actions: {
      supprimer: "Supprimer",
      confirmerTitre: "Supprimer cette photo ?",
      confirmerTexte: (nom: string) =>
        `« ${nom} » et ses trois tailles sont effacées du disque. C'est définitif.`,
      confirmerRappel:
        "Aucun chantier ne l'utilise, sinon ce bouton ne serait pas là.",
      confirmer: "Supprimer définitivement",
      annuler: "Annuler",
      enCours: "Suppression",
      echec: "La suppression n'a pas abouti.",
    },
  },

  utilisateurs: {
    labels: { singular: "Compte", plural: "Comptes" },
    prenom: "Prénom",

    /**
     * L'écran de compte, et la règle qu'il porte.
     *
     * Payload demande le nouveau mot de passe, rien d'autre. Avec une session
     * de trente jours sur un téléphone de chantier, ça veut dire qu'un appareil
     * déverrouillé qui traîne permet d'en choisir un autre et d'enfermer dehors
     * son propriétaire. Le pire cas passait d'une photo de trop sur le site à
     * la perte de l'accès.
     */
    compte: {
      titre: "Mon compte",
      intro: "Votre nom, et votre mot de passe.",
      identite: "Vous êtes connecté avec",
      prenomAide: "Le nom qui vous accueille sur l'écran de publication.",
      enregistrer: "Enregistrer",
      enregistre: "C'est enregistré.",
      echec: "L'enregistrement n'a pas abouti.",

      motDePasse: "Changer de mot de passe",
      actuel: "Mot de passe actuel",
      actuelAide:
        "Demandé parce que vous restez connecté un mois : sans cette question, quelqu'un qui attrape votre téléphone déverrouillé pourrait changer le mot de passe et vous mettre dehors.",
      nouveau: "Nouveau mot de passe",
      confirmation: "Répétez le nouveau mot de passe",
      changer: "Changer le mot de passe",
      change: "Mot de passe changé.",
      erreurCourt: "Choisissez au moins huit caractères.",
      erreurDifferents: "Les deux mots de passe ne sont pas identiques.",
      erreurActuel: "Le mot de passe actuel est incorrect.",

      sortie: "Se déconnecter",
      versChantiers: "Mes chantiers",
    },

    /**
     * Les refus du garde-fou, côté serveur.
     *
     * Ils s'affichent aussi bien dans notre écran que dans une réponse d'API :
     * la règle est portée par la collection, donc elle vaut pour REST, pour
     * GraphQL, et pour l'écran d'édition ordinaire du back-office.
     */
    erreurs: {
      motDePasseActuelManquant:
        "Indiquez votre mot de passe actuel pour en choisir un nouveau. Passez par « Mon compte ».",
      motDePasseActuelFaux: "Le mot de passe actuel est incorrect.",
    },
  },
} as const;

/**
 * Les libellés de l'écran des textes.
 *
 * Chaque champ y est facultatif : laissé vide, il vaut ce qu'écrit
 * `content/fr/site.ts`. Les aides le disent onglet par onglet, parce que
 * « laisser vide pour rétablir » est une mécanique qu'aucun CMS ne propose
 * d'habitude et que personne ne devine.
 */
export const textes = {
  label: { singular: "Textes du site", plural: "Textes du site" },
  description:
    "Les textes des pages. Chaque champ laissé vide reprend le texte d'origine, ce qui permet d'annuler une modification en effaçant simplement ce qu'on a écrit.",

  onglets: {
    coordonnees: "Coordonnées",
    accueil: "Accueil",
    savoirFaire: "Savoir-faire",
    atelier: "L'atelier",
    questions: "Questions",
    contact: "Contact",
  },

  aides: {
    coordonnees:
      "Elles s'affichent dans le pied de page, sur la page Contact et sur la page de l'atelier.",
    accueil: "Le titre et le paragraphe du haut de la page d'accueil.",
    savoirFaire:
      "Les quatre métiers, tels qu'ils apparaissent sur l'accueil et sur la page Savoir-faire.",
    atelier: "Les paragraphes de la page L'atelier.",
    contact: "Le paragraphe d'introduction de la page Contact.",
    questions:
      "Les questions que vos clients posent avant de commander, et vos réponses.",
  },

  /**
   * Les images des pages, derrière un interrupteur.
   *
   * Changer une phrase se relit d'un coup d'œil sur la page. Changer l'image
   * qui occupe le premier écran ne se relit pas : une photo verticale à la
   * place d'une horizontale, et le titre passe par-dessus un mur au lieu d'un
   * établi. Le mode avancé n'interdit rien, il fait de ce changement une
   * décision plutôt qu'une glissade, et il garde le formulaire court pour tous
   * ceux qui viennent corriger un numéro de téléphone.
   */
  images: {
    onglet: "Images",
    aide: "Les photos qui habillent les pages. Elles ne changent pas les chantiers.",
    modeAvance: "Modifier aussi les images des pages",
    modeAvanceAide:
      "Décoché, rien ne bouge et les images livrées restent en place. Coché, trois champs apparaissent.",
    ouverture: "Image du premier écran",
    ouvertureAide:
      "Le grand fond de la page d'accueil, derrière le titre. Prenez-la horizontale : elle est recadrée en pleine largeur, et un sujet placé au bord disparaît sur un téléphone.",
    atelierEtabli: "Page L'atelier, image du haut",
    atelierEtabliAide: "La grande image verticale, à gauche du texte.",
    atelierMains: "Page L'atelier, image du bas",
    atelierMainsAide:
      "L'image horizontale sous les paragraphes, reprise en bas de l'accueil.",
    rappel:
      "Vidé, un champ rétablit l'image livrée avec le site. C'est la même règle que pour les textes.",
  },

  telephone: "Téléphone",
  courriel: "Courriel",
  adresse: "Adresse de l'atelier",
  horaires: "Horaires",
  accueilTitre: "Titre de l'accueil",
  accueilIntro: "Paragraphe d'accueil",
  intro: "Paragraphe d'introduction",
  metiers: "Les métiers",
  metierTitre: "Nom du métier",
  metierTexte: "Description",
  paragraphes: "Paragraphes",
  paragraphe: "Paragraphe",
  questions: "Les questions",
  question: "La question, telle qu'on vous la pose",
  reponse: "Votre réponse",

  /**
   * Où chaque texte s'affiche, champ par champ.
   *
   * L'écran montrait des champs vides, sans le texte d'origine et sans dire à
   * quel endroit du site chacun correspond. On y arrivait donc sans savoir ni
   * ce qu'on allait remplacer, ni où.
   *
   * Le premier point est réglé ailleurs, par les crochets du global : le champ
   * s'ouvre sur sa phrase, modifiable. Ces phrases-ci répondent au second, et
   * elles restent visibles quand on écrit, contrairement à une valeur.
   */
  emplacements: {
    telephone: "Pied de page, page Contact, et bouton d'appel du téléphone.",
    courriel: "Pied de page et page Contact.",
    adresse: "Pied de page, page Contact et page L'atelier.",
    horaires: "Page Contact, sous le téléphone.",
    accueilTitre: "Le grand titre, par-dessus la photo d'ouverture.",
    accueilIntro: "Le paragraphe sous ce titre, avant les deux boutons.",
    savoirFaireIntro: "En haut de la page Savoir-faire, sous le titre.",
    metiers:
      "Les quatre encadrés de la page Savoir-faire, repris en résumé sur l'accueil. Quatre au maximum, sinon la rangée se casse en deux.",
    atelierIntro: "En haut de la page L'atelier, sous le titre.",
    atelierParagraphes:
      "Le corps de la page L'atelier, dans l'ordre. Cinq au maximum.",
    contactIntro: "En haut de la page Contact, avant les coordonnées.",
    questions:
      "Sur la page Contact, avant vos coordonnées. Une réponse tient en trois lignes et donne un chiffre : « ça dépend » est la réponse qui fait fermer la page.",
  },

  /**
   * Ce qu'affiche le site quand la liste est laissée vide.
   *
   * Une liste s'ouvre sur ses lignes d'origine, comme un champ de texte sur sa
   * phrase. La phrase reste utile pour le cas inverse : une liste qu'on a
   * vidée n'a plus rien à montrer, et il faut bien dire ce qui reviendra.
   */
  origines: {
    metiers: (noms: readonly string[]) =>
      `Vide, le site affiche les métiers d'origine : ${noms.join(", ")}. Ajouter une ligne remplace la liste entière.`,
    paragraphes: (nombre: number) =>
      `Vide, le site affiche les ${nombre} paragraphes d'origine. Ajouter une ligne remplace le texte entier.`,
    questions: (nombre: number) =>
      `Vide, le site affiche les ${nombre} questions d'origine.`,
  },
} as const;

/**
 * Le seul message que ce site envoie.
 *
 * Écrit en HTML minimal et en ligne, sans image et sans feuille de style
 * externe : les clients de courrier bloquent l'un et ignorent l'autre, et un
 * message de réinitialisation qui arrive cassé est un appel téléphonique.
 * L'adresse est répétée en clair sous le bouton, parce qu'une partie des
 * clients de courrier n'affiche pas les liens sur un bouton coloré.
 */
export const courriel = {
  motDePasse: {
    objet: "Retrouver votre mot de passe",
    corps: (lien: string) => `
<div style="font-family: Arial, Helvetica, sans-serif; font-size: 15px; line-height: 1.6; color: #1c1a17;">
  <p>Bonjour,</p>
  <p>
    Vous avez demandé à changer le mot de passe de votre espace atelier.
    Appuyez sur le bouton ci-dessous pour en choisir un nouveau.
  </p>
  <p style="margin: 28px 0;">
    <a href="${lien}" style="background-color: #1c1a17; color: #faf8f5; padding: 14px 26px; text-decoration: none; display: inline-block;">
      Choisir un nouveau mot de passe
    </a>
  </p>
  <p style="font-size: 13px; color: #6b6560;">
    Si le bouton ne fonctionne pas, copiez cette adresse dans votre navigateur :<br />
    ${lien}
  </p>
  <p style="font-size: 13px; color: #6b6560;">
    Ce lien est valable une heure. Passé ce délai, redemandez-en un.
  </p>
  <p style="font-size: 13px; color: #6b6560;">
    Si vous n'avez rien demandé, ignorez ce message : votre mot de passe
    n'a pas changé.
  </p>
</div>`,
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
