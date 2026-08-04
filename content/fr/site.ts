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
  baseline: "Escaliers, fenêtres et agencements en bois massif depuis 1998.",
  telephone: "03 81 00 00 00",
  courriel: "contact@bois-du-doubs.invalid",
} as const;

export const site = {
  langue: "fr",

  meta: {
    titre: `${entreprise.nom} · ${entreprise.metier} à ${entreprise.ville}`,
    description:
      "Atelier de menuiserie : escaliers, fenêtres et agencements sur mesure. Les chantiers livrés ce mois-ci, en photos.",
  },

  navigation: {
    accueil: "Accueil",
    realisations: "Nos chantiers",
    aller: "Aller au contenu",
  },

  accueil: {
    titre: `${entreprise.metier} à ${entreprise.ville}`,
    intro: entreprise.baseline,
    chantiersRecents: "Nos derniers chantiers",
    voirTout: "Voir tous les chantiers",
    contactTitre: "Nous joindre",
  },

  realisations: {
    titre: "Nos chantiers",
    intro:
      "Chaque chantier est photographié à la fin de la pose et publié depuis l'atelier.",
    vide: "Aucun chantier publié pour le moment.",
    retour: "Tous les chantiers",
    publieLe: "Publié le",
    // Composé avec le titre, la commune et le rang de la photo. Voir le
    // commentaire de la collection Photos, qui explique pourquoi le texte
    // alternatif se calcule au lieu d'être saisi.
    photoAlt: (titre: string, commune: string, rang: number, total: number) =>
      `${titre}, ${commune}, photo ${rang} sur ${total}`,
  },

  piedDePage: {
    demonstration:
      "Site de démonstration. « Bois du Doubs » est une entreprise fictive, les chantiers présentés aussi.",
    espacePro: "Espace atelier",
  },
} as const;
