/* eslint-disable @next/next/no-img-element -- Les largeurs sont fabriquées
   par sharp une fois, hors de la requête : par `preparer-photos.mjs` pour les
   images livrées, à l'envoi pour celles que le client choisit. next/image
   referait ce calcul à la volée sur le processeur du serveur pour un résultat
   identique. */
import { preload } from "react-dom";

import type { SourceRendue } from "../lib/image-site";

/**
 * Une image de page, servie en WebP et en plusieurs largeurs.
 *
 * Les photos de chantier ont leur `srcset` depuis le début : Payload le
 * fabrique à l'envoi. Les images du site, elles, n'y passaient pas, et la
 * première version en servait une seule, en JPEG, à sa taille maximale.
 * Lighthouse a chiffré l'oubli : 198 Ko de trop sur l'accueil et un plus grand
 * rendu de contenu à 3,9 secondes, parce qu'un téléphone bridé téléchargeait
 * une image de 2400 px pour un écran de 390.
 *
 * Le composant ne sait plus d'où vient l'image. `lib/image-site.ts` met les
 * deux origines à la même forme, ce qui a évité d'écrire ici un `if` que
 * chaque page aurait fini par recopier.
 */
export function ImageSite({
  source,
  sizes,
  className,
  prioritaire = false,
  alt,
}: {
  source: SourceRendue;
  sizes: string;
  className?: string;
  prioritaire?: boolean;
  /** Vide pour une image purement décorative, déjà décrite par son voisinage. */
  alt?: string;
}) {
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
    preload(source.src, {
      as: "image",
      imageSrcSet: source.srcSet,
      imageSizes: sizes,
      fetchPriority: "high",
    });
  }

  return (
    <img
      src={source.src}
      srcSet={source.srcSet}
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
