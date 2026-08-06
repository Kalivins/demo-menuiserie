/**
 * Les images des pages, qu'elles viennent du dépôt ou du client.
 *
 * Deux origines, une seule forme rendue. Les images livrées sont des fichiers
 * préparés par `scripts/preparer-photos.mjs`, qui portent leur largeur dans
 * leur nom. Celles que le client choisit sont des documents Payload, dont les
 * tailles ont des adresses arbitraires. Sans cette normalisation, `ImageSite`
 * devrait connaître les deux, et chaque page aussi.
 *
 * Le module n'importe rien, comme `fusion-textes.ts` et pour la même raison :
 * la règle qui décide de ce que voit un visiteur s'éprouve sans base, sans Next
 * et sans Payload.
 */

export type SourceRendue = {
  readonly src: string;
  readonly srcSet: string;
  readonly largeur: number;
  readonly hauteur: number;
  readonly alt: string;
};

/** Une image livrée avec le dépôt, telle que `content/fr/site.ts` la décrit. */
export type ImageLivree = {
  readonly base: string;
  readonly largeurs: readonly number[];
  readonly largeur: number;
  readonly hauteur: number;
  readonly alt: string;
};

export function depuisLeDepot(image: ImageLivree): SourceRendue {
  const srcSet = image.largeurs
    .map((largeur) => `${image.base}-${largeur}.webp ${largeur}w`)
    .join(", ");
  const derniere = image.largeurs[image.largeurs.length - 1] ?? image.largeur;

  return {
    src: `${image.base}-${derniere}.webp`,
    srcSet,
    largeur: image.largeur,
    hauteur: image.hauteur,
    alt: image.alt,
  };
}

type TaillePhoto = { url?: unknown; width?: unknown };
type PhotoPayload = {
  url?: unknown;
  width?: unknown;
  height?: unknown;
  sizes?: Record<string, TaillePhoto | undefined>;
};

const estTexte = (valeur: unknown): valeur is string =>
  typeof valeur === "string" && valeur.length > 0;

const estNombre = (valeur: unknown): valeur is number =>
  typeof valeur === "number" && Number.isFinite(valeur) && valeur > 0;

/**
 * Une photo envoyée par le client, transformée en `srcset`.
 *
 * Les trois tailles fabriquées à l'envoi sont reprises telles quelles : c'est
 * le même travail de sharp qui sert déjà les photos de chantier, et le refaire
 * ici pour les images de page reviendrait à entretenir deux chaînes d'images.
 *
 * ⚠️ **Le texte alternatif devient vide, et c'est délibéré.** Celui du dépôt
 * décrit l'image livrée, « un rabot posé sur un établi ». Le garder sur la
 * photo que le client a mise à la place ferait décrire à un lecteur d'écran
 * une image qui n'est plus là, ce qui est pire qu'un silence. Ces images sont
 * décoratives, la page porte son sens dans son titre et son texte, et un
 * `alt` vide est la façon correcte de le dire. La solution complète serait un
 * champ de description à remplir, c'est-à-dire un champ de plus dans un
 * formulaire dont tout l'intérêt est d'être court.
 */
export function depuisUnePhoto(photo: unknown): SourceRendue | null {
  if (typeof photo !== "object" || photo === null) return null;

  const document = photo as PhotoPayload;
  if (!estTexte(document.url)) return null;
  if (!estNombre(document.width) || !estNombre(document.height)) return null;

  const tailles = document.sizes ?? {};
  const candidates: { url: string; largeur: number }[] = [];

  for (const taille of Object.values(tailles)) {
    if (taille && estTexte(taille.url) && estNombre(taille.width)) {
      candidates.push({ url: taille.url, largeur: taille.width });
    }
  }
  candidates.push({ url: document.url, largeur: document.width });

  // Deux tailles peuvent partager une largeur quand la photo d'origine est
  // plus petite que la dérivée demandée : `withoutEnlargement` rend alors deux
  // fichiers de même largeur, et un `srcset` qui propose deux fois 960w laisse
  // le navigateur choisir au hasard.
  const parLargeur = new Map<number, string>();
  for (const candidate of candidates.sort((a, b) => a.largeur - b.largeur)) {
    parLargeur.set(candidate.largeur, candidate.url);
  }

  const triees = [...parLargeur.entries()].sort(([a], [b]) => a - b);
  const derniere = triees[triees.length - 1];
  if (!derniere) return null;

  return {
    src: derniere[1],
    srcSet: triees.map(([largeur, url]) => `${url} ${largeur}w`).join(", "),
    largeur: document.width,
    hauteur: document.height,
    alt: "",
  };
}

/** Les images du site, dans l'ordre où le back-office les propose. */
export const CLES_IMAGES = ["ouverture", "atelierMains", "atelierEtabli"] as const;
export type CleImage = (typeof CLES_IMAGES)[number];

/** Le nom du champ qui porte le choix du client, pour chaque image. */
export const CHAMPS_IMAGES: Record<CleImage, string> = {
  ouverture: "imageOuverture",
  atelierMains: "imageAtelierMains",
  atelierEtabli: "imageAtelierEtabli",
};

/**
 * Ce que le site affiche, image par image.
 *
 * La règle est celle des textes, à la lettre : ce que le client a choisi
 * gagne, et un champ vidé rétablit l'image livrée. C'est ce qui rend le mode
 * avancé sans danger, puisqu'on peut toujours revenir en arrière en retirant
 * la photo.
 */
export function resoudreImages(
  brut: Record<string, unknown> | null | undefined,
  livrees: Record<CleImage, ImageLivree>,
): Record<CleImage, SourceRendue> {
  const resultat = {} as Record<CleImage, SourceRendue>;

  for (const cle of CLES_IMAGES) {
    const choisie = brut?.[CHAMPS_IMAGES[cle]];
    resultat[cle] = depuisUnePhoto(choisie) ?? depuisLeDepot(livrees[cle]);
  }

  return resultat;
}
