import type { Metadata } from "next";

import { Questions } from "../../../components/Questions";
import { site } from "../../../content/fr/site";
import { lireTextes } from "../../../lib/textes";

export const metadata: Metadata = {
  title: site.contact.titre,
  description: site.contact.intro,
};

/**
 * Pas de formulaire, et c'est un choix.
 *
 * Un formulaire demanderait une adresse d'envoi, une protection contre les
 * robots, un traitement des données personnelles et une page de politique de
 * confidentialité. Sur le vrai site d'un menuisier, tout ça se justifie. Sur
 * une démonstration publiée, dont le sujet est la publication de chantiers,
 * ce serait une deuxième démonstration collée à la première, avec sa propre
 * surface de bogues et rien de plus à prouver.
 *
 * Le téléphone reste de toute façon le canal par lequel un artisan est
 * réellement joint.
 */
export const dynamic = "force-dynamic";

export default async function Contact() {
  const textes = await lireTextes();

  return (
    <div className="mx-auto w-full max-w-[88rem] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
      <header className="border-b border-filet pb-14">
        <p className="surtitre">{site.accueil.contact.surtitre}</p>
        <h1 className="titre mt-6 text-[clamp(2.6rem,7vw,5.5rem)]">
          {site.contact.titre}
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-cendre">
          {textes.contact.intro}
        </p>
      </header>

      <div className="grid gap-16 py-16 lg:grid-cols-2 lg:gap-24 lg:py-24">
        <div>
          <a
            href={`tel:${textes.entreprise.telephone.replace(/\s/g, "")}`}
            className="chiffre block text-[clamp(2.2rem,6vw,4rem)] no-underline hover:text-laiton"
          >
            {textes.entreprise.telephone}
          </a>

          <dl className="mt-14 space-y-8">
            <div>
              <dt className="surtitre">{site.contact.courrielLibelle}</dt>
              <dd className="mt-3 break-words text-lg">
                <a className="cible-tactile" href={`mailto:${textes.entreprise.courriel}`}>
                  {textes.entreprise.courriel}
                </a>
              </dd>
            </div>
            <div>
              <dt className="surtitre">{site.contact.adresseLibelle}</dt>
              <dd className="mt-3 text-lg leading-relaxed text-cendre">
                {textes.entreprise.adresse}
              </dd>
            </div>
            <div>
              <dt className="surtitre">{site.contact.horairesLibelle}</dt>
              <dd className="mt-3 text-lg leading-relaxed text-cendre">
                {textes.entreprise.horaires}
              </dd>
            </div>
          </dl>
        </div>

        <section className="border-t border-filet pt-12 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
          <h2 className="titre-section text-3xl">{site.contact.devis.titre}</h2>
          <ol className="mt-10 space-y-10">
            {site.contact.devis.etapes.map((etape, rang) => (
              <li key={etape} className="flex gap-6">
                <span className="chiffre shrink-0 text-3xl text-laiton/60">
                  {rang + 1}
                </span>
                <p className="text-lg leading-relaxed text-cendre">{etape}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Les questions arrivent après les coordonnées et le déroulé du devis :
          quelqu'un qui a déjà décidé d'appeler ne doit pas les traverser pour
          trouver le numéro. Elles sont là pour celui qui hésite encore. */}
      <Questions questions={textes.questions} portrait={textes.images.atelierEtabli} />
    </div>
  );
}
