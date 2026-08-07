import type { Metadata } from "next";

import { ImageSite } from "../../../components/ImageSite";

import { chemins } from "../../../content/fr/chemins";
import { site } from "../../../content/fr/site";
import { lireTextes } from "../../../lib/textes";

export const metadata: Metadata = {
  title: site.atelier.titre,
  description: site.atelier.intro,
};

export const dynamic = "force-dynamic";

export default async function Atelier() {
  const textes = await lireTextes();

  return (
    <div className="mx-auto w-full max-w-[88rem] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
      <header className="border-b border-filet pb-14">
        <p className="surtitre">{site.accueil.atelier.surtitre}</p>
        <h1 className="titre mt-6 text-[clamp(2.6rem,7vw,5.5rem)]">
          {site.atelier.titre}
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-cendre">
          {textes.atelier.intro}
        </p>
      </header>

      <div className="grid gap-12 py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:py-24">
        <div className="space-y-7">
          {textes.atelier.paragraphes.map((paragraphe) => (
            <p key={paragraphe} className="text-lg leading-relaxed">
              {paragraphe}
            </p>
          ))}

          <div className="mt-12 border-l-2 border-laiton pl-7">
            <h2 className="titre-section text-2xl">
              {site.atelier.visite.titre}
            </h2>
            <p className="mt-4 leading-relaxed text-cendre">
              {site.atelier.visite.texte}
            </p>
          </div>
        </div>

        <div>
          {/**
           * Le `sizes` est mesuré, pas estimé.
           *
           * Il annonçait `100vw` sous 1024 px et `34rem` au-dessus. Les cadres
           * relevés dans un navigateur à neuf largeurs disent autre chose : sur
           * un téléphone l'image occupe la largeur moins les 40 px de marge, et
           * au-delà de 1024 px elle tient dans 37 à 41 % de l'écran, jamais
           * dans 544. Un `sizes` trop large fait choisir au navigateur une
           * variante plus lourde que nécessaire, en silence.
           *
           * Pas de `prioritaire` ici, et c'est une correction.
           *
           * Cette image commence à **1245 px du haut** sur un écran de
           * téléphone, c'est-à-dire bien après le pli. La marquer prioritaire
           * la faisait précharger en haute priorité depuis l'en-tête : elle
           * disputait la bande passante bridée au texte et à la feuille de
           * style, qui sont eux au-dessus du pli et décident du plus grand
           * rendu de contenu. Mesuré : cette page plafonnait à 89 quand les
           * autres passaient 93.
           *
           * `prioritaire` ne se pose que sur l'élément qui décide du LCP. Sur
           * l'accueil c'est l'image d'ouverture, en plein écran. Ici, c'est le
           * titre.
           */}
          <ImageSite
            source={textes.images.atelierEtabli}
            sizes="(min-width: 1024px) 42vw, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
            className="w-full bg-ombre object-cover"
          />
          <ImageSite
            source={textes.images.atelierMains}
            sizes="(min-width: 1024px) 42vw, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
            className="mt-6 w-full bg-ombre object-cover"
          />
        </div>
      </div>

      <section className="border-t border-filet pt-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="surtitre">{site.contact.adresseLibelle}</p>
            <p className="mt-3 leading-relaxed text-cendre">
              {textes.entreprise.adresse}
            </p>
          </div>
          <div>
            <p className="surtitre">{site.contact.horairesLibelle}</p>
            <p className="mt-3 leading-relaxed text-cendre">
              {textes.entreprise.horaires}
            </p>
          </div>
          <div>
            <p className="surtitre">{site.contact.telephoneLibelle}</p>
            <p className="mt-3">
              <a href={`tel:${textes.entreprise.telephone.replace(/\s/g, "")}`}>
                {textes.entreprise.telephone}
              </a>
            </p>
          </div>
          <div>
            <p className="surtitre">{site.contact.courrielLibelle}</p>
            <p className="mt-3 break-words">
              <a href={`mailto:${textes.entreprise.courriel}`}>{textes.entreprise.courriel}</a>
            </p>
          </div>
        </div>

        <p className="mt-14">
          <a href={chemins.realisations} className="text-laiton">
            {site.realisations.retour}
          </a>
        </p>
      </section>
    </div>
  );
}
