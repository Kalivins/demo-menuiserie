import Link from "next/link";
import type { DefaultServerCellComponentProps } from "payload";

import { champs } from "../../content/fr/admin";
import { chemins } from "../../content/fr/chemins";

/**
 * Le titre du chantier, cliquable.
 *
 * Payload ne pose son lien vers la fiche que sur la **première** colonne de la
 * liste. La première colonne étant devenue la vignette, la liste s'est
 * retrouvée sans un seul lien : plus aucun chemin vers la page d'édition, sinon
 * cocher une case de 16 px puis ouvrir la modification en masse, qui change un
 * champ à la fois. C'est ce qui donnait l'impression qu'il n'existait pas de
 * vraie page d'édition.
 *
 * Le lien est donc posé ici, dans la cellule, plutôt que laissé à une
 * convention qui dépend de l'ordre des colonnes. Il survit au réordonnancement
 * des colonnes par le client, ce que la convention de Payload ne fait pas.
 */
export function CelluleTitre({ cellData, rowData }: DefaultServerCellComponentProps) {
  const titre =
    typeof cellData === "string" && cellData.length > 0
      ? cellData
      : champs.chantiers.sansTitre;
  const id: unknown = rowData?.id;

  if (id === undefined || id === null) return <span>{titre}</span>;

  return (
    <Link
      href={chemins.backOfficeChantier(id as string | number)}
      prefetch={false}
      className="cellule-lien"
    >
      {titre}
    </Link>
  );
}
