import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getPayload } from "payload";

import { FormulaireEdition } from "../../../../../components/espace/FormulaireEdition";
import config from "../../../../../payload.config";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

type PhotoBrute = {
  id?: number | string;
  url?: string | null;
  sizes?: { apercu?: { url?: string | null } | null } | null;
};

export default async function ModifierChantier({ params }: Props) {
  const { id } = await params;
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });

  const resultat = await payload.find({
    collection: "chantiers",
    where: { id: { equals: id } },
    limit: 1,
    depth: 1,
    // `overrideAccess: false` avec l'utilisateur : le contrôle d'accès de la
    // collection s'applique donc réellement, au lieu d'être court-circuité
    // parce que l'appel vient du serveur.
    overrideAccess: false,
    user,
  });

  const chantier = resultat.docs[0];
  if (!chantier) notFound();

  const photos = (Array.isArray(chantier.photos) ? chantier.photos : [])
    .map((photo) => {
      if (typeof photo !== "object" || photo === null) return null;
      const p = photo as PhotoBrute;
      const apercu = p.sizes?.apercu?.url ?? p.url;
      if (p.id === undefined || !apercu) return null;
      return { id: String(p.id), apercu };
    })
    .filter((photo): photo is { id: string; apercu: string } => photo !== null);

  return (
    <FormulaireEdition
      chantier={{
        id: String(chantier.id),
        titre: chantier.titre ?? "",
        commune: chantier.commune ?? "",
        description: chantier.description ?? "",
        masque: chantier.masque === true,
        slug: chantier.slug ?? "",
        photos,
      }}
    />
  );
}
