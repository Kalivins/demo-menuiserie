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
      "Limon central en acier noir, marches en chêne massif de 5 cm.\nGarde-corps à barreaudage vertical, finition huilée.",
    photos: ["escalier-1", "escalier-2", "escalier-3"],
    ilYAJours: 4,
  },
  {
    titre: "Fenêtres bois-aluminium",
    commune: "Ornans",
    description:
      "Remplacement de onze fenêtres sur une maison de 1920.\nBois à l'intérieur, aluminium dehors, double vitrage à contrôle solaire.",
    photos: ["fenetres-1", "fenetres-2", "fenetres-3"],
    ilYAJours: 12,
  },
  {
    titre: "Agencement de cuisine",
    commune: "Morteau",
    description:
      "Îlot central de 3 mètres, façades en frêne, plan de travail en hêtre.\nRangements toute hauteur jusqu'au plafond mansardé.",
    photos: ["cuisine-1", "cuisine-2", "cuisine-3", "cuisine-4"],
    ilYAJours: 21,
  },
  {
    titre: "Terrasse et garde-corps",
    commune: "Besançon",
    description:
      "Platelage en douglas sur lambourdes, 42 m² au-dessus du jardin.\nGarde-corps assorti, câbles inox tendus.",
    photos: ["terrasse-1", "terrasse-2", "terrasse-3"],
    ilYAJours: 33,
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
