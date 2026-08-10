import type { Metadata, Viewport } from "next";

import { fraunces, inter } from "../polices";
import { BandeauDemonstration } from "../../components/BandeauDemonstration";
import { EnTete } from "../../components/EnTete";
import { PiedDePage } from "../../components/PiedDePage";
import { site } from "../../content/fr/site";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: site.meta.titre,
    template: `%s · ${site.meta.titre}`,
  },
  description: site.meta.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // `viewportFit: cover` pour que le pied de page passe sous la barre de
  // gestes d'un iPhone plutôt que de laisser une bande claire.
  viewportFit: "cover",
  themeColor: "#14100d",
};

export default function LayoutSite({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={site.langue} className={`${fraunces.variable} ${inter.variable}`}>
      <body className="grain flex min-h-dvh flex-col">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:bg-laiton focus:px-5 focus:py-3 focus:text-nuit"
        >
          {site.navigation.aller}
        </a>

        {/* Avant l'en-tête, donc avant tout le reste. Placée plus bas, elle
            obligerait à faire défiler pour découvrir qu'on peut essayer. */}
        <BandeauDemonstration />

        <EnTete />

        <main id="contenu" className="relative z-10 flex-1">
          {children}
        </main>

        <PiedDePage />
      </body>
    </html>
  );
}
