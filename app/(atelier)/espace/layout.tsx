import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";

import { BarreEspace } from "../../../components/espace/BarreEspace";
import { chemins } from "../../../content/fr/chemins";
import { espace } from "../../../content/fr/espace";
import config from "../../../payload.config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: espace.titre,
  robots: { index: false, follow: false },
};

/**
 * La session est vérifiée ici, une fois, pour tout l'espace.
 *
 * Chaque page pourrait la vérifier elle-même, et une page ajoutée plus tard
 * oublierait de le faire. Une mise en page qui garde la porte ne s'oublie pas :
 * il faut sortir du dossier pour lui échapper.
 *
 * Les vraies portes restent ailleurs, sur les droits d'écriture des
 * collections. Celle-ci évite d'afficher un écran qui ne servirait à rien.
 */
export default async function LayoutEspace({
  children,
}: {
  children: React.ReactNode;
}) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user) redirect(chemins.connexion);

  return (
    <div className="espace-cadre">
      <BarreEspace />
      <main className="espace-contenu">{children}</main>
    </div>
  );
}
