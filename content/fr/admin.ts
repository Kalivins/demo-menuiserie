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
    vignette: "Photo",
    etat: "État",
    etatMasque: "Masqué",
    etatEnLigne: "En ligne",
  },

  photos: {
    labels: { singular: "Photo", plural: "Photos" },
    masquee: "Masquée",
    masqueeAide:
      "Recopié depuis le chantier qui porte cette photo. Une photo masquée n'est plus servie du tout, fichier compris.",
  },

  utilisateurs: {
    labels: { singular: "Compte", plural: "Comptes" },
    prenom: "Prénom",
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
