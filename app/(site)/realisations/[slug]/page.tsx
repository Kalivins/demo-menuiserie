/* eslint-disable @next/next/no-img-element -- Les tailles servies
   sont fabriquées par sharp à la publication et listées dans un `srcset`.
   Passer par next/image ferait recalculer à la volée, sur le serveur, des
   images déjà calculées, pour un résultat identique et un processeur de VPS
   en plus. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { chemins } from "../../../../content/fr/chemins";
import { site } from "../../../../content/fr/site";
import { lireChantier } from "../../../../lib/chantiers";
import { dateFr, dateIso } from "../../../../lib/format";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const chantier = await lireChantier(slug);
  if (!chantier) return {};
  return {
    title: `${chantier.titre}, ${chantier.commune} · ${site.meta.titre}`,
    description: chantier.description,
  };
}

export default async function FicheChantier({ params }: Props) {
  const { slug } = await params;
  const chantier = await lireChantier(slug);
  if (!chantier) notFound();

  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="text-sm">
        <a
          href={chemins.realisations}
          className="text-gris underline underline-offset-4 hover:text-bois"
        >
          {site.realisations.retour}
        </a>
      </p>

      <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
        {chantier.titre}
      </h1>
      <p className="mt-2 text-lg text-gris">{chantier.commune}</p>
      {chantier.publieLe && (
        <p className="mt-1 text-sm text-gris">
          {site.realisations.publieLe}{" "}
          <time dateTime={dateIso(chantier.publieLe)}>
            {dateFr(chantier.publieLe)}
          </time>
        </p>
      )}

      {/* `whitespace-pre-line` parce que la description est saisie dans un
          champ multiligne : les deux lignes voulues restent deux lignes. */}
      <p className="mt-8 max-w-prose whitespace-pre-line text-lg">
        {chantier.description}
      </p>

      <div className="mt-10 space-y-6">
        {chantier.photos.map((photo, rang) => (
          <img
            key={photo.url}
            src={photo.url}
            srcSet={photo.srcset}
            sizes="(min-width: 768px) 48rem, 100vw"
            width={photo.largeur || undefined}
            height={photo.hauteur || undefined}
            alt={site.realisations.photoAlt(
              chantier.titre,
              chantier.commune,
              rang + 1,
              chantier.photos.length,
            )}
            loading={rang === 0 ? "eager" : "lazy"}
            fetchPriority={rang === 0 ? "high" : "auto"}
            decoding="async"
            className="w-full bg-filet"
          />
        ))}
      </div>
    </article>
  );
}
