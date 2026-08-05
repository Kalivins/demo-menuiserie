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
    title: `${chantier.titre}, ${chantier.commune}`,
    description: chantier.description,
  };
}

export default async function FicheChantier({ params }: Props) {
  const { slug } = await params;
  const chantier = await lireChantier(slug);
  if (!chantier) notFound();

  const [couverture, ...suite] = chantier.photos;

  return (
    <article>
      {/* La première photo occupe toute la largeur, sous le texte. C'est elle
          qui porte le chantier ; le titre vient par-dessus. */}
      {couverture && (
        <div className="relative">
          <div className="aspect-[16/10] overflow-hidden bg-ombre sm:aspect-[21/9]">
            <img
              src={couverture.url}
              srcSet={couverture.srcset}
              sizes="100vw"
              width={couverture.largeur || undefined}
              height={couverture.hauteur || undefined}
              alt={site.realisations.photoAlt(
                chantier.titre,
                chantier.commune,
                1,
                chantier.photos.length,
              )}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="voile pointer-events-none absolute inset-0" />
        </div>
      )}

      <div className="mx-auto w-full max-w-[88rem] px-5 sm:px-8 lg:px-12">
        {/*
          `relative z-10` n'est pas décoratif.

          Le bandeau remonte sur la photo par une marge négative. Sans
          positionnement, il passait *dessous* : le conteneur de l'image est
          `relative`, donc positionné, et un élément positionné peint par-dessus
          un élément qui ne l'est pas, quel que soit l'ordre du document. La
          première ligne du titre disparaissait derrière la photo, ce qui s'est
          vu sur une capture et pas dans le code.
        */}
        <header
          className={`relative z-10 grid gap-8 border-b border-filet pb-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20 ${
            couverture ? "-mt-16 pt-0 sm:-mt-24" : "pt-20"
          }`}
        >
          <div>
            <p className="surtitre">{chantier.commune}</p>
            <h1 className="titre mt-5 text-[clamp(2.4rem,6vw,5rem)]">
              {chantier.titre}
            </h1>
          </div>

          <div className="lg:pb-3">
            {/* `whitespace-pre-line` parce que la description est saisie dans
                un champ multiligne : les deux lignes voulues restent deux. */}
            <p className="whitespace-pre-line text-lg leading-relaxed text-cendre">
              {chantier.description}
            </p>
            {chantier.publieLe && (
              <p className="mt-6 text-xs uppercase tracking-[0.14em] text-cendre/70">
                {site.realisations.publieLe}{" "}
                <time dateTime={dateIso(chantier.publieLe)}>
                  {dateFr(chantier.publieLe)}
                </time>
              </p>
            )}
          </div>
        </header>

        {/* Les photos suivantes alternent pleine largeur et retrait, pour que
            la page ne se lise pas comme une pile. */}
        <div className="py-16 sm:py-24">
          {suite.map((photo, rang) => (
            <figure
              key={photo.url}
              className={
                rang % 2 === 0
                  ? "mb-10 sm:mb-16"
                  : "mb-10 sm:mb-16 lg:mx-auto lg:w-4/5"
              }
            >
              <img
                src={photo.url}
                srcSet={photo.srcset}
                sizes="(min-width: 1024px) 70rem, 100vw"
                width={photo.largeur || undefined}
                height={photo.hauteur || undefined}
                alt={site.realisations.photoAlt(
                  chantier.titre,
                  chantier.commune,
                  rang + 2,
                  chantier.photos.length,
                )}
                loading="lazy"
                decoding="async"
                className="w-full bg-ombre"
              />
            </figure>
          ))}
        </div>

        <p className="border-t border-filet py-12">
          <a href={chemins.realisations} className="text-laiton">
            {site.realisations.retour}
          </a>
        </p>
      </div>
    </article>
  );
}
