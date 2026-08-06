/**
 * Les bornes du modèle, écrites une seule fois.
 *
 * Elles servent à trois endroits qui ne doivent jamais diverger : la
 * validation des collections, le compteur de caractères du formulaire, et le
 * guide papier remis au client. Une limite affichée à 240 et vérifiée à 200
 * produit un message d'erreur incompréhensible sur un téléphone.
 */
export const limites = {
  titre: 80,
  commune: 60,
  /** Deux lignes. Mesuré sur un écran de téléphone, pas décidé en réunion. */
  description: 240,
  photos: 5,

  /**
   * Le bord long après compression dans le navigateur.
   *
   * 2000 px couvre le plein écran d'un ordinateur de bureau à densité double
   * pour la largeur à laquelle le site affiche une photo. Au-delà, on envoie
   * des pixels que personne ne verra, sur le réseau où ça coûte le plus cher.
   */
  bordLongPx: 2000,
  /** Qualité JPEG à la compression. En dessous de 0,72 les arêtes bavent. */
  qualiteJpeg: 0.78,
  /** Au-delà, le fichier est refusé avant même de partir. */
  poidsMaxOctets: 25 * 1024 * 1024,

  // Les limites de débit vivent dans `lib/debit.ts` et non ici. Ce fichier
  // porte les bornes que trois endroits doivent lire à l'identique, dont un
  // écran ; celles-là ne servent qu'à un seul module, et l'y garder le rend
  // lisible et éprouvable sans rien importer.
} as const;
