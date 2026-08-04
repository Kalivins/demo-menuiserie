import type { Metadata } from "next";

import { FormulaireConnexion } from "../../../components/FormulaireConnexion";
import { connexion } from "../../../content/fr/publier";

export const dynamic = "force-dynamic";

// Sans ça, les deux écrans de l'atelier héritent du titre de la mise en page
// et l'onglet annonce « Ajouter un chantier » sur la page de connexion.
export const metadata: Metadata = { title: connexion.titre };

export default function Connexion() {
  return <FormulaireConnexion />;
}
