import type { Metadata } from "next";

import { CarteChantier } from "../../../components/CarteChantier";
import { site } from "../../../content/fr/site";
import { listerChantiers } from "../../../lib/chantiers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `${site.realisations.titre} · ${site.meta.titre}`,
  description: site.realisations.intro,
};

export default async function Realisations() {
  // Cinquante suffit largement à quatre ou cinq chantiers par mois : c'est
  // presque un an d'activité. La pagination viendra quand elle servira.
  const chantiers = await listerChantiers(50);

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {site.realisations.titre}
      </h1>
      <p className="mt-4 max-w-prose text-gris">{site.realisations.intro}</p>

      {chantiers.length === 0 ? (
        <p className="mt-10 text-gris">{site.realisations.vide}</p>
      ) : (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {chantiers.map((chantier, rang) => (
            <CarteChantier
              key={chantier.id}
              chantier={chantier}
              priorite={rang < 2}
            />
          ))}
        </div>
      )}
    </div>
  );
}
