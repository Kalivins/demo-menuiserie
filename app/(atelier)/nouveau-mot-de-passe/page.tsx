import type { Metadata } from "next";

import { FormulaireNouveauMotDePasse } from "../../../components/FormulaireNouveauMotDePasse";
import { recuperation } from "../../../content/fr/publier";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: recuperation.nouveau.titre };

/**
 * Le jeton arrive par l'adresse, jamais par un champ.
 *
 * Il est lu sur le serveur puis passé au formulaire : le composant client n'a
 * alors aucune raison de toucher à `window.location`, et un jeton absent se
 * traite au premier rendu plutôt qu'après hydratation.
 */
export default async function NouveauMotDePasse({
  searchParams,
}: {
  searchParams: Promise<{ jeton?: string }>;
}) {
  const { jeton } = await searchParams;
  return <FormulaireNouveauMotDePasse jeton={jeton ?? ""} />;
}
