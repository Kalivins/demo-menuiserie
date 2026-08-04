import type { Metadata, Viewport } from "next";

import { chemins } from "../../content/fr/chemins";
import { entreprise, site } from "../../content/fr/site";

import "./globals.css";

export const metadata: Metadata = {
  title: site.meta.titre,
  description: site.meta.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // `viewportFit: cover` pour que le pied de page passe sous la barre de
  // gestes d'un iPhone plutôt que de laisser une bande blanche.
  viewportFit: "cover",
};

export default function LayoutSite({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={site.langue}>
      <body className="min-h-dvh flex flex-col">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:bg-encre focus:px-4 focus:py-3 focus:text-papier"
        >
          {site.navigation.aller}
        </a>

        <header className="border-b border-filet">
          <div className="mx-auto flex w-full max-w-5xl items-baseline justify-between gap-4 px-5 py-5 sm:px-8">
            <a href={chemins.accueil} className="no-underline">
              <span className="block text-lg font-semibold tracking-tight">
                {entreprise.nom}
              </span>
              <span className="block text-sm text-gris">
                {entreprise.metier} · {entreprise.ville}
              </span>
            </a>
            <nav>
              <a
                href={chemins.realisations}
                className="text-sm text-encre underline decoration-filet underline-offset-4 hover:decoration-bois"
              >
                {site.navigation.realisations}
              </a>
            </nav>
          </div>
        </header>

        <main id="contenu" className="flex-1">
          {children}
        </main>

        <footer className="mt-16 border-t border-filet">
          <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8">
            <p className="text-sm text-gris">{entreprise.baseline}</p>
            <p className="mt-1 text-sm text-gris">
              {entreprise.telephone} · {entreprise.courriel}
            </p>
            {/* Écrit sur chaque page, et pas seulement dans le README : ce
                dépôt est publié, et une démonstration qui se fait passer pour
                l'atelier de quelqu'un est une démonstration malhonnête. */}
            <p className="mt-6 max-w-prose border-t border-filet pt-4 text-xs text-gris">
              {site.piedDePage.demonstration}
            </p>
            <p className="mt-3 text-xs">
              <a
                href={chemins.publier}
                className="text-gris underline underline-offset-4"
              >
                {site.piedDePage.espacePro}
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
