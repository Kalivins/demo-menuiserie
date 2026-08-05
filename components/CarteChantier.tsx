/* eslint-disable @next/next/no-img-element -- Les tailles servies sont
   fabriquées par sharp à la publication et listées dans un `srcset`. Passer
   par next/image ferait recalculer à la volée, sur le serveur, des images
   déjà calculées, pour un résultat identique et un processeur de VPS en
   plus. */
import { chemins } from "../content/fr/chemins";
import { site } from "../content/fr/site";
import type { ChantierAffichable } from "../lib/chantiers";
import { dateFr, dateIso } from "../lib/format";

/**
 * Un chantier dans une grille.
 *
 * Les attributs `width` et `height` viennent de la base, pas d'une estimation.
 * Sans eux, la page saute au fur et à mesure que les photos arrivent, ce qui
 * est visible et pénalisant sur un téléphone.
 *
 * Le lien enveloppe l'image et le titre, jamais un bouton « voir le chantier »
 * séparé : sur un écran tactile, la cible utile est la photo.
 */
export function CarteChantier({
  chantier,
  large = false,
  priorite = false,
}: {
  chantier: ChantierAffichable;
  large?: boolean;
  priorite?: boolean;
}) {
  const couverture = chantier.photos[0];

  return (
    <article className={`groupe-chantier ${large ? "sm:col-span-2" : ""}`}>
      <a
        href={`${chemins.realisations}/${chantier.slug}`}
        className="block no-underline"
      >
        {couverture && (
          <div
            className={`vignette-chantier ${large ? "aspect-[16/10]" : "aspect-[4/5]"}`}
          >
            <img
              src={couverture.url}
              srcSet={couverture.srcset}
              sizes={
                large
                  ? "(min-width: 1024px) 46rem, 100vw"
                  : "(min-width: 1024px) 23rem, (min-width: 640px) 45vw, 100vw"
              }
              width={couverture.largeur || undefined}
              height={couverture.hauteur || undefined}
              alt={site.realisations.photoAlt(
                chantier.titre,
                chantier.commune,
                1,
                chantier.photos.length,
              )}
              loading={priorite ? "eager" : "lazy"}
              fetchPriority={priorite ? "high" : "auto"}
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-filet pt-4">
          <h3 className="titre-section text-xl sm:text-2xl">{chantier.titre}</h3>
          {chantier.publieLe && (
            <time
              dateTime={dateIso(chantier.publieLe)}
              className="shrink-0 text-xs text-cendre/70"
            >
              {dateFr(chantier.publieLe)}
            </time>
          )}
        </div>
        <p className="mt-1.5 text-sm uppercase tracking-[0.14em] text-laiton/80">
          {chantier.commune}
        </p>
      </a>
    </article>
  );
}
