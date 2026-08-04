import { CarteChantier } from "../../components/CarteChantier";
import { chemins } from "../../content/fr/chemins";
import { entreprise, site } from "../../content/fr/site";
import { listerChantiers } from "../../lib/chantiers";

/**
 * `force-dynamic`, et c'est délibéré.
 *
 * Le réflexe serait de pré-rendre cette page à la construction. Mais l'image
 * se construit sans PostgreSQL : la page pré-rendue le serait donc sur une
 * base vide, et le premier visiteur d'une installation neuve verrait un site
 * sans chantiers jusqu'à la première publication.
 *
 * Le rendu se fait donc à la demande, et la requête, elle, est mise en cache
 * sous une étiquette que la publication invalide. Un visiteur ne touche la
 * base que si un chantier a bougé depuis la dernière fois.
 */
export const dynamic = "force-dynamic";

export default async function Accueil() {
  const chantiers = await listerChantiers(3);

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
        {site.accueil.titre}
      </h1>
      <p className="mt-4 max-w-prose text-lg text-gris">{site.accueil.intro}</p>

      <section className="mt-14" aria-labelledby="recents">
        <h2
          id="recents"
          className="border-b border-filet pb-3 text-xl font-semibold tracking-tight"
        >
          {site.accueil.chantiersRecents}
        </h2>

        {chantiers.length === 0 ? (
          <p className="mt-6 text-gris">{site.realisations.vide}</p>
        ) : (
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {chantiers.map((chantier, rang) => (
              <CarteChantier
                key={chantier.id}
                chantier={chantier}
                priorite={rang === 0}
              />
            ))}
          </div>
        )}

        <p className="mt-8">
          <a
            href={chemins.realisations}
            className="underline decoration-filet underline-offset-4 hover:decoration-bois"
          >
            {site.accueil.voirTout}
          </a>
        </p>
      </section>

      <section className="mt-16 border-t border-filet pt-8" aria-labelledby="joindre">
        <h2 id="joindre" className="text-xl font-semibold tracking-tight">
          {site.accueil.contactTitre}
        </h2>
        <p className="mt-3">
          <a href={`tel:${entreprise.telephone.replace(/\s/g, "")}`}>
            {entreprise.telephone}
          </a>
        </p>
        <p className="mt-1">
          <a href={`mailto:${entreprise.courriel}`}>{entreprise.courriel}</a>
        </p>
      </section>
    </div>
  );
}
