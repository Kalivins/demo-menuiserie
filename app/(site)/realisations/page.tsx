import type { Metadata } from "next";

import { CarteChantier } from "../../../components/CarteChantier";
import { site } from "../../../content/fr/site";
import { listerChantiers } from "../../../lib/chantiers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: site.realisations.titre,
  description: site.realisations.intro,
};

export default async function Realisations() {
  // Cinquante suffit largement à quatre ou cinq chantiers par mois : c'est
  // presque un an d'activité. La pagination viendra quand elle servira.
  const chantiers = await listerChantiers(50);

  return (
    <div className="mx-auto w-full max-w-[88rem] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
      <header className="border-b border-filet pb-12">
        <p className="surtitre">{site.realisations.compteur(chantiers.length)}</p>
        <h1 className="titre mt-6 text-[clamp(2.6rem,7vw,5.5rem)]">
          {site.realisations.titre}
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-cendre">
          {site.realisations.intro}
        </p>
      </header>

      {chantiers.length === 0 ? (
        <p className="mt-16 text-cendre">{site.realisations.vide}</p>
      ) : (
        <div className="mt-16 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {chantiers.map((chantier, rang) => (
            <CarteChantier
              key={chantier.id}
              chantier={chantier}
              priorite={rang < 3}
            />
          ))}
        </div>
      )}
    </div>
  );
}
