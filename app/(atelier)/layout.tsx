import type { Metadata, Viewport } from "next";

import { publier } from "../../content/fr/publier";
import { site } from "../../content/fr/site";

import "./atelier.css";

export const metadata: Metadata = {
  title: publier.titre,
  // L'écran de publication n'a rien à faire dans un moteur de recherche.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#faf8f5",
};

/**
 * Une seconde racine de mise en page.
 *
 * Next autorise plusieurs racines dès qu'aucune n'existe à la racine de `app`.
 * L'écran de publication ne charge donc ni la feuille de style du site public,
 * ni son en-tête, ni son pied de page : sur une 4G de chantier, ce qu'on
 * n'envoie pas est ce qui coûte le moins cher.
 */
export default function LayoutAtelier({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={site.langue}>
      <body>{children}</body>
    </html>
  );
}
