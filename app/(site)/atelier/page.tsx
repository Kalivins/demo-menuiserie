/* eslint-disable @next/next/no-img-element -- Images statiques du site,
   dimensionnées à l'avance par sharp. Voir `scripts/preparer-photos.mjs`. */
import type { Metadata } from "next";

import { chemins } from "../../../content/fr/chemins";
import { entreprise, site } from "../../../content/fr/site";

export const metadata: Metadata = {
  title: site.atelier.titre,
  description: site.atelier.intro,
};

export default function Atelier() {
  return (
    <div className="mx-auto w-full max-w-[88rem] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
      <header className="border-b border-filet pb-14">
        <p className="surtitre">{site.accueil.atelier.surtitre}</p>
        <h1 className="titre mt-6 text-[clamp(2.6rem,7vw,5.5rem)]">
          {site.atelier.titre}
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-cendre">
          {site.atelier.intro}
        </p>
      </header>

      <div className="grid gap-12 py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:py-24">
        <div className="space-y-7">
          {site.atelier.paragraphes.map((paragraphe) => (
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
          <img
            src={site.images.atelierEtabli.src}
            alt={site.images.atelierEtabli.alt}
            width={1400}
            height={1750}
            fetchPriority="high"
            decoding="async"
            className="w-full bg-ombre object-cover"
          />
          <img
            src={site.images.atelierMains.src}
            alt={site.images.atelierMains.alt}
            width={1600}
            height={1200}
            loading="lazy"
            decoding="async"
            className="mt-6 w-full bg-ombre object-cover"
          />
        </div>
      </div>

      <section className="border-t border-filet pt-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="surtitre">{site.contact.adresseLibelle}</p>
            <p className="mt-3 leading-relaxed text-cendre">
              {entreprise.adresse}
            </p>
          </div>
          <div>
            <p className="surtitre">{site.contact.horairesLibelle}</p>
            <p className="mt-3 leading-relaxed text-cendre">
              {entreprise.horaires}
            </p>
          </div>
          <div>
            <p className="surtitre">{site.contact.telephoneLibelle}</p>
            <p className="mt-3">
              <a href={`tel:${entreprise.telephone.replace(/\s/g, "")}`}>
                {entreprise.telephone}
              </a>
            </p>
          </div>
          <div>
            <p className="surtitre">{site.contact.courrielLibelle}</p>
            <p className="mt-3 break-words">
              <a href={`mailto:${entreprise.courriel}`}>{entreprise.courriel}</a>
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
