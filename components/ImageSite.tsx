/* eslint-disable @next/next/no-img-element -- Les largeurs sont fabriquées
   par sharp au moment de préparer les photos, une fois, hors de la requête.
   next/image referait ce calcul à la volée sur le processeur du serveur pour
   un résultat identique. */
import { preload } from "react-dom";

type Source = {
  readonly base: string;
  readonly largeurs: readonly number[];
  readonly largeur: number;
  readonly hauteur: number;
  readonly alt: string;
};

/**
 * Une image statique du site, servie en WebP et en trois largeurs.
 *
 * Les photos de chantier ont leur `srcset` depuis le début : Payload le
 * fabrique à l'envoi. Les images du site, elles, ne passent pas par Payload,
 * et la première version en servait une seule, en JPEG, à sa taille maximale.
 * Lighthouse a chiffré l'oubli : 198 Ko de trop sur l'accueil et un plus grand
 * rendu de contenu à 3,9 secondes, parce qu'un téléphone bridé téléchargeait
 * une image de 2400 px pour un écran de 390.
 */
export function ImageSite({
  source,
  sizes,
  className,
  prioritaire = false,
  alt,
}: {
  source: Source;
  sizes: string;
  className?: string;
  prioritaire?: boolean;
  /** Vide pour une image purement décorative, déjà décrite par son voisinage. */
  alt?: string;
}) {
  const srcSet = source.largeurs
    .map((largeur) => `${source.base}-${largeur}.webp ${largeur}w`)
    .join(", ");

  const derniere = source.largeurs[source.largeurs.length - 1] ?? source.largeur;

  /**
   * Le préchargement de l'image qui décide du plus grand rendu de contenu.
   *
   * `fetchPriority="high"` sur la balise ne suffit pas : le navigateur ne
   * découvre cette balise qu'après avoir analysé le document, alors qu'un
   * `preload` émis dans l'en-tête part avec les toutes premières requêtes.
   * `imageSrcSet` et `imageSizes` sont indispensables ici, sans quoi le
   * préchargement ramène une largeur et la balise en demande une autre, ce
   * qui télécharge l'image deux fois au lieu d'une.
   */
  if (prioritaire) {
    preload(`${source.base}-${derniere}.webp`, {
      as: "image",
      imageSrcSet: srcSet,
      imageSizes: sizes,
      fetchPriority: "high",
    });
  }

  return (
    <img
      src={`${source.base}-${derniere}.webp`}
      srcSet={srcSet}
      sizes={sizes}
      width={source.largeur}
      height={source.hauteur}
      alt={alt ?? source.alt}
      loading={prioritaire ? "eager" : "lazy"}
      fetchPriority={prioritaire ? "high" : "auto"}
      decoding="async"
      className={className}
    />
  );
}
