import type { Metadata } from "next";

import { FormulaireOubli } from "../../../components/FormulaireOubli";
import { recuperation } from "../../../content/fr/publier";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: recuperation.demande.titre };

export default function MotDePasseOublie() {
  return <FormulaireOubli />;
}
