/**
 * L'entreprise fictive du scénario, et tous les textes du site public.
 *
 * « Bois du Doubs » n'existe pas. Le pied de page le dit à chaque écran, parce
 * qu'une démonstration qui se fait passer pour l'atelier de quelqu'un est une
 * démonstration malhonnête, et parce que ce dépôt est publié.
 */

export const entreprise = {
  nom: "Bois du Doubs",
  metier: "Menuiserie",
  ville: "Pontarlier",
  fondation: "1998",
  effectif: "dix compagnons",
  baseline: "Escaliers, portes et agencements en bois massif.",
  telephone: "03 81 00 00 00",
  courriel: "contact@bois-du-doubs.invalid",
  adresse: "12 route de Sainte-Colombe, 25300 Pontarlier",
  horaires: "Du lundi au vendredi, de 7 h 30 à 17 h.",
} as const;

/**
 * La bande de démonstration, en haut de chaque page.
 *
 * Les portes sont nommées par ce qu'on y fait. « Espace atelier » et
 * « back-office » ne disent rien à quelqu'un qui découvre le site, alors que
 * « publier un chantier » se comprend sans qu'on l'explique.
 */
export const bandeauDemonstration = {
  etiquette: "Démonstration",
  explication:
    "Site fictif, ouvert à tous. Les identifiants sont affichés sur les pages de connexion.",
  atelier: "Publier un chantier depuis un téléphone",
  backOffice: "Ouvrir le back-office",
} as const;

export const site = {
  langue: "fr",

  meta: {
    titre: `${entreprise.nom} · ${entreprise.metier} à ${entreprise.ville}`,
    description:
      "Atelier de menuiserie dans le Haut-Doubs depuis 1998. Escaliers, portes, fenêtres et agencements en bois massif, dessinés et posés par les mêmes mains.",
  },

  navigation: {
    realisations: "Chantiers",
    savoirFaire: "Savoir-faire",
    atelier: "L'atelier",
    contact: "Contact",
    aller: "Aller au contenu",
    menu: "Menu",
    fermer: "Fermer",
  },

  accueil: {
    surtitre: `${entreprise.metier} · ${entreprise.ville}`,
    titre: "Le bois massif, travaillé sur place",
    intro:
      "Dix compagnons dans un atelier du Haut-Doubs. Nous dessinons, nous fabriquons et nous posons, sans jamais sous-traiter la partie qui compte.",
    versChantiers: "Voir les chantiers",
    versContact: "Demander un devis",
    defiler: "Faire défiler",

    chiffres: [
      { valeur: "1998", legende: "L'atelier ouvre à Pontarlier" },
      { valeur: "10", legende: "Compagnons, dont trois apprentis" },
      { valeur: "5", legende: "Chantiers livrés chaque mois" },
      { valeur: "100 %", legende: "Fabriqué dans notre atelier" },
    ],

    recents: {
      surtitre: "Derniers chantiers",
      titre: "Ce qui est sorti de l'atelier ce mois-ci",
      texte:
        "Chaque chantier est photographié le jour de la pose, puis publié depuis le téléphone du chef d'atelier. Les photos ci-dessous ont donc quelques jours, pas six ans.",
      lien: "Tous les chantiers",
    },

    savoirFaire: {
      surtitre: "Savoir-faire",
      titre: "Quatre métiers sous le même toit",
      texte:
        "Un escalier, une porte et un agencement ne se dessinent pas de la même façon. Nous gardons les quatre à l'atelier plutôt que d'en confier trois à des sous-traitants.",
      lien: "Notre façon de travailler",
    },

    atelier: {
      surtitre: "L'atelier",
      titre: "Mille deux cents mètres carrés, route de Sainte-Colombe",
      texte:
        "Le chêne et le frêne arrivent en grumes et sèchent chez nous. Un séchoir, deux ateliers, une salle de finition. Vous pouvez venir voir votre chantier pendant qu'il se fabrique, et beaucoup de nos clients le font.",
      lien: "Visiter l'atelier",
    },

    contact: {
      surtitre: "Parler d'un projet",
      titre: "Un devis se prépare en une visite",
      texte:
        "Nous venons prendre les mesures chez vous, gratuitement, dans un rayon de soixante kilomètres autour de Pontarlier. Le devis suit sous huit jours.",
      lien: "Nous écrire",
    },
  },

  savoirFaire: {
    titre: "Savoir-faire",
    intro:
      "Nous ne faisons pas tout. Ce que nous faisons, nous le faisons entièrement, de la grume à la pose.",
    metiers: [
      {
        numero: "01",
        titre: "Escaliers",
        texte:
          "Limon central, crémaillère, quart tournant. Le calcul est fait sur relevé laser, l'assemblage à l'atelier, et l'escalier arrive en trois morceaux qui passent la porte.",
      },
      {
        numero: "02",
        titre: "Portes et fenêtres",
        texte:
          "Bois massif ou mixte bois-aluminium, en neuf comme en rénovation. Nous reprenons les profils anciens sur les maisons classées, ce qui ne s'achète nulle part.",
      },
      {
        numero: "03",
        titre: "Agencements",
        texte:
          "Cuisines, bibliothèques, dressings, sous pente et de travers si la maison l'est. Le sur-mesure commence là où le meuble de série s'arrête, c'est-à-dire dès qu'un mur n'est pas d'équerre.",
      },
      {
        numero: "04",
        titre: "Restauration",
        texte:
          "Fermes, granges, chalets d'alpage. Nous remplaçons la pièce abîmée, pas la charpente entière, et nous refusons le chantier quand la dépose coûte moins cher que la reprise.",
      },
    ],
    essences: {
      titre: "Les essences que nous travaillons",
      texte:
        "Toutes viennent de forêts françaises, la plupart du Jura et des Vosges. Nous ne travaillons aucun bois exotique.",
      liste: [
        { nom: "Chêne", detail: "Escaliers, portes, plans de travail" },
        { nom: "Frêne", detail: "Agencements, façades de meubles" },
        { nom: "Hêtre", detail: "Plans de travail, marches" },
        { nom: "Douglas", detail: "Terrasses, bardages, charpente" },
        { nom: "Épicéa", detail: "Structure, doublages" },
        { nom: "Noyer", detail: "Pièces d'exception, sur demande" },
      ],
    },
  },

  atelier: {
    titre: "L'atelier",
    intro:
      "Route de Sainte-Colombe, à la sortie de Pontarlier. Vous pouvez pousser la porte pendant les heures d'ouverture.",
    paragraphes: [
      "L'atelier a ouvert en 1998 dans un hangar de six cents mètres carrés. Nous en occupons le double aujourd'hui, avec un séchoir, deux ateliers et une salle de finition ventilée.",
      "Le bois arrive en grumes et sèche ici, entre dix-huit et trente mois selon l'essence et l'épaisseur. C'est long, c'est encombrant, et c'est la seule façon de savoir ce que le bois a vécu avant d'entrer dans une maison.",
      "Trois apprentis travaillent avec nous en permanence. Deux de nos compagnons actuels sont arrivés comme apprentis, il y a quinze et onze ans.",
    ],
    visite: {
      titre: "Venir voir votre chantier",
      texte:
        "Prévenez-nous la veille et passez quand vous voulez pendant les heures d'ouverture. La plupart de nos clients viennent au moins une fois, en général le jour où les pièces sont assemblées à blanc.",
    },
  },

  contact: {
    titre: "Nous joindre",
    intro:
      "Le plus simple reste le téléphone. Nous répondons entre 7 h 30 et 17 h. Quand nous sommes en pose, nous rappelons le soir même.",
    telephoneLibelle: "Téléphone",
    courrielLibelle: "Courriel",
    adresseLibelle: "Atelier",
    horairesLibelle: "Horaires",
    devis: {
      titre: "Pour un devis",
      etapes: [
        "Vous appelez, ou vous écrivez. Deux lignes suffisent pour décrire le projet.",
        "Nous venons relever les mesures chez vous, gratuitement, dans un rayon de soixante kilomètres.",
        "Le devis arrive sous huit jours, avec le détail des essences, des finitions et du délai.",
      ],
    },
  },

  /**
   * Les questions qu'on pose vraiment avant de commander.
   *
   * Elles ne sont pas inventées : ce sont celles qui reviennent au téléphone
   * avant un devis, dans l'ordre où elles reviennent. Le délai d'abord, parce
   * que c'est ce qui décide d'un chantier, et le prix jamais en premier parce
   * que personne n'y répond en une ligne.
   *
   * Une réponse tient en trois lignes et donne un chiffre. « Ça dépend » est la
   * réponse qui fait fermer la page.
   */
  questions: {
    surtitre: "Avant de nous appeler",
    titre: "Ce qu'on nous demande le plus souvent",
    repondant: "Michel, chef d'atelier",
    repondantRole: "Il répond à vos questions",
    liste: [
      {
        question: "Combien de temps entre le devis et la pose ?",
        reponse:
          "Comptez six à dix semaines pour un escalier, trois à cinq pour des portes ou un agencement. Le bois sèche chez nous, donc le délai dépend surtout de notre plan de charge, pas de l'approvisionnement.",
      },
      {
        question: "Le devis est-il payant ?",
        reponse:
          "Non, déplacement compris, dans un rayon de soixante kilomètres autour de Pontarlier. Nous relevons les mesures sur place, et le devis arrive sous huit jours avec le détail des essences et des finitions.",
      },
      {
        question: "Quelles essences travaillez-vous ?",
        reponse:
          "Chêne, frêne, hêtre, douglas, épicéa, et noyer sur demande. Toutes viennent de forêts françaises, la plupart du Jura et des Vosges. Nous ne travaillons aucun bois exotique.",
      },
      {
        question: "Est-ce que vous posez, ou seulement fabriquez ?",
        reponse:
          "Nous posons ce que nous fabriquons, toujours. Quand une pièce ne rentre pas, nous savons pourquoi, et nous la reprenons le jour même.",
      },
      {
        question: "Peut-on venir voir son chantier pendant la fabrication ?",
        reponse:
          "Oui, prévenez-nous la veille et passez pendant les heures d'ouverture. La plupart de nos clients viennent au moins une fois, en général le jour où les pièces sont assemblées à blanc.",
      },
    ],
  },

  realisations: {
    titre: "Chantiers",
    intro:
      "Chaque chantier est photographié à la fin de la pose et publié depuis l'atelier, le jour même.",
    vide: "Aucun chantier publié pour le moment.",
    retour: "Tous les chantiers",
    publieLe: "Publié le",
    compteur: (nombre: number) =>
      nombre > 1 ? `${nombre} chantiers publiés` : `${nombre} chantier publié`,
    suivant: "Chantier suivant",
    // Composé avec le titre, la commune et le rang de la photo. Voir le
    // commentaire de la collection Photos, qui explique pourquoi le texte
    // alternatif se calcule au lieu d'être saisi.
    photoAlt: (titre: string, commune: string, rang: number, total: number) =>
      `${titre}, ${commune}, photo ${rang} sur ${total}`,
  },

  piedDePage: {
    baseline: entreprise.baseline,
    depuis: `Atelier de menuiserie à ${entreprise.ville} depuis ${entreprise.fondation}.`,
    demonstration:
      "Site de démonstration. « Bois du Doubs » est une entreprise fictive, ses chantiers aussi. Les photos viennent de Wikimedia Commons, sous licence libre, et ne montrent le travail d'aucun atelier réel.",
    espacePro: "Espace atelier",
    mentionsLegales: "Mentions légales",
    droits: `© ${entreprise.nom}`,
  },

  /**
   * Les images du site lui-même, avec les largeurs que `preparer-photos.mjs`
   * en a tirées. Chaque entrée décrit un `srcset` : le navigateur choisit,
   * et un téléphone ne télécharge pas l'image de 2400 px.
   *
   * **Le palier de 960 vient d'une mesure.** Sans lui, un téléphone de 390 px
   * à densité double demande environ 682 px : trop pour la variante 640, donc
   * il prend celle de 1280 et télécharge près du double des pixels qu'il
   * affichera. Sur la page de l'atelier, qui porte deux de ces images, ça fait
   * **55 Ko de moins** à chaque visite depuis un téléphone.
   */
  images: {
    ouverture: {
      base: "/images/ouverture",
      largeurs: [640, 800, 960, 1280, 1600, 2400],
      largeur: 2400,
      hauteur: 1350,
      alt: "Un rabot posé sur un établi, au milieu de copeaux de bois clair.",
    },
    atelierMains: {
      base: "/images/atelier-mains",
      largeurs: [640, 800, 960, 1280, 1600],
      largeur: 1600,
      hauteur: 1200,
      alt: "Les mains d'un menuisier guidant une pièce de bois sur un établi.",
    },
    atelierEtabli: {
      base: "/images/atelier-etabli",
      largeurs: [640, 800, 960, 1280],
      largeur: 1280,
      hauteur: 1600,
      alt: "Un compagnon assemblant un cadre de bois dans l'atelier.",
    },
  },
} as const;
