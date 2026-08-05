import type { DefaultServerCellComponentProps } from "payload";

import { champs } from "../../content/fr/admin";

/**
 * L'état « masqué », en français plutôt qu'en booléen.
 *
 * La colonne affichait `true` et `false`, c'est-à-dire le type de la donnée
 * exposé tel quel à quelqu'un qui pose des fenêtres. Un back-office qui laisse
 * fuir son typage dans une colonne est un back-office écrit pour son
 * développeur.
 *
 * Le mot est aussi retourné : la colonne dit ce qui est vrai du chantier
 * (« En ligne », « Masqué ») plutôt que l'état d'une case à cocher. C'est la
 * même information et ce n'est pas la même phrase à lire.
 */
export function CelluleMasque({ cellData }: DefaultServerCellComponentProps) {
  const masque = cellData === true;

  return (
    <span
      style={{
        display: "inline-block",
        padding: "0.15rem 0.6rem",
        borderRadius: 2,
        fontSize: "0.8rem",
        whiteSpace: "nowrap",
        border: `1px solid ${masque ? "#8a6a3a" : "#3f6b4a"}`,
        color: masque ? "#d6a75a" : "#7fc79a",
      }}
    >
      {masque ? champs.chantiers.etatMasque : champs.chantiers.etatEnLigne}
    </span>
  );
}
