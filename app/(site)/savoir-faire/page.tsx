import type { Metadata } from "next";

import { chemins } from "../../../content/fr/chemins";
import { site } from "../../../content/fr/site";
import { lireTextes } from "../../../lib/textes";

export const metadata: Metadata = {
  title: site.savoirFaire.titre,
  description: site.savoirFaire.intro,
};

export const dynamic = "force-dynamic";

export default async function SavoirFaire() {
  const textes = await lireTextes();

  return (
    <div className="mx-auto w-full max-w-[88rem] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
      <header className="border-b border-filet pb-14">
        <p className="surtitre">{site.accueil.savoirFaire.surtitre}</p>
        <h1 className="titre mt-6 text-[clamp(2.6rem,7vw,5.5rem)]">
          {site.savoirFaire.titre}
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-cendre">
          {textes.savoirFaire.intro}
        </p>
      </header>

      {/* Un métier par ligne, le numéro en très grand à gauche. La lecture est
          verticale et lente, ce qui est le rythme d'une page qu'on consulte
          avant d'appeler. */}
      <div className="divide-y divide-filet">
        {textes.savoirFaire.metiers.map((metier) => (
          <section
            key={metier.numero}
            className="apparait grid gap-6 py-14 lg:grid-cols-[8rem_1fr_1.2fr] lg:gap-16 lg:py-20"
          >
            <p className="chiffre text-5xl text-laiton/60 lg:text-6xl">
              {metier.numero}
            </p>
            <h2 className="titre-section text-3xl sm:text-4xl">{metier.titre}</h2>
            <p className="max-w-xl text-lg leading-relaxed text-cendre">
              {metier.texte}
            </p>
          </section>
        ))}
      </div>

      <section className="apparait mt-20 border-t border-filet pt-16">
        <h2 className="titre-section text-3xl sm:text-4xl">
          {site.savoirFaire.essences.titre}
        </h2>
        <p className="mt-5 max-w-xl leading-relaxed text-cendre">
          {site.savoirFaire.essences.texte}
        </p>

        <ul className="mt-12 grid gap-px border border-filet bg-filet sm:grid-cols-2 lg:grid-cols-3">
          {site.savoirFaire.essences.liste.map((essence) => (
            <li key={essence.nom} className="bg-nuit p-7">
              <p className="titre-section text-2xl">{essence.nom}</p>
              <p className="mt-2 text-sm text-cendre">{essence.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-16">
        <a href={chemins.contact} className="text-laiton">
          {site.accueil.contact.lien}
        </a>
      </p>
    </div>
  );
}
