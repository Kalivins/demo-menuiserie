/**
 * Le jeu de données du premier lancement.
 *
 * Quatre chantiers, treize photos. Le nombre n'est pas arbitraire : c'est ce
 * qu'un atelier de dix personnes publie en un mois, et c'est donc ce qu'un
 * prospect doit voir pour juger si la page tient avec du contenu réel plutôt
 * qu'avec trois entrées de démonstration.
 *
 * Les dates sont relatives au premier démarrage. Figées, elles auraient
 * affiché « publié en mars 2026 » sur un site cloné en 2027, ce qui est
 * exactement le défaut que la fiche commerciale reproche au site refait en
 * 2019.
 */
export const chantiersExemple = [
  {
    titre: "Escalier en chêne massif",
    commune: "Pontarlier",
    description:
      "Vingt-deux marches en chêne massif de 5 cm, limon crémaillère.\nBalustres tournés un par un, finition huilée à la cire.",
    photos: ["escalier-1", "escalier-2", "escalier-3"],
    ilYAJours: 4,
  },
  {
    titre: "Porte d'entrée sculptée",
    commune: "Levier",
    description:
      "Porte à panneaux en chêne, sculptée d'après le dessin d'origine de 1876.\nSerrurerie d'époque déposée, restaurée et reposée.",
    photos: ["porte-1", "porte-2", "porte-3"],
    ilYAJours: 11,
  },
  {
    titre: "Fenêtres bois-aluminium",
    commune: "Ornans",
    description:
      "Remplacement de onze fenêtres sur une maison de 1920.\nBois à l'intérieur, aluminium dehors, double vitrage à contrôle solaire.",
    photos: ["fenetres-1", "fenetres-2"],
    ilYAJours: 19,
  },
  {
    titre: "Agencement d'une salle à manger",
    commune: "Morteau",
    description:
      "Table de 3,20 m en chêne, piètement mortaisé, sans une vis.\nBuffet bas et rangements toute hauteur assortis, façades en frêne.",
    photos: ["agencement-1", "agencement-2", "agencement-3"],
    ilYAJours: 31,
  },
] as const;

/**
 * Le compte livré avec la démonstration.
 *
 * Il est écrit en clair ici, et c'est volontaire : ce dépôt est public et son
 * intérêt est qu'un inconnu puisse se connecter en trente secondes. Les
 * variables d'environnement permettent de le remplacer, et le guide explique
 * comment changer ce mot de passe avant toute mise en ligne.
 */
export const compteExemple = {
  courriel: "atelier@bois-du-doubs.invalid",
  motDePasse: "chantier2026",
  prenom: "Michel",
} as const;

/**
 * Le bloc affiché sur la page de connexion, en démonstration seulement.
 *
 * Il manquait, et son absence rendait fausse une promesse faite ailleurs : la
 * fiche qui présente cette démonstration annonce que le compte est écrit en
 * clair sur la page de connexion. Un visiteur y trouvait un formulaire vide et
 * repartait, ce qui est le pire endroit où perdre quelqu'un puisqu'il avait
 * déjà décidé d'essayer.
 *
 * Il ouvre aussi la porte du back-office complet. Les deux interfaces ne
 * servent pas la même chose : l'espace atelier publie un chantier depuis un
 * téléphone, sur le chantier, en trois gestes ; le back-office gère les textes,
 * les photos et les comptes. Ne montrer que le premier laisse croire que le
 * second n'existe pas.
 */
export const demonstration = {
  titre: "Compte de démonstration",
  intro:
    "Connectez-vous avec ce compte, il est là pour ça. Vous pouvez tout modifier : les données sont fictives et remises à zéro toutes les heures.",
  courrielLibelle: "Adresse",
  motDePasseLibelle: "Mot de passe",
  backOffice: "Ouvrir le back-office complet",
  backOfficeAide:
    "L'espace atelier publie un chantier depuis un téléphone, en trois gestes. Le back-office gère les textes du site, les photos et les comptes.",
} as const;
