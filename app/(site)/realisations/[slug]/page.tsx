/* eslint-disable @next/next/no-img-element -- Les tailles servies
   sont fabriquées par sharp à la publication et listées dans un `srcset`.
   Passer par next/image ferait recalculer à la volée, sur le serveur, des
   images déjà calculées, pour un résultat identique et un processeur de VPS
   en plus. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { preload } from "react-dom";

import { chemins } from "../../../../content/fr/chemins";
import { site } from "../../../../content/fr/site";
import { lireChantier } from "../../../../lib/chantiers";
import { dateFr, dateIso } from "../../../../lib/format";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const chantier = await lireChantier(slug);

  /**
   * Un repli, jamais un objet vide.
   *
   * `lireChantier` avale les erreurs de base et renvoie `null`. Une page dont
   * le corps s'affiche mais dont les métadonnées sont parties en erreur
   * sortait alors sans description : c'est exactement ce que Lighthouse a
   * relevé sur cette fiche, avec un contenu correct à l'écran et neuf points
   * de SEO en moins. Le corps et les métadonnées sont deux appels distincts,
   * donc deux occasions distinctes d'échouer.
   */
  if (!chantier) return { description: site.meta.description };

  return {
    title: `${chantier.titre}, ${chantier.commune}`,
    /**
     * Repassée sur une seule ligne, et bornée.
     *
     * La description est saisie dans un champ multiligne : telle quelle, elle
     * porte un saut de ligne, et Next n'émet alors aucune balise. La page
     * sortait avec son titre et sans description, ce qui a coûté neuf points
     * de SEO à Lighthouse sans que rien ne le signale ailleurs.
     */
    description: chantier.description.replace(/\s+/g, " ").slice(0, 160),
  };
}

export default async function FicheChantier({ params }: Props) {
  const { slug } = await params;
  const chantier = await lireChantier(slug);
  if (!chantier) notFound();

  const [couverture, ...suite] = chantier.photos;

  // Même raison que dans `ImageSite` : la couverture est l'élément qui décide
  // du plus grand rendu de contenu, et une balise découverte à l'analyse du
  // document part trop tard.
  if (couverture) {
    preload(couverture.url, {
      as: "image",
      imageSrcSet: couverture.srcset,
      imageSizes: "100vw",
      fetchPriority: "high",
    });
  }

  return (
    <article>
      {/* La première photo occupe toute la largeur, sous le texte. C'est elle
          qui porte le chantier ; le titre vient par-dessus. */}
      {couverture && (
        <div className="relative">
          {/* Les coins d'assemblage : la couverture est la seule image de la
              page qu'on veut donner à voir comme une pièce posée. */}
          <div
            className="assemblage aspect-[16/10] overflow-hidden bg-ombre sm:aspect-[21/9]"
            style={
              couverture.couleur ? { backgroundColor: couverture.couleur } : undefined
            }
          >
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
              <p className="mt-6 text-xs uppercase tracking-[0.14em] text-cendre">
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
              /* Les photos de la suite sont toutes en chargement différé : ce
                 sont elles qui laissaient les plus grands vides, puisqu'elles
                 occupent la pleine largeur. */
              style={photo.couleur ? { backgroundColor: photo.couleur } : undefined}
            >
              <img
                src={photo.url}
                srcSet={photo.srcset}
                /**
                 * Deux mises en page, donc deux `sizes`, et les deux sont
                 * mesurés.
                 *
                 * Les photos alternent pleine largeur et retrait à quatre
                 * cinquièmes. Un seul `sizes` de 70 rem couvrait les deux : il
                 * annonçait 1120 px là où le cadre en retrait en fait 730 sur
                 * un écran de 1024, ce qui faisait choisir la dérivée de
                 * 1600 px, soit 170 Ko pour afficher 730. Sous 1024 px, il
                 * annonçait aussi `100vw` en oubliant les 40 px de marge.
                 */
                sizes={
                  rang % 2 === 0
                    ? "(min-width: 1024px) 92vw, calc(100vw - 2.5rem)"
                    : "(min-width: 1024px) 74vw, calc(100vw - 2.5rem)"
                }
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
