import type { Metadata } from "next";

import { legal } from "../../../content/fr/legal";

export const metadata: Metadata = {
  title: legal.titre,
  description:
    "Éditeur, hébergeur, données personnelles et crédits photographiques.",
  // Une page obligatoire n'a pas vocation à capter des visiteurs par les
  // moteurs. Elle doit exister et se trouver depuis le site, rien de plus.
  robots: { index: false, follow: true },
};

export default function MentionsLegales() {
  return (
    <div className="mx-auto w-full max-w-[88rem] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
      <header className="border-b border-filet pb-14">
        <p className="surtitre">{legal.surtitre}</p>
        <h1 className="titre mt-6 text-[clamp(2.6rem,7vw,5.5rem)]">
          {legal.titre}
        </h1>
        {/* L'avertissement passe avant le contenu. Lu après, il arriverait
            trop tard pour empêcher quiconque de prendre ces coordonnées
            pour celles d'un atelier réel. */}
        <p className="mt-8 max-w-2xl border-l-2 border-laiton pl-5 text-lg leading-relaxed text-cendre">
          {legal.avertissement}
        </p>
      </header>

      <div className="mt-16 grid gap-14 md:grid-cols-2 lg:gap-20">
        {legal.sections.map((section) => (
          <section key={section.titre}>
            <h2 className="titre-section text-2xl">{section.titre}</h2>
            <div className="mt-5 space-y-3 text-sm leading-relaxed text-cendre">
              {section.lignes.map((ligne) => (
                <p key={ligne}>{ligne}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
