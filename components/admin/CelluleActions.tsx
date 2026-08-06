import Link from "next/link";
import type { DefaultServerCellComponentProps } from "payload";

import { champs } from "../../content/fr/admin";
import { chemins } from "../../content/fr/chemins";
import { BoutonSupprimer } from "./BoutonSupprimer";

const actions = champs.chantiers.actions;

/**
 * Modifier, voir, supprimer, dans la ligne.
 *
 * Payload attend qu'on ouvre la fiche pour agir dessus, et cache la
 * suppression au bas de cette fiche. C'est cohérent pour qui administre une
 * base toute la journée ; ça ne l'est pas pour quelqu'un qui vient retirer un
 * chantier à la demande d'un particulier et qui cherche un bouton.
 *
 * « Voir la page » n'apparaît pas sur un chantier masqué : la page publique
 * répondrait 404, et un lien qui mène à une erreur est pire que pas de lien.
 * C'est la même règle d'accès qui produit les deux, et c'est voulu.
 */
export function CelluleActions({ rowData }: DefaultServerCellComponentProps) {
  const id: unknown = rowData?.id;
  if (id === undefined || id === null) return null;

  const slug = typeof rowData?.slug === "string" ? rowData.slug : "";
  const titre = typeof rowData?.titre === "string" ? rowData.titre : "";
  const masque = rowData?.masque === true;

  return (
    <div className="action-ligne">
      <Link
        href={chemins.backOfficeChantier(id as string | number)}
        prefetch={false}
        className="action-ligne__bouton action-ligne__bouton--principal"
      >
        {actions.modifier}
      </Link>

      {!masque && slug.length > 0 && (
        <a
          href={chemins.chantierPublic(slug)}
          target="_blank"
          rel="noreferrer"
          className="action-ligne__bouton"
        >
          {actions.voir}
        </a>
      )}

      <BoutonSupprimer
        id={id as string | number}
        titre={titre}
        collection="chantiers"
      />
    </div>
  );
}
