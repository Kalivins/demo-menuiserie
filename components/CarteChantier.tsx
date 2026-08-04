/* eslint-disable @next/next/no-img-element -- Les tailles servies
   sont fabriquées par sharp à la publication et listées dans un `srcset`.
   Passer par next/image ferait recalculer à la volée, sur le serveur, des
   images déjà calculées, pour un résultat identique et un processeur de VPS
   en plus. */
import { chemins } from "../content/fr/chemins";
import { site } from "../content/fr/site";
import type { ChantierAffichable } from "../lib/chantiers";
import { dateFr, dateIso } from "../lib/format";

/**
 * Un chantier dans une liste.
 *
 * Les attributs `width` et `height` viennent de la base, pas d'une estimation.
 * Sans eux, la page saute au fur et à mesure que les photos arrivent, ce qui
 * est visible et pénalisant sur un téléphone.
 */
export function CarteChantier({
  chantier,
  priorite = false,
}: {
  chantier: ChantierAffichable;
  priorite?: boolean;
}) {
  const couverture = chantier.photos[0];

  return (
    <article className="group">
      <a
        href={`${chemins.realisations}/${chantier.slug}`}
        className="block no-underline"
      >
        {couverture && (
          <img
            src={couverture.url}
            srcSet={couverture.srcset}
            sizes="(min-width: 768px) 22rem, 100vw"
            width={couverture.largeur || undefined}
            height={couverture.hauteur || undefined}
            alt={site.realisations.photoAlt(
              chantier.titre,
              chantier.commune,
              1,
              chantier.photos.length,
            )}
            // La première image de la première rangée est presque toujours
            // l'élément le plus lourd du premier écran. Les autres attendent.
            loading={priorite ? "eager" : "lazy"}
            fetchPriority={priorite ? "high" : "auto"}
            decoding="async"
            className="aspect-[4/3] w-full bg-filet object-cover"
          />
        )}
        <h3 className="mt-3 text-lg font-semibold tracking-tight group-hover:text-bois">
          {chantier.titre}
        </h3>
        <p className="text-sm text-gris">{chantier.commune}</p>
        {chantier.publieLe && (
          <time dateTime={dateIso(chantier.publieLe)} className="text-xs text-gris">
            {dateFr(chantier.publieLe)}
          </time>
        )}
      </a>
    </article>
  );
}
