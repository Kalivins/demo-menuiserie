import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";

import { FormulaireChantier } from "../../../components/FormulaireChantier";
import { chemins } from "../../../content/fr/chemins";
import config from "../../../payload.config";

/**
 * L'écran de publication.
 *
 * La session est vérifiée ici, sur le serveur, avant que quoi que ce soit ne
 * soit rendu. Un contrôle côté navigateur afficherait le formulaire puis le
 * retirerait, ce qui est à la fois laid et faux : les vraies portes sont
 * ailleurs, sur les droits d'écriture des collections, mais un écran qui
 * clignote avant de rediriger donne l'impression d'un site mal fermé.
 */
export const dynamic = "force-dynamic";

export default async function Publier() {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });

  if (!user) redirect(chemins.connexion);

  const prenom =
    typeof user === "object" && "prenom" in user && typeof user.prenom === "string"
      ? user.prenom
      : "";

  return <FormulaireChantier prenom={prenom} />;
}
